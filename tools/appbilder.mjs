// App Store-skärmbilder ur riktigt spel (aldrig startbilden, APPLE-FEL B 2.3.3), stående, på spelets 15 språk.
//   node tools/appbilder.mjs [språk,språk…] [iphone69|iphone65]
//   → app/store/skarmbilder/<språk>/iphone69-N.png (1320×2868) och iphone65-N.png (1242×2688)
// Bilderna: 1 burken med en vuxen Rosenglans och möbler, 2 förvandlingen, 3 formboken, 4 eldflugeleken,
// 5 besöket hos en vän med presenterna, 6 möblerna, 7 natten när Jarlingen sover.
import { chromium } from 'playwright';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { startServer } from './serve.mjs';
const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const ALLA = ['en', 'sv', 'de', 'fr', 'es', 'it', 'pt', 'nl', 'nb', 'da', 'fi', 'pl', 'tr', 'id', 'cs'];
const SPRAK = process.argv[2] ? process.argv[2].split(',') : ALLA;
const ENHET = { iphone69: { vp: [440, 956], dpr: 3 }, iphone65: { vp: [414, 896], dpr: 3 } };
const ENHETER = process.argv[3] ? [process.argv[3]] : Object.keys(ENHET);
const VANNER = { ok: true, kod: '482915', vanner: [
  { kod: '222333', namn: 'Mossy Owl', rang: 12, streak: 9, inne: true, burk: { form: 'daggdrake', namn: 'Pim', tema: 'frost', mobler: ['lykta', 'svampsang', 'blomma', 'teleskop'] }, gav: false },
  { kod: '555111', namn: 'Tiny Sparrow', rang: 7, streak: 4, inne: false, burk: { form: 'drombar', namn: 'Sol', tema: 'barnsten', mobler: ['matta', 'boll'] }, gav: false },
] };
const PORT = 9300 + Math.floor(Math.random() * 300);
const srv = await startServer(PORT);
const br = await chromium.launch({ args: ['--use-angle=d3d11', '--enable-gpu', '--ignore-gpu-blocklist'] });
const fel = [];
for (const lang of SPRAK) for (const enh of ENHETER) {
  const E = ENHET[enh];
  const pg = await br.newPage({ viewport: { width: E.vp[0], height: E.vp[1] }, deviceScaleFactor: E.dpr, hasTouch: true });
  pg.on('pageerror', (e) => fel.push(`${lang} ${enh}: ${e.message}`));
  await pg.route('**/stats.8bitcat.io/**', (r) => r.fulfill({ status: 204, body: '' }));
  await pg.route('**/appar.8bitcat.io/**', (r) => r.fulfill({ status: 503, body: '' }));
  await pg.route('**/jarling.8bitcat.io/**', (r) => r.fulfill({ status: 200, contentType: 'application/json', body: r.request().url().includes('/presenter') ? '{"presenter":[]}' : JSON.stringify(VANNER) }));
  await pg.addInitScript(() => { localStorage.clear(); localStorage.setItem('jarling.ljud', JSON.stringify({ music: false, sfx: false })); });
  await pg.goto(`http://127.0.0.1:${PORT}/?lang=${lang}&notch=1`);
  await pg.waitForFunction(() => window.__jl?.ready, null, { timeout: 20000 });
  // en spelare en vecka in: en vuxen Rosenglans i en möblerad burk, två som flyttat ut, 13 former och en svit
  await pg.evaluate(async () => {
    const St = await import('/js/state.js'), J8 = await import('/js/jarling.js');
    const S = St.S, J = St.jar();
    J8.hatch(J);
    const h = new Date().getHours(); St.spola(((14 - h) + 24) % 24);   // mitt på dagen
    Object.assign(J, { form: 'rosenglans', stage: 4, namn: 'Lumi', mat: 96, lek: 94, ren: 97, tema: 'barnsten', place: { hang: 'stjarnmobil', sang: 'svampsang', golvH: 'teleskop', golvV: 'blomma', bak: 'bokhylla' } });
    for (const f of ['matta', 'boll', 'lykta', 'blomma', 'svampsang', 'bokhylla', 'stjarnmobil', 'teleskop']) S.furn[f] = 1;
    S.themes.barnsten = 1; S.themes.frost = 1;
    for (const f of ['pip', 'hopp', 'bar', 'moss', 'glanshopp', 'dromhopp', 'glansbar', 'delbar', 'daggmossa', 'stjarnhopp', 'rosenglans', 'mossbjorn', 'gladhopp']) S.forms[f] = Date.now();
    S.shelf = [{ form: 'stjarnhopp', namn: 'Bo' }, { form: 'mossbjorn', namn: 'Moss' }];
    S.glimmer = 1240; S.streak = { n: 12, last: St.today(), best: 12, freeze: '' }; S.sessions = 2; S.seen.first = 1; S.seen.guide = 1;
    S.tot.forv = 9;
    St.persist();
    const G = window.__jl.G; G.modal = null; G.queue.length = 0;
  });
  const mapp = path.join(ROOT, 'app', 'store', 'skarmbilder', lang);
  fs.mkdirSync(mapp, { recursive: true });
  let n = 0;
  const bild = async (vanta = 600) => { await pg.waitForTimeout(vanta); await pg.screenshot({ path: path.join(mapp, `${enh}-${++n}.png`) }); };
  const modal = (m, d = {}) => pg.evaluate(([m, d]) => { const G = window.__jl.G; G.queue.length = 0; G.modal = m; G.mdata = d; }, [m, d]);
  const stang = () => pg.evaluate(() => { const G = window.__jl.G; G.modal = null; G.queue.length = 0; });
  // 1 burken
  await bild(900);
  // 2 förvandlingen
  await modal('forv', { from: 'glansbar', to: 'rosenglans', first: true, t0: -10 }); await bild(); await stang();
  // 3 formboken med en vald form
  await pg.evaluate(() => { const G = window.__jl.G; G.fbTab = 'j'; G.fbSel = 'rosenglans'; });
  await modal('formbok'); await bild(); await stang();
  await pg.evaluate(() => { window.__jl.G.fbSel = null; });
  // 4 eldflugeleken: fånga några flugor på riktigt
  await pg.evaluate(async () => { (await import('/js/lek.js')).startLek(); });
  await pg.waitForTimeout(3500);
  for (let i = 0; i < 6; i++) {
    const p = await pg.evaluate(async () => { const R = (await import('/js/lek.js')).lekNu(), f = R?.flies?.[0]; if (!f) return null; const v = window.__jl.V, r = document.getElementById('game').getBoundingClientRect(); return [f.x * r.width / v.W, f.y * r.height / v.H]; });
    if (p) { await pg.mouse.click(p[0], p[1]); }
    await pg.waitForTimeout(500);
  }
  await bild(300);
  await pg.evaluate(async () => { const R = (await import('/js/lek.js')).lekNu(); R.over = true; window.__jl.goHome(); });
  await stang();
  // 5 besöket hos en vän
  await modal('besok', { f: VANNER_F() }); await bild(); await stang();
  // 6 möblerna
  await pg.evaluate(() => { window.__jl.G.mbTab = 'mobel'; });
  await modal('mobler'); await bild(); await stang();
  // 7 natten
  await pg.evaluate(async () => { const St = await import('/js/state.js'); const J = St.jar(); J.sleep = { from: Date.now() - 4 * 3600e3 }; });
  await bild(900);
  console.log(`✓ ${lang} ${enh}: ${n} bilder`);
  await pg.close();
}
function VANNER_F() { const v = VANNER.vanner[0]; return { kod: v.kod, namn: v.namn, burk: v.burk }; }
await br.close(); srv.close?.();
console.log(fel.length ? 'FEL:\n' + fel.join('\n') : 'inga sidfel');
process.exit(fel.length ? 1 : 0);
