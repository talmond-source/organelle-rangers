// chapter 1's mission from the story itself. usage: node tools/_crmstory.js URL OUTPREFIX
const { chromium } = require('playwright'); const [url, out] = process.argv.slice(2);
(async () => { const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 1280, height: 720 } }); const errs = []; p.on('pageerror', (e) => errs.push(e.message));
  await p.goto(url); await p.waitForFunction(() => typeof SPR !== 'undefined' && SPR.ready && APP.mode, null, { timeout: 180000 });
  await p.evaluate(() => { try { APP.fromGate(); } catch (_) {} }); await p.waitForTimeout(1000);
  await p.evaluate(() => { SM.S = Object.assign(SM.S || {}, { name: 'Tester', ch: 0, losses: {}, stars: {} }); APP.mode = 'story'; SM.mission(STORY[0]).then(() => (window.__m = 'back')).catch((e) => (window.__m = 'err ' + e)); });
  for (let k = 0; k < 8; k++) { await p.waitForTimeout(900); const m = await p.evaluate(() => APP.mode); if (m === 'mission') break; await p.keyboard.press('Enter'); }
  await p.waitForTimeout(3500); await p.screenshot({ path: out + '-1.png' });
  console.log(await p.evaluate(() => [APP.mode, !document.getElementById('crm-screen').hidden, document.querySelectorAll('#smMission iframe').length]), JSON.stringify(errs.slice(0, 4)));
  await b.close(); })();
