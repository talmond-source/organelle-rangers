const { chromium, devices } = require('playwright');
(async () => { const b = await chromium.launch(); 
  for (const [name, dev] of [['landscape', devices['iPhone 13 landscape']], ['portrait', devices['iPhone 13']]]) {
    const p = await b.newPage({ ...dev }); await p.goto('http://localhost:8123/test.html?nomovie'); await p.waitForFunction(() => typeof APP !== 'undefined' && APP.mode === 'press', null, { timeout: 120000 });
    const vis = () => p.evaluate(() => { const e = document.getElementById('pad'); return getComputedStyle(e).display !== 'none' && e.getBoundingClientRect().height > 0; });
    await p.evaluate(() => APP.toTitle()); await p.waitForTimeout(300); const t = await vis();
    await p.evaluate(() => { APP.picks = ['crispr', 'nucleus']; APP.gameMode = 'training'; APP.tower = null; APP.startFight('training'); }); await p.waitForTimeout(500); const f = await vis();
    await p.evaluate(() => APP.toTitle()); await p.waitForTimeout(300); const t2 = await vis();
    console.log(name, 'controls on title:', t, '| in fight:', f, '| back on title:', t2); await p.screenshot({ path: `/tmp/pad_${name}.png` }); await p.close(); }
  await b.close(); })();
