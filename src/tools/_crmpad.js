// a simulated controller in a native mission. usage: node tools/_crmpad.js URL RANGER ZONE OUT
const { chromium } = require('playwright'); const [url, id, zone, out] = process.argv.slice(2);
(async () => { const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 1280, height: 720 } }); const errs = []; p.on('pageerror', (e) => errs.push(e.message));
  await p.goto(url); await p.waitForFunction(() => typeof SPR !== 'undefined' && SPR.ready && APP.mode, null, { timeout: 180000 });
  await p.evaluate(() => { try { APP.fromGate(); } catch (_) {} }); await p.waitForTimeout(800);
  await p.evaluate(([i, z]) => { APP.mode = 'mission'; document.getElementById('smMission').hidden = false; if (!CRM) CRM = CRM_BOOT(SPRITE_META); CRM.start({ mission: i, zone: +z, name: 'Tester', done: () => {} }); }, [id, zone]);
  await p.waitForTimeout(3000);
  const P = (c) => p.evaluate((c) => CRM._probe(c), c);
  await P(`(window.__gp = { connected: true, index: 0, id: 'fake', buttons: Array.from({ length: 17 }, () => ({ pressed: false, value: 0 })), axes: [0, 0, 0, 0] }, PADUI.fake = window.__gp, 1)`);
  const press = async (i, ms = 120) => { await P(`(__gp.buttons[${i}].pressed = true, 1)`); await p.waitForTimeout(ms); await P(`(__gp.buttons[${i}].pressed = false, 1)`); await p.waitForTimeout(150); };
  const st = () => P(`mode + ' talk:' + !$('speech').hidden + ' ' + (world.shooter ? world.shooter.phase + ' sel ' + (world.shooter.build ? world.shooter.build.sel + ' pos ' + world.shooter.build.pos + ' wrong ' + world.shooter.build.wrong : '') : '') + ' x ' + Math.round(player.x) + ' panel ' + ($('padControls').textContent.slice(0, 60))`);
  console.log('start', await st());
  for (let k = 0; k < 8; k++) await press(0); console.log('after A x8', await st());
  await press(15); await press(15); console.log('right x2', await st());
  await press(0); console.log('A', await st());
  await P(`(__gp.buttons[15].pressed = true, 1)`); await p.waitForTimeout(1200); await P(`(__gp.buttons[15].pressed = false, 1)`); console.log('hold right', await st());
  await p.screenshot({ path: out + '-pad.png' }); console.log(JSON.stringify(errs.slice(0, 5))); await b.close(); })();
