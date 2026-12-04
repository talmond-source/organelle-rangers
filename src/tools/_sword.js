// CRISPR Cas9 Slasher in a normal (non-story) fight: does the scissor-sword sheet show?
const { chromium } = require('playwright'); const out = process.argv[2] || '/tmp/sw', url = process.argv[3] || 'http://localhost:8123/index.html?nomovie', who = process.argv[4] || 'crispr';
(async () => { const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 1280, height: 720 } }); const errs = []; p.on('pageerror', (e) => errs.push(e.message));
  await p.goto(url); await p.waitForFunction(() => typeof SPR !== 'undefined' && SPR.ready && ['press', 'title'].includes(APP.mode), null, { timeout: 120000 });
  const info = await p.evaluate((who) => { window.requestAnimationFrame = () => 0; APP.gameMode = 'arcade'; APP.picks = [who, 'golgi']; APP.tower = null; APP.startFight('arcade'); const g = APP.game; g.skipIntro = true;
    for (let i = 0; i < 30; i++) g.step(); g._i3 = 1; g.phase = 'fight'; const [A, O] = g.f; A.x = -1.5; O.x = 1.5; A.face = 1; O.face = -1; A.set('idle'); O.set('idle');
    let n = 0; A.ctrl = { read() { const c = n === 0 ? { special: true, back: true, left: true } : {}; this.cur = c; this.pressed = n === 0 ? { special: true } : {}; n++; return c; } }; O.ctrl = { read() { this.cur = {}; this.pressed = {}; return {}; } };
    for (let i = 0; i < 50; i++) { g.step(); g.render(1 / 60); } APP.drawFight(1 / 60); HUD.announce('');
    return { sheet: !!SPR.sword[who], keys: Object.keys(SPR.sword), buff: A.buff.sword, act: A.act && A.act.name, mode: APP.gameMode }; }, who);
  await p.locator('#game').screenshot({ path: out + '.png' }); console.log(JSON.stringify({ info, errs })); await b.close(); })();
