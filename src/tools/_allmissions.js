const { chromium } = require('playwright');
(async () => { const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 1280, height: 720 } }); const errs = []; p.on('pageerror', (e) => errs.push(e.message));
  await p.goto('http://localhost:8123/test.html?nomovie'); await p.waitForFunction(() => typeof SPR !== 'undefined' && SPR.ready && ['press','title'].includes(APP.mode), null, { timeout: 120000 });
  const res = [];
  for (let ch = 0; ch < 15; ch++) {
    await p.evaluate((ch) => { localStorage.setItem('or3story', JSON.stringify({ name: 'Tom', period: '', ch, stage: 'b1', answers: [], losses: {}, done: false, pick: 'crispr' })); APP.toTitle(); SM.enter(); SM.el('smGo').click(); }, ch);
    await p.waitForTimeout(1200);
    const r = { ch };
    for (let i = 0; i < 10 && await p.evaluate(() => SM.el('smPre').hidden); i++) { await p.keyboard.press('Enter'); await p.waitForTimeout(700); }
    r.art = await p.evaluate(() => getComputedStyle(SM.el('smArt')).backgroundImage.slice(0, 30));
    r.brief = await p.evaluate(() => SM.el('smPreN').textContent);
    if (ch === 2) await p.screenshot({ path: '/tmp/allm-brief.png' });
    await p.click('#smPreGo');
    let fr; for (let i = 0; i < 60; i++) { fr = p.frames().find((x) => x.url().includes('mission/index.html')); if (fr) { try { if (await fr.evaluate(() => typeof mode !== 'undefined' && mode !== 'loading' && !!world)) break; } catch (e) {} } await p.waitForTimeout(400); }
    await p.waitForTimeout(1500);
    r.cr = await fr.evaluate(() => [ranger.id, zone, mode]);
    await fr.evaluate(() => { run.answers.push({ question: 'test q', correct: true }); finishMission(); setTimeout(() => { const b = [...document.querySelectorAll('#overlay button')].find((x) => x.offsetParent); b && b.click(); }, 300); });
    await p.waitForTimeout(1200);
    r.after = await p.evaluate(() => [APP.mode, SM.S.stage, !SM.el('smScene').hidden, getComputedStyle(SM.el('smArt')).backgroundPosition]);
    if (ch === 2) await p.screenshot({ path: '/tmp/allm-post.png' });
    for (let i = 0; i < 10 && await p.evaluate(() => SM.S.stage === 'b1'); i++) { await p.keyboard.press('Enter'); await p.waitForTimeout(600); }
    r.stage = await p.evaluate(() => SM.S.stage); r.ans = await p.evaluate(() => SM.S.answers.filter((a) => a.kind === 'mission').length);
    res.push(r); await p.evaluate(() => { try { SM.abort && SM.abort(); } catch (e) {} });
  }
  console.log(res.map((r) => JSON.stringify(r)).join('\n')); console.log('errs', errs.slice(0, 5)); await b.close(); })();
