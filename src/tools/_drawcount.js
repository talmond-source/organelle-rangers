// counts canvas calls per frame during a busy CPU-vs-CPU fight
const { chromium } = require('playwright'); const [url, a = 'lysosome', bb = 'cytoplasm', stage = '1'] = process.argv.slice(2);
(async () => { const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 844, height: 390 }, isMobile: true, hasTouch: true, deviceScaleFactor: 3 });
  await p.addInitScript(() => { const C = CanvasRenderingContext2D.prototype, W = (window.__dc = { n: {}, big: {} });
    for (const m of ['drawImage', 'createRadialGradient', 'createLinearGradient', 'fill', 'stroke', 'save', 'getImageData', 'putImageData', 'fillText', 'strokeText', 'arc', 'ellipse', 'fillRect']) { const o = C[m]; C[m] = function (...x) { if (this.canvas && this.canvas.id === 'game') { W.n[m] = (W.n[m] || 0) + 1;
      if (m === 'drawImage') { const im = x[0], k = (im.src ? im.src.split('/').pop().slice(0, 28) : im.tagName + ' ' + im.width + 'x' + im.height) + (x.length > 5 ? ' (cropped)' : ''), area = x.length >= 5 ? Math.round(Math.abs(x[x.length - 2] * x[x.length - 1])) : im.width * im.height; W.big[k] = W.big[k] || [0, 0]; W.big[k][0]++; W.big[k][1] += area; } } return o.apply(this, x); }; }
    for (const pr of ['shadowBlur', 'filter', 'globalCompositeOperation']) { const d = Object.getOwnPropertyDescriptor(C, pr); Object.defineProperty(C, pr, { set(v) { if (this.canvas && this.canvas.id === 'game' && v && v !== 'none' && v !== 'source-over' && v !== 0) W.n['set ' + pr] = (W.n['set ' + pr] || 0) + 1; d.set.call(this, v); }, get() { return d.get.call(this); } }); } });
  await p.goto(url + '&touch'); await p.waitForFunction(() => typeof SPR !== 'undefined' && SPR.ready && APP.mode === 'press', null, { timeout: 120000 });
  await p.evaluate(([a, bb, st]) => { APP.toTitle(); APP.gameMode = 'arcade'; APP.picks = [a, bb]; APP.tower = null; APP.startFight(+st); }, [a, bb, stage]);
  await p.waitForFunction(() => APP.game && APP.game.phase === 'fight', null, { timeout: 30000 });
  await p.evaluate(() => { const g = APP.game; g.f[0].ctrl = new AICtrl(0.9); g.f[1].ctrl = new AICtrl(0.9); g.f.forEach((f) => (f.hp = 1e6)); window.__dc.n = {}; window.__dc.big = {}; window.__fr = 0; const f0 = APP.frame.bind(APP); APP.frame = (dt) => { window.__fr++; f0(dt); }; });
  await p.waitForTimeout(8000);
  const r = await p.evaluate(() => { const F = window.__fr, n = {}; for (const k in window.__dc.n) n[k] = +(window.__dc.n[k] / F).toFixed(1); const big = Object.entries(window.__dc.big).map(([k, v]) => [k, +(v[0] / F).toFixed(2), Math.round(v[1] / F / 1000) + 'k px/frame']).sort((x, y) => parseInt(y[2]) - parseInt(x[2])).slice(0, 12); return { frames: F, perFrame: n, drawImage: big }; });
  console.log(JSON.stringify(r, null, 1)); await b.close(); })();
