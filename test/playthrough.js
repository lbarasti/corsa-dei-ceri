/* Plays whole races frame by frame through the real page code, with drawing stubbed out, and reports any error.
   Setup: npm install && npx playwright install chromium. Needs internet for three.js. */
const { chromium } = require('playwright'), path = require('path'), url = require('url');
(async () => {
  const b = await chromium.launch({ executablePath: process.env.CHROME || undefined, args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] }), p = await b.newPage({ viewport: { width: 900, height: 700 } }); let bad = 0; p.on('pageerror', e => { bad++; console.error(e.message); });
  if (process.env.THREE_JS) await p.route('**/three.min.js', r => r.fulfill({ path: process.env.THREE_JS }));
  await p.addInitScript('window.__manual = 1'); await p.goto(url.pathToFileURL(path.join(__dirname, '../index.html')).href); await p.waitForFunction('window.game && window.game.race', null, { timeout: 90000 });
  await p.evaluate(() => { InkKit.Ink.prototype.render = () => {}; window.N = 1e5; });
  for (const a of [[2026, 1, 'front'], [2026, 4, 'behind'], [1160, 8, 'front'], [1360, 8, 'behind'], [1700, 8, 'valley'], [1935, 8, 'front']]) {
    const r = await p.evaluate(([y, speed, cam]) => new Promise(res => { const g = window.game; Object.assign(g.G, { speed, cam, play: true }); g.begin(y, () => { let n = 0; try { while (!g.race.done && n++ < 200000) { N += 1000 / 60; g.frame(N); if (n % 3000 === 0) g.G.sel = (g.G.sel + 1) % 3; } res(g.race.done ? 'ok' : 'did not finish'); } catch (e) { res(`error at ${g.race.t.toFixed(1)} s: ${e.stack}`); } }); }), a);
    console.log(...a, r); if (r !== 'ok') bad++;
  }
  await b.close(); process.exit(bad ? 1 : 0);
})();
