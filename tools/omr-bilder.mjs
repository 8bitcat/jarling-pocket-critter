// Omritningen (23 dec 2026): en bild av varje skärm, samma scener före och efter.
//   node tools/omr-bilder.mjs fore|efter [scen,scen…]   → tools/out/omritning/<scen>-<fore|efter>.png (390×844, dpr 3)
// Klockan spolas till 14 (natt: 23) och dagen är fast, så att bilderna går att jämföra. Allt ritas på grafikkortet.
import { chromium } from 'playwright';
import { mkdirSync, writeFileSync } from 'node:fs';
import { startServer } from './serve.mjs';
const LAGE = process.argv[2] || 'efter', BARA = process.argv[3] ? process.argv[3].split(',') : null;
const UT = 'tools/out/omritning'; mkdirSync(UT, { recursive: true });
const PORT = 9100 + Math.floor(Math.random() * 800), srv = await startServer(PORT);
const br = await chromium.launch({ args: ['--use-angle=d3d11', '--enable-gpu', '--ignore-gpu-blocklist'] });
const errs = [];
const VAN = { kod: '222333', namn: 'Mossy Owl', rang: 3, streak: 4, inne: true, burk: { form: 'daggdrake', namn: 'Pim', tema: 'rosa', mobler: ['svampsang', 'lykta', 'svampbord', 'hatt_rosett'] }, gav: false };
async function sida(dag, tim = 14) {
  const pg = await br.newPage({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 3 });
  pg.on('console', (m) => { if (m.type() === 'error' && !/Failed to load resource/.test(m.text())) errs.push(m.text()); });
  pg.on('pageerror', (e) => errs.push('PAGEERROR ' + e.message + ' ' + (e.stack || '').split('\n')[1]));
  await pg.route('**/stats.8bitcat.io/**', (r) => r.fulfill({ status: 204, body: '' }));
  await pg.route('**/appar.8bitcat.io/**', (r) => r.fulfill({ status: 503, body: '' }));
  await pg.route('**/jarling.8bitcat.io/**', (r) => r.fulfill({ status: 200, contentType: 'application/json', body: r.request().url().includes('/presenter') ? '{"presenter":[]}' : JSON.stringify({ ok: true, kod: '482915', vanner: [VAN] }) }));
  // spelets klocka drivs för hand: ingen bildruta ritas i onödan, och bilderna blir lika varje gång
  await pg.addInitScript(() => { let f = null, t = 1000; window.requestAnimationFrame = (g) => { f = g; return 1; }; window.__steg = (ms) => { const g = f; f = null; t += ms; if (g) g(t); }; performance.now = () => t; let s = 7; Math.random = () => ((s = (s * 16807) % 2147483647) / 2147483647); });
  await pg.goto(`http://127.0.0.1:${PORT}/?lang=sv&notch=1&prov&dag=${dag}`);
  await pg.waitForFunction(() => window.__jl?.ready, null, { timeout: 60000 });
  await pg.evaluate(async (tim) => { const St = await import('/js/state.js'); St.spola(((tim - new Date().getHours()) + 24) % 24); }, tim);
  return pg;
}
const mata = (pg, o) => pg.evaluate(async (o) => {
  const St = await import('/js/state.js'), J8 = await import('/js/jarling.js'), S = St.S, J = St.jar(), G = window.__jl.G;
  if (!J.stage || !J.form) J8.hatch(J);
  Object.assign(J, { form: 'rosenglans', stage: 4, namn: 'Lumi', mat: 96, lek: 74, ren: 97, tema: 'glas', hatt: 'ingen', sleep: null, place: {} }, o);
  for (const f of ['matta', 'boll', 'lykta', 'blomma', 'svampsang', 'bokhylla', 'stjarnmobil', 'teleskop']) S.furn[f] = 1;
  S.themes.barnsten = 1; S.themes.frost = 1; S.hattar = { rosett: 1, krona: 1, blomkrans: 1 };
  for (const f of ['pip', 'hopp', 'bar', 'moss', 'glanshopp', 'dromhopp', 'glansbar', 'delbar', 'daggmossa', 'stjarnhopp', 'rosenglans', 'mossbjorn', 'gladhopp']) S.forms[f] = Date.now();
  S.shelf = [{ form: 'stjarnhopp', namn: 'Bo' }, { form: 'mossbjorn', namn: 'Moss' }];
  S.glimmer = 1240; S.sessions = 2; Object.assign(S.seen, { first: 1, guide: 1, forstaDag: 1, startOffer: 0 }); S.tot.forv = 9; S.tot.lek = 8;
  G.modal = null; G.queue.length = 0;
}, o);
const modal = (pg, m, d = {}) => pg.evaluate(([m, d]) => { const G = window.__jl.G; G.queue.length = 0; G.modal = m; G.mdata = d; }, [m, d]);
const satt = (pg, o) => pg.evaluate((o) => { Object.assign(window.__jl.G, o); }, o);
const FULL = { hang: 'stjarnmobil', sang: 'svampsang', golvH: 'tekopp', golvV: 'blomma', golvM: 'matta', bak: 'bokhylla' };
const D = '2026-11-20';
// duken sparas direkt (1 bildpunkt = 1 pixel): snabbt även när datorn är hårt belastad. tools/omr-sida.py förstorar med heltal
async function bild(pg, n, vanta = 350) {
  if (BARA && !BARA.includes(n)) return;
  const png = await pg.evaluate(async (ms) => { for (let k = 0; k < ms; k += 50) window.__steg(50); await new Promise((r) => setTimeout(r, 0)); window.__steg(50); return document.getElementById('game').toDataURL('image/png'); }, vanta);
  writeFileSync(`${UT}/${n}-${LAGE}.png`, Buffer.from(png.split(',')[1], 'base64')); antal++;
}
let antal = 0;
// varje grupp är en egen sida, och grupperna körs samtidigt; scenerna i en grupp tas i ordning
const RUTOR1 = [['mata', 'mata'], ['lekval', 'lekval'], ['formbok', 'formbok', {}, { fbTab: 'j', fbSel: null }], ['formbok-vald', 'formbok', {}, { fbSel: 'rosenglans' }], ['formbok-skymning', 'formbok', {}, { fbTab: 's', fbSel: null }], ['mal', 'formbok', {}, { fbTab: 'mal' }],
  ['mobler', 'mobler', {}, { mbTab: 'mobel' }], ['teman', 'mobler', {}, { mbTab: 'tema' }], ['hattar', 'mobler', {}, { mbTab: 'hatt' }]];
const RUTOR2 = [['vanner', 'friends'], ['besok', 'besok', { f: VAN }], ['butik', 'shop'], ['gava', 'gift'], ['svit', 'streak'], ['vaxt', 'vaxt'], ['gladje', 'gladje'], ['installningar', 'settings'], ['sprak', 'lang'], ['notis', 'notis'],
  ['presenter', 'presenter', { list: [{ fran: 'Mossy Owl', sak: 'bar' }, { fran: 'Tant Tuva', sak: 'eldfluga' }] }], ['forvandling', 'forv', { from: 'glansbar', to: 'rosenglans', first: true, t0: -10 }], ['namn', 'namn', { first: true }], ['minnen', 'minnen']];
const GRUPPER = [
  async () => {
    const pg = await sida(D);
    await bild(pg, 'agg');
    await mata(pg, { form: 'pip', stage: 1 }); await bild(pg, 'hem-pip');
    await mata(pg, { form: 'hopp', stage: 2, place: { hang: 'lykta', golvV: 'boll', golvH: 'svampbord' }, tema: 'frost' }); await bild(pg, 'hem-hopp');
    await mata(pg, { place: FULL, tema: 'barnsten' }); await bild(pg, 'hem-vuxen');
    await mata(pg, { form: 'mossbjorn', ren: 30, place: { hang: 'gunga', bak: 'teleskop', golvV: 'sten' }, tema: 'rosa' });
    await satt(pg, { stad: { spots: [{ k: 0, u: 0.2, v: 0.3 }, { k: 1, u: 0.7, v: 0.5 }, { k: 2, u: 0.4, v: 0.8 }, { k: 0, u: 0.85, v: 0.2 }] } });
    await bild(pg, 'stada'); await satt(pg, { stad: null });
    await mata(pg, { form: 'daggdrake', place: { hang: 'guldlykta', golvM: 'matta' }, tema: 'stjarnnatt' });
    await pg.evaluate(() => { window.__jl.jar().sleep = { from: Date.now() + Number(localStorage.getItem('jarling.prov.off') || 0) }; }); await bild(pg, 'sover');
    await pg.close();
  },
  async () => {
    const pg = await sida(D); await mata(pg, { place: FULL });
    for (const [n, m, d, g] of RUTOR1) { if (g) await satt(pg, g); await modal(pg, m, d || {}); await bild(pg, n); }
    await pg.close();
  },
  async () => {
    const pg = await sida(D); await mata(pg, { place: FULL });
    for (const [n, m, d] of RUTOR2) { await modal(pg, m, d || {}); await bild(pg, n, n === 'vanner' ? 900 : 350); }
    await pg.close();
  },
  async () => {
    const pg = await sida(D); await mata(pg, {});
    await pg.evaluate(async () => { (await import('/js/lek.js')).startLek('flugor'); }); await bild(pg, 'lek-eldflugor', 3200);
    await pg.evaluate(async () => { const L = await import('/js/lek.js'); L.lekNu().over = true; window.__jl.goHome(); L.startLek('bubbel'); }); await bild(pg, 'lek-bubblor', 3600);
    await pg.close();
  },
  // 1.2.0: möbelnivåernas utseende och Para ihop
  async () => {
    const pg = await sida(D), niva = (n) => pg.evaluate((n) => { const S = window.__jl.S; for (const k of ['matta', 'boll', 'lykta', 'blomma', 'sten', 'svampsang', 'svampbord', 'gunga', 'bokhylla', 'stjarnmobil', 'tekopp', 'teleskop']) S.furn[k] = n; }, n);
    await mata(pg, { place: FULL, tema: 'havsglas' }); await niva(4); await bild(pg, 'niva4');
    await mata(pg, { place: { ...FULL, hang: 'lykta', golvH: 'svampbord', golvV: 'boll' }, tema: 'ormbunke' }); await niva(7); await bild(pg, 'niva7');
    await mata(pg, { place: FULL, tema: 'barglas' }); await niva(10); await bild(pg, 'niva10');
    await satt(pg, { mbTab: 'mobel' }); await modal(pg, 'mobler'); await bild(pg, 'mobler-niva10');
    await modal(pg, 'nystil', { id: 'svampsang', lv: 7, stil: 2 }); await bild(pg, 'nystil');
    await satt(pg, { modal: null });
    await pg.evaluate(async () => { const L = await import('/js/lek.js'); L.startLek('par'); const K = L.lekNu().kort; for (const i of [0, 1, 4, 6, 7, 11]) { const k = K[i]; k.upp = true; k.t = 0; } const p = K[0].par; K.forEach((k) => { if (k.par === p) { k.upp = k.klar = true; k.t = 0; } }); L.lekNu().caught = 1; }); await bild(pg, 'par', 600);
    await pg.close();
  },
  async () => {
    const pg = await sida('2026-12-23'); await mata(pg, { form: 'snohopp', hatt: 'julmossa', tema: 'snoglas', place: { hang: 'stjarnmobil', golvH: 'blomma' } }); await bild(pg, 'vinter'); await pg.close();
    const p2 = await sida(D, 23); await mata(p2, { form: 'stjarnjarling', place: { hang: 'lykta', sang: 'svampsang' } }); await bild(p2, 'natt'); await p2.close();
  },
];
const t0 = Date.now();
try { for (const x of await Promise.allSettled(GRUPPER.map((g) => g()))) if (x.status === 'rejected') errs.push('SCEN: ' + x.reason.message.split('\n')[0]); } finally { await br.close(); srv.close?.(); }
console.log(errs.length ? 'FEL:\n' + [...new Set(errs)].join('\n') : 'inga konsolfel', antal + ' bilder', Math.round((Date.now() - t0) / 1000) + ' s');
process.exit(errs.length ? 1 : 0);
