// A story mission: the Move List panel should show the mission's keyboard and controller controls, and go back afterwards.
const { chromium } = require('playwright'); const [out, url] = process.argv.slice(2);
(async () => { const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: +(process.argv[4] || 1280), height: +(process.argv[5] || 720) } }); const errs = []; p.on('pageerror', (e) => errs.push(e.message));
  await p.goto(url); await p.waitForFunction(() => typeof SPR !== 'undefined' && SPR.ready && APP.mode === 'press', null, { timeout: 120000 });
  await p.evaluate(() => { localStorage.removeItem('or3story'); APP.toTitle(); APP.mainGo('story'); SM.fresh('Test', '3'); SM.S.ch = 1; window.__m = SM.mission(STORY[1]).catch((e) => 'quit'); });
  for (let i = 0; i < 30 && (await p.evaluate(() => APP.mode)) !== 'mission'; i++) { await p.keyboard.press('Enter'); await p.waitForTimeout(350); }
  await p.waitForTimeout(2500); const inMission = await p.evaluate(() => [APP.mode, document.querySelector('#cards h3') && document.querySelector('#cards h3').textContent, document.getElementById('cards').innerText.slice(0, 160)]);
  await p.screenshot({ path: out + '-in.png' });
  await p.evaluate(() => SM.missionEnd && SM.missionEnd()); await p.waitForTimeout(500);
  const after = await p.evaluate(() => [APP.mode, document.querySelector('#cards h3') && document.querySelector('#cards h3').textContent]);
  console.log(JSON.stringify({ inMission, after, errs })); await b.close(); })();
