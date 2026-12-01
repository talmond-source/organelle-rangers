const { chromium, devices } = require('playwright');
(async () => { const b = await chromium.launch(); const p = await b.newPage({ ...devices['iPhone 13'] }); await p.goto('http://localhost:8123/test.html?nomovie'); await p.waitForFunction(() => typeof SM !== 'undefined' && typeof STORY !== 'undefined', null, { timeout: 90000 });
  await p.evaluate(() => { SM.gen++; SM.panel(STORY[3].mid, STORY[3]); }); await p.waitForTimeout(400); await p.evaluate(() => SM.wait && SM.wait()); await p.waitForTimeout(400);
  await p.evaluate(() => SM.wait && SM.wait()); await p.waitForTimeout(300); await p.evaluate(() => SM.wait && SM.wait()); await p.waitForTimeout(400); // Golgi line -> tap -> Rough ER line 1
  await p.evaluate(() => SM.wait && SM.wait()); await p.waitForTimeout(3000);
  console.log(await p.evaluate(() => document.getElementById('smWhoN').textContent + ' | ' + document.getElementById('smText').innerHTML));
  await p.screenshot({ path: '/tmp/shot_italic.png' });
  await p.evaluate(() => SM.wait && SM.wait()); await p.waitForTimeout(300); await p.evaluate(() => SM.wait && SM.wait()); await p.waitForTimeout(600);
  console.log(await p.evaluate(() => document.getElementById('smWhoN').textContent + ' | ' + document.getElementById('smText').innerHTML));
  await b.close(); })();
