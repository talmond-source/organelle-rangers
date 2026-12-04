// Versus with two simulated controllers: menu -> both players pick -> fight (each controller moves only its own Ranger) -> pause -> results.
// usage: node tools/_versus.js OUTDIR [touch]   (touch = phone held sideways, as when mirrored to a classroom display)
const { chromium } = require('playwright'); const fs = require('fs'); const [out, touch] = process.argv.slice(2);
(async () => { fs.mkdirSync(out, { recursive: true }); const b = await chromium.launch();
  const p = await b.newPage(touch ? { viewport: { width: 844, height: 390 }, isMobile: true, hasTouch: true, deviceScaleFactor: 2 } : { viewport: { width: 1280, height: 720 } });
  const errs = []; p.on('pageerror', (e) => errs.push(e.message));
  await p.addInitScript(() => { const mk = (i) => ({ index: i, id: 'Xbox Wireless Controller ' + (i + 1), connected: true, mapping: 'standard', timestamp: 0, buttons: Array.from({ length: 17 }, () => ({ pressed: false, value: 0 })), axes: [0, 0, 0, 0] });
    window.__pads = [mk(0), mk(1)]; navigator.getGamepads = () => window.__pads; });
  const B = { A: 0, B: 1, X: 2, Y: 3, START: 9, UP: 12, DOWN: 13, LEFT: 14, RIGHT: 15 };
  const set = (pad, k, on) => p.evaluate(([pad, i, on]) => { const x = window.__pads[pad].buttons[i]; x.pressed = on; x.value = on ? 1 : 0; }, [pad, B[k], on]);
  const tap = async (pad, k, n = 1) => { for (let i = 0; i < n; i++) { await set(pad, k, true); await p.waitForTimeout(90); await set(pad, k, false); await p.waitForTimeout(110); } };
  const ev = (f) => p.evaluate(f); const log = {};
  await p.goto('http://localhost:8123/test.html?nomovie&versus' + (touch ? '&touch' : '')); await p.waitForFunction(() => typeof SPR !== 'undefined' && SPR.ready && APP.mode === 'press', null, { timeout: 120000 });
  for (let i = 0; i < 10 && (await ev(() => APP.mode)) !== 'title'; i++) { await tap(0, 'A'); await p.waitForTimeout(400); }
  log.menu = await ev(() => [...document.querySelectorAll('#mainList .mbtn:not([hidden])')].map((x) => x.dataset.go));
  const n = log.menu.indexOf('versus'); await tap(0, 'DOWN', n); await p.waitForTimeout(150); await p.screenshot({ path: out + '/1-menu.png' }); await tap(0, 'A'); await p.waitForFunction(() => APP.mode === 'select', null, { timeout: 8000 }).catch(() => {}); await p.waitForTimeout(300);
  log.afterMenu = await ev(() => [APP.mode, APP.gameMode]);
  await tap(1, 'A'); await p.waitForTimeout(300); log.p2joined = await ev(() => [PAD.p2(), APP.locked.slice()]);
  await tap(1, 'RIGHT', 3); await tap(0, 'RIGHT', 5); await p.waitForTimeout(200); await p.screenshot({ path: out + '/2-select.png' });
  await tap(1, 'A'); await p.waitForTimeout(200); await tap(1, 'B'); log.p2unlock = await ev(() => APP.locked.slice()); await tap(1, 'A');
  await tap(0, 'A'); log.picks = await ev(() => [ROSTER[APP.cursor[0]].id, ROSTER[APP.cursor[1]].id]);
  await p.waitForFunction(() => APP.mode === 'fight' && APP.game && APP.game.phase === 'fight', null, { timeout: 30000 }).catch(async () => { console.log(JSON.stringify({ log, errs, st: await ev(() => [APP.mode, APP.gameMode, APP.locked, APP.cursor, PAD.p2(), APP._vsGo]) })); process.exit(1); }); await p.waitForTimeout(400);
  const pos = () => ev(() => APP.game.f.map((f) => +f.x.toFixed(2)));
  const x0 = await pos(); await set(1, 'LEFT', true); await p.waitForTimeout(700); await set(1, 'LEFT', false); const x1 = await pos();
  await set(0, 'RIGHT', true); await p.waitForTimeout(500); await set(0, 'RIGHT', false); const x2 = await pos(); log.moves = { x0, afterP2Left: x1, afterP1Right: x2 };
  await set(1, 'X', true); await p.waitForTimeout(60); await set(1, 'X', false); await p.waitForTimeout(150); log.p2special = await ev(() => [APP.game.f[1].state, APP.game.f[1].move && APP.game.f[1].move.name]);
  await p.waitForTimeout(800); await tap(0, 'A'); await p.waitForTimeout(60); log.p1attack = await ev(() => [APP.game.f[0].state, APP.game.f[0].move && APP.game.f[0].move.name]);
  await p.screenshot({ path: out + '/3-fight.png' });
  await tap(1, 'START'); await p.waitForTimeout(250); log.p2pause = await ev(() => APP.mode); await tap(0, 'B'); await p.waitForTimeout(250); log.resumed = await ev(() => APP.mode);
  log.pad = await ev(() => [document.body.classList.contains('pad'), getComputedStyle(document.getElementById('pad') || document.body).display]);
  await ev(() => { const g = APP.game; const v = g.f[1]; for (let i = 0; i < 6 && g.phase !== 'over'; i++) { g.damage(v, v.hp + 1, g.f[0]); for (let k = 0; k < 400 && g.phase !== 'over' && v.state !== 'idle'; k++) {} } });
  await p.waitForFunction(() => APP.mode === 'results', null, { timeout: 60000 }).catch(() => errs.push('no results'));
  log.results = await ev(() => [document.getElementById('resT').textContent, [...document.querySelectorAll('#resList .mbtn')].map((x) => x.textContent)]);
  await p.screenshot({ path: out + '/4-results.png' }); console.log(JSON.stringify({ log, errs }, null, 0)); await b.close(); })();
