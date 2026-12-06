// a top-down mission in motion: walks each way, attacks, screenshots. usage: node tools/_crmtd.js URL RANGER ZONE OUT
const { chromium } = require('playwright'); const [url, id, zone, out] = process.argv.slice(2);
(async () => { const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 1280, height: 720 } }); const errs = []; p.on('pageerror', (e) => errs.push(e.message));
  await p.goto(url); await p.waitForFunction(() => typeof SPR !== 'undefined' && SPR.ready && APP.mode, null, { timeout: 180000 });
  await p.evaluate(() => { try { APP.fromGate(); } catch (_) {} }); await p.waitForTimeout(600);
  await p.evaluate(([i, z]) => { APP.mode = 'mission'; document.getElementById('smMission').hidden = false; if (!CRM) CRM = CRM_BOOT(SPRITE_META); CRM.start({ mission: i, zone: +z, name: 'T', done: () => {} }); }, [id, zone]);
  await p.waitForTimeout(2500); for (let k = 0; k < 10; k++) { await p.keyboard.press('Enter'); await p.waitForTimeout(250); }
  await p.keyboard.press('KeyZ'); await p.waitForTimeout(1500); let n = 0;
  for (const [key, ms] of [['ArrowDown', 500], ['ArrowLeft', 700], ['ArrowUp', 600], ['ArrowRight', 900]]) { await p.keyboard.down(key); await p.waitForTimeout(ms); await p.screenshot({ path: `${out}-${n++}.png` }); await p.keyboard.up(key); }
  await p.keyboard.down('KeyZ'); await p.waitForTimeout(250); await p.screenshot({ path: `${out}-${n++}.png` }); await p.keyboard.up('KeyZ'); await p.waitForTimeout(2500); await p.screenshot({ path: `${out}-${n++}.png` });
  console.log(await p.evaluate(() => CRM._probe("world.shooter.phase + ' ' + !!TDART[ranger.id] + ' ' + !!TDFLOOR[ranger.id] + ' d=' + (world.shooter.p && world.shooter.p._d)")), JSON.stringify(errs.slice(0, 4)));
  await b.close(); })();
