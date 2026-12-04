// which page elements change during a fight (each change can make the browser repaint that part of the page)
const { chromium } = require('playwright'); const [url, lay = 'portrait'] = process.argv.slice(2);
(async () => { const b = await chromium.launch(); const vp = lay === 'portrait' ? { width: 390, height: 844 } : { width: 844, height: 390 };
  const p = await b.newPage({ viewport: vp, isMobile: true, hasTouch: true, deviceScaleFactor: 3 });
  await p.goto(url + '&touch'); await p.waitForFunction(() => typeof SPR !== 'undefined' && SPR.ready && APP.mode === 'press', null, { timeout: 120000 });
  await p.evaluate(() => { APP.toTitle(); APP.gameMode = 'arcade'; APP.picks = ['lysosome', 'cytoplasm']; APP.tower = null; APP.startFight(1); });
  await p.waitForFunction(() => APP.game && APP.game.phase === 'fight', null, { timeout: 30000 });
  await p.evaluate(() => { const g = APP.game; g.f[0].ctrl = new AICtrl(0.9); g.f[1].ctrl = new AICtrl(0.9); g.f.forEach((f) => (f.hp = 1e6)); window.__fr = 0; const f0 = APP.frame.bind(APP); APP.frame = (dt) => { window.__fr++; f0(dt); };
    window.__m = {}; const name = (e) => { let q = e.nodeType === 1 ? e : e.parentElement; const own = q && (q.id ? '#' + q.id : q.tagName.toLowerCase() + '.' + String(q.className).split(' ')[0]); while (q && !q.id) q = q.parentElement; return (q ? '#' + q.id : '?') + ' > ' + own; };
    new MutationObserver((ms) => { for (const m of ms) { const k = name(m.target) + ' [' + m.type + (m.attributeName ? ':' + m.attributeName : '') + ']'; window.__m[k] = (window.__m[k] || 0) + 1; } }).observe(document.body, { subtree: true, attributes: true, childList: true, characterData: true }); });
  await p.waitForTimeout(6000);
  const r = await p.evaluate(() => Object.entries(window.__m).map(([k, v]) => [+(v / window.__fr).toFixed(2), k]).sort((a, c) => c[0] - a[0]).slice(0, 15));
  console.log(lay); r.forEach((x) => console.log(x[0].toFixed(2).padStart(6) + '/frame  ' + x[1])); await b.close(); })();
