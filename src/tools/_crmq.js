// open one bio-scan question of a native mission and screenshot it. usage: node tools/_crmq.js URL RANGER ZONE INDEX OUT
const { chromium } = require('playwright'); const [url, id, zone, idx, out] = process.argv.slice(2);
(async () => { const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 1280, height: 720 } });
  await p.goto(url); await p.waitForFunction(() => typeof SPR !== 'undefined' && SPR.ready && APP.mode, null, { timeout: 180000 });
  await p.evaluate(() => { try { APP.fromGate(); } catch (_) {} }); await p.waitForTimeout(500);
  await p.evaluate(([i, z]) => { APP.mode = 'mission'; document.getElementById('smMission').hidden = false; if (!CRM) CRM = CRM_BOOT(SPRITE_META); CRM.start({ mission: i, zone: +z, name: 'T', done: () => {} }); }, [id, zone]);
  await p.waitForTimeout(2500); console.log(await p.evaluate((n) => CRM._probe(`(askQuestion(${n}, () => {}), MISSION_ART[ranger.id + '-${n}'] + ' -> ' + !!QUIZ_ART[MISSION_ART[ranger.id + '-${n}']])`), idx));
  await p.waitForTimeout(1200); await p.screenshot({ path: out }); await b.close(); })();
