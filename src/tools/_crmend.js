// finish a moved mission end to end (skips the gameplay, answers the bio-scan, follows the ending back to the story).
// usage: node tools/_crmend.js URL RANGER ZONE OUTPREFIX
const { chromium } = require('playwright'); const [url, id, zone, out] = process.argv.slice(2);
(async () => { const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 1280, height: 720 } }); const errs = []; p.on('pageerror', (e) => errs.push(e.message));
  await p.goto(url); await p.waitForFunction(() => typeof SPR !== 'undefined' && SPR.ready && APP.mode, null, { timeout: 180000 });
  await p.evaluate(() => { try { APP.fromGate(); } catch (_) {} }); await p.waitForTimeout(1000);
  await p.evaluate(([i, z]) => { window.__res = null; APP.mode = 'mission'; document.getElementById('smMission').hidden = false; if (!CRM) CRM = CRM_BOOT(SPRITE_META); CRM.start({ mission: i, zone: +z, name: 'Tester', done: (d) => (window.__res = d) }); }, [id, zone]);
  await p.waitForTimeout(3000); for (let k = 0; k < 6; k++) { await p.keyboard.press('Enter'); await p.waitForTimeout(400); }
  const r1 = await p.evaluate(() => CRM._probe(`(world.shooter ? (shooterStageClear(world.shooter), 'stage') : (world.cells.forEach(c => c.taken = true), world.mrna && (world.mrna.delivered = true), world.arenas.forEach(a => a.cleared = true), player.x = world.terminal.x, 'cells')) + ' ' + mode`));
  await p.waitForTimeout(2500); await p.screenshot({ path: out + '-a.png' });
  for (let k = 0; k < 12; k++) { const st = await p.evaluate(() => CRM._probe(`mode + '|' + (activeQuestion && !activeQuestion.solved ? 'q' : '') + '|' + !$('overlay').hidden + '|' + (world.shooter ? world.shooter.phase : '')`)); 
    if (st.startsWith('play') && !st.includes('station')) { await p.evaluate(() => CRM._probe(`world.shooter || (world.cells.forEach(c => c.taken = true), world.mrna && (world.mrna.delivered = true), world.arenas.forEach(a => { a.cleared = a.done = true; }), enemies.forEach(e => e.hp = 0), player.x = world.terminal.done ? world.length - 20 : world.terminal.x)`)); await p.keyboard.press('KeyE'); await p.waitForTimeout(600); }
    if (st.includes('|q|')) { await p.screenshot({ path: out + '-q.png' }); await p.evaluate(() => CRM._probe(`(() => { const q = activeQuestion; const n = q.order.indexOf(q.q.a); $('answers').children[n].click(); })()`)); await p.waitForTimeout(900); await p.screenshot({ path: out + '-q2.png' }); }
    await p.evaluate(() => CRM._probe(`(() => { const b = $('scanContinue'); if (b && b.offsetParent) b.click(); else if (world.shooter && world.shooter.phase === 'station') openMissionPuzzle(); })()`)); await p.waitForTimeout(900);
    console.log('state', st, await p.evaluate(() => CRM._probe(`mode + ' ' + $('modalTag').textContent + ' ' + zone`)));
    if (await p.evaluate(() => !!window.__res)) break;
    const done = await p.evaluate(() => CRM._probe(`$('modalTag').textContent`)); if (done === 'MISSION COMPLETE') { await p.screenshot({ path: out + '-end.png' }); await p.evaluate(() => CRM._probe(`$('modalActions').querySelector('button').click()`)); await p.waitForTimeout(500); }
  }
  console.log(r1, JSON.stringify(errs.slice(0, 5)), await p.evaluate(() => JSON.stringify(window.__res)));
  await b.close(); })();
