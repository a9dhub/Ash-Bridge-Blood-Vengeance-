const { chromium } = require('playwright'); const path = require('path'), fs = require('fs');
const LIST = [['vs_ash', 'ash', ['Walking']], ['vs_danny', 'danny', ['Walking']], ['kane', 'boss-kane', ['Walking']], ['brutus', 'boss-brutus', ['Walking']], ['twin', 'boss-twin', ['Walking']],
  ['vane', 'boss-vane', ['Walking']], ['pistol', 'thug-pistol', ['Idle_11', 'Idle_12']], ['uzi', 'goon-uzi', ['Idle_11']], ['shotgun', 'enforcer-shotgun', ['Idle_11']], ['rifle', 'merc-rifle', ['Walk_Forward_While_Shooting'], 1.0]];
(async () => {
  const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
  const d = await (await b.newContext({ viewport: { width: 600, height: 700 } })).newPage(); d.on('pageerror', e => console.log('PAGEERROR', e.message));
  await d.route('https://cdn.jsdelivr.net/npm/three@0.149.0/**', r => r.fulfill({ path: path.join(__dirname, 't149/node_modules/three', r.request().url().split('three@0.149.0/')[1]), contentType: 'application/javascript' }));
  await d.route('http://p.test/**', r => { const u = new URL(r.request().url()).pathname; r.fulfill({ path: u.startsWith('/models/') ? '/home/user/Ash-Bridge-Blood-Vengeance-/game' + u : path.join(__dirname, 'portrait.html') }); });
  await d.goto('http://p.test/portrait.html'); await d.waitForFunction(() => window.ready);
  for (const [key, file, clips, turn] of LIST.filter(l => !process.argv[2] || l[0] === process.argv[2])) for (const [mode, w, h] of [['full', 360, 480], ['head', 256, 256]]) {
    const url = await d.evaluate(([f, c, m, w, h, t]) => window.shoot(f, c, m, w, h, t), [file, clips, mode, w, h, turn || 0]);
    fs.writeFileSync(`portraits/${key}-${mode}.png`, Buffer.from(url.split(',')[1], 'base64')); console.log(key, mode);
  }
  await b.close();
})();
