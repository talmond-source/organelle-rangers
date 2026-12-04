// Single Player the way a player gets there: main menu -> SINGLE PLAYER -> pick a Ranger -> difficulty -> real key presses for the back special.
// usage: node tools/_swordreal.js OUT URL RANGER [touch]
const { chromium } = require('playwright'); const [out, url, who, touch] = process.argv.slice(2);
(async () => { const b = await chromium.launch(); const p = await b.newPage(touch ? { viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true, deviceScaleFactor: 2 } : { viewport: { width: 1280, height: 720 } });
  const errs = []; p.on('pageerror', (e) => errs.push(e.message));
  await p.goto(url + (touch ? '&touch' : '')); await p.waitForFunction(() => typeof SPR !== 'undefined' && SPR.ready && APP.mode === 'press', null, { timeout: 120000 });
  await p.keyboard.press('Enter'); await p.waitForTimeout(600); await p.evaluate(() => APP.mainGo('arcade')); await p.waitForTimeout(600);
  await p.evaluate((who) => { APP.cursor[0] = ROSTER.findIndex((r) => r.id === who); APP.drawSel && APP.drawSel(); }, who);
  await p.keyboard.press('Enter'); await p.waitForTimeout(1500);
  await p.evaluate(() => { if (APP.mode !== 'fight' && APP.diffGo) APP.diffGo(1); });
  await p.waitForFunction(() => APP.game && APP.game.phase === 'fight', null, { timeout: 30000 });
  const dn = async (k) => p.evaluate((k) => padPress(k, true), k), up = async (k) => p.evaluate((k) => padPress(k, false), k);
  const face = await p.evaluate(() => APP.game.f[0].face); const back = face > 0 ? 'ArrowLeft' : 'ArrowRight';
  await dn(back); await p.waitForTimeout(80); await dn('KeyZ'); await dn('KeyX'); await p.waitForTimeout(120); await up('KeyZ'); await up('KeyX'); await up(back);
  await p.waitForTimeout(900); await p.screenshot({ path: out + '-1.png' });
  await dn('KeyZ'); await p.waitForTimeout(60); await up('KeyZ'); await p.waitForTimeout(150); await p.screenshot({ path: out + '-2.png' });
  const st = await p.evaluate(() => { const A = APP.game.f[0]; return { id: A.id, buff: A.buff.sword, sheet: !!SPR.sword[A.id], clip: A.anim && A.anim.clip, look: A.anim && A.anim.look, mode: APP.gameMode, tower: !!APP.tower }; });
  console.log(JSON.stringify({ st, errs })); await b.close(); })();
