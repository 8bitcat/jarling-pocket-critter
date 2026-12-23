// Prov utan nät (Apple 2.1a): alla anrop utanför den egna servern bryts. Spelet ska ändå starta och gå att spela.
import { chromium } from 'playwright';
import { startServer } from './serve.mjs';
const PORT = 9600 + Math.floor(Math.random() * 300);
const srv = await startServer(PORT);
const br = await chromium.launch({ args: ['--use-angle=d3d11', '--enable-gpu', '--ignore-gpu-blocklist'] });
const pg = await br.newPage({ viewport: { width: 393, height: 852 }, deviceScaleFactor: 2 });
const errs = [];
pg.on('pageerror', (e) => errs.push(e.message));
await pg.route((u) => !u.href.startsWith(`http://127.0.0.1:${PORT}/`), (r) => r.abort('internetdisconnected'));
const t0 = Date.now();
await pg.goto(`http://127.0.0.1:${PORT}/?lang=en`);
await pg.waitForFunction(() => window.__jl?.ready, null, { timeout: 15000 });
const ms = Date.now() - t0;
// kläck ägget med tre tryck, mata, öppna rutorna som annars hämtar från nätet, och starta leken
const tapR = async (k) => { const p = await pg.evaluate((k) => { const R = window.__jl.G.rects[k], v = window.__jl.V, r = document.getElementById('game').getBoundingClientRect(); return [(R.x + R.w / 2) * r.width / v.W, (R.y + R.h / 2) * r.height / v.H]; }, k); await pg.mouse.click(p[0], p[1]); await pg.waitForTimeout(200); };
for (let i = 0; i < 3; i++) await tapR('burk');
await pg.waitForTimeout(2600);   // kläckningen tar 2,3 s innan namnrutan kommer
await pg.evaluate(() => { const G = window.__jl.G; G.modal = null; G.queue = []; });
for (const m of ['friends', 'shop', 'more', 'gift', 'mata']) { await pg.evaluate((k) => { const G = window.__jl.G; G.queue = []; G.modal = k; G.mdata = {}; }, m); await pg.waitForTimeout(1200); }
await pg.evaluate(() => { const G = window.__jl.G; G.modal = null; G.queue = []; });
await tapR('leka');
await pg.waitForTimeout(800);
const ok = await pg.evaluate(() => window.__jl.G.screen === 'lek' && window.__jl.jar().stage === 1);
await pg.screenshot({ path: 'shots/utan-nat.png' });
console.log(`start utan nät: ${ms} ms · kläckt och leken igång: ${ok} · sidfel: ${errs.length ? errs.join(' | ') : 'inga'}`);
await br.close(); srv.close?.();
process.exit(ok && !errs.length ? 0 : 1);
