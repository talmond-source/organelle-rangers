// gRNA Grapple preview frames: CRISPR throws, the strand flies, wraps the opponent, then snaps apart
const { chromium } = require('playwright'); const out = process.argv[2] || '/tmp/gv';
(async () => { const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 1280, height: 720 } }); const errs = []; p.on('pageerror', (e) => errs.push(e.message));
  await p.goto('http://localhost:8123/' + (process.argv[3] || 'test.html') + '?nomovie'); await p.waitForFunction(() => typeof SPR !== 'undefined' && SPR.ready && ['press', 'title'].includes(APP.mode), null, { timeout: 120000 });
  const info = await p.evaluate(() => { window.requestAnimationFrame = () => 0; APP.gameMode = 'arcade'; APP.picks = ['crispr', 'golgi']; APP.tower = null; APP.startFight(1); const g = APP.game; g.skipIntro = true;
    for (let i = 0; i < 30; i++) g.step(); g._i3 = 1; g.phase = 'fight'; const [A, O] = g.f; A.x = -2.4; O.x = 1.6; A.face = 1; O.face = -1; A.set('idle'); O.set('idle');
    let n = 0; A.ctrl = { read() { const c = n === 0 ? { special: true, down: true } : {}; this.cur = c; this.pressed = n === 0 ? { special: true } : {}; n++; return c; } }; O.ctrl = { read() { this.cur = {}; this.pressed = {}; return {}; } };
    return A.kit.moves.down.name; });
  let wrapped = 0, hp0 = await p.evaluate(() => APP.game.f[1].hp);
  for (let f = 0; f < 75; f++) { const st = await p.evaluate(() => { const g = APP.game; for (let i = 0; i < 2; i++) { g.step(); g.render(1 / 60); } APP.drawFight(1 / 60); HUD.announce(''); return [g.f[1].buff.grna || 0, g.f[1].state]; });
    if (st[0] > 0) wrapped++; await p.locator('#game').screenshot({ path: `${out}-${String(f).padStart(3, '0')}.png` }); }
  const hp1 = await p.evaluate(() => APP.game.f[1].hp); console.log(JSON.stringify({ info, wrappedFrames: wrapped, dmg: hp0 - hp1, errs })); await b.close(); })();
