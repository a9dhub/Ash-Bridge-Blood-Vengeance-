// Grid navigation: A* over the battle grid with per-team passability and breakable-wall costs.
import { MAP } from './config.js';

const N = MAP.cells, H = MAP.half;
export const toIdx = (x, z) => (x + H) * N + (z + H);
export const inGrid = (x, z) => x >= -H && x < H && z >= -H && z < H;
export const cellOf = v => Math.floor(v);

class Heap {
  constructor() { this.a = []; }
  push(n) { const a = this.a; a.push(n); let i = a.length - 1; while (i > 0) { const p = (i - 1) >> 1; if (a[p].f <= a[i].f) break; [a[p], a[i]] = [a[i], a[p]]; i = p; } }
  pop() { const a = this.a; const top = a[0]; const last = a.pop(); if (a.length) { a[0] = last; let i = 0; for (;;) { const l = i * 2 + 1, r = l + 1; let m = i; if (l < a.length && a[l].f < a[m].f) m = l; if (r < a.length && a[r].f < a[m].f) m = r; if (m === i) break; [a[m], a[i]] = [a[i], a[m]]; i = m; } } return top; }
  get size() { return this.a.length; }
}

export class NavGrid {
  constructor() { this.occ = new Array(N * N).fill(null); }
  clear() { this.occ.fill(null); }
  set(x, z, s) { if (inGrid(x, z)) this.occ[toIdx(x, z)] = s; }
  get(x, z) { return inGrid(x, z) ? this.occ[toIdx(x, z)] : null; }
  // cost of entering a cell for a team. Infinity = blocked.
  cost(x, z, team, breakWalls) {
    if (!inGrid(x, z)) return Infinity;
    const s = this.occ[toIdx(x, z)];
    if (!s || s.dead) return 1;
    if (s.kind === 'wall') {
      if (s.team === team) return s.gate ? 1 : Infinity;
      return breakWalls ? 6 + s.hp / 60 : Infinity;
    }
    return Infinity; // buildings are solid
  }
  // A*: from (sx,sz) to any cell satisfying goal(x,z); h-target (tx,tz).
  path(sx, sz, goal, tx, tz, team, breakWalls, maxNodes = 5000) {
    const start = toIdx(sx, sz);
    const g = new Map([[start, 0]]), came = new Map();
    const open = new Heap();
    const hfn = (x, z) => { const dx = Math.abs(x - tx), dz = Math.abs(z - tz); return Math.max(dx, dz) + 0.41 * Math.min(dx, dz); };
    open.push({ i: start, x: sx, z: sz, f: hfn(sx, sz) });
    const closed = new Set();
    let best = null, bestH = Infinity, n = 0;
    while (open.size) {
      const cur = open.pop();
      if (closed.has(cur.i)) continue;
      closed.add(cur.i);
      if (goal(cur.x, cur.z)) { best = cur; break; }
      const h = hfn(cur.x, cur.z); if (h < bestH) { bestH = h; best = cur; best.partial = true; }
      if (++n > maxNodes) break;
      for (let dx = -1; dx <= 1; dx++) for (let dz = -1; dz <= 1; dz++) {
        if (!dx && !dz) continue;
        const nx = cur.x + dx, nz = cur.z + dz;
        let c = this.cost(nx, nz, team, breakWalls);
        if (c === Infinity) continue;
        if (dx && dz) { // no corner cutting
          if (this.cost(cur.x + dx, cur.z, team, false) === Infinity || this.cost(cur.x, cur.z + dz, team, false) === Infinity) continue;
          c *= 1.414;
        }
        const ni = toIdx(nx, nz);
        if (closed.has(ni)) continue;
        const ng = g.get(cur.i) + c;
        if (ng < (g.get(ni) ?? Infinity)) { g.set(ni, ng); came.set(ni, cur.i); open.push({ i: ni, x: nx, z: nz, f: ng + hfn(nx, nz) }); }
      }
    }
    if (!best) return null;
    const out = [];
    let i = best.i;
    while (i !== undefined && i !== start) { out.push({ x: Math.floor(i / N) - H, z: (i % N) - H }); i = came.get(i); }
    out.reverse();
    out.partial = !!best.partial && !goal(best.x, best.z);
    return out;
  }
}
