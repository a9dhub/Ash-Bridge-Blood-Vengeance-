// Procedural canvas textures: stylised African materials (thatch, daga plaster, coursed granite, wood, cloth...).
import * as THREE from 'three';

const cache = new Map();
let seed = 1337;
const rnd = () => { seed = (seed * 16807) % 2147483647; return (seed - 1) / 2147483646; };

function canvas(w, h = w) { const c = document.createElement('canvas'); c.width = w; c.height = h; return [c, c.getContext('2d')]; }
function tex(c, repeat = 1, srgb = true) {
  const t = new THREE.CanvasTexture(c);
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.repeat.set(repeat, repeat);
  t.anisotropy = 4;
  if (srgb) t.colorSpace = THREE.SRGBColorSpace;
  return t;
}
function noise(g, w, h, base, vary, count, size = 2) {
  g.fillStyle = base; g.fillRect(0, 0, w, h);
  for (let i = 0; i < count; i++) {
    const v = (rnd() - 0.5) * vary;
    g.fillStyle = v > 0 ? `rgba(255,240,210,${v})` : `rgba(30,15,5,${-v})`;
    g.fillRect(rnd() * w, rnd() * h, size * (0.5 + rnd()), size * (0.5 + rnd()));
  }
}

const makers = {
  detail() { const [c, g] = canvas(256); noise(g, 256, 256, '#d8d8d8', 0.35, 9000, 2); for (let i = 0; i < 900; i++) { const x = rnd() * 256, y = rnd() * 256; g.strokeStyle = rnd() > 0.5 ? 'rgba(255,255,255,0.35)' : 'rgba(0,0,0,0.25)'; g.beginPath(); g.moveTo(x, y); g.lineTo(x + (rnd() - 0.5) * 3, y - 3 - rnd() * 4); g.stroke(); } return tex(c, 1); },
  grass() {
    const [c, g] = canvas(256); noise(g, 256, 256, '#7aa53a', 0.25, 5000, 2);
    for (let i = 0; i < 1400; i++) {
      const x = rnd() * 256, y = rnd() * 256, l = 3 + rnd() * 5;
      g.strokeStyle = rnd() > 0.5 ? 'rgba(160,200,80,0.55)' : 'rgba(60,100,25,0.5)';
      g.beginPath(); g.moveTo(x, y); g.lineTo(x + (rnd() - 0.5) * 3, y - l); g.stroke();
    }
    return tex(c, 1);
  },
  dirt() {
    const [c, g] = canvas(256); noise(g, 256, 256, '#b86a3c', 0.3, 6000, 2);
    for (let i = 0; i < 120; i++) { g.fillStyle = `rgba(90,45,20,${0.15 + rnd() * 0.2})`; g.beginPath(); g.arc(rnd() * 256, rnd() * 256, 1 + rnd() * 3, 0, 7); g.fill(); }
    return tex(c, 1);
  },
  thatch() {
    const [c, g] = canvas(256); g.fillStyle = '#c9963f'; g.fillRect(0, 0, 256, 256);
    for (let i = 0; i < 2600; i++) {
      const x = rnd() * 256, y = rnd() * 256, l = 10 + rnd() * 22;
      const s = rnd();
      g.strokeStyle = s > 0.66 ? 'rgba(240,200,110,0.8)' : s > 0.33 ? 'rgba(150,100,35,0.7)' : 'rgba(110,70,25,0.6)';
      g.lineWidth = 1 + rnd(); g.beginPath(); g.moveTo(x, y); g.lineTo(x + (rnd() - 0.5) * 4, y + l); g.stroke();
    }
    for (let y = 0; y < 256; y += 32) { g.fillStyle = 'rgba(80,50,15,0.35)'; g.fillRect(0, y, 256, 3); }
    return tex(c, 1);
  },
  daga() { // mud/daga plaster with painted zigzag band
    const [c, g] = canvas(512, 256); noise(g, 512, 256, '#c88a52', 0.22, 9000, 3);
    const band = (y, h, cols) => {
      g.fillStyle = cols[0]; g.fillRect(0, y, 512, h);
      g.fillStyle = cols[1];
      for (let x = 0; x < 512; x += h) { g.beginPath(); g.moveTo(x, y + h); g.lineTo(x + h / 2, y); g.lineTo(x + h, y + h); g.fill(); }
      g.fillStyle = cols[2]; g.fillRect(0, y - 3, 512, 3); g.fillRect(0, y + h, 512, 3);
    };
    band(70, 26, ['#f1e3c6', '#8e2a1a', '#2a1a12']);
    band(170, 18, ['#2a1a12', '#e9d8b4', '#8e2a1a']);
    return tex(c, 1);
  },
  dagaPlain() { const [c, g] = canvas(256); noise(g, 256, 256, '#c4875a', 0.25, 5000, 3); return tex(c, 1); },
  sandstone() { // coursed dry-stone granite blocks (Great Zimbabwe style)
    const [c, g] = canvas(256); g.fillStyle = '#6d5a45'; g.fillRect(0, 0, 256, 256);
    let y = 0;
    while (y < 256) {
      const h = 14 + Math.floor(rnd() * 6); let x = -rnd() * 30;
      while (x < 256) {
        const w = 22 + rnd() * 26; const l = 150 + rnd() * 50;
        g.fillStyle = `rgb(${l + 30},${l + 5},${l - 35})`;
        g.fillRect(x + 1.5, y + 1.5, w - 3, h - 3);
        g.fillStyle = 'rgba(255,240,210,0.18)'; g.fillRect(x + 1.5, y + 1.5, w - 3, 2);
        x += w;
      }
      y += h;
    }
    return tex(c, 1);
  },
  chevron() { // granite with a chevron decorative band
    const base = makers.sandstone().image; const [c, g] = canvas(256); g.drawImage(base, 0, 0);
    g.fillStyle = '#4b3a2a'; g.fillRect(0, 100, 256, 46);
    for (let x = 0; x < 256; x += 32) {
      g.fillStyle = '#d9b98a';
      g.beginPath(); g.moveTo(x, 140); g.lineTo(x + 16, 108); g.lineTo(x + 32, 140); g.lineTo(x + 24, 140); g.lineTo(x + 16, 124); g.lineTo(x + 8, 140); g.fill();
    }
    return tex(c, 1);
  },
  wood() {
    const [c, g] = canvas(128, 256); g.fillStyle = '#7a4a26'; g.fillRect(0, 0, 128, 256);
    for (let i = 0; i < 200; i++) { g.strokeStyle = rnd() > 0.5 ? 'rgba(40,20,5,0.35)' : 'rgba(200,140,80,0.25)'; const x = rnd() * 128; g.beginPath(); g.moveTo(x, 0); g.bezierCurveTo(x + 4, 80, x - 4, 160, x + 2, 256); g.stroke(); }
    for (let x = 0; x < 128; x += 32) { g.fillStyle = 'rgba(30,15,5,0.6)'; g.fillRect(x, 0, 2, 256); }
    return tex(c, 1);
  },
  bark() { const [c, g] = canvas(128); noise(g, 128, 128, '#8a7a68', 0.3, 2500, 3); for (let i = 0; i < 60; i++) { g.strokeStyle = 'rgba(50,40,30,0.4)'; const x = rnd() * 128; g.beginPath(); g.moveTo(x, 0); g.lineTo(x + (rnd() - .5) * 10, 128); g.stroke(); } return tex(c, 1); },
  rock() { const [c, g] = canvas(128); noise(g, 128, 128, '#8d8780', 0.35, 3000, 4); return tex(c, 1); },
  cloth() { // red royal textile with gold diamond pattern
    const [c, g] = canvas(128); g.fillStyle = '#9c1f1a'; g.fillRect(0, 0, 128, 128);
    g.fillStyle = '#e0a93a';
    for (let y = 16; y < 128; y += 48) for (let x = 16; x < 128; x += 48) { g.beginPath(); g.moveTo(x, y - 12); g.lineTo(x + 10, y); g.lineTo(x, y + 12); g.lineTo(x - 10, y); g.fill(); }
    g.fillRect(0, 0, 128, 5); g.fillRect(0, 123, 128, 5);
    return tex(c, 1);
  },
  kente() {
    const [c, g] = canvas(128); const cols = ['#d9a21b', '#1f7a3a', '#b3261e', '#1b1b1b'];
    for (let y = 0; y < 128; y += 16) for (let x = 0; x < 128; x += 16) { g.fillStyle = cols[(x / 16 + y / 16 * 3) % 4]; g.fillRect(x, y, 16, 16); g.fillStyle = 'rgba(255,255,255,0.15)'; g.fillRect(x, y + 6, 16, 2); }
    return tex(c, 1);
  },
  hide() { // cowhide shield
    const [c, g] = canvas(128); g.fillStyle = '#efe4cf'; g.fillRect(0, 0, 128, 128);
    for (let i = 0; i < 7; i++) { g.fillStyle = rnd() > .5 ? '#3a2416' : '#7a4a26'; g.beginPath(); g.ellipse(rnd() * 128, rnd() * 128, 10 + rnd() * 20, 8 + rnd() * 16, rnd() * 3, 0, 7); g.fill(); }
    g.fillStyle = '#2a1a10'; g.fillRect(60, 0, 8, 128);
    for (let y = 8; y < 128; y += 14) { g.fillStyle = '#e8dcc0'; g.fillRect(58, y, 12, 4); }
    return tex(c, 1, true);
  },
  canvasTent() { const [c, g] = canvas(128); noise(g, 128, 128, '#ddd2b8', 0.15, 2000, 2); for (let x = 0; x < 128; x += 20) { g.fillStyle = 'rgba(120,100,70,0.3)'; g.fillRect(x, 0, 2, 128); } return tex(c, 1); },
  hideTent() { const [c, g] = canvas(128); noise(g, 128, 128, '#7b5a3c', 0.3, 2000, 3); for (let i = 0; i < 12; i++) { g.strokeStyle = 'rgba(30,20,10,0.6)'; g.lineWidth = 2; g.strokeRect(rnd() * 100, rnd() * 100, 20 + rnd() * 20, 20 + rnd() * 20); } return tex(c, 1); },
  giraffe() { const [c, g] = canvas(128); g.fillStyle = '#f1d9a6'; g.fillRect(0, 0, 128, 128); g.fillStyle = '#a5622a'; for (let y = 0; y < 128; y += 18) for (let x = (y / 18 % 2) * 9; x < 128; x += 18) { g.beginPath(); g.roundRect(x + 2, y + 2, 14, 14, 4); g.fill(); } return tex(c, 1); },
  zebra() { const [c, g] = canvas(128); g.fillStyle = '#f4f1ea'; g.fillRect(0, 0, 128, 128); g.fillStyle = '#1b1b1b'; for (let x = 0; x < 128; x += 14) { g.beginPath(); g.moveTo(x, 0); g.bezierCurveTo(x + 8, 40, x - 6, 80, x + 4, 128); g.lineTo(x + 10, 128); g.bezierCurveTo(x, 80, x + 14, 40, x + 6, 0); g.fill(); } return tex(c, 1); },
  water() {
    const [c, g] = canvas(256); const gr = g.createLinearGradient(0, 0, 256, 256); gr.addColorStop(0, '#2b8fb0'); gr.addColorStop(1, '#1f6f99'); g.fillStyle = gr; g.fillRect(0, 0, 256, 256);
    for (let i = 0; i < 300; i++) { g.strokeStyle = `rgba(220,250,255,${0.1 + rnd() * 0.35})`; g.lineWidth = 1 + rnd() * 1.5; const x = rnd() * 256, y = rnd() * 256; g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + 8, y - 3, x + 16 + rnd() * 10, y); g.stroke(); }
    return tex(c, 1);
  },
  waterfall() { const [c, g] = canvas(64, 256); g.fillStyle = '#9fdcf0'; g.fillRect(0, 0, 64, 256); for (let i = 0; i < 160; i++) { g.fillStyle = `rgba(255,255,255,${0.3 + rnd() * 0.6})`; g.fillRect(rnd() * 64, rnd() * 256, 1 + rnd() * 2, 10 + rnd() * 30); } return tex(c, 1); },
  gridTile() { // white square outline with a circle and X
    const [c, g] = canvas(128); g.clearRect(0, 0, 128, 128);
    g.strokeStyle = 'rgba(255,255,255,1)'; g.lineWidth = 6; g.strokeRect(6, 6, 116, 116);
    g.lineWidth = 4; g.beginPath(); g.arc(64, 64, 26, 0, Math.PI * 2); g.stroke();
    g.beginPath(); g.moveTo(48, 48); g.lineTo(80, 80); g.moveTo(80, 48); g.lineTo(48, 80); g.stroke();
    const t = tex(c, 1); t.wrapS = t.wrapT = THREE.ClampToEdgeWrapping; return t;
  },
  radial() { const [c, g] = canvas(64); const gr = g.createRadialGradient(32, 32, 0, 32, 32, 32); gr.addColorStop(0, 'rgba(255,255,255,1)'); gr.addColorStop(0.4, 'rgba(255,255,255,0.6)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = gr; g.fillRect(0, 0, 64, 64); const t = new THREE.CanvasTexture(c); return t; },
  smoke() { const [c, g] = canvas(64); for (let i = 0; i < 8; i++) { const x = 20 + rnd() * 24, y = 20 + rnd() * 24, r = 10 + rnd() * 12; const gr = g.createRadialGradient(x, y, 0, x, y, r); gr.addColorStop(0, 'rgba(255,255,255,0.5)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = gr; g.fillRect(0, 0, 64, 64); } return new THREE.CanvasTexture(c); },
  blob() { const [c, g] = canvas(64); const gr = g.createRadialGradient(32, 32, 0, 32, 32, 32); gr.addColorStop(0, 'rgba(0,0,0,0.55)'); gr.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = gr; g.fillRect(0, 0, 64, 64); return new THREE.CanvasTexture(c); },
  ring() { const [c, g] = canvas(128); g.strokeStyle = 'white'; g.lineWidth = 8; g.beginPath(); g.arc(64, 64, 56, 0, 7); g.stroke(); g.lineWidth = 3; g.setLineDash([10, 8]); g.beginPath(); g.arc(64, 64, 44, 0, 7); g.stroke(); return new THREE.CanvasTexture(c); },
  flag() { const [c, g] = canvas(128, 80); g.fillStyle = '#1f3a6b'; g.fillRect(0, 0, 128, 80); g.fillStyle = '#e9e2cf'; g.beginPath(); g.arc(64, 40, 18, 0, 7); g.fill(); g.fillStyle = '#1f3a6b'; g.beginPath(); g.arc(70, 40, 15, 0, 7); g.fill(); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t; },
  raiderFlag() { const [c, g] = canvas(128, 80); g.fillStyle = '#2b2b2b'; g.fillRect(0, 0, 128, 80); g.strokeStyle = '#c23a22'; g.lineWidth = 10; g.beginPath(); g.moveTo(20, 10); g.lineTo(108, 70); g.moveTo(108, 10); g.lineTo(20, 70); g.stroke(); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t; },
};

export function getTex(name) {
  if (!cache.has(name)) cache.set(name, makers[name]());
  return cache.get(name);
}

const matCache = new Map();
// Shared material factory. opts: { map, color, emissive, rough, metal, side, transparent, opacity }
export function mat(key, opts = {}) {
  if (matCache.has(key)) return matCache.get(key);
  const m = new THREE.MeshStandardMaterial({
    color: opts.color ?? 0xffffff,
    map: opts.map ? getTex(opts.map) : null,
    roughness: opts.rough ?? 0.85,
    metalness: opts.metal ?? 0,
    emissive: opts.emissive ?? 0x000000,
    emissiveIntensity: opts.ei ?? 1,
    side: opts.side ?? THREE.FrontSide,
    transparent: !!opts.transparent,
    opacity: opts.opacity ?? 1,
    flatShading: !!opts.flat,
  });
  matCache.set(key, m);
  return m;
}

// Commonly used palette
export const M = {
  get thatch() { return mat('thatch', { map: 'thatch' }); },
  get daga() { return mat('daga', { map: 'daga' }); },
  get dagaPlain() { return mat('dagaPlain', { map: 'dagaPlain' }); },
  get stone() { return mat('sandstone', { map: 'sandstone' }); },
  get chevron() { return mat('chevron', { map: 'chevron' }); },
  get wood() { return mat('wood', { map: 'wood' }); },
  get darkWood() { return mat('darkWood', { map: 'wood', color: 0x6a4a35 }); },
  get bark() { return mat('bark', { map: 'bark' }); },
  get rock() { return mat('rock', { map: 'rock', flat: true }); },
  get cloth() { return mat('cloth', { map: 'cloth', side: THREE.DoubleSide }); },
  get kente() { return mat('kente', { map: 'kente', side: THREE.DoubleSide }); },
  get gold() { return mat('gold', { color: 0xf2b632, metal: 0.8, rough: 0.3, emissive: 0x3a2200, ei: 0.4 }); },
  get bronze() { return mat('bronze', { color: 0xb07a3a, metal: 0.7, rough: 0.4 }); },
  get iron() { return mat('iron', { color: 0x8a8f96, metal: 0.8, rough: 0.35 }); },
  get dirt() { return mat('dirtMat', { map: 'dirt' }); },
  get ivory() { return mat('ivory', { color: 0xf3ead6, rough: 0.5 }); },
  get leaf() { return mat('leaf', { color: 0x4f8a2b, flat: true }); },
  get leafDark() { return mat('leafDark', { color: 0x3b6e22, flat: true }); },
  get pot() { return mat('pot', { color: 0xa4512b, rough: 0.9 }); },
  get black() { return mat('black', { color: 0x1d1612 }); },
  get white() { return mat('whiteMat', { color: 0xf1ece0 }); },
  get red() { return mat('red', { color: 0xa3241c }); },
  get water() { return mat('waterMat', { map: 'water', color: 0xffffff, rough: 0.1, metal: 0.1, transparent: true, opacity: 0.88 }); },
  get fire() { return mat('fire', { color: 0xffa030, emissive: 0xff7a10, ei: 2 }); },
  get glow() { return mat('glow', { color: 0xffe08a, emissive: 0xffc040, ei: 1.6 }); },
  get bloomPetal() { return mat('bloomPetal', { color: 0xd04de0, emissive: 0x7a1a90, ei: 0.8 }); },
  get bloomLeaf() { return mat('bloomLeaf', { color: 0x1fd07a, emissive: 0x0a5a30, ei: 0.5, metal: 0.3, rough: 0.35, flat: true }); },
  get canvasTent() { return mat('canvasTent', { map: 'canvasTent', side: THREE.DoubleSide }); },
  get hideTent() { return mat('hideTent', { map: 'hideTent', side: THREE.DoubleSide }); },
  get crop() { return mat('crop', { color: 0x7fb03a, flat: true }); },
  get grainHead() { return mat('grainHead', { color: 0xd8a640, flat: true }); },
  get grey() { return mat('grey', { color: 0x9a9a9a, flat: true }); },
  get rubble() { return mat('rubble', { color: 0x5a4a3a, flat: true }); },
  get scorch() { return mat('scorch', { color: 0x2a221c }); },
};
