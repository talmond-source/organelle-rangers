const { chromium, devices } = require('playwright'); const L = require('./_lines.json');
(async () => { const b = await chromium.launch(); const res = {};
  for (const [name, opt] of [['laptop', { viewport: { width: 1280, height: 720 } }], ['phone-land', { ...devices['iPhone 13 landscape'] }], ['phone-port', { ...devices['iPhone 13'] }]]) {
    const p = await b.newPage(opt); await p.goto('http://localhost:8123/test.html?nomovie'); await p.waitForFunction(() => typeof SM !== 'undefined' && typeof STORY !== 'undefined', null, { timeout: 90000 });
    await p.evaluate(() => { SM.type = (el, t) => { el.innerHTML = smHtml(smRich(t), smRich(t).length); return Promise.resolve(); }; SM.tap = () => new Promise(() => {}); });
    for (const l0 of L) for (const [ci, ct] of (l0.chunks || [l0.text]).entries()) { const l = { ...l0, text: ct, code: l0.code + (l0.chunks && l0.chunks.length > 1 ? '#' + (ci + 1) : '') };
      const r = await p.evaluate(async (l) => { const isCap = l.who === 'CAPTION'; SM.gen++; const pan = isCap ? { img: 'nucleus-a', side: 0, lines: [['NUCLEUS', 'Short line.']], cap: l.text } : { img: 'nucleus-a', side: 0, lines: [[l.who, l.text]] };
        SM.panel(pan, STORY[0]); await new Promise((r) => setTimeout(r, 60));
        const el = document.getElementById(isCap ? 'smCap' : 'smLine').getBoundingClientRect(), fr = document.getElementById('smFrame').getBoundingClientRect(), vh = innerHeight;
        return isCap ? { over: Math.round(el.height / fr.height * 100) + '% of art' , bad: el.height > fr.height * 0.42 } : { over: Math.round(el.bottom - vh) + 'px', bad: el.bottom > vh - 2 || el.top < 0 }; }, l);
      (res[l.code] = res[l.code] || { len: l.text.length })[name] = r.bad ? 'OVER ' + r.over : 'ok';
    } await p.close(); }
  for (const [k, v] of Object.entries(res)) if (Object.values(v).some((x) => String(x).startsWith('OVER'))) console.log(k, JSON.stringify(v));
  await b.close(); })();
