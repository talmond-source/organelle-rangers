// the Finale (nucleus zone 3): the dragon fight and the beam clash. usage: node tools/_crmfinale.js URL OUT
const { chromium } = require('playwright'); const [url, out] = process.argv.slice(2);
(async () => { const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 1280, height: 720 } }); const errs = []; p.on('pageerror', (e) => errs.push(e.message));
  await p.goto(url); await p.waitForFunction(() => typeof SPR !== 'undefined' && SPR.ready && APP.mode, null, { timeout: 180000 });
  await p.evaluate(() => { try { APP.fromGate(); } catch (_) {} }); await p.waitForTimeout(600);
  await p.evaluate(() => { APP.mode = 'mission'; document.getElementById('smMission').hidden = false; if (!CRM) CRM = CRM_BOOT(SPRITE_META); CRM.start({ mission: 'nucleus', zone: 3, name: 'T', done: () => {} }); });
  const P = (c) => p.evaluate((c) => CRM._probe(c), c);
  await p.waitForTimeout(2500); await p.screenshot({ path: out + '-0.png' }); for (let k = 0; k < 10; k++) { await p.keyboard.press('Enter'); await p.waitForTimeout(300); }
  await p.waitForTimeout(3500); await p.screenshot({ path: out + '-1.png' });
  await p.keyboard.down('ArrowRight'); await p.waitForTimeout(800); await p.keyboard.up('ArrowRight'); await p.keyboard.press('KeyZ'); await p.waitForTimeout(2500); await p.screenshot({ path: out + '-2.png' });
  await P(`(world.shieldUnlocked = true, BOSSES[ranger.id].startClash(enemies[0]), 1)`); await p.waitForTimeout(1500); await p.screenshot({ path: out + '-3.png' });
  console.log(JSON.stringify(errs.slice(0, 4))); await b.close(); })();
