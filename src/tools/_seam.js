const { chromium } = require('playwright');
(async () => { const b = await chromium.launch(); const p = await b.newPage();
  await p.goto('http://localhost:8123/test.html?nomovie'); await p.waitForFunction(() => typeof AUDIO !== 'undefined', null, { timeout: 60000 });
  await p.evaluate(() => AUDIO.init()); await p.waitForFunction(() => AUDIO.trackState === 'ready', null, { timeout: 30000 });
  console.log(await p.evaluate(() => { const B = AUDIO.trackBuf, d = B.getChannelData(0), r = B.sampleRate, s = Math.round(12.8 * r), e = Math.round(115.2 * r); let mx = 0; for (let i = 0; i < r; i++) mx = Math.max(mx, Math.abs(d[e + i] - d[s + i])); let pk = 0; for (let i = s; i < s + r; i++) pk = Math.max(pk, Math.abs(d[i])); return 'rate ' + r + ' max diff after loop point ' + mx.toFixed(4) + ' (signal peak ' + pk.toFixed(3) + ')'; }));
  await b.close(); })();
