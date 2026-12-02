const { chromium } = require('playwright');
(async () => { const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 1280, height: 720 } }); const errs = []; p.on('pageerror', (e) => errs.push(e.message));
  await p.goto('http://localhost:8123/mission/index.html?mission=dna&zone=0&name=Tom'); await p.waitForFunction(() => typeof mode !== 'undefined' && mode === 'dialog', null, { timeout: 60000 });
  await p.evaluate(() => { let n = 0; while (mode === 'dialog' && n++ < 50) { typing = null; nextLine(); } });
  console.log('card:', await p.evaluate(() => [world.shooter.phase, world.shooter.stage]));
  await p.evaluate(() => shooterPress(world.shooter, false)); await p.waitForTimeout(200);
  const t0 = Date.now(); let wrong = 0, toastSeen = [], phases = new Set();
  for (let i = 0; i < 2000; i++) {
    const r = await p.evaluate((wrong) => { const s = world.shooter; if (!s) return { end: 'no shooter' }; const out = { phase: s.phase, stage: s.stage, done: s.done };
      if (s.phase === 'fight') { const n = s.notes.filter((n) => !n.done && Math.abs(n.x - DNA_HIT) < 14)[0];
        if (n) { const doWrong = [6, 16, 26].includes(s.done) && wrong < 3 && !s._w?.[s.done]; if (doWrong) { (s._w = s._w || {})[s.done] = 1; s.def.hit(s, n.b); out.wrong = true; out.toast = !document.getElementById('toast').hidden ? document.getElementById('toast').textContent : ''; } else s.def.hit(s, DNA_PAIR[n.b]); } }
      return out; }, wrong);
    if (r.wrong) { wrong++; toastSeen.push(r.toast); } phases.add(r.stage + ':' + r.phase);
    if (r.phase === 'station' || r.end) { console.log('finished:', JSON.stringify(r), 'after', ((Date.now() - t0) / 1000).toFixed(1) + 's'); break; }
    await p.waitForTimeout(25); }
  console.log('stages/phases seen:', [...phases].join(', ')); console.log('wrong presses:', wrong, '| toast text right after each wrong press:', JSON.stringify(toastSeen));
  console.log('cells taken:', await p.evaluate(() => world.cells.map((c) => c && c.taken))); console.log('errors', errs.slice(0, 3)); await b.close(); })();
