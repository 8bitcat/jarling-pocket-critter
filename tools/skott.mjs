// Hjälp för snabba skärmbilder under arbetet: öppnar spelet i Playwright med iPhone-mått och ger små verktyg.
//   import { oppna } from './skott.mjs';
//   const s = await oppna({ lang: 'sv', dag: '2026-12-22', kläckt: 'hopp' });
//   await s.ev(() => { ... }); await s.shot('namn'); await s.klar();
// Bilderna hamnar i shots/skott-<namn>.png. Konsolfel skrivs ut av klar().
import { chromium } from 'playwright';
import { mkdirSync } from 'node:fs';
import { startServer } from './serve.mjs';

export async function oppna(o = {}) {
  const lang = o.lang || 'sv', W = o.W || 390, H = o.H || 844, D = o.D || 3;
  const PORT = 9100 + Math.floor(Math.random() * 800);
  mkdirSync('shots', { recursive: true });
  const srv = await startServer(PORT);
  const br = await chromium.launch({ args: ['--use-angle=d3d11', '--enable-gpu', '--ignore-gpu-blocklist'] });
  const pg = await br.newPage({ viewport: { width: W, height: H }, deviceScaleFactor: D });
  const errs = [];
  pg.on('console', (m) => { if (m.type() === 'error' && !/Failed to load resource/.test(m.text())) errs.push(m.text()); });
  pg.on('pageerror', (e) => errs.push('PAGEERROR ' + e.message + '\n' + (e.stack || '').split('\n').slice(0, 3).join('\n')));
  // o.stats: statistiken skickas (fångas här, släpps aldrig igenom) – kroppen hamnar i s.stats
  const stats = [];
  if (o.stats) await pg.addInitScript(() => Object.defineProperty(navigator, 'webdriver', { get: () => false }));
  await pg.route('**/stats.8bitcat.io/**', (r) => { try { const b = r.request().postData(); if (b) stats.push(JSON.parse(b)); } catch { /* ok */ } return r.fulfill({ status: 200, body: '{}' }); });
  await pg.route('**/appar.8bitcat.io/**', (r) => r.fulfill({ status: 503, body: '' }));
  await pg.route('**/jarling.8bitcat.io/**', (r) => {
    if (r.request().url().includes('/presenter')) return r.fulfill({ status: 200, contentType: 'application/json', body: '{"presenter":[]}' });
    return r.fulfill({ status: 200, contentType: 'application/json', body: '{"ok":true,"kod":"482915","vanner":[{"kod":"222333","namn":"Mossy Owl","rang":3,"streak":4,"inne":true,"burk":{"form":"hopp","namn":"Pim","tema":"rosa","mobler":["svampsang","lykta","hatt_rosett"]},"gav":false}]}' });
  });
  if (o.save) await pg.addInitScript((s) => { if (!localStorage.getItem('jarling.save')) localStorage.setItem('jarling.save', s); }, JSON.stringify(o.save));
  await pg.goto(`http://127.0.0.1:${PORT}/?lang=${lang}&notch=1${o.dag ? '&dag=' + o.dag : ''}${o.q || ''}`);
  await pg.waitForFunction(() => window.__jl?.ready, null, { timeout: 20000 });
  const ev = (f, a) => pg.evaluate(f, a);
  const tap = async (lx, ly) => { const p = await ev(([x, y]) => { const v = window.__jl.V, r = document.getElementById('game').getBoundingClientRect(); return [x * r.width / v.W, y * r.height / v.H]; }, [lx, ly]); await pg.mouse.click(p[0], p[1]); await pg.waitForTimeout(150); };
  const tapR = async (key) => { const R = await ev((k) => window.__jl.G.rects[k], key); if (!R) throw new Error('ingen rect ' + key); await tap(R.x + R.w / 2, R.y + R.h / 2); };
  const modal = (m, d = null) => ev(([m, d]) => { const G = window.__jl.G; G.modal = m; G.mdata = d || {}; }, [m, d]);
  const close = () => ev(() => { const G = window.__jl.G; G.modal = null; G.queue.length = 0; });
  const shot = async (name, vanta = 400) => { await pg.waitForTimeout(vanta); await pg.screenshot({ path: `shots/skott-${name}.png` }); };
  // en kläckt Jarling direkt (utan guide och namnruta): form = formens id
  if (o.kläckt) await ev((f) => { const { S, jar, G } = window.__jl; const J = jar(); const st = { pip: 1, skymmis: 1 }[f] || ({ hopp: 2, bar: 2, moss: 2 }[f]) || (/^(glans|drom|van|delbar|dagg|slummer)/.test(f) ? 3 : 4); Object.assign(J, { stage: st, form: f, namn: 'Juni', born: Date.now() - 864e5 * 3 }); S.forms[f] = Date.now(); S.forms.pip = S.forms.pip || Date.now(); S.seen.guide = 1; G.modal = null; G.queue.length = 0; }, o.kläckt);
  const klar = async () => { console.log(errs.length ? 'FEL:\n' + [...new Set(errs)].join('\n') : 'inga konsolfel'); await br.close(); srv.close?.(); };
  return { pg, ev, tap, tapR, modal, close, shot, klar, errs, stats };
}
