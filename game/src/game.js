// Game controller: state, economy, construction, training, invasions, raids, missions and persistence.
import * as THREE from 'three';
import { BUILDINGS, UNITS, UNIT_ORDER, UNIT_UPGRADE, UNIT_UPGRADE_TIME, WALL, ABILITIES, CAMPAIGN, MISSIONS, INVASION, TERRITORY_COST, TERRITORY_HALL, TERRITORY, MAX_LEVEL, CAPPED, hallLevel } from './config.js';
import { save, newId, capFor, armyCapacity, wallMaxHp, buildingMaxHp, makeWalls, territoryBounds } from './state.js';
import { Village } from './village.js';
import { Battle, rectDist } from './battle.js';
import { ARMIES, ARMY_ORDER } from './models/units.js';
import { generateBase, createEnemyBase, swapToRubble, swapToDamaged, ENEMY_BUILDINGS } from './raid.js';

const now = () => Date.now();

export class Game {
  constructor(world, ui, audio) {
    this.world = world; this.ui = ui; this.audio = audio;
    this.state = null; this.mode = 'menu';
    this.village = new Village(world, this);
    this.saveT = 0; this.armyDirty = false;
    this.abilityCd = {};
    ui.game = this;
  }
  // ---------------------------------------------------------------- lifecycle
  load(state) {
    this.state = state;
    if (state.invasion.next < now() + 25000) state.invasion.next = now() + 25000;
    this.village.rebuildAll();
    this.village.root.visible = true;
    this.mode = 'village';
    this.world.resetCam();
    this.audio.setMode('village');
    this.ui.showHUD();
    save(state);
  }
  toMenu() { if (this.battle) return; if (this.state) save(this.state); this.cancelPlacement(); this.setEdit(false); this.mode = 'menu'; }
  sfx(n) { this.audio.sfx(n); }

  // ---------------------------------------------------------------- economy helpers
  hall() { return hallLevel(this.state); }
  builders() { return [2, 2, 3, 4][this.hall() - 1]; }
  buildersBusy() { return this.state.buildings.filter(b => b.upgradeEnd).length; }
  trainers() { return Math.max(1, this.state.buildings.filter(b => b.type === 'barracks' && b.level > 0).length); }
  barracksLevel() { return Math.max(0, ...this.state.buildings.filter(b => b.type === 'barracks').map(b => b.level)); }
  shrineLevel() { return Math.max(0, ...this.state.buildings.filter(b => b.type === 'shrine').map(b => b.level)); }
  canAfford(cost) { return Object.entries(cost || {}).every(([k, v]) => (this.state.resources[k] || 0) >= v); }
  spend(cost) { for (const [k, v] of Object.entries(cost || {})) this.state.resources[k] -= v; }
  gain(res, amount) {
    const s = this.state.resources, cap = capFor(this.state, res);
    const before = s[res] || 0;
    s[res] = Math.min(cap, before + amount);
    return s[res] - before;
  }
  stored(b) {
    const def = BUILDINGS[b.type];
    if (!def.prod || b.level <= 0 || b.hp <= 0 || b.upgradeEnd) return 0;
    const rate = def.prod.rate[b.level - 1], store = def.prod.store[b.level - 1];
    return Math.min(store, rate * (now() - b.lastCollect) / 60000);
  }
  collect(id) {
    const b = this.state.buildings.find(x => x.id === id); if (!b) return;
    const def = BUILDINGS[b.type]; if (!def.prod) return;
    const amt = Math.floor(this.stored(b)); if (amt < 1) return;
    const got = this.gain(def.prod.res, amt);
    if (got <= 0) { this.ui.toast(`${this.ui.resName(def.prod.res)} storage is full — build or upgrade a Storehouse`, 'warn'); this.sfx('error'); return; }
    // keep the uncollected remainder
    const rate = def.prod.rate[b.level - 1];
    b.lastCollect = now() - ((amt - got) / rate) * 60000;
    if (def.prod.res === 'gold') this.state.stats.goldCollected += got;
    const m = this.village.bMeshes.get(id);
    if (m) { this.world.fx.gold(m.position.x, 1.5, m.position.z); this.ui.floatText(new THREE.Vector3(m.position.x, 2.5, m.position.z), `+${got}`, def.prod.res); }
    this.sfx('coin');
  }
  collectAll() { for (const b of this.state.buildings) if (BUILDINGS[b.type].prod) this.collect(b.id); }

  // ---------------------------------------------------------------- construction
  countOf(type) { return this.state.buildings.filter(b => b.type === type).length; }
  maxOf(type) { const def = BUILDINGS[type]; return this.hall() < def.unlock ? 0 : def.max[this.hall() - 1]; }
  startPlacement(type) {
    if (this.battle) return;
    const def = BUILDINGS[type];
    if (this.countOf(type) >= this.maxOf(type)) { this.ui.toast(this.hall() < def.unlock ? `Requires Chief's Hall level ${def.unlock}` : `Upgrade your Chief's Hall to build more`, 'warn'); this.sfx('error'); return; }
    if (!this.canAfford(def.cost[0])) { this.ui.toast('Not enough resources', 'warn'); this.sfx('error'); return; }
    if (this.buildersBusy() >= this.builders()) { this.ui.toast('All builders are busy', 'warn'); this.sfx('error'); return; }
    const spot = this.village.findFreeSpot(type);
    if (!spot) { this.ui.toast('No free space — expand your territory or move buildings', 'warn'); return; }
    this.village.placement = { type, x: spot.x, z: spot.z, rot: 0, valid: true, moving: null };
    this.mode = 'build';
    this.village.showGrid(true);
    this.updatePlacement(spot.x, spot.z);
    this.world.focus(spot.x + def.size / 2, spot.z + def.size / 2);
    this.ui.closePanels(); this.ui.showPlacementBar(true);
  }
  updatePlacement(x, z) {
    const p = this.village.placement; if (!p) return;
    p.x = x; p.z = z; p.valid = this.village.canPlace(p.type, x, z, p.moving);
    this.village.setGhost(p.type, x, z, p.valid, p.rot);
    this.village.updateGrid();
  }
  confirmPlacement() {
    const p = this.village.placement; if (!p) return;
    if (!p.valid) { this.ui.toast('That location is blocked', 'warn'); this.sfx('error'); return; }
    if (p.moving) {
      const b = this.state.buildings.find(x => x.id === p.moving);
      b.x = p.x; b.z = p.z; b.rot = p.rot;
      this.village.refreshBuilding(b);
      this.cancelPlacement(true);
      this.village.select(b.id);
      this.afterLayoutChange();
      return;
    }
    const def = BUILDINGS[p.type];
    if (!this.canAfford(def.cost[0])) { this.ui.toast('Not enough resources', 'warn'); return; }
    this.spend(def.cost[0]);
    const b = { id: newId(), type: p.type, x: p.x, z: p.z, rot: p.rot, level: 0, lastCollect: now() };
    b.upgradeTotal = def.time[0]; b.upgradeEnd = now() + def.time[0] * 1000; b.hp = def.hp[0] * 0.5;
    this.state.buildings.push(b);
    this.village.refreshBuilding(b);
    this.cancelPlacement(true);
    this.sfx('build');
    this.world.fx.dust(b.x + def.size / 2, b.z + def.size / 2, 8);
    this.addXP(10);
    this.afterLayoutChange();
  }
  cancelPlacement(keepEdit = false) {
    this.village.placement = null; this.village.clearGhost();
    if (this.mode === 'build') this.mode = this.editMode ? 'edit' : 'village';
    if (!this.editMode || !keepEdit) this.village.showGrid(this.editMode);
    else this.village.updateGrid();
    this.ui.showPlacementBar(false);
  }
  beginMove(id) {
    const b = this.state.buildings.find(x => x.id === id); if (!b) return;
    this.village.placement = { type: b.type, x: b.x, z: b.z, rot: b.rot || 0, valid: true, moving: id };
    this.mode = 'build'; this.village.showGrid(true);
    this.village.bMeshes.get(id).visible = false;
    this.updatePlacement(b.x, b.z);
    this.ui.closePanels(); this.ui.showPlacementBar(true);
  }
  endMove() { const p = this.village.placement; if (p?.moving) { const m = this.village.bMeshes.get(p.moving); if (m) m.visible = true; } }
  rotatePlacement() { const p = this.village.placement; if (!p) return; p.rot = (p.rot + 1) % 4; this.updatePlacement(p.x, p.z); }
  setEdit(on) {
    this.editMode = on;
    if (this.mode === 'village' || this.mode === 'edit') this.mode = on ? 'edit' : 'village';
    this.village.showGrid(on || !!this.village.placement);
    this.ui.setEditMode(on);
  }
  afterLayoutChange() { this.village.nav = this.village.navGrid(); this.armyDirty = true; save(this.state); }

  upgradeCost(b) { return b.level >= MAX_LEVEL ? null : BUILDINGS[b.type].cost[b.level]; }
  upgradeBlock(b) {
    if (b.level >= MAX_LEVEL) return 'Maximum level';
    if (b.upgradeEnd) return 'Already upgrading';
    if (b.hp <= 0) return 'Repair first';
    if (b.type !== 'chief_hall' && b.level + 1 > this.hall()) return `Requires Chief's Hall level ${b.level + 1}`;
    if (b.type === 'chief_hall') { const t = TERRITORY_HALL; void t; }
    if (this.buildersBusy() >= this.builders()) return 'All builders are busy';
    if (!this.canAfford(this.upgradeCost(b))) return 'Not enough resources';
    return null;
  }
  upgrade(id) {
    const b = this.state.buildings.find(x => x.id === id); if (!b) return;
    const block = this.upgradeBlock(b);
    if (block) { this.ui.toast(block, 'warn'); this.sfx('error'); return; }
    this.spend(this.upgradeCost(b));
    const t = BUILDINGS[b.type].time[b.level];
    b.upgradeTotal = t; b.upgradeEnd = now() + t * 1000;
    this.sfx('build'); save(this.state);
    this.ui.refreshPanel();
  }
  speedCost(b) { return Math.max(1, Math.ceil((b.upgradeEnd - now()) / 15000)); }
  speedUp(id) {
    const b = this.state.buildings.find(x => x.id === id); if (!b?.upgradeEnd) return;
    const c = this.speedCost(b);
    if (this.state.resources.gems < c) { this.ui.toast('Not enough Royal Gems', 'warn'); this.sfx('error'); return; }
    this.state.resources.gems -= c; b.upgradeEnd = now();
  }
  finishUpgrade(b) {
    b.upgradeEnd = null;
    const wasNew = b.level === 0;
    b.level++;
    b.hp = buildingMaxHp(b); b.lastCollect = now();
    this.village.refreshBuilding(b);
    const m = this.village.bMeshes.get(b.id);
    if (m) { this.world.fx.gold(m.position.x, 2, m.position.z); this.world.fx.dust(m.position.x, m.position.z, 6); }
    this.sfx('upgrade');
    this.addXP(wasNew ? 15 : 20 * b.level);
    this.ui.toast(`${BUILDINGS[b.type].name} ${wasNew ? 'built' : `upgraded to level ${b.level}`}!`, 'good');
    if (b.type === 'barracks' || b.type === 'house') this.armyDirty = true;
    if (b.type === 'chief_hall' || b.type === 'house') this.village.spawnVillagers();
    this.ui.refreshPanel();
    save(this.state);
  }

  // ---------------------------------------------------------------- walls
  wallUpgradeCost(w) { if (w.level >= MAX_LEVEL) return null; const c = WALL.cost[w.level]; const m = w.gate ? 3 : 1; return Object.fromEntries(Object.entries(c).map(([k, v]) => [k, v * m])); }
  upgradeWall(w) {
    if (w.level >= MAX_LEVEL) return this.ui.toast('Maximum level', 'warn');
    if (w.level + 1 > this.hall()) { this.ui.toast(`Requires Chief's Hall level ${w.level + 1}`, 'warn'); this.sfx('error'); return; }
    if (w.hp <= 0) return this.ui.toast('Repair this section first', 'warn');
    const c = this.wallUpgradeCost(w);
    if (!this.canAfford(c)) { this.ui.toast('Not enough resources', 'warn'); this.sfx('error'); return; }
    this.spend(c); w.level++; w.hp = wallMaxHp(w); this.state.stats.wallsUpgraded++;
    this.village.refreshWall(w); this.sfx('build');
    const k = this.village.wMeshes.get(this.village.wallKey(w)); if (k) this.world.fx.dust(k.position.x, k.position.z, 3);
    this.ui.refreshPanel();
  }
  upgradeAllWallsPlan() {
    const minL = Math.min(...this.state.walls.map(w => w.level));
    if (minL >= MAX_LEVEL) return null;
    const list = this.state.walls.filter(w => w.level === minL && w.hp > 0);
    const total = {};
    for (const w of list) for (const [k, v] of Object.entries(this.wallUpgradeCost(w))) total[k] = (total[k] || 0) + v;
    return { level: minL + 1, list, total };
  }
  upgradeAllWalls() {
    const plan = this.upgradeAllWallsPlan(); if (!plan) return;
    if (plan.level > this.hall()) { this.ui.toast(`Requires Chief's Hall level ${plan.level}`, 'warn'); this.sfx('error'); return; }
    let n = 0;
    for (const w of plan.list) { const c = this.wallUpgradeCost(w); if (!this.canAfford(c)) break; this.spend(c); w.level++; w.hp = wallMaxHp(w); n++; this.village.refreshWall(w); }
    this.state.stats.wallsUpgraded += n;
    if (n) { this.sfx('upgrade'); this.ui.toast(`${n} wall sections upgraded to ${WALL.names[plan.level - 1]}`, 'good'); }
    else { this.ui.toast('Not enough resources', 'warn'); this.sfx('error'); }
    if (n && n < plan.list.length) this.ui.toast(`Ran out of resources after ${n} of ${plan.list.length} sections`, 'warn');
    save(this.state); this.ui.refreshPanel();
  }
  repairPlan() {
    const cost = { timber: 0, stone: 0, gold: 0 }; let any = false;
    for (const w of this.state.walls) { const miss = wallMaxHp(w) - w.hp; if (miss > 0) { any = true; cost.timber += miss * WALL.repairPerHp.timber; if (w.level >= 3) cost.stone += miss * WALL.repairPerHp.stone; } }
    for (const b of this.state.buildings) { if (b.level <= 0) continue; const max = buildingMaxHp(b), miss = max - b.hp; if (miss > 0) { any = true; const base = BUILDINGS[b.type].cost[Math.max(0, b.level - 1)]; const f = miss / max * 0.3; cost.gold += ((base.gold || 0) + 60) * f; cost.timber += ((base.timber || 0) + 60) * f; } }
    for (const k in cost) { cost[k] = Math.ceil(cost[k]); if (!cost[k]) delete cost[k]; }
    return any ? cost : null;
  }
  repairAll() {
    const c = this.repairPlan(); if (!c) return;
    if (!this.canAfford(c)) { this.ui.toast('Not enough resources to repair', 'warn'); this.sfx('error'); return; }
    this.spend(c);
    for (const w of this.state.walls) if (w.hp < wallMaxHp(w)) { w.hp = wallMaxHp(w); this.village.refreshWall(w); }
    for (const b of this.state.buildings) if (b.level > 0 && b.hp < buildingMaxHp(b)) { const was = b.hp <= 0; b.hp = buildingMaxHp(b); if (was) b.lastCollect = now(); this.village.refreshBuilding(b); }
    this.sfx('build'); this.ui.toast('Village repaired', 'good'); this.afterLayoutChange(); this.ui.refreshHUD();
  }
  expandTerritory() {
    const s = this.state, next = s.territoryTier + 1;
    if (next >= TERRITORY.length) return;
    if (this.hall() < TERRITORY_HALL[next]) return this.ui.toast(`Requires Chief's Hall level ${TERRITORY_HALL[next]}`, 'warn');
    if (!this.canAfford(TERRITORY_COST[next])) { this.ui.toast('Not enough resources', 'warn'); this.sfx('error'); return; }
    this.spend(TERRITORY_COST[next]);
    const lvl = Math.min(...s.walls.map(w => w.level));
    s.territoryTier = next;
    s.walls = makeWalls(next, lvl);
    this.village.rebuildAll();
    this.afterLayoutChange();
    this.sfx('upgrade'); this.ui.toast('Your territory has grown! New walls raised at the frontier.', 'good');
    this.ui.closePanels();
  }

  // ---------------------------------------------------------------- army
  armyUsed() {
    let n = 0;
    for (const [u, c] of Object.entries(this.state.army)) n += UNITS[u].space * c;
    for (const q of this.state.training) n += UNITS[q.unit].space;
    return n;
  }
  unitUnlocked(u) { return this.barracksLevel() >= UNITS[u].barracks; }
  train(unit, count = 1) {
    const def = UNITS[unit];
    if (!this.unitUnlocked(unit)) { this.ui.toast(`Requires Barracks level ${def.barracks}`, 'warn'); this.sfx('error'); return; }
    for (let i = 0; i < count; i++) {
      if (this.armyUsed() + def.space > armyCapacity(this.state)) { this.ui.toast('Army camp is full — upgrade Barracks or build Houses', 'warn'); this.sfx('error'); break; }
      if (this.state.training.length >= 20) { this.ui.toast('Training queue is full', 'warn'); break; }
      if (!this.canAfford(def.cost)) { this.ui.toast('Not enough resources', 'warn'); this.sfx('error'); break; }
      this.spend(def.cost);
      const q = this.state.training;
      const start = q.length ? q[q.length - 1].end : now();
      q.push({ unit, start, end: start + def.time * 1000 / this.trainers() });
      this.sfx('click');
    }
    this.ui.refreshPanel();
  }
  cancelTraining(i) {
    const q = this.state.training; const item = q[i]; if (!item) return;
    for (const [k, v] of Object.entries(UNITS[item.unit].cost)) this.state.resources[k] += v;
    q.splice(i, 1);
    // re-time the queue
    let t = now();
    for (const it of q) { const d = it.end - it.start; it.start = Math.max(t, Math.min(it.start, t)); it.end = it.start + d; t = it.end; }
    this.ui.refreshPanel();
  }
  unitUpgradeBlock(u) {
    const lvl = this.state.unitLevels[u];
    if (lvl >= MAX_LEVEL) return 'Maximum level';
    if (this.state.unitUpgrade) return 'The forge is busy';
    if (!this.unitUnlocked(u)) return `Requires Barracks level ${UNITS[u].barracks}`;
    if (this.barracksLevel() < lvl + 1) return `Requires Barracks level ${lvl + 1}`;
    if (!this.canAfford(UNIT_UPGRADE[lvl])) return 'Not enough resources';
    return null;
  }
  upgradeUnit(u) {
    const b = this.unitUpgradeBlock(u); if (b) { this.ui.toast(b, 'warn'); this.sfx('error'); return; }
    const lvl = this.state.unitLevels[u];
    this.spend(UNIT_UPGRADE[lvl]);
    this.state.unitUpgrade = { unit: u, end: now() + UNIT_UPGRADE_TIME[lvl] * 1000, total: UNIT_UPGRADE_TIME[lvl] };
    this.sfx('build'); this.ui.refreshPanel();
  }
  trade(from, to, amount) {
    const m = this.state.buildings.find(b => b.type === 'marketplace' && b.level > 0);
    if (!m) return;
    if ((this.state.resources[from] || 0) < amount) { this.ui.toast('Not enough to trade', 'warn'); return; }
    const rate = BUILDINGS.marketplace.rate[m.level - 1];
    this.state.resources[from] -= amount;
    const got = this.gain(to, Math.floor(amount * rate));
    this.ui.toast(`Traded ${amount} ${this.ui.resName(from)} for ${got} ${this.ui.resName(to)}`, 'good'); this.sfx('coin');
    this.ui.refreshPanel();
  }

  // ---------------------------------------------------------------- progression
  addXP(n) {
    const s = this.state; s.xp += n;
    while (s.xp >= s.level * 100) { s.xp -= s.level * 100; s.level++; s.resources.gems += 5; this.ui.toast(`Leader level ${s.level}! +5 Royal Gems`, 'good'); }
  }
  missions() { return MISSIONS.filter(m => !this.state.missions.claimed[m.id]); }
  claimMission(id) {
    const m = MISSIONS.find(x => x.id === id); if (!m || !m.check(this.state) || this.state.missions.claimed[id]) return;
    this.state.missions.claimed[id] = true;
    for (const [k, v] of Object.entries(m.reward)) { if (k === 'gems') this.state.resources.gems += v; else this.gain(k, v); }
    this.addXP(25); this.sfx('victory'); this.ui.toast('Mission reward claimed!', 'good'); this.ui.refreshPanel(); save(this.state);
  }

  // ---------------------------------------------------------------- main tick
  update(dt) {
    if (!this.state || this.mode === 'menu') return;
    const t = now(), s = this.state;
    for (const b of s.buildings) if (b.upgradeEnd && t >= b.upgradeEnd) this.finishUpgrade(b);
    while (s.training.length && t >= s.training[0].end) {
      const q = s.training.shift();
      s.army[q.unit] = (s.army[q.unit] || 0) + 1;
      s.stats.trained[q.unit] = (s.stats.trained[q.unit] || 0) + 1;
      this.armyDirty = true;
      if (!s.training.length) this.ui.toast(`Training complete — ${UNITS[q.unit].name} ready`, 'good');
    }
    if (s.unitUpgrade && t >= s.unitUpgrade.end) {
      const u = s.unitUpgrade.unit; s.unitLevels[u]++; s.unitUpgrade = null; this.armyDirty = true;
      this.ui.toast(`${UNITS[u].name} upgraded to level ${s.unitLevels[u]}!`, 'good'); this.sfx('upgrade'); this.ui.refreshPanel();
    }
    if (this.armyDirty && !this.battle) { this.armyDirty = false; this.village.refreshArmy(); }
    if (this.battle) this.updateBattle(dt);
    else if (['village', 'edit', 'build'].includes(this.mode)) {
      if (t >= s.invasion.next) this.startDefence();
      else if (s.invasion.next - t < 15000) this.audio.setMode('danger'); else this.audio.setMode('village');
    }
    this.village.updateLife(dt);
    this.village.updateLabels(t, !!this.raid);
    this.saveT += dt;
    if (this.saveT > 10 && !this.battle) { this.saveT = 0; save(s); }
  }

  // ---------------------------------------------------------------- invasions (defence inside the live village)
  villageStructures() {
    const list = [];
    for (const b of this.state.buildings) {
      const def = BUILDINGS[b.type];
      const m = this.village.bMeshes.get(b.id);
      const L = Math.max(1, b.level);
      list.push({
        kind: 'building', team: 'player', type: b.type, ref: b, x: b.x, z: b.z, size: def.size,
        hp: b.hp, maxHp: b.level > 0 ? buildingMaxHp(b) : def.hp[0] * 0.5, isHQ: b.type === 'chief_hall',
        resource: !!def.prod || b.type === 'storehouse',
        defense: def.defense && b.level > 0 ? { range: def.defense.range[L - 1], dmg: def.defense.dmg[L - 1], cd: def.defense.cd[L - 1], proj: def.defense.proj[L - 1], splash: def.defense.splash[L - 1] || 0 } : null,
        aura: def.aura && b.level > 0 ? { range: def.aura.range[L - 1], hps: def.aura.hps[L - 1] } : null,
        height: m?.userData.height, firePoint: m?.userData.firePoint,
      });
    }
    for (const w of this.state.walls) list.push({ kind: 'wall', team: 'player', type: 'wall', ref: w, x: w.x, z: w.z, size: 1, hp: w.hp, maxHp: wallMaxHp(w), gate: w.gate, height: 1.4 });
    return list;
  }
  waveComposition(w) {
    const n = Math.min(30, 3 + w * 2);
    const colonial = w >= 2 && w % 2 === 0;
    const list = [];
    for (let i = 0; i < n; i++) {
      if (colonial) list.push(i % 4 === 3 ? 'col_engineer' : i % 3 === 2 ? 'col_marksman' : 'col_infantry');
      else list.push(w >= 3 && i % 5 === 4 ? 'raider_brute' : (w >= 1 && i % 3 === 2) ? 'raider_archer' : 'raider');
    }
    if (w >= 5 && w % 3 === 2) list.push(colonial ? 'col_officer' : 'raider_warlord');
    if (w >= 6 && !colonial && w % 3 !== 2) list.push('raider_warlord');
    return { list, faction: colonial ? 'colonial' : 'raider', army: colonial ? ARMY_ORDER[(Math.floor(w / 2) + 2) % 3] : null, mult: 1 + w * 0.12 };
  }
  freeCellNear(cx, cz, grid) {
    for (let r = 0; r < 8; r++) for (let dx = -r; dx <= r; dx++) for (let dz = -r; dz <= r; dz++) {
      if (Math.max(Math.abs(dx), Math.abs(dz)) !== r) continue;
      const x = Math.floor(cx) + dx, z = Math.floor(cz) + dz;
      if (grid.cost(x, z, 'player', false) === 1) return { x: x + 0.5, z: z + 0.5 };
    }
    return { x: cx, z: cz };
  }
  startDefence() {
    const s = this.state;
    this.cancelPlacement(); this.setEdit(false); this.ui.closePanels(); this.village.select(null);
    this.mode = 'defence';
    const wave = this.waveComposition(s.invasion.wave);
    this.village.setArmyVisible(false);
    const b = this.battle = new Battle({
      world: this.world, mode: 'defence', structures: this.villageStructures(), attackerTeam: 'enemy', duration: 180, army: wave.army,
      sfx: n => this.sfx(n),
      onStructureDestroyed: st => this.onVillageStructureDestroyed(st),
      onStructureHit: st => { if (st.kind === 'wall' && !st.damagedShown && st.hp < st.maxHp * 0.5 && st.hp > 0) { st.damagedShown = true; st.ref.hp = st.hp; this.village.refreshWall(st.ref); } },
      onUnitDeath: u => { if (u.team === 'enemy') s.stats.enemiesDefeated++; },
    });
    // defenders pour out of the barracks
    const barracks = s.buildings.filter(x => x.type === 'barracks' && x.level > 0);
    const hallB = s.buildings.find(x => x.type === 'chief_hall');
    let i = 0;
    for (const [type, n] of Object.entries(s.army)) for (let k = 0; k < n; k++) {
      const src = barracks[i % Math.max(1, barracks.length)] || hallB;
      const sz = BUILDINGS[src.type].size;
      const p = this.freeCellNear(src.x + sz / 2 + ((i % 3) - 1), src.z + sz + 0.5 + Math.floor(i / 3) % 2, b.grid);
      b.spawn(type, 'player', p.x, p.z, s.unitLevels[type] || 1, 'defender');
      i++;
    }
    // attackers from 2-3 directions
    const dirs = [[0, -1], [1, 0], [-1, 0], [0, 1], [1, -1], [-1, -1], [1, 1], [-1, 1]];
    const nDirs = s.invasion.wave < 2 ? 1 : s.invasion.wave < 5 ? 2 : 3;
    const pickDirs = []; const pool = [...dirs];
    for (let d = 0; d < nDirs; d++) pickDirs.push(pool.splice(Math.floor(Math.random() * pool.length), 1)[0]);
    const R = 28;
    wave.list.forEach((type, idx) => {
      const [dx, dz] = pickDirs[idx % pickDirs.length];
      const len = Math.hypot(dx, dz);
      const px = dx / len * R + (Math.random() - 0.5) * 6 * (dz ? 1 : 0.3), pz = dz / len * R + (Math.random() - 0.5) * 6 * (dx ? 1 : 0.3);
      b.spawnQueue.push({ type, team: 'enemy', x: Math.max(-31, Math.min(31, px)), z: Math.max(-31, Math.min(31, pz)), level: 1, role: 'attacker', mult: wave.mult, t: 0.5 + idx * 0.55 });
    });
    this.lastArmy = wave.army;
    this.defenceInfo = { wave: s.invasion.wave + 1, faction: wave.faction, army: wave.army, total: wave.list.length };
    this.battleT = 180; this.armyAtStart = { ...s.army };
    this.abilityCd = {};
    this.world.focus(0, 6, 66);
    this.audio.setMode('battle'); this.sfx('horn');
    this.selectedUnits = new Set(); this.moveArmed = false;
    this.ui.showBattleHUD('defence');
    this.ui.toast(wave.faction === 'colonial' ? 'A colonial expedition is attacking your village!' : 'Raiders are attacking your village!', 'bad');
  }
  // ---------------------------------------------------------------- battle commands (player warriors)
  myWarriors() { return this.battle ? this.battle.units.filter(u => !u.dead && u.team === 'player') : []; }
  commandGroup() {
    const sel = this.myWarriors().filter(u => this.selectedUnits.has(u.id));
    return sel.length ? sel : this.myWarriors();
  }
  leashFor(u) { return u.range > 2 ? u.range + 1.5 : 3.5; }
  selectUnit(u) {
    if (!this.selectedUnits) this.selectedUnits = new Set();
    if (this.selectedUnits.has(u.id)) { this.selectedUnits.delete(u.id); this.markSelected(u, false); }
    else { this.selectedUnits.add(u.id); this.markSelected(u, true); }
    this.sfx('click'); this.ui.refreshBattleHUD();
  }
  clearSelection() {
    for (const u of this.battle?.units || []) this.markSelected(u, false);
    this.selectedUnits = new Set(); this.ui.refreshBattleHUD();
  }
  markSelected(u, on) {
    if (on && !u.selRing) {
      u.selRing = new THREE.Mesh(new THREE.RingGeometry(0.42, 0.55, 24), new THREE.MeshBasicMaterial({ color: 0xffd84a, transparent: true, opacity: 0.95, depthWrite: false }));
      u.selRing.rotation.x = -Math.PI / 2; u.selRing.position.y = 0.06; u.selRing.scale.setScalar(u.type === 'elephant' ? 2.2 : 1);
      u.model.root.add(u.selRing);
    } else if (!on && u.selRing) { u.model.root.remove(u.selRing); u.selRing.geometry.dispose(); u.selRing.material.dispose(); u.selRing = null; }
  }
  pickUnitAt(sx, sy) {
    let best = null, bd = 34;
    for (const u of this.myWarriors()) { const p = this.world.project(new THREE.Vector3(u.x, 0.9, u.z)); if (!p.visible) continue; const d = Math.hypot(p.x - sx, p.y - sy); if (d < bd) { bd = d; best = u; } }
    return best;
  }
  orderAttack() {
    const g = this.commandGroup(); if (!g.length) return;
    for (const u of g) this.battle.setOrder(u, null);
    this.ui.toast(`${g.length} warrior${g.length > 1 ? 's' : ''}: attack!`, ''); this.sfx('horn');
  }
  orderMove(p) {
    const g = this.commandGroup(); if (!g.length || !p) return;
    const cols = Math.ceil(Math.sqrt(g.length));
    g.forEach((u, i) => {
      const ox = (i % cols - (cols - 1) / 2) * 0.95, oz = (Math.floor(i / cols) - (Math.ceil(g.length / cols) - 1) / 2) * 0.95;
      this.battle.setOrder(u, { x: p.x + ox, z: p.z + oz, leash: this.leashFor(u) });
    });
    this.world.fx.ring(p.x, p.z, 0xffd84a, 1.6); this.sfx('click');
  }
  orderHoldWalls() {
    const b = this.battle; if (!b || this.mode !== 'defence') return;
    const g = this.commandGroup(); if (!g.length) return;
    const walls = b.structures.filter(st => st.kind === 'wall' && st.team === 'player' && !st.dead);
    if (!walls.length) { this.ui.toast('Your walls have fallen — defend the village instead', 'warn'); return; }
    const hall = this.state.buildings.find(x => x.type === 'chief_hall');
    const vc = hall ? { x: hall.x + 2, z: hall.z + 2 } : { x: 0, z: 0 };
    const foes = b.units.filter(u => !u.dead && u.team === 'enemy');
    const threat = st => foes.length ? Math.min(...foes.map(f => Math.hypot(f.x - st.cx, f.z - st.cz))) : 0;
    const sorted = walls.map(st => ({ st, t: threat(st) })).sort((a, c) => a.t - c.t);
    const slots = [];
    for (const { st } of sorted) {
      if (slots.length >= g.length) break;
      const cx = st.x + 0.5, cz = st.z + 0.5, dx = vc.x - cx, dz = vc.z - cz, L = Math.hypot(dx, dz) || 1;
      const s = { cx, cz, dx: dx / L, dz: dz / L };
      if (slots.some(o => Math.hypot(o.cx - cx, o.cz - cz) < 1.2)) continue;
      slots.push(s);
    }
    while (slots.length < g.length) slots.push(slots[slots.length % Math.max(1, slots.length)] || { cx: vc.x, cz: vc.z, dx: 0, dz: 0 });
    // ranged warriors stand right behind the wall; melee a step further in, ready for anyone who breaks through
    const order = [...g].sort((a, c) => (c.range > 2) - (a.range > 2));
    const free = [...slots];
    for (const u of order) {
      let bi = 0, bd = Infinity; free.forEach((sl, i) => { const d = Math.hypot(sl.cx - u.x, sl.cz - u.z); if (d < bd) { bd = d; bi = i; } });
      const sl = free.splice(bi, 1)[0] || slots[0];
      const inset = u.range > 2 ? 1.25 : 2.2;
      b.setOrder(u, { x: sl.cx + sl.dx * inset, z: sl.cz + sl.dz * inset, leash: this.leashFor(u), fx: sl.cx - sl.dx * 4, fz: sl.cz - sl.dz * 4 });
    }
    this.ui.toast(`${g.length} warrior${g.length > 1 ? 's' : ''} manning the walls`, ''); this.sfx('horn');
  }
  onVillageStructureDestroyed(st) {
    st.ref.hp = 0;
    if (st.kind === 'wall') this.village.refreshWall(st.ref); else this.village.refreshBuilding(st.ref);
  }
  updateBattle(dt) {
    const b = this.battle;
    if (this.mode === 'raidScout') {
      this.scoutT -= dt;
      b.updateBars(); for (const u of b.units) u.model.update(dt);
      if (this.scoutT <= 0) this.beginRaidBattle();
      return;
    }
    b.update(dt);
    this.battleT -= dt;
    if (this.mode === 'defence') {
      const enemiesLeft = b.aliveCount('enemy');
      if (enemiesLeft === 0 && b.time > 1) this.endDefence(true);
      else if (this.battleT <= 0 || b.destruction() >= 100) this.endDefence(false);
    } else if (this.mode === 'raid') {
      const left = Object.values(this.raid.avail).reduce((a, v) => a + v, 0);
      if (b.destruction() >= 100) this.endRaid();
      else if (this.battleT <= 0) this.endRaid();
      else if (this.raid.deployed && left === 0 && b.aliveCount('player') === 0) this.endRaid();
    }
  }
  endDefence(allKilled) {
    const b = this.battle, s = this.state;
    const destruction = b.destruction();
    // write damage back
    for (const st of b.structures) { st.ref.hp = Math.max(0, Math.round(st.hp)); }
    // survivors return to camp
    const survivors = {};
    for (const u of b.units) if (u.team === 'player' && !u.dead) survivors[u.type] = (survivors[u.type] || 0) + 1;
    const lost = { ...b.stats.lost };
    s.army = this.mergeTrained(survivors);
    // stolen resources
    const stolen = {};
    if (!allKilled) {
      for (const st of b.structures) {
        if (!st.dead || st.kind === 'wall') continue;
        const def = BUILDINGS[st.type];
        const res = st.type === 'chief_hall' ? ['gold', 'timber', 'grain'] : def.prod ? [def.prod.res] : st.type === 'storehouse' ? ['gold', 'timber', 'grain', 'stone'] : [];
        for (const r of res) { const amt = Math.floor((s.resources[r] || 0) * (st.type === 'chief_hall' ? 0.08 : 0.12)); if (amt > 0) { s.resources[r] -= amt; stolen[r] = (stolen[r] || 0) + amt; } }
      }
    }
    const won = allKilled || destruction < 50;
    if (won) { s.stats.defencesWon++; this.addXP(40); }
    s.invasion.wave++;
    s.invasion.next = now() + INVASION.interval * 1000;
    const result = { type: 'defence', won, allKilled, destruction, lost, killed: { ...b.stats.killed }, stolen, wave: this.defenceInfo.wave, repair: null };
    b.dispose();
    this.battle = null; this.mode = 'village';
    this.village.setArmyVisible(true); this.village.refreshArmy();
    for (const w of s.walls) this.village.refreshWall(w);
    this.audio.setMode('village'); this.sfx(won ? 'victory' : 'defeat');
    result.repair = this.repairPlan();
    this.ui.hideBattleHUD();
    this.ui.showResult(result);
    this.afterLayoutChange();
  }

  // warriors whose training finished during a battle join the survivors
  mergeTrained(base) {
    const out = { ...base }, now0 = this.state.army, start = this.armyAtStart || {};
    for (const k of Object.keys(now0)) { const extra = (now0[k] || 0) - (start[k] || 0); if (extra > 0) out[k] = (out[k] || 0) + extra; }
    for (const k of Object.keys(out)) if (!out[k]) delete out[k];
    return out;
  }
  // ---------------------------------------------------------------- outgoing raids
  armyCount() { return Object.values(this.state.army).reduce((a, v) => a + v, 0); }
  startRaid(opts) {
    if (this.battle) return;
    if (!this.armyCount()) { this.ui.toast('Train warriors before launching a raid', 'warn'); this.sfx('error'); return; }
    this.cancelPlacement(); this.setEdit(false); this.ui.closePanels(); this.village.select(null);
    let params;
    if (opts.stage != null) { const c = CAMPAIGN[opts.stage]; params = { faction: c.faction, d: c.d, seed: opts.stage + 11, name: c.name, stage: opts.stage }; }
    else { const d = Math.max(1, Math.round(this.hall() * 1.4 + Math.random() * 1.5 - 0.5)); params = { faction: Math.random() < 0.5 ? 'colonial' : 'raider', d, seed: Math.floor(Math.random() * 1e6), name: null, stage: null }; params.name = params.faction === 'colonial' ? 'Expedition Outpost' : 'Raider Camp'; }
    params.army = params.faction === 'colonial' ? (params.stage != null ? ARMY_ORDER[params.stage % 3] : ARMY_ORDER[Math.floor(Math.random() * 3)]) : null;
    if (params.army && params.stage == null) params.name = `${ARMIES[params.army].name} Outpost`;
    const base = generateBase(params);
    this.lastArmy = params.army;
    const { group, structures } = createEnemyBase(base);
    this.village.root.visible = false; this.village.setArmyVisible(false); this.village.ring.visible = false;
    this.world.groups.village.add(group);
    const b = this.battle = new Battle({
      world: this.world, mode: 'raid', structures, attackerTeam: 'player', duration: 180, army: params.army, sfx: n => this.sfx(n),
      onStructureDestroyed: st => swapToRubble(st, group),
      onStructureHit: st => swapToDamaged(st, group, base.faction),
    });
    for (const d of base.defenders) b.spawn(d.type, 'enemy', d.x, d.z, 1, 'defender', base.mult * 0.85);
    this.raid = { params, base, group, avail: { ...this.state.army }, deployed: false, forbidden: this.forbiddenCells(structures) };
    this.armyAtStart = { ...this.state.army };
    this.mode = 'raidScout'; this.scoutT = 30; this.battleT = 180;
    this.abilityCd = {};
    this.showForbidden(true);
    this.world.focus(0, 2, 52);
    this.audio.setMode('danger');
    this.selectedUnits = new Set(); this.moveArmed = false;
    this.ui.showBattleHUD('raid');
  }
  nextOpponent() { if (!this.raid || this.raid.params.stage != null || this.mode !== 'raidScout') return; this.abortRaid(true); this.startRaid({ rival: true }); }
  forbiddenCells(structures) {
    const set = new Set();
    for (const s of structures) for (let x = s.x - 2; x < s.x + s.size + 2; x++) for (let z = s.z - 2; z < s.z + s.size + 2; z++) set.add(`${x},${z}`);
    return set;
  }
  showForbidden(on) {
    if (this.forbidMesh) { this.world.scene.remove(this.forbidMesh); this.forbidMesh = null; }
    if (!on || !this.raid) return;
    const cells = [...this.raid.forbidden];
    const m = new THREE.InstancedMesh(new THREE.PlaneGeometry(1, 1).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: 0xff2a1a, transparent: true, opacity: 0.16, depthWrite: false }), cells.length);
    const d = new THREE.Object3D();
    cells.forEach((k, i) => { const [x, z] = k.split(',').map(Number); d.position.set(x + 0.5, 0.05, z + 0.5); d.updateMatrix(); m.setMatrixAt(i, d.matrix); });
    m.renderOrder = 1; this.world.scene.add(m); this.forbidMesh = m;
  }
  canDeployAt(p) {
    if (!p) return false;
    const x = Math.floor(p.x), z = Math.floor(p.z);
    if (Math.abs(p.x) > 31 || Math.abs(p.z) > 31) return false;
    return !this.raid.forbidden.has(`${x},${z}`) && !this.world.obstacles.has(`${x},${z}`);
  }
  deploy(type, p) {
    if (!this.raid || !['raidScout', 'raid'].includes(this.mode)) return false;
    if (!(this.raid.avail[type] > 0)) { this.ui.toast('No more of these warriors', 'warn'); return false; }
    if (!this.canDeployAt(p)) { this.ui.flashForbidden(); this.sfx('error'); return false; }
    if (this.mode === 'raidScout') this.beginRaidBattle();
    this.raid.avail[type]--;
    this.raid.deployed = true;
    this.battle.spawn(type, 'player', p.x, p.z, this.state.unitLevels[type] || 1, 'attacker');
    this.world.fx.dust(p.x, p.z, 3); this.sfx('deploy');
    this.ui.refreshBattleHUD();
    return true;
  }
  beginRaidBattle() { if (this.mode !== 'raidScout') return; this.mode = 'raid'; this.battleT = 180; this.audio.setMode('battle'); this.sfx('horn'); this.ui.refreshBattleHUD(); }
  stars() {
    const b = this.battle; if (!b) return 0;
    const d = b.destruction();
    return (b.hqDestroyed() ? 1 : 0) + (d >= 50 ? 1 : 0) + (d >= 100 ? 1 : 0);
  }
  endRaid() {
    const b = this.battle, s = this.state, r = this.raid;
    const stars = this.stars(), destruction = b.destruction();
    const loot = {};
    for (const [k, v] of Object.entries(b.stats.loot)) loot[k] = this.gain(k, v);
    const d = r.params.d;
    let bonus = {};
    if (stars > 0) { bonus.gold = 120 * (d + 1) * stars; bonus.grain = 80 * (d + 1) * stars; if (d >= 3) bonus.ancestral = stars * Math.ceil(d / 2); if (d >= 2) bonus.bloom = 15 * stars; }
    for (const k of Object.keys(bonus)) bonus[k] = this.gain(k, bonus[k]);
    let gems = 0;
    if (r.params.stage != null) {
      const i = r.params.stage, prev = s.campaign.stars[i] || 0;
      if (stars > prev) { gems = (stars - prev) * 5 * (1 + Math.floor(i / 3)); s.campaign.stars[i] = stars; }
      if (stars >= 1) s.campaign.unlocked = Math.max(s.campaign.unlocked, i + 2);
    }
    s.resources.gems += gems;
    if (stars >= 1) { s.stats.raidsWon++; this.addXP(30 * stars); }
    // surviving warriors return home; the fallen are lost
    const army = { ...r.avail };
    for (const u of b.units) if (u.team === 'player' && !u.dead) army[u.type] = (army[u.type] || 0) + 1;
    s.army = this.mergeTrained(army);
    const result = { type: 'raid', stars, destruction, loot, bonus, gems, lost: { ...b.stats.lost }, killed: { ...b.stats.killed }, name: r.params.name, stage: r.params.stage };
    this.abortRaid(false);
    this.sfx(stars ? 'victory' : 'defeat');
    this.ui.showResult(result);
    save(s);
  }
  abortRaid(silent) {
    if (!this.battle) return;
    this.battle.dispose(); this.battle = null;
    if (this.raid) this.world.groups.village.remove(this.raid.group);
    this.showForbidden(false);
    this.raid = null;
    this.village.root.visible = true; this.village.setArmyVisible(true); this.armyDirty = true;
    this.mode = 'village'; this.world.resetCam(); this.audio.setMode('village');
    this.ui.hideBattleHUD();
    if (!silent) this.ui.refreshHUD();
  }
  surrender() {
    if (this.mode === 'raidScout') { this.abortRaid(false); return; }
    if (this.mode === 'raid') this.endRaid();
  }

  // ---------------------------------------------------------------- abilities
  abilityStatus(id) {
    const a = ABILITIES[id];
    if (a.req.shrine && this.shrineLevel() < a.req.shrine) return { locked: `Ancestral Shrine level ${a.req.shrine}` };
    const cd = Math.max(0, (this.abilityCd[id] || 0) - (this.battle?.time || 0));
    return { cd, afford: this.canAfford(a.cost) };
  }
  useAbility(id, point) {
    const st = this.abilityStatus(id);
    if (st.locked || st.cd > 0 || !this.battle || this.mode === 'raidScout') return false;
    if (!st.afford) { this.ui.toast('Not enough resources for this ability', 'warn'); return false; }
    const a = ABILITIES[id];
    this.spend(a.cost);
    this.battle.useAbility(id, 'player', point);
    this.abilityCd[id] = this.battle.time + a.cd;
    this.ui.refreshBattleHUD();
    return true;
  }
}
