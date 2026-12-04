const { chromium } = require('playwright');
(async () => { const b = await chromium.launch(); const p = await b.newPage(); const errs = []; p.on('pageerror', (e) => errs.push(e.message));
  await p.goto(process.argv[2]); await p.waitForFunction(() => typeof SPR !== 'undefined' && SPR.ready && ['press', 'title'].includes(APP.mode), null, { timeout: 120000 });
  const r = await p.evaluate(async () => { APP.toTitle(); const menu = [...document.querySelectorAll('#mainList .mbtn')].filter((x) => getComputedStyle(x).display !== 'none').map((x) => x.dataset.go);
    APP.gameMode = 'arcade'; APP.picks = ['atp', 'golgi']; APP.tower = null; APP.startFight(1); await new Promise((r) => setTimeout(r, 7000)); const ok = [APP.mode, APP.game.phase, APP.game.timer.toFixed(1)];
    APP.pause(true); APP.pauseGo('menu'); return { menu, ok, mode: APP.mode, net: typeof NET }; });
  console.log(JSON.stringify({ r, errs })); await b.close(); })();
