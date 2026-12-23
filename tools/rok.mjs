// Röktest: laddar spelet, kläcker ägget, går igenom alla rutor och tar en bild av var och en.
// node tools/rok.mjs [sv|en] [bredd höjd dpr]   → shots/rok-<lang>-NN-<namn>.png, skriver ut konsolfel
import { chromium } from 'playwright';
import { mkdirSync } from 'node:fs';
import { startServer } from './serve.mjs';
const lang = process.argv[2] || 'sv', W = +(process.argv[3] || 393), H = +(process.argv[4] || 852), D = +(process.argv[5] || 2);
const PORT = 8981 + Math.floor(Math.random() * 500);
mkdirSync('shots', { recursive: true });
const srv = await startServer(PORT);
const br = await chromium.launch({ args: ['--use-angle=d3d11', '--enable-gpu', '--ignore-gpu-blocklist'] });
const pg = await br.newPage({ viewport: { width: W, height: H }, deviceScaleFactor: D });
const errs = [];
pg.on('console', (m) => { if (m.type() === 'error' && !/Failed to load resource/.test(m.text())) errs.push(m.text()); });
pg.on('pageerror', (e) => errs.push('PAGEERROR ' + e.message + '\n' + (e.stack || '').split('\n').slice(0, 3).join('\n')));
await pg.route('**/stats.8bitcat.io/**', (r) => r.fulfill({ status: 204, body: '' }));
await pg.route('**/appar.8bitcat.io/**', (r) => r.fulfill({ status: 503, body: '' }));
await pg.route('**/jarling.8bitcat.io/**', (r) => {
  const u = r.request().url();
  if (u.includes('/presenter')) return r.fulfill({ status: 200, contentType: 'application/json', body: '{"presenter":[{"fran":"Mossy Owl","sak":"bar","t":1}]}' });
  return r.fulfill({ status: 200, contentType: 'application/json', body: '{"ok":true,"kod":"482915","vanner":[{"kod":"222333","namn":"Mossy Owl","rang":3,"streak":4,"inne":true,"burk":{"form":"hopp","namn":"Pim","tema":"rosa","mobler":["svampsang","lykta"]},"gav":false}]}' });
});
await pg.goto(`http://127.0.0.1:${PORT}/?lang=${lang}&notch=1`);
await pg.waitForFunction(() => window.__jl?.ready, null, { timeout: 20000 });
let n = 0;
const shot = async (name) => { await pg.waitForTimeout(400); await pg.screenshot({ path: `shots/rok-${lang}-${String(++n).padStart(2, '0')}-${name}.png` }); };
const ev = (f, a) => pg.evaluate(f, a);
const tapR = async (key) => { const R = await ev((k) => window.__jl.G.rects[k], key); if (!R) throw new Error('ingen rect ' + key); await tap(R.x + R.w / 2, R.y + R.h / 2); };
const tap = async (lx, ly) => { const p = await ev(([x, y]) => { const v = window.__jl.V, r = document.getElementById('game').getBoundingClientRect(); return [x * r.width / v.W, y * r.height / v.H]; }, [lx, ly]); await pg.mouse.click(p[0], p[1]); await pg.waitForTimeout(150); };
const modal = (m, d = null) => ev(([m, d]) => { const G = window.__jl.G; G.modal = m; G.mdata = d || {}; }, [m, d]);
const close = () => ev(() => { const G = window.__jl.G; G.modal = null; G.queue.length = 0; });
await shot('agg');
await tapR('burk'); await tapR('burk'); await tapR('burk');
await pg.waitForTimeout(2600);
await shot('namn');
await close();
await modal('guide'); await ev(() => { window.__jl.G.guideStep = 0; });
for (let i = 0; i < 6; i++) { await ev((i) => { window.__jl.G.guideStep = i; }, i); await shot('guide' + i); }
await close();
await shot('hem');
await modal('mata'); await shot('mata'); await close();
await ev(() => { const J = window.__jl.jar(); J.ren = 30; }); await tapR('stada'); await shot('stada'); await ev(() => { window.__jl.G.stad = null; });
await modal('formbok'); await shot('formbok');
await ev(() => { window.__jl.G.fbSel = 'stjarnjarling'; }); await shot('formbok-sel'); await ev(() => { window.__jl.G.fbSel = null; });
await close();
await modal('mobler'); await shot('mobler'); await ev(() => { window.__jl.G.mbTab = 'tema'; }); await shot('teman'); await ev(() => { window.__jl.G.mbTab = 'mobel'; }); await close();
await modal('friends'); await pg.waitForTimeout(800); await shot('vanner');
await modal('besok', { f: { kod: '222333', namn: 'Mossy Owl', burk: { form: 'hopp', namn: 'Pim', tema: 'rosa', mobler: ['svampsang', 'lykta'] } } }); await shot('besok');
await close();
await modal('shop'); await shot('butik'); await close();
await modal('gift'); await shot('gava'); await close();
await modal('streak'); await shot('svit'); await close();
await modal('vaxt'); await shot('vaxt'); await close();
await modal('settings'); await shot('installningar'); await close();
await modal('lang'); await shot('sprak'); await close();
await modal('more'); await pg.waitForTimeout(600); await shot('fler'); await close();
await modal('notis'); await shot('notis'); await close();
await modal('presenter', { list: [{ fran: 'Mossy Owl', sak: 'bar' }, { fran: 'Tant Tuva', sak: 'eldfluga' }] }); await shot('presenter'); await close();
await modal('forv', { from: 'pip', to: 'hopp', first: true, t0: -10 }); await shot('forv'); await close();
// leken
await tapR('leka'); await pg.waitForTimeout(1500); await shot('lek');
await ev(() => { window.__jl.G.onLekOver({ caught: 7, gold: 1, glimmer: 20 }); }); await shot('lek-slut'); await close();
// natten
await ev(() => { const J = window.__jl.jar(); J.sleep = { from: Date.now() - 3 * 3600e3 }; }); await shot('sover');
// två burkar och fler former
await ev(() => { const { S } = window.__jl; S.jars.push({ ...JSON.parse(JSON.stringify(S.jars[0])), fam: 's', form: 'nattvinge', stage: 2, sleep: null, namn: 'Nox' }); S.cur = 1; ['hopp', 'glanshopp', 'stjarnhopp', 'bar', 'moss', 'nattvinge'].forEach((f) => { S.forms[f] = Date.now(); }); S.shelf.push({ form: 'stjarnhopp', namn: 'Lumi' }, { form: 'mossbjorn', namn: 'Bo' }); });
await shot('burk2');
await ev(() => { window.__jl.S.cur = 0; const J = window.__jl.jar(); J.sleep = null; J.form = 'rosenglans'; J.stage = 4; J.place = { hang: 'stjarnmobil', sang: 'svampsang', golvH: 'teleskop', bak: 'bokhylla', golvV: 'blomma' }; J.tema = 'barnsten'; });
await shot('vuxen');
console.log(errs.length ? 'FEL:\n' + [...new Set(errs)].join('\n') : 'inga konsolfel');
await br.close(); srv.close?.();
process.exit(0);
