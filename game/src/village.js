// The player's village view: building & wall meshes, placement grid, labels, idle army, villagers, ambient life.
import * as THREE from 'three';
import { RESOURCES, BUILDINGS } from './config.js';
import { territoryBounds, wallMaxHp, buildingMaxHp } from './state.js';
import { buildingModel, wallModel, wallRubble, rubble } from './models/buildings.js';
import { createUnitModel, Humanoid } from './models/units.js';
import { getTex } from './textures.js';
import { flagSVG } from './flags.js';
import { NavGrid, cellOf } from './pathfinding.js';

const WHITE = new THREE.Color(0xffffff), GREEN = new THREE.Color(0x3cff5a), RED = new THREE.Color(0xff3030), YELLOW = new THREE.Color(0xffd12a), DIM = new THREE.Color(0x555555);

export class Village {
  constructor(world, game) {
    this.world = world; this.game = game;
    this.root = new THREE.Group(); world.groups.village.add(this.root);
    this.bMeshes = new Map(); this.wMeshes = new Map();
    this.labels = new Map();
    this.labelRoot = document.getElementById('labels');
    this.army = []; this.villagers = [];
    this.smokeT = 0;
    this.selected = null; this.placement = null;
    // placement grid overlay
    const geo = new THREE.PlaneGeometry(0.94, 0.94).rotateX(-Math.PI / 2);
    const m = new THREE.MeshBasicMaterial({ map: getTex('gridTile'), transparent: true, opacity: 0.75, depthWrite: false });
    this.gridMesh = new THREE.InstancedMesh(geo, m, 34 * 34);
    this.gridMesh.visible = false; this.gridMesh.renderOrder = 2; this.gridMesh.frustumCulled = false;
    for (let i = 0; i < 34 * 34; i++) this.gridMesh.setColorAt(i, WHITE);
    world.scene.add(this.gridMesh);
    // selection ring
    this.ring = new THREE.Mesh(new THREE.PlaneGeometry(1, 1).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ map: getTex('ring'), color: 0xffd12a, transparent: true, depthWrite: false }));
    this.ring.visible = false; this.ring.position.y = 0.08; world.scene.add(this.ring);
  }
  get s() { return this.game.state; }
  bounds() { return territoryBounds(this.s.territoryTier); }

  // ---------------------------------------------------------------- meshes
  rebuildAll() {
    for (const m of this.bMeshes.values()) this.root.remove(m);
    for (const m of this.wMeshes.values()) this.root.remove(m);
    this.bMeshes.clear(); this.wMeshes.clear();
    for (const l of this.labels.values()) l.el.remove();
    this.labels.clear();
    for (const b of this.s.buildings) this.refreshBuilding(b);
    for (const w of this.s.walls) this.refreshWall(w);
    this.refreshArmy();
    this.spawnVillagers();
  }
  refreshBuilding(b) {
    const old = this.bMeshes.get(b.id); if (old) this.root.remove(old);
    const def = BUILDINGS[b.type];
    const m = b.hp <= 0 && b.level > 0 ? rubble(def.size) : buildingModel(b.type, b.level, def.size);
    m.position.set(b.x + def.size / 2, 0, b.z + def.size / 2);
    m.rotation.y = (b.rot || 0) * Math.PI / 2;
    if (b.type === 'chief_hall' && !(b.hp <= 0 && b.level > 0)) m.add(this.nationFlag(def.size));
    m.userData.bid = b.id;
    m.traverse(o => { o.userData.bid = b.id; });
    this.root.add(m); this.bMeshes.set(b.id, m);
    return m;
  }
  // flagpole with the player's national flag, beside the Chief's Hall
  nationFlag(size) {
    const g = new THREE.Group(); g.position.set(-size / 2 - 0.15, 0, size / 2 + 0.15);
    g.add(new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.07, 4.2, 6), new THREE.MeshStandardMaterial({ color: 0x5a3a1e, roughness: 0.8 })));
    g.children[0].position.y = 2.1; g.children[0].castShadow = true;
    const knob = new THREE.Mesh(new THREE.SphereGeometry(0.09, 8, 6), new THREE.MeshStandardMaterial({ color: 0xd4a017, metalness: 0.6, roughness: 0.4 })); knob.position.y = 4.25; g.add(knob);
    const cv = document.createElement('canvas'); cv.width = 192; cv.height = 128;
    const tex = new THREE.CanvasTexture(cv); tex.colorSpace = THREE.SRGBColorSpace;
    const img = new Image();
    img.onload = () => { cv.getContext('2d').drawImage(img, 0, 0, 192, 128); tex.needsUpdate = true; };
    img.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(flagSVG(this.s.clan?.nation || 'zimbabwe').replace('<svg ', '<svg xmlns="http://www.w3.org/2000/svg" width="192" height="128" '));
    const geo = new THREE.PlaneGeometry(1.5, 1, 12, 4); geo.translate(0.75, 0, 0);
    const cloth = new THREE.Mesh(geo, new THREE.MeshStandardMaterial({ map: tex, side: THREE.DoubleSide, roughness: 0.9 }));
    cloth.position.y = 3.6; cloth.castShadow = true; g.add(cloth);
    cloth.userData.base = Float32Array.from(geo.attributes.position.array);
    this.flagCloth = cloth;
    return g;
  }
  waveFlag(t) {
    const c = this.flagCloth; if (!c) return;
    const pos = c.geometry.attributes.position, b = c.userData.base;
    for (let i = 0; i < pos.count; i++) { const x = b[i * 3]; pos.array[i * 3 + 2] = Math.sin(x * 3 - t * 4) * 0.12 * x; }
    pos.needsUpdate = true; c.geometry.computeVertexNormals();
  }
  removeBuildingMesh(id) { const m = this.bMeshes.get(id); if (m) this.root.remove(m); this.bMeshes.delete(id); const l = this.labels.get(id); if (l) { l.el.remove(); this.labels.delete(id); } }
  wallKey(w) { return `${w.x},${w.z}`; }
  refreshWall(w) {
    const k = this.wallKey(w), old = this.wMeshes.get(k); if (old) this.root.remove(old);
    const { ringMin, ringMax } = this.bounds();
    let m;
    if (w.hp <= 0) m = wallRubble();
    else {
      const side = w.gate ? (w.x === -1 ? -1 : 1) : 0;
      m = wallModel(w.level, side, w.hp < wallMaxHp(w) * 0.5);
      const alongZ = (w.x === ringMin || w.x === ringMax) && !(w.z === ringMin || w.z === ringMax);
      if (alongZ) m.rotation.y = Math.PI / 2;
      const corner = (w.x === ringMin || w.x === ringMax) && (w.z === ringMin || w.z === ringMax);
      if (corner) { const c2 = wallModel(w.level, 0, false); c2.rotation.y = Math.PI / 2; m.add(c2); }
    }
    m.position.set(w.x + 0.5, 0, w.z + 0.5);
    m.traverse(o => { o.userData.wallKey = k; });
    this.root.add(m); this.wMeshes.set(k, m);
  }
  pickables() { return [...this.bMeshes.values(), ...this.wMeshes.values()]; }

  // ---------------------------------------------------------------- occupancy & placement
  occupied(ignoreId = null) {
    const occ = new Map();
    for (const b of this.s.buildings) {
      if (b.id === ignoreId) continue;
      const sz = BUILDINGS[b.type].size;
      for (let x = b.x; x < b.x + sz; x++) for (let z = b.z; z < b.z + sz; z++) occ.set(`${x},${z}`, b);
    }
    return occ;
  }
  canPlace(type, x, z, ignoreId = null) {
    const sz = BUILDINGS[type].size, { min, max } = this.bounds();
    if (x < min || z < min || x + sz - 1 > max || z + sz - 1 > max) return false;
    const occ = this.occupied(ignoreId);
    for (let i = x; i < x + sz; i++) for (let j = z; j < z + sz; j++) if (occ.has(`${i},${j}`)) return false;
    return true;
  }
  findFreeSpot(type) {
    const { min, max } = this.bounds(), sz = BUILDINGS[type].size;
    const c = [];
    for (let x = min; x <= max - sz + 1; x++) for (let z = min; z <= max - sz + 1; z++) c.push([x, z]);
    c.sort((a, b) => Math.hypot(a[0] + sz / 2, a[1] + sz / 2 - 2) - Math.hypot(b[0] + sz / 2, b[1] + sz / 2 - 2));
    // prefer leaving a 1-tile gap around buildings
    for (const [x, z] of c) if (this.canPlace(type, x, z) && this.gapOk(type, x, z)) return { x, z };
    for (const [x, z] of c) if (this.canPlace(type, x, z)) return { x, z };
    return null;
  }
  gapOk(type, x, z) { const sz = BUILDINGS[type].size, occ = this.occupied(); for (let i = x - 1; i <= x + sz; i++) for (let j = z - 1; j <= z + sz; j++) if (occ.has(`${i},${j}`)) return false; return true; }
  showGrid(on) { this.gridMesh.visible = on; if (on) this.updateGrid(); }
  updateGrid() {
    const { min, max } = this.bounds();
    const occ = this.occupied(this.placement?.moving || null);
    const p = this.placement;
    const sel = this.selected && !p ? this.s.buildings.find(b => b.id === this.selected) : null;
    const dummy = new THREE.Object3D();
    let i = 0;
    for (let x = min; x <= max; x++) for (let z = min; z <= max; z++) {
      dummy.position.set(x + 0.5, 0.07, z + 0.5); dummy.updateMatrix();
      this.gridMesh.setMatrixAt(i, dummy.matrix);
      let c = occ.has(`${x},${z}`) ? DIM : WHITE;
      if (p) { const sz = BUILDINGS[p.type].size; if (x >= p.x && x < p.x + sz && z >= p.z && z < p.z + sz) c = p.valid ? GREEN : RED; }
      if (sel) { const sz = BUILDINGS[sel.type].size; if (x >= sel.x && x < sel.x + sz && z >= sel.z && z < sel.z + sz) c = YELLOW; }
      this.gridMesh.setColorAt(i, c);
      i++;
    }
    this.gridMesh.count = i;
    this.gridMesh.instanceMatrix.needsUpdate = true; this.gridMesh.instanceColor.needsUpdate = true;
  }
  // ghost preview for placement
  setGhost(type, x, z, valid, rot = 0) {
    if (!this.ghost || this.ghost.userData.type !== type) {
      if (this.ghost) this.world.scene.remove(this.ghost);
      const lv = this.placement?.moving ? this.s.buildings.find(b => b.id === this.placement.moving).level : 1;
      this.ghost = buildingModel(type, Math.max(1, lv), BUILDINGS[type].size);
      this.ghost.userData.type = type;
      this.ghost.traverse(o => { if (o.isMesh) { o.material = o.material.clone(); o.material.transparent = true; o.material.opacity = 0.75; } });
      this.world.scene.add(this.ghost);
    }
    const sz = BUILDINGS[type].size;
    this.ghost.position.set(x + sz / 2, 0.05, z + sz / 2);
    this.ghost.rotation.y = rot * Math.PI / 2;
    this.ghost.traverse(o => { if (o.isMesh) o.material.emissive?.set(valid ? 0x0a3a0a : 0x5a0a0a); });
  }
  clearGhost() { if (this.ghost) { this.world.scene.remove(this.ghost); this.ghost = null; } }
  select(id) {
    this.selected = id;
    const b = id && this.s.buildings.find(x => x.id === id);
    if (b) { const sz = BUILDINGS[b.type].size; this.ring.visible = true; this.ring.scale.setScalar(sz * 1.25); this.ring.position.set(b.x + sz / 2, 0.08, b.z + sz / 2); }
    else this.ring.visible = false;
    if (this.gridMesh.visible) this.updateGrid();
  }
  selectWall(w) {
    this.selected = null;
    if (w) { this.ring.visible = true; this.ring.scale.setScalar(1.6); this.ring.position.set(w.x + 0.5, 0.08, w.z + 0.5); }
    else this.ring.visible = false;
  }

  // ---------------------------------------------------------------- army on display & villagers
  refreshArmy() {
    for (const u of this.army) this.world.groups.units.remove(u.root);
    this.army = [];
    const barracks = this.s.buildings.filter(b => b.type === 'barracks' && b.level > 0);
    if (!barracks.length) return;
    const list = [];
    for (const [type, n] of Object.entries(this.s.army)) for (let i = 0; i < n; i++) list.push(type);
    list.sort((a, b) => (a === 'elephant') - (b === 'elephant'));
    const slots = [];
    for (const b of barracks) {
      for (let i = 0; i < 6; i++) slots.push({ x: b.x + 0.6 + (i % 3) * 0.9, z: b.z + 1.0 + Math.floor(i / 3) * 1.2, train: i % 2 === 0 });
    }
    // overflow: formation in front of the chief's hall
    const hall = this.s.buildings.find(b => b.type === 'chief_hall');
    for (let i = 0; i < 24; i++) slots.push({ x: (hall ? hall.x : 0) - 2 + (i % 8) * 0.9, z: (hall ? hall.z + 5.5 : 6) + Math.floor(i / 8) * 0.9, train: false, faceSouth: true });
    for (let i = 0; i < Math.min(list.length, slots.length); i++) {
      const t = list[i];
      const sl = t === 'elephant' ? { x: (hall ? hall.x + 6 : 6) + (i % 2) * 2.5, z: hall ? hall.z + 6.5 : 7 } : slots[i];
      const m = createUnitModel(t, this.s.unitLevels[t] || 1);
      m.root.position.set(sl.x, 0, sl.z); m.root.rotation.y = sl.faceSouth ? 0 : Math.random() * 0.6 - 0.3;
      m.play(sl.train ? 'train' : 'idle');
      this.world.groups.units.add(m.root); this.army.push(m);
    }
  }
  setArmyVisible(v) { for (const u of this.army) u.root.visible = v; for (const v2 of this.villagers) v2.model.root.visible = v; }
  navGrid() {
    const g = new NavGrid();
    for (const b of this.s.buildings) { const sz = BUILDINGS[b.type].size; const st = { kind: 'building' }; for (let x = b.x; x < b.x + sz; x++) for (let z = b.z; z < b.z + sz; z++) g.set(x, z, st); }
    for (const w of this.s.walls) if (w.hp > 0) g.set(w.x, w.z, { kind: 'wall', team: 'player', gate: w.gate });
    for (const k of this.world.obstacles) { const [x, z] = k.split(',').map(Number); g.set(x, z, { kind: 'tree' }); }
    return g;
  }
  spawnVillagers() {
    for (const v of this.villagers) this.world.groups.units.remove(v.model.root);
    this.villagers = [];
    const n = Math.min(10, 3 + this.s.buildings.filter(b => b.type === 'house').length);
    this.nav = this.navGrid();
    for (let i = 0; i < n; i++) {
      const p = this.randomFreeCell(); if (!p) break;
      const model = new Humanoid(i % 2 ? 'villagerF' : 'villager', 1, { scale: 0.92 });
      model.root.position.set(p.x + 0.5, 0, p.z + 0.5);
      this.world.groups.units.add(model.root);
      this.villagers.push({ model, x: p.x + 0.5, z: p.z + 0.5, path: null, wait: Math.random() * 4 });
    }
  }
  randomFreeCell() {
    const { min, max } = this.bounds();
    for (let k = 0; k < 60; k++) { const x = min + Math.floor(Math.random() * (max - min + 1)), z = min + Math.floor(Math.random() * (max - min + 1)); if (this.nav.cost(x, z, 'player', false) === 1) return { x, z }; }
    return null;
  }
  updateLife(dt) {
    this.flagT = (this.flagT || 0) + dt; this.waveFlag(this.flagT);
    for (const u of this.army) u.update(dt);
    for (const v of this.villagers) {
      if (!v.model.root.visible) continue;
      if (!v.path || !v.path.length) {
        v.model.play('idle'); v.model.update(dt);
        v.wait -= dt;
        if (v.wait <= 0) { const d = this.randomFreeCell(); if (d) v.path = this.nav.path(cellOf(v.x), cellOf(v.z), (x, z) => x === d.x && z === d.z, d.x, d.z, 'player', false, 1500); v.wait = 2 + Math.random() * 5; }
        continue;
      }
      const n = v.path[0], tx = n.x + 0.5, tz = n.z + 0.5, dx = tx - v.x, dz = tz - v.z, d = Math.hypot(dx, dz);
      if (d < 0.1) { v.path.shift(); continue; }
      const st = Math.min(d, 1.3 * dt); v.x += dx / d * st; v.z += dz / d * st;
      v.model.root.position.set(v.x, 0, v.z); v.model.root.rotation.y = Math.atan2(dx, dz);
      v.model.play('walk'); v.model.update(dt);
    }
    // chimney smoke & spinning parts
    this.smokeT -= dt;
    if (this.smokeT <= 0) {
      this.smokeT = 0.5;
      for (const b of this.s.buildings) {
        const m = this.bMeshes.get(b.id); const sm = m?.userData.smoke;
        if (sm && Math.random() < 0.35) this.world.fx.smoke(m.position.x + sm[0], sm[1], m.position.z + sm[2], 0.5);
        if (b.hp <= 0 && Math.random() < 0.5) this.world.fx.darkSmoke(m.position.x, 0.4, m.position.z);
      }
    }
    for (const m of this.bMeshes.values()) for (const c of m.children) if (c.userData.spin) c.rotation.x += dt * 1.2;
  }

  // ---------------------------------------------------------------- labels (collect bubbles, timers)
  label(id) {
    let l = this.labels.get(id);
    if (!l) {
      const el = document.createElement('div'); el.className = 'blabel';
      el.innerHTML = '<div class="bubble"></div><div class="timer"><span class="tt"></span><div class="bar"><i></i></div></div><div class="stock"><i></i></div>';
      this.labelRoot.appendChild(el);
      l = { el, bubble: el.querySelector('.bubble'), timer: el.querySelector('.timer'), tt: el.querySelector('.tt'), fill: el.querySelector('.bar i'), stock: el.querySelector('.stock'), stockFill: el.querySelector('.stock i'), key: null };
      el.querySelector('.bubble').addEventListener('pointerdown', e => { e.stopPropagation(); this.game.collect(id); });
      this.labels.set(id, l);
    }
    return l;
  }
  updateLabels(now, hidden) {
    for (const b of this.s.buildings) {
      const l = this.label(b.id);
      if (hidden) { l.el.style.display = 'none'; continue; }
      const def = BUILDINGS[b.type];
      const m = this.bMeshes.get(b.id); if (!m) continue;
      const h = (m.userData.height || 1.5) + 0.6;
      const p = this.world.project(new THREE.Vector3(m.position.x, h, m.position.z));
      if (!p.visible) { l.el.style.display = 'none'; continue; }
      l.el.style.display = '';
      l.el.style.transform = `translate(${p.x}px, ${p.y}px)`;
      // timer
      let timerText = null, frac = 0;
      if (b.upgradeEnd) {
        const total = (b.upgradeTotal || 1) * 1000, left = Math.max(0, b.upgradeEnd - now);
        timerText = `${b.level === 0 ? 'Building' : 'Upgrading'}… ${fmtTime(left / 1000)}`; frac = 1 - left / total;
      } else if (b.type === 'barracks' && this.s.training.length && this.s.buildings.find(x => x.type === 'barracks' && x.level > 0)?.id === b.id) {
        const q = this.s.training[0]; const total = q.end - q.start, left = Math.max(0, q.end - now);
        timerText = `Training… ${fmtTime(left / 1000)}`; frac = 1 - left / total;
      }
      l.timer.style.display = timerText ? '' : 'none';
      if (timerText) { l.tt.textContent = timerText; l.fill.style.width = `${Math.round(frac * 100)}%`; }
      // collect bubble
      let bub = '';
      if (def.prod && b.level > 0 && b.hp > 0 && !b.upgradeEnd) {
        const st = this.game.stored(b);
        if (st >= Math.max(1, def.prod.store[b.level - 1] * 0.15)) bub = def.prod.res;
      }
      // storage meter: how full this producer is
      const showStock = def.prod && b.level > 0 && b.hp > 0 && !b.upgradeEnd;
      l.stock.style.display = showStock ? '' : 'none';
      if (showStock) { l.stockFill.style.width = `${Math.min(100, this.game.stored(b) / def.prod.store[b.level - 1] * 100)}%`; l.stockFill.style.background = RESOURCES[def.prod.res].color; }
      if (bub !== l.key) { l.key = bub; l.bubble.style.display = bub ? '' : 'none'; if (bub) l.bubble.innerHTML = this.game.ui.icon(bub); }
      if (b.hp <= 0 && b.level > 0) { l.timer.style.display = ''; l.tt.textContent = 'Destroyed — repair'; l.fill.style.width = '0%'; }
    }
    for (const [id, l] of this.labels) if (!this.s.buildings.some(b => b.id === id)) { l.el.remove(); this.labels.delete(id); }
  }
}

export function fmtTime(sec) {
  sec = Math.ceil(sec);
  if (sec < 60) return `${sec}s`;
  const m = Math.floor(sec / 60), s = sec % 60;
  if (m < 60) return `${m}m ${s.toString().padStart(2, '0')}s`;
  return `${Math.floor(m / 60)}h ${m % 60}m`;
}
