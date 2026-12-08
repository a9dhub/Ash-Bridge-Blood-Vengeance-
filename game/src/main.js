// Boot, input (mouse / touch / keyboard) and the main loop.
import { World } from './world.js';
import { UI } from './ui.js';
import { Game } from './game.js';
import { Audio } from './audio.js';
import { BUILDINGS, UNIT_ORDER, ABILITIES } from './config.js';
import { newGameState, loadSettings, save } from './state.js';

const settings = loadSettings();
const canvas = document.getElementById('c');
let world;
try { world = new World(canvas); } catch (e) {
  document.getElementById('loading').innerHTML = '<div style="max-width:420px;text-align:center;line-height:1.5"><b>Colonel Wars needs 3D graphics (WebGL).</b><br>Your browser or device has it turned off. Try Chrome, Edge, Firefox or Safari with hardware acceleration on.</div>';
  throw e;
}
const audio = new Audio(settings);
const ui = new UI(settings, audio);
const game = new Game(world, ui, audio);
window.ROW = { game, world, ui }; // debugging / automated tests

function applyQuality(q) {
  const low = q === 'low';
  world.renderer.shadowMap.enabled = !low;
  world.renderer.setPixelRatio(low ? 1 : Math.min(devicePixelRatio, 2));
  world.vegetationGroup.children.forEach(m => { if (m.isInstancedMesh || m.isGroup) m.visible = true; });
  world.resize();
}
ui.onQuality = q => { applyQuality(q); world.scene.traverse(o => { if (o.material) o.material.needsUpdate = true; }); };
applyQuality(settings.quality);

// Title-screen backdrop: a sample settlement (never saved).
game.state = newGameState({ clanName: 'Backdrop', slot: -1 });
game.village.rebuildAll();
world.cam.gdist = world.cam.dist = 34; world.cam.gtz = world.cam.tz = 2;
ui.showMenu();
document.getElementById('loading')?.remove();

// ---------------------------------------------------------------- input
const ptrs = new Map();
let down = null, pinch = 0;
const TAP = 7;
canvas.addEventListener('pointerdown', e => {
  audio.init();
  canvas.setPointerCapture(e.pointerId);
  ptrs.set(e.pointerId, { x: e.clientX, y: e.clientY });
  if (ptrs.size === 2) { const [a, b] = [...ptrs.values()]; pinch = Math.hypot(a.x - b.x, a.y - b.y); down = null; return; }
  down = { x: e.clientX, y: e.clientY, lx: e.clientX, ly: e.clientY, dragging: false, ghost: false, editPick: null };
  if (game.mode === 'build' && game.village.placement) {
    const p = world.groundPoint(e.clientX, e.clientY), pl = game.village.placement, sz = BUILDINGS[pl.type].size;
    if (p && p.x >= pl.x - 0.5 && p.x <= pl.x + sz + 0.5 && p.z >= pl.z - 0.5 && p.z <= pl.z + sz + 0.5) down.ghost = true;
  }
  if (game.mode === 'edit') { const hit = pickBuilding(e.clientX, e.clientY); if (hit) down.editPick = hit; }
  if ((game.mode === 'raid' || game.mode === 'raidScout') && !ui.armedAbility) {
    down.hold = setTimeout(() => { down && !down.dragging && (down.holdInt = setInterval(() => { if (down && !down.dragging) deployAt(down.lx, down.ly, true); }, 140)); }, 380);
  }
});
canvas.addEventListener('pointermove', e => {
  if (ptrs.has(e.pointerId)) ptrs.set(e.pointerId, { x: e.clientX, y: e.clientY });
  if (ptrs.size === 2) { const [a, b] = [...ptrs.values()]; const d = Math.hypot(a.x - b.x, a.y - b.y); if (pinch) world.zoom(pinch / d); pinch = d; return; }
  if (!down) return;
  const dx = e.clientX - down.lx, dy = e.clientY - down.ly;
  if (!down.dragging && Math.hypot(e.clientX - down.x, e.clientY - down.y) > TAP) {
    down.dragging = true;
    if (down.editPick && game.mode === 'edit') { game.beginMove(down.editPick); down.ghost = true; down.editDrag = true; }
  }
  if (down.dragging) {
    if (down.ghost && game.village.placement) {
      const p = world.groundPoint(e.clientX, e.clientY);
      if (p) { const sz = BUILDINGS[game.village.placement.type].size; const x = Math.round(p.x - sz / 2), z = Math.round(p.z - sz / 2); const pl = game.village.placement; if (x !== pl.x || z !== pl.z) game.updatePlacement(x, z); }
    } else world.pan(dx, dy);
  }
  down.lx = e.clientX; down.ly = e.clientY;
});
const endPointer = e => {
  ptrs.delete(e.pointerId);
  if (ptrs.size < 2) pinch = 0;
  if (!down) return;
  clearTimeout(down.hold); clearInterval(down.holdInt);
  const wasHold = !!down.holdInt;
  if (!down.dragging && !wasHold && e.type === 'pointerup') tap(e.clientX, e.clientY);
  if (down.editDrag && game.village.placement) {
    if (game.village.placement.valid) game.confirmPlacement();
    else { ui.toast('That spot is blocked — building returned', 'warn'); game.endMove(); game.cancelPlacement(true); }
  }
  down = null;
};
canvas.addEventListener('pointerup', endPointer);
canvas.addEventListener('pointercancel', endPointer);
canvas.addEventListener('wheel', e => { e.preventDefault(); world.zoom(e.deltaY > 0 ? 1.1 : 0.9); }, { passive: false });
canvas.addEventListener('contextmenu', e => e.preventDefault());

function pickBuilding(x, y) {
  const hits = world.pickObjects(x, y, [...game.village.bMeshes.values()]);
  for (const h of hits) { let o = h.object; while (o && !o.userData.bid) o = o.parent; if (o?.userData.bid) return o.userData.bid; }
  return null;
}
function pickWall(x, y) {
  const hits = world.pickObjects(x, y, [...game.village.wMeshes.values()]);
  for (const h of hits) { let o = h.object; while (o && !o.userData.wallKey) o = o.parent; if (o?.userData.wallKey) return game.state.walls.find(w => `${w.x},${w.z}` === o.userData.wallKey); }
  return null;
}
function deployAt(x, y, quiet) {
  const p = world.groundPoint(x, y);
  if (!ui.deploySel || !(game.raid?.avail[ui.deploySel] > 0)) { const next = UNIT_ORDER.find(u => game.raid?.avail[u] > 0); if (!next) return; ui.deploySel = next; }
  if (!game.canDeployAt(p)) { if (!quiet) { ui.flashForbidden(); audio.sfx('error'); } return; }
  game.deploy(ui.deploySel, p);
}
function tap(x, y) {
  const m = game.mode;
  if (m === 'menu') return;
  if (m === 'build') {
    const p = world.groundPoint(x, y); if (!p) return;
    const sz = BUILDINGS[game.village.placement.type].size;
    game.updatePlacement(Math.round(p.x - sz / 2), Math.round(p.z - sz / 2));
    return;
  }
  if (m === 'raid' || m === 'raidScout' || m === 'defence') {
    if (ui.armedAbility) {
      const p = world.groundPoint(x, y);
      if (p && game.useAbility(ui.armedAbility, p)) ui.armedAbility = null;
      ui.refreshBattleHUD();
      return;
    }
    if (m === 'defence' || m === 'raid') {
      const nothingToDeploy = m === 'raid' && !Object.values(game.raid.avail).some(v => v > 0);
      const commanding = m === 'defence' || game.moveArmed || game.selectedUnits?.size || nothingToDeploy;
      if (commanding) {
        const u = game.pickUnitAt(x, y);
        if (u) { game.selectUnit(u); return; }
        if (game.moveArmed || game.selectedUnits?.size) { const p = world.groundPoint(x, y); if (p) { game.orderMove(p); game.moveArmed = false; ui.refreshBattleHUD(); } }
        return;
      }
    }
    if (m !== 'defence') deployAt(x, y);
    return;
  }
  // village / edit: select things
  const bid = pickBuilding(x, y);
  if (bid) {
    audio.sfx('click');
    const b = game.state.buildings.find(v => v.id === bid);
    game.village.select(bid); ui.showSelection(b);
    if (BUILDINGS[b.type].prod && game.stored(b) >= 1 && m !== 'edit') game.collect(bid);
    return;
  }
  const w = pickWall(x, y);
  if (w) { audio.sfx('click'); game.village.selectWall(w); ui.showWallSelection(w); return; }
  game.village.select(null); ui.showSelection(null);
}
window.addEventListener('keydown', e => {
  if (e.target.tagName === 'INPUT' || e.target.tagName === 'SELECT') return;
  if (e.key === 'q' || e.key === 'Q') world.rotate(-Math.PI / 4);
  if (e.key === 'e' || e.key === 'E') world.rotate(Math.PI / 4);
  if (e.key === ' ') { e.preventDefault(); world.resetCam(); }
  if ((e.key === 'r' || e.key === 'R') && game.village.placement) game.rotatePlacement();
  if (e.key === 'Escape') { if (game.village.placement) { game.endMove(); game.cancelPlacement(); } else if (ui.panel) ui.closePanels(); else { game.village.select(null); ui.showSelection(null); } }
  if (e.key === 'Enter' && game.village.placement) game.confirmPlacement();
  if (/^[1-8]$/.test(e.key) && game.raid) { const u = UNIT_ORDER.filter(t => game.raid.avail[t] > 0)[+e.key - 1]; if (u) { ui.deploySel = u; ui.refreshBattleHUD(); } }
});
void ABILITIES;

// ---------------------------------------------------------------- loop
let last = performance.now(), hudT = 0, slowT = 0;
function frame(ts) {
  const dt = Math.min(0.05, (ts - last) / 1000) * (window.ROW.timeScale || 1); last = ts;
  if (game.mode === 'menu') { world.cam.gyaw += dt * 0.04; game.village.updateLife(dt); }
  game.update(dt);
  world.update(dt);
  audio.update();
  hudT += dt; slowT += dt;
  if (hudT > 0.25) { hudT = 0; ui.refreshHUD(); }
  if (slowT > 0.5) {
    slowT = 0; ui.wardrobeTick?.();
    if (game.village.selected && ui.hud && !game.village.placement) { const b = game.state.buildings.find(x => x.id === game.village.selected); if (b?.upgradeEnd || b?.level === 0) ui.showSelection(b); }
  }
  ui.tickBattleHUD();
  world.render();
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
window.addEventListener('beforeunload', () => { if (game.state && game.state.slot >= 0 && game.mode !== 'menu' && !game.battle) save(game.state); });
