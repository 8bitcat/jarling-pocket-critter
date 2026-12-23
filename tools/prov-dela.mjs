// Prov för delning och «Fler spel» (kontrolltornet 15 dec): allt delat bär App Store-länken,
// Fler spel visar listan från appar.8bitcat.io och reservlistan utan nät.
//   node tools/prov-dela.mjs
import { chromium } from 'playwright';
import { startServer } from './serve.mjs';
import fs from 'fs';
const PORT = 9000 + Math.floor(Math.random() * 900);
const srv = await startServer(PORT);
fs.mkdirSync('shots', { recursive: true });
const b = await chromium.launch({ args: ['--use-angle=d3d11', '--enable-gpu', '--ignore-gpu-blocklist'] });
const fel = [], ok = [];
const kolla = (v, t) => { (v ? ok : fel).push(t); console.log(v ? '✓' : '✗', t); };
async function sida(online) {
  const ctx = await b.newContext({ viewport: { width: 393, height: 852 }, deviceScaleFactor: 3, hasTouch: true });
  const pg = await ctx.newPage();
  pg.on('pageerror', (e) => fel.push('pageerror: ' + e.message));
  await pg.route('**/jarling.8bitcat.io/**', (r) => r.fulfill({ status: 200, contentType: 'application/json', body: '{"ok":true,"kod":"482915","vanner":[]}' }));
  await pg.route('**/stats.8bitcat.io/**', (r) => r.fulfill({ status: 204, body: '' }));
  if (!online) { await pg.route('**/appar.8bitcat.io/**', (r) => r.abort()); await pg.route('**/*.mzstatic.com/**', (r) => r.abort()); }
  // fånga det som delas: navigator.share (iOS-vägen i webbvyn) och urklipp
  await pg.addInitScript(() => {
    window.__delat = [];
    navigator.share = async (d) => { window.__delat.push(d); };
    navigator.canShare = () => false;
  });
  await pg.goto(`http://127.0.0.1:${PORT}/?lang=sv&notch&prov`);
  await pg.waitForTimeout(1200);
  await pg.evaluate(() => { window.__jl.goHome(); });
  return pg;
}
// 1. online: dela resultat + bjud in, och Fler spel från tjänsten
let pg = await sida(true);
const delat = await pg.evaluate(async () => {
  const m = await import('/js/share.js');
  await m.shareForm('Lumi', 'Rosenglans', 7);
  await m.shareInvite('482915');
  return window.__delat;
});
console.log(JSON.stringify(delat));
kolla(delat.length === 2, 'två delningar gick iväg');
for (const d of delat) {
  kolla(d.url === 'https://apps.apple.com/app/id6847475800', `länken är App Store: ${d.url}`);
  kolla(!/8bitcat\.(io|github)/.test(JSON.stringify(d)), 'ingen 8bitcat-webbplats i det delade');
}
kolla(/482915/.test(delat[1]?.text || ''), 'koden står i inbjudan');
await pg.evaluate(() => { const G = window.__jl.G; G.queue = []; G.modal = 'more'; });
await pg.waitForTimeout(4000);
const lista = await pg.evaluate(() => JSON.parse(localStorage.getItem(Object.keys(localStorage).find((k) => k.startsWith('flerspel8:'))) || 'null'));
kolla(lista?.appar?.length > 0, `listan från appar.8bitcat.io: ${lista?.appar?.length} spel`);
kolla(!lista?.appar?.some((a) => a.bundle === 'io.eightbitcat.jarling'), 'Jarling själv är inte med');
await pg.screenshot({ path: 'shots/prov-fler-online.png' });
await pg.context().close();
// 2. utan nät: reservlistan
pg = await sida(false);
await pg.evaluate(() => { const G = window.__jl.G; G.queue = []; G.modal = 'more'; });
await pg.waitForTimeout(6500);
await pg.screenshot({ path: 'shots/prov-fler-offline.png' });
const off = await pg.evaluate(async () => { const r = await window.flerspel8.hamta({ app: 'jarling', bundle: 'io.eightbitcat.jarling', reserv: [{ id: '1', namn: 'x' }] }); return r; });
kolla(off.length === 1 && off[0].id === '1', 'utan nät används reservlistan');
const delOff = await pg.evaluate(async () => { navigator.share = undefined; let k = ''; navigator.clipboard.writeText = async (t) => { k = t; }; const m = await import('/js/share.js'); await m.shareInvite('482915'); return k; });
kolla(/apps\.apple\.com\/app\/id6847475800/.test(delOff) && /482915/.test(delOff), `utan delningsruta kopieras: ${delOff}`);
await b.close(); srv.close?.();
console.log(fel.length ? `FEL: ${fel.length}` : 'inga fel');
process.exit(fel.length ? 1 : 0);
