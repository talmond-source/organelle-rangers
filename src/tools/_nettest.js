// Two linked "phones" in two browser pages (net.js loopback over a BroadcastChannel): host/join, both pick, a fight
// with random button mashing on both sides at different frame rates, lag/jitter/loss; checks both pages stay identical,
// then rematch, then one side leaves. usage: node tools/_nettest.js [lagMs] [jitterMs] [loss] [seconds] [throttleB]
const { chromium } = require('playwright');
const [lag = 30, jit = 25, loss = 0.1, secs = 25, thr = 3] = process.argv.slice(2, 7).map(Number); const PA = process.argv[7] || 'crispr', PB = process.argv[8] || 'lysosome', QUICK = process.argv[9] !== 'full';
(async () => { const b = await chromium.launch(); const ctx = await b.newContext({ viewport: { width: 960, height: 540 } }); const out = {}, errs = [];
  const url = `http://localhost:8123/test.html?nomovie&nettest&lag=${lag}&jitter=${jit}&loss=${loss}&keepgoing${QUICK ? '&quick' : ''}${process.argv[10] === 'mega' ? '&mega' : ''}`;
  const A = await ctx.newPage(), B = await ctx.newPage(); for (const [n, p] of [['A', A], ['B', B]]) { p.on('pageerror', (e) => errs.push(n + ': ' + e.message)); p.on('console', (m) => { if (m.text().startsWith('NET')) errs.push(n + ': ' + m.text()); }); }
  for (const p of [A, B]) { await p.goto(url); await p.waitForFunction(() => typeof SPR !== 'undefined' && SPR.ready && ['press', 'title'].includes(APP.mode), null, { timeout: 120000 }); await p.evaluate(() => { const ch = new BroadcastChannel('or3-nettest'); ch.onmessage = ({ data }) => { if (data.k === 'msg' && data.m.t !== 'in' && data.m.t !== 'sm') (window.__seen = window.__seen || []).push(data.m.t + (data.m.t === 'pk' ? data.m.i + ':' + data.m.l : '')); }; const ts = APP.toSelect.bind(APP); APP.toSelect = () => { (window.__seen = window.__seen || []).push('toSelect'); ts(); }; APP.toTitle(); APP.toMulti(); APP.multiGo('link'); }); }
  out.multiHasNearby = await A.evaluate(() => !document.querySelector('#multiList [data-m="link"]').hidden);
  await A.evaluate(() => NET.go('host')); await B.evaluate(() => NET.go('join'));
  await B.waitForFunction(() => document.querySelectorAll('#linkList [data-l^="room:"]').length > 0, null, { timeout: 10000 });
  out.code = await A.evaluate(() => NET._s.code); out.roomSeen = await B.evaluate(() => document.querySelector('#linkList [data-l^="room:"]').textContent);
  await B.click('#linkList [data-l^="room:"]');
  for (const p of [A, B]) await p.waitForFunction(() => APP.mode === 'select' && APP.gameMode === 'link', null, { timeout: 10000 });
  const pick = (p, id) => p.evaluate((id) => { APP.cursor[0] = ROSTER.findIndex((r) => r.id === id); APP.drawSel(); APP.lockPick(0); }, id);
  await pick(A, PA); await B.waitForTimeout(400); out.Bsees = await B.evaluate(() => [ROSTER[APP.cursor[1]].id, APP.locked[1]]); await pick(B, PB);
  await A.waitForTimeout(2000); const dbg = await Promise.all([A, B].map((p) => p.evaluate(() => ({ seen: window.__seen, mode: APP.mode, gm: APP.gameMode, locked: APP.locked, cur: APP.cursor, role: NET.role, on: NET.on, st: NET._s.status, match: NET._s.match })))); if (dbg.some((x) => x.mode !== 'fight')) { console.log(JSON.stringify({ out, dbg, errs })); process.exit(1); }
  out.picks = await Promise.all([A, B].map((p) => p.evaluate(() => [APP.picks.join('/'), APP.lastStage, NET.slot])));
  // page B runs slower (CPU throttled) so the two pages don't share a frame rate
  const cdp = await ctx.newCDPSession(B); await cdp.send('Emulation.setCPUThrottlingRate', { rate: thr });
  // button mashing: each page presses its own random buttons
  const mash = (p, seed) => p.evaluate((seed) => { let s = seed; const r = () => ((s = (s * 1103515245 + 12345) & 0x7fffffff) / 0x7fffffff); const keys = ['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown', 'KeyZ', 'KeyX', 'Space', 'PadSpecial'];
    window.__mash = setInterval(() => { for (const k of keys) { if (r() < 0.18) KEYS.add(k); else if (r() < 0.5) KEYS.delete(k); } }, 90); }, seed);
  for (const p of [A, B]) await p.evaluate(() => { const g = APP.game, sc = g.startCine.bind(g); g.startCine = (...a) => { window.__cines = (window.__cines || 0) + 1; return sc(...a); }; if (!location.search.includes('mega')) g.f.forEach((f) => (f.meter = 0)); });
  await mash(A, 7); await mash(B, 99);
  const t0 = Date.now(); let phases = new Set();
  while (Date.now() - t0 < secs * 1000) { await A.waitForTimeout(1000); const st = await Promise.all([A, B].map((p) => p.evaluate(() => [APP.mode, NET._s.frame, NET._s.desyncs]))); st.forEach((x) => phases.add(x[0]));
    if (st.every((x) => x[0] === 'results')) break; }
  for (const p of [A, B]) await p.evaluate(() => { clearInterval(window.__mash); KEYS.clear(); });
  const fin = await Promise.all([A, B].map((p) => p.evaluate(() => ({ cines: window.__cines || 0, mode: APP.mode, frame: NET._s.frame, desyncs: NET._s.desyncs, hp: APP.game && APP.game.f.map((f) => +f.hp.toFixed(3)), winner: APP.game && APP.game.result && APP.game.result.winner, resT: document.getElementById('resT').textContent }))));
  out.fight = fin; out.modesSeen = [...phases];
  await cdp.send('Emulation.setCPUThrottlingRate', { rate: 1 });
  // rematch: both press it
  if (fin.every((x) => x.mode === 'results')) { await A.evaluate(() => APP.resGo('again')); await A.waitForTimeout(300); out.Await = await A.evaluate(() => document.getElementById('resP').textContent); await B.evaluate(() => APP.resGo('again'));
    for (const p of [A, B]) await p.waitForFunction(() => APP.mode === 'fight' && NET._s.match === 2, null, { timeout: 10000 }).catch(() => errs.push('no rematch'));
    out.rematch = await Promise.all([A, B].map((p) => p.evaluate(() => [APP.mode, NET._s.match, APP.picks.join('/')]))); }
  // pause on A pauses B
  await A.waitForTimeout(800); await A.evaluate(() => APP.pause(true)); await B.waitForTimeout(500); out.pause = await Promise.all([A, B].map((p) => p.evaluate(() => APP.mode)));
  await B.evaluate(() => APP.pause(false)); await A.waitForTimeout(500); out.resume = await Promise.all([A, B].map((p) => p.evaluate(() => APP.mode)));
  // B quits to the main menu: A is told
  await B.evaluate(() => { APP.pause(true); APP.pauseGo('menu'); }); await A.waitForTimeout(1200);
  out.afterLeave = await Promise.all([A, B].map((p) => p.evaluate(() => [APP.mode, NET._s.status, document.getElementById('linkT') && document.getElementById('linkT').textContent, NET.on])));
  console.log(JSON.stringify({ out, errs: errs.slice(0, 12) }, null, 1)); await b.close(); })();
