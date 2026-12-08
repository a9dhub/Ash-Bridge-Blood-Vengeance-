// Game state creation, save slots and persistence (localStorage).
import { BUILDINGS, TERRITORY, WALL, SAVE_VERSION, INVASION, UNIT_ORDER, CAPPED, hallLevel } from './config.js';

const KEY = n => `colonelwars.slot.${n}`;
const LAST = 'colonelwars.lastSlot';
export const SLOTS = 3;

let uid = 1;
export const newId = () => `b${Date.now().toString(36)}${(uid++).toString(36)}`;

export function territoryBounds(tier) {
  const T = TERRITORY[tier];
  const h = T / 2;
  return { min: -h, max: h - 1, ringMin: -h - 1, ringMax: h, size: T };
}

export function makeWalls(tier, level = 1, prev = null) {
  const { ringMin, ringMax } = territoryBounds(tier);
  const walls = [];
  const prevMap = new Map((prev || []).map(w => [`${w.x},${w.z}`, w]));
  for (let x = ringMin; x <= ringMax; x++) {
    for (let z = ringMin; z <= ringMax; z++) {
      if (x !== ringMin && x !== ringMax && z !== ringMin && z !== ringMax) continue;
      const gate = z === ringMax && (x === -1 || x === 0);
      const p = prevMap.get(`${x},${z}`);
      const lv = p ? p.level : level;
      const maxHp = WALL.hp[lv - 1] * (gate ? WALL.gateMult : 1);
      walls.push({ x, z, level: lv, hp: maxHp, gate });
    }
  }
  return walls;
}

export function wallMaxHp(w) { return WALL.hp[w.level - 1] * (w.gate ? WALL.gateMult : 1); }
export function buildingMaxHp(b) { return BUILDINGS[b.type].hp[Math.max(0, b.level - 1)]; }

function B(type, x, z, level = 1) {
  const b = { id: newId(), type, x, z, rot: 0, level, upgradeEnd: null, lastCollect: Date.now() - 20000 };
  b.hp = buildingMaxHp(b);
  return b;
}

export function newGameState({ clanName, nation, emblem, slot }) {
  const now = Date.now();
  const s = {
    version: SAVE_VERSION, slot, created: now, saved: now,
    clan: { name: clanName || 'Zawadi Empire', nation: nation || 'zimbabwe', emblem: emblem || 'sun' },
    xp: 0, level: 1,
    resources: { gold: 900, timber: 900, stone: 250, grain: 600, bloom: 40, ancestral: 4, gems: 60 },
    territoryTier: 0,
    buildings: [
      B('chief_hall', -2, -2),
      B('gold_mine', -9, -9),
      B('timber_yard', 6, -9),
      B('farm', 5, 3),
      B('barracks', -9, 3),
      B('house', -5, -7), B('house', 2, -7), B('house', -5, 4),
      B('storehouse', 5, -3), B('farm', -9, -3), B('quarry', -1, -9),
      B('watchtower', -6, 8), B('watchtower', 4, 8),
    ],
    walls: makeWalls(0, 1),
    army: { spearman: 4, archer: 2 },
    unitLevels: Object.fromEntries(UNIT_ORDER.map(u => [u, 1])),
    unitUpgrade: null,            // { unit, end }
    training: [],                 // [{ unit, end, start }]
    invasion: { next: now + INVASION.first * 1000, wave: 0 },
    campaign: { unlocked: 1, stars: {} },
    stats: { goldCollected: 0, trained: {}, raidsWon: 0, defencesWon: 0, wallsUpgraded: 0, enemiesDefeated: 0 },
    missions: { claimed: {} },
    codexSeen: {},
    settings: null,
  };
  return s;
}

export function storageCap(s) {
  let cap = 2500 + 1500 * (hallLevel(s) - 1);
  for (const b of s.buildings) if (b.type === 'storehouse' && b.level > 0 && b.hp > 0) cap += BUILDINGS.storehouse.capacity[b.level - 1];
  return cap;
}
export function capFor(s, res) {
  const c = storageCap(s);
  if (res === 'bloom') return Math.round(c * 0.25);
  if (res === 'ancestral') return Math.round(c * 0.04);
  return CAPPED.includes(res) ? c : Infinity;
}

export function armyCapacity(s) {
  let cap = 0;
  for (const b of s.buildings) {
    if (b.type === 'barracks' && b.level > 0) cap += BUILDINGS.barracks.army[b.level - 1];
    if (b.type === 'house' && b.level > 0) cap += 2;
  }
  return cap;
}

export function save(s) {
  if (!s) return false;
  try {
    s.saved = Date.now();
    const key = KEY(s.slot);
    const prev = localStorage.getItem(key);
    if (prev) {
      try {
        const p = JSON.parse(prev);
        // keep a rolling backup only if it belongs to the same game (guards against accidental overwrite)
        if (p.created === s.created) localStorage.setItem(key + '.bak', prev);
      } catch { /* ignore corrupt */ }
    }
    localStorage.setItem(key, JSON.stringify(s));
    localStorage.setItem(LAST, String(s.slot));
    return true;
  } catch (e) {
    console.warn('save failed', e);
    return false;
  }
}

export function load(slot) {
  for (const k of [KEY(slot), KEY(slot) + '.bak']) {
    try {
      const raw = localStorage.getItem(k);
      if (!raw) continue;
      const s = JSON.parse(raw);
      return migrate(s, slot);
    } catch (e) { console.warn('load failed for', k, e); }
  }
  return null;
}

export function slotInfo(slot) {
  try {
    const raw = localStorage.getItem(KEY(slot));
    if (!raw) return null;
    const s = JSON.parse(raw);
    return { slot, name: s.clan?.name, nation: s.clan?.nation, level: s.level, hall: hallLevel(s), saved: s.saved, created: s.created };
  } catch { return null; }
}

export function lastSlot() {
  let v = NaN;
  try { v = parseInt(localStorage.getItem(LAST), 10); } catch { /* storage unavailable */ }
  if (Number.isInteger(v) && slotInfo(v)) return v;
  for (let i = 0; i < SLOTS; i++) if (slotInfo(i)) return i;
  return null;
}

export function deleteSlot(slot) {
  try {
    localStorage.removeItem(KEY(slot));
    localStorage.removeItem(KEY(slot) + '.bak');
  } catch { /* storage unavailable */ }
}

function migrate(s, slot) {
  s.slot = slot;
  s.stats ||= {}; s.stats.trained ||= {};
  for (const k of ['goldCollected', 'raidsWon', 'defencesWon', 'wallsUpgraded', 'enemiesDefeated']) s.stats[k] ||= 0;
  s.missions ||= { claimed: {} };
  s.unitLevels ||= {}; for (const u of UNIT_ORDER) s.unitLevels[u] ||= 1;
  s.training ||= []; s.army ||= {};
  s.campaign ||= { unlocked: 1, stars: {} };
  s.invasion ||= { next: Date.now() + INVASION.first * 1000, wave: 0 };
  s.codexSeen ||= {};
  for (const b of s.buildings) { if (b.hp == null) b.hp = buildingMaxHp(b); b.rot ||= 0; }
  for (const w of s.walls) if (w.hp == null) w.hp = wallMaxHp(w);
  s.version = SAVE_VERSION;
  return s;
}

const SETTINGS_KEY = 'colonelwars.settings';
export function loadSettings() {
  const d = { music: 0.5, sfx: 0.7, quality: 'high', showGridLabels: true };
  try { return { ...d, ...JSON.parse(localStorage.getItem(SETTINGS_KEY) || '{}') }; } catch { return d; }
}
export function saveSettings(st) { try { localStorage.setItem(SETTINGS_KEY, JSON.stringify(st)); } catch { /* storage unavailable */ } }
