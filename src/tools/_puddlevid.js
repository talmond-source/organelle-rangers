const { chromium } = require('playwright');
const out = process.argv[2] || '/tmp/pv';
(async () => { const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 1280, height: 720 } });
  await p.goto('http://localhost:8123/test.html?nomovie'); await p.waitForFunction(() => typeof SPR !== 'undefined' && SPR.ready && ['press', 'title'].includes(APP.mode), null, { timeout: 90000 });
  for (const [n, a, o, ax, ox, inp, k0, nf] of [['stream', 'cytoplasm', 'golgi', -2.2, 0.6, { special: true }, 8, 75], ['acid', 'lysosome', 'golgi', -2.6, 0.3, { special: true, down: true }, 8, 120], ['slick', 'smoother', 'golgi', -2.6, 2.5, { special: true, down: true }, 8, 60], ['whirl', 'cytoplasm', 'golgi', -0.6, 1.2, { special: true, down: true }, 4, 40]]) {
    await p.evaluate(([a, o, ax, ox, inp, k]) => { window.requestAnimationFrame = () => 0; APP.gameMode = 'training'; APP.picks = [a, o]; APP.tower = null; APP.startFight('training'); const g = APP.game; g.skipIntro = true;
      for (let i = 0; i < 30; i++) g.step(); g._i3 = 1; g.phase = 'fight'; const [A, O] = g.f; A.x = ax; O.x = ox; A.face = Math.sign(ox - ax); O.face = -A.face; A.set('idle'); O.set('idle'); A.hp = 50;
      let first = true; A.ctrl = { read() { const c = first ? Object.assign({}, inp) : {}; this.cur = c; this.pressed = first ? { special: true } : {}; first = false; return c; } }; O.ctrl = { read() { this.cur = {}; this.pressed = {}; return {}; } };
      for (let i = 0; i < k; i++) { g.step(); g.render(1 / 60); } HUD.announce(''); }, [a, o, ax, ox, inp, k0]);
    for (let f = 0; f < nf; f++) { await p.evaluate(() => { const g = APP.game; for (let i = 0; i < 2; i++) { g.step(); g.render(1 / 60); } APP.drawFight(1 / 60); HUD.update(g); HUD.announce(''); });
      await p.locator('#game').screenshot({ path: `${out}-${n}-${String(f).padStart(3, '0')}.png` }); } }
  await b.close(); })();
