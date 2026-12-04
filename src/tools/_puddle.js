const { chromium } = require('playwright');
const out = process.argv[2] || '/tmp/pd';
(async () => { const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 1280, height: 720 } });
  await p.goto('http://localhost:8123/test.html?nomovie'); await p.waitForFunction(() => typeof SPR !== 'undefined' && SPR.ready && ['press', 'title'].includes(APP.mode), null, { timeout: 90000 });
  for (const [n, a, o, ax, ox, inp, k] of [['stream', 'cytoplasm', 'golgi', -2.2, 1.2, { special: true }, 70], ['stream2', 'cytoplasm', 'golgi', -2.2, 1.2, { special: true }, 95], ['acid', 'lysosome', 'golgi', -2.6, 0.3, { special: true, down: true }, 80], ['acid2', 'lysosome', 'golgi', -2.6, 0.3, { special: true, down: true }, 200], ['slick', 'smoother', 'golgi', -2.6, 2.5, { special: true, down: true }, 80], ['whirl', 'cytoplasm', 'golgi', -0.6, 1.2, { special: true, down: true }, 24]]) {
    await p.evaluate(([a, o, ax, ox, inp, k]) => { APP.gameMode = 'training'; APP.picks = [a, o]; APP.tower = null; APP.startFight('training'); const g = APP.game; g.skipIntro = true;
      for (let i = 0; i < 30; i++) g.step(); g._i3 = 1; g.phase = 'fight'; HUD.announce(''); const [A, O] = g.f; A.x = ax; O.x = ox; A.face = Math.sign(ox - ax); O.face = -A.face; A.set('idle'); O.set('idle'); A.hp = 50;
      let first = true; A.ctrl = { read() { const c = first ? Object.assign({}, inp) : {}; this.cur = c; this.pressed = first ? { special: true } : {}; first = false; return c; } }; O.ctrl = { read() { this.cur = {}; this.pressed = {}; return {}; } };
      for (let i = 0; i < k; i++) { g.step(); g.render(1 / 60); } APP.drawFight(1 / 60); HUD.update(g); HUD.announce(''); }, [a, o, ax, ox, inp, k]);
    await p.locator('#game').screenshot({ path: `${out}-${n}.png` }); }
  await b.close(); })();
