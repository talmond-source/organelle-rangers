// screenshots of the Multiplayer / Nearby phone screens in the iPhone-sideways layout (two linked test pages)
const { chromium } = require('playwright'); const out = process.argv[2] || '/tmp/ns';
(async () => { const b = await chromium.launch(); const ctx = await b.newContext({ viewport: { width: 844, height: 390 }, isMobile: true, hasTouch: true, deviceScaleFactor: 2 }); const errs = [];
  const url = 'http://localhost:8123/test.html?nomovie&touch&nettest&lag=20&jitter=10';
  const A = await ctx.newPage(), B = await ctx.newPage(); for (const p of [A, B]) { p.on('pageerror', (e) => errs.push(e.message)); await p.goto(url); await p.waitForFunction(() => typeof SPR !== 'undefined' && SPR.ready && ['press', 'title'].includes(APP.mode), null, { timeout: 120000 }); }
  await A.evaluate(() => { const v = document.getElementById('vsBtn'); v.hidden = false; APP.toTitle(); }); await A.waitForTimeout(600); await A.screenshot({ path: out + '-1-title.png' });
  await A.evaluate(() => APP.toMulti()); await A.waitForTimeout(400); await A.screenshot({ path: out + '-2-multi.png' });
  for (const p of [A, B]) await p.evaluate(() => { APP.toMulti(); APP.multiGo('link'); });
  await A.waitForTimeout(300); await A.screenshot({ path: out + '-3-link.png' });
  await A.evaluate(() => NET.go('host')); await A.waitForTimeout(300); await A.screenshot({ path: out + '-4-host.png' });
  await B.evaluate(() => NET.go('join')); await B.waitForFunction(() => document.querySelectorAll('#linkList [data-l^="room:"]').length > 0); await B.screenshot({ path: out + '-5-join.png' });
  await B.click('#linkList [data-l^="room:"]'); for (const p of [A, B]) await p.waitForFunction(() => APP.mode === 'select');
  await A.evaluate(() => { APP.cursor[0] = ROSTER.findIndex((r) => r.id === 'mito'); APP.drawSel(); APP.lockPick(0); }); await B.evaluate(() => { APP.cursor[0] = ROSTER.findIndex((r) => r.id === 'golgi'); APP.drawSel(); });
  await B.waitForTimeout(1200); await B.screenshot({ path: out + '-6-select.png' }); await B.evaluate(() => APP.lockPick(0));
  for (const p of [A, B]) await p.waitForFunction(() => APP.mode === 'fight'); await B.waitForTimeout(2600); await B.screenshot({ path: out + '-7-fight-guest.png' }); await B.waitForTimeout(2500); await B.screenshot({ path: out + '-8-fight-guest.png' }); console.log(JSON.stringify(await Promise.all([A, B].map((p) => p.evaluate(() => [APP.game.phase, APP.game.f.map((f) => [f.id, +f.x.toFixed(2), +f.y.toFixed(2), f.state]), NET._s.frame])))));
  console.log(JSON.stringify({ errs })); await b.close(); })();
