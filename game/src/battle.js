// Real-time combat simulation, shared by incoming invasions (inside the live village) and outgoing raids.
// Each warrior has its own health, speed, targeting preference, range, cooldown and animation state.
import * as THREE from 'three';
import { UNITS, ENEMIES, ABILITIES } from './config.js';
import { NavGrid, cellOf } from './pathfinding.js';
import { createUnitModel } from './models/units.js';
import { getTex } from './textures.js';

let UID = 1;
const TREE = { kind: 'tree', dead: false };
const tmpV = new THREE.Vector3();
const blobMat = () => new THREE.MeshBasicMaterial({ map: getTex('blob'), transparent: true, depthWrite: false });
let _blobGeo; const blobGeo = () => _blobGeo ||= new THREE.PlaneGeometry(1, 1).rotateX(-Math.PI / 2);

export function rectDist(px, pz, s) {
  const dx = Math.max(s.x - px, 0, px - (s.x + s.size));
  const dz = Math.max(s.z - pz, 0, pz - (s.z + s.size));
  return Math.hypot(dx, dz);
}

export class Battle {
  /**
   * opts: { world, mode:'defence'|'raid', structures:[], attackerTeam, duration, unitLevels, onStructureDestroyed, onStructureHit, onUnitDeath, sfx }
   */
  constructor(opts) {
    Object.assign(this, opts);
    this.grid = new NavGrid();
    this.units = [];
    this.pending = [];
    this.spawnQueue = [];
    this.time = 0;
    this.over = false;
    this.effects = { player: { fury: 0, protection: 0 }, enemy: { fury: 0, protection: 0 } };
    this.stats = { killed: {}, lost: {}, destroyed: 0, loot: {} };
    this.bars = new THREE.Group(); this.world.scene.add(this.bars);
    for (const k of this.world.obstacles) { const [x, z] = k.split(',').map(Number); this.grid.set(x, z, TREE); }
    for (const s of this.structures) this.addStructure(s);
    this.totalWeight = this.structures.filter(s => s.kind !== 'wall').length || 1;
  }
  addStructure(s) {
    s.dead = s.hp <= 0; s.cd = Math.random();
    for (let x = s.x; x < s.x + s.size; x++) for (let z = s.z; z < s.z + s.size; z++) this.grid.set(x, z, s);
    s.cx = s.x + s.size / 2; s.cz = s.z + s.size / 2;
  }
  // ---------------------------------------------------------------- units
  spawn(type, team, x, z, level = 1, role = 'attacker', mult = 1) {
    const def = UNITS[type] || ENEMIES[type];
    const lm = 1 + 0.18 * (level - 1);
    const model = createUnitModel(type, level, { army: this.army });
    model.root.position.set(x, 0, z);
    const blob = new THREE.Mesh(blobGeo(), blobMat()); blob.scale.setScalar(type === 'elephant' ? 2.4 : 0.9); blob.position.y = 0.03; model.root.add(blob);
    this.world.groups.units.add(model.root);
    const u = {
      id: UID++, type, team, def, model, x, z, level, role,
      hp: def.hp * lm * mult, maxHp: def.hp * lm * mult, dmg: (def.dmg || 0) * lm * mult, heal: (def.heal || 0) * lm,
      range: def.range, speed: def.speed, cd: def.cd, cdLeft: Math.random() * 0.5,
      target: null, path: null, pathT: 0, retargetT: 0, dead: false, deadT: 0, slowT: 0, home: { x, z },
      radius: type === 'elephant' ? 0.9 : def.armor ? 0.42 : 0.32,
    };
    u.bar = this.makeBar(type === 'elephant' ? 3.0 : 1.55 * (model.look?.big || 1), team);
    this.units.push(u);
    return u;
  }
  makeBar(h, team) {
    const bg = new THREE.Sprite(new THREE.SpriteMaterial({ color: 0x1a1008, depthTest: false, transparent: true, opacity: 0.85 }));
    const fg = new THREE.Sprite(new THREE.SpriteMaterial({ color: team === 'player' ? 0x5be05b : 0xe04a3a, depthTest: false }));
    bg.center.set(0, 0.5); fg.center.set(0, 0.5);
    bg.scale.set(0.9, 0.12, 1); fg.scale.set(0.86, 0.08, 1);
    bg.renderOrder = 10; fg.renderOrder = 11;
    this.bars.add(bg); this.bars.add(fg);
    return { bg, fg, h, w: 0.9 };
  }
  removeBar(b) { this.bars.remove(b.bg); this.bars.remove(b.fg); b.bg.material.dispose(); b.fg.material.dispose(); }

  enemiesOf(team) { return this.units.filter(u => !u.dead && u.team !== team); }
  structuresOf(team) { return this.structures.filter(s => !s.dead && s.team === team); }

  // ---------------------------------------------------------------- targeting
  chooseTarget(u) {
    const foes = this.enemiesOf(u.team);
    const near = (list, maxD) => { let best = null, bd = maxD; for (const f of list) { const d = Math.hypot(f.x - u.x, f.z - u.z) - (f.def.taunt ? 1.5 : 0); if (d < bd) { bd = d; best = f; } } return best; };
    if (u.order) { // holding a position: only engage enemies that come near it
      const o = u.order; let best = null, bd = Infinity;
      for (const f of foes) { if (Math.hypot(f.x - o.x, f.z - o.z) > o.leash) continue; const d = Math.hypot(f.x - u.x, f.z - u.z); if (d < bd) { bd = d; best = f; } }
      return best;
    }
    if (u.role === 'defender') {
      if (this.mode === 'raid') {
        const t = near(foes, 9);
        if (t && Math.hypot(t.x - u.home.x, t.z - u.home.z) < 11) return t;
        return null;
      }
      return near(foes, 999);
    }
    // attacker
    const aggro = u.range > 2 ? u.range + 0.6 : 2.8;
    if (u.def.pref !== 'wall') { const t = near(foes, aggro); if (t) return t; }
    const enemyTeam = u.team === 'player' ? 'enemy' : 'player';
    const all = this.structuresOf(enemyTeam);
    const nonWalls = all.filter(s => s.kind !== 'wall');
    let pool = nonWalls;
    if (u.def.pref === 'resource') { const r = nonWalls.filter(s => s.resource); if (r.length) pool = r; }
    if (u.def.pref === 'defense') { const r = nonWalls.filter(s => s.defense); if (r.length) pool = r; }
    if (u.def.pref === 'wall') { const r = all.filter(s => s.kind === 'wall'); if (r.length && nonWalls.length) pool = r; }
    let best = null, bd = Infinity;
    for (const s of pool) { const d = rectDist(u.x, u.z, s); if (d < bd) { bd = d; best = s; } }
    if (best) return best;
    return near(foes, 999);
  }
  inRange(u, t) {
    if (t.kind) return rectDist(u.x, u.z, t) <= u.range + 0.15;
    return Math.hypot(t.x - u.x, t.z - u.z) <= u.range + u.radius + t.radius;
  }
  repath(u) {
    const t = u.target; if (!t) { u.path = null; return; }
    const sx = cellOf(u.x), sz = cellOf(u.z);
    const breakWalls = u.role === 'attacker';
    const reach = Math.max(u.range, 0.9);
    let goal, tx, tz;
    if (t.kind) { goal = (x, z) => rectDist(x + 0.5, z + 0.5, t) <= reach; tx = Math.floor(t.cx); tz = Math.floor(t.cz); }
    else { goal = (x, z) => Math.hypot(x + 0.5 - t.x, z + 0.5 - t.z) <= reach + 0.3; tx = cellOf(t.x); tz = cellOf(t.z); }
    u.path = this.grid.path(sx, sz, goal, tx, tz, u.team, breakWalls, t.kind ? 6000 : 2500);
    u.pathT = t.kind ? 2.5 : 0.8;
  }

  // ---------------------------------------------------------------- damage
  damage(target, amount, src) {
    if (!target || target.dead) return;
    let dmg = amount;
    const srcTeam = src?.team;
    if (srcTeam && this.effects[srcTeam].fury > 0) dmg *= 1.5;
    if (target.kind) {
      if (target.kind === 'wall' && src?.def?.wallMult) dmg *= src.def.wallMult;
      if (target.resource && src?.def?.resMult) dmg *= src.def.resMult;
      if (src?.type === 'elephant' && target.kind !== 'wall') dmg *= 1.4;
      target.hp -= dmg;
      this.onStructureHit?.(target);
      if (target.hp <= 0) this.destroyStructure(target);
    } else {
      if (this.effects[target.team].protection > 0) dmg *= 0.5;
      if (target.def.armor) dmg *= 1 - target.def.armor;
      target.hp -= dmg;
      target.model.hit();
      if (target.hp <= 0) this.killUnit(target);
      else if (target.role === 'defender' && !target.target && src && !src.kind) target.target = src; // fight back
    }
  }
  destroyStructure(s) {
    if (s.dead) return;
    s.dead = true; s.hp = 0;
    if (s.kind !== 'wall') this.stats.destroyed++;
    if (s.loot) for (const [k, v] of Object.entries(s.loot)) this.stats.loot[k] = (this.stats.loot[k] || 0) + v;
    this.world.fx.explosion(s.cx, s.cz, s.size * 0.6);
    for (let i = 0; i < 4; i++) this.world.fx.darkSmoke(s.cx, 0.5 + i * 0.3, s.cz);
    this.sfx?.('collapse');
    this.onStructureDestroyed?.(s);
    if (s.bar) { this.removeBar(s.bar); s.bar = null; }
  }
  killUnit(u) {
    if (u.dead) return;
    u.dead = true; u.hp = 0; u.model.die();
    const bucket = u.team === 'player' ? this.stats.lost : this.stats.killed;
    bucket[u.type] = (bucket[u.type] || 0) + 1;
    this.removeBar(u.bar);
    this.sfx?.('death');
    this.onUnitDeath?.(u);
  }
  destruction() {
    const team = this.attackerTeam === 'player' ? 'enemy' : 'player';
    const list = this.structures.filter(s => s.team === team && s.kind !== 'wall');
    if (!list.length) return 0;
    return Math.round(list.filter(s => s.dead).length / list.length * 100);
  }
  hqDestroyed() { const team = this.attackerTeam === 'player' ? 'enemy' : 'player'; return this.structures.some(s => s.team === team && s.isHQ && s.dead); }

  // ---------------------------------------------------------------- abilities
  useAbility(id, team, point) {
    const own = this.units.filter(u => !u.dead && u.team === team);
    switch (id) {
      case 'healing': for (const u of own) { u.hp = Math.min(u.maxHp, u.hp + u.maxHp * 0.45); this.world.fx.heal(u.x, u.z); } break;
      case 'fury': this.effects[team].fury = 10; for (const u of own) this.world.fx.spark(u.x, 1, u.z, this.world.fx.goldMat, 3); break;
      case 'protection': this.effects[team].protection = 10; for (const u of own) this.world.fx.ring(u.x, u.z, 0x7ad7ff, 0.6); break;
      case 'thunder': {
        this.world.fx.lightning(point.x, point.z);
        for (const f of this.enemiesOf(team)) if (Math.hypot(f.x - point.x, f.z - point.z) < 3) this.damage(f, 140, null);
        for (const s of this.structures) if (!s.dead && s.team !== team && rectDist(point.x, point.z, s) < 2.5) this.damage(s, 260, null);
        break;
      }
      case 'earth': {
        this.world.fx.ring(point.x, point.z, 0xc98a3a, 4); this.world.fx.dust(point.x, point.z, 14);
        for (const f of this.enemiesOf(team)) if (Math.hypot(f.x - point.x, f.z - point.z) < 4) { f.slowT = 8; this.damage(f, 40, null); }
        for (const s of this.structures) if (!s.dead && s.team !== team && s.kind === 'wall' && rectDist(point.x, point.z, s) < 3.5) this.damage(s, s.maxHp * 0.5, null);
        break;
      }
    }
    this.sfx?.(id === 'thunder' ? 'thunder' : 'ability');
  }

  // ---------------------------------------------------------------- simulation step
  update(dt) {
    if (this.over) return;
    this.time += dt;
    for (const t of ['player', 'enemy']) for (const k of ['fury', 'protection']) this.effects[t][k] = Math.max(0, this.effects[t][k] - dt);
    for (let i = this.pending.length - 1; i >= 0; i--) { const p = this.pending[i]; p.t -= dt; if (p.t <= 0) { this.pending.splice(i, 1); p.fn(); } }
    for (let i = this.spawnQueue.length - 1; i >= 0; i--) { const q = this.spawnQueue[i]; q.t -= dt; if (q.t <= 0) { this.spawnQueue.splice(i, 1); this.spawn(q.type, q.team, q.x, q.z, q.level, q.role, q.mult); } }
    for (const u of this.units) this.updateUnit(u, dt);
    this.separate(dt);
    this.updateTowers(dt);
    // cleanup corpses
    for (let i = this.units.length - 1; i >= 0; i--) {
      const u = this.units[i];
      if (u.dead) { u.deadT += dt; u.model.update(dt); if (u.deadT > 2.2) { u.model.root.position.y -= dt * 0.6; } if (u.deadT > 3.5) { this.world.groups.units.remove(u.model.root); this.units.splice(i, 1); } }
    }
    this.updateBars();
  }
  updateUnit(u, dt) {
    if (u.dead) return;
    const fx = this.world.fx;
    const fury = this.effects[u.team].fury > 0;
    const spd = u.speed * (fury ? 1.35 : 1) * (u.slowT > 0 ? 0.45 : 1);
    u.slowT = Math.max(0, u.slowT - dt);
    u.cdLeft -= dt * (fury ? 1.5 : 1);
    u.retargetT -= dt; u.pathT -= dt;

    // ---- healer support behaviour
    if (u.def.support) {
      const allies = this.units.filter(a => !a.dead && a.team === u.team && a !== u);
      let tgt = null, worst = 0.97;
      for (const a of allies) { const r = a.hp / a.maxHp, d = Math.hypot(a.x - u.x, a.z - u.z); if (r < worst && d < 14) { worst = r; tgt = a; } }
      if (tgt) {
        const d = Math.hypot(tgt.x - u.x, tgt.z - u.z);
        if (d <= u.range) {
          this.face(u, tgt.x, tgt.z); u.model.play('idle');
          if (u.cdLeft <= 0) { u.cdLeft = u.cd; u.model.attack(); tgt.hp = Math.min(tgt.maxHp, tgt.hp + u.heal); fx.heal(tgt.x, tgt.z); this.sfx?.('heal'); }
          return;
        }
        this.moveToward(u, tgt.x, tgt.z, spd, dt); return;
      }
      // follow the closest front-line ally, staying behind
      let f = null, fd = Infinity; for (const a of allies) { if (a.def.support) continue; const d = Math.hypot(a.x - u.x, a.z - u.z); if (d < fd) { fd = d; f = a; } }
      if (f && fd > 2.6) this.moveToward(u, f.x, f.z, spd, dt); else u.model.play('idle');
      u.model.update(dt); return;
    }

    // ---- target maintenance
    const t = u.target;
    const invalid = !t || t.dead || (t.kind && t.hp <= 0);
    if (invalid || u.retargetT <= 0) {
      const nt = (invalid || !t?.kind || u.role === 'defender' || (u.def.pref !== 'wall')) ? this.chooseTarget(u) : t;
      if (u.blockWall && !u.blockWall.dead && !invalid) { /* keep breaking the wall in our path */ }
      else if (nt !== t) { u.target = nt; u.blockWall = null; this.repath(u); }
      u.retargetT = 0.6 + Math.random() * 0.4;
    }
    if (u.blockWall && u.blockWall.dead) { u.blockWall = null; this.repath(u); }
    const goal = u.blockWall || u.target;
    if (!goal && u.order) { this.goToOrder(u, spd, dt); return; }
    if (!goal) { // nothing to fight
      if (u.role === 'defender' && this.mode === 'raid' && Math.hypot(u.home.x - u.x, u.home.z - u.z) > 0.5) this.moveToward(u, u.home.x, u.home.z, spd, dt);
      else { u.model.play(this.isOverFor(u.team) ? 'victory' : 'idle'); u.model.update(dt); }
      return;
    }
    if (this.inRange(u, goal)) {
      const gx = goal.kind ? THREE.MathUtils.clamp(u.x, goal.x, goal.x + goal.size) : goal.x;
      const gz = goal.kind ? THREE.MathUtils.clamp(u.z, goal.z, goal.z + goal.size) : goal.z;
      this.face(u, gx, gz); u.model.play('idle');
      if (u.cdLeft <= 0) {
        u.cdLeft = u.cd; u.model.attack();
        const dmg = u.dmg;
        if (u.def.proj) {
          const from = new THREE.Vector3(u.x, 1.0, u.z);
          const to = new THREE.Vector3(gx, goal.kind ? 0.8 : 0.8, gz);
          const splash = u.def.splash;
          this.sfx?.(u.def.proj === 'bullet' ? 'gun' : u.def.proj === 'orb' ? 'orb' : 'bow');
          fx.shoot(u.def.proj, from, to, () => {
            this.damage(goal, dmg, u);
            if (splash) { for (const f of this.enemiesOf(u.team)) if (f !== goal && Math.hypot(f.x - gx, f.z - gz) < splash) this.damage(f, dmg * 0.6, u); fx.spark(gx, 0.6, gz, fx.sparkMat, 5); }
          });
        } else {
          this.pending.push({ t: 0.22, fn: () => { this.damage(goal, dmg, u); fx.spark(gx, 0.7, gz, fx.goldMat, 2); if (goal.kind) fx.dust(gx, gz, 1); } });
          this.sfx?.(goal.kind ? (u.def.wallMult ? 'smash' : 'hitWood') : 'hit');
        }
      }
      u.model.update(dt); return;
    }
    // ---- movement along path
    if (!u.path || (u.pathT <= 0 && !goal.kind) || (u.pathT <= 0 && u.path.length === 0)) this.repath(u);
    const path = u.path;
    if (!path || !path.length) {
      this.moveToward(u, goal.kind ? goal.cx : goal.x, goal.kind ? goal.cz : goal.z, spd, dt, true);
      return;
    }
    const next = path[0];
    const occ = this.grid.get(next.x, next.z);
    if (occ && !occ.dead && occ.kind === 'wall' && occ.team !== u.team) { u.blockWall = occ; u.model.update(dt); return; }
    if (occ && !occ.dead && occ.kind === 'building' && occ !== goal) { this.repath(u); u.model.update(dt); return; }
    const tx = next.x + 0.5, tz = next.z + 0.5;
    if (Math.hypot(tx - u.x, tz - u.z) < 0.25) { path.shift(); }
    this.moveToward(u, tx, tz, spd, dt);
  }
  // ---------------------------------------------------------------- player orders
  // order = { x, z, leash } makes a unit walk to (x, z), stay there and fight only what comes within `leash` of it.
  setOrder(u, order) {
    u.order = order; u.orderPath = null; u.target = null; u.blockWall = null; u.path = null; u.retargetT = 0;
  }
  goToOrder(u, spd, dt) {
    const o = u.order, d = Math.hypot(o.x - u.x, o.z - u.z);
    if (d < 0.3) { this.face(u, o.fx ?? u.x, o.fz ?? u.z + 1); u.model.play(this.isOverFor(u.team) ? 'victory' : 'idle'); u.model.update(dt); return; }
    if (!u.orderPath || u.orderPathT <= 0) {
      u.orderPath = this.grid.path(cellOf(u.x), cellOf(u.z), (x, z) => Math.hypot(x + 0.5 - o.x, z + 0.5 - o.z) < 0.9, cellOf(o.x), cellOf(o.z), u.team, false, 4000) || [];
      u.orderPathT = 2;
    }
    u.orderPathT -= dt;
    const p = u.orderPath;
    if (p.length) { const n = p[0], tx = n.x + 0.5, tz = n.z + 0.5; if (Math.hypot(tx - u.x, tz - u.z) < 0.3) p.shift(); this.moveToward(u, tx, tz, spd, dt); }
    else this.moveToward(u, o.x, o.z, spd, dt, true);
  }
  moveToward(u, tx, tz, spd, dt, safe = false) {
    const dx = tx - u.x, dz = tz - u.z, d = Math.hypot(dx, dz);
    if (d < 0.01) { u.model.play('idle'); u.model.update(dt); return; }
    const step = Math.min(d, spd * dt);
    const nx = u.x + dx / d * step, nz = u.z + dz / d * step;
    if (safe && this.grid.cost(cellOf(nx), cellOf(nz), u.team, false) === Infinity) { u.model.play('idle'); u.model.update(dt); return; }
    u.x = nx; u.z = nz;
    this.face(u, tx, tz);
    u.model.play(spd > 3 ? 'run' : 'walk');
    u.model.update(dt);
    u.model.root.position.set(u.x, 0, u.z);
  }
  face(u, tx, tz) {
    const target = Math.atan2(tx - u.x, tz - u.z);
    const r = u.model.root.rotation;
    let d = target - r.y; while (d > Math.PI) d -= Math.PI * 2; while (d < -Math.PI) d += Math.PI * 2;
    r.y += d * 0.3;
    u.model.root.position.set(u.x, 0, u.z);
  }
  separate() {
    const L = this.units;
    for (let i = 0; i < L.length; i++) {
      const a = L[i]; if (a.dead) continue;
      for (let j = i + 1; j < L.length; j++) {
        const b = L[j]; if (b.dead) continue;
        const dx = b.x - a.x, dz = b.z - a.z, d = Math.hypot(dx, dz), min = a.radius + b.radius;
        if (d > 0 && d < min) {
          const push = (min - d) / 2, ux = dx / d * push, uz = dz / d * push;
          this.tryMove(a, -ux, -uz); this.tryMove(b, ux, uz);
        }
      }
    }
  }
  tryMove(u, dx, dz) {
    const nx = u.x + dx, nz = u.z + dz;
    if (this.grid.cost(cellOf(nx), cellOf(nz), u.team, false) === Infinity && this.grid.cost(cellOf(u.x), cellOf(u.z), u.team, false) !== Infinity) return;
    u.x = nx; u.z = nz; u.model.root.position.set(u.x, 0, u.z);
  }
  updateTowers(dt) {
    const fx = this.world.fx;
    for (const s of this.structures) {
      if (s.dead) continue;
      if (s.aura) { // healing hut
        for (const u of this.units) if (!u.dead && u.team === s.team && Math.hypot(u.x - s.cx, u.z - s.cz) < s.aura.range && u.hp < u.maxHp) { u.hp = Math.min(u.maxHp, u.hp + s.aura.hps * dt); if (Math.random() < dt * 2) fx.heal(u.x, u.z); }
      }
      if (!s.defense) continue;
      s.cd -= dt;
      if (s.cd > 0) continue;
      let best = null, bd = s.defense.range;
      for (const u of this.units) { if (u.dead || u.team === s.team) continue; const d = Math.hypot(u.x - s.cx, u.z - s.cz); if (d < bd) { bd = d; best = u; } }
      if (!best) continue;
      s.cd = s.defense.cd;
      const from = new THREE.Vector3(s.cx, s.firePoint || 2.5, s.cz);
      const to = new THREE.Vector3(best.x, 0.8, best.z);
      const dmg = s.defense.dmg, kind = s.defense.proj, splash = s.defense.splash;
      const tgt = best;
      this.sfx?.(kind === 'bullet' ? 'gun' : kind === 'cannon' ? 'cannon' : 'bow');
      if (kind === 'cannon') { fx.smoke(from.x, from.y + 0.2, from.z, 1.1); fx.smoke(from.x, from.y + 0.3, from.z, 0.8); }
      fx.shoot(kind, from, to, () => {
        if (splash) { fx.explosion(to.x, to.z, 0.7); for (const u of this.units) if (!u.dead && u.team !== s.team && Math.hypot(u.x - to.x, u.z - to.z) < splash) this.damage(u, dmg, null); }
        else this.damage(tgt, dmg, null);
      });
    }
  }
  updateBars() {
    const cam = this.world.camera;
    const right = tmpV.set(1, 0, 0).applyQuaternion(cam.quaternion);
    const place = (bar, x, y, z, ratio, show) => {
      bar.bg.visible = bar.fg.visible = show;
      if (!show) return;
      const k = 0.45 * Math.max(0.7, this.world.cam.dist / 40);
      bar.bg.scale.set(bar.w * k, 0.13 * k, 1); bar.fg.scale.set((bar.w - 0.04) * k * Math.max(0, ratio), 0.08 * k, 1);
      bar.bg.position.set(x - right.x * bar.w * k / 2, y, z - right.z * bar.w * k / 2);
      bar.fg.position.set(bar.bg.position.x + right.x * 0.02 * k, y, bar.bg.position.z + right.z * 0.02 * k);
      bar.fg.material.color.set(ratio > 0.5 ? (bar.team === 'enemy' ? 0xe04a3a : 0x5be05b) : ratio > 0.25 ? 0xf0c030 : 0xe04a3a);
    };
    for (const u of this.units) if (!u.dead) { u.bar.team = u.team; place(u.bar, u.x, u.bar.h, u.z, u.hp / u.maxHp, u.hp < u.maxHp || u.team === 'enemy'); }
    for (const s of this.structures) {
      if (s.dead || s.hp >= s.maxHp) { if (s.bar) s.bar.bg.visible = s.bar.fg.visible = false; continue; }
      if (!s.bar) { s.bar = this.makeBar(0, s.team); s.bar.w = s.kind === 'wall' ? 0.8 : 1.4; }
      s.bar.team = s.team === 'player' ? 'player' : 'enemy';
      place(s.bar, s.cx, (s.height || 1.5) + 0.4, s.cz, s.hp / s.maxHp, true);
    }
  }
  isOverFor(team) { return this.enemiesOf(team).length === 0 && this.spawnQueue.length === 0; }
  aliveCount(team) { return this.units.filter(u => !u.dead && u.team === team).length + this.spawnQueue.filter(q => q.team === team).length; }
  dispose() {
    for (const u of this.units) this.world.groups.units.remove(u.model.root);
    this.units.length = 0;
    this.world.scene.remove(this.bars);
    for (const s of this.structures) s.bar = null;
    this.world.fx.clearProjectiles();
  }
}
