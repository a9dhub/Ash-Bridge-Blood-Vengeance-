// 3D world: renderer, lighting, sky, terrain, river & waterfall, vegetation, wildlife, camera rig and FX.
import * as THREE from 'three';
import { getTex, M, mat } from './textures.js';
import { instanced, wind } from './models/nature.js';
import { Animal } from './models/units.js';

const FLAT = 34;
function hash(x, z) { const s = Math.sin(x * 127.1 + z * 311.7) * 43758.5453; return s - Math.floor(s); }
function vnoise(x, z) {
  const xi = Math.floor(x), zi = Math.floor(z), xf = x - xi, zf = z - zi;
  const u = xf * xf * (3 - 2 * xf), v = zf * zf * (3 - 2 * zf);
  const a = hash(xi, zi), b = hash(xi + 1, zi), c = hash(xi, zi + 1), d = hash(xi + 1, zi + 1);
  return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
}
const fbm = (x, z) => vnoise(x, z) * 0.55 + vnoise(x * 2.1, z * 2.1) * 0.3 + vnoise(x * 4.3, z * 4.3) * 0.15;
export const riverX = z => 44 + Math.sin(z * 0.06) * 4;
const smooth = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };

export function heightAt(x, z) {
  const d = Math.max(Math.abs(x), Math.abs(z));
  let h = 0;
  const rise = smooth(FLAT, 58, d);
  if (rise > 0) {
    const n = fbm(x * 0.05, z * 0.05);
    h = rise * (4 + n * 12) + (z < 0 ? smooth(FLAT, 70, -z) * 8 : 0);
  }
  h += (fbm(x * 0.15, z * 0.15) - 0.5) * 0.3 * smooth(13, 22, d);
  // river valley
  const rx = riverX(z), dr = Math.abs(x - rx);
  if (z > -52) {
    const bank = smooth(3, 9, dr);
    h = h * bank + (-1.1) * (1 - bank);
  } else if (dr < 3.5) h = Math.max(h, 10.5) - 0.6;
  return h;
}

export class World {
  constructor(canvas) {
    const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = 1.05;
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    this.renderer = renderer;
    const scene = new THREE.Scene(); this.scene = scene;
    scene.fog = new THREE.Fog(0xe9cf9e, 80, 210);
    this.camera = new THREE.PerspectiveCamera(38, 1, 0.5, 600);
    this.cam = { tx: 0, tz: 3, dist: 36, yaw: Math.PI / 4, pitch: 0.92, gtx: 0, gtz: 3, gdist: 36, gyaw: Math.PI / 4, bound: 34, minD: 12, maxD: 80 };
    this.time = 0;
    this.lights();
    this.sky();
    this.terrain();
    this.water();
    this.vegetation();
    this.wildlife();
    this.fx = new FX(scene);
    this.groups = { village: new THREE.Group(), units: new THREE.Group(), overlay: new THREE.Group() };
    for (const g of Object.values(this.groups)) scene.add(g);
    this.ray = new THREE.Raycaster();
    this.resize();
    window.addEventListener('resize', () => this.resize());
  }
  lights() {
    const hemi = new THREE.HemisphereLight(0xfff0d0, 0x5a4a2a, 1.1); this.scene.add(hemi);
    const sun = new THREE.DirectionalLight(0xffdcaa, 2.6);
    sun.position.set(-35, 55, 28); sun.castShadow = true;
    sun.shadow.mapSize.set(2048, 2048);
    const s = sun.shadow.camera; s.left = -42; s.right = 42; s.top = 42; s.bottom = -42; s.near = 10; s.far = 150;
    sun.shadow.bias = -0.0005; sun.shadow.normalBias = 0.03;
    this.scene.add(sun); this.scene.add(sun.target);
    this.sun = sun; this.hemi = hemi;
    this.scene.add(new THREE.AmbientLight(0xffe6c0, 0.25));
  }
  sky() {
    const geo = new THREE.SphereGeometry(400, 24, 12);
    const m = new THREE.ShaderMaterial({
      side: THREE.BackSide, depthWrite: false, fog: false,
      uniforms: { top: { value: new THREE.Color(0x4f8fd0) }, mid: { value: new THREE.Color(0xa9cde8) }, bottom: { value: new THREE.Color(0xf7d29a) } },
      vertexShader: 'varying vec3 vP; void main(){ vP = normalize(position); gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }',
      fragmentShader: 'uniform vec3 top; uniform vec3 mid; uniform vec3 bottom; varying vec3 vP; void main(){ float h = vP.y; vec3 c = h > 0.15 ? mix(mid, top, smoothstep(0.15, 0.7, h)) : mix(bottom, mid, smoothstep(-0.05, 0.15, h)); gl_FragColor = vec4(c, 1.0); }',
    });
    this.skyMesh = new THREE.Mesh(geo, m); this.scene.add(this.skyMesh);
    // distant mountains
    const mm = mat('farMountain', { color: 0x8b7f78, flat: true });
    for (let i = 0; i < 26; i++) {
      const a = i / 26 * Math.PI * 2 + hash(i, 3), r = 190 + hash(i, 7) * 60;
      const h = 30 + hash(i, 9) * 45;
      const c = new THREE.Mesh(new THREE.ConeGeometry(35 + hash(i, 1) * 30, h, 6), mm);
      c.position.set(Math.cos(a) * r, h / 2 - 5, Math.sin(a) * r); c.rotation.y = hash(i, 2) * 3;
      this.scene.add(c);
    }
  }
  terrain() {
    const size = 240, seg = 240;
    const geo = new THREE.PlaneGeometry(size, size, seg, seg);
    geo.rotateX(-Math.PI / 2);
    const pos = geo.attributes.position, cols = new Float32Array(pos.count * 3);
    const grass = new THREE.Color(0x86b544), grass2 = new THREE.Color(0x6e9e34), dry = new THREE.Color(0xc2b25a), dirt = new THREE.Color(0xc77a45), rock = new THREE.Color(0x9a8676), village = new THREE.Color(0x96bf55), sand = new THREE.Color(0xd8b47c);
    const c = new THREE.Color();
    for (let i = 0; i < pos.count; i++) {
      const x = pos.getX(i), z = pos.getZ(i);
      const h = heightAt(x, z); pos.setY(i, h);
      const n = fbm(x * 0.08, z * 0.08);
      c.copy(grass).lerp(grass2, smooth(0.3, 0.75, n)).lerp(dry, smooth(0.55, 0.8, fbm(x * 0.03 + 5, z * 0.03)) * 0.75);
      c.multiplyScalar(0.9 + fbm(x * 0.6, z * 0.6) * 0.2);
      const d = Math.max(Math.abs(x), Math.abs(z));
      if (d < 17.2) c.lerp(village, 0.35 + fbm(x * 0.2, z * 0.2) * 0.3);
      // red-earth road from the gate southwards, and a cleared ring outside the walls
      const road = Math.abs(x + Math.sin(z * 0.15) * 0.6 * smooth(12, 20, z)) < 1.6 && z > 9 && z < 60;
      if (road) c.lerp(dirt, 0.85);
      if (d > 11.2 && d < 12.8) c.lerp(dirt, 0.35);
      if (Math.abs(x) < 1.1 && z > -1 && z < 11) c.lerp(dirt, 0.6);
      if (h > 4) c.lerp(rock, smooth(4, 14, h) * 0.75);
      const dr = Math.abs(x - riverX(z));
      if (dr < 5) c.lerp(sand, (1 - smooth(3, 5, dr)) * 0.8);
      cols[i * 3] = c.r; cols[i * 3 + 1] = c.g; cols[i * 3 + 2] = c.b;
    }
    geo.setAttribute('color', new THREE.BufferAttribute(cols, 3));
    geo.computeVertexNormals();
    const tex = getTex('detail').clone(); tex.needsUpdate = true; tex.repeat.set(size / 3, size / 3);
    const m = new THREE.MeshStandardMaterial({ vertexColors: true, map: tex, roughness: 0.95 });
    const t = new THREE.Mesh(geo, m); t.receiveShadow = true; this.scene.add(t);
    this.ground = t;
  }
  water() {
    const pts = [];
    for (let z = -52; z <= 120; z += 4) pts.push(new THREE.Vector3(riverX(z), -0.35, z));
    const geo = new THREE.PlaneGeometry(1, 1, 1, pts.length - 1);
    const pos = geo.attributes.position, uv = geo.attributes.uv;
    for (let i = 0; i < pos.count; i++) {
      const row = Math.floor(i / 2), side = i % 2 ? 1 : -1;
      const p = pts[Math.min(row, pts.length - 1)];
      pos.setXYZ(i, p.x + side * 4.2, p.y, p.z);
      uv.setXY(i, side > 0 ? 1 : 0, row * 0.5);
    }
    geo.computeVertexNormals();
    const tex = getTex('water').clone(); tex.needsUpdate = true; tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
    this.waterTex = tex;
    const m = new THREE.MeshStandardMaterial({ map: tex, roughness: 0.15, metalness: 0.1, transparent: true, opacity: 0.9, side: THREE.DoubleSide });
    const w = new THREE.Mesh(geo, m); w.receiveShadow = true; this.scene.add(w);
    // waterfall from the northern cliffs
    const ft = getTex('waterfall').clone(); ft.needsUpdate = true; ft.wrapS = ft.wrapT = THREE.RepeatWrapping; this.fallTex = ft;
    const fall = new THREE.Mesh(new THREE.PlaneGeometry(6, 11.5, 1, 1), new THREE.MeshStandardMaterial({ map: ft, transparent: true, opacity: 0.92, emissive: 0x335566, roughness: 0.2 }));
    fall.position.set(riverX(-52), 5.2, -51.5); this.scene.add(fall);
    this.fallPos = fall.position.clone();
    // a second, smaller cascade on the western cliffs (scenery)
    const fall2 = fall.clone(); fall2.scale.set(0.5, 0.7, 1); fall2.position.set(-38, 5, -46); fall2.rotation.y = 0.3; this.scene.add(fall2);
    const pool = new THREE.Mesh(new THREE.CircleGeometry(3.2, 20), m); pool.rotation.x = -Math.PI / 2; pool.position.set(-38, heightAt(-38, -44) + 0.15, -44); this.scene.add(pool);
  }
  vegetation() {
    const rng = (() => { let s = 7; return () => (s = (s * 16807) % 2147483647) / 2147483647; })();
    const lists = { baobab: [], acacia: [], palm: [], bush: [], flowers: [], rock: [], grass: [] };
    const place = (kind, n, minD, maxD, sMin, sMax, avoidRiver = true) => {
      let tries = 0;
      while (lists[kind].length < n && tries++ < n * 20) {
        const x = (rng() - 0.5) * 2 * maxD, z = (rng() - 0.5) * 2 * maxD;
        const d = Math.max(Math.abs(x), Math.abs(z));
        if (d < minD || d > maxD) continue;
        if (avoidRiver && Math.abs(x - riverX(z)) < 6) continue;
        if (Math.abs(x) < 3 && z > 12 && z < 60) continue; // road
        lists[kind].push({ x, y: heightAt(x, z) - 0.05, z, s: sMin + rng() * (sMax - sMin), r: rng() * 6.28 });
      }
    };
    // trees just beyond the walls: they block movement in battles (see this.obstacles)
    this.obstacles = new Set();
    const near = [];
    let tries = 0;
    while (near.length < 34 && tries++ < 2000) {
      const x = Math.floor((rng() - 0.5) * 62), z = Math.floor((rng() - 0.5) * 62);
      const d = Math.max(Math.abs(x), Math.abs(z));
      if (d < 21 || d > 30) continue;
      if (Math.abs(x) < 4 && z > 0) continue; // keep the road to the gate clear
      if (near.some(p => Math.abs(p.x - x) < 4 && Math.abs(p.z - z) < 4)) continue;
      near.push({ x, z });
    }
    near.forEach((p, i) => {
      const kind = i % 3 === 0 ? 'baobab' : i % 3 === 1 ? 'acacia' : 'palm';
      lists[kind].push({ x: p.x + 0.5, y: -0.05, z: p.z + 0.5, s: kind === 'baobab' ? 0.8 + rng() * 0.3 : 0.9 + rng() * 0.4, r: rng() * 6.28 });
      this.obstacles.add(`${p.x},${p.z}`);
      if (kind === 'baobab') for (const [dx, dz] of [[-1, 0], [0, -1], [-1, -1]]) this.obstacles.add(`${p.x + dx},${p.z + dz}`);
      for (let k = 0; k < 3; k++) lists.bush.push({ x: p.x + (rng() - 0.5) * 4, y: 0, z: p.z + (rng() - 0.5) * 4, s: 0.6 + rng() * 0.5, r: rng() * 6 });
    });
    place('baobab', 22, 34, 85, 0.9, 1.6);
    place('acacia', 60, 33, 100, 0.9, 1.5);
    place('palm', 26, 33, 70, 0.9, 1.3);
    for (let i = 0; i < 14; i++) { const z = -40 + i * 9, x = riverX(z) + (i % 2 ? 6.5 : -6.5); lists.palm.push({ x, y: heightAt(x, z), z, s: 1 + rng() * 0.3, r: rng() * 6 }); }
    place('bush', 120, 30, 90, 0.7, 1.4);
    place('flowers', 70, 16, 60, 0.7, 1.2);
    place('rock', 70, 30, 100, 0.6, 2.2);
    place('grass', 1400, 14, 90, 0.8, 1.6);
    const veg = new THREE.Group();
    for (const [k, l] of Object.entries(lists)) veg.add(instanced(k, l, { shadow: k !== 'grass' && k !== 'flowers' }));
    this.scene.add(veg);
    this.vegetationGroup = veg;
  }
  wildlife() {
    this.animals = [];
    const spots = [['giraffe', -46, 20], ['giraffe', -50, 26], ['zebra', 30, -46], ['zebra', 26, -50], ['zebra', 34, -42], ['giraffe', 52, 40], ['zebra', -40, -36]];
    for (const [k, x, z] of spots) {
      const a = new Animal(k); a.root.position.set(x, heightAt(x, z), z); this.scene.add(a.root);
      a.home = new THREE.Vector2(x, z); a.dest = null; a.wait = Math.random() * 5;
      this.animals.push(a);
    }
  }
  updateWildlife(dt) {
    for (const a of this.animals) {
      if (!a.dest) {
        a.wait -= dt; a.update(dt, false);
        if (a.wait <= 0) { const ang = Math.random() * 6.28, r = 3 + Math.random() * 7; a.dest = new THREE.Vector2(a.home.x + Math.cos(ang) * r, a.home.y + Math.sin(ang) * r); }
        continue;
      }
      const p = a.root.position, dx = a.dest.x - p.x, dz = a.dest.y - p.z, d = Math.hypot(dx, dz);
      if (d < 0.2) { a.dest = null; a.wait = 3 + Math.random() * 8; continue; }
      const sp = 1.2 * dt;
      p.x += dx / d * sp; p.z += dz / d * sp; p.y = heightAt(p.x, p.z);
      a.root.rotation.y = Math.atan2(dx, dz);
      a.update(dt, true);
    }
  }
  resize() {
    const w = window.innerWidth, h = window.innerHeight;
    this.renderer.setSize(w, h, false);
    this.camera.aspect = w / h;
    this.camera.updateProjectionMatrix();
    this.w = w; this.h = h;
  }
  // ---------------- camera rig
  pan(dx, dy) {
    const c = this.cam;
    const wpp = 2 * c.dist * Math.tan(THREE.MathUtils.degToRad(this.camera.fov / 2)) / this.h;
    const rx = Math.cos(c.yaw), rz = -Math.sin(c.yaw), fx = -Math.sin(c.yaw), fz = -Math.cos(c.yaw);
    const k = 1 / Math.sin(c.pitch);
    c.gtx += -rx * dx * wpp + fx * dy * wpp * k;
    c.gtz += -rz * dx * wpp + fz * dy * wpp * k;
    this.clampCam(); c.tx = c.gtx; c.tz = c.gtz;
  }
  zoom(f) { const c = this.cam; c.gdist = THREE.MathUtils.clamp(c.gdist * f, c.minD, c.maxD); }
  rotate(da) { this.cam.gyaw += da; }
  clampCam() { const c = this.cam, b = c.bound; c.gtx = THREE.MathUtils.clamp(c.gtx, -b, b); c.gtz = THREE.MathUtils.clamp(c.gtz, -b, b + 6); }
  focus(x, z, dist) { this.cam.gtx = x; this.cam.gtz = z; if (dist) this.cam.gdist = dist; this.clampCam(); }
  resetCam() { Object.assign(this.cam, { gtx: 0, gtz: 2, gdist: 36, gyaw: Math.PI / 4 }); }
  updateCam(dt) {
    const c = this.cam, k = 1 - Math.exp(-dt * 8);
    c.tx += (c.gtx - c.tx) * k; c.tz += (c.gtz - c.tz) * k; c.dist += (c.gdist - c.dist) * k; c.yaw += (c.gyaw - c.yaw) * k;
    const cp = Math.cos(c.pitch);
    this.camera.position.set(c.tx + c.dist * cp * Math.sin(c.yaw), c.dist * Math.sin(c.pitch), c.tz + c.dist * cp * Math.cos(c.yaw));
    this.camera.lookAt(c.tx, 0, c.tz);
    // keep the shadow frustum around the view target
    this.sun.position.set(c.tx - 35, 55, c.tz + 28); this.sun.target.position.set(c.tx, 0, c.tz);
  }
  groundPoint(clientX, clientY) {
    const ndc = new THREE.Vector2((clientX / this.w) * 2 - 1, -(clientY / this.h) * 2 + 1);
    this.ray.setFromCamera(ndc, this.camera);
    const p = new THREE.Vector3();
    return this.ray.ray.intersectPlane(new THREE.Plane(new THREE.Vector3(0, 1, 0), 0), p) ? p : null;
  }
  pickObjects(clientX, clientY, objects) {
    const ndc = new THREE.Vector2((clientX / this.w) * 2 - 1, -(clientY / this.h) * 2 + 1);
    this.ray.setFromCamera(ndc, this.camera);
    return this.ray.intersectObjects(objects, true);
  }
  project(v) {
    const p = v.clone().project(this.camera);
    return { x: (p.x + 1) / 2 * this.w, y: (1 - p.y) / 2 * this.h, visible: p.z < 1 && p.z > -1 };
  }
  update(dt) {
    this.time += dt; wind.value = this.time;
    this.waterTex.offset.y -= dt * 0.08; this.waterTex.offset.x = Math.sin(this.time * 0.3) * 0.02;
    this.fallTex.offset.y += dt * 0.9;
    const fire = M.fire; fire.emissiveIntensity = 1.6 + Math.sin(this.time * 13) * 0.4 + Math.sin(this.time * 7.3) * 0.3;
    this.updateWildlife(dt);
    this.updateCam(dt);
    this.fx.update(dt, this.camera);
    if (Math.random() < dt * 4) this.fx.mist(this.fallPos.x + (Math.random() - 0.5) * 5, 0, this.fallPos.z + 1.5);
  }
  render() { this.renderer.render(this.scene, this.camera); }
}

// ---------------------------------------------------------------- particles & projectiles
export class FX {
  constructor(scene) {
    this.scene = scene; this.parts = []; this.projs = [];
    this.smokeMat = new THREE.SpriteMaterial({ map: getTex('smoke'), color: 0xd8d0c4, transparent: true, depthWrite: false, opacity: 0.6 });
    this.fireMat = new THREE.SpriteMaterial({ map: getTex('radial'), color: 0xffa040, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending });
    this.sparkMat = new THREE.SpriteMaterial({ map: getTex('radial'), color: 0x6dffa8, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending });
    this.goldMat = new THREE.SpriteMaterial({ map: getTex('radial'), color: 0xffd060, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending });
    this.mistMat = new THREE.SpriteMaterial({ map: getTex('smoke'), color: 0xffffff, transparent: true, depthWrite: false, opacity: 0.35 });
    this.dustMat = new THREE.SpriteMaterial({ map: getTex('smoke'), color: 0xc8a070, transparent: true, depthWrite: false, opacity: 0.6 });
    this.arrowGeo = new THREE.CylinderGeometry(0.035, 0.035, 0.95, 4); this.arrowGeo.rotateX(Math.PI / 2);
    this.arrowMat = new THREE.MeshBasicMaterial({ color: 0x3a2412 });
    this.bulletMat = new THREE.MeshBasicMaterial({ color: 0x222222 });
    this.orbMat = new THREE.MeshBasicMaterial({ color: 0x9ff0ff });
    this.ballGeo = new THREE.SphereGeometry(0.09, 8, 6);
    this.orbGeo = new THREE.SphereGeometry(0.18, 10, 8);
    this.cannonGeo = new THREE.SphereGeometry(0.16, 8, 6);
  }
  sprite(mat, x, y, z, s, life, vy = 0.6, grow = 1.5, vx = 0, vz = 0) {
    const sp = new THREE.Sprite(mat.clone()); sp.position.set(x, y, z); sp.scale.setScalar(s);
    this.scene.add(sp);
    this.parts.push({ sp, life, max: life, vy, vx, vz, grow, s, o: mat.opacity ?? 1 });
  }
  smoke(x, y, z, s = 0.8) { this.sprite(this.smokeMat, x + (Math.random() - 0.5) * 0.2, y, z + (Math.random() - 0.5) * 0.2, s, 3, 0.5, 2.2, 0.15, 0.05); }
  darkSmoke(x, y, z) { const m = this.smokeMat.clone(); m.color.set(0x3a3330); m.opacity = 0.7; this.sprite(m, x + (Math.random() - 0.5) * 0.6, y, z + (Math.random() - 0.5) * 0.6, 1.2, 2.5, 0.9, 2.5, 0.2, 0); }
  fire(x, y, z) { this.sprite(this.fireMat, x + (Math.random() - 0.5) * 0.5, y, z + (Math.random() - 0.5) * 0.5, 0.7, 0.6, 1.4, 0.3); }
  spark(x, y, z, mat = this.sparkMat, n = 6) { for (let i = 0; i < n; i++) this.sprite(mat, x, y, z, 0.35, 0.8, 1 + Math.random(), 0.2, (Math.random() - 0.5) * 2, (Math.random() - 0.5) * 2); }
  heal(x, z) { for (let i = 0; i < 8; i++) { const a = i / 8 * 6.28; this.sprite(this.sparkMat, x + Math.cos(a) * 0.4, 0.3, z + Math.sin(a) * 0.4, 0.3, 1.0, 1.2, 0.1); } }
  gold(x, y, z) { this.spark(x, y, z, this.goldMat, 10); }
  dust(x, z, n = 6) { for (let i = 0; i < n; i++) this.sprite(this.dustMat, x + (Math.random() - 0.5) * 1.2, 0.3, z + (Math.random() - 0.5) * 1.2, 0.9, 1.2, 0.5, 2, (Math.random() - 0.5), (Math.random() - 0.5)); }
  mist(x, y, z) { this.sprite(this.mistMat, x, y + 0.3, z, 1.8, 2.5, 0.7, 2.2, (Math.random() - 0.5) * 0.5, 0.6); }
  explosion(x, z, r = 1) { for (let i = 0; i < 10; i++) this.sprite(this.fireMat, x + (Math.random() - 0.5) * r, 0.4, z + (Math.random() - 0.5) * r, 1.2 * r, 0.6, 2, 1.5); this.dust(x, z, 8); }
  lightning(x, z) {
    const pts = []; let px = x + (Math.random() - 0.5) * 2, pz = z + (Math.random() - 0.5) * 2;
    for (let y = 22; y >= 0; y -= 2) { pts.push(new THREE.Vector3(px, y, pz)); px += (Math.random() - 0.5) * 1.2; pz += (Math.random() - 0.5) * 1.2; if (y <= 2) { px = x; pz = z; } }
    const line = new THREE.Line(new THREE.BufferGeometry().setFromPoints(pts), new THREE.LineBasicMaterial({ color: 0xeef0ff, transparent: true }));
    this.scene.add(line);
    this.parts.push({ line, life: 0.35, max: 0.35 });
    const ring = new THREE.Mesh(new THREE.RingGeometry(0.2, 0.5, 24), new THREE.MeshBasicMaterial({ color: 0xd8e0ff, transparent: true, side: THREE.DoubleSide, blending: THREE.AdditiveBlending }));
    ring.rotation.x = -Math.PI / 2; ring.position.set(x, 0.1, z); this.scene.add(ring);
    this.parts.push({ ring, life: 0.6, max: 0.6, grow: 6 });
    this.explosion(x, z, 1.5);
  }
  ring(x, z, color, r = 3) {
    const ring = new THREE.Mesh(new THREE.RingGeometry(0.2, 0.45, 32), new THREE.MeshBasicMaterial({ color, transparent: true, side: THREE.DoubleSide, blending: THREE.AdditiveBlending }));
    ring.rotation.x = -Math.PI / 2; ring.position.set(x, 0.15, z); this.scene.add(ring);
    this.parts.push({ ring, life: 0.8, max: 0.8, grow: r * 2 });
  }
  // projectile with arc; onHit called on arrival
  shoot(kind, from, to, onHit, speed = 16) {
    let m;
    if (kind === 'arrow') m = new THREE.Mesh(this.arrowGeo, this.arrowMat);
    else if (kind === 'bullet') { m = new THREE.Mesh(this.ballGeo, this.bulletMat); speed = 34; this.smoke(from.x, from.y, from.z, 0.4); }
    else if (kind === 'cannon') { m = new THREE.Mesh(this.cannonGeo, this.bulletMat); speed = 14; this.smoke(from.x, from.y, from.z, 0.9); }
    else { m = new THREE.Mesh(this.orbGeo, this.orbMat); speed = 11; }
    m.position.copy(from); this.scene.add(m);
    const dist = from.distanceTo(to);
    const arc = kind === 'arrow' ? dist * 0.12 : kind === 'cannon' ? dist * 0.25 : 0;
    this.projs.push({ m, from: from.clone(), to: to.clone(), t: 0, dur: Math.max(0.08, dist / speed), arc, onHit, kind });
  }
  update(dt, camera) {
    for (let i = this.parts.length - 1; i >= 0; i--) {
      const p = this.parts[i]; p.life -= dt;
      const k = 1 - p.life / p.max;
      if (p.sp) {
        p.sp.position.y += p.vy * dt; p.sp.position.x += (p.vx || 0) * dt; p.sp.position.z += (p.vz || 0) * dt;
        p.sp.scale.setScalar(p.s * (1 + k * p.grow)); p.sp.material.opacity = p.o * (1 - k);
      } else if (p.line) p.line.material.opacity = 1 - k;
      else if (p.ring) { p.ring.scale.setScalar(1 + k * p.grow); p.ring.material.opacity = 1 - k; }
      if (p.life <= 0) {
        const o = p.sp || p.line || p.ring; this.scene.remove(o);
        if (p.sp) p.sp.material.dispose(); else { o.geometry.dispose(); o.material.dispose(); }
        this.parts.splice(i, 1);
      }
    }
    for (let i = this.projs.length - 1; i >= 0; i--) {
      const p = this.projs[i]; p.t += dt;
      const k = Math.min(1, p.t / p.dur);
      const prev = p.m.position.clone();
      p.m.position.lerpVectors(p.from, p.to, k); p.m.position.y += Math.sin(k * Math.PI) * p.arc;
      if (p.kind === 'arrow') p.m.lookAt(p.m.position.clone().add(p.m.position.clone().sub(prev)));
      if (p.kind === 'orb' && Math.random() < 0.5) this.spark(p.m.position.x, p.m.position.y, p.m.position.z, this.sparkMat, 1);
      if (k >= 1) { this.scene.remove(p.m); this.projs.splice(i, 1); p.onHit && p.onHit(); }
    }
  }
  clearProjectiles() { for (const p of this.projs) this.scene.remove(p.m); this.projs.length = 0; }
}
