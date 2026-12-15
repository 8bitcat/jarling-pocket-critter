// Autospelaren: en enkel bot som hoppar när Wren står på en avsats under en högre avsats och håller inne när hon faller.
// Mäter hur högt den kommer på 40 sekunder (huvudtornet från våning 1, och dagens torn).  node tools/autospel.mjs
import { chromium } from 'playwright';
import { startServer } from './serve.mjs';
const srv = await startServer(8985);
const b = await chromium.launch();
const pg = await b.newPage({ viewport: { width: 393, height: 852 } });
const fel = [];
pg.on('pageerror', (e) => fel.push(e.message));
await pg.route('**/kitebell.8bitcat.io/**', (r) => r.fulfill({ status: 200, contentType: 'application/json', body: '{}' }));
await pg.route('**/stats.8bitcat.io/**', (r) => r.fulfill({ status: 204, body: '' }));
for (const mode of ['main', 'daily']) {
  await pg.goto('http://127.0.0.1:8985/?lang=sv&fart=2');
  await pg.waitForTimeout(800);
  const res = await pg.evaluate(async (mode) => {
    const K = window.__kb; K.S.seen.tut = 1; K.G.modal = null; K.G.queue = [];
    if (mode === 'main') K.startClimb(0); else K.startDaily();
    const cv = document.getElementById('game');
    const ev = (t) => cv.dispatchEvent(new PointerEvent(t, { clientX: 200, clientY: 600, bubbles: true }));
    let best = 0, falls = 0, bells = 0, wasDead = false, holding = false;
    const t0 = performance.now();
    while (performance.now() - t0 < 40000) {
      await new Promise((r) => setTimeout(r, 30));
      if (K.G.modal) { K.G.modal = null; K.G.queue = []; }
      const R = K.current(); if (!R || K.G.screen !== 'climb') { if (mode === 'daily') break; continue; }
      const W = R.W;
      if (R.deadT != null) { if (!wasDead) falls++; wasDead = true; continue; } wasDead = false;
      best = Math.max(best, W.best || W.y);
      bells = R.bells;
      if (W.ground && !holding) { ev('pointerdown'); holding = true; }
      else if (holding && W.vy > 0 && !W.ground) { /* stiger: släpp så att glid bara används i fall */ ev('pointerup'); holding = false; }
      else if (!W.ground && W.vy < -20 && !holding) { ev('pointerdown'); holding = true; }
      else if (W.ground && holding) { ev('pointerup'); holding = false; }
    }
    return { best: Math.round(best / 8), falls, bells, rung: K.S.rung };
  }, mode);
  console.log(mode, JSON.stringify(res));
}
console.log(fel.length ? fel.join('\n') : 'inga fel');
await b.close(); srv.close();
