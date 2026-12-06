// a moved mission on a phone (portrait or landscape). usage: node tools/_crmtouch.js URL RANGER ZONE OUTPREFIX [land]
const { chromium, devices } = require('playwright'); const [url, id, zone, out, land] = process.argv.slice(2);
(async () => { const b = await chromium.launch(); const d = devices['iPhone 13']; const vp = land ? { width: d.viewport.height, height: d.viewport.width } : d.viewport;
  const ctx = await b.newContext({ ...d, viewport: vp }); const p = await ctx.newPage(); const errs = []; p.on('pageerror', (e) => errs.push(e.message));
  await p.goto(url); await p.waitForFunction(() => typeof SPR !== 'undefined' && SPR.ready && APP.mode, null, { timeout: 180000 });
  await p.evaluate(() => { try { APP.fromGate(); } catch (_) {} }); await p.waitForTimeout(800);
  await p.evaluate(([i, z]) => { window.__res = null; APP.mode = 'mission'; document.getElementById('smMission').hidden = false; if (!CRM) CRM = CRM_BOOT(SPRITE_META); CRM.start({ mission: i, zone: +z, name: 'T', done: (r) => (window.__res = r) }); }, [id, zone]);
  await p.waitForTimeout(3000); await p.screenshot({ path: out + '-talk.png' }); console.log('talk', await p.evaluate(() => [document.getElementById('crm').className, document.getElementById('crm-speech').hidden, getComputedStyle(document.getElementById('crm-mobile')).display]));
  for (let k = 0; k < 6; k++) { const v = await p.evaluate(() => !document.getElementById('crm-speech').hidden); if (!v) break; await p.tap('#crm-next'); await p.waitForTimeout(400); }
  await p.tap('#crm-game'); await p.waitForTimeout(600);
  const bx = await p.evaluate(() => { const r = document.querySelector('#crm-dpad .dr').getBoundingClientRect(); return [r.x + r.width / 2, r.y + r.height / 2, TOUCH, document.getElementById('crm').className]; });
  await p.screenshot({ path: out + '-play.png' });
  await p.evaluate(() => CRM._probe(`world.shooter ? shooterStageClear(world.shooter) : (world.cells.forEach(c => c.taken = true), world.mrna && (world.mrna.delivered = true), world.arenas.forEach(a => { a.cleared = a.done = true; }), enemies.forEach(e => e.hp = 0), player.x = world.terminal.x, terminal())`));
  await p.waitForTimeout(1500); await p.evaluate(() => CRM._probe(`world.shooter && world.shooter.phase === 'station' && openMissionPuzzle()`)); await p.waitForTimeout(1200); await p.screenshot({ path: out + '-q.png' });
  console.log(JSON.stringify(bx), JSON.stringify(errs.slice(0, 4))); await b.close(); })();
