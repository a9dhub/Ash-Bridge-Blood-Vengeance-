// HTML interface: title screens, village HUD, shop, building panels, War Wardrobe, raids, battle HUD, results.
import * as THREE from 'three';
import { GAME_TITLE, TAGLINE, RESOURCES, BUILDINGS, BUILD_ORDER, UNITS, UNIT_ORDER, UNIT_UPGRADE, UNIT_UPGRADE_TIME, WALL, ABILITIES, ABILITY_DISCLAIMER, NATIONS, EMBLEMS, CAMPAIGN, TERRITORY, TERRITORY_COST, TERRITORY_HALL, MAX_LEVEL, hallLevel } from './config.js';
import { SLOTS, slotInfo, lastSlot, load, newGameState, deleteSlot, save, capFor, armyCapacity, wallMaxHp, buildingMaxHp, saveSettings } from './state.js';
import { ICONS, EMBLEM_SVG } from './icons.js';
import { CODEX } from './codex.js';
import { flagSVG } from './flags.js';
import { fmtTime } from './village.js';
import { createUnitModel, ARMIES } from './models/units.js';
import { ENEMY_BUILDINGS } from './raid.js';

const $ = (sel, root = document) => root.querySelector(sel);
const h = (html) => { const t = document.createElement('template'); t.innerHTML = html.trim(); return t.content.firstElementChild; };
const fmt = n => n >= 1e6 ? (n / 1e6).toFixed(2) + 'M' : n >= 1e4 ? Math.floor(n / 1000) + 'k' : Math.floor(n).toLocaleString();
const ROMAN = ['I', 'II', 'III', 'IV'];

export class UI {
  constructor(settings, audio) {
    this.settings = settings; this.audio = audio;
    this.root = $('#ui');
    this.panel = null; this.panelRefresh = null;
    this.toastBox = $('#toasts');
    this.labelRoot = $('#labels');
  }
  icon(k) { return `<span class="ico">${ICONS[k] || ''}</span>`; }
  resName(k) { return RESOURCES[k]?.name || k; }
  costHTML(cost, check = true) {
    if (!cost || !Object.keys(cost).length) return '<span class="cost free">Free</span>';
    return Object.entries(cost).map(([k, v]) => `<span class="cost ${check && (this.game.state.resources[k] || 0) < v ? 'short' : ''}">${this.icon(k)}${fmt(v)}</span>`).join('');
  }
  click() { this.audio.init(); this.audio.sfx('click'); }

  // ================================================================ title / menus
  showMenu() {
    this.hideHUD(); this.closePanels();
    const has = lastSlot() != null;
    const el = h(`<div class="screen title">
      <div class="title-art">
        <div class="logo"><div class="logo-crest">${EMBLEM_SVG.spears}</div><h1>${GAME_TITLE.replace(' of ', ' <small>of</small> ')}</h1><div class="tagline">${TAGLINE}</div></div>
        <div class="menu-buttons">
          <button class="btn gold big" data-a="new">Start New Game</button>
          <button class="btn big" data-a="continue" ${has ? '' : 'disabled'}>Continue</button>
          <button class="btn" data-a="load">Load Game</button>
          <button class="btn" data-a="settings">Settings</button>
          <button class="btn" data-a="codex">Historical Codex</button>
          <button class="btn" data-a="credits">Credits</button>
        </div>
        <div class="version">Alpha 0.1 · Zimbabwe &amp; Southern Africa</div>
      </div></div>`);
    el.addEventListener('click', e => {
      const a = e.target.closest('[data-a]')?.dataset.a; if (!a) return; this.click();
      if (a === 'new') this.newGameFlow();
      if (a === 'continue') { const s = load(lastSlot()); if (s) { el.remove(); this.game.load(s); } }
      if (a === 'load') this.loadPanel();
      if (a === 'settings') this.settingsPanel();
      if (a === 'codex') this.codexPanel();
      if (a === 'credits') this.creditsPanel();
    });
    this.setScreen(el);
  }
  setScreen(el) { $('#screens').innerHTML = ''; if (el) $('#screens').appendChild(el); }
  newGameFlow() {
    // choose a slot (first empty, else ask to overwrite)
    let slot = null;
    for (let i = 0; i < SLOTS; i++) if (!slotInfo(i)) { slot = i; break; }
    if (slot == null) return this.loadPanel(true);
    this.nationPanel(slot);
  }
  nationPanel(slot) {
    let nation = 'zimbabwe', emblem = 'sun';
    const p = this.openPanel('Choose Your Nation', `
      <div class="nation-grid">${NATIONS.map(n => `<button class="nation ${n.open ? '' : 'locked'} ${n.id === nation ? 'sel' : ''}" data-n="${n.id}" ${n.open ? '' : 'disabled'}>${flagSVG(n.id)}<b>${n.name}</b><span>${n.open ? n.kingdom : 'Coming soon'}</span></button>`).join('')}</div>
      <p class="muted center">Every nation plays the same game for now: choose the one you want to represent. Its flag flies over your Chief's Hall.</p>
      <div class="form-row"><label>Clan name</label><input id="clanName" maxlength="22" value="Zawadi Empire"></div>
      <div class="form-row"><label>Emblem</label><div class="emblems">${EMBLEMS.map(e => `<button class="emblem ${e === emblem ? 'sel' : ''}" data-e="${e}">${EMBLEM_SVG[e]}</button>`).join('')}</div></div>
      <p class="blurb" id="nBlurb"><b>${NATIONS[0].kingdom}.</b> ${NATIONS[0].blurb}</p>
      <div class="actions"><button class="btn gold big" data-a="begin">Found Your Settlement</button></div>`, { wide: true });
    p.addEventListener('click', e => {
      const n = e.target.closest('[data-n]'); if (n && !n.disabled) {
        const prev = NATIONS.find(x => x.id === nation), nn = NATIONS.find(x => x.id === n.dataset.n);
        nation = nn.id; p.querySelectorAll('.nation').forEach(x => x.classList.toggle('sel', x === n)); this.click();
        $('#nBlurb', p).innerHTML = `<b>${nn.kingdom}.</b> ${nn.blurb}`;
        const inp = $('#clanName', p); if (!inp.value.trim() || inp.value === prev.clan) inp.value = nn.clan;
      }
      const em = e.target.closest('[data-e]'); if (em) { emblem = em.dataset.e; p.querySelectorAll('.emblem').forEach(x => x.classList.toggle('sel', x === em)); this.click(); }
      if (e.target.closest('[data-a="begin"]')) {
        this.click();
        const s = newGameState({ clanName: $('#clanName', p).value.trim() || NATIONS.find(x => x.id === nation).clan, nation, emblem, slot });
        this.closePanels(); this.setScreen(null);
        this.game.load(s);
        this.toast('Welcome, Chief! Collect resources, train warriors and prepare your defences.', 'good');
        setTimeout(() => this.missionsPanel(), 600);
      }
    });
  }
  loadPanel(forNew = false) {
    const rows = () => Array.from({ length: SLOTS }, (_, i) => {
      const s = slotInfo(i);
      return `<div class="slot"><div><b>Slot ${i + 1}</b> ${s ? `— ${flagSVG(s.nation || 'zimbabwe', 'flag tiny')}${escapeHTML(s.name)} · Chief's Hall ${s.hall} · Leader lvl ${s.level}<br><span class="muted">${new Date(s.saved).toLocaleString()}</span>` : '<span class="muted">Empty</span>'}</div>
        <div>${s && !forNew ? `<button class="btn small gold" data-load="${i}">Load</button>` : ''}${forNew ? `<button class="btn small gold" data-new="${i}">${s ? 'Overwrite' : 'Use'}</button>` : ''}${s ? `<button class="btn small red" data-del="${i}">Delete</button>` : ''}</div></div>`;
    }).join('');
    const p = this.openPanel(forNew ? 'Choose a Save Slot' : 'Load Game', `<div class="slots">${rows()}</div>`);
    p.addEventListener('click', e => {
      const l = e.target.closest('[data-load]'); if (l) { this.click(); const s = load(+l.dataset.load); if (s) { this.closePanels(); this.setScreen(null); this.game.load(s); } }
      const n = e.target.closest('[data-new]'); if (n) { const i = +n.dataset.new; if (slotInfo(i) && !this.confirmTap(n, 'Tap again to overwrite')) return; this.closePanels(); this.nationPanel(i); }
      const d = e.target.closest('[data-del]'); if (d) { if (this.confirmTap(d, 'Tap again to delete')) { deleteSlot(+d.dataset.del); this.loadPanel(forNew); this.showMenu(); this.loadPanel(forNew); } }
    });
  }
  settingsPanel() {
    const st = this.settings;
    const p = this.openPanel('Settings', `
      <div class="form-row"><label>Music</label><input type="range" min="0" max="1" step="0.05" value="${st.music}" data-s="music"></div>
      <div class="form-row"><label>Sound effects</label><input type="range" min="0" max="1" step="0.05" value="${st.sfx}" data-s="sfx"></div>
      <div class="form-row"><label>Graphics</label><select data-s="quality"><option value="high" ${st.quality === 'high' ? 'selected' : ''}>High (shadows)</option><option value="low" ${st.quality === 'low' ? 'selected' : ''}>Performance</option></select></div>
      <h3>Controls</h3>
      <ul class="controls"><li><b>Drag</b> to move the camera · <b>scroll / pinch</b> to zoom</li><li><b>Q / E</b> or the arrow buttons rotate the camera · <b>Space</b> recentres</li><li><b>Tap</b> a building to select it · in <b>Edit Mode</b> drag buildings to move them</li><li><b>R</b> rotates a building being placed · <b>Esc</b> cancels</li></ul>
      ${this.game?.state ? '<div class="actions"><button class="btn" data-a="save">Save now</button><button class="btn red" data-a="menu">Save &amp; return to title</button></div>' : ''}`);
    p.addEventListener('input', e => { const k = e.target.dataset.s; if (!k) return; st[k] = e.target.type === 'range' ? +e.target.value : e.target.value; saveSettings(st); this.audio.applyVolumes(); this.onQuality?.(st.quality); });
    p.addEventListener('click', e => {
      const a = e.target.closest('[data-a]')?.dataset.a;
      if (a === 'save') { save(this.game.state); this.toast('Game saved', 'good'); }
      if (a === 'menu') { if (this.game.battle) return this.toast('Finish the battle first', 'warn'); this.game.toMenu(); this.showMenu(); }
    });
  }
  codexPanel() {
    const order = ['Nations of the Game', ...new Set(CODEX.map(c => c.cat))];
    const cats = [...new Set(order)];
    const nQ = CODEX.reduce((n, c) => n + (c.quiz?.length || 0), 0);
    const p = this.openPanel('Historical Codex', `
      <p class="muted">Entries marked <span class="tag history">History</span> summarise documented history. Entries marked <span class="tag fiction">Game fiction</span> describe the invented world of ${GAME_TITLE}. Answer quiz questions to earn Royal Gems.</p>
      <div class="codex">
        <div class="codex-list"><button class="btn gold qbig" data-quiz="mix">Quiz challenge · 5 questions</button><small class="muted" id="qProgress"></small>${cats.map(c => `<h4>${c}</h4>${CODEX.filter(x => x.cat === c).map(x => `<button class="codex-item" data-c="${x.id}">${x.id.startsWith('n_') ? flagSVG(x.id.slice(2), 'flag tiny') : `<span class="tag ${x.tag}">${x.tag === 'history' ? 'History' : 'Fiction'}</span>`}${x.title}${x.quiz ? '<span class="qmark" title="Has a quiz">?</span>' : ''}</button>`).join('')}`).join('')}</div>
        <div class="codex-body" id="codexBody"></div>
      </div>`, { wide: true });
    const st = this.game?.state, canReward = st && st.slot >= 0;
    if (st) st.quizDone ||= {};
    const progress = () => { const done = st ? Object.keys(st.quizDone).length : 0; $('#qProgress', p).textContent = `${done} of ${nQ} questions answered correctly`; };
    const shuffle = a => { const r = [...a]; for (let k = r.length - 1; k > 0; k--) { const m = Math.floor(Math.random() * (k + 1)); [r[k], r[m]] = [r[m], r[k]]; } return r; };
    const qHTML = (entryId, qi, q) => `<div class="qq" data-qid="${entryId}:${qi}" data-c="${q.c}"><b>${q.q}</b><div class="qopts">${shuffle(q.a.map((t, k) => ({ t, k }))).map(o => `<button class="qopt" data-k="${o.k}">${o.t}</button>`).join('')}</div><div class="qfb"></div></div>`;
    const show = id => {
      const c = CODEX.find(x => x.id === id);
      $('#codexBody', p).innerHTML = `<h3>${c.id.startsWith('n_') ? flagSVG(c.id.slice(2), 'flag big') : ''}${c.title}</h3><span class="tag ${c.tag}">${c.tag === 'history' ? 'Documented history' : 'Game fiction'}</span><p>${c.text}</p>
        ${c.facts ? `<h4 class="dyk">Did you know?</h4><ul class="facts">${c.facts.map(f => `<li>${f}</li>`).join('')}</ul>` : ''}
        ${c.quiz ? `<h4 class="dyk">Quick quiz</h4>${c.quiz.map((q, qi) => qHTML(c.id, qi, q)).join('')}` : ''}`;
      if (st) st.codexSeen[id] = true;
      p.querySelectorAll('.codex-item').forEach(b => b.classList.toggle('sel', b.dataset.c === id));
    };
    const challenge = () => {
      const all = []; for (const c of CODEX) (c.quiz || []).forEach((q, qi) => all.push({ c, q, qi }));
      const picks = shuffle(all).slice(0, 5); let n = 0, score = 0;
      const step = () => {
        const body = $('#codexBody', p);
        if (n >= picks.length) {
          body.innerHTML = `<h3>Quiz challenge</h3><p class="qscore">${score} / ${picks.length}</p><p>${score === picks.length ? 'Perfect! A true keeper of history.' : score >= 3 ? 'Well done! Read the Codex to learn the rest.' : 'Keep exploring the Codex and try again.'}</p><div class="actions"><button class="btn gold" data-quiz="mix">Play again</button></div>`;
          return;
        }
        const { c, q, qi } = picks[n];
        body.innerHTML = `<h3>Quiz challenge</h3><small class="muted">Question ${n + 1} of ${picks.length} · from “${c.title}”</small>${qHTML(c.id, qi, q)}<div class="actions"><button class="btn" data-next="1" style="display:none">Next question ▶</button></div>`;
      };
      p.onQuizAnswer = ok => { if (ok) score++; $('[data-next]', p).style.display = ''; };
      p.onQuizNext = () => { n++; step(); };
      step();
      p.querySelectorAll('.codex-item').forEach(b => b.classList.remove('sel'));
    };
    p.addEventListener('click', e => {
      const o = e.target.closest('.qopt');
      if (o) {
        const qq = o.closest('.qq'); if (qq.dataset.done) return;
        qq.dataset.done = '1';
        const ok = +o.dataset.k === +qq.dataset.c;
        qq.querySelectorAll('.qopt').forEach(b => { if (+b.dataset.k === +qq.dataset.c) b.classList.add('right'); else if (b === o) b.classList.add('wrong'); b.disabled = true; });
        let fb = ok ? 'Correct!' : 'Not quite: the right answer is highlighted.';
        if (ok && st && !st.quizDone[qq.dataset.qid]) { st.quizDone[qq.dataset.qid] = true; if (canReward) { this.game.gain('gems', 2); fb += ' +2 Royal Gems'; } progress(); }
        qq.querySelector('.qfb').textContent = fb; qq.querySelector('.qfb').className = 'qfb ' + (ok ? 'good' : 'warn');
        this.game?.sfx?.(ok ? 'collect' : 'error');
        p.onQuizAnswer?.(ok);
        return;
      }
      if (e.target.closest('[data-next]')) { this.click(); p.onQuizNext?.(); return; }
      if (e.target.closest('[data-quiz]')) { this.click(); challenge(); return; }
      const b = e.target.closest('[data-c]'); if (b && b.classList.contains('codex-item')) { this.click(); p.onQuizAnswer = null; show(b.dataset.c); }
    });
    progress();
    show(CODEX.some(x => x.id === 'n_' + st?.clan?.nation) ? 'n_' + st.clan.nation : 'n_zimbabwe');
  }
  creditsPanel() {
    this.openPanel('Credits', `<div class="credits"><h3>${GAME_TITLE}</h3><p>${TAGLINE}</p>
      <p>Game design &amp; vision: the ${GAME_TITLE} team.</p>
      <p>Alpha engine: HTML5 / WebGL with three.js (MIT licence). All characters, buildings, textures, music and sound in this alpha are original and generated procedurally in code, as placeholders for production 3D assets (GLB) and recorded music.</p>
      <p>Historical content is summarised for a general audience and is intended to be reviewed by historians and cultural advisers. Ancestral Abilities, the Emerald Bloom and the enemy factions are fictional.</p></div>`);
  }

  // ================================================================ village HUD
  showHUD() {
    this.setScreen(null);
    const s = this.game.state;
    const hud = h(`<div id="hud">
      <div class="profile panel-wood">
        <div class="emblem-badge">${EMBLEM_SVG[s.clan.emblem] || ''}</div>
        <div class="lvl-shield" id="hLvl">1</div>
        <div class="pinfo"><div class="clan">${flagSVG(s.clan.nation || 'zimbabwe', 'flag tiny')}<span id="hClan"></span></div><div class="xpbar"><i id="hXp"></i><span id="hXpT"></span></div></div>
      </div>
      <div class="topcenter">
        <div class="chip panel-wood">${this.icon('builder')}<div><small>Builders</small><b id="hBuild">0/2</b></div></div>
        <div class="chip panel-wood">${this.icon('trainer')}<div><small>Trainers</small><b id="hTrain">0/1</b></div></div>
        <div class="chip invasion panel-wood" id="hInv">${this.icon('horn')}<div><small>Next invasion</small><b id="hInvT">--</b></div></div>
      </div>
      <div class="resources">${['gold', 'bloom', 'timber', 'stone', 'grain', 'ancestral'].map(r => `<div class="res" data-r="${r}">${this.icon(r)}<div class="rbar"><small>${RESOURCES[r].name}</small><b><span id="r_${r}">0</span><em id="m_${r}"></em></b><div class="cap"><i id="c_${r}" style="background:${RESOURCES[r].color}"></i></div></div></div>`).join('')}
        <div class="res gems" data-r="gems">${this.icon('gems')}<div class="rbar"><small>Royal Gems</small><b id="r_gems">0</b></div></div></div>
      <div class="side left">
        <button class="sbtn" data-a="missions">${this.icon('missions')}<span>Missions</span><i class="badge" id="mBadge"></i></button>
        <button class="sbtn" data-a="army">${this.icon('army')}<span>War Wardrobe</span></button>
        <button class="sbtn" data-a="codex">${this.icon('codex')}<span>Codex</span></button>
        <button class="sbtn" data-a="collect">${this.icon('gold')}<span>Collect All</span></button>
      </div>
      <div class="side right">
        <button class="sbtn" data-a="edit" id="bEdit">${this.icon('edit')}<span>Edit Mode</span></button>
        <button class="sbtn small" data-a="rotL">${this.icon('rotateL')}</button>
        <button class="sbtn small" data-a="rotR">${this.icon('rotate')}</button>
        <button class="sbtn small" data-a="center">${this.icon('center')}</button>
        <button class="sbtn" data-a="settings">${this.icon('settings')}<span>Settings</span></button>
        <button class="sbtn" data-a="menu">${this.icon('menu')}<span>Menu</span></button>
      </div>
      <button class="bigbtn raid" data-a="raid">${this.icon('raid')}<span>Raid</span></button>
      <button class="bigbtn shop" data-a="shop">${this.icon('shop')}<span>Build / Shop</span></button>
      <button class="btn repair hidden" id="bRepair" data-a="repair">${this.icon('repair')} Repair village <span id="repairCost"></span></button>
      <div class="selbar hidden" id="selbar"></div>
      <div class="placebar hidden" id="placebar">
        <button class="pbtn ok" data-a="pOk">✔</button><button class="pbtn" data-a="pRot">${this.icon('rotate')}</button><button class="pbtn no" data-a="pNo">✖</button>
      </div>
      <div class="editbar hidden" id="editbar"><b>Edit Mode</b> — drag buildings to move them. <button class="btn small" data-a="edit">Done</button></div>
    </div>`);
    hud.addEventListener('click', e => this.hudAction(e));
    const old = $('#hud'); if (old) old.remove();
    this.root.appendChild(hud);
    this.hud = hud;
    this.refreshHUD();
  }
  hideHUD() { $('#hud')?.remove(); this.hud = null; this.hideBattleHUD(); this.labelRoot.innerHTML = ''; }
  hudAction(e) {
    const a = e.target.closest('[data-a]')?.dataset.a; if (!a) return;
    const g = this.game; this.click();
    switch (a) {
      case 'missions': return this.missionsPanel();
      case 'army': return this.wardrobePanel();
      case 'codex': return this.codexPanel();
      case 'collect': return g.collectAll();
      case 'edit': return g.setEdit(!g.editMode);
      case 'rotL': return g.world.rotate(-Math.PI / 4);
      case 'rotR': return g.world.rotate(Math.PI / 4);
      case 'center': return g.world.resetCam();
      case 'settings': return this.settingsPanel();
      case 'menu': g.toMenu(); return this.showMenu();
      case 'raid': return this.raidPanel();
      case 'shop': return this.shopPanel();
      case 'repair': return g.repairAll();
      case 'pOk': return g.confirmPlacement();
      case 'pRot': return g.rotatePlacement();
      case 'pNo': g.endMove(); return g.cancelPlacement();
    }
  }
  setEditMode(on) { $('#bEdit')?.classList.toggle('on', on); $('#editbar')?.classList.toggle('hidden', !on); }
  showPlacementBar(on) { $('#placebar')?.classList.toggle('hidden', !on); if (on) $('#selbar')?.classList.add('hidden'); }
  refreshHUD() {
    const g = this.game, s = g.state; if (!s || !this.hud) return;
    $('#hLvl').textContent = s.level; $('#hClan').textContent = s.clan.name;
    $('#hXp').style.width = `${Math.min(100, s.xp / (s.level * 100) * 100)}%`; $('#hXpT').textContent = `${Math.floor(s.xp)} / ${s.level * 100}`;
    for (const r of ['gold', 'bloom', 'timber', 'stone', 'grain', 'ancestral', 'gems']) {
      const v = s.resources[r] || 0; $(`#r_${r}`).textContent = fmt(v);
      const cap = capFor(s, r); const c = $(`#c_${r}`); if (c) c.style.width = `${Math.min(100, v / cap * 100)}%`; const ce = $(`#m_${r}`); if (ce) ce.textContent = `/ ${fmt(cap)}`;
    }
    $('#hBuild').textContent = `${g.buildersBusy()}/${g.builders()}`;
    $('#hTrain').textContent = `${Math.min(s.training.length, g.trainers())}/${g.trainers()}`;
    const left = (s.invasion.next - Date.now()) / 1000;
    const inv = $('#hInv');
    if (g.battle && g.mode === 'defence') { $('#hInvT').textContent = 'UNDER ATTACK'; inv.classList.add('alert'); }
    else { $('#hInvT').textContent = left > 0 ? fmtTime(left) : 'Now!'; inv.classList.toggle('alert', left < 20); }
    const ready = g.missions().filter(m => m.check(s)).length; const mb = $('#mBadge'); mb.textContent = ready || ''; mb.style.display = ready ? '' : 'none';
    const rp = g.repairPlan(); const rb = $('#bRepair');
    rb.classList.toggle('hidden', !rp || !!g.battle); if (rp) $('#repairCost').innerHTML = this.costHTML(rp);
    const hide = !!g.battle;
    this.hud.classList.toggle('in-battle', hide);
  }
  // selection bar (bottom centre) for a selected building or wall
  showSelection(b) {
    const bar = $('#selbar'); if (!bar) return;
    if (!b) { bar.classList.add('hidden'); return; }
    const def = BUILDINGS[b.type], g = this.game;
    bar.classList.remove('hidden');
    const name = b.level === 0 ? `${def.name} (under construction)` : `${def.name} · Level ${b.level}`;
    bar.innerHTML = `<div class="selname">${name}</div><div class="selbtns">
      <button class="cbtn" data-s="info">ℹ<span>Info</span></button>
      ${b.level < MAX_LEVEL && b.level > 0 && !b.upgradeEnd ? `<button class="cbtn up" data-s="up">⬆<span>Upgrade</span></button>` : ''}
      ${b.upgradeEnd ? `<button class="cbtn gem" data-s="speed">${this.icon('gems')}<span>Finish ${g.speedCost(b)}</span></button>` : ''}
      ${def.prod && b.level > 0 ? `<button class="cbtn" data-s="collect">${this.icon(def.prod.res)}<span>Collect</span></button>` : ''}
      ${b.type === 'barracks' && b.level > 0 ? `<button class="cbtn" data-s="train">${this.icon('army')}<span>Train</span></button>` : ''}
      ${b.type === 'marketplace' && b.level > 0 ? `<button class="cbtn" data-s="trade">${this.icon('market')}<span>Trade</span></button>` : ''}
      ${b.type === 'chief_hall' && b.level > 0 && g.state.territoryTier < TERRITORY.length - 1 ? `<button class="cbtn" data-s="expand">${this.icon('expand')}<span>Expand</span></button>` : ''}
      <button class="cbtn" data-s="move">✥<span>Move</span></button></div>`;
    bar.onclick = e => {
      const a = e.target.closest('[data-s]')?.dataset.s; if (!a) return; this.click();
      if (a === 'info' || a === 'up') this.buildingPanel(b.id);
      if (a === 'speed') { g.speedUp(b.id); this.showSelection(b); }
      if (a === 'collect') g.collect(b.id);
      if (a === 'train') this.wardrobePanel();
      if (a === 'trade') this.marketPanel();
      if (a === 'expand') this.expandPanel();
      if (a === 'move') g.beginMove(b.id);
    };
  }
  showWallSelection(w) {
    const bar = $('#selbar'); if (!bar) return;
    if (!w) { bar.classList.add('hidden'); return; }
    bar.classList.remove('hidden');
    const g = this.game, names = w.gate ? WALL.gateNames : WALL.names;
    const cost = g.wallUpgradeCost(w); const plan = g.upgradeAllWallsPlan();
    bar.innerHTML = `<div class="selname">${names[w.level - 1]} · Level ${w.level} · ${Math.round(w.hp)}/${wallMaxHp(w)} HP</div><div class="selbtns">
      ${cost ? `<button class="cbtn up" data-s="one">⬆<span>Upgrade ${this.costHTML(cost)}</span></button>` : ''}
      ${plan ? `<button class="cbtn up" data-s="all">⬆⬆<span>All Lv${plan.level - 1}→${plan.level} (${plan.list.length}) ${this.costHTML(plan.total)}</span></button>` : ''}</div>`;
    bar.onclick = e => { const a = e.target.closest('[data-s]')?.dataset.s; if (!a) return; this.click(); if (a === 'one') g.upgradeWall(w); if (a === 'all') g.upgradeAllWalls(); this.showWallSelection(w); };
  }

  // ================================================================ panels
  openPanel(title, body, opts = {}) {
    this.closePanels();
    const p = h(`<div class="modal-wrap"><div class="modal ${opts.wide ? 'wide' : ''}"><div class="mhead"><h2>${title}</h2><button class="x" data-close>✖</button></div><div class="mbody">${body}</div></div></div>`);
    p.addEventListener('click', e => { if (e.target.closest('[data-close]') || e.target === p) { this.click(); this.closePanels(); } });
    $('#modals').appendChild(p);
    this.panel = p;
    return p;
  }
  closePanels() { $('#modals').innerHTML = ''; this.panel = null; this.panelRefresh = null; if (this.preview) { this.preview.dispose(); this.preview = null; } }
  refreshPanel() { this.panelRefresh?.(); }

  shopPanel() {
    const g = this.game;
    const cats = [['economy', 'Economy'], ['military', 'Military'], ['defence', 'Defence'], ['spiritual', 'Spiritual & Cultural']];
    const render = () => cats.map(([c, label]) => `<h3>${label}</h3><div class="cards">${BUILD_ORDER.filter(t => BUILDINGS[t].cat === c).map(t => {
      const d = BUILDINGS[t], have = g.countOf(t), max = g.maxOf(t), locked = g.hall() < d.unlock;
      return `<button class="card ${locked || have >= max ? 'dim' : ''}" data-b="${t}"><div class="thumb t-${t}"></div><b>${d.name}</b><p class="cdesc">${d.desc}</p><ul class="perks">${(d.perks || []).slice(0, 2).map(x => `<li>${x}</li>`).join('')}</ul><small>${locked ? `Unlocks at Chief's Hall ${d.unlock}` : `Built ${have}/${max}`}</small><div class="costs">${this.costHTML(d.cost[0])}</div><small class="muted">${fmtTime(d.time[0])}</small></button>`;
    }).join('')}</div>`).join('') + `<h3>Fortifications</h3><p class="muted">Your settlement is enclosed by a perimeter wall with a working gate. Tap any wall section to upgrade it, or upgrade a whole ring at once.</p>
      <div class="actions"><button class="btn" data-a="walls">Upgrade walls…</button><button class="btn" data-a="expand">Expand territory…</button></div>`;
    const p = this.openPanel('Build / Shop', `<div id="shopBody">${render()}</div>`, { wide: true });
    p.addEventListener('click', e => {
      const b = e.target.closest('[data-b]'); if (b) { this.click(); g.startPlacement(b.dataset.b); }
      const a = e.target.closest('[data-a]')?.dataset.a;
      if (a === 'walls') this.wallsPanel();
      if (a === 'expand') this.expandPanel();
    });
    this.drawThumbs(p);
  }
  drawThumbs(root) { root.querySelectorAll('.thumb').forEach(t => { const type = [...t.classList].find(c => c.startsWith('t-')).slice(2); t.innerHTML = this.thumbSVG(type); }); }
  thumbSVG(type) {
    const hut = (x, y, s, roof = '#c9963f', wall = '#c88a52') => `<rect x="${x - 10 * s}" y="${y - 8 * s}" width="${20 * s}" height="${12 * s}" fill="${wall}"/><path d="M${x - 15 * s} ${y - 7 * s}L${x} ${y - 24 * s}L${x + 15 * s} ${y - 7 * s}z" fill="${roof}" stroke="#7a5020"/><rect x="${x - 3 * s}" y="${y - 3 * s}" width="${6 * s}" height="${7 * s}" fill="#2a1a10"/>`;
    const art = {
      chief_hall: hut(32, 50, 1.6) + '<circle cx="32" cy="9" r="3" fill="#f2b632"/>',
      house: hut(32, 48, 1.3),
      gold_mine: '<path d="M6 54l14-30 12 10 10-16 16 36z" fill="#8d8780"/><rect x="24" y="38" width="14" height="16" fill="#1d1612"/><circle cx="46" cy="50" r="4" fill="#f2b632"/><circle cx="52" cy="48" r="3" fill="#f2b632"/>',
      farm: '<rect x="6" y="30" width="52" height="26" fill="#9a6b4a"/>' + [0, 1, 2, 3].map(i => `<path d="M8 ${36 + i * 6}h48" stroke="#7fb03a" stroke-width="4"/>`).join(''),
      timber_yard: '<rect x="10" y="40" width="44" height="7" rx="3" fill="#a0672e"/><rect x="14" y="32" width="36" height="7" rx="3" fill="#b57a3a"/><rect x="18" y="24" width="28" height="7" rx="3" fill="#a0672e"/>',
      quarry: '<path d="M8 54l10-22 14-6 18 10 6 18z" fill="#a3a9ae"/><rect x="34" y="42" width="10" height="8" fill="#d8c0a0"/><rect x="44" y="44" width="10" height="8" fill="#d8c0a0"/>',
      storehouse: '<rect x="20" y="40" width="3" height="14" fill="#7a4a26"/><rect x="41" y="40" width="3" height="14" fill="#7a4a26"/>' + hut(32, 42, 1.2),
      marketplace: '<path d="M6 28h52l-6-10H12z" fill="#c9302c"/><path d="M14 28v26M50 28v26" stroke="#7a4a26" stroke-width="3"/><rect x="16" y="40" width="32" height="5" fill="#8a5a2b"/><circle cx="24" cy="37" r="3" fill="#a4512b"/><circle cx="40" cy="37" r="3" fill="#f2b632"/>',
      barracks: '<path d="M10 54V30M54 54V30" stroke="#7a4a26" stroke-width="3"/><path d="M10 34h44" stroke="#7a4a26" stroke-width="3"/><path d="M22 54V16M30 54V16M38 54V16" stroke="#c9b28a" stroke-width="2"/><path d="M22 16l-2-5 4 0zM30 16l-2-5 4 0zM38 16l-2-5 4 0z" fill="#8a8f96"/>',
      watchtower: '<path d="M20 58L24 22M44 58L40 22" stroke="#7a4a26" stroke-width="4"/><rect x="18" y="20" width="28" height="8" fill="#7a4a26"/><path d="M14 22L32 6l18 16z" fill="#c9963f"/>',
      bloom_garden: '<ellipse cx="32" cy="50" rx="24" ry="8" fill="#6a4030"/>' + [16, 32, 48].map(x => `<path d="M${x} 50V34" stroke="#1fd07a" stroke-width="3"/><circle cx="${x}" cy="32" r="6" fill="#c64ad8"/><circle cx="${x}" cy="32" r="2" fill="#ffd84a"/>`).join(''),
      shrine: '<rect x="24" y="16" width="16" height="38" fill="#8d8780"/><circle cx="32" cy="30" r="6" fill="#f2b632"/>' + [10, 50].map(x => `<rect x="${x}" y="32" width="6" height="22" fill="#9a9590"/>`).join(''),
      healing_hut: hut(28, 50, 1.1) + '<circle cx="50" cy="50" r="6" fill="#40ff9a"/>',
    };
    return `<svg viewBox="0 0 64 64">${art[type] || ''}</svg>`;
  }
  buildingPanel(id) {
    const g = this.game;
    const render = () => {
      const b = g.state.buildings.find(x => x.id === id); if (!b) return this.closePanels();
      const def = BUILDINGS[b.type], L = Math.max(1, b.level), nxt = Math.min(MAX_LEVEL, L + (b.level > 0 ? 1 : 0));
      const stat = (lbl, cur, next) => `<tr><td>${lbl}</td><td>${cur}</td><td>${next != null && b.level < MAX_LEVEL ? `<span class="up">→ ${next}</span>` : ''}</td></tr>`;
      let rows = stat('Health', `${Math.round(b.hp)}/${def.hp[L - 1]}`, def.hp[nxt - 1]);
      if (def.prod) rows += stat('Production', `${def.prod.rate[L - 1]}/min`, `${def.prod.rate[nxt - 1]}/min`) + stat('Storage', def.prod.store[L - 1], def.prod.store[nxt - 1]);
      if (def.capacity) rows += stat('Capacity', fmt(def.capacity[L - 1]), fmt(def.capacity[nxt - 1]));
      if (def.army) rows += stat('Army capacity', def.army[L - 1], def.army[nxt - 1]);
      if (def.defense) { const D = def.defense, dps = i => Math.round(D.dmg[i] / D.cd[i]); rows += stat('Weapon', D.weapon[L - 1], D.weapon[nxt - 1]) + stat('Damage / second', dps(L - 1), dps(nxt - 1)) + stat('Range', D.range[L - 1], D.range[nxt - 1]); }
      if (def.aura) rows += stat('Healing /s', def.aura.hps[L - 1], def.aura.hps[nxt - 1]);
      if (def.rate) rows += stat('Trade rate', `${def.rate[L - 1] * 100}%`, `${def.rate[nxt - 1] * 100}%`);
      if (b.type === 'barracks') rows += `<tr><td>Unlocks</td><td colspan="2">${UNIT_ORDER.filter(u => UNITS[u].barracks === L + 1).map(u => UNITS[u].name).join(', ') || '—'}</td></tr>`;
      const block = g.upgradeBlock(b);
      const levels = [1, 2, 3, 4].map(i => `<span class="lvdot ${i <= b.level ? 'on' : ''}">${ROMAN[i - 1]}</span>`).join('');
      return `<div class="bpanel"><div class="bthumb">${this.thumbSVG(b.type)}<div class="lvdots">${levels}</div></div><div>
        <p>${def.desc}</p><ul class="perks">${(def.perks || []).map(x => `<li>${x}</li>`).join('')}</ul><table class="stats"><tr><th></th><th>Now</th><th>Next level</th></tr>${rows}</table>
        ${b.upgradeEnd ? `<p class="good">${b.level === 0 ? 'Under construction' : `Upgrading to level ${b.level + 1}`} — ${fmtTime((b.upgradeEnd - Date.now()) / 1000)} left</p><div class="actions"><button class="btn gem" data-a="speed">Finish now ${this.icon('gems')}${g.speedCost(b)}</button></div>`
          : b.level >= MAX_LEVEL ? '<p class="good">Maximum level reached.</p>'
          : `<div class="upbox"><div>Upgrade to level ${b.level + 1}: ${this.costHTML(g.upgradeCost(b))} · ${fmtTime(def.time[b.level])}</div><button class="btn gold" data-a="up" ${block ? 'disabled' : ''}>Upgrade</button>${block ? `<small class="warn">${block}</small>` : ''}</div>`}
        ${b.hp < buildingMaxHp(b) && b.level > 0 ? '<p class="warn">This building is damaged. Use “Repair village”.</p>' : ''}
      </div></div>`;
    };
    const b0 = g.state.buildings.find(x => x.id === id);
    const p = this.openPanel(BUILDINGS[b0.type].name, `<div id="bpBody">${render()}</div>`);
    this.panelRefresh = () => { const el = $('#bpBody', p); if (el) el.innerHTML = render(); };
    p.addEventListener('click', e => { const a = e.target.closest('[data-a]')?.dataset.a; if (a === 'up') { this.click(); g.upgrade(id); } if (a === 'speed') { g.speedUp(id); } });
  }
  wallsPanel() {
    const g = this.game;
    const render = () => {
      const s = g.state, counts = [0, 0, 0, 0];
      for (const w of s.walls) counts[w.level - 1]++;
      const plan = g.upgradeAllWallsPlan();
      const broken = s.walls.filter(w => w.hp <= 0).length, damaged = s.walls.filter(w => w.hp > 0 && w.hp < wallMaxHp(w)).length;
      return `<div class="wall-levels">${WALL.names.map((n, i) => `<div class="wl ${counts[i] ? 'on' : ''}"><b>${ROMAN[i]}</b><span>${n}</span><small>${counts[i]} sections · ${WALL.hp[i]} HP</small></div>`).join('')}</div>
        <p>${s.walls.length} sections including a ${WALL.gateNames[s.walls.find(w => w.gate).level - 1]}. ${broken ? `<span class="warn">${broken} breached</span>` : ''} ${damaged ? `<span class="warn">${damaged} damaged</span>` : ''}</p>
        ${plan ? `<div class="upbox"><div>Upgrade ${plan.list.length} level-${plan.level - 1} sections to <b>${WALL.names[plan.level - 1]}</b>: ${this.costHTML(plan.total)}</div><button class="btn gold" data-a="all" ${plan.level > g.hall() ? 'disabled' : ''}>Upgrade ring</button>${plan.level > g.hall() ? `<small class="warn">Requires Chief's Hall level ${plan.level}</small>` : ''}</div>` : '<p class="good">All walls are Royal Fortress Walls.</p>'}
        <p class="muted">Tip: tap individual wall sections in the village to upgrade the most exposed sides first.</p>`;
    };
    const p = this.openPanel('Fortifications', `<div id="wBody">${render()}</div>`);
    this.panelRefresh = () => { const el = $('#wBody', p); if (el) el.innerHTML = render(); };
    p.addEventListener('click', e => { if (e.target.closest('[data-a="all"]')) { this.click(); g.upgradeAllWalls(); } });
  }
  expandPanel() {
    const g = this.game, s = g.state, next = s.territoryTier + 1;
    if (next >= TERRITORY.length) return this.openPanel('Territory', '<p class="good">Your territory is at its largest for this alpha.</p>');
    const p = this.openPanel('Expand Territory', `<p>Push your frontier outwards from ${TERRITORY[s.territoryTier]}×${TERRITORY[s.territoryTier]} to <b>${TERRITORY[next]}×${TERRITORY[next]}</b> tiles. New walls are raised at the new frontier at your current wall level.</p>
      <div class="upbox"><div>${this.costHTML(TERRITORY_COST[next])}</div><button class="btn gold" data-a="go" ${g.hall() < TERRITORY_HALL[next] ? 'disabled' : ''}>Expand</button>${g.hall() < TERRITORY_HALL[next] ? `<small class="warn">Requires Chief's Hall level ${TERRITORY_HALL[next]}</small>` : ''}</div>`);
    p.addEventListener('click', e => { if (e.target.closest('[data-a="go"]')) g.expandTerritory(); });
  }
  marketPanel() {
    const g = this.game; const res = ['gold', 'timber', 'stone', 'grain', 'bloom'];
    const m = g.state.buildings.find(b => b.type === 'marketplace' && b.level > 0);
    const rate = BUILDINGS.marketplace.rate[m.level - 1];
    const p = this.openPanel('Marketplace', `<p>Traders give <b>${Math.round(rate * 100)}%</b> value. Upgrade the Marketplace for better rates.</p>
      <div class="form-row"><label>Give</label><select id="tFrom">${res.map(r => `<option value="${r}">${this.resName(r)}</option>`).join('')}</select><input id="tAmt" type="number" value="200" min="10" step="10"></div>
      <div class="form-row"><label>Receive</label><select id="tTo">${res.map(r => `<option value="${r}" ${r === 'stone' ? 'selected' : ''}>${this.resName(r)}</option>`).join('')}</select></div>
      <div class="actions"><button class="btn gold" data-a="trade">Trade</button></div>`);
    p.addEventListener('click', e => { if (e.target.closest('[data-a="trade"]')) { const f = $('#tFrom', p).value, t = $('#tTo', p).value; if (f === t) return this.toast('Choose two different goods', 'warn'); g.trade(f, t, Math.max(10, +$('#tAmt', p).value | 0)); } });
  }
  missionsPanel() {
    const g = this.game;
    const render = () => {
      const list = g.missions().slice(0, 5);
      return list.length ? list.map(m => { const done = m.check(g.state); return `<div class="mission ${done ? 'done' : ''}"><div><b>${m.text}</b><div class="reward">Reward: ${this.costHTML(m.reward, false)}</div></div>${done ? `<button class="btn gold small" data-m="${m.id}">Claim</button>` : '<span class="muted">In progress</span>'}</div>`; }).join('') : '<p class="good">All missions complete — more chapters are coming!</p>';
    };
    const p = this.openPanel('Missions', `<div id="mBody">${render()}</div><p class="muted">Invasions arrive on a timer shown at the top of the screen. Keep your walls strong and your warriors trained.</p>`);
    this.panelRefresh = () => { const el = $('#mBody', p); if (el) el.innerHTML = render(); };
    p.addEventListener('click', e => { const m = e.target.closest('[data-m]'); if (m) g.claimMission(m.dataset.m); });
  }

  // ---------------------------------------------------------------- War Wardrobe (training + 3D inspection)
  wardrobePanel(sel = 'spearman') {
    const g = this.game;
    let cur = sel;
    const p = this.openPanel('War Wardrobe', `<div class="wardrobe">
      <div class="wlist" id="wList"></div>
      <div class="wview"><canvas id="wCanvas"></canvas><div class="wview-hint">Drag to rotate · tap to see an attack</div><div class="wanim"><button class="btn small" data-anim="idle">Idle</button><button class="btn small" data-anim="walk">Walk</button><button class="btn small" data-anim="attack">Attack</button><button class="btn small" data-anim="victory">Victory</button></div></div>
      <div class="wstats" id="wStats"></div></div>
      <div class="queue" id="wQueue"></div>`, { wide: true });
    this.preview = new Preview($('#wCanvas', p));
    const renderList = () => {
      $('#wList', p).innerHTML = UNIT_ORDER.map(u => { const d = UNITS[u], un = g.unitUnlocked(u); return `<button class="wcard ${u === cur ? 'sel' : ''} ${un ? '' : 'locked'}" data-u="${u}"><b>${d.name}</b><small>${un ? `Lv ${g.state.unitLevels[u]} · ${g.state.army[u] || 0} ready` : `Barracks ${d.barracks}`}</small></button>`; }).join('');
    };
    const renderStats = () => {
      const d = UNITS[cur], L = g.state.unitLevels[cur], lm = 1 + 0.18 * (L - 1);
      const up = UNIT_UPGRADE[L], block = g.unitUpgradeBlock(cur), uu = g.state.unitUpgrade;
      $('#wStats', p).innerHTML = `<h3>${d.name} <span class="lvl">Level ${L}</span></h3><div class="role">${d.role}</div><p>${d.desc}</p>
        <table class="stats">
          <tr><td>Health</td><td>${Math.round(d.hp * lm)}</td></tr>
          <tr><td>${d.heal ? 'Healing' : 'Attack'}</td><td>${d.heal ? Math.round(d.heal * lm) : Math.round(d.dmg * lm)}${d.wallMult ? ` (×${d.wallMult} vs walls)` : ''}</td></tr>
          <tr><td>Defence</td><td>${d.armor ? `${d.armor * 100}% armour` : 'Light'}</td></tr>
          <tr><td>Range</td><td>${d.range > 2 ? `${d.range} tiles` : 'Melee'}</td></tr>
          <tr><td>Speed</td><td>${d.speed}</td></tr>
          <tr><td>Housing</td><td>${d.space}</td></tr>
          <tr><td>Training</td><td>${this.costHTML(d.cost)} · ${fmtTime(d.time / g.trainers())}</td></tr>
          <tr><td>Ability</td><td>${d.ability}</td></tr>
        </table>
        <div class="armyline">Army ${g.armyUsed()}/${armyCapacity(g.state)} · ${g.state.army[cur] || 0} ${d.name}${(g.state.army[cur] || 0) === 1 ? '' : 's'} ready</div>
        <div class="actions">${g.unitUnlocked(cur) ? `<button class="btn gold" data-t="1">Train 1</button><button class="btn" data-t="5">Train 5</button>` : `<span class="warn">Requires Barracks level ${d.barracks}</span>`}</div>
        <div class="upbox">${L < MAX_LEVEL ? `<div>Equipment upgrade to level ${L + 1}: ${this.costHTML(up)} · ${fmtTime(UNIT_UPGRADE_TIME[L])}</div><button class="btn" data-a="uup" ${block ? 'disabled' : ''}>Upgrade</button>${block ? `<small class="warn">${block}</small>` : ''}` : '<div class="good">Fully upgraded</div>'}
        ${uu ? `<div class="good">Forge: ${UNITS[uu.unit].name} → level ${g.state.unitLevels[uu.unit] + 1} · ${fmtTime((uu.end - Date.now()) / 1000)}</div>` : ''}</div>`;
    };
    const renderQueue = () => {
      const q = g.state.training;
      $('#wQueue', p).innerHTML = q.length ? `<b>Training queue</b><div class="qitems">${q.map((it, i) => { const tot = it.end - it.start, left = Math.max(0, it.end - Date.now()); const f = i === 0 ? 1 - left / tot : 0; return `<button class="qitem" data-c="${i}" title="Cancel">${UNITS[it.unit].name.split(' ').pop()}<i style="width:${f * 100}%"></i><span>${i === 0 ? fmtTime(left / 1000) : ''}</span></button>`; }).join('')}</div>` : '<span class="muted">No warriors in training. Trained warriors wait in the barracks yard and defend the village automatically.</span>';
    };
    const select = u => { cur = u; renderList(); renderStats(); this.preview.show(u, g.state.unitLevels[u]); };
    p.addEventListener('click', e => {
      const u = e.target.closest('[data-u]'); if (u) { this.click(); select(u.dataset.u); }
      const t = e.target.closest('[data-t]'); if (t) { g.train(cur, +t.dataset.t); this.preview.play('train'); }
      if (e.target.closest('[data-a="uup"]')) g.upgradeUnit(cur);
      const an = e.target.closest('[data-anim]'); if (an) this.preview.play(an.dataset.anim);
      const c = e.target.closest('[data-c]'); if (c) g.cancelTraining(+c.dataset.c);
    });
    this.panelRefresh = () => { if (!this.panel) return; renderList(); renderStats(); renderQueue(); };
    select(cur); renderQueue();
    this.wardrobeTick = () => { if ($('#wQueue', p)) renderQueue(); };
  }

  // ---------------------------------------------------------------- raids
  raidPanel() {
    const g = this.game, s = g.state;
    const p = this.openPanel('Raid', `<p>Your army: ${UNIT_ORDER.filter(u => s.army[u]).map(u => `<b>${s.army[u]}</b> ${UNITS[u].name}`).join(', ') || '<span class="warn">no warriors — train some first</span>'}</p>
      <h3>Campaign — The Valley Resistance</h3>
      <div class="campaign">${CAMPAIGN.map((c, i) => { const st = s.campaign.stars[i] || 0, locked = i + 1 > s.campaign.unlocked; return `<button class="stage ${locked ? 'locked' : ''} ${c.faction}" data-st="${i}" ${locked ? 'disabled' : ''}><span class="snum">${i + 1}</span><b>${c.name}</b><small>${c.text}</small><span class="stars">${[0, 1, 2].map(k => `<i class="${k < st ? 'on' : ''}">${ICONS.star}</i>`).join('')}</span><span class="ftag">${c.faction === 'colonial' ? 'Colonial expedition' : 'Raiders'}</span></button>`; }).join('')}</div>
      <h3>Rival settlements</h3>
      <div class="actions"><button class="btn gold" data-a="rival">Find a settlement to raid</button></div>
      <p class="muted">Raids: 30 seconds to scout, then 3 minutes of battle. Deploy warriors outside the red zone. ★ for the headquarters, ★ for 50% and ★ for 100% destruction.</p>`, { wide: true });
    p.addEventListener('click', e => {
      const st = e.target.closest('[data-st]'); if (st) { this.click(); g.startRaid({ stage: +st.dataset.st }); }
      if (e.target.closest('[data-a="rival"]')) { this.click(); g.startRaid({ rival: true }); }
    });
  }
  showBattleHUD(kind) {
    this.hideBattleHUD();
    this.hud?.classList.add('in-battle');
    this.battleKind = kind;
    const el = h(`<div id="bhud" class="${kind}">
      <div class="btop"><div class="bphase" id="bPhase"></div><div class="btimer" id="bTimer">3:00</div></div>
      <div class="binfo panel-wood" id="bInfo"></div>
      <div class="bscore panel-wood" id="bScore"></div>
      <div class="babil" id="bAbil"></div>
      <div class="bcmd panel-wood" id="bCmd"></div>
      ${kind === 'raid' ? '<div class="bdeploy" id="bDeploy"></div>' : ''}
      <div class="bbtns">${kind === 'raid' ? '<button class="btn red" data-a="end">End Battle</button><button class="btn" data-a="next" id="bNext">Next opponent ▶</button>' : ''}</div>
    </div>`);
    el.addEventListener('click', e => {
      const g = this.game;
      const d = e.target.closest('[data-d]'); if (d) { this.click(); this.deploySel = d.dataset.d; this.armedAbility = null; this.refreshBattleHUD(); }
      const ab = e.target.closest('[data-ab]'); if (ab) {
        this.click(); const id = ab.dataset.ab;
        if (ABILITIES[id].target) { this.armedAbility = this.armedAbility === id ? null : id; if (this.armedAbility) this.toast(`Tap the battlefield to unleash ${ABILITIES[id].name}`, ''); this.refreshBattleHUD(); }
        else g.useAbility(id);
      }
      const c = e.target.closest('[data-c]')?.dataset.c;
      if (c) {
        this.click(); this.armedAbility = null;
        if (c === 'attack') { g.moveArmed = false; g.orderAttack(); }
        if (c === 'walls') { g.moveArmed = false; g.orderHoldWalls(); }
        if (c === 'move') { g.moveArmed = !g.moveArmed; if (g.moveArmed) this.toast('Tap the ground where your warriors should go', ''); }
        if (c === 'all') g.clearSelection();
        this.refreshBattleHUD();
      }
      const a = e.target.closest('[data-a]')?.dataset.a;
      if (a === 'end') { const btn = e.target.closest('[data-a]'); if (g.mode === 'raidScout' || this.confirmTap(btn, 'Tap again to end')) g.surrender(); }
      if (a === 'next') g.nextOpponent();
    });
    this.root.appendChild(el);
    this.bhud = el;
    if (kind === 'raid') { const first = UNIT_ORDER.find(u => this.game.raid.avail[u] > 0); this.deploySel = first; }
    this.armedAbility = null;
    this.refreshBattleHUD();
  }
  // in-game "tap twice" confirmation (browser confirm dialogs are blocked in some hosts)
  confirmTap(btn, msg) {
    if (btn.dataset.armed) { delete btn.dataset.armed; return true; }
    const old = btn.innerHTML; btn.dataset.armed = '1'; btn.innerHTML = msg; btn.classList.add('confirming');
    setTimeout(() => { if (btn.isConnected && btn.dataset.armed) { delete btn.dataset.armed; btn.innerHTML = old; btn.classList.remove('confirming'); } }, 3000);
    return false;
  }
  hideBattleHUD() { $('#bhud')?.remove(); this.bhud = null; this.hud?.classList.remove('in-battle'); this.armedAbility = null; }
  refreshBattleHUD() {
    const g = this.game, b = g.battle; if (!this.bhud || !b) return;
    const raid = this.battleKind === 'raid';
    // abilities
    $('#bAbil').innerHTML = Object.entries(ABILITIES).map(([id, a]) => { const st = g.abilityStatus(id); return `<button class="ability ${st.locked ? 'locked' : ''} ${st.cd > 0 ? 'cooling' : ''} ${this.armedAbility === id ? 'armed' : ''}" data-ab="${id}" style="--c:${a.color}" title="${a.name}: ${a.desc}${st.locked ? ' — requires ' + st.locked : ''}" ${st.locked ? 'disabled' : ''}><span class="aname">${a.name}</span>${st.cd > 0 ? `<span class="acd">${Math.ceil(st.cd)}</span>` : ''}<span class="acost">${this.costHTML(a.cost, true)}</span></button>`; }).join('') + `<div class="adisc" title="${ABILITY_DISCLAIMER}">ⓘ</div>`;
    if (raid) {
      $('#bDeploy').innerHTML = UNIT_ORDER.filter(u => (g.state.army[u] || 0) + (g.raid.avail[u] || 0) > 0 || g.raid.avail[u] > 0).map(u => `<button class="dcard ${this.deploySel === u ? 'sel' : ''} ${g.raid.avail[u] ? '' : 'empty'}" data-d="${u}"><b>${UNITS[u].name.split(' ').pop()}</b><span>×${g.raid.avail[u] || 0}</span><small>Lv${g.state.unitLevels[u]}</small></button>`).join('') || '<span class="muted">No warriors left to deploy</span>';
      const nb = $('#bNext'); if (nb) nb.style.display = g.mode === 'raidScout' && g.raid.params.stage == null ? '' : 'none';
      const loot = {}; for (const st of b.structures) if (!st.dead && st.loot) for (const [k, v] of Object.entries(st.loot)) loot[k] = (loot[k] || 0) + v;
      const defs = b.structures.filter(s => s.defense && !s.dead).length;
      $('#bInfo').innerHTML = `<b>${g.raid.params.name}</b><small>${g.raid.params.army ? ARMIES[g.raid.params.army].force : g.raid.base.faction === 'colonial' ? 'Colonial expedition' : 'Raider camp'} · threat ${g.raid.params.d + 1}</small><div>Available loot: ${this.costHTML(loot, false)}</div><small>${defs} defensive structures · ${b.units.filter(u => u.team === 'enemy' && !u.dead).length} defenders</small>`;
    }
    // commands for your warriors
    const cmd = $('#bCmd');
    const canCmd = !raid ? g.mode === 'defence' : g.mode === 'raid' && g.myWarriors().length > 0;
    cmd.style.display = canCmd ? '' : 'none';
    if (canCmd) {
      const sel = g.myWarriors().filter(u => g.selectedUnits?.has(u.id)).length;
      cmd.innerHTML = `<div class="ctitle">Command: <b>${sel ? `${sel} selected` : 'all warriors'}</b></div>
        <div class="crow"><button class="ccmd" data-c="attack">Attack</button>${raid ? '' : '<button class="ccmd" data-c="walls">Hold walls</button>'}<button class="ccmd ${g.moveArmed ? 'on' : ''}" data-c="move">Move to…</button>${sel ? '<button class="ccmd" data-c="all">Clear</button>' : ''}</div>
        <small>${raid ? 'Tap “Move to…”, then tap your warriors to pick them or the ground to send them.' : 'Tap your warriors to pick them, then tap the ground to send them.'}</small>`;
    }
    if (!raid) {
      const di = g.defenceInfo;
      $('#bInfo').innerHTML = `<b>Invasion — wave ${di.wave}</b><small>${di.army ? ARMIES[di.army].force : di.faction === 'colonial' ? 'Colonial expeditionary force' : 'Frontier raiders'}</small><div>Attackers left: <b>${b.aliveCount('enemy')}</b> · Defenders: <b>${b.aliveCount('player')}</b></div>`;
    }
  }
  tickBattleHUD() {
    const g = this.game, b = g.battle; if (!this.bhud || !b) return;
    const scout = g.mode === 'raidScout';
    $('#bPhase').textContent = scout ? 'Scouting — deploy to begin' : this.battleKind === 'raid' ? 'Battle ends in' : 'Defend the village';
    const t = scout ? g.scoutT : g.battleT;
    $('#bTimer').textContent = `${Math.floor(Math.max(0, t) / 60)}:${Math.floor(Math.max(0, t) % 60).toString().padStart(2, '0')}`;
    const d = b.destruction();
    if (this.battleKind === 'raid') {
      const st = g.stars();
      $('#bScore').innerHTML = `<div class="stars big">${[0, 1, 2].map(k => `<i class="${k < st ? 'on' : ''}">${ICONS.star}</i>`).join('')}</div><div class="pct">${d}%</div><small>destruction</small>`;
    } else $('#bScore').innerHTML = `<div class="pct ${d > 30 ? 'bad' : ''}">${d}%</div><small>village damage</small>`;
    this._bt = (this._bt || 0) + 1;
    if (this._bt % 15 === 0) this.refreshBattleHUD();
  }
  flashForbidden() { this.toast('You cannot deploy inside the red zone', 'warn'); }

  showResult(r) {
    const g = this.game;
    const list = o => Object.entries(o).filter(([, v]) => v).map(([k, v]) => `${v} ${(UNITS[k] || { name: k }).name}`).join(', ') || 'none';
    const army = ARMIES[this.game.battle?.army || this.game.lastArmy];
    const elist = o => Object.entries(o).filter(([, v]) => v).map(([k, v]) => `${v} ${army?.roles[k] ? army.roles[k].label + (v > 1 ? 's' : '') : k.replace('col_', 'Colonial ').replace('raider_', 'Raider ').replace('_', ' ')}`).join(', ') || 'none';
    let body;
    if (r.type === 'raid') {
      body = `<div class="result ${r.stars ? 'win' : 'lose'}"><div class="stars huge">${[0, 1, 2].map(k => `<i class="${k < r.stars ? 'on' : ''}">${ICONS.star}</i>`).join('')}</div>
        <h2>${r.stars ? 'Victory!' : 'Defeat'}</h2><p>${r.name} — ${r.destruction}% destroyed</p>
        <div class="rgrid"><div><b>Loot taken</b><div>${this.costHTML(r.loot, false)}</div></div><div><b>Victory bonus</b><div>${this.costHTML(r.bonus, false)}${r.gems ? this.costHTML({ gems: r.gems }, false) : ''}</div></div>
        <div><b>Warriors lost</b><div>${list(r.lost)}</div></div><div><b>Enemies defeated</b><div>${elist(r.killed)}</div></div></div></div>`;
    } else {
      body = `<div class="result ${r.won ? 'win' : 'lose'}"><h2>${r.allKilled ? 'Invasion Repelled!' : r.won ? 'Village Held' : 'Village Overrun'}</h2><p>Wave ${r.wave} · ${r.destruction}% of the village damaged</p>
        <div class="rgrid"><div><b>Enemies defeated</b><div>${elist(r.killed)}</div></div><div><b>Warriors lost</b><div>${list(r.lost)}</div></div>
        <div><b>Resources stolen</b><div>${Object.keys(r.stolen).length ? this.costHTML(r.stolen, false) : 'none'}</div></div><div><b>Repairs needed</b><div>${r.repair ? this.costHTML(r.repair) : 'none'}</div></div></div>
        ${r.repair ? '<div class="actions"><button class="btn gold" data-a="repair">Repair village</button></div>' : ''}</div>`;
    }
    const p = this.openPanel(r.type === 'raid' ? 'Raid Report' : 'Battle Report', body + '<div class="actions"><button class="btn" data-close>Return to village</button></div>');
    p.addEventListener('click', e => { if (e.target.closest('[data-a="repair"]')) { g.repairAll(); this.closePanels(); } });
    this.refreshHUD();
  }

  // ---------------------------------------------------------------- toasts & floating text
  toast(msg, kind = '') {
    const el = h(`<div class="toast ${kind}">${msg}</div>`);
    this.toastBox.appendChild(el);
    while (this.toastBox.children.length > 4) this.toastBox.firstChild.remove();
    setTimeout(() => el.classList.add('out'), 2600); setTimeout(() => el.remove(), 3200);
  }
  floatText(pos, text, res) {
    const p = this.game.world.project(pos);
    const el = h(`<div class="float">${res ? this.icon(res) : ''}${text}</div>`);
    el.style.left = `${p.x}px`; el.style.top = `${p.y}px`;
    this.labelRoot.appendChild(el); setTimeout(() => el.remove(), 1300);
  }
}

// Interactive 3D character preview for the War Wardrobe.
class Preview {
  constructor(canvas) {
    this.canvas = canvas;
    this.r = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true });
    this.r.setPixelRatio(Math.min(2, devicePixelRatio)); this.r.outputColorSpace = THREE.SRGBColorSpace; this.r.toneMapping = THREE.ACESFilmicToneMapping;
    this.scene = new THREE.Scene();
    this.scene.add(new THREE.HemisphereLight(0xfff0d0, 0x4a3a2a, 1.4));
    const d = new THREE.DirectionalLight(0xffe0b0, 2.5); d.position.set(2, 4, 3); this.scene.add(d);
    const rim = new THREE.DirectionalLight(0xffa040, 1.2); rim.position.set(-3, 2, -3); this.scene.add(rim);
    const disc = new THREE.Mesh(new THREE.CylinderGeometry(1.1, 1.2, 0.12, 32), new THREE.MeshStandardMaterial({ color: 0x6d5a45 })); disc.position.y = -0.06; this.scene.add(disc);
    this.cam = new THREE.PerspectiveCamera(30, 1, 0.1, 50);
    this.yaw = 0.4; this.t = 0; this.anim = 'idle';
    let drag = null;
    canvas.addEventListener('pointerdown', e => { drag = { x: e.clientX, moved: false }; canvas.setPointerCapture(e.pointerId); });
    canvas.addEventListener('pointermove', e => { if (!drag) return; const dx = e.clientX - drag.x; if (Math.abs(dx) > 2) drag.moved = true; this.yaw += dx * 0.01; drag.x = e.clientX; });
    canvas.addEventListener('pointerup', () => { if (drag && !drag.moved) this.play('attack'); drag = null; });
    this.raf = requestAnimationFrame(this.loop);
  }
  loop = (ts) => {
    if (this.disposed) return;
    const dt = Math.min(0.05, (ts - (this.last || ts)) / 1000); this.last = ts;
    const w = this.canvas.clientWidth, hh = this.canvas.clientHeight;
    if (w && (this.canvas.width !== Math.floor(w * this.r.getPixelRatio()))) { this.r.setSize(w, hh, false); this.cam.aspect = w / hh; this.cam.updateProjectionMatrix(); }
    if (this.model) {
      this.t += dt;
      if (this.anim === 'attack' && this.model.attackT >= 1 && this.t > 0.2) { this.model.attack(); this.t = 0; }
      this.model.update(dt);
      this.model.root.rotation.y = this.yaw;
    }
    const big = this.type === 'elephant';
    this.cam.position.set(0, big ? 2.4 : 1.25, big ? 6.5 : 3.6); this.cam.lookAt(0, big ? 1.1 : 0.62, 0);
    this.r.render(this.scene, this.cam);
    this.raf = requestAnimationFrame(this.loop);
  };
  show(type, level) {
    if (this.model) this.scene.remove(this.model.root);
    this.type = type; this.model = createUnitModel(type, level, { skinIdx: 0 });
    this.scene.add(this.model.root); this.play('idle');
  }
  play(a) {
    if (!this.model) return; this.anim = a;
    if (a === 'attack') { this.model.play('idle'); this.model.attack(); this.t = 0; }
    else this.model.play(a === 'train' ? 'train' : a);
  }
  dispose() { this.disposed = true; cancelAnimationFrame(this.raf); this.r.dispose(); }
}

function escapeHTML(s) { return String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c])); }
