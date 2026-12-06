// shooter fight phase, native vs old page. usage: node tools/_crmfight.js BASEURL RANGER ZONE OUT
const { chromium } = require('playwright'); const [base, id, zone, out] = process.argv.slice(2);
const play = async (p, run, tag) => { for (let k = 0; k < 8; k++) { await p.keyboard.press('Enter'); await p.waitForTimeout(300); }
  await p.keyboard.press('KeyZ'); await p.waitForTimeout(800); await run(`world.shooter.build && (world.shooter.build.done = .01)`); await p.waitForTimeout(4500);
  for (let k = 0; k < 6; k++) { await p.keyboard.down(k < 3 ? 'ArrowLeft' : 'ArrowRight'); await p.waitForTimeout(250); await p.keyboard.up(k < 3 ? 'ArrowLeft' : 'ArrowRight'); await p.keyboard.press('KeyZ'); await p.waitForTimeout(120); }
  await p.screenshot({ path: `${out}-${tag}-fight.png` }); console.log(tag, await run(`world.shooter.phase + ' ammo ' + world.shooter.ammo + ' targets ' + world.shooter.targets.filter(t => t.hp > 0).length`)); };
(async () => { const b = await chromium.launch(); const errs = [];
  const p = await b.newPage({ viewport: { width: 1280, height: 720 } }); p.on('pageerror', (e) => errs.push('native: ' + e.message));
  await p.goto(base + '/test.html'); await p.waitForFunction(() => typeof SPR !== 'undefined' && SPR.ready && APP.mode, null, { timeout: 180000 });
  await p.evaluate(() => { try { APP.fromGate(); } catch (_) {} }); await p.waitForTimeout(800);
  await p.evaluate(([i, z]) => { APP.mode = 'mission'; document.getElementById('smMission').hidden = false; if (!CRM) CRM = CRM_BOOT(SPRITE_META); CRM.start({ mission: i, zone: +z, name: 'Tester', done: () => {} }); }, [id, zone]);
  await p.waitForTimeout(3000); await play(p, (c) => p.evaluate((c) => CRM._probe(c), c), 'new');
  const q = await b.newPage({ viewport: { width: 1280, height: 720 } }); q.on('pageerror', (e) => errs.push('old: ' + e.message));
  await q.goto(`${base}/mission/index.html?mission=${id}&zone=${zone}&name=Tester`); await q.waitForTimeout(4000); await q.mouse.click(640, 360);
  await play(q, (c) => q.evaluate((c) => eval(c), c), 'old');
  console.log(JSON.stringify(errs.slice(0, 6))); await b.close(); })();
