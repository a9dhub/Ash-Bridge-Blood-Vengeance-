// Modelling kit: primitive helpers + "bake" that merges static meshes per material (keeps draw calls low).
import * as THREE from 'three';
import { mergeGeometries } from '../../vendor/three/addons/utils/BufferGeometryUtils.js';

const gcache = new Map();
function G(key, fn) { if (!gcache.has(key)) gcache.set(key, fn()); return gcache.get(key); }

export function mesh(geo, material, x = 0, y = 0, z = 0) {
  const m = new THREE.Mesh(geo, material);
  m.position.set(x, y, z);
  m.castShadow = true; m.receiveShadow = true;
  return m;
}
export const box = (w, h, d, m, x = 0, y = 0, z = 0) => mesh(G(`b${w},${h},${d}`, () => new THREE.BoxGeometry(w, h, d)), m, x, y, z);
export const cyl = (rt, rb, h, m, x = 0, y = 0, z = 0, seg = 12) => mesh(G(`c${rt},${rb},${h},${seg}`, () => new THREE.CylinderGeometry(rt, rb, h, seg)), m, x, y, z);
export const cone = (r, h, m, x = 0, y = 0, z = 0, seg = 14) => mesh(G(`k${r},${h},${seg}`, () => new THREE.ConeGeometry(r, h, seg)), m, x, y, z);
export const sphere = (r, m, x = 0, y = 0, z = 0, ws = 12, hs = 8) => mesh(G(`s${r},${ws},${hs}`, () => new THREE.SphereGeometry(r, ws, hs)), m, x, y, z);
export const ico = (r, m, x = 0, y = 0, z = 0, d = 0) => mesh(G(`i${r},${d}`, () => new THREE.IcosahedronGeometry(r, d)), m, x, y, z);
export const torus = (r, t, m, x = 0, y = 0, z = 0, arc = Math.PI * 2) => mesh(G(`t${r},${t},${arc}`, () => new THREE.TorusGeometry(r, t, 6, 20, arc)), m, x, y, z);
export const plane = (w, h, m, x = 0, y = 0, z = 0) => mesh(G(`p${w},${h}`, () => new THREE.PlaneGeometry(w, h)), m, x, y, z);
export const capsule = (r, l, m, x = 0, y = 0, z = 0) => mesh(G(`cap${r},${l}`, () => new THREE.CapsuleGeometry(r, l, 3, 8)), m, x, y, z);

export function rot(o, x = 0, y = 0, z = 0) { o.rotation.set(x, y, z); return o; }
export function scl(o, x, y = x, z = x) { o.scale.set(x, y, z); return o; }
export function grp(...children) { const g = new THREE.Group(); for (const c of children) if (c) g.add(c); return g; }

// Round hut: cylindrical daga wall + conical thatch roof + door.
export function hut(r, wallH, roofH, wallMat, roofMat, opts = {}) {
  const g = new THREE.Group();
  g.add(cyl(r, r * 1.03, wallH, wallMat, 0, wallH / 2, 0, 16));
  const roof = cone(r * 1.35, roofH, roofMat, 0, wallH + roofH / 2 - 0.05, 0, 18);
  g.add(roof);
  if (opts.tier) g.add(cone(r * 0.75, roofH * 0.6, roofMat, 0, wallH + roofH * 0.95, 0, 16));
  const doorH = Math.min(wallH * 0.75, 0.9);
  g.add(box(r * 0.45, doorH, 0.12, opts.doorMat || mat0(), 0, doorH / 2, r * 0.98));
  if (opts.finial) g.add(cone(0.08, 0.45, opts.finial, 0, wallH + roofH + (opts.tier ? 0.25 : 0), 0, 8));
  return g;
}
let _door; function mat0() { return _door ||= new THREE.MeshStandardMaterial({ color: 0x2a1a10, roughness: 1 }); }

export function pots(g, list, potMat) {
  for (const [x, z, s] of list) {
    g.add(scl(sphere(0.18, potMat, x, 0.16 * s, z, 10, 8), s, s * 0.85, s));
    g.add(cyl(0.07 * s, 0.09 * s, 0.08 * s, potMat, x, 0.3 * s, z, 8));
  }
}

export function banner(g, x, z, h, poleMat, clothMat, goldMat) {
  g.add(cyl(0.04, 0.05, h, poleMat, x, h / 2, z, 6));
  const b = plane(0.45, 0.8, clothMat, x + 0.24, h - 0.5, z);
  g.add(b);
  if (goldMat) g.add(sphere(0.07, goldMat, x, h + 0.05, z, 8, 6));
}

export function torch(g, x, z, h, poleMat, fireMat) {
  g.add(cyl(0.035, 0.045, h, poleMat, x, h / 2, z, 6));
  g.add(cyl(0.09, 0.05, 0.12, poleMat, x, h + 0.02, z, 8));
  const f = cone(0.08, 0.22, fireMat, x, h + 0.18, z, 6);
  f.userData.flame = true; f.castShadow = false;
  g.add(f);
  return f;
}

// Merge all static meshes inside `root` into one mesh per material. Children flagged userData.dynamic are kept as-is.
export function bake(root) {
  root.updateMatrixWorld(true);
  const inv = new THREE.Matrix4().copy(root.matrixWorld).invert();
  const buckets = new Map();
  const keep = [];
  root.traverse(o => {
    if (o === root) return;
    if (o.userData.dynamic) { keep.push(o); return; }
    if (hasDynamicAncestor(o, root)) return;
    if (!o.isMesh) return;
    let geo = o.geometry.index ? o.geometry.toNonIndexed() : o.geometry.clone();
    for (const k of Object.keys(geo.attributes)) if (!['position', 'normal', 'uv'].includes(k)) geo.deleteAttribute(k);
    if (!geo.attributes.uv) geo.setAttribute('uv', new THREE.Float32BufferAttribute(new Float32Array(geo.attributes.position.count * 2), 2));
    if (!geo.attributes.normal) geo.computeVertexNormals();
    const m = new THREE.Matrix4().multiplyMatrices(inv, o.matrixWorld);
    geo.applyMatrix4(m);
    const key = o.material.uuid;
    if (!buckets.has(key)) buckets.set(key, { mat: o.material, geos: [], shadow: o.castShadow });
    buckets.get(key).geos.push(geo);
  });
  const out = new THREE.Group();
  out.position.copy(root.position); out.rotation.copy(root.rotation); out.scale.copy(root.scale);
  for (const { mat, geos, shadow } of buckets.values()) {
    const merged = mergeGeometries(geos, false);
    for (const g of geos) g.dispose();
    if (!merged) continue;
    const m = new THREE.Mesh(merged, mat);
    m.castShadow = shadow; m.receiveShadow = true;
    out.add(m);
  }
  for (const k of keep) {
    // re-parent keeping transform relative to root
    const wm = new THREE.Matrix4().multiplyMatrices(inv, k.matrixWorld);
    k.removeFromParent();
    wm.decompose(k.position, k.quaternion, k.scale);
    out.add(k);
  }
  out.userData = { ...root.userData };
  return out;
}
function hasDynamicAncestor(o, root) { let p = o.parent; while (p && p !== root) { if (p.userData.dynamic) return true; p = p.parent; } return false; }

// Merge the direct mesh children of every group in a hierarchy (per material), keeping the joint groups intact.
// Used for rigged characters: each joint becomes a handful of meshes instead of dozens.
export function mergeJoints(root) {
  const groups = [];
  root.traverse(o => { if (!o.isMesh) groups.push(o); });
  for (const g of groups) {
    const meshes = g.children.filter(c => c.isMesh && !c.userData.keep);
    if (meshes.length < 2) continue;
    const buckets = new Map();
    for (const m of meshes) {
      m.updateMatrix();
      let geo = m.geometry.index ? m.geometry.toNonIndexed() : m.geometry.clone();
      for (const k of Object.keys(geo.attributes)) if (!['position', 'normal', 'uv'].includes(k)) geo.deleteAttribute(k);
      if (!geo.attributes.uv) geo.setAttribute('uv', new THREE.Float32BufferAttribute(new Float32Array(geo.attributes.position.count * 2), 2));
      geo.applyMatrix4(m.matrix);
      const key = m.material.uuid;
      if (!buckets.has(key)) buckets.set(key, { mat: m.material, geos: [] });
      buckets.get(key).geos.push(geo);
      g.remove(m);
    }
    for (const { mat, geos } of buckets.values()) {
      const merged = mergeGeometries(geos, false);
      if (!merged) continue;
      g.add(new THREE.Mesh(merged, mat));
    }
  }
}
