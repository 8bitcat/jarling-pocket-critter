// Bilderna till App Store-händelsen Winter Week (apprapporten p4): ritade med spelets egen grafik (rummet i vinterveckan,
// burken Snöglas och en Jarling i julmössa), utan text (Apple lägger namnet ovanpå). 1 bildpunkt = 6×6 skärmpixlar.
//   node tools/eventbilder.mjs → app/store/event/vinterveckan/kort.jpg (1920×1080) och sida.jpg (1080×1920)
import { chromium } from 'playwright';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { startServer } from './serve.mjs';
const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const UT = path.join(ROOT, 'app', 'store', 'event', 'vinterveckan');
fs.mkdirSync(UT, { recursive: true });
const PORT = 9700 + Math.floor(Math.random() * 200);
const srv = await startServer(PORT);
const br = await chromium.launch({ args: ['--use-angle=d3d11', '--enable-gpu', '--ignore-gpu-blocklist'] });
const pg = await br.newPage({ viewport: { width: 400, height: 400 } });
await pg.route('**/*8bitcat.io/**', (r) => r.fulfill({ status: 204, body: '' }));
await pg.goto(`http://127.0.0.1:${PORT}/?lang=en&dag=2026-12-20`);
await pg.waitForFunction(() => window.__jl?.ready, null, { timeout: 20000 });
const LAGEN = {
  kort: { W: 320, H: 180, win: [222, 28, 72, 62], bord: 150, burk: [104, 52, 112, 98] },
  sida: { W: 180, H: 320, win: [54, 44, 72, 62], bord: 258, burk: [34, 138, 112, 120] },
};
for (const [namn, L] of Object.entries(LAGEN)) {
  const b64 = await pg.evaluate(async (L) => {
    const A = await import('/js/art.js');
    const k = document.createElement('canvas'); k.width = L.W; k.height = L.H;
    const c = k.getContext('2d'); c.imageSmoothingEnabled = false;
    const V = { W: L.W, H: L.H, cx: 0, cw: L.W, top: 0, bot: 0, S: 1 };
    A.room(c, V, { t: 2.4, phase: 'dag', winter: true, wx: L.win[0], wy: L.win[1], ww: L.win[2], wh: L.win[3], tableY: L.bord });
    const [x, y, w, h] = L.burk;
    A.jarArt(c, x, y + (L.bord - (y + h)), w, h, {
      theme: 'snoglas', t: 1.2, place: { golvM: 'matta', sang: 'svampsang', hang: 'lykta', golvV: 'blomma', golvH: 'teleskop' },
      inner: (cc, fy) => A.creature(cc, 'rosenglans', x + w / 2 + 6, fy, { pose: 'idle', t: 0, hatt: 'julmossa' }),
    });
    const ut = document.createElement('canvas'); ut.width = L.W * 6; ut.height = L.H * 6;
    const u = ut.getContext('2d'); u.imageSmoothingEnabled = false; u.drawImage(k, 0, 0, ut.width, ut.height);
    return ut.toDataURL('image/jpeg', 0.92).split(',')[1];
  }, L);
  fs.writeFileSync(path.join(UT, namn + '.jpg'), Buffer.from(b64, 'base64'));
  console.log(`✓ ${namn}.jpg`);
}
await br.close(); srv.close?.();
