// Story Battle 2: break the bar, answer the megaform question right, check the science pop-up, then the uninterrupted slowed megaform.
// usage: node tools/_megapop.js OUTDIR [chapter] [touch]
const { chromium } = require('playwright'); const fs = require('fs');
const [out, chA, touch] = process.argv.slice(2); const CH = +(chA || 0);
(async () => { fs.mkdirSync(out, { recursive: true }); const b = await chromium.launch();
  const p = await b.newPage(touch ? { viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true, deviceScaleFactor: 2 } : { viewport: { width: 1280, height: 720 } });
  const errs = []; p.on('pageerror', (e) => errs.push(e.message));
  await p.goto('http://localhost:8123/test.html?nomovie' + (touch ? '&touch' : '')); await p.waitForFunction(() => typeof SPR !== 'undefined' && SPR.ready && APP.mode === 'press', null, { timeout: 120000 });
  await p.keyboard.press('Enter'); await p.waitForTimeout(500);
  await p.evaluate((c) => { localStorage.removeItem('or3story'); APP.mainGo('story'); SM.fresh('Test', '3'); SM.S.ch = c; SM.fight(STORY[c], 2); }, CH);
  await p.waitForFunction(() => APP.game && APP.game.phase === 'fight', null, { timeout: 20000 }); await p.waitForTimeout(800);
  await p.evaluate(() => { const g = APP.game; g.damage(g.f[1], g.f[1].hp + 1, g.f[0]); });
  await p.waitForFunction(() => APP.mode === 'storyq', null, { timeout: 8000 });
  const r = await p.evaluate(() => { const ch = STORY[SM.S.ch], F = APP.storyFight, q = ch.quiz[(F.asked - 1) % ch.quiz.length]; return [...document.querySelectorAll('#smQAns .ans')].findIndex((b) => b.textContent.slice(1) === q.c[q.a]); });
  await p.click(`#smQAns .ans >> nth=${r}`); await p.waitForTimeout(400); await p.click('#smQ .mbtn.go'); 
  await p.waitForFunction(() => !document.getElementById('smNarr').hidden && document.getElementById('smNarr').classList.contains('pop'), null, { timeout: 10000 }); await p.waitForTimeout(300);
  await p.screenshot({ path: out + '/1-popup.png' });
  const frozen = await p.evaluate(async () => { const c = APP.game.cine, a = JSON.stringify([c.t, c.T, c.time]); await new Promise((r) => setTimeout(r, 900)); return [a, JSON.stringify([c.t, c.T, c.time])]; });
  await p.click('#smNarr'); await p.waitForTimeout(200); const gone = await p.evaluate(() => document.getElementById('smNarr').hidden);
  let reopened = false; for (let i = 0; i < 3; i++) { await p.waitForTimeout(1200); await p.screenshot({ path: `${out}/${2 + i}-playing.png` }); reopened = reopened || await p.evaluate(() => !document.getElementById('smNarr').hidden); }
  await p.waitForFunction(() => APP.mode === 'story', null, { timeout: 30000 }).catch(() => errs.push('never ended'));
  console.log(JSON.stringify({ frozen, gone, reopened, mode: await p.evaluate(() => APP.mode), errs })); await b.close(); })();
