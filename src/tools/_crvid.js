// renders Cell Rescue's intro scenes 0-23 s (the colony, then the cell city) frame by frame, without its captions
const { chromium } = require('playwright'); const fs = require('fs');
(async () => { const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 1280, height: 720 } });
  await p.goto('http://localhost:8125/index.html'); await p.waitForFunction(() => typeof atlases !== 'undefined' && atlases.nucleus && environments.environment && environments.membranes, null, { timeout: 60000 });
  await p.waitForTimeout(1500); fs.rmSync('/tmp/crframes', { recursive: true, force: true }); fs.mkdirSync('/tmp/crframes');
  await p.evaluate(() => { introParts = []; introShake = 0; introFlash = 0; window.__t = 0; });
  const N = 23 * 30;
  for (let n = 0; n < N; n += 30) {
    const urls = await p.evaluate((n) => { const out = []; const dt = 1 / 30;
      for (let k = n; k < n + 30; k++) { const t = k * dt, g = ictx; g.save();
        const sc = ISCENES.find((s) => t >= s[0] && t < s[1]); sc[2](t);
        introParts = introParts.filter((q) => (q.life -= dt) > 0); for (const q of introParts) { q.vy += q.grav * dt; q.x += q.vx * dt; q.y += q.vy * dt; g.globalAlpha = Math.max(0, Math.min(1, q.life / q.max)); g.fillStyle = q.color; g.fillRect(q.x, q.y, q.size, q.size); } g.globalAlpha = 1; g.restore();
        for (const [a, bb] of ISCENES) { const near = Math.min(Math.abs(t - a), Math.abs(t - bb)); if (near < .25 && a < 23) { g.fillStyle = 'rgba(0,0,0,' + (1 - near / .25) + ')'; g.fillRect(0, 0, IW, IH); } }
        out.push($('introArt').toDataURL('image/jpeg', .95)); }
      return out; }, n);
    urls.forEach((u, i) => fs.writeFileSync(`/tmp/crframes/f${String(n + i).padStart(4, '0')}.jpg`, Buffer.from(u.split(',')[1], 'base64'))); }
  await b.close(); })();
