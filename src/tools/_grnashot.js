// App Store fight shot with gRNA Grapple wrapping RNA Ranger, at the iPad 13" (or iPhone) size. usage: node tools/_grnashot.js OUTFILE ipad|iphone
const { chromium } = require('playwright'); const [out, devn = 'ipad'] = process.argv.slice(2);
const DEV = { iphone: { viewport: { width: 956, height: 440 }, deviceScaleFactor: 3, isMobile: true, hasTouch: true }, ipad: { viewport: { width: 1376, height: 1032 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true } };
(async () => { const b = await chromium.launch(); const ctx = await b.newContext(DEV[devn]); const p = await ctx.newPage(); const errs = []; p.on('pageerror', (e) => errs.push(e.message));
  await p.goto('http://localhost:8123/test.html?nomovie&touch'); await p.waitForFunction(() => typeof SPR !== 'undefined' && SPR.ready && ['press', 'title'].includes(APP.mode), null, { timeout: 120000 }); await p.waitForTimeout(900);
  const r = await p.evaluate(() => { window.__hold = true; APP.gameMode = 'training'; APP.picks = ['crispr', 'rna']; APP.tower = null; APP.startFight('training'); const g = APP.game; g.skipIntro = true;
    for (let i = 0; i < 30; i++) g.step(); g.phase = 'fight'; const [A, O] = g.f; A.x = -1.7; O.x = 0.9; A.face = 1; O.face = -1; A.set('idle'); O.set('idle'); A.hp -= 9; O.hp -= 22; A.meter = 60; O.meter = 35;
    let n = 0; A.ctrl = { read() { const c = n === 0 ? { special: true, down: true } : {}; this.cur = c; this.pressed = n === 0 ? { special: true } : {}; n++; return c; } }; O.ctrl = { read() { this.cur = {}; this.pressed = {}; return {}; } };
    for (let i = 0; i < 62; i++) { g.step(); g.render(1 / 60); } APP.drawFight(1 / 60); HUD.update(g); document.getElementById('announce').innerHTML = ''; const t = document.getElementById('buildTag'); if (t) t.style.visibility = 'hidden'; return O.buff.grna; });
  await p.waitForTimeout(300); await p.screenshot({ path: out }); console.log(devn, 'wrap left', r, errs); await b.close(); })();
