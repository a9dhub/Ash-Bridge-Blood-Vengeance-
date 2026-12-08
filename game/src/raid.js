// Enemy settlement generation for campaign stages and rival raids (colonial expedition camps and raider camps).
import * as THREE from 'three';
import { enemyBuildingModel, wallModel, wallRubble, rubble } from './models/buildings.js';

export const ENEMY_BUILDINGS = {
  col_hq: { name: 'Expedition Command', size: 4, hp: 900, hq: true, loot: { gold: 160, timber: 120, grain: 100 } },
  col_depot: { name: 'Supply Depot', size: 3, hp: 380, resource: true, loot: { grain: 220, timber: 180 } },
  col_gold: { name: 'Gold Store', size: 3, hp: 420, resource: true, loot: { gold: 300 } },
  col_tent: { name: 'Army Tent', size: 3, hp: 300, loot: { grain: 60 } },
  col_tower: { name: 'Rifle Tower', size: 2, hp: 420, defense: { range: 7, dmg: 13, cd: 1.7, proj: 'bullet' } },
  col_cannon: { name: 'Field Cannon', size: 2, hp: 520, defense: { range: 6.5, dmg: 26, cd: 2.8, proj: 'cannon', splash: 1.3 } },
  rd_hq: { name: "Raider Chief's Tent", size: 4, hp: 700, hq: true, loot: { gold: 120, grain: 120, timber: 80 } },
  rd_tent: { name: 'Raider Tent', size: 3, hp: 260, loot: { grain: 70, timber: 40 } },
  rd_loot: { name: 'Stolen Goods', size: 3, hp: 300, resource: true, loot: { gold: 220, grain: 150, stone: 60 } },
  rd_tower: { name: 'Lookout Tower', size: 2, hp: 330, defense: { range: 6, dmg: 9, cd: 1.3, proj: 'arrow' } },
};

function rng(seed) { let s = (seed * 9301 + 49297) % 233280 || 1; return () => (s = (s * 16807) % 2147483647) / 2147483647; }

export function generateBase({ faction, d, seed = 1 }) {
  const r = rng(seed + d * 101 + (faction === 'colonial' ? 7 : 3));
  const P = faction === 'colonial' ? 'col_' : 'rd_';
  const list = [];
  const occ = new Set();
  const free = (x, z, s, gap = 1) => { for (let i = x - gap; i < x + s + gap; i++) for (let j = z - gap; j < z + s + gap; j++) if (occ.has(`${i},${j}`)) return false; return true; };
  const mark = (x, z, s) => { for (let i = x; i < x + s; i++) for (let j = z; j < z + s; j++) occ.add(`${i},${j}`); };
  const add = (type, x, z) => { const def = ENEMY_BUILDINGS[type]; mark(x, z, def.size); list.push({ type, x, z, size: def.size }); };
  add(P + 'hq', -2, -2);
  const others = [];
  const nOthers = d === 0 ? 1 : Math.min(8, 1 + d);
  const pool = faction === 'colonial' ? ['col_depot', 'col_gold', 'col_tent'] : ['rd_loot', 'rd_tent', 'rd_loot'];
  for (let i = 0; i < nOthers; i++) others.push(pool[i % pool.length]);
  const towers = d === 0 ? 0 : Math.min(5, Math.ceil(d / 2));
  for (let i = 0; i < towers; i++) others.push(P + 'tower');
  if (faction === 'colonial' && d >= 4) for (let i = 0; i < Math.min(3, Math.floor((d - 2) / 2)); i++) others.push('col_cannon');
  const radius = 4 + Math.min(4, d * 0.6);
  for (const type of others) {
    const s = ENEMY_BUILDINGS[type].size;
    let placed = false;
    for (let k = 0; k < 400 && !placed; k++) {
      const a = r() * Math.PI * 2, rr = radius * (0.7 + r() * 0.6) + k * 0.02;
      const x = Math.round(Math.cos(a) * rr - s / 2), z = Math.round(Math.sin(a) * rr - s / 2);
      if (free(x, z, s, type.endsWith('tower') || type === 'col_cannon' ? 0 : 1)) { add(type, x, z); placed = true; }
    }
  }
  // wall ring
  let walls = [];
  if (d >= 2) {
    let mnx = Infinity, mnz = Infinity, mxx = -Infinity, mxz = -Infinity;
    for (const b of list) { mnx = Math.min(mnx, b.x); mnz = Math.min(mnz, b.z); mxx = Math.max(mxx, b.x + b.size - 1); mxz = Math.max(mxz, b.z + b.size - 1); }
    mnx -= 2; mnz -= 2; mxx += 2; mxz += 2;
    const level = Math.min(4, 1 + Math.floor((d - 2) / 2));
    for (let x = mnx; x <= mxx; x++) for (let z = mnz; z <= mxz; z++) {
      if (x !== mnx && x !== mxx && z !== mnz && z !== mxz) continue;
      walls.push({ x, z, level, ringMin: [mnx, mnz], ringMax: [mxx, mxz] });
    }
  }
  // defenders
  const defenders = [];
  const roster = faction === 'colonial' ? ['col_infantry', 'col_marksman', 'col_infantry', 'col_engineer'] : ['raider', 'raider_archer', 'raider', 'raider_brute'];
  const nDef = Math.max(0, d === 0 ? 0 : Math.round(d * 1.3));
  for (let i = 0; i < nDef; i++) {
    const a = (i / Math.max(1, nDef)) * Math.PI * 2;
    defenders.push({ type: roster[i % roster.length], x: Math.cos(a) * 3.2 + 0.0, z: Math.sin(a) * 3.2 + 0.0 + (Math.abs(Math.sin(a)) < 0.5 ? 0 : 0) });
  }
  if (d >= 5) defenders.push({ type: faction === 'colonial' ? 'col_officer' : 'raider_warlord', x: 0, z: 3 });
  return { faction, d, buildings: list, walls, defenders, mult: 1 + d * 0.22, dmgMult: 1 + d * 0.12 };
}

// Build meshes + battle structures for an enemy base. Returns { group, structures }.
export function createEnemyBase(base) {
  const group = new THREE.Group();
  const structures = [];
  for (const b of base.buildings) {
    const def = ENEMY_BUILDINGS[b.type];
    const m = enemyBuildingModel(b.type);
    m.position.set(b.x + b.size / 2, 0, b.z + b.size / 2);
    group.add(m);
    const hp = Math.round(def.hp * base.mult);
    const loot = {}; for (const [k, v] of Object.entries(def.loot || {})) loot[k] = Math.round(v * (1 + base.d * 0.45));
    structures.push({
      kind: 'building', team: 'enemy', type: b.type, name: def.name, x: b.x, z: b.z, size: b.size, hp, maxHp: hp,
      isHQ: !!def.hq, resource: !!def.resource, loot,
      defense: def.defense ? { ...def.defense, dmg: def.defense.dmg * base.dmgMult } : null,
      mesh: m, height: m.userData.height, firePoint: m.userData.firePoint,
    });
  }
  for (const w of base.walls) {
    const [mnx, mnz] = w.ringMin, [mxx, mxz] = w.ringMax;
    const m = wallModel(w.level, 0, false, base.faction);
    const alongZ = (w.x === mnx || w.x === mxx) && !(w.z === mnz || w.z === mxz);
    if (alongZ) m.rotation.y = Math.PI / 2;
    m.position.set(w.x + 0.5, 0, w.z + 0.5);
    group.add(m);
    const hp = Math.round([300, 600, 1000, 1600][w.level - 1] * (base.faction === 'raider' ? 0.8 : 1) * (1 + base.d * 0.1));
    structures.push({ kind: 'wall', team: 'enemy', type: 'wall', x: w.x, z: w.z, size: 1, hp, maxHp: hp, mesh: m, height: 1.2, wallMeta: w });
  }
  return { group, structures };
}

export function swapToRubble(s, group) {
  if (!s.mesh) return;
  const pos = s.mesh.position.clone();
  group.remove(s.mesh);
  const r = s.kind === 'wall' ? wallRubble() : rubble(s.size);
  r.position.copy(pos); group.add(r); s.mesh = r;
}
export function swapToDamaged(s, group, faction) {
  if (s.kind !== 'wall' || s.damagedShown || s.hp > s.maxHp * 0.5 || s.dead) return;
  s.damagedShown = true;
  const pos = s.mesh.position.clone(), rotY = s.mesh.rotation.y;
  group.remove(s.mesh);
  const m = wallModel(s.wallMeta.level, 0, true, faction); m.position.copy(pos); m.rotation.y = rotY; group.add(m); s.mesh = m;
}
