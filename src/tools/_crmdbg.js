const { chromium } = require('playwright'); const [url] = process.argv.slice(2);
(async () => { const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 1280, height: 720 } }); const errs = []; p.on('pageerror', (e) => errs.push(e.message));
  await p.goto(url); await p.waitForFunction(() => typeof SPR !== 'undefined' && SPR.ready && APP.mode, null, { timeout: 180000 });
  await p.evaluate(() => { APP.mode = 'mission'; document.getElementById('smMission').hidden = false; CRM = CRM_BOOT(SPRITE_META); CRM.start({ mission: 'rna', zone: 2, name: 'T', done: (d) => (window.__res = d) }); });
  await p.waitForTimeout(3000); for (let k = 0; k < 6; k++) { await p.keyboard.press('Enter'); await p.waitForTimeout(300); }
  await p.evaluate(() => CRM._probe(`world.cells.forEach(c => c.taken = true); world.mrna.delivered = true; world.arenas.forEach(a => {a.cleared = true; a.done=true;}); enemies.forEach(e=>e.hp=0); player.x = world.terminal.x`));
  for (let k = 0; k < 4; k++) { await p.waitForTimeout(500); console.log(await p.evaluate(() => CRM._probe(`JSON.stringify({mode, px: Math.round(player.x), tx: world.terminal.x, block: combatTerminalBlock(), arenas: world.arenas.map(a=>Object.keys(a).join(',')).slice(0,1), toast: $('toast').textContent})`))); await p.keyboard.press('KeyE'); }
  console.log(errs); await b.close(); })();
