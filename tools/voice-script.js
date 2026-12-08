// Builds art/VOICE_SCRIPT.md: every spoken line in the game with the file name the game looks for (game/voices/<id>.mp3).
// Run: node tools/voice-script.js   (the id rules below must match the voice engine in game/play.html)
const fs = require('fs'), path = require('path'), G = path.join(__dirname, '..', 'game');
global.window = { MISSIONS: {} };
for (let i = 1; i <= 7; i++) require(path.join(G, 'missions', `mission0${i}.js`));
require(path.join(G, 'missions', 'cutscenes.js')); require(path.join(G, 'missions', 'voices.js'));
const voiceHash = str => { let h = 5381; for (let i = 0; i < str.length; i++) h = ((h << 5) + h + str.charCodeAt(i)) >>> 0; return h.toString(36); };
const voiceWho0 = who => String(who || '').toUpperCase().replace(/\(.*?\)/g, '').replace(/[^A-Z ]/g, '').trim().split(/\s+/).filter(x => !/^(A|AN|THE|ANOTHER)$/.test(x))[0] || 'NARRATOR';
const voiceWho = who => { const w = voiceWho0(who); return (window.VOICE_ALIAS || {})[w] || w; };
const voiceClean = t => String(t || '').replace(/[“”"]/g, '').replace(/\s+/g, ' ').trim();
const lines = [], seen = new Set();
const add = (who, text, where) => { const w = voiceWho(who), t = voiceClean(text); if (!/[a-z0-9]/i.test(t)) return; const id = w.toLowerCase() + '-' + voiceHash(t);
  if (seen.has(id)) return; seen.add(id); lines.push({ who: w, text: t, id, where }); };
const caption = (t, narrate, where) => { const re = /([A-Z][A-Z.'’ ]*[A-Z])(?:\s*\([^)]*\))?:\s*"([^"]*)"/g; let m, at = 0;
  while ((m = re.exec(t))) { const before = t.slice(at, m.index); if (narrate && /[a-z]/i.test(before)) add('NARRATOR', before, where); add(m[1], m[2], where); at = re.lastIndex; }
  const rest = t.slice(at); if (narrate && /[a-z]/i.test(rest) && !/"/.test(rest)) add('NARRATOR', rest, where); };
// cutscenes in story order
const C = window.CUTSCENES, M = window.MISSIONS;
for (const t of window.CUT_THEATRE) {
  const where = `M${t.m} cutscene: ${t.title}`;
  if (t.comic) for (const pn of C[t.comic].panels) { if (pn.card && (pn.title || !pn.img)) add('NARRATOR', pn.card.replace(/\n/g, '. '), where); if (pn.text) add(pn.who || 'NARRATOR', pn.text, where); }
  else for (const sh of (t.zone != null ? M[t.m].game.cutZone[t.zone] : M[t.m].game.cutOut)) add(sh.who || 'NARRATOR', sh.text, where);
}
// each mission: area captions, scenes and dialogue
for (let n = 1; n <= 7; n++) {
  const D = M[n], where = `M${n} ${D.game.title}`;
  for (const z of D.zones || []) if (z[6]) caption(z[6], true, where + ' (entering an area)');
  const walk = (o, ctx) => { if (Array.isArray(o)) { if (o.length === 2 && typeof o[0] === 'string' && typeof o[1] === 'string' && /^[A-Z ().'’-]*$/.test(o[0])) return add(o[0] || 'NARRATOR', o[1], ctx); o.forEach(x => walk(x, ctx)); }
    else if (o && typeof o === 'object') for (const [k, v] of Object.entries(o)) { if (/^(cutZone|cutOut|collectibles|signs|bosses|zones)$/.test(k)) continue; if (k === 'sub' && typeof v === 'string') caption(v, true, ctx); else walk(v, /dialogue|escaped|finale|lines|scene/i.test(k) ? where + ' (dialogue)' : ctx); } };
  walk(D.game, where);
}
// fixed lines in the engine
const html = fs.readFileSync(path.join(G, 'play.html'), 'utf8'), re = /subtitle\('((?:[^'\\]|\\.)*)'(?:,\s*[\d.]+)?(?:,\s*(true))?\)/g; let m;
while ((m = re.exec(html))) caption(m[1].replace(/\\'/g, "'"), !!m[2], 'In play');
for (const [a, b] of [['ROOK', 'WREN'], ['WREN', 'ROOK']]) add(a, b + '!', 'In play (M5, when the other twin falls)');
// write it
const order = ['NARRATOR', ...Object.keys(window.VOICE_CAST).filter(k => k !== 'NARRATOR')];
const byWho = {}; for (const l of lines) (byWho[l.who] = byWho[l.who] || []).push(l);
let md = `# Voice script\n\nEvery spoken line in the game, grouped by character. Record or generate each line and save it as **\`game/voices/<file>.mp3\`**, using the file name in the table.\n\nThen add the file name (without .mp3) to \`VOICE_FILES\` in \`game/missions/voices.js\`, or send the files to me and I'll add them. Any line without a recording is read by the device's built-in voice.\n\n- **Total:** ${lines.length} lines\n- **Regenerate this file** after changing any dialogue: \`node tools/voice-script.js\`. Changing a line's words changes its file name.\n\n## Voice direction\n\n| Character | Direction |\n|---|---|\n| NARRATOR | Low, slow, noir. A tired detective telling it after the fact. |\n| ASH | Deep, quiet, controlled. Speaks rarely; every word costs him something. |\n| DANNY | Younger and faster. Nervous energy, jokes when he's scared, guilty about the debt. |\n| SARAH | Warm, steady. |\n| MAYA | A 7-year-old girl: small, scared, brave. |\n| VANE | Older, polished, British. Treats every threat like a business transaction. |\n| KANE | Gravelly, matter-of-fact. A professional, nothing personal. |\n| BRUTUS | Huge, very low and slow. |\n| SILAS / MARLOWE | Cold professionals. Silas clipped and British; Marlowe soft-spoken, which makes it worse. |\n| ROOK / WREN | The twins. Rook flat and patient; Wren quick and mocking. |\n| PIKE | Fast-talking casino boss. |\n| THUG | Any henchman: rough street voice. |\n`;
for (const w of [...order, ...Object.keys(byWho).filter(k => !order.includes(k))]) { const L = byWho[w]; if (!L) continue;
  md += `\n## ${w} (${L.length})\n\n| File | Line | Where |\n|---|---|---|\n` + L.map(l => `| \`${l.id}\` | ${l.text.replace(/\|/g, '\\|')} | ${l.where} |`).join('\n') + '\n'; }
fs.writeFileSync(path.join(__dirname, '..', 'art', 'VOICE_SCRIPT.md'), md);
fs.writeFileSync(path.join(__dirname, '..', 'art', 'voice-lines.csv'), 'file,character,line,where\n' + lines.map(l => [l.id, l.who, l.text, l.where].map(x => '"' + String(x).replace(/"/g, '""') + '"').join(',')).join('\n') + '\n');
console.log(lines.length, 'lines;', Object.entries(byWho).map(([k, v]) => k + ' ' + v.length).join(', '));
