// Vegetation and landscape props: baobab, acacia, palm, bushes, flowers, rocks. Built once, drawn with instancing.
import * as THREE from 'three';
import { M, mat } from '../textures.js';
import { cyl, cone, sphere, ico, rot, scl, bake } from './kit.js';

export const wind = { value: 0 };
const windMats = new Map();
// Foliage material with a vertex-shader wind sway.
export function windMat(key, color, extra = {}) {
  if (windMats.has(key)) return windMats.get(key);
  const m = new THREE.MeshStandardMaterial({ color, roughness: 0.9, flatShading: true, ...extra });
  m.onBeforeCompile = sh => {
    sh.uniforms.uTime = wind;
    sh.vertexShader = 'uniform float uTime;\n' + sh.vertexShader.replace('#include <begin_vertex>', `#include <begin_vertex>
      float hgt = max(position.y - 0.6, 0.0);
      #ifdef USE_INSTANCING
        vec2 ip = vec2(instanceMatrix[3][0], instanceMatrix[3][2]);
      #else
        vec2 ip = vec2(0.0);
      #endif
      transformed.x += sin(uTime * 1.4 + ip.x * 0.37 + ip.y * 0.21) * 0.035 * hgt;
      transformed.z += cos(uTime * 1.1 + ip.y * 0.41) * 0.025 * hgt;`);
  };
  windMats.set(key, m);
  return m;
}

const T = {
  baobab() {
    const g = new THREE.Group();
    g.add(cyl(0.55, 0.85, 2.6, M.bark, 0, 1.3, 0, 10));
    g.add(cyl(0.35, 0.55, 0.6, M.bark, 0, 2.85, 0, 8));
    const leaf = windMat('baobabLeaf', 0x5f8f2f);
    for (let i = 0; i < 6; i++) {
      const a = i / 6 * Math.PI * 2;
      const br = rot(cyl(0.08, 0.16, 1.3, M.bark, Math.cos(a) * 0.5, 3.3, Math.sin(a) * 0.5, 5), Math.sin(a) * 0.9, 0, -Math.cos(a) * 0.9);
      g.add(br);
      g.add(scl(ico(0.6, leaf, Math.cos(a) * 1.1, 3.85, Math.sin(a) * 1.1, 1), 1, 0.55, 1));
    }
    g.add(scl(ico(0.8, leaf, 0, 3.9, 0, 1), 1.2, 0.5, 1.2));
    return g;
  },
  acacia() {
    const g = new THREE.Group();
    g.add(rot(cyl(0.09, 0.16, 2.2, M.bark, 0, 1.1, 0, 6), 0, 0, 0.08));
    for (const [a, l] of [[0.5, 1.0], [-0.6, 1.1], [2.2, 0.9]]) g.add(rot(cyl(0.05, 0.08, l, M.bark, Math.cos(a) * 0.35, 2.3, Math.sin(a) * 0.35, 5), Math.sin(a) * 0.7, 0, -Math.cos(a) * 0.7));
    const leaf = windMat('acaciaLeaf', 0x6f9a35);
    g.add(scl(sphere(1.5, leaf, 0, 2.8, 0, 9, 5), 1, 0.22, 1));
    g.add(scl(sphere(1.0, leaf, 0.5, 3.0, 0.3, 8, 5), 1, 0.2, 1));
    return g;
  },
  palm() {
    const g = new THREE.Group();
    let x = 0;
    for (let i = 0; i < 6; i++) { g.add(rot(cyl(0.1, 0.12, 0.5, M.bark, x, 0.25 + i * 0.47, 0, 6), 0, 0, -0.05)); x += 0.03; }
    const leaf = windMat('palmLeaf', 0x4f9a2b, { side: THREE.DoubleSide });
    for (let i = 0; i < 7; i++) { const a = i / 7 * Math.PI * 2; const f = scl(sphere(0.9, leaf, x + Math.cos(a) * 0.7, 2.75, Math.sin(a) * 0.7, 6, 3), 1, 0.08, 0.28); f.rotation.set(0, -a, Math.cos(a) * 0.3 - 0.25); f.rotation.order = 'YXZ'; g.add(f); }
    return g;
  },
  bush() { const g = new THREE.Group(); const l = windMat('bush', 0x4d7f27); g.add(scl(ico(0.5, l, 0, 0.35, 0, 1), 1.2, 0.8, 1)); g.add(scl(ico(0.35, l, 0.4, 0.3, 0.2, 1), 1, 0.8, 1)); return g; },
  flowers() {
    const g = new THREE.Group(); const l = windMat('flowerBush', 0x3f7a2a); g.add(scl(ico(0.45, l, 0, 0.3, 0, 1), 1.2, 0.7, 1.1));
    const p = mat('flowerPink', { color: 0xc04ad8, emissive: 0x401050, ei: 0.4 });
    for (let i = 0; i < 9; i++) { const a = i * 2.39; g.add(sphere(0.08, p, Math.cos(a) * 0.35, 0.5 + (i % 3) * 0.05, Math.sin(a) * 0.3, 5, 4)); }
    return g;
  },
  rock() { const g = new THREE.Group(); g.add(scl(ico(0.6, M.rock, 0, 0.25, 0, 0), 1.3, 0.7, 1)); g.add(scl(ico(0.35, M.rock, 0.6, 0.15, 0.2, 0), 1, 0.8, 1)); return g; },
  grass() { const g = new THREE.Group(); const l = windMat('grassTuft', 0x86a83c); for (let i = 0; i < 5; i++) { const a = i * 1.3; g.add(rot(cone(0.05, 0.45, l, Math.cos(a) * 0.08, 0.2, Math.sin(a) * 0.08, 3), Math.sin(a) * 0.3, 0, Math.cos(a) * 0.3)); } return g; },
};

const baked = new Map();
export function natureTemplate(kind) {
  if (!baked.has(kind)) baked.set(kind, bake(T[kind]()));
  return baked.get(kind);
}

// Build instanced meshes for a list of placements [{x,y,z,s,r}] of one kind.
export function instanced(kind, list, { shadow = true } = {}) {
  const tpl = natureTemplate(kind);
  const group = new THREE.Group();
  const dummy = new THREE.Object3D();
  for (const part of tpl.children) {
    const im = new THREE.InstancedMesh(part.geometry, part.material, list.length);
    list.forEach((p, i) => { dummy.position.set(p.x, p.y, p.z); dummy.rotation.set(0, p.r, 0); dummy.scale.setScalar(p.s); dummy.updateMatrix(); im.setMatrixAt(i, dummy.matrix); });
    im.castShadow = shadow; im.receiveShadow = true;
    im.instanceMatrix.needsUpdate = true;
    im.computeBoundingSphere();
    group.add(im);
  }
  return group;
}
