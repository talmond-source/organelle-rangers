const { chromium } = require('playwright'); const [url] = process.argv.slice(2);
(async () => { const b = await chromium.launch();
  for (const [lay, vp] of [['portrait', { width: 390, height: 844 }], ['landscape', { width: 844, height: 390 }]]) { const p = await b.newPage({ viewport: vp, isMobile: true, hasTouch: true, deviceScaleFactor: 3 });
    await p.goto(url + '&touch'); await p.waitForFunction(() => typeof SPR !== 'undefined' && SPR.ready && APP.mode === 'press', null, { timeout: 120000 });
    await p.evaluate(() => { APP.toTitle(); APP.gameMode = 'arcade'; APP.picks = ['lysosome', 'cytoplasm']; APP.tower = null; APP.startFight(1); }); await p.waitForTimeout(2500);
    const r = await p.evaluate(() => { const out = []; let e = document.getElementById('game'); const keys = ['transform', 'filter', 'opacity', 'mixBlendMode', 'borderRadius', 'overflow', 'boxShadow', 'willChange', 'imageRendering', 'clipPath', 'maskImage', 'contain', 'zoom'];
      while (e && e !== document.documentElement) { const s = getComputedStyle(e), d = {}; for (const k of keys) { const v = s[k]; if (v && !['none', 'normal', '1', '0px', 'visible', 'auto', ''].includes(v)) d[k] = String(v).slice(0, 70); } const r = e.getBoundingClientRect(); out.push((e.id ? '#' + e.id : e.tagName) + ' ' + Math.round(r.width) + 'x' + Math.round(r.height) + ' ' + JSON.stringify(d)); e = e.parentElement; }
      const sib = [...document.querySelectorAll('#screen ~ *, #pad, #pad *')].filter((x) => { const s = getComputedStyle(x); return x.offsetParent !== null && (s.filter !== 'none' || s.mixBlendMode !== 'normal' || s.backdropFilter !== 'none' || (s.boxShadow !== 'none' && s.boxShadow.includes('px'))); }).length;
      return out.concat(['pad elements with filter/blend/shadow: ' + sib]); });
    console.log(lay + '\n  ' + r.join('\n  ')); await p.close(); }
  await b.close(); })();
