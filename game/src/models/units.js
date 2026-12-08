// Rigged, stylised characters. Humanoids use a shared joint hierarchy (hips > torso > head/arms, hips > legs)
// animated procedurally (idle, walk, run, attack variants, cast, heal, hit, death, victory, train).
// Weapons are separate meshes attached to the hand joints so they can be swapped on upgrade.
import * as THREE from 'three';
import { M, mat, getTex } from '../textures.js';
import { box, cyl, cone, sphere, capsule, torus, plane, rot, scl, mergeJoints } from './kit.js';

const SKIN = [0x6b4228, 0x5a3520, 0x7a4b2e, 0x4e2e1c];
const skinMat = i => mat(`skin${i}`, { color: SKIN[i % SKIN.length], rough: 0.7 });
const C = (hex, key = hex) => mat(`u${key}`, { color: hex });

// Per-type look: colours for wrap, accents, weapon kinds.
const LOOK = {
  spearman: { wrap: 0xb5651d, acc: 0xc9302c, weapon: 'spear', off: 'smallshield', head: 'band' },
  archer: { wrap: 0x8a5a2b, acc: 0x2e7d32, weapon: 'bow', off: 'quiver', head: 'braids', female: true },
  scout: { wrap: 0x4a3b2e, acc: 0x6b5a45, weapon: 'knife', off: 'knife', head: 'hood' },
  guardian: { wrap: 0x9c6b30, acc: 0xb5121b, weapon: 'axe', off: 'bigshield', head: 'band', big: 1.25 },
  wallbreaker: { wrap: 0x7a5230, acc: 0x8a3b12, weapon: 'hammer', off: null, head: 'band', big: 1.18 },
  healer: { wrap: 0xe6dcc3, acc: 0x2e8b57, weapon: 'leafstaff', off: 'gourd', head: 'wrap', female: true },
  spiritcaller: { wrap: 0x7a2b1d, acc: 0xd4a017, weapon: 'orbstaff', off: null, head: 'feathers' },
  villager: { wrap: 0xc77d3a, acc: 0x8e2a1a, weapon: null, off: null, head: 'none' },
  villagerF: { wrap: 0x2e6f8e, acc: 0xd9a21b, weapon: null, off: 'pot', head: 'wrap', female: true },
  // enemies
  raider: { wrap: 0x3d3328, acc: 0x7a1d1d, weapon: 'axe', off: null, head: 'mask', enemy: true },
  raider_archer: { wrap: 0x3d3328, acc: 0x5a1a1a, weapon: 'bow', off: 'quiver', head: 'mask', enemy: true },
  raider_brute: { wrap: 0x2e2620, acc: 0x7a1d1d, weapon: 'club', off: null, head: 'mask', enemy: true, big: 1.3 },
  raider_warlord: { wrap: 0x1f1a16, acc: 0xa01818, weapon: 'axe', off: 'bigshieldDark', head: 'horns', enemy: true, big: 1.4 },
  col_infantry: { coat: 0x2a3d66, pants: 0xe8e2d0, weapon: 'rifle', head: 'helmet', enemy: true, colonial: true, skin: 'pale' },
  col_marksman: { coat: 0x5a6a3a, pants: 0xd8cfb4, weapon: 'rifle', head: 'helmet', enemy: true, colonial: true, skin: 'pale' },
  col_engineer: { coat: 0x5a4632, pants: 0xb8a888, weapon: 'hammer', head: 'cap', enemy: true, colonial: true, skin: 'pale' },
  col_officer: { coat: 0x1f2a4a, pants: 0xe8e2d0, weapon: 'sword', head: 'officer', enemy: true, colonial: true, big: 1.25, skin: 'pale' },
};

function weaponMesh(kind) {
  const g = new THREE.Group();
  switch (kind) {
    case 'spear': g.add(cyl(0.025, 0.025, 1.5, M.wood, 0, 0.2, 0, 5)); g.add(cone(0.05, 0.22, M.iron, 0, 1.05, 0, 5)); break;
    case 'bow': { const b = torus(0.45, 0.025, M.darkWood, 0, 0, 0, Math.PI * 0.9); b.rotation.set(0, Math.PI / 2, Math.PI / 2 + Math.PI * 0.05); g.add(b); g.add(cyl(0.004, 0.004, 0.88, M.white, 0, 0, -0.06, 3)); break; }
    case 'knife': g.add(box(0.03, 0.32, 0.06, M.iron, 0, 0.2, 0)); g.add(box(0.05, 0.1, 0.05, M.wood, 0, 0.02, 0)); break;
    case 'axe': g.add(cyl(0.025, 0.025, 0.8, M.wood, 0, 0.3, 0, 5)); g.add(box(0.04, 0.22, 0.22, M.iron, 0, 0.6, 0.1)); break;
    case 'hammer': g.add(cyl(0.03, 0.03, 0.95, M.wood, 0, 0.35, 0, 5)); g.add(box(0.26, 0.24, 0.34, M.rock, 0, 0.82, 0)); break;
    case 'club': g.add(cyl(0.08, 0.035, 0.9, M.bark, 0, 0.4, 0, 6)); for (let i = 0; i < 4; i++) g.add(cone(0.03, 0.1, M.iron, Math.cos(i * 1.6) * 0.08, 0.7, Math.sin(i * 1.6) * 0.08, 4)); break;
    case 'leafstaff': g.add(cyl(0.025, 0.03, 1.3, M.wood, 0, 0.35, 0, 5)); for (let i = 0; i < 4; i++) { const l = scl(sphere(0.08, M.leaf, Math.cos(i * 1.6) * 0.07, 1.0, Math.sin(i * 1.6) * 0.07, 5, 4), 0.6, 1.4, 0.6); g.add(l); } break;
    case 'orbstaff': { g.add(cyl(0.025, 0.03, 1.3, M.darkWood, 0, 0.35, 0, 5)); g.add(torus(0.1, 0.02, M.gold, 0, 1.08, 0)); const o = sphere(0.08, mat('orbGlow', { color: 0x9ff0ff, emissive: 0x40c0ff, ei: 2 }), 0, 1.08, 0, 10, 8); g.add(o); break; }
    case 'rifle': g.add(box(0.05, 0.95, 0.07, M.darkWood, 0, 0.25, 0)); g.add(cyl(0.018, 0.018, 0.5, M.iron, 0, 0.85, 0.02, 5)); g.add(cone(0.015, 0.2, M.iron, 0, 1.18, 0.02, 4)); break;
    case 'sword': g.add(box(0.04, 0.7, 0.07, M.iron, 0, 0.42, 0)); g.add(box(0.18, 0.04, 0.05, M.gold, 0, 0.08, 0)); break;
  }
  return g;
}
function offhandMesh(kind) {
  const g = new THREE.Group();
  switch (kind) {
    case 'smallshield': g.add(scl(sphere(0.3, mat('hideShield', { map: 'hide' }), 0, 0, 0, 12, 8), 0.75, 1.15, 0.18)); break;
    case 'bigshield': g.add(scl(sphere(0.55, mat('hideShield', { map: 'hide' }), 0, 0, 0, 14, 10), 0.7, 1.25, 0.15)); g.add(sphere(0.07, M.bronze, 0, 0, 0.08, 8, 6)); break;
    case 'bigshieldDark': g.add(scl(sphere(0.5, mat('darkShield', { color: 0x3a2a20 }), 0, 0, 0, 12, 8), 0.75, 1.1, 0.15)); break;
    case 'knife': return weaponMesh('knife');
    case 'gourd': g.add(sphere(0.11, mat('gourd', { color: 0xc89a4a }), 0, -0.1, 0, 8, 6)); g.add(cyl(0.03, 0.04, 0.1, mat('gourd', { color: 0xc89a4a }), 0, 0.02, 0, 6)); break;
    case 'pot': g.add(sphere(0.16, M.pot, 0, 0, 0, 8, 6)); break;
  }
  return g;
}

export class Humanoid {
  constructor(type, level = 1, opts = {}) {
    this.type = type; this.level = level;
    const look = LOOK[type] || LOOK.spearman;
    this.look = look;
    const S = (look.big || 1) * (opts.scale || 1);
    const root = new THREE.Group();
    this.root = root;
    const body = new THREE.Group(); body.scale.setScalar(S * 0.62); root.add(body);
    this.body = body;
    const skin = look.skin === 'pale' ? mat('skinPale', { color: 0xd9a888, rough: 0.7 }) : skinMat(opts.skinIdx ?? (Math.random() * 4) | 0);
    const wrap = C(look.wrap ?? look.coat), acc = C(look.acc ?? 0x333333);
    const coat = look.colonial ? C(look.coat) : null;
    const pants = look.colonial ? C(look.pants) : skin;

    const hips = new THREE.Group(); hips.position.y = 0.95; body.add(hips); this.hips = hips;
    // legs
    const legs = [];
    for (const s of [-1, 1]) {
      const hip = new THREE.Group(); hip.position.set(s * 0.13, 0, 0); hips.add(hip);
      hip.add(sphere(0.1, pants, 0, -0.04, 0, 8, 6));
      hip.add(capsule(0.09, 0.42, pants, 0, -0.3, 0));
      hip.add(sphere(0.078, look.colonial ? M.black : skin, 0, -0.55, 0, 6, 5));
      const knee = new THREE.Group(); knee.position.y = -0.55; hip.add(knee);
      knee.add(capsule(0.075, 0.36, look.colonial ? M.black : skin, 0, -0.2, 0));
      knee.add(box(0.13, 0.07, 0.24, look.colonial ? M.black : C(0x5a3a22), 0, -0.42, 0.04));
      legs.push({ hip, knee });
    }
    this.legs = legs;
    // skirt/wrap or coat tails
    if (look.colonial) hips.add(cyl(0.22, 0.25, 0.22, coat, 0, -0.08, 0, 10));
    else { hips.add(cyl(0.2, look.female ? 0.32 : 0.27, 0.38, wrap, 0, -0.17, 0, 10)); hips.add(cyl(0.21, 0.21, 0.06, acc, 0, 0.0, 0, 10)); }
    // torso
    const torso = new THREE.Group(); torso.position.y = 0.05; hips.add(torso); this.torso = torso;
    torso.add(scl(capsule(0.2, 0.3, look.colonial ? coat : skin, 0, 0.3, 0), 1.1, 1, 0.75));
    if (look.colonial) { torso.add(box(0.05, 0.42, 0.02, C(0xe8e2d0, 'belt'), 0.06, 0.32, 0.16)); torso.add(rot(box(0.05, 0.5, 0.02, C(0xe8e2d0, 'belt'), 0, 0.32, 0.165), 0, 0, 0.6)); torso.add(box(0.44, 0.06, 0.32, C(0x3a2a1a, 'cbelt'), 0, 0.08, 0)); }
    else if (look.female || type === 'healer') torso.add(scl(cyl(0.21, 0.23, 0.18, wrap, 0, 0.36, 0, 10), 1.05, 1, 0.8));
    // head
    const neck = new THREE.Group(); neck.position.y = 0.62; torso.add(neck); this.head = neck;
    neck.add(cyl(0.07, 0.08, 0.12, skin, 0, 0.0, 0, 8));
    neck.add(sphere(0.21, skin, 0, 0.19, 0, 14, 10));
    neck.add(box(0.05, 0.03, 0.02, M.black, -0.07, 0.2, 0.18)); neck.add(box(0.05, 0.03, 0.02, M.black, 0.07, 0.2, 0.18));
    this.addHead(neck, look, acc, skin);
    // arms
    const arms = [];
    for (const s of [-1, 1]) {
      const sh = new THREE.Group(); sh.position.set(s * 0.27, 0.52, 0); torso.add(sh);
      sh.add(sphere(0.095, look.colonial ? coat : skin, 0, 0, 0, 8, 6));
      sh.add(capsule(0.075, 0.3, look.colonial ? coat : skin, 0, -0.2, 0));
      sh.add(sphere(0.068, look.colonial ? coat : skin, 0, -0.4, 0, 6, 5));
      const el = new THREE.Group(); el.position.y = -0.4; sh.add(el);
      el.add(capsule(0.06, 0.28, look.colonial ? coat : skin, 0, -0.17, 0));
      const hand = new THREE.Group(); hand.position.y = -0.36; el.add(hand);
      hand.add(sphere(0.065, skin, 0, 0, 0, 6, 5));
      arms.push({ sh, el, hand });
    }
    this.arms = arms; // [left, right]
    // weapon (right hand) & offhand
    if (look.weapon) {
      const w = weaponMesh(look.weapon);
      if (look.weapon === 'bow') { w.position.set(0, 0, 0.05); arms[0].hand.add(w); }
      else { w.rotation.x = Math.PI / 2; w.position.set(0, 0, -0.15); if (look.weapon === 'rifle') { w.rotation.x = Math.PI / 2.2; } arms[1].hand.add(w); }
      this.weapon = w;
    }
    if (look.off) {
      const o = offhandMesh(look.off);
      if (look.off === 'quiver') { const q = cyl(0.07, 0.06, 0.5, C(0x5a3a22, 'quiver'), 0, 0.35, -0.2, 6); q.rotation.z = 0.4; torso.add(q); for (let i = 0; i < 3; i++) torso.add(rot(cyl(0.008, 0.008, 0.2, M.wood, -0.1 + i * 0.03, 0.66, -0.2, 3), 0, 0, 0.4)); }
      else if (look.off === 'knife') { o.rotation.x = Math.PI / 2; o.position.z = -0.1; arms[0].hand.add(o); }
      else if (look.off === 'gourd') torso.add(o.translateX(0.25).translateY(0.05).translateZ(0.12));
      else { o.position.set(look.off === 'pot' ? 0 : -0.05, look.off === 'pot' ? 0.2 : 0, 0.18); if (look.off === 'pot') { neck.add(o); o.position.set(0, 0.48, 0); } else { o.rotation.y = -0.3; arms[0].el.add(o); o.position.set(-0.05, -0.2, 0.18); } }
    }
    this.applyLevel(level, look, acc, skin);
    mergeJoints(root);
    root.traverse(o => { if (o.isMesh) { o.castShadow = false; o.receiveShadow = false; } });
    this.t = Math.random() * 10;
    this.state = 'idle'; this.attackT = 1; this.hitT = 1; this.dieT = 0;
    this.baseY = 0;
  }
  addHead(neck, look, acc, skin) {
    switch (look.head) {
      case 'band': neck.add(cyl(0.205, 0.205, 0.06, acc, 0, 0.26, 0, 12)); neck.add(sphere(0.12, M.black, 0, 0.3, -0.04, 8, 6)); break;
      case 'braids': neck.add(sphere(0.2, M.black, 0, 0.24, -0.04, 10, 8)); for (let i = 0; i < 6; i++) neck.add(rot(cyl(0.025, 0.02, 0.4, M.black, -0.15 + i * 0.06, 0.05, -0.15, 4), 0.3, 0, 0)); neck.add(cyl(0.205, 0.205, 0.05, M.gold, 0, 0.27, 0, 12)); break;
      case 'hood': neck.add(scl(sphere(0.24, C(0x3a2e24, 'hood'), 0, 0.22, -0.03, 10, 8), 1, 1.05, 1.05)); break;
      case 'wrap': neck.add(scl(sphere(0.21, C(0xe9dfc8, 'headwrap'), 0, 0.33, -0.02, 10, 8), 1, 0.8, 1)); break;
      case 'feathers': neck.add(cyl(0.21, 0.21, 0.07, M.gold, 0, 0.27, 0, 12)); for (let i = 0; i < 7; i++) { const a = -0.9 + i * 0.3; neck.add(rot(cone(0.04, 0.4, i % 2 ? C(0xb5121b, 'feather') : M.white, Math.sin(a) * 0.15, 0.48, -0.06, 4), 0, 0, -a * 0.8)); } break;
      case 'mask': neck.add(box(0.3, 0.28, 0.04, C(0x2a2018, 'mask'), 0, 0.17, 0.18)); neck.add(box(0.06, 0.04, 0.02, M.red, -0.07, 0.2, 0.205)); neck.add(box(0.06, 0.04, 0.02, M.red, 0.07, 0.2, 0.205)); break;
      case 'horns': neck.add(box(0.3, 0.28, 0.04, C(0x2a2018, 'mask'), 0, 0.17, 0.18)); for (const s of [-1, 1]) neck.add(rot(cone(0.05, 0.35, M.ivory, s * 0.2, 0.42, 0, 6), 0, 0, -s * 0.6)); break;
      case 'helmet': neck.add(scl(sphere(0.23, C(0xe6dcc0, 'pith'), 0, 0.28, 0, 10, 8), 1, 0.75, 1.1)); neck.add(cyl(0.3, 0.3, 0.02, C(0xe6dcc0, 'pith'), 0, 0.23, 0, 12)); break;
      case 'cap': neck.add(cyl(0.2, 0.21, 0.14, C(0x3a3a3a, 'cap'), 0, 0.34, 0, 10)); neck.add(box(0.2, 0.02, 0.1, M.black, 0, 0.28, 0.2)); break;
      case 'officer': neck.add(cyl(0.18, 0.21, 0.24, C(0x1f2a4a, 'ofhat'), 0, 0.4, 0, 10)); neck.add(box(0.2, 0.02, 0.12, M.black, 0, 0.29, 0.2)); neck.add(sphere(0.04, M.gold, 0, 0.42, 0.19, 6, 4)); break;
    }
  }
  applyLevel(L, look, acc, skin) {
    if (look.enemy || this.type.startsWith('villager')) return;
    const t = this.torso;
    if (L >= 2) { t.add(rot(torus(0.2, 0.035, M.gold, 0, 0.58, 0.02), Math.PI / 2 - 0.3, 0, 0)); for (const s of [-1, 1]) this.arms[s > 0 ? 1 : 0].sh.add(scl(sphere(0.11, acc, 0, -0.02, 0, 8, 6), 1.1, 0.7, 1.1)); }
    if (L >= 3) { t.add(scl(sphere(0.22, M.bronze, 0, 0.32, 0.06, 10, 8), 1.05, 1.0, 0.65)); for (const a of this.arms) a.el.add(cyl(0.075, 0.075, 0.14, M.gold, 0, -0.2, 0, 8)); this.head.add(cyl(0.21, 0.21, 0.04, M.gold, 0, 0.3, 0, 12)); }
    if (L >= 4) {
      const cape = plane(0.55, 0.85, M.cloth, 0, 0.2, -0.17); cape.rotation.x = 0.12; t.add(cape);
      for (let i = 0; i < 5; i++) { const a = -0.6 + i * 0.3; this.head.add(rot(cone(0.035, 0.32, i % 2 ? M.red : M.gold, Math.sin(a) * 0.12, 0.5, -0.05, 4), 0, 0, -a)); }
      t.add(scl(sphere(0.23, M.gold, 0, 0.34, 0.05, 10, 8), 1.05, 1, 0.66));
    }
  }

  // ---- animation -------------------------------------------------------
  play(state) { if (this.state !== 'die') this.state = state; }
  attack() { this.attackT = 0; }
  hit() { this.hitT = 0; }
  die() { this.state = 'die'; this.dieT = 0; }
  update(dt, speed = 0) {
    this.t += dt;
    const t = this.t, L = this.legs, A = this.arms;
    const anim = UNIT_ANIM[this.type] || this.look.anim || 'thrust';
    // reset
    for (const l of L) { l.hip.rotation.set(0, 0, 0); l.knee.rotation.set(0, 0, 0); }
    for (const a of A) { a.sh.rotation.set(0, 0, 0); a.el.rotation.set(0, 0, 0); }
    this.torso.rotation.set(0, 0, 0); this.hips.position.y = 0.95; this.head.rotation.set(0, 0, 0); this.body.rotation.set(0, 0, 0); this.body.position.y = 0;
    A[0].sh.rotation.z = 0.15; A[1].sh.rotation.z = -0.15;

    if (this.state === 'die') {
      this.dieT += dt;
      const k = Math.min(1, this.dieT / 0.6);
      this.body.rotation.x = -k * Math.PI / 2; this.body.position.y = k * 0.12;
      for (const a of A) a.sh.rotation.x = -k * 2;
      return;
    }
    if (this.state === 'walk' || this.state === 'run') {
      const f = this.state === 'run' ? 11 : 8, amp = this.state === 'run' ? 0.85 : 0.6;
      const s = Math.sin(t * f);
      L[0].hip.rotation.x = s * amp; L[1].hip.rotation.x = -s * amp;
      L[0].knee.rotation.x = Math.max(0, -s) * amp * 1.2; L[1].knee.rotation.x = Math.max(0, s) * amp * 1.2;
      A[0].sh.rotation.x = -s * amp * 0.7; A[1].sh.rotation.x = s * amp * 0.7;
      this.hips.position.y = 0.95 + Math.abs(Math.cos(t * f)) * 0.06;
      this.torso.rotation.x = this.state === 'run' ? 0.15 : 0.05;
    } else if (this.state === 'victory') {
      const j = Math.abs(Math.sin(t * 6));
      this.body.position.y = j * 0.25;
      A[0].sh.rotation.set(0, 0, 2.6); A[1].sh.rotation.set(0, 0, -2.6);
    } else if (this.state === 'train') {
      const s = Math.sin(t * 5);
      A[1].sh.rotation.x = -1.2 + s * 0.6; A[1].el.rotation.x = -0.6 - s * 0.4; A[0].sh.rotation.x = -0.5;
      L[0].hip.rotation.x = 0.4; L[1].hip.rotation.x = -0.3; this.torso.rotation.y = s * 0.2;
    } else {
      // idle breathing + ready stance
      const b = Math.sin(t * 2);
      this.torso.rotation.x = b * 0.02; this.head.rotation.y = Math.sin(t * 0.7) * 0.25;
      A[1].sh.rotation.x = -0.25; A[1].el.rotation.x = -0.5;
      if (anim === 'bow') { A[0].sh.rotation.x = -0.4; }
      if (anim === 'bash') { A[0].sh.rotation.x = -0.9; A[0].el.rotation.x = -0.6; }
    }
    // attack overlay
    if (this.attackT < 1) {
      this.attackT = Math.min(1, this.attackT + dt / 0.45);
      const p = this.attackT, k = Math.sin(p * Math.PI);
      switch (anim) {
        case 'thrust': A[1].sh.rotation.x = -1.5 * k - 0.3; A[1].el.rotation.x = -0.2 + k * 0.2; this.torso.rotation.y = -k * 0.35; L[0].hip.rotation.x = -0.4 * k; break;
        case 'bow': A[0].sh.rotation.set(-1.55, 0, 0.1); A[1].sh.rotation.set(-1.55, 0, -0.2 - (1 - p) * 0.0); A[1].el.rotation.x = -(p < 0.8 ? p / 0.8 : 0) * 1.6; this.torso.rotation.y = 0.4; break;
        case 'slash': A[1].sh.rotation.x = -2.6 + p * 3.0; A[1].sh.rotation.z = -0.4; this.torso.rotation.y = -0.5 + p; break;
        case 'hammer': A[1].sh.rotation.x = p < 0.55 ? -3.0 * (p / 0.55) : -3.0 + (p - 0.55) / 0.45 * 3.4; A[0].sh.rotation.x = A[1].sh.rotation.x; this.torso.rotation.x = p > 0.55 ? 0.35 : -0.15; break;
        case 'bash': A[0].sh.rotation.x = -1.2 - k * 0.5; this.torso.rotation.y = 0.3 * k; A[1].sh.rotation.x = -2.2 * k; break;
        case 'cast': A[0].sh.rotation.set(-2.4 * k, 0, 0.5); A[1].sh.rotation.set(-2.4 * k, 0, -0.5); this.head.rotation.x = -0.3 * k; break;
        case 'heal': A[1].sh.rotation.x = -1.4 * k; A[0].sh.rotation.x = -1.0 * k; A[0].sh.rotation.z = 0.6; break;
        case 'rifle': A[1].sh.rotation.x = -1.5; A[0].sh.rotation.x = -1.5; A[0].sh.rotation.z = -0.3; this.torso.rotation.x = -0.05 - (p < 0.2 ? p * 0.6 : 0); break;
      }
    }
    if (this.hitT < 1) { this.hitT = Math.min(1, this.hitT + dt / 0.25); this.torso.rotation.x -= Math.sin(this.hitT * Math.PI) * 0.35; }
  }
}
const UNIT_ANIM = {
  spearman: 'thrust', archer: 'bow', scout: 'slash', guardian: 'bash', wallbreaker: 'hammer', healer: 'heal', spiritcaller: 'cast',
  raider: 'slash', raider_archer: 'bow', raider_brute: 'hammer', raider_warlord: 'slash', col_infantry: 'thrust', col_marksman: 'rifle', col_engineer: 'hammer', col_officer: 'slash',
  villager: 'thrust', villagerF: 'thrust',
};

// ---- War elephant (quadruped rig) -------------------------------------------
export class Elephant {
  constructor(level = 1) {
    this.type = 'elephant'; this.level = level;
    const root = new THREE.Group(); this.root = root;
    const body = new THREE.Group(); body.scale.setScalar(0.62); root.add(body); this.body = body;
    const hide = mat('elephantHide', { color: 0x8c857e, rough: 0.95 });
    const torso = new THREE.Group(); torso.position.y = 1.55; body.add(torso); this.torso = torso;
    torso.add(scl(sphere(0.9, hide, 0, 0, 0, 16, 12), 1.0, 0.85, 1.35));
    const head = new THREE.Group(); head.position.set(0, 0.25, 1.15); torso.add(head); this.head = head;
    head.add(scl(sphere(0.55, hide, 0, 0, 0.1, 14, 10), 1, 1.05, 0.95));
    for (const s of [-1, 1]) { const ear = scl(sphere(0.5, mat('ear', { color: 0x7f7871, side: THREE.DoubleSide }), s * 0.55, 0.05, -0.05, 10, 8), 0.12, 1.0, 0.85); ear.rotation.y = s * 0.4; head.add(ear); }
    for (const s of [-1, 1]) head.add(rot(cone(0.07, 0.75, M.ivory, s * 0.25, -0.45, 0.55, 8), -2.2, 0, 0));
    head.add(box(0.06, 0.06, 0.02, M.black, -0.25, 0.15, 0.53)); head.add(box(0.06, 0.06, 0.02, M.black, 0.25, 0.15, 0.53));
    // trunk segments
    this.trunk = [];
    let parent = head; let y = -0.1, z = 0.55;
    for (let i = 0; i < 5; i++) {
      const seg = new THREE.Group(); seg.position.set(0, y, z); parent.add(seg);
      const r = 0.17 - i * 0.02;
      seg.add(cyl(r * 0.85, r, 0.32, hide, 0, -0.16, 0, 8));
      this.trunk.push(seg); parent = seg; y = -0.3; z = 0;
    }
    // legs
    this.legs = [];
    for (const [x, z] of [[-0.5, 0.75], [0.5, 0.75], [-0.5, -0.75], [0.5, -0.75]]) {
      const hip = new THREE.Group(); hip.position.set(x, -0.35, z); torso.add(hip);
      hip.add(cyl(0.24, 0.22, 1.2, hide, 0, -0.55, 0, 10));
      hip.add(cyl(0.25, 0.27, 0.12, mat('toe', { color: 0xd8d0c0 }), 0, -1.15, 0, 10));
      this.legs.push(hip);
    }
    const tail = new THREE.Group(); tail.position.set(0, 0.2, -1.2); torso.add(tail); tail.add(rot(cyl(0.03, 0.04, 0.6, hide, 0, -0.3, -0.05, 5), 0.2, 0, 0)); this.tail = tail;
    // armour by level
    torso.add(scl(sphere(0.92, M.cloth, 0, 0.05, 0, 14, 8, ), 1.04, 0.6, 1.1).translateY(0.35));
    if (level >= 2) { // howdah
      torso.add(box(1.1, 0.12, 1.2, M.wood, 0, 0.95, -0.1));
      for (const s of [-1, 1]) for (const t of [-1, 1]) torso.add(cyl(0.03, 0.03, 0.6, M.wood, s * 0.5, 1.3, t * 0.55 - 0.1, 5));
      torso.add(box(1.1, 0.25, 0.04, M.kente, 0, 1.15, 0.5)); torso.add(box(1.1, 0.25, 0.04, M.kente, 0, 1.15, -0.7));
    }
    if (level >= 3) { torso.add(rot(cone(0.95, 0.45, M.cloth, 0, 1.75, -0.1, 4), 0, Math.PI / 4, 0)); head.add(scl(sphere(0.56, M.gold, 0, 0.12, 0.2, 12, 8), 0.95, 0.75, 0.8)); }
    if (level >= 4) { torso.add(cyl(0.02, 0.02, 1.2, M.darkWood, 0.45, 2.2, -0.6, 4)); torso.add(plane(0.45, 0.6, M.cloth, 0.68, 2.5, -0.6)); for (const s of [-1, 1]) head.add(rot(torus(0.1, 0.03, M.gold, s * 0.25, -0.45, 0.65), 0, 0, 0)); }
    // rider
    const rider = new Humanoid('spearman', Math.max(1, level - 1), { scale: 1.1 });
    rider.root.position.set(0, level >= 2 ? 1.0 : 0.7, level >= 2 ? -0.1 : 0.4); rider.root.scale.setScalar(1.55); torso.add(rider.root);
    this.rider = rider;
    mergeJoints(root);
    root.traverse(o => { if (o.isMesh) { o.castShadow = false; } });
    this.t = Math.random() * 10; this.state = 'idle'; this.attackT = 1; this.hitT = 1; this.dieT = 0;
  }
  play(s) { if (this.state !== 'die') this.state = s; }
  attack() { this.attackT = 0; }
  hit() { this.hitT = 0; }
  die() { this.state = 'die'; this.dieT = 0; }
  update(dt) {
    this.t += dt; const t = this.t;
    this.rider.state = this.state === 'die' ? 'idle' : this.state === 'victory' ? 'victory' : 'idle';
    this.rider.update(dt);
    for (const l of this.legs) l.rotation.set(0, 0, 0);
    this.torso.rotation.set(0, 0, 0); this.head.rotation.set(0, 0, 0); this.torso.position.y = 1.55;
    if (this.state === 'die') { this.dieT += dt; const k = Math.min(1, this.dieT / 1.0); this.torso.rotation.z = k * 1.4; this.torso.position.y = 1.55 - k * 0.7; return; }
    if (this.state === 'walk' || this.state === 'run') {
      const s = Math.sin(t * 4.5);
      this.legs[0].rotation.x = s * 0.35; this.legs[3].rotation.x = s * 0.35;
      this.legs[1].rotation.x = -s * 0.35; this.legs[2].rotation.x = -s * 0.35;
      this.torso.position.y = 1.55 + Math.abs(Math.cos(t * 4.5)) * 0.06; this.torso.rotation.z = s * 0.03;
    }
    this.trunk.forEach((seg, i) => { seg.rotation.x = Math.sin(t * 1.5 + i * 0.6) * 0.12 + 0.1; });
    this.tail.rotation.z = Math.sin(t * 3) * 0.3;
    if (this.attackT < 1) {
      this.attackT = Math.min(1, this.attackT + dt / 0.7); const k = Math.sin(this.attackT * Math.PI);
      this.torso.rotation.x = -k * 0.35; this.legs[0].rotation.x = -k * 0.9; this.legs[1].rotation.x = -k * 0.9;
      this.trunk.forEach((seg, i) => { seg.rotation.x = -k * 0.5; });
    }
    if (this.hitT < 1) { this.hitT = Math.min(1, this.hitT + dt / 0.3); this.torso.rotation.y = Math.sin(this.hitT * Math.PI) * 0.1; }
  }
}

export function createUnitModel(type, level = 1, opts) {
  return type === 'elephant' ? new Elephant(level) : new Humanoid(type, level, opts);
}

// ---- Wildlife (decorative) --------------------------------------------------
export class Animal {
  constructor(kind) {
    this.kind = kind;
    const root = new THREE.Group(); this.root = root;
    const tex = kind === 'giraffe' ? mat('giraffe', { map: 'giraffe' }) : mat('zebra', { map: 'zebra' });
    const s = kind === 'giraffe' ? 1 : 0.75;
    const body = new THREE.Group(); body.scale.setScalar(s); root.add(body);
    const legH = kind === 'giraffe' ? 1.3 : 0.75;
    body.add(scl(sphere(0.45, tex, 0, legH + 0.25, 0, 12, 8), 0.8, 0.8, 1.4));
    this.legs = [];
    for (const [x, z] of [[-0.18, 0.4], [0.18, 0.4], [-0.18, -0.4], [0.18, -0.4]]) {
      const hip = new THREE.Group(); hip.position.set(x, legH + 0.05, z); body.add(hip);
      hip.add(cyl(0.05, 0.04, legH, tex, 0, -legH / 2, 0, 6)); this.legs.push(hip);
    }
    const neck = new THREE.Group(); neck.position.set(0, legH + 0.4, 0.5); body.add(neck); this.neck = neck;
    const nl = kind === 'giraffe' ? 1.5 : 0.55;
    neck.add(rot(cyl(0.08, 0.13, nl, tex, 0, nl / 2, 0.1, 8), kind === 'giraffe' ? 0.25 : 0.7, 0, 0));
    const hy = kind === 'giraffe' ? nl * 0.97 : nl * 0.55, hz = kind === 'giraffe' ? nl * 0.3 : nl * 0.75;
    neck.add(scl(sphere(0.16, tex, 0, hy, hz, 10, 8), 0.8, 0.8, 1.5));
    if (kind === 'giraffe') for (const sx of [-1, 1]) neck.add(cyl(0.02, 0.02, 0.18, M.darkWood, sx * 0.06, hy + 0.18, hz - 0.1, 4));
    else neck.add(rot(box(0.04, 0.12, nl * 0.9, M.black, 0, nl * 0.5, nl * 0.35), 0.7, 0, 0));
    root.traverse(o => { if (o.isMesh) o.castShadow = true; });
    this.t = Math.random() * 10;
  }
  update(dt, moving) {
    this.t += dt;
    const s = moving ? Math.sin(this.t * 6) : 0;
    this.legs[0].rotation.x = s * 0.4; this.legs[3].rotation.x = s * 0.4; this.legs[1].rotation.x = -s * 0.4; this.legs[2].rotation.x = -s * 0.4;
    this.neck.rotation.x = moving ? 0 : Math.max(0, Math.sin(this.t * 0.3)) * (this.kind === 'giraffe' ? 0.4 : 1.1);
  }
}
