// Ljudprov för iPhone-felet (16 dec): härmar Capacitors filserver, som svarar ljudfiler med status 0 (ok = false)
// fast filen kom, och räknar hur många ljudfiler som avkodas.
//   node tools/ljudprov.mjs          → alla effekter + musik ska avkodas, annars exit 1
// Kanalen msedge används, eftersom Playwrights egen Chromium saknar AAC (m4a).
import { chromium } from 'playwright';
import { startServer } from './serve.mjs';
const PORT = 9581 + Math.floor(Math.random() * 300);
const srv = await startServer(PORT);
const br = await chromium.launch({ channel: process.env.KANAL || 'msedge', args: ['--autoplay-policy=no-user-gesture-required'] });
const pg = await br.newPage();
await pg.addInitScript(() => {
  window.__ljud = { status0: 0, ok: 0, fel: 0 };
  const f0 = window.fetch.bind(window);
  window.fetch = async (u, o) => {
    const r = await f0(u, o);
    if (!/audio\//.test(String(u)) || !r.ok) return r;   // saknade filer (404) lämnas som de är
    window.__ljud.status0++;
    const buf = await r.arrayBuffer();
    return { ok: false, status: 0, arrayBuffer: async () => buf };   // så svarar WebViewAssetHandler på iPhone
  };
  const AC = window.AudioContext || window.webkitAudioContext, d0 = AC.prototype.decodeAudioData;
  AC.prototype.decodeAudioData = function (b, ...a) {
    return d0.call(this, b, ...a).then((x) => { window.__ljud.ok++; return x; }, (e) => { window.__ljud.fel++; throw e; });
  };
});
await pg.route('**/*.8bitcat.io/**', (r) => r.fulfill({ status: 503, body: '' }));
await pg.goto(`http://127.0.0.1:${PORT}/?lang=sv`);
await pg.waitForFunction(() => window.__jl?.ready, null, { timeout: 20000, polling: 300 });
await pg.evaluate(async () => { const s = await import('/js/sound.js'); s.unlock(); s.music('meny'); s.music('natt'); s.music('lek'); });
await pg.waitForTimeout(6000);
const r = await pg.evaluate(() => window.__ljud);
br.close().catch(() => {});   // close() hänger med Edge, process.exit nedan avslutar
const vantat = 21 + 3;   // de 21 effektfiler som finns (gaspa, snark och stad är syntljud) + 3 låtar
console.log(`hämtningar med status 0: ${r.status0}, avkodade: ${r.ok}, avkodningsfel: ${r.fel}`);
if (r.ok >= vantat && r.ok === r.status0 && r.fel === 0) { console.log('OK: ljudfilerna laddas fast servern svarar status 0'); process.exit(0); }
console.log('FEL: ljudfilerna kastas bort vid status 0'); process.exit(1);
