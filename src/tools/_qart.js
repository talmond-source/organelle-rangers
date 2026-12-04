// every story question: show it through SM.ask and capture the picture box
const { chromium } = require('playwright'); const fs = require('fs');
(async () => { const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 1280, height: 800 } }); const errs = [];
  p.on('pageerror', (e) => errs.push(e.message)); p.on('requestfailed', (r) => errs.push('FAIL ' + r.url()));
  await p.goto('http://localhost:8123/' + (process.argv[2] || 'test.html') + '?nomovie'); await p.waitForFunction(() => typeof SPR !== 'undefined' && SPR.ready && ['press', 'title'].includes(APP.mode), null, { timeout: 90000 });
  const list = await p.evaluate(() => { const out = []; STORY.forEach((ch, ci) => [ch.check, ...(ch.quiz || [])].forEach((q, i) => q && out.push([ci, i, q.art, !!QUIZ_ART[q.art]]))); return out; });
  console.log('questions', list.length, 'with pictures', list.filter((x) => x[3]).length, 'without', list.filter((x) => !x[3]).map((x) => x[2]).join(' '));
  fs.mkdirSync('/tmp/qart', { recursive: true }); let bad = 0;
  for (const [ci, i, key, has] of list) {
    await p.evaluate(([ci, i]) => { SM.S = SM.S || { ch: ci, pick: 'nucleus' }; SM.S.ch = ci; const ch = STORY[ci]; const q = i === 0 ? ch.check : ch.quiz[i - 1]; $id('story').hidden = false; SM.ask(q, i === 0 ? 'check' : 'mega', ch, { inFight: false }); }, [ci, i]);
    await p.waitForTimeout(has ? 700 : 200);
    const px = await p.evaluate(() => { const c = $id('smQFig'), d = c.getContext('2d').getImageData(640, 270, 1, 1).data; return [...d]; });
    if (has) { const ok = await p.evaluate((key) => { const c = $id('smQFig'); const g = c.getContext('2d'); const d = g.getImageData(0, 0, c.width, c.height).data; let s = 0; for (let k = 0; k < d.length; k += 4000) s += d[k] + d[k + 1] + d[k + 2]; return s; }, key); if (ok < 2000) { bad++; console.log('BLANK', key); } }
    await p.locator('#smQFig').screenshot({ path: `/tmp/qart/${key}.png` });
  }
  console.log('blank', bad, 'errors', errs.slice(0, 5)); await b.close(); })();
