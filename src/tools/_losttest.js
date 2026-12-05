// simulate the browser wiping the cached stage background; it should be redrawn. usage: node tools/_losttest.js URL OUT
const { chromium } = require('playwright'); const [url, out] = process.argv.slice(2);
(async () => { const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 1280, height: 720 } }); const errs = []; p.on('pageerror', (e) => errs.push(e.message));
  await p.goto(url); await p.waitForFunction(() => typeof SPR !== 'undefined' && SPR.ready && APP.mode, null, { timeout: 180000 });
  await p.evaluate(() => { try { APP.fromGate(); } catch (_) {} }); await p.waitForTimeout(1500); await p.evaluate(() => { try { APP.skipIntro(); } catch (_) {} }); await p.waitForTimeout(1500);
  await p.evaluate(() => { APP.toTitle(); APP.gameMode = 'versus'; APP.tower = null; APP.picks = ['rna', 'ribosome']; APP.startFight('environment'); }); await p.waitForTimeout(3000);
  const before = await p.evaluate(() => { const c = APP.view._bgc.c; c._x.clearRect(0, 0, c.width, c.height); c.dispatchEvent(new Event('contextrestored')); return c.width; });
  await p.waitForTimeout(1500); await p.screenshot({ path: out });
  console.log(before, await p.evaluate(() => [APP.view._bgc.c._x.isContextLost(), document.getElementById('buildTag').textContent]), JSON.stringify(errs)); await b.close(); })();
