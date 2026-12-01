const { chromium, devices } = require('playwright');
(async () => { const b = await chromium.launch();
  for (const d of ['iPhone 15 Pro Max landscape', 'iPhone 13 landscape', 'iPhone SE landscape', 'iPad Pro 11 landscape', 'iPhone 15 Pro Max', 'iPhone SE']) {
    const p = await b.newPage({ ...devices[d] }); await p.goto('http://localhost:8123/test.html?nomovie'); await p.waitForFunction(() => typeof APP !== 'undefined' && APP.mode === 'press', null, { timeout: 120000 });
    await p.evaluate(() => APP.toTitle()); await p.waitForTimeout(500);
    console.log(d.padEnd(28), await p.evaluate(() => { const sc = document.getElementById('screen').getBoundingClientRect(), lg = document.querySelector('#title .logo2').getBoundingClientRect(), it = [...document.querySelectorAll('#title .mbtn')]; const last = it[it.length - 1].getBoundingClientRect(); return `screen ${Math.round(sc.top)}-${Math.round(sc.bottom)} | logo top ${Math.round(lg.top + (lg.height * 0.55))}~ | last button bottom ${Math.round(last.bottom)} -> ${last.bottom <= sc.bottom - 4 ? 'fits' : 'CUT OFF'}`; }));
    if (d === 'iPhone 15 Pro Max landscape') await p.screenshot({ path: '/tmp/title_land2.png' }); await p.close(); }
  await b.close(); })();
