// Stylised building, wall and enemy-structure models. Every core building has 4 visually distinct levels.
import * as THREE from 'three';
import { M, mat } from '../textures.js';
import { box, cyl, cone, sphere, ico, torus, plane, rot, scl, grp, hut, pots, banner, torch, bake } from './kit.js';

const templates = new Map();
function cached(key, fn) {
  if (!templates.has(key)) {
    const g = fn();
    const baked = bake(g);
    baked.userData = { ...g.userData };
    templates.set(key, baked);
  }
  const t = templates.get(key);
  const c = t.clone(true);
  c.userData = { ...t.userData };
  return c;
}
const pick = (L, ...v) => v[Math.min(v.length, L) - 1];

// ---------------------------------------------------------------- helpers
function ground(g, size, m = M.dirt, h = 0.06) { const p = box(size, h, size, m, 0, h / 2, 0); p.castShadow = false; g.add(p); }
function rocks(g, list) { for (const [x, z, s, y = 0] of list) g.add(scl(ico(0.5, M.rock, x, y + 0.2 * s, z), s, s * 0.7, s)); }
function stoneBand(g, r, h, y, m = M.stone) { g.add(cyl(r, r * 1.04, h, m, 0, y + h / 2, 0, 18)); }
function fence(g, half, h, step = 0.35, skipFront = 0) {
  for (let i = -half; i <= half + 0.001; i += step) {
    for (const [x, z] of [[i, -half], [i, half], [-half, i], [half, i]]) {
      if (skipFront && z === half && Math.abs(x) < skipFront) continue;
      g.add(cyl(0.035, 0.045, h, M.wood, x, h / 2, z, 5));
    }
  }
  for (const s of [-1, 1]) {
    g.add(box(half * 2, 0.05, 0.05, M.wood, 0, h * 0.7, s * half));
    g.add(box(0.05, 0.05, half * 2, M.wood, s * half, h * 0.7, 0));
  }
}

// ---------------------------------------------------------------- buildings
const B = {
  chief_hall(L) {
    const g = new THREE.Group();
    const r = pick(L, 1.25, 1.4, 1.45, 1.55);
    let base = 0;
    ground(g, 3.8, M.dirt);
    if (L >= 3) {
      base = L === 4 ? 0.55 : 0.35;
      g.add(box(3.7, base, 3.7, L === 4 ? M.chevron : M.stone, 0, base / 2, 0));
      if (L === 4) g.add(box(3.2, 0.25, 3.2, M.stone, 0, base + 0.12, 0)), base += 0.25;
      for (let i = 0; i < 3; i++) g.add(box(1.1, base * (1 - i / 3), 0.25, M.stone, 0, base * (1 - i / 3) / 2, 1.85 + i * 0.22));
    }
    const wallH = pick(L, 1.0, 1.15, 1.25, 1.35), roofH = pick(L, 1.3, 1.55, 1.7, 1.95);
    const h = hut(r, wallH, roofH, L === 1 ? M.dagaPlain : M.daga, M.thatch, { tier: L >= 2, finial: L >= 3 ? M.gold : null });
    h.position.y = base; g.add(h);
    if (L >= 2) { // veranda posts
      const n = L >= 3 ? 10 : 8;
      for (let i = 0; i < n; i++) {
        const a = (i / n) * Math.PI * 2 + 0.3;
        g.add(cyl(0.06, 0.07, wallH + 0.15, L >= 4 ? M.ivory : M.wood, Math.cos(a) * (r + 0.32), base + (wallH + 0.15) / 2, Math.sin(a) * (r + 0.32), 6));
      }
      g.add(rot(torus(r + 0.32, 0.05, L >= 3 ? M.gold : M.wood, 0, base + wallH + 0.15, 0), Math.PI / 2, 0, 0));
    }
    if (L >= 4) { // ivory tusk arch at the entrance
      for (const s of [-1, 1]) {
        const t = torus(0.55, 0.07, M.ivory, s * 0.45, base + 0.05, r + 0.15, Math.PI * 0.55);
        t.rotation.set(0, 0, s > 0 ? Math.PI * 0.45 : 0); g.add(t);
      }
      g.add(rot(torus(r * 1.02, 0.06, M.gold, 0, base + wallH * 0.65, 0), Math.PI / 2, 0, 0));
    }
    const torches = pick(L, 2, 2, 4, 6);
    for (let i = 0; i < torches; i++) {
      const a = Math.PI / 2 + (i - (torches - 1) / 2) * 0.55;
      torch(g, Math.cos(a) * (r + 0.55), Math.sin(a) * (r + 0.55) + (L >= 3 ? 0.15 : 0), base + 0.9, M.darkWood, M.fire);
    }
    if (L >= 2) for (const s of [-1, 1]) banner(g, s * 1.55, 1.55, pick(L, 0, 2.0, 2.3, 2.6), M.darkWood, M.cloth, L >= 3 ? M.gold : null);
    if (L >= 4) for (const s of [-1, 1]) banner(g, s * 1.6, -1.5, 2.6, M.darkWood, M.cloth, M.gold);
    pots(g, [[-1.5, 1.2, 1], [1.45, -1.3, 0.9], [-1.4, -1.4, 0.8]].slice(0, L >= 2 ? 3 : 1), M.pot);
    g.userData.height = base + wallH + roofH;
    return g;
  },
  house(L) {
    const g = new THREE.Group();
    const r = pick(L, 0.55, 0.62, 0.66, 0.7);
    let base = 0;
    if (L >= 3) { base = 0.16; g.add(cyl(r + 0.18, r + 0.22, base, M.stone, 0, base / 2, 0, 16)); }
    const h = hut(r, pick(L, 0.5, 0.58, 0.62, 0.66), pick(L, 0.75, 0.85, 0.9, 1.0), L === 1 ? M.dagaPlain : M.daga, M.thatch, { tier: L >= 3, finial: L >= 4 ? M.gold : null });
    h.position.y = base; g.add(h);
    if (L >= 2) pots(g, [[0.65, 0.45, 0.6], [-0.65, 0.4, 0.55]], M.pot);
    if (L >= 4) banner(g, -0.78, -0.55, 1.5, M.darkWood, M.cloth, M.gold);
    if (L >= 3) torch(g, 0.55, 0.75, 0.6, M.darkWood, M.fire);
    g.userData.height = base + 1.4;
    g.userData.smoke = [0, base + 1.3, 0];
    return g;
  },
  gold_mine(L) {
    const g = new THREE.Group();
    ground(g, 2.8, M.dirt);
    rocks(g, [[-0.6, -0.7, 1.6], [0.5, -0.8, 1.4], [0.0, -0.4, 1.2, 0.3], [-1.0, 0.1, 0.9], [1.0, -0.1, 0.8]]);
    g.add(box(0.7, 0.75, 0.3, M.black, 0, 0.37, -0.1));
    for (const s of [-1, 1]) g.add(cyl(0.06, 0.07, 0.9, M.wood, s * 0.42, 0.45, 0.05, 6));
    g.add(box(1.0, 0.1, 0.12, M.wood, 0, 0.92, 0.05));
    // cart with gold
    g.add(box(0.6, 0.3, 0.4, M.darkWood, 0.55, 0.3, 0.8));
    for (const s of [-1, 1]) for (const t of [-1, 1]) g.add(rot(cyl(0.1, 0.1, 0.05, M.black, 0.55 + s * 0.22, 0.12, 0.8 + t * 0.2, 8), Math.PI / 2, 0, 0));
    const nug = pick(L, 4, 6, 8, 12);
    for (let i = 0; i < nug; i++) g.add(ico(0.09 + (i % 3) * 0.02, M.gold, 0.4 + (i % 4) * 0.1, 0.5 + Math.floor(i / 4) * 0.07, 0.72 + (i % 2) * 0.15));
    // rail tracks
    for (const s of [-1, 1]) g.add(box(0.04, 0.03, 1.2, M.iron, s * 0.15, 0.08, 0.6));
    if (L >= 2) { // headframe with pulley
      for (const s of [-1, 1]) g.add(rot(cyl(0.05, 0.06, 1.8, M.wood, s * 0.35, 1.1, -0.9, 6), 0, 0, s * -0.2));
      g.add(rot(torus(0.22, 0.04, M.iron, 0, 1.9, -0.9), 0, 0, 0));
      g.add(box(0.9, 0.08, 0.08, M.wood, 0, 1.9, -0.9));
    }
    if (L >= 3) { g.add(box(2.6, 0.45, 0.25, M.stone, 0, 0.22, 1.25)); g.children.at(-1).position.x = -0.15; g.add(box(0.25, 0.45, 1.6, M.stone, -1.25, 0.22, 0.4)); }
    if (L >= 3) for (let i = 0; i < 6; i++) g.add(ico(0.13, M.gold, -0.7 + (i % 3) * 0.22, 0.12 + Math.floor(i / 3) * 0.12, 0.65));
    if (L >= 4) { banner(g, 1.2, 1.1, 2.0, M.darkWood, M.cloth, M.gold); torch(g, -1.1, 1.1, 1.0, M.darkWood, M.fire); torch(g, 1.15, -1.1, 1.0, M.darkWood, M.fire); }
    g.userData.height = L >= 2 ? 2.1 : 1.3;
    return g;
  },
  farm(L) {
    const g = new THREE.Group();
    const p = box(2.8, 0.08, 2.8, mat('farmSoil', { map: 'dirt', color: 0x9a6b4a }), 0, 0.04, 0); p.castShadow = false; g.add(p);
    const rows = pick(L, 4, 5, 6, 6);
    const span = 2.3;
    for (let i = 0; i < rows; i++) {
      const z = -span / 2 + (i / (rows - 1)) * span * (L >= 3 ? 0.75 : 1) - (L >= 3 ? 0.15 : 0);
      g.add(box(2.4, 0.08, 0.18, mat('ridge', { map: 'dirt', color: 0x7a5038 }), 0, 0.1, z));
      for (let x = -1.05; x <= 1.06; x += 0.3) {
        g.add(cone(0.1, 0.38, M.crop, x, 0.32, z, 5));
        if (L >= 2) g.add(sphere(0.05, M.grainHead, x, 0.55, z, 5, 4));
      }
    }
    fence(g, 1.4, 0.4, 0.4, 0.4);
    if (L >= 2) { // small granary on stilts
      const gx = 1.05, gz = -1.05;
      for (const s of [-1, 1]) for (const t of [-1, 1]) g.add(cyl(0.03, 0.03, 0.4, M.wood, gx + s * 0.18, 0.2, gz + t * 0.18, 5));
      g.add(cyl(0.3, 0.27, 0.4, M.dagaPlain, gx, 0.6, gz, 10));
      g.add(cone(0.42, 0.4, M.thatch, gx, 1.0, gz, 10));
    }
    if (L >= 3) { const w = box(2.7, 0.05, 0.3, M.water, 0, 0.1, 1.15); w.castShadow = false; g.add(w); }
    if (L >= 4) {
      const wheel = new THREE.Group(); wheel.userData.dynamic = true; wheel.userData.spin = 'z';
      wheel.add(rot(torus(0.45, 0.05, M.wood), 0, 0, 0));
      for (let i = 0; i < 8; i++) { const a = i / 8 * Math.PI * 2; wheel.add(rot(box(0.9, 0.06, 0.15, M.wood), 0, 0, a)); }
      wheel.position.set(-1.25, 0.5, 1.15); wheel.rotation.y = Math.PI / 2;
      wheel.traverse(o => { o.castShadow = true; });
      g.add(wheel);
      g.add(box(0.12, 0.6, 0.12, M.wood, -1.25, 0.3, 0.85));
    }
    g.userData.height = 1.0;
    return g;
  },
  timber_yard(L) {
    const g = new THREE.Group();
    ground(g, 2.8, M.dirt);
    if (L >= 3) g.add(box(1.6, 0.2, 1.3, M.stone, -0.5, 0.1, -0.6));
    const sb = L >= 3 ? 0.2 : 0;
    // shed
    for (const [x, z] of [[-1.2, -1.15], [0.2, -1.15], [-1.2, -0.05], [0.2, -0.05]]) g.add(cyl(0.05, 0.06, 1.1, M.wood, x, sb + 0.55, z, 6));
    g.add(rot(box(1.7, 0.1, 1.45, M.thatch, -0.5, sb + 1.15, -0.6), 0.15, 0, 0));
    const piles = pick(L, 1, 2, 2, 3);
    for (let p = 0; p < piles; p++) {
      const px = 0.95 - p * 0.75 + (p ? 0.0 : 0), pz = 0.85;
      let n = 0;
      for (let r = 0; r < 3; r++) for (let i = 0; i < 3 - r; i++) {
        g.add(rot(cyl(0.11, 0.11, 0.65, M.bark, px - 0.11 * (2 - r) + i * 0.22, 0.12 + r * 0.19, pz, 8), Math.PI / 2, Math.PI / 2, 0)); n++;
      }
    }
    // stump + axe
    g.add(cyl(0.2, 0.22, 0.3, M.bark, 0.9, 0.15, -0.6, 10));
    g.add(rot(cyl(0.025, 0.025, 0.5, M.wood, 0.9, 0.45, -0.6, 5), 0.5, 0, 0.3));
    g.add(box(0.15, 0.1, 0.03, M.iron, 0.97, 0.66, -0.5));
    if (L >= 2) { g.add(box(0.8, 0.05, 0.3, M.wood, -0.5, sb + 0.5, -0.6)); g.add(box(0.05, 0.5, 0.05, M.iron, -0.5, sb + 0.75, -0.6)); }
    if (L >= 4) { banner(g, 1.25, -1.2, 2.0, M.darkWood, M.cloth, M.gold); torch(g, -1.25, 1.2, 0.9, M.darkWood, M.fire); }
    g.userData.height = 1.4;
    return g;
  },
  quarry(L) {
    const g = new THREE.Group();
    ground(g, 2.8, mat('quarryGround', { map: 'rock', color: 0xb0a48f }));
    rocks(g, [[-0.6, -0.6, 1.7], [0.4, -0.9, 1.3], [-1.0, 0.2, 1.0], [0.9, -0.2, 0.8]]);
    const blocks = pick(L, 3, 5, 8, 11);
    for (let i = 0; i < blocks; i++) {
      const x = 0.25 + (i % 3) * 0.36, y = 0.13 + Math.floor(i / 6) * 0.25, z = 0.55 + (Math.floor(i / 3) % 2) * 0.4;
      g.add(box(0.32, 0.24, 0.34, M.stone, x, y, z));
    }
    // crane
    g.add(cyl(0.06, 0.07, 1.8, M.wood, -0.8, 0.9, 0.8, 6));
    g.add(rot(box(1.3, 0.07, 0.07, M.wood, -0.35, 1.7, 0.8), 0, 0, -0.1));
    g.add(cyl(0.01, 0.01, 0.8, M.black, 0.25, 1.25, 0.8, 4));
    g.add(box(0.28, 0.2, 0.28, M.stone, 0.25, 0.8, 0.8));
    if (L >= 2) { g.add(box(0.35, 0.12, 0.6, M.wood, -0.3, 0.08, 1.05)); }
    if (L >= 3) { for (let i = 0; i < 5; i++) g.add(box(0.5, 0.3, 0.25, M.stone, -1.2 + i * 0.5, 0.15, -1.25)); }
    if (L >= 4) { banner(g, 1.25, -1.25, 2.1, M.darkWood, M.cloth, M.gold); torch(g, 1.2, 1.25, 0.9, M.darkWood, M.fire); }
    g.userData.height = 1.9;
    return g;
  },
  bloom_garden(L) {
    const g = new THREE.Group();
    ground(g, 2.8, mat('gardenGrass', { map: 'grass', color: 0xa6d07a }));
    g.add(cyl(1.25, 1.3, 0.14, mat('soilDark', { map: 'dirt', color: 0x6a4030 }), 0, 0.09, 0, 20));
    const ring = cyl(1.3, 1.32, 0.2, M.stone, 0, 0.1, 0, 20); g.add(ring);
    const plants = pick(L, 5, 7, 9, 12);
    const inner = L >= 3 ? 0.6 : 0;
    for (let i = 0; i < plants; i++) {
      const a = (i / plants) * Math.PI * 2;
      const rr = inner ? 0.95 : (i % 2 ? 0.85 : 0.4);
      bloomPlant(g, Math.cos(a) * rr, Math.sin(a) * rr, 0.8 + (i % 3) * 0.15);
    }
    if (!inner) bloomPlant(g, 0, 0, 1.2);
    if (L >= 3) { g.add(cyl(0.55, 0.55, 0.12, M.stone, 0, 0.16, 0, 18)); const w = cyl(0.48, 0.48, 0.05, M.water, 0, 0.21, 0, 18); w.castShadow = false; g.add(w); bloomPlant(g, 0, 0, 1.3); }
    if (L >= 4) for (let i = 0; i < 4; i++) { const a = i / 4 * Math.PI * 2 + Math.PI / 4; g.add(box(0.18, 1.0, 0.14, M.stone, Math.cos(a) * 1.3, 0.5, Math.sin(a) * 1.3)); g.add(sphere(0.07, M.glow, Math.cos(a) * 1.3, 1.08, Math.sin(a) * 1.3, 8, 6)); }
    g.userData.height = 1.2;
    return g;
  },
  shrine(L) {
    const g = new THREE.Group();
    ground(g, 2.8, M.dirt);
    g.add(cyl(1.3, 1.35, 0.15, M.stone, 0, 0.075, 0, 20));
    if (L >= 2) g.add(cyl(0.9, 0.95, 0.15, M.stone, 0, 0.22, 0, 20));
    const y0 = L >= 2 ? 0.3 : 0.15;
    const n = pick(L, 5, 6, 8, 8);
    for (let i = 0; i < n; i++) {
      const a = (i / n) * Math.PI * 2 + Math.PI / 2 + Math.PI / n;
      const h = 0.7 + (i % 2) * 0.3 + (L >= 4 ? 0.3 : 0);
      const s = box(0.22, h, 0.14, M.rock, Math.cos(a) * 1.15, 0.15 + h / 2, Math.sin(a) * 1.15);
      s.rotation.y = -a; g.add(s);
      if (L >= 3) g.add(sphere(0.05, M.glow, Math.cos(a) * 1.15, 0.2 + h, Math.sin(a) * 1.15, 6, 4));
    }
    // central monolith with golden tree emblem
    const mh = pick(L, 1.1, 1.3, 1.5, 1.8);
    g.add(box(0.9, mh, 0.3, L >= 3 ? M.chevron : M.stone, 0, y0 + mh / 2, -0.35));
    g.add(rot(cyl(0.3, 0.3, 0.04, M.gold, 0, y0 + mh * 0.6, -0.18, 16), Math.PI / 2, 0, 0));
    g.add(box(0.04, 0.35, 0.05, M.black, 0, y0 + mh * 0.55, -0.15));
    for (const s of [-1, 1]) g.add(rot(box(0.03, 0.2, 0.05, M.black, s * 0.08, y0 + mh * 0.68, -0.15), 0, 0, s * 0.7));
    const orb = sphere(0.14, M.glow, 0, y0 + mh + 0.2, -0.35, 12, 8); orb.castShadow = false; g.add(orb);
    g.add(box(0.5, 0.25, 0.35, M.stone, 0, y0 + 0.12, 0.3));
    torch(g, -0.45, 0.35, y0 + 0.5, M.darkWood, M.fire); torch(g, 0.45, 0.35, y0 + 0.5, M.darkWood, M.fire);
    if (L >= 4) { g.add(torus(0.55, 0.05, M.gold, 0, y0 + mh + 0.2, -0.35)); }
    g.userData.height = y0 + mh + 0.4;
    return g;
  },
  storehouse(L) {
    const g = new THREE.Group();
    ground(g, 2.8, M.dirt);
    if (L >= 3) g.add(box(2.6, 0.2, 2.6, M.stone, 0, 0.1, 0));
    const b = L >= 3 ? 0.2 : 0;
    const spots = [[-0.6, -0.6], [0.6, 0.5], [0.6, -0.6], [-0.6, 0.55]].slice(0, L);
    const one = spots.length === 1;
    for (const [x0, z0] of spots) {
      const x = one ? 0 : x0, z = one ? 0 : z0, r = one ? 0.75 : 0.5;
      for (const s of [-1, 1]) for (const t of [-1, 1]) g.add(cyl(0.04, 0.05, 0.45, M.wood, x + s * r * 0.55, b + 0.22, z + t * r * 0.55, 5));
      g.add(cyl(r * 1.1, r * 1.2, 0.08, M.wood, x, b + 0.47, z, 12));
      g.add(cyl(r, r * 0.9, r * 1.1, L >= 2 ? M.daga : M.dagaPlain, x, b + 0.5 + r * 0.55, z, 14));
      g.add(cone(r * 1.3, r * 1.1, M.thatch, x, b + 0.5 + r * 1.1 + r * 0.5, z, 14));
    }
    if (L >= 2) pots(g, [[1.15, 1.1, 0.7], [-1.15, 1.1, 0.6]], M.pot);
    if (L >= 4) banner(g, 0, 1.25, 2.1, M.darkWood, M.cloth, M.gold);
    g.userData.height = 2.0;
    return g;
  },
  marketplace(L) {
    const g = new THREE.Group();
    ground(g, 2.8, M.dirt);
    const stalls = pick(L, 2, 2, 3, 4);
    const pos = [[-0.65, -0.6], [0.65, 0.55], [0.65, -0.6], [-0.65, 0.6]];
    for (let i = 0; i < stalls; i++) {
      const [x, z] = pos[i];
      for (const s of [-1, 1]) for (const t of [-1, 1]) g.add(cyl(0.03, 0.03, 1.0, M.wood, x + s * 0.5, 0.5, z + t * 0.4, 5));
      g.add(rot(box(1.2, 0.04, 1.0, i % 2 ? M.kente : M.cloth, x, 1.05, z), 0.12, 0, 0));
      g.add(box(0.9, 0.08, 0.5, M.wood, x, 0.45, z));
      pots(g, [[x - 0.25, z, 0.5], [x + 0.05, z, 0.45]], M.pot);
      g.add(ico(0.08, M.gold, x + 0.3, 0.55, z));
    }
    if (L >= 3) g.add(cyl(0.25, 0.28, 0.5, M.stone, 0, 0.25, 0, 10));
    if (L >= 4) banner(g, 1.3, 1.3, 2.1, M.darkWood, M.cloth, M.gold);
    g.userData.height = 1.3;
    return g;
  },
  barracks(L) {
    const g = new THREE.Group();
    ground(g, 2.8, mat('yard', { map: 'dirt', color: 0xd09060 }));
    fence(g, 1.38, 0.55, 0.3, 0.45);
    // hut at back
    const hb = L >= 3 ? 0.18 : 0;
    if (hb) g.add(cyl(0.72, 0.75, hb, M.stone, -0.7, hb / 2, -0.7, 14));
    const h = hut(0.55, 0.55, 0.75, L >= 2 ? M.daga : M.dagaPlain, M.thatch, { tier: L >= 3, finial: L >= 4 ? M.gold : null });
    h.position.set(-0.7, hb, -0.7); h.rotation.y = 0.6; g.add(h);
    // spear rack
    g.add(box(0.9, 0.06, 0.06, M.wood, 0.6, 0.75, -1.1));
    for (let i = 0; i < pick(L, 3, 4, 5, 6); i++) { g.add(rot(cyl(0.015, 0.015, 1.2, M.wood, 0.25 + i * 0.13, 0.6, -1.05, 4), 0.15, 0, 0)); g.add(cone(0.03, 0.1, M.iron, 0.25 + i * 0.13, 1.2, -0.96, 4)); }
    // dummies + target
    for (const [x, z] of [[0.6, 0.2], [0.0, 0.6]].slice(0, L >= 2 ? 2 : 1)) {
      g.add(cyl(0.03, 0.03, 0.9, M.wood, x, 0.45, z, 5));
      g.add(cyl(0.13, 0.13, 0.4, M.thatch, x, 0.7, z, 8));
      g.add(sphere(0.1, M.thatch, x, 1.0, z, 8, 6));
      g.add(box(0.5, 0.04, 0.04, M.wood, x, 0.8, z));
    }
    g.add(rot(cyl(0.25, 0.25, 0.05, M.white, 1.0, 0.55, 0.9, 14), Math.PI / 2, 0.6, 0));
    g.add(rot(cyl(0.15, 0.15, 0.06, M.red, 1.0, 0.55, 0.9, 14), Math.PI / 2, 0.6, 0));
    if (L >= 2) banner(g, -1.3, 0.9, 1.8, M.darkWood, M.cloth, L >= 3 ? M.gold : null);
    if (L >= 4) { banner(g, 1.3, -0.4, 2.1, M.darkWood, M.cloth, M.gold); g.add(cyl(0.18, 0.15, 0.35, M.hideTentDrum || M.pot, -0.1, 0.18, -0.2, 10)); g.add(cyl(0.19, 0.19, 0.02, M.white, -0.1, 0.36, -0.2, 10)); torch(g, 1.25, 1.25, 0.9, M.darkWood, M.fire); }
    g.userData.height = 1.5;
    return g;
  },
  watchtower(L) {
    // L1-2: timber tower with archers · L3: stone tower with a cannon · L4: tall stone tower with a Gatling gun
    const g = new THREE.Group();
    const H = pick(L, 2.0, 2.4, 2.7, 3.2);
    const archer = (x, z, ry) => {
      const a = new THREE.Group(); a.position.set(x, H + 0.06, z); a.rotation.y = ry;
      const skin = mat('towerSkin', { color: 0x5a3520, rough: 0.7 });
      a.add(cyl(0.11, 0.14, 0.42, mat('towerWrap', { color: 0xb5651d }), 0, 0.21, 0, 8));
      a.add(cyl(0.1, 0.1, 0.26, skin, 0, 0.55, 0, 8));
      a.add(sphere(0.1, skin, 0, 0.78, 0, 10, 8));
      a.add(cyl(0.102, 0.102, 0.03, M.red, 0, 0.83, 0, 10));
      a.add(rot(cyl(0.03, 0.03, 0.3, skin, 0, 0.6, 0.16, 5), Math.PI / 2, 0, 0));
      a.add(rot(torus(0.24, 0.015, M.darkWood, 0, 0.62, 0.3, Math.PI * 0.9), 0, Math.PI / 2, Math.PI / 2));
      g.add(a);
    };
    if (L <= 2) {
      for (const s of [-1, 1]) for (const t of [-1, 1]) g.add(rot(cyl(0.06, 0.08, H, M.wood, s * 0.55, H / 2, t * 0.55, 6), t * 0.06, 0, -s * 0.06));
      for (let y = 0.6; y < H - 0.2; y += 0.7) { g.add(box(1.05, 0.05, 0.05, M.wood, 0, y, 0.52)); g.add(box(1.05, 0.05, 0.05, M.wood, 0, y, -0.52)); }
      for (let y = 0.2; y < H; y += 0.25) g.add(box(0.3, 0.03, 0.03, M.wood, 0, y, 0.68));
      g.add(box(1.4, 0.12, 1.4, M.wood, 0, H, 0));
      for (const s of [-1, 1]) { g.add(box(1.4, 0.3, 0.06, M.wood, 0, H + 0.18, s * 0.68)); g.add(box(0.06, 0.3, 1.4, M.wood, s * 0.68, H + 0.18, 0)); }
      for (const s of [-1, 1]) for (const t of [-1, 1]) g.add(cyl(0.04, 0.04, 1.1, M.wood, s * 0.6, H + 0.6, t * 0.6, 5));
      g.add(cone(1.1, 0.8, M.thatch, 0, H + 1.5, 0, 10));
      archer(0.2, 0.25, 0.3);
      if (L >= 2) { archer(-0.25, -0.2, Math.PI + 0.4); banner(g, 0.68, 0.7, H + 1.6, M.darkWood, M.cloth, null); }
    } else {
      const R = L >= 4 ? 0.72 : 0.66;
      g.add(cyl(R - 0.06, R + 0.14, H, M.stone, 0, H / 2, 0, 14));
      g.add(cyl(R - 0.02, R, 0.26, M.chevron, 0, H * 0.62, 0, 14));
      g.add(cyl(R + 0.1, R + 0.06, 0.14, M.stone, 0, H, 0, 14));
      for (let i = 0; i < 10; i++) { const a = i / 10 * Math.PI * 2; g.add(rot(box(0.22, 0.3, 0.14, M.stone, Math.cos(a) * (R + 0.02), H + 0.22, Math.sin(a) * (R + 0.02)), 0, -a, 0)); }
      g.add(box(0.36, 0.6, 0.06, M.darkWood, 0, 0.3, R + 0.08)); // door
      if (L === 3) {
        // field cannon on a timber carriage
        const c = new THREE.Group(); c.position.set(0, H + 0.08, 0); c.rotation.y = 0.6;
        c.add(box(0.5, 0.16, 0.7, M.wood, 0, 0.12, 0));
        for (const s of [-1, 1]) c.add(rot(cyl(0.2, 0.2, 0.06, M.darkWood, s * 0.29, 0.2, 0.1, 12), 0, 0, Math.PI / 2));
        c.add(rot(cyl(0.1, 0.13, 0.95, M.iron, 0, 0.36, 0.25, 10), Math.PI / 2 - 0.08, 0, 0));
        c.add(sphere(0.13, M.iron, 0, 0.36, -0.22, 8, 6));
        g.add(c);
        for (let i = 0; i < 3; i++) g.add(sphere(0.07, M.iron, -0.35 + i * 0.12, H + 0.15, -0.35, 6, 5));
      } else {
        // Gatling gun: rotating barrel cluster on a tripod mount, with ammunition crate and a canopy
        const gg = new THREE.Group(); gg.position.set(0, H + 0.08, 0); gg.rotation.y = 0.6;
        for (const s of [-1, 1]) gg.add(rot(cyl(0.025, 0.025, 0.5, M.iron, s * 0.15, 0.2, 0, 5), 0, 0, s * 0.3));
        gg.add(rot(cyl(0.025, 0.025, 0.5, M.iron, 0, 0.2, -0.15, 5), -0.3, 0, 0));
        gg.add(box(0.22, 0.18, 0.3, M.bronze, 0, 0.48, -0.1));
        for (let i = 0; i < 6; i++) { const a = i / 6 * Math.PI * 2; gg.add(rot(cyl(0.022, 0.022, 0.8, M.iron, Math.cos(a) * 0.06, 0.48 + Math.sin(a) * 0.06, 0.4, 5), Math.PI / 2, 0, 0)); }
        gg.add(rot(torus(0.08, 0.02, M.bronze, 0, 0.48, 0.72), 0, 0, 0));
        gg.add(rot(cyl(0.012, 0.012, 0.18, M.iron, 0.14, 0.48, -0.15, 4), 0, 0, Math.PI / 2));
        gg.add(box(0.12, 0.22, 0.1, M.bronze, 0, 0.66, -0.05)); // gravity magazine
        g.add(gg);
        g.add(box(0.35, 0.2, 0.25, M.wood, -0.4, H + 0.18, -0.3));
        for (const s of [-1, 1]) for (const t of [-1, 1]) g.add(cyl(0.035, 0.035, 1.1, M.darkWood, s * 0.55, H + 0.6, t * 0.55, 5));
        g.add(scl(cone(1.0, 0.45, M.cloth, 0, H + 1.35, 0, 4), 1, 1, 1));
        banner(g, -R - 0.1, 0.1, H + 1.8, M.darkWood, M.cloth, M.gold);
      }
    }
    g.userData.height = H + (L <= 2 ? 1.9 : 1.4);
    g.userData.firePoint = H + 0.55;
    return g;
  },
  healing_hut(L) {
    const g = new THREE.Group();
    ground(g, 1.8, mat('gardenGrass', { map: 'grass', color: 0xa6d07a }));
    let b = 0; if (L >= 3) { b = 0.15; g.add(cyl(0.78, 0.8, b, M.stone, 0, b / 2, 0, 14)); }
    const h = hut(0.55, 0.5, 0.75, M.daga, M.thatch, { tier: L >= 2, finial: L >= 4 ? M.gold : null }); h.position.y = b; g.add(h);
    // herb drying rack
    g.add(box(0.05, 0.6, 0.05, M.wood, 0.6, 0.3, 0.55)); g.add(box(0.05, 0.6, 0.05, M.wood, 0.6, 0.3, -0.2)); g.add(box(0.05, 0.05, 0.8, M.wood, 0.6, 0.6, 0.18));
    for (let i = 0; i < 4; i++) g.add(cone(0.06, 0.2, M.leaf, 0.6, 0.48, -0.1 + i * 0.18, 5));
    const pot = sphere(0.16, mat('healGlow', { color: 0x40ff9a, emissive: 0x10a050, ei: 1.2 }), -0.55, 0.16, 0.55, 10, 8); g.add(pot);
    if (L >= 4) banner(g, -0.75, -0.6, 1.6, M.darkWood, M.cloth, M.gold);
    g.userData.height = 1.4; g.userData.smoke = [0, b + 1.25, 0];
    return g;
  },
};

function bloomPlant(g, x, z, s) {
  g.add(cyl(0.02 * s, 0.03 * s, 0.45 * s, M.bloomLeaf, x, 0.22 * s + 0.1, z, 5));
  for (let i = 0; i < 3; i++) { const a = i * 2.1; const l = scl(ico(0.12 * s, M.bloomLeaf, x + Math.cos(a) * 0.1 * s, 0.2 * s + 0.1, z + Math.sin(a) * 0.1 * s), 1, 0.3, 0.6); l.rotation.y = a; g.add(l); }
  for (let i = 0; i < 5; i++) { const a = i / 5 * Math.PI * 2; const p = scl(sphere(0.07 * s, M.bloomPetal, x + Math.cos(a) * 0.07 * s, 0.5 * s + 0.1, z + Math.sin(a) * 0.07 * s, 6, 4), 1.2, 0.5, 0.8); p.rotation.y = -a; g.add(p); }
  g.add(sphere(0.035 * s, M.gold, x, 0.53 * s + 0.1, z, 6, 4));
}

function scaffold(size) {
  const g = new THREE.Group();
  const h = size * 0.45 + 0.4, e = size / 2 - 0.35;
  ground(g, size - 0.2, M.dirt);
  for (const s of [-1, 1]) for (const t of [-1, 1]) g.add(cyl(0.05, 0.06, h, M.wood, s * e, h / 2, t * e, 6));
  for (const y of [h * 0.5, h]) for (const s of [-1, 1]) { g.add(box(e * 2, 0.05, 0.05, M.wood, 0, y, s * e)); g.add(box(0.05, 0.05, e * 2, M.wood, s * e, y, 0)); }
  g.add(rot(box(e * 2.6, 0.04, 0.04, M.wood, 0, h * 0.5, e), 0, 0, 0.5));
  for (let i = 0; i < 3; i++) g.add(rot(cyl(0.08, 0.08, 0.7, M.bark, -0.2 + i * 0.17, 0.09, e - 0.4, 6), 0, 0, Math.PI / 2));
  g.add(cyl(e * 0.6, e * 0.65, 0.3, M.dagaPlain, 0, 0.15, 0, 12));
  g.userData.height = h + 0.2;
  return g;
}

export function rubble(size) {
  return cached(`rubble${size}`, () => {
    const g = new THREE.Group();
    const p = cyl(size * 0.45, size * 0.48, 0.05, M.scorch, 0, 0.03, 0, 16); p.castShadow = false; g.add(p);
    for (let i = 0; i < size * 4; i++) { const a = i * 2.4, r = (i % 3) * size * 0.12; g.add(scl(ico(0.25, M.rubble, Math.cos(a) * r, 0.1, Math.sin(a) * r), 1 + (i % 2), 0.6, 1)); }
    for (let i = 0; i < size; i++) g.add(rot(cyl(0.05, 0.05, size * 0.4, M.scorch, (i - size / 2) * 0.3, 0.12, 0.2, 5), 0, i, Math.PI / 2));
    g.userData.height = 0.6;
    return g;
  });
}

export function buildingModel(type, level, size) {
  if (level <= 0) return cached(`scaffold${size}`, () => scaffold(size));
  return cached(`${type}:${level}`, () => B[type](level));
}

// ---------------------------------------------------------------- walls (each model spans 1 cell along local X)
const W = {
  1() { const g = new THREE.Group(); for (let i = 0; i < 4; i++) { const x = -0.375 + i * 0.25, h = 1.0 + (i % 2) * 0.12; g.add(cyl(0.11, 0.12, h, M.bark, x, h / 2, 0, 7)); g.add(cone(0.11, 0.25, M.bark, x, h + 0.12, 0, 7)); } g.add(box(1.0, 0.07, 0.08, M.wood, 0, 0.7, 0.12)); return g; },
  2() { const g = new THREE.Group(); g.add(box(1.0, 0.3, 0.5, M.rock, 0, 0.15, 0)); for (let i = 0; i < 4; i++) { const x = -0.375 + i * 0.25; g.add(cyl(0.13, 0.13, 1.25, M.wood, x, 0.85, 0, 8)); g.add(cone(0.13, 0.25, M.wood, x, 1.6, 0, 8)); } for (const y of [0.65, 1.15]) g.add(box(1.02, 0.09, 0.1, M.darkWood, 0, y, 0.15)); g.add(box(0.06, 0.06, 0.06, M.iron, 0, 1.15, 0.22)); return g; },
  3() { const g = new THREE.Group(); g.add(box(1.0, 1.25, 0.6, M.stone, 0, 0.625, 0)); g.add(box(1.02, 0.12, 0.68, mat('capstone', { map: 'sandstone', color: 0xd8c0a0 }), 0, 1.3, 0)); return g; },
  4() { const g = new THREE.Group(); g.add(box(1.0, 1.55, 0.7, M.chevron, 0, 0.775, 0)); g.add(box(1.04, 0.12, 0.78, M.stone, 0, 1.6, 0)); for (const x of [-0.3, 0.3]) { g.add(box(0.3, 0.3, 0.7, M.stone, x, 1.8, 0)); g.add(sphere(0.06, M.gold, x, 2.0, 0.3, 6, 4)); } return g; },
};
const GATE = {
  1(side) { const g = new THREE.Group(); g.add(cyl(0.16, 0.18, 1.6, M.bark, side * 0.45, 0.8, 0, 8)); g.add(cone(0.16, 0.3, M.bark, side * 0.45, 1.75, 0, 8)); const d = box(0.8, 1.1, 0.12, M.wood, -side * 0.05, 0.6, 0); g.add(d); g.add(box(0.8, 0.08, 0.14, M.darkWood, -side * 0.05, 0.9, 0)); g.add(box(0.8, 0.08, 0.14, M.darkWood, -side * 0.05, 0.35, 0)); return g; },
  2(side) { const g = GATE[1](side); g.add(box(0.5, 2.2, 0.5, M.wood, side * 0.45, 1.1, 0)); g.add(cone(0.45, 0.5, M.thatch, side * 0.45, 2.45, 0, 4)); g.add(box(0.06, 0.06, 0.06, M.iron, 0, 0.6, 0.08)); return g; },
  3(side) { const g = new THREE.Group(); g.add(box(0.5, 2.3, 0.8, M.stone, side * 0.45, 1.15, 0)); g.add(box(1.0, 0.35, 0.8, M.stone, 0, 2.15, 0)); g.add(box(0.8, 1.6, 0.12, M.darkWood, -side * 0.05, 0.8, 0)); for (const y of [0.4, 0.9, 1.4]) g.add(box(0.8, 0.07, 0.15, M.iron, -side * 0.05, y, 0)); return g; },
  4(side) { const g = GATE[3](side); g.add(box(0.55, 0.4, 0.85, M.chevron, side * 0.45, 2.4, 0)); g.add(cone(0.12, 0.4, M.gold, side * 0.45, 2.8, 0, 6)); banner(g, side * 0.45, 0.45, 2.2, M.darkWood, M.cloth, M.gold); return g; },
};
export function wallModel(level, gateSide = 0, damaged = false, faction = 'player') {
  if (faction === 'raider') return cached(`rwall${damaged}`, () => { const g = new THREE.Group(); for (let i = 0; i < 4; i++) { const x = -0.375 + i * 0.25, h = 0.9 + ((i * 7) % 3) * 0.12; g.add(rot(cyl(0.1, 0.12, h, M.bark, x, h / 2, 0, 6), 0, 0, (i % 2 - 0.5) * 0.15)); g.add(cone(0.1, 0.22, M.bark, x, h + 0.1, 0, 6)); } g.add(box(1, 0.06, 0.06, M.bark, 0, 0.5, 0.1)); if (damaged) g.rotation.z = 0.12; return g; });
  if (faction === 'colonial') return cached(`cwall${level}${damaged}`, () => { const g = new THREE.Group(); g.add(box(1.0, 1.25 + level * 0.1, 0.25, M.darkWood, 0, (1.25 + level * 0.1) / 2, 0)); g.add(box(0.15, 1.5 + level * 0.1, 0.35, M.wood, 0.45, 0.75, 0)); if (level >= 3) { for (const x of [-0.25, 0.15]) g.add(scl(sphere(0.18, mat('sandbag', { color: 0xc9b58a }), x, 0.2, 0.3, 8, 6), 1.3, 0.6, 1)); } if (damaged) g.rotation.z = 0.1; return g; });
  return cached(`wall${level}:${gateSide}:${damaged}`, () => {
    const g = gateSide ? GATE[level](gateSide) : W[level]();
    if (damaged) { g.rotation.z = 0.08; g.scale.y = 0.85; }
    return g;
  });
}
export function wallRubble() {
  return cached('wallrubble', () => { const g = new THREE.Group(); for (let i = 0; i < 4; i++) g.add(scl(ico(0.2, M.rubble, -0.35 + i * 0.25, 0.08, (i % 2) * 0.15 - 0.07), 1, 0.5, 1)); return g; });
}

// ---------------------------------------------------------------- enemy settlements
const E = {
  col_hq() {
    const g = new THREE.Group(); ground(g, 3.8, mat('colGround', { map: 'dirt', color: 0xb89a7a }));
    g.add(box(2.6, 1.5, 2.4, M.darkWood, 0, 0.75, 0));
    g.add(scl(rot(cone(2.1, 1.1, mat('colRoof', { color: 0x4a3a2e }), 0, 2.05, 0, 4), 0, Math.PI / 4, 0), 1, 1, 0.95));
    g.add(box(0.6, 1.0, 0.1, M.black, 0, 0.5, 1.22));
    for (let i = -1; i <= 1; i++) g.add(box(0.3, 0.2, 0.1, mat('window', { color: 0x2a2520 }), i * 0.8, 1.05, 1.21));
    g.add(cyl(0.04, 0.05, 3.6, M.iron, 1.5, 1.8, -1.4, 6));
    const f = plane(0.9, 0.56, mat('flagMat', { map: null, color: 0xffffff, side: THREE.DoubleSide })); f.material = flagMat(); f.position.set(1.95, 3.2, -1.4); g.add(f);
    for (let i = 0; i < 5; i++) g.add(scl(sphere(0.2, mat('sandbag', { color: 0xc9b58a }), -1.6 + i * 0.35, 0.15, 1.6, 8, 6), 1.3, 0.6, 1));
    g.userData.height = 2.7; return g;
  },
  col_depot() {
    const g = new THREE.Group(); ground(g, 2.8, mat('colGround', { map: 'dirt', color: 0xb89a7a }));
    for (let i = 0; i < 6; i++) g.add(box(0.5, 0.45, 0.5, M.wood, -0.8 + (i % 3) * 0.6, 0.23 + Math.floor(i / 3) * 0.46, -0.3 + (i % 2) * 0.05));
    for (let i = 0; i < 4; i++) g.add(cyl(0.2, 0.2, 0.55, M.darkWood, -0.7 + i * 0.45, 0.28, 0.8, 10));
    g.add(rot(box(1.8, 0.04, 1.2, M.canvasTent, 0, 1.15, -0.3), 0, 0, 0.08));
    g.userData.height = 1.3; return g;
  },
  col_tent() {
    const g = new THREE.Group(); ground(g, 2.6, mat('colGround', { map: 'dirt', color: 0xb89a7a }));
    g.add(rot(box(1.3, 1.3, 2.2, M.canvasTent, 0, 0, 0), 0, 0, Math.PI / 4));
    g.add(cyl(0.03, 0.03, 1.2, M.wood, 0, 0.6, 1.12, 5));
    g.userData.height = 1.0; return g;
  },
  col_gold() {
    const g = new THREE.Group(); ground(g, 2.8, mat('colGround', { map: 'dirt', color: 0xb89a7a }));
    for (let i = 0; i < 3; i++) { g.add(box(0.6, 0.4, 0.4, M.darkWood, -0.7 + i * 0.7, 0.2, 0)); g.add(box(0.62, 0.06, 0.42, M.iron, -0.7 + i * 0.7, 0.3, 0)); }
    for (let i = 0; i < 9; i++) g.add(ico(0.12, M.gold, -0.6 + (i % 3) * 0.6 + (i % 2) * 0.1, 0.48, -0.05 + (i % 3) * 0.05));
    g.add(box(2.2, 0.06, 0.06, M.wood, 0, 0.9, -0.6)); for (const s of [-1, 1]) g.add(box(0.06, 0.9, 0.06, M.wood, s * 1.1, 0.45, -0.6));
    g.userData.height = 1.0; return g;
  },
  col_tower() {
    const g = new THREE.Group(); const H = 2.6;
    for (const s of [-1, 1]) for (const t of [-1, 1]) g.add(cyl(0.07, 0.08, H, M.darkWood, s * 0.55, H / 2, t * 0.55, 6));
    g.add(box(1.4, 0.12, 1.4, M.darkWood, 0, H, 0));
    for (let i = 0; i < 8; i++) { const a = i / 8 * Math.PI * 2; g.add(scl(sphere(0.2, mat('sandbag', { color: 0xc9b58a }), Math.cos(a) * 0.55, H + 0.15, Math.sin(a) * 0.55, 8, 6), 1.2, 0.6, 1)); }
    g.add(rot(box(1.4, 0.06, 1.4, M.canvasTent, 0, H + 1.0, 0), 0.1, 0, 0)); for (const s of [-1, 1]) for (const t of [-1, 1]) g.add(cyl(0.03, 0.03, 1, M.wood, s * 0.6, H + 0.5, t * 0.6, 4));
    g.userData.height = H + 1.1; g.userData.firePoint = H + 0.5; return g;
  },
  col_cannon() {
    const g = new THREE.Group(); g.add(box(1.6, 0.25, 1.6, M.stone, 0, 0.12, 0));
    for (let i = 0; i < 8; i++) { const a = i / 8 * Math.PI * 2; g.add(scl(sphere(0.22, mat('sandbag', { color: 0xc9b58a }), Math.cos(a) * 0.8, 0.4, Math.sin(a) * 0.8, 8, 6), 1.2, 0.6, 1)); }
    const barrel = rot(cyl(0.12, 0.17, 1.1, M.iron, 0, 0.65, 0.2, 10), Math.PI / 2 - 0.2, 0, 0); g.add(barrel);
    for (const s of [-1, 1]) g.add(rot(cyl(0.25, 0.25, 0.08, M.darkWood, s * 0.25, 0.45, -0.1, 10), 0, 0, Math.PI / 2));
    g.userData.height = 1.2; g.userData.firePoint = 0.8; return g;
  },
  rd_hq() {
    const g = new THREE.Group(); ground(g, 3.8, M.dirt);
    g.add(cone(1.6, 2.4, M.hideTent, 0, 1.2, 0, 9));
    for (let i = 0; i < 6; i++) { const a = i / 6 * Math.PI * 2; g.add(rot(cyl(0.03, 0.03, 1.0, M.bark, Math.cos(a) * 0.15, 2.55, Math.sin(a) * 0.15, 4), Math.sin(a) * 0.4, 0, -Math.cos(a) * 0.4)); }
    g.add(box(0.6, 0.9, 0.1, M.black, 0, 0.45, 1.2));
    g.add(cyl(0.04, 0.05, 3.2, M.bark, 1.5, 1.6, 1.4, 6)); const f = plane(0.9, 0.56, raiderFlagMat()); f.position.set(1.95, 2.85, 1.4); g.add(f);
    fire(g, -1.3, 1.3);
    g.userData.height = 2.6; return g;
  },
  rd_tent() { const g = new THREE.Group(); ground(g, 2.6, M.dirt); g.add(cone(1.0, 1.5, M.hideTent, 0, 0.75, 0, 7)); g.add(box(0.4, 0.6, 0.06, M.black, 0, 0.3, 0.72)); g.userData.height = 1.5; return g; },
  rd_loot() { const g = new THREE.Group(); ground(g, 2.6, M.dirt); pots(g, [[-0.6, -0.5, 1.1], [0.5, -0.6, 1], [0.7, 0.5, 0.9]], M.pot); for (let i = 0; i < 10; i++) g.add(ico(0.12, M.gold, -0.4 + (i % 4) * 0.25, 0.12 + Math.floor(i / 4) * 0.1, 0.4 - (i % 2) * 0.2)); for (let i = 0; i < 3; i++) g.add(scl(sphere(0.3, mat('sack', { color: 0xb8a074 }), -0.7 + i * 0.4, 0.25, 0.7, 8, 6), 1, 0.9, 1)); g.userData.height = 0.9; return g; },
  rd_tower() {
    const g = new THREE.Group(); const H = 2.2;
    for (const s of [-1, 1]) for (const t of [-1, 1]) g.add(rot(cyl(0.06, 0.08, H + 0.4, M.bark, s * 0.5, H / 2, t * 0.5, 5), t * 0.12, 0, -s * 0.12));
    g.add(box(1.2, 0.1, 1.2, M.bark, 0, H, 0));
    for (let i = 0; i < 6; i++) g.add(cone(0.06, 0.4, M.bark, -0.5 + i * 0.2, H + 0.3, 0.58, 4));
    g.userData.height = H + 0.6; g.userData.firePoint = H + 0.4; return g;
  },
};
function fire(g, x, z) { for (let i = 0; i < 5; i++) { const a = i / 5 * Math.PI * 2; g.add(rot(cyl(0.05, 0.05, 0.6, M.bark, x + Math.cos(a) * 0.15, 0.15, z + Math.sin(a) * 0.15, 5), Math.sin(a) * 1.2, 0, Math.cos(a) * 1.2)); } g.add(cone(0.22, 0.5, M.fire, x, 0.35, z, 6)); }
let _flag, _rflag;
function flagMat() { return _flag ||= new THREE.MeshStandardMaterial({ map: flagTex(), side: THREE.DoubleSide }); }
function raiderFlagMat() { return _rflag ||= new THREE.MeshStandardMaterial({ map: rflagTex(), side: THREE.DoubleSide }); }
import { getTex } from '../textures.js';
function flagTex() { return getTex('flag'); }
function rflagTex() { return getTex('raiderFlag'); }

export function enemyBuildingModel(type) { return cached(`E:${type}`, () => E[type]()); }
