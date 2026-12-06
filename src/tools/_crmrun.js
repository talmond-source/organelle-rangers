// play a native mission through to the end the quick way (stage clears are forced; the bio-scan is answered).
// usage: node tools/_crmrun.js URL RANGER ZONE OUTPREFIX
const { chromium } = require('playwright'); const [url, id, zone, out] = process.argv.slice(2);
(async () => { const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 1280, height: 720 } }); const errs = []; p.on('pageerror', (e) => errs.push(e.message));
  await p.goto(url); await p.waitForFunction(() => typeof SPR !== 'undefined' && SPR.ready && APP.mode, null, { timeout: 180000 });
  await p.evaluate(() => { try { APP.fromGate(); } catch (_) {} }); await p.waitForTimeout(800);
  await p.evaluate(([i, z]) => { window.__res = null; APP.mode = 'mission'; document.getElementById('smMission').hidden = false; if (!CRM) CRM = CRM_BOOT(SPRITE_META); CRM.start({ mission: i, zone: +z, name: 'Tester', done: (d) => (window.__res = d) }); }, [id, zone]);
  await p.waitForTimeout(3000); const P = (c) => p.evaluate((c) => CRM._probe(c), c); let shots = 0, last = '';
  for (let k = 0; k < 90 && !(await p.evaluate(() => !!window.__res)); k++) {
    const st = await P(`mode + '|' + (world.shooter ? world.shooter.phase : '-') + '|' + (activeQuestion && !activeQuestion.solved ? 'q' : '') + '|' + (!$('overlay').hidden ? $('modalTag').textContent : '')`);
    if (st !== last) { console.log(k, st); last = st; }
    const fin = await P(`world.fin ? world.fin.phase : ''`);
    if (fin && st.startsWith('play')) { if (fin !== last + 'fin') console.log(k, 'boss', fin);
      await P(`(() => { const f = world.fin, B = BOSSES[ranger.id] || BOSSES.finale; if ((f.phase === 'type1' || f.phase === 'type2') && B.strand) { while (f.phase === 'type1' || f.phase === 'type2') B.enter(PAIR_RNA[B.strand()[f.typed.length]]); } if (f.phase === 'battle') { f.killed = 99; enemies.forEach(e => e.hp = 0); } return 1; })()`);
      if (fin === 'battle') { await P(`(player.x = world.length - 20, 1)`); await p.keyboard.press('KeyE'); } }
    if (!fin && st.startsWith('play')) await P(`(() => { const e = enemies[0]; if (world.boss && e && e.dragon && !world.cleared && BOSSES[ranger.id] && BOSSES[ranger.id].startClash) { if (!world.clash) { world.shieldUnlocked = true; BOSSES[ranger.id].startClash(e); } if (!world.clash.won) { world.clash.k = 1; world.clash.won = .01; } } return 1; })()`);
    if (st.startsWith('dialog')) await p.keyboard.press('Enter');
    else if (st.includes('|q|')) { if (shots++ < 1) await p.screenshot({ path: out + '-q.png' }); await P(`(() => { const q = activeQuestion; $('answers').children[q.order.indexOf(q.q.a)].click(); })()`); await p.waitForTimeout(700); await P(`(() => { const b = $('scanContinue'); b && b.offsetParent && b.click(); })()`); }
    else if (st.includes('MISSION COMPLETE')) { await p.screenshot({ path: out + '-end.png' }); await P(`$('modalActions').querySelector('button').click()`); }
    else if (st.includes('|card|')) await p.keyboard.press('KeyZ');
    else if (st.includes('|build|')) await P(`world.shooter.build.done || (world.shooter.build.done = .01)`);
    else if (st.includes('|fight|')) await P(`shooterStageClear(world.shooter)`);
    else if (st.includes('|station|')) await p.keyboard.press('KeyE');
    else if (st.startsWith('play|-')) await P(`(world.cells.forEach(c => c.taken = true), world.arenas.forEach(a => { a.cleared = a.done = true; }), enemies.forEach(e => e.hp = 0), player.x = world.terminal.done ? world.length - 20 : world.terminal.x, 1)`), await p.keyboard.press('KeyE');
    else { const c = await P(`(() => { const b = $('scanContinue'); if (b && b.offsetParent) { b.click(); return 1; } const a = $('modalActions')?.querySelector('button'); if (!$('overlay').hidden && a) { a.click(); return 2; } return 0; })()`); }
    await p.waitForTimeout(800);
  }
  console.log('RESULT', JSON.stringify(await p.evaluate(() => window.__res)), JSON.stringify(errs.slice(0, 5)));
  await b.close(); })();
