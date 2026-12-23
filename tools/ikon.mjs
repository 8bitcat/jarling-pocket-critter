// Ritar appikonen (assets/ui/appicon.png, 1024×1024) och startbilden (assets/ui/splash.png, 2732×2732) ur tools/ikon.html.
// Båda sparas som RGB utan alfakanal (PNG färgtyp 2), som Apple vill ha för appikonen (ITMS-90717).
// app/build.mjs kopierar dem till app/ios/App/App/Assets.xcassets (AppIcon + Splash).
//   node tools/ikon.mjs
import { chromium } from 'playwright';
import { startServer } from './serve.mjs';
import fs from 'fs';
import zlib from 'zlib';

const CRC = new Uint32Array(256).map((_, n) => { let c = n; for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1; return c >>> 0; });
const crc32 = (buf) => { let c = 0xffffffff; for (const b of buf) c = CRC[(c ^ b) & 0xff] ^ (c >>> 8); return (c ^ 0xffffffff) >>> 0; };
function chunk(typ, data) {
  const len = Buffer.alloc(4); len.writeUInt32BE(data.length);
  const td = Buffer.concat([Buffer.from(typ, 'ascii'), data]), crc = Buffer.alloc(4); crc.writeUInt32BE(crc32(td));
  return Buffer.concat([len, td, crc]);
}
// RGB-PNG (färgtyp 2, 8 bitar) av råa RGB-bytes
function pngRGB(w, h, rgb) {
  const rad = w * 3, raw = Buffer.alloc((rad + 1) * h);
  for (let y = 0; y < h; y++) { raw[y * (rad + 1)] = 0; rgb.copy(raw, y * (rad + 1) + 1, y * rad, (y + 1) * rad); }
  const ihdr = Buffer.alloc(13); ihdr.writeUInt32BE(w, 0); ihdr.writeUInt32BE(h, 4); ihdr[8] = 8; ihdr[9] = 2;
  return Buffer.concat([Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]), chunk('IHDR', ihdr), chunk('IDAT', zlib.deflateSync(raw, { level: 9 })), chunk('IEND', Buffer.alloc(0))]);
}

const PORT = 8993;
const srv = await startServer(PORT);
const b = await chromium.launch({ args: ['--use-angle=d3d11', '--enable-gpu', '--ignore-gpu-blocklist'] }); const pg = await b.newPage();
await pg.goto(`http://127.0.0.1:${PORT}/tools/ikon.html`); await pg.waitForFunction(() => window.__ut);
fs.mkdirSync('assets/ui', { recursive: true });
for (const [n, f] of [['appicon', 'ikon'], ['appicon2', 'ikon2'], ['splash', 'splash']]) {
  const { w, h, data } = await pg.evaluate((f) => {
    window.__ut[f]();
    const ut = document.getElementById('ut'), d = ut.getContext('2d').getImageData(0, 0, ut.width, ut.height).data;
    const rgb = new Uint8Array(ut.width * ut.height * 3);
    let alfa = 0;
    for (let i = 0, j = 0; i < d.length; i += 4, j += 3) { rgb[j] = d[i]; rgb[j + 1] = d[i + 1]; rgb[j + 2] = d[i + 2]; if (d[i + 3] !== 255) alfa++; }
    if (alfa) throw new Error(`${f}: ${alfa} genomskinliga bildpunkter`);
    let s = ''; for (let i = 0; i < rgb.length; i += 0x8000) s += String.fromCharCode.apply(null, rgb.subarray(i, i + 0x8000));
    return { w: ut.width, h: ut.height, data: btoa(s) };
  }, f);
  fs.writeFileSync(`assets/ui/${n}.png`, pngRGB(w, h, Buffer.from(data, 'base64')));
  console.log(`✓ assets/ui/${n}.png ${w}×${h} RGB`);
}
await b.close(); srv.close();
