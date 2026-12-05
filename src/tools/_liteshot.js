// side-by-side check of performance mode. usage: node tools/_liteshot.js URL OUTPREFIX
const { chromium } = require('playwright'); const [url, out] = process.argv.slice(2);
(async () => { const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 1280, height: 720 } }); const errs = []; p.on('pageerror', (e) => errs.push(e.message));
  await p.goto(url); await p.waitForFunction(() => typeof SPR !== 'undefined' && SPR.ready && APP.mode, null, { timeout: 180000 });
  await p.evaluate(() => { try { APP.fromGate(); } catch (_) {} }); await p.waitForTimeout(1500); await p.evaluate(() => { try { APP.skipIntro(); } catch (_) {} }); await p.waitForTimeout(1500);
  await p.evaluate(() => APP.toTitle()); await p.waitForTimeout(2500); await p.screenshot({ path: out + '-title.png' });
  await p.evaluate(() => { APP.gameMode = 'arcade'; APP.tower = null; APP.diff = 2; APP.picks = ['mito', 'golgi']; APP.startFight('environment'); APP.game.f[0].ctrl = new AICtrl(0.9); });
  await p.waitForTimeout(6000); await p.evaluate(() => { const g = APP.game; g.parts.hit(V3(g.f[1].x, 1.3, 0), '#ffd21f', 1.5); g.parts.boom(V3(g.f[0].x, 0.5, 0), '#ff7a18', 1); window.__hold = true; }); await p.screenshot({ path: out + '-fight.png' });
  await p.evaluate(() => { window.__hold = false; const g = APP.game; const a = g.f[1]; g.phase = 'fight'; g.startCine(a, a.opp); }); await p.waitForTimeout(2600); await p.evaluate(() => (window.__hold = true)); await p.screenshot({ path: out + '-domain.png' });
  console.log(JSON.stringify(errs.slice(0, 3)), await p.evaluate(() => [PERF.lite, document.body.classList.contains('lite')])); await b.close(); })();
