// Browser trace of a CPU-vs-CPU fight; prints where main-thread and raster time goes. usage: node tools/_trace.js URL portrait|landscape SECONDS
const { chromium } = require('playwright'); const fs = require('fs');
const [url, lay = 'portrait', secs = '6'] = process.argv.slice(2);
(async () => { const b = await chromium.launch(); const vp = lay === 'portrait' ? { width: 390, height: 844 } : { width: 844, height: 390 };
  const p = await b.newPage({ viewport: vp, isMobile: true, hasTouch: true, deviceScaleFactor: 3 });
  await p.goto(url + '&touch'); await p.waitForFunction(() => typeof SPR !== 'undefined' && SPR.ready && APP.mode === 'press', null, { timeout: 120000 });
  await p.evaluate(() => { APP.toTitle(); APP.gameMode = 'arcade'; APP.picks = ['lysosome', 'cytoplasm']; APP.tower = null; APP.startFight(1); });
  await p.waitForFunction(() => APP.game && APP.game.phase === 'fight', null, { timeout: 30000 });
  await p.evaluate(() => { const g = APP.game; g.f[0].ctrl = new AICtrl(0.9); g.f[1].ctrl = new AICtrl(0.9); g.f.forEach((f) => (f.hp = 1e6)); });
  await b.startTracing(p, { path: '/tmp/trace.json', categories: ['devtools.timeline', 'disabled-by-default-devtools.timeline', 'blink', 'cc', 'gpu', 'disabled-by-default-devtools.timeline.frame'] });
  await p.waitForTimeout(+secs * 1000); await b.stopTracing();
  const ev = JSON.parse(fs.readFileSync('/tmp/trace.json')).traceEvents; const tot = {}; const thr = {};
  for (const e of ev) if (e.ph === 'M' && e.name === 'thread_name') thr[e.pid + ':' + e.tid] = e.args.name;
  for (const e of ev) if (e.ph === 'X' && e.dur) { const k = (thr[e.pid + ':' + e.tid] || '?') + ' | ' + e.name; tot[k] = (tot[k] || 0) + e.dur / 1000; }
  const top = Object.entries(tot).sort((a, c) => c[1] - a[1]).slice(0, 28).map(([k, v]) => `${(v / secs).toFixed(1).padStart(7)} ms/s  ${k}`);
  console.log(lay + '\n' + top.join('\n')); await b.close(); })();
