const { chromium } = require('playwright');
const out = process.argv[2] || '/tmp/rer', port = process.argv[3] || 8140;
(async () => { const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 1280, height: 720 } });
  await p.goto(`http://localhost:${port}/${process.argv[4] || (port == 8140 ? 'index.html' : 'mission/index.html')}?mission=rougher&zone=0&name=T`);
  await p.waitForFunction(() => typeof mode !== 'undefined' && mode !== 'loading' && !!world, null, { timeout: 60000 });
  for (let i = 0; i < 20 && await p.evaluate(() => mode) !== 'play'; i++) { await p.keyboard.press('Space'); await p.waitForTimeout(200); }
  await p.evaluate(() => { const s = world.shooter; if (s && s.phase !== 'fight') s.def.begin(s); });
  await p.waitForTimeout(3500); await p.screenshot({ path: out + '0.png' });
  await p.waitForTimeout(6000); await p.screenshot({ path: out + '1.png' });
  await p.evaluate(() => { const s = world.shooter; if (s && s.docks) s.docks.forEach((d, i) => { if (i % 2 === 0) d.rib = { kind: 'rib' }; }); }); await p.waitForTimeout(1500); await p.screenshot({ path: out + '2.png' });
  await b.close(); })();
