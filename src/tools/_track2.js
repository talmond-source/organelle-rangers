const pw = require('playwright');
(async () => { for (const [name, force] of [['chromium', ''], ['chromium', 'element'], ['webkit', '']]) {
  let b; try { b = await pw[name].launch(name === 'chromium' ? { args: ['--autoplay-policy=no-user-gesture-required'] } : {}); } catch (e) { console.log(name, 'not available:', e.message.split('\n')[0]); continue; }
  const p = await b.newPage({ viewport: { width: 1280, height: 720 } }); const errs = []; p.on('pageerror', (e) => errs.push(e.message));
  await p.goto('http://localhost:8123/test.html?nomovie'); await p.waitForFunction(() => typeof AUDIO !== 'undefined' && APP.mode === 'press', null, { timeout: 120000 });
  if (force) await p.evaluate(() => { AUDIO.loadTrack = function () { this.trackState = 'element'; this.trackHow = 'streamed'; this.trackGo(); }; });
  await p.mouse.click(640, 360); await p.waitForTimeout(300); await p.evaluate(() => { SET.sound = true; APP.toTitle(); });
  await p.waitForFunction(() => ['ready', 'element', 'failed'].includes(AUDIO.trackState), null, { timeout: 30000 }).catch(() => {});
  await p.waitForTimeout(2500);
  const st = await p.evaluate(() => { const m = AUDIO.music; return { state: AUDIO.trackState, how: AUDIO.trackHow, err: AUDIO.trackErr, kind: m && m.kind, viaEl: !!(m && m.el), elPlaying: !!(m && m.el && !m.el.paused), elTime: m && m.el ? +m.el.currentTime.toFixed(2) : null, gain: m && +m.g.gain.value.toFixed(2), status: AUDIO.musicStatus(), oldTitle: !!(m && m.kind === 'menu') }; });
  console.log(name + (force ? ' (forced streaming)' : ''), JSON.stringify(st));
  await p.evaluate(() => { APP.mainGo('settings'); }); console.log('   settings line:', await p.textContent('#sMusic'));
  if (force) { await p.evaluate(() => { AUDIO.music.el.currentTime = 115.0; }); await p.waitForTimeout(1500); console.log('   after loop point, time =', await p.evaluate(() => AUDIO.music.el.currentTime.toFixed(2))); }
  console.log('   errors', errs.slice(0, 3)); await b.close(); } })();
