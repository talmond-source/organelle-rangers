// play a moved mission in the page. usage: node tools/_crm.js URL RANGER ZONE OUTPREFIX [ua]
const { chromium } = require('playwright'); const [url, id, zone, out] = process.argv.slice(2);
(async () => { const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 1280, height: 720 } }); const errs = []; p.on('pageerror', (e) => errs.push(e.message)); p.on('console', (m) => m.type() === 'error' && errs.push('console: ' + m.text().slice(0, 200)));
  await p.goto(url); await p.waitForFunction(() => typeof SPR !== 'undefined' && SPR.ready && APP.mode, null, { timeout: 180000 });
  await p.evaluate(() => { try { APP.fromGate(); } catch (_) {} }); await p.waitForTimeout(1200);
  await p.evaluate(([i, z]) => { window.__res = null; APP.mode = 'mission'; document.getElementById('smMission').hidden = false; if (!CRM) CRM = CRM_BOOT(SPRITE_META); CRM.start({ mission: i, zone: +z, name: 'Tester', done: (d) => (window.__res = d) }); }, [id, zone]);
  await p.waitForTimeout(3500); await p.screenshot({ path: out + '-0.png' });
  for (let k = 1; k <= 4; k++) { await p.keyboard.press('Enter'); await p.waitForTimeout(700); }
  await p.screenshot({ path: out + '-1.png' });
  for (let k = 2; k <= 4; k++) { await p.keyboard.down('ArrowRight'); await p.waitForTimeout(900); await p.keyboard.up('ArrowRight'); await p.keyboard.press('KeyZ'); await p.waitForTimeout(400); await p.keyboard.press('KeyE'); await p.waitForTimeout(1200); await p.screenshot({ path: out + '-' + k + '.png' }); }
  console.log(JSON.stringify(errs.slice(0, 6)), await p.evaluate(() => JSON.stringify(window.__res)));
  await b.close(); })();
