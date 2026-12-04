// iPhone, story mission: the keyboard key panel must stay hidden (the touch pad is the controls there)
const { chromium } = require('playwright');
(async () => { const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 844, height: 390 }, isMobile: true, hasTouch: true, deviceScaleFactor: 2 }); const errs = []; p.on('pageerror', (e) => errs.push(e.message));
  await p.goto('http://localhost:8123/test.html?nomovie&touch'); await p.waitForFunction(() => typeof SPR !== 'undefined' && SPR.ready && APP.mode === 'press', null, { timeout: 120000 });
  await p.evaluate(() => { localStorage.removeItem('or3story'); APP.toTitle(); APP.mainGo('story'); SM.fresh('Test', '3'); SM.S.ch = 1; SM.mission(STORY[1]).catch(() => {}); });
  for (let i = 0; i < 30 && (await p.evaluate(() => APP.mode)) !== 'mission'; i++) { await p.keyboard.press('Enter'); await p.waitForTimeout(350); }
  await p.waitForTimeout(4000); const fr = p.frames().find((f) => f.url().includes('mission/index.html'));
  const st = await fr.evaluate(() => [document.body.className, getComputedStyle(document.getElementById('padControls')).display, document.documentElement.className]);
  await p.screenshot({ path: '/tmp/mtouch.png' }); console.log(JSON.stringify({ st, errs })); await b.close(); })();
