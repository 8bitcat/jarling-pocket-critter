// Guideprov (grundregel 1c): guiden går vidare när spelaren trycker på den utpekade knappen, och «Nästa» saknas där.
// node tools/guideprov.mjs [sv|en]  → shots/guide-<lang>-N.png, skriver ut OK/FEL
import { chromium } from 'playwright';
import { mkdirSync } from 'node:fs';
import { startServer } from './serve.mjs';
const lang = process.argv[2] || 'sv', PORT = 8981 + Math.floor(Math.random() * 500);
mkdirSync('shots', { recursive: true });
const srv = await startServer(PORT);
const br = await chromium.launch({ args: ['--use-angle=d3d11', '--enable-gpu', '--ignore-gpu-blocklist'] });
const pg = await br.newPage({ viewport: { width: 393, height: 852 }, deviceScaleFactor: 2 });
const errs = [];
pg.on('pageerror', (e) => errs.push(e.message));
await pg.route('**/*8bitcat.io/**', (r) => r.fulfill({ status: 503, body: '' }));
await pg.goto(`http://127.0.0.1:${PORT}/?lang=${lang}&notch=1`);
await pg.waitForFunction(() => window.__jl?.ready, null, { timeout: 20000 });
const ev = (f, a) => pg.evaluate(f, a);
const tap = async (lx, ly) => { const p = await ev(([x, y]) => { const v = window.__jl.V, r = document.getElementById('game').getBoundingClientRect(); return [x * r.width / v.W, y * r.height / v.H]; }, [lx, ly]); await pg.mouse.click(p[0], p[1]); await pg.waitForTimeout(200); };
const tapR = async (k) => { await pg.waitForFunction((k) => !!window.__jl?.G?.rects?.[k], k, { timeout: 15000 }); const R = await ev((k) => window.__jl.G.rects[k], k); await tap(R.x + R.w / 2, R.y + R.h / 2); };
let fel = 0; const ok = (b, s) => { console.log((b ? 'OK  ' : 'FEL ') + s); if (!b) fel++; };
for (let i = 0; i < 3; i++) await tapR('burk');
await pg.waitForTimeout(2600);
await ev(() => { const G = window.__jl.G; G.modal = null; G.queue.length = 0; G.modal = 'guide'; G.guideStep = 0; });
const mal = ['burk', 'mata', 'leka', 'vaxt', 'formbok', 'sov'];
for (let i = 0; i < mal.length; i++) {
  await pg.waitForTimeout(300);
  await pg.screenshot({ path: `shots/guide-${lang}-${i}.png` });
  const st = await ev(() => ({ m: window.__jl.G.modal, s: window.__jl.G.guideStep }));
  ok(st.m === 'guide' && st.s === i, `steg ${i} visas (${mal[i]})`);
  // tryck utanför knappen: inget händer
  await tap(4, 200);
  ok((await ev(() => window.__jl.G.guideStep)) === i && (await ev(() => window.__jl.G.modal)) === 'guide', `steg ${i}: tryck bredvid gör inget`);
  await tapR(mal[i]);
}
const slut = await ev(() => ({ m: window.__jl.G.modal, scr: window.__jl.G.screen }));
ok(slut.m !== 'guide' && slut.scr === 'home', 'guiden stängs efter sista knappen, spelaren är kvar på hemskärmen');
ok(errs.length === 0, 'inga sidfel ' + errs.join(' | '));
await br.close(); srv.close();
console.log(fel ? `${fel} FEL` : 'ALLA OK'); process.exit(fel ? 1 : 0);
