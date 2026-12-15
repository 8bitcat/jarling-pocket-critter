// Prestationsbilderna till Game Center (1024×1024 PNG, utan genomskinlighet) i spelets egen stil: prestationens ikon
// (js/data.js ACH[].icon, ritad med gfx.icon) på en mässingsmedaljong mot kvällshimmel. → app/store/gc/kb_<id>.png
//   node tools/gc-bilder.mjs            rita alla
//   node app/tools/asc-gc.mjs bilder app/store/gc [--byt]   ladda upp
import { chromium } from 'playwright';
import fs from 'fs';
import path from 'path';
import { startServer } from './serve.mjs';

const PORT = 8987, UT = path.join('app', 'store', 'gc');
fs.mkdirSync(UT, { recursive: true });
await startServer(PORT);
const b = await chromium.launch();
const pg = await b.newPage();
await pg.goto(`http://127.0.0.1:${PORT}/tools/ikon.html`).catch(() => {});
const bilder = await pg.evaluate(async () => {
  const { icon, disc, PAL } = await import('/js/gfx.js');
  const { ACH } = await import('/js/data.js');
  const { text, textW } = await import('/js/font.js');
  const ut = {};
  for (const a of ACH) {
    const S = 32, c0 = document.createElement('canvas'); c0.width = S; c0.height = S;
    const c = c0.getContext('2d'); c.imageSmoothingEnabled = false;
    // kvällshimmel i tre band
    const band = [PAL.blu2, PAL.blu1, PAL.sky1];
    for (let y = 0; y < S; y++) { c.fillStyle = band[Math.min(2, Math.floor(y / 11))]; c.fillRect(0, y, S, 1); }
    // medaljong: mörk kant, mässing, pergament i mitten
    disc(c, 16, 16, 14, PAL.gold4); disc(c, 16, 16, 13, PAL.gold2); disc(c, 16, 15, 12, PAL.gold1);
    disc(c, 16, 16, 10, PAL.gold3); disc(c, 16, 16, 9, PAL.cream);
    c.fillStyle = PAL.gold0; c.fillRect(10, 5, 4, 1); c.fillRect(7, 7, 2, 2);
    icon(c, a.icon, 8, 8);
    // våningsprestationerna (v10 … v50) får ett rött band med numret, så att de skiljer sig åt
    const nr = (a.id.match(/^v(\d+)$/) || [])[1];
    if (nr) {
      const w = textW(nr) + 6, x = 16 - Math.ceil(w / 2);
      c.fillStyle = PAL.gold4; c.fillRect(x - 1, 22, w + 2, 10);
      c.fillStyle = PAL.red1 || '#d04040'; c.fillRect(x, 23, w, 8);
      text(c, nr, 16, 23, { align: 'c', color: PAL.cream });
    }
    const big = document.createElement('canvas'); big.width = 1024; big.height = 1024;
    const g = big.getContext('2d'); g.imageSmoothingEnabled = false; g.drawImage(c0, 0, 0, 1024, 1024);
    ut['kb_' + a.id] = big.toDataURL('image/png').split(',')[1];
  }
  return ut;
});
for (const [id, b64] of Object.entries(bilder)) fs.writeFileSync(path.join(UT, id + '.png'), Buffer.from(b64, 'base64'));
console.log(`${Object.keys(bilder).length} bilder → ${UT}`);
await b.close();
process.exit(0);
