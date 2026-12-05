// story chapter fight background check. usage: node tools/_storybg.js URL CHID N OUTPREFIX [ua]
const { chromium } = require('playwright'); const [url, chid, n, out, ua] = process.argv.slice(2);
(async () => { const b = await chromium.launch(); const ctx = await b.newContext({ viewport: { width: 1280, height: 720 }, ...(ua ? { userAgent: ua } : {}) }); const p = await ctx.newPage(); const errs = []; p.on('pageerror', (e) => errs.push(e.message)); p.on('console', (m) => m.type() === 'error' && errs.push(m.text().slice(0, 200)));
  await p.goto(url); await p.waitForFunction(() => typeof SPR !== 'undefined' && SPR.ready && APP.mode, null, { timeout: 180000 });
  await p.evaluate(() => { try { APP.fromGate(); } catch (_) {} }); await p.waitForTimeout(1500); await p.evaluate(() => { try { APP.skipIntro(); } catch (_) {} }); await p.waitForTimeout(1500);
  await p.evaluate(([c, k]) => { SM.S = SM.S || {}; SM.S.losses = SM.S.losses || {}; SM.S.ch = STORY.findIndex((x) => x.id === c); SM.fight(STORY.find((x) => x.id === c), +k); }, [chid, n]);
  await p.waitForTimeout(5000); const st = await p.evaluate(() => ({ mode: APP.mode, stage: APP.game && APP.game.view.stageId, bg: !!(APP.game && APP.game.view.bg), lite: PERF.lite })); await p.screenshot({ path: out + '-a.png' });
  await p.evaluate(() => { const g = APP.game; APP.storyFight.cine = true; g.startCine(g.f[0], g.f[1]); }); const shots = []; for (let i = 0; i < 9; i++) { await p.waitForTimeout(2000); await p.screenshot({ path: out + '-c' + i + '.png' }); shots.push(await p.evaluate(() => [APP.game.phase, APP.game.cine ? 1 : 0, !!APP.game.view.bg, APP.game.view.stageId])); } console.log(JSON.stringify(shots));
  console.log(JSON.stringify(st), JSON.stringify(errs.slice(0, 4))); await b.close(); })();
