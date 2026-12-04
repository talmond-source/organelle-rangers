// Frame-time profile of a CPU-vs-CPU fight. usage: node tools/_perf.js URL portrait|landscape|desktop THROTTLE SECONDS [profileOut]
const { chromium } = require('playwright'); const fs = require('fs');
const [url, lay = 'portrait', thr = '4', secs = '12', prof] = process.argv.slice(2);
(async () => { const b = await chromium.launch(); const vp = lay === 'portrait' ? { width: 390, height: 844 } : lay === 'landscape' ? { width: 844, height: 390 } : { width: 1280, height: 720 };
  const p = await b.newPage(lay === 'desktop' ? { viewport: vp } : { viewport: vp, isMobile: true, hasTouch: true, deviceScaleFactor: 3 });
  const cdp = await p.context().newCDPSession(p);
  await p.goto(url + (lay === 'desktop' ? '' : '&touch')); await p.waitForFunction(() => typeof SPR !== 'undefined' && SPR.ready && APP.mode === 'press', null, { timeout: 120000 });
  await p.evaluate(() => { APP.toTitle(); APP.gameMode = 'arcade'; APP.picks = ['lysosome', 'cytoplasm']; APP.tower = null; APP.startFight(1); });
  await p.waitForFunction(() => APP.game && APP.game.phase === 'fight', null, { timeout: 30000 });
  await p.evaluate(() => { const g = APP.game; g.f[0].ctrl = new AICtrl(0.9); g.f[1].ctrl = new AICtrl(0.9); g.f.forEach((f) => (f.hp = 1e6)); }); // two CPUs throwing everything, nobody dies
  await cdp.send('Emulation.setCPUThrottlingRate', { rate: +thr });
  if (prof) { await cdp.send('Profiler.enable'); await cdp.send('Profiler.setSamplingInterval', { interval: 200 }); await cdp.send('Profiler.start'); }
  // per-frame: rAF gap, and the time spent in our frame() (sim + draw + HUD)
  await p.evaluate(() => { window.__ft = []; window.__gap = []; let last = 0; window.__spk = []; const f0 = APP.frame.bind(APP); APP.frame = (dt) => { const t = performance.now(); f0(dt); const d = performance.now() - t; window.__ft.push(d); if (d > 12) window.__spk.push(Math.round(d) + 'ms ' + APP.game.f.map((f) => f.state + ':' + (f.move ? f.move.name : '-')).join(' | ')); };
    (function m(t) { if (last) window.__gap.push(t - last); last = t; requestAnimationFrame(m); })(); });
  await p.waitForTimeout(+secs * 1000);
  const r = await p.evaluate(() => { const q = (a, k) => { const s = [...a].sort((x, y) => x - y); return +s[Math.floor(s.length * k)].toFixed(1); }; const gaps = window.__gap;
    return { frames: gaps.length, fps: +(1000 / (gaps.reduce((x, y) => x + y, 0) / gaps.length)).toFixed(1), gapP50: q(gaps, 0.5), gapP95: q(gaps, 0.95), over20ms: gaps.filter((x) => x > 20).length, workP50: q(window.__ft, 0.5), workP95: q(window.__ft, 0.95), workMax: +Math.max(...window.__ft).toFixed(1), spikes: window.__spk.slice(0, 12) }; });
  if (prof) { const { profile } = await cdp.send('Profiler.stop'); fs.writeFileSync(prof, JSON.stringify(profile)); }
  console.log(lay, 'x' + thr, JSON.stringify(r)); await b.close(); })();
