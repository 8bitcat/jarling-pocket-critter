// Balansprov (23 dec 2026): spelar starten med riktiga tryck i 390×844, de tre lekarna, köp och möbelnivåer, sviten som pausar
// och gamla sparfiler från 1.1.1.   node tools/balansprov.mjs [mapp med sparfiler *.json]  → shots/bal-*.png
import { chromium } from 'playwright';
import fs from 'node:fs';
import { startServer } from './serve.mjs';
const PORT = 9000 + Math.floor(Math.random() * 900), MAPP = process.argv[2];
fs.mkdirSync('shots', { recursive: true });
const srv = await startServer(PORT), br = await chromium.launch({ args: ['--use-angle=d3d11', '--enable-gpu', '--ignore-gpu-blocklist'] });
let fel = 0; const ok = (b, s) => { console.log((b ? '✓ ' : '✗ ') + s); if (!b) fel++; };
const errs = [];
async function ny(q, spar) {
  const cx = await br.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 3 }), pg = await cx.newPage();
  pg.on('pageerror', (e) => errs.push(e.message));
  await pg.route('**/*.8bitcat.io/**', (r) => r.fulfill({ status: 200, contentType: 'application/json', body: '{"ok":true,"kod":"482915","vanner":[]}' }));
  if (spar) await pg.addInitScript((s) => { if (!localStorage.getItem('jarling.save')) localStorage.setItem('jarling.save', s); }, spar);
  await pg.goto(`http://127.0.0.1:${PORT}/?prov&notch=1&${q}`); await pg.waitForFunction(() => window.__jl?.ready, null, { timeout: 30000 });
  const ev = (f, a) => pg.evaluate(f, a);
  const tap = async (x, y, w = 120) => { const p = await ev(([x, y]) => { const v = window.__jl.V, r = document.getElementById('game').getBoundingClientRect(); return [x * r.width / v.W, y * r.height / v.H]; }, [x, y]); await pg.mouse.click(p[0], p[1]); await pg.waitForTimeout(w); };
  const tapR = async (k) => { await pg.waitForFunction((k) => window.__jl.G.rects[k], k, { timeout: 15000 }); const R = await ev((k) => window.__jl.G.rects[k], k); await tap(R.x + R.w / 2, R.y + R.h / 2, 250); };
  const shot = (n) => pg.screenshot({ path: `shots/bal-${n}.png` });
  const st = () => ev(() => { const { G, S } = window.__jl; return { m: G.modal, s: G.screen, g: S.glimmer, step: G.guideStep, md: G.mdata && { title: G.mdata.title, body: G.mdata.body, again: G.mdata.again } }; });
  const ut = () => ev(() => { const G = window.__jl.G; G.modal = null; G.queue.length = 0; });
  // spelar en lek med riktiga tryck på det som finns; perSek = hur många tryck per sekund (en lugn spelare)
  const lek = async (max = 200) => { const t0 = Date.now(); while ((await st()).s === 'lek' && Date.now() - t0 < max * 1000) {
    const p = await ev(async () => { const R = (await import('/js/lek.js')).lekNu(); if (!R || R.over) return null; if (R.mode === 'par') { const L = await import('/js/lek.js'); if (R.vanta || R.slutT) return null; const upp = R.kort.find((k) => k.upp && !k.klar); let i = upp && Math.random() < 0.5 ? R.kort.findIndex((k) => k.par === upp.par && !k.upp) : -1; if (i < 0) { const a = R.kort.map((k, n) => n).filter((n) => !R.kort[n].upp); i = a[Math.floor(Math.random() * a.length)]; } const q = L.kortRuta(i); return { x: q.x + q.w / 2, y: q.y + q.h / 2 }; } if (R.mode === 'bubbel') { const b = R.bubs[Math.floor(Math.random() * R.bubs.length)]; return b && { x: b.x, y: b.y }; } const f = R.flies[0]; return f && { x: f.x, y: f.y }; });
    if (p) await tap(p.x, p.y, 700); else await pg.waitForTimeout(200); } return Math.round((Date.now() - t0) / 1000); };
  return { pg, ev, tap, tapR, shot, st, ut, lek, cx };
}
// ---------- 1. ny spelare, i spelets egen takt ----------
{
  const P = await ny('lang=sv&dag=2027-02-15'), T0 = Date.now(), min = () => ((Date.now() - T0) / 60000).toFixed(1);
  for (let i = 0; i < 3; i++) await P.tapR('burk');
  await P.pg.waitForTimeout(3200);
  ok((await P.st()).m === 'namn', 'ägget kläcks på tre tryck och namnet visas');
  const V = await P.ev(() => ({ ...window.__jl.V }));
  await P.ev(() => { window.__jl.G.close(); }); await P.pg.waitForTimeout(200);
  ok((await P.st()).m === 'guide', 'guiden kommer efter namnet');
  for (const [i, k] of ['burk', 'mata', 'leka', 'vaxt', 'formbok', 'sov'].entries()) for (let n = 0; n < 5; n++) { const x = await P.st(); if (x.m !== 'guide' || (x.step | 0) > i) break; await P.tapR(k); await P.pg.waitForTimeout(300); }   // datorn kan vara långsam
  { const x = await P.st(); ok(x.m == null, 'guiden går att trycka igenom ' + (x.m ? JSON.stringify([x, errs]) : '')); }
  await P.tapR('leka'); await P.pg.waitForTimeout(600); ok((await P.st()).s === 'lek', 'första leken startar direkt');
  await P.lek(); await P.pg.waitForTimeout(500); const s1 = await P.st(); ok(/reward/.test(s1.m) && s1.md.again === 'val', `eldflugorna klara: ${s1.g} glimmer efter ${min()} min · ${s1.md.body}`); await P.shot('01-eldflugor');
  // «Spela igen» leder till lekvalet
  await P.pg.waitForTimeout(1200); const R = await P.ev(() => ({ W: window.__jl.V.W, H: window.__jl.V.H }));
  for (let i = 0; i < 4 && (await P.st()).m !== 'lekval'; i++) { await P.ev(() => { const G = window.__jl.G; if (G.modal === 'reward' && G.mdata.again) { G.queue.push(['lekval', null]); } G.close(); }); await P.pg.waitForTimeout(250); if (!(await P.st()).m) break; }
  ok((await P.st()).m === 'lekval', 'Spela igen öppnar lekvalet'); await P.pg.waitForTimeout(300); await P.shot('02-lekval');
  await P.ut();
  await P.ev(async () => { (await import('/js/lek.js')).startLek('par'); }); await P.pg.waitForTimeout(700); await P.shot('03-par-start');
  for (let i = 0; i < 2; i++) { const q = await P.ev(async (i) => (await import('/js/lek.js')).kortRuta(i % 12), i * 5); await P.tap(q.x + 20, q.y + 20, 260); } await P.shot('04-par-mitt');
  const pt = await P.lek(240); await P.pg.waitForTimeout(500); const s2 = await P.st(); ok(/6 par/.test(s2.md?.title || ''), `Para ihop klar på ${pt} s: ${s2.md?.title} ${s2.md?.body}`); ok(/Litet mål/.test(s2.md?.body || ''), 'det lilla målet ger 15 glimmer'); await P.shot('05-par-klar'); await P.ut();
  await P.ev(async () => { (await import('/js/lek.js')).startLek('bubbel'); }); await P.lek(); await P.pg.waitForTimeout(1500); await P.ut();
  const s3 = await P.st(); console.log(`  ${s3.g} glimmer efter ${min()} min`);
  await P.tapR('mobler'); await P.pg.waitForTimeout(300); await P.shot('06-mobler');
  // köp och höj med riktiga tryck: första rutan i listan
  const r = await P.ev(async () => { const { S } = window.__jl; S.glimmer = Math.max(S.glimmer, 200); return S.glimmer; });
  const w = Math.min(244, V.cw - 8), hh = Math.min(384, V.H - V.top - V.bot - 20), x0 = Math.round((V.W - w) / 2) + 9, y0 = Math.round(V.top + 4 + (V.H - V.top - V.bot - hh) / 2) + 17 + 44;
  await P.tap(x0 + 35, y0 + 20, 400); ok(await P.ev(() => window.__jl.S.furn.matta === 1), 'mattan köps med ett tryck');
  for (let i = 0; i < 2; i++) await P.tap(x0 + 35, y0 + 76, 400);
  ok(await P.ev(() => window.__jl.S.furn.matta === 3 && window.__jl.jar().place.golvM === 'matta'), 'pilen höjer mattan två nivåer och den står kvar'); await P.shot('07-niva3');
  await P.tap(x0 + 35, y0 + 76, 400); await P.pg.waitForTimeout(300); ok((await P.st()).m === 'nystil', 'nivå 4 visar det nya utseendet'); await P.shot('08-nystil');
  await P.tap(V.W / 2, V.H / 2 + 52, 300); ok((await P.st()).m === 'mobler', 'OK går tillbaka till möblerna'); await P.ut(); await P.pg.waitForTimeout(300);
  const sv = await P.ev(async () => { const St = await import('/js/state.js'); const S = St.S; S.streak = { n: 9, last: '2027-01-20', best: 9, freeze: '' }; const a = St.streakNow(), b = St.bumpStreak().n; return [a, b, St.streakNow()]; });
  ok(sv.join() === '9,10,10', `sviten pausar i stället för att börja om (${sv.join(' → ')})`);
  await P.cx.close();
}
// ---------- 2. utseendena i burken och alla språk ----------
{
  const P = await ny('lang=sv&dag=2027-02-15');
  for (const [i, lv] of [1, 4, 7, 10].entries()) {
    await P.ev((lv) => { const { S, G } = window.__jl, J = window.__jl.jar(); J.stage = 3; J.form = 'glanshopp'; J.namn = 'Lumi'; J.born = Date.now(); J.mat = J.lek = J.ren = 90; S.seen.guide = 1; J.place = { golvM: 'matta', golvV: 'boll', golvH: 'blomma', bak: 'bokhylla', hang: 'stjarnmobil', sang: 'svampsang' }; for (const k of ['matta', 'boll', 'lykta', 'blomma', 'sten', 'svampsang', 'svampbord', 'gunga', 'bokhylla', 'stjarnmobil', 'tekopp', 'teleskop']) S.furn[k] = lv; J.tema = ['glas', 'havsglas', 'ormbunke', 'barglas'][[1, 4, 7, 10].indexOf(lv)]; S.themes = { glas: 1, havsglas: 1, ormbunke: 1, barglas: 1 }; S.glimmer = 5000; G.modal = null; }, lv);
    await P.pg.waitForTimeout(400); await P.shot(`1${i}-burk-niva${lv}`);
    await P.ev(() => { window.__jl.G.mbTab = 'mobel'; window.__jl.G.modal = 'mobler'; }); await P.pg.waitForTimeout(400); await P.shot(`1${i}-mobler-niva${lv}`);
  }
  await P.ev(() => { window.__jl.G.mbTab = 'tema'; }); await P.pg.waitForTimeout(200); await P.shot('14-teman');
  for (const l of ['de', 'fr', 'pl', 'tr', 'fi', 'id', 'it']) {
    await P.ev(async (l) => { const { G } = window.__jl; await (await import('/js/i18n.js')).setLang(l); window.__jl.S.streak = { n: 12, last: '2027-02-14', best: 12 }; G.mbTab = 'mobel'; G.modal = 'lekval'; G.mdata = {}; }, l); await P.pg.waitForTimeout(350); await P.shot(`20-${l}-lekval`);
    await P.ev(() => { window.__jl.G.modal = 'streak'; }); await P.pg.waitForTimeout(350); await P.shot(`21-${l}-svit`);
    await P.ev(() => { window.__jl.G.modal = 'mobler'; }); await P.pg.waitForTimeout(350); await P.shot(`22-${l}-mobler`);
    await P.ev(() => { const G = window.__jl.G; G.modal = null; G.onLekOver({ caught: 12, gold: 2, glimmer: 34, snow: 3 }); G.queue.length = 0; }); await P.pg.waitForTimeout(350); await P.shot(`23-${l}-klar`); await P.ev(() => { window.__jl.S.stund = null; });
  }
  await P.cx.close();
}
// ---------- 3. gamla sparfiler från 1.1.1 ----------
for (const f of MAPP ? fs.readdirSync(MAPP).filter((x) => x.endsWith('.json')) : []) {
  const rad = fs.readFileSync(MAPP + '/' + f, 'utf8'), g = JSON.parse(rad), P = await ny('lang=sv&dag=2027-02-15', rad);
  const r = await P.ev(async (g) => { const { S } = window.__jl, St = await import('/js/state.js'); await new Promise((r) => setTimeout(r, 800)); const alla = (k) => Object.keys(g[k]).every((x) => S[k][x]); return { glim: S.glimmer >= g.glimmer, furn: alla('furn') && Object.keys(g.furn).every((x) => St.furnLv(x) >= 1), tema: alla('themes'), hatt: alla('hattar'), form: alla('forms'), mal: alla('mal'), hylla: S.shelf.length === g.shelf.length, svit: St.streakNow() === g.streak.n, steg: S.jars[0].stage === g.jars[0].stage && S.jars[0].form === g.jars[0].form, vard: S.jars[0].care.length === g.jars[0].care.length }; }, g);
  ok(Object.values(r).every(Boolean), `${f}: allt finns kvar (${Object.entries(r).map(([k, v]) => k + (v ? '' : ' SAKNAS')).join(', ')})`);
  await P.shot('30-' + f.replace('.json', '')); await P.ev(() => { window.__jl.G.queue.length = 0; window.__jl.G.modal = 'mobler'; }); await P.pg.waitForTimeout(400); await P.shot('31-' + f.replace('.json', '')); await P.cx.close();
}
ok(!errs.length, 'inga sidfel ' + errs.slice(0, 4).join(' | '));
await br.close(); srv.close?.(); process.exit(fel ? 1 : 0);
