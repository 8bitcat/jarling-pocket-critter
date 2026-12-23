// Köpens granskningsbild för App Review: butiken i spelet på engelska, iPhone 5,5" (1242×2208, JPEG).
//   node tools/granskningsbild.mjs     → app/store/iap/granskning.jpg   (sedan: node app/tools/asc-iap.mjs allt)
// Ägget kläcks först, och Startburkens 72-timmarserbjudande sätts igång så att alla köpen syns i listan.
import { chromium } from 'playwright';
import { mkdirSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { startServer } from './serve.mjs';

const PORT = 8981 + Math.floor(Math.random() * 500);
const srv = await startServer(PORT);
const br = await chromium.launch({ args: ['--use-angle=d3d11', '--enable-gpu', '--ignore-gpu-blocklist'] });
const pg = await br.newPage({ viewport: { width: 414, height: 736 }, deviceScaleFactor: 3 });
const errs = [];
pg.on('pageerror', (e) => errs.push(e.message));
await pg.route('**/stats.8bitcat.io/**', (r) => r.fulfill({ status: 204, body: '' }));
await pg.route('**/appar.8bitcat.io/**', (r) => r.fulfill({ status: 503, body: '' }));
await pg.route('**/jarling.8bitcat.io/**', (r) => r.fulfill({ status: 200, contentType: 'application/json', body: '{"ok":true,"kod":"482915","vanner":[],"presenter":[]}' }));
await pg.goto(`http://127.0.0.1:${PORT}/?lang=en&notch=1`);
await pg.waitForFunction(() => window.__jl?.ready, null, { timeout: 20000 });
const ev = (f, a) => pg.evaluate(f, a);
const tap = async (key) => {
  const p = await ev((k) => { const R = window.__jl.G.rects[k], v = window.__jl.V, r = document.getElementById('game').getBoundingClientRect(); return R && [(R.x + R.w / 2) * r.width / v.W, (R.y + R.h / 2) * r.height / v.H]; }, key);
  if (!p) throw new Error('ingen rect ' + key);
  await pg.mouse.click(p[0], p[1]); await pg.waitForTimeout(150);
};
for (let i = 0; i < 3; i++) await tap('burk');
await pg.waitForTimeout(2600);
await ev(() => { const { G, S } = window.__jl; G.modal = null; G.queue.length = 0; S.seen.startOffer = Date.now(); G.modal = 'shop'; G.mdata = {}; });
await pg.waitForTimeout(800);
mkdirSync('app/store/iap', { recursive: true });
const png = 'app/store/iap/granskning.png';
await pg.screenshot({ path: png });
await br.close(); srv.close();
if (errs.length) console.log('sidfel:', errs.join('\n'));
// PNG → JPEG (Pillow), 1242×2208 utan alfa
execFileSync('python', ['-c', `from PIL import Image; im = Image.open('${png}').convert('RGB'); assert im.size == (1242, 2208), im.size; im.save('app/store/iap/granskning.jpg', quality=92)`], { stdio: 'inherit' });
execFileSync('python', ['-c', `import os; os.remove('${png}')`]);
console.log('✓ app/store/iap/granskning.jpg 1242×2208');
