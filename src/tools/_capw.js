const { chromium } = require('playwright');
(async () => { const b = await chromium.launch(); const p = await b.newPage(); await p.goto('http://localhost:8123/test.html?nomovie'); await p.waitForFunction(() => typeof CINE !== "undefined" && document.fonts.status === 'loaded', null, { timeout: 90000 }); await p.waitForTimeout(500);
  console.log(await p.evaluate(() => { const g = document.createElement('canvas').getContext('2d'); g.font = '10px P2, monospace'; const w0 = g.measureText('SCIENCE CHECK').width + 16; const out = [];
    for (const [k, a, b, s, c, kind] of CINE.TEXT) { let w, max; if (kind === 'tag') { g.font = '10px P2, monospace'; w = 24 + w0 + 12 + g.measureText(s).width; max = 960 - 12; } else { g.font = "700 25px BC, 'Arial Narrow', sans-serif"; w = g.measureText(s).width; max = 960 - 40; } out.push((w > max ? 'OVER ' : 'ok   ') + Math.round(w) + '/' + max + ' ' + s.slice(0, 50)); } return out.join('\n'); }));
  await b.close(); })();
