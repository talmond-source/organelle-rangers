// screenshots of the CRISPR boss at each stage. usage: node tools/_crmboss.js URL OUT [touch]
const { chromium, devices } = require('playwright'); const [url, out, touch] = process.argv.slice(2);
(async () => { const b = await chromium.launch(); const ctx = touch ? await b.newContext({ ...devices['iPhone 13'] }) : await b.newContext({ viewport: { width: 1280, height: 720 } }); const p = await ctx.newPage(); const errs = []; p.on('pageerror', (e) => errs.push(e.message));
  await p.goto(url); await p.waitForFunction(() => typeof SPR !== 'undefined' && SPR.ready && APP.mode, null, { timeout: 180000 });
  await p.evaluate(() => { try { APP.fromGate(); } catch (_) {} }); await p.waitForTimeout(600);
  await p.evaluate(() => { APP.mode = 'mission'; document.getElementById('smMission').hidden = false; if (!CRM) CRM = CRM_BOOT(SPRITE_META); CRM.start({ mission: 'crispr', zone: 3, name: 'T', done: () => {} }); });
  const P = (c) => p.evaluate((c) => CRM._probe(c), c); const phase = () => P(`world.fin ? world.fin.phase : mode`);
  await p.waitForTimeout(2500); for (let k = 0; k < 12 && !['type1'].includes(await phase()); k++) { if (touch) { if (await p.evaluate(() => !document.getElementById('crm-speech').hidden)) await p.tap('#crm-next'); else await p.tap('#crm-game'); } else await p.keyboard.press('Enter'); await p.waitForTimeout(400); }
  await p.waitForTimeout(1500); await p.screenshot({ path: out + '-1type.png' });
  await P(`(() => { const f = world.fin, B = BOSSES.crispr; for (let i = 0; i < 3; i++) B.enter(PAIR_RNA[B.strand()[f.typed.length]]); return 1; })()`); await p.waitForTimeout(500); await p.screenshot({ path: out + '-2typing.png' });
  await P(`(() => { const f = world.fin, B = BOSSES.crispr; while (f.phase === 'type1') B.enter(PAIR_RNA[B.strand()[f.typed.length]]); return 1; })()`); await p.waitForTimeout(1600); await p.screenshot({ path: out + '-3cut.png' });
  for (let k = 0; k < 30 && (await phase()) !== 'suit'; k++) { await P(`(() => { if (activeQuestion && !activeQuestion.solved) { const q = activeQuestion; $('answers').children[q.order.indexOf(q.q.a)].click(); } const b = $('scanContinue'); b && b.offsetParent && b.click(); return 1; })()`); await p.waitForTimeout(500); }
  await p.waitForTimeout(1500); await p.screenshot({ path: out + '-4suit.png' });
  for (let k = 0; k < 20 && (await phase()) !== 'type2'; k++) await p.waitForTimeout(400);
  await P(`(() => { const f = world.fin, B = BOSSES.crispr; while (f.phase === 'type2') B.enter(PAIR_RNA[B.strand()[f.typed.length]]); return 1; })()`);
  for (let k = 0; k < 20 && (await phase()) !== 'battle'; k++) await p.waitForTimeout(400);
  await p.waitForTimeout(3000); if (!touch) await p.keyboard.press('KeyZ'); await p.waitForTimeout(300); await p.screenshot({ path: out + '-5battle.png' }); console.log(await p.evaluate(() => document.getElementById('crm').className));
  console.log(await phase(), JSON.stringify(errs.slice(0, 4))); await b.close(); })();
