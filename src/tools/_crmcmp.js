// side by side: the native mission vs the old mission page at the same moments.
// usage: node tools/_crmcmp.js BASEURL RANGER ZONE OUTPREFIX   (BASEURL = folder holding test.html and mission/)
const { chromium } = require('playwright'); const [base, id, zone, out] = process.argv.slice(2);
const beats = async (p, tag, probe) => {
  await p.waitForTimeout(3000); await p.screenshot({ path: `${out}-${tag}-0talk.png` });
  for (let k = 0; k < 8; k++) { await p.keyboard.press('Enter'); await p.waitForTimeout(350); }
  await p.waitForTimeout(600); await p.screenshot({ path: `${out}-${tag}-1start.png` });
  await p.keyboard.press('KeyZ'); await p.waitForTimeout(1500);
  for (let k = 0; k < 10; k++) { await p.keyboard.press(k % 2 ? 'ArrowLeft' : 'ArrowRight'); await p.keyboard.press('KeyZ'); await p.waitForTimeout(300); }
  await p.screenshot({ path: `${out}-${tag}-2play.png` });
  for (let k = 0; k < 12; k++) { await p.keyboard.press(['ArrowUp', 'ArrowDown', 'KeyZ', 'KeyE'][k % 4]); await p.waitForTimeout(350); }
  await p.screenshot({ path: `${out}-${tag}-3play.png` });
  if (probe) console.log(tag, await p.evaluate(probe).catch((e) => 'probe err ' + e.message));
};
(async () => { const b = await chromium.launch(); const errs = [];
  const p = await b.newPage({ viewport: { width: 1280, height: 720 } }); p.on('pageerror', (e) => errs.push('native: ' + e.message));
  await p.goto(base + '/test.html'); await p.waitForFunction(() => typeof SPR !== 'undefined' && SPR.ready && APP.mode, null, { timeout: 180000 });
  await p.evaluate(() => { try { APP.fromGate(); } catch (_) {} }); await p.waitForTimeout(800);
  await p.evaluate(([i, z]) => { APP.mode = 'mission'; document.getElementById('smMission').hidden = false; if (!CRM) CRM = CRM_BOOT(SPRITE_META); CRM.start({ mission: i, zone: +z, name: 'Tester', done: () => {} }); }, [id, zone]);
  await beats(p, 'new', () => CRM._probe(`mode + ' ' + (world.shooter ? world.shooter.phase + ' ammo ' + world.shooter.ammo : '')`));
  const q = await b.newPage({ viewport: { width: 1280, height: 720 } }); q.on('pageerror', (e) => errs.push('old: ' + e.message));
  await q.goto(`${base}/mission/index.html?mission=${id}&zone=${zone}&name=Tester`); await q.waitForTimeout(1500); await q.mouse.click(640, 360);
  await beats(q, 'old');
  console.log(JSON.stringify(errs.slice(0, 6))); await b.close(); })();
