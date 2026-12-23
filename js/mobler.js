// Möblerna i burken, hattarna i garderoben och äggen (omritade 23 dec 2026). Samma ritning rastreras i burkens storlek
// och i möbelrutans, aldrig uppförstorad (rit.js). Fötterna står i (0, 0), och det som hänger börjar i (0, 0) uppe i taket.
import { mix } from './gfx.js';
import { RAMP } from './data.js';
import { Rit, F, ton } from './rit.js';
import { stjarna, blomma, krona } from './varelse.js';

const V = '#fffdf6';
export const HANGER = ['lykta', 'guldlykta', 'gunga', 'stjarnmobil'];
const prick = (P, x, y, r) => P.klot(x, y, r, r * 0.8, F.vit);
const STAR = {
  matta: (P) => { P.ell(0, -2.6, 14, 2.9, F.rosa[3]); P.ell(0, -3, 14, 2.7, F.rosa[1]); P.ell(0, -3, 12, 2.1, F.vit[1]); P.ell(0, -3, 10.4, 1.7, F.rosa[1]); P.ell(0, -3, 6.4, 1.05, F.rosa[0]); for (let i = -6; i <= 6; i++) P.streck(i * 2.1, -1.3 + (i * i) * -0.035, i * 2.2, -0.2 - i * i * 0.035, 0.6, F.vit[2]); },
  boll: (P) => { P.klot(0, -5.2, 5.4, 5.2, F.gron); for (const [x, y] of [[-3, -7], [1, -8.4], [3, -5], [-1, -4], [1.6, -2.2], [-3.6, -3]]) { P.px(x, y, '#e0f4a8'); P.px(x + 0.5, y + 0.5, F.gron[2]); } P.klot(2, -8, 1.3, 1.2, F.rosa); },
  sten: (P) => { P.yta([[-7, 0], [-6.4, -4.6], [-3, -8], [1.4, -7.4], [5.6, -4.6], [7, 0]], F.sten); P.yta([[-2.4, -7], [-1, -12], [1.2, -7]], F.glas); P.yta([[0.6, -6.6], [3.4, -10.4], [4.4, -5.4]], F.rosa); P.yta([[-5.4, -4.4], [-5.6, -8], [-2.8, -5.6]], F.lila); P.px(-1, -9.6, V); P.px(3, -8.4, V); P.rect(-7, -0.8, 5, 0.8, F.gron[1]); P.rect(-6, -1.6, 2, 0.8, F.gron[0]); },
  blomma: (P) => { P.bage(0, 0, -1.4, -6, 0, -11, 1.2, F.gron[2]); P.klot(-3.6, -4, 3.6, 1.6, F.gron, 0.5); P.klot(3.4, -5.6, 3.4, 1.5, F.gron, -0.6); P.del(() => blomma(P, 0, -13.4, 5.4, ['#f4fcff', '#a8e4f0', '#6cc4e4', '#3e9ad0'])); P.px(-0.4, -14, V); },
  svampsang: (P) => {
    P.lada(-11, -4.4, 22, 4.4, F.tra); P.lada(-12, -9, 2.4, 9, F.tra); P.lada(9.6, -7, 2.4, 7, F.tra);
    P.fyll(-10, -8, 10, -3, (x, y) => (x / 10) ** 2 + ((y + 3) / 4.4) ** 2 <= 1 && y < -3, (x, y) => (y < -6 ? F.rosa[0] : F.rosa[1])); P.klot(-6.6, -6.8, 3, 1.9, F.vit); for (const x of [-1, 3, 7]) P.streck(x, -7, x, -3.6, 0.6, F.rosa[2]);
    P.rect(-11.4, -17, 1.6, 9, F.vit[2]); P.del(() => { P.fyll(-14, -26, 10, -16, (x, y) => ((x + 4) / 9.6) ** 2 + ((y + 16) / 8.4) ** 2 <= 1 && y < -16, (x, y) => ton(F.rod, (x + 4) / 9.6, (y + 19.6) / 5)); P.rect(-12.6, -16.6, 17.2, 1.4, F.vit[2]); prick(P, -8, -19, 1.6); prick(P, -3, -21.6, 1.8); prick(P, 1.6, -18.6, 1.4); });
  },
  svampbord: (P) => { P.fyll(-3, -8, 3, 0, (x, y) => Math.abs(x) < 1.7 + (y + 8) * 0.1, (x) => (x < -0.6 ? F.vit[0] : x > 1 ? F.vit[2] : F.vit[1])); P.del(() => { P.fyll(-9, -12, 9, -7, (x, y) => (x / 8.4) ** 2 + ((y + 7.6) / 3.8) ** 2 <= 1 && y < -7.2, (x, y) => (y < -10 ? F.tra[0] : F.tra[1])); P.rect(-8, -8, 16, 1, F.tra[3]); }); P.del(() => { P.lada(1.2, -15, 4.4, 3.6, F.bla); P.streck(5.8, -14, 6.4, -12.8, 0.8, F.bla[2]); }); P.px(2.6, -16.4, V); P.px(3.6, -17.4, V); P.klot(-3.6, -12, 1.9, 1.4, F.rod); },
  tekopp: (P) => {
    P.klot(0, -1.2, 10, 1.5, F.vit); P.bage(7.4, -8, 13, -8, 7.4, -3.4, 1.4, F.vit[2]);
    P.fyll(-8.4, -10, 8.4, -1.4, (x, y) => y < -1.4 && y > -9.4 && Math.abs(x) < 8.2 - Math.max(0, y + 5) ** 2 * 0.34, (x) => (x < -5 ? F.vit[0] : x > 4.6 ? F.vit[2] : F.vit[1])); P.ell(0, -9.4, 8.2, 1.7, F.vit[2]); P.ell(0, -9.2, 7, 1.2, '#8cd4e8');
    for (const [x, y, r] of [[-4, -10.4, 1.9], [-1, -11.4, 2.2], [2.6, -10.6, 1.8]]) P.klot(x, y, r, r, F.glas); for (const x of [-4.6, 0, 4.4]) P.klot(x, -5.4, 1.3, 1.3, F.rosa); P.px(-2.4, -4.4, F.gron[1]); P.px(2.2, -4.4, F.gron[1]);
  },
  bokhylla: (P) => {
    P.lada(-9, -24, 18, 24, F.tra); P.rect(-7.6, -22.4, 15.2, 20.6, F.mork[2]);
    const C = [F.rod, F.bla, F.gron, F.guld, F.lila, F.rosa];
    [-16, -9.2, -2.4].forEach((y, r) => { let x = -7; for (let i = 0; x < 5.6; i++) { const w = 1.8 + ((i * 7 + r * 3) % 3) * 0.5, h = 4.2 + ((i * 5 + r * 2) % 3) * 0.6, R = C[(i * 2 + r) % 6]; if (r === 1 && i === 3) { P.klot(x + 1.6, y - 1.8, 1.8, 1.8, F.guld); x += 4; continue; } P.rect(x, y - h, w, h, R[1]); P.rect(x, y - h, 0.6, h, R[0]); x += w + 0.2; } P.rect(-7.6, y, 15.2, 1.2, F.tra[1]); });
    P.klot(-4, -25.6, 2.4, 1.6, F.gron); P.lada(-5.4, -25.4, 3, 1.8, F.rod);
  },
  teleskop: (P) => { P.streck(0, -9, -5, 0, 1.2, F.tra[2]); P.streck(0, -9, 5, 0, 1.2, F.tra[3]); P.streck(0, -9, 0, -0.6, 1, F.tra[1]); P.klot(0, -9.4, 1.7, 1.7, F.guld); P.del(() => { P.yta([[-8, -9], [-6.6, -11.4], [6.4, -18.6], [8.6, -14.8], [-6.6, -7]], F.bla); P.yta([[5.4, -18.8], [7.6, -20], [10.4, -15.2], [8.2, -14]], F.guld); P.yta([[-9.4, -8.4], [-7.6, -11.2], [-6, -8.4], [-8, -6.8]], F.guld); }); P.streck(-4.4, -11.2, 4.6, -16.2, 0.7, F.bla[0]); },
};
const TAK = {
  lykta: (P) => lykta(P, F.tra, false), guldlykta: (P) => lykta(P, F.guld, true),
  gunga: (P) => { for (const s of [-1, 1]) { P.bage(s * 5, 0, s * 7.4, 10, s * 7, 21, 0.9, F.gron[3]); for (const y of [5, 11, 16]) P.klot(s * 6.4 + (y % 2 ? 1.4 : -1.2), y, 1.5, 0.9, F.gron, 0.5); } P.del(() => { P.fyll(-10, 19, 10, 25, (x, y) => (x / 9.6) ** 2 + ((y - 20.4) / 3.8) ** 2 <= 1 && y > 20, (x, y) => (y < 21.4 ? F.gron[0] : y > 23 ? F.gron[2] : F.gron[1])); P.streck(-8, 21.6, 8, 21.6, 0.7, F.gron[2]); }); },
  stjarnmobil: (P) => { P.streck(0, 0, 0, 7, 0.9, F.tra[3]); P.del(() => { P.bage(-10, 9.6, 0, 4, 10, 9.6, 1.5, F.tra[1]); P.klot(0, 7, 1.6, 1.5, F.tra); }); for (const [x, y, l, R] of [[-9.4, 9, 6, F.guld], [-3.6, 7.6, 11, F.rosa], [3.4, 7.6, 7, F.bla], [9.4, 9, 9, F.guld]]) { P.streck(x, y, x, y + l, 0.6, F.papper[3]); P.del(() => stjarna(P, x, y + l + 2, 3.2, R)); } },
};
function lykta(P, R, guld) {
  P.streck(0, 0, 0, 9, 0.9, F.tra[3]); P.bage(-3, 12, 0, 6, 3, 12, 0.9, R[3]);
  P.yta([[-3, 10.6], [3, 10.6], [5.4, 13.4], [-5.4, 13.4]], R); P.rect(-4.2, 13.2, 8.4, 9.2, guld ? '#fff8c8' : '#fff0a0'); P.klot(0, 18, 2.4, 3.4, [V, '#fff8c8', '#f6d050', '#e8a040']);
  for (const x of [-4.4, 3.4]) P.rect(x, 13.2, 1, 9.2, R[x < 0 ? 1 : 2]); P.lada(-5.4, 22, 10.8, 2.4, R); if (guld) { P.klot(0, 25.4, 1.2, 1.2, R); stjarna(P, 0, 12, 1.8, [V, '#fff0a0', '#f6d050']); }
}
// stil = möbelnivåns utseende: 1 (nivå 4) blad och blommor längs underkanten, 2 (nivå 7) också guldkant, 3 (nivå 10) också gnistor (art.js)
export function ritaMobel(id, k, stil = 0) {
  const h = HANGER.includes(id), P = h ? new Rit(30, 30, k, 15, 0) : new Rit(32, 30, k, 16, 29);
  (h ? TAK : STAR)[id]?.(P);
  if (stil >= 1) girland(P);
  if (stil < 2) return P.kontur().canvas();
  const fore = P.a.slice(); P.kontur();
  P.a = P.a.map((c, i) => (c && !fore[i] ? ((i % P.w) / P.w + Math.floor(i / P.w) / P.h < 0.95 ? F.guld[2] : F.guld[3]) : c));   // guldkanten: ljusast uppe till vänster
  return P.canvas();
}
// nederkanten av möbeln kläs med blad, och med en liten blomma på vart tredje ställe
function girland(P) {
  const bas = P.a.slice(), under = (i) => { for (let j = P.h - 1; j > 0; j--) if (bas[j * P.w + i]) return j; return -1; };
  const xs = []; for (let i = 0; i < P.w; i++) if (under(i) > 0) xs.push(i);
  if (!xs.length) return;
  const steg = Math.max(3, Math.round(2.6 * P.k)), v = xs[0] + 1, n = Math.max(2, Math.floor((xs[xs.length - 1] - v) / steg));
  for (let q = 0; q <= n; q++) {
    const i = Math.min(xs[xs.length - 1], v + q * steg), j = under(i); if (j < 0) continue;
    if (q % 3 !== 1) { P.satt(i - 1, j, F.gron[2]); P.satt(i, j, F.gron[1]); P.satt(i, j - 1, F.gron[0]); P.satt(i + 1, j - 1, F.gron[1]); continue; }
    const R = q % 2 ? F.rosa : F.vit;
    for (const [dx, dy] of [[0, -2], [-1, -1], [1, -1], [0, 0]]) P.satt(i + dx, j + dy, dy < -1 || dx < 0 ? R[0] : R[1]);
    P.satt(i, j - 1, F.guld[1]);
  }
}

// ---------- hattarna: brättet vilar på y = 0 ----------
const HATT = {
  julmossa: (P) => { P.yta([[-7.4, -1], [-5, -7], [0, -11.4], [6, -9], [10, -3.4], [8, -2.6], [5.4, -5.6], [7.4, -1]], F.rod); P.streck(-4, -4.6, -1, -9, 0.8, F.rod[0]); P.del(() => P.klot(9.4, -2.2, 2.4, 2.4, F.vit)); P.del(() => { P.klot(0, -0.6, 8.6, 2, F.vit); }); for (const x of [-6, -2, 2, 6]) P.px(x, 0, F.vit[2]); },
  blomkrans: (P) => { P.fyll(-9, -4, 9, 1, (x, y) => Math.abs(y + 1.6 - (x / 9) ** 2 * 1.4) < 1.3, F.gron[2]); for (const [x, R] of [[-7, F.rosa], [-2.6, F.vit], [2.4, F.lila], [7, F.rosa]]) P.del(() => blomma(P, x, -2.2 + (x / 9) ** 2, 2.9, R)); P.px(-4.8, -3.4, F.gron[0]); P.px(0, -3.8, F.gron[0]); P.px(4.8, -3.4, F.gron[0]); },
  rosett: (P) => { P.yta([[-1, -3], [-8, -7.6], [-9, -3], [-7.6, 0.6]], F.rosa); P.yta([[1, -3], [8, -7.6], [9, -3], [7.6, 0.6]], F.rosa); P.streck(-7, -3.2, -3, -3, 0.8, F.rosa[2]); P.streck(3, -3, 7, -3.2, 0.8, F.rosa[2]); P.del(() => P.klot(0, -3, 2.3, 2.4, F.rosa)); },
  lovhatt: (P) => { P.yta([[-10, 0], [-6, -4.6], [0, -8.6], [6, -4.6], [10, 0], [5, 0.8], [0, -0.2], [-5, 0.8]], F.gron); P.streck(0, -8, 0, -1, 0.8, F.gron[3]); for (const s of [-1, 1]) { P.streck(0, -4.6, s * 4.6, -2.4, 0.7, F.gron[2]); P.streck(0, -2.4, s * 6.4, -0.8, 0.7, F.gron[2]); } P.bage(0, -8, 0.6, -11, 3, -11.4, 1.1, F.tra[2]); P.klot(-3.4, -4, 1.2, 1.1, F.rod); },
  stjarna: (P) => { P.rect(-1, -2, 2, 2.4, F.guld[3]); P.del(() => stjarna(P, 0, -6.4, 6.2, F.guld)); P.px(-1.4, -7.6, V); P.px(-0.6, -8.4, V); },
  krona: (P) => krona(P, 0, 0.4, 7),
};
export function ritaHatt(id, k) { const P = new Rit(26, 18, k, 12, 15); HATT[id]?.(P); const c = P.kontur().canvas(); c.fot = Math.round(15 * k); c.mitt = Math.round(12 * k); return c; }

// ---------- äggen: 'j' = det gräddvita med rosa fläckar, 's' = skymningsägget. sprickor 0–5 ----------
export function ritaAgg(fam, spricka) {
  const k = 1.3, P = new Rit(26, 30, k, 13, 28), R = fam === 's' ? RAMP.natt : ['#fffdf6', '#fdeeda', '#ecd0ac', '#b09070'], B = fam === 's' ? F.guld : F.rosa;
  P.fyll(-10, -26, 10, 0, (x, y) => (x / (y < -10 ? 9.2 + (y + 10) * 0.12 : 9.2)) ** 2 + ((y + 10.4) / (y < -10.4 ? 14.4 : 10.2)) ** 2 <= 1, (x, y) => ton(R, x / 9.4, (y + 11.4) / 12.6));
  for (const [x, y, r] of [[-4.4, -16.6, 2], [3.4, -19.4, 1.6], [4.6, -9.4, 2.3], [-2, -7.4, 1.7], [-6.6, -9.6, 1.2], [0.4, -13.2, 1.1]]) P.klot(x, y, r, r, B);
  if (fam === 's') { P.px(-1, -21, V); P.px(6.6, -14, V); P.px(1.6, -4.6, V); }
  const S = mix(R[3], '#4a2c20', 0.6), linje = (pts) => { for (let i = 1; i < pts.length; i++) P.streck(...pts[i - 1], ...pts[i], 0.8, S); };
  if (spricka >= 1) linje([[0, -24], [-1.6, -21.4], [1, -19.4], [-0.8, -17]]); if (spricka >= 2) linje([[-0.8, -17], [1.8, -15], [0, -12.4], [2, -10.4]]);
  if (spricka >= 3) linje([[-0.8, -17], [-3.4, -15.4], [-3, -12.6], [-6, -11]]); if (spricka >= 4) linje([[1.8, -15], [4.6, -15.6], [6, -12.6], [8.4, -12]]); if (spricka >= 5) { linje([[-6, -11], [-7, -8], [-4.4, -5.6]]); linje([[2, -10.4], [1.4, -7.4], [4, -4.6]]); }
  return P.kontur().canvas();
}
// eldflugan: 'stor' på lekvalets kort, annars leken (lyser on, vingarna w, guld)
export function ritaFluga(on, w, stor, guld) {
  const P = new Rit(26, 22, stor ? 1 : 0.72, 13, 11), B = guld ? F.guld : F.mork, L = on ? [V, '#fffad0', '#fff0a0', '#f6d050'] : [F.guld[1], F.guld[2], F.guld[3], F.tra[3]];
  P.klot(-1.6, -5.4 + w, 3.2, 5.4, F.glas, -0.5 - w * 0.3); P.klot(3, -5.2 + w, 3, 5.2, F.glas, 0.5 + w * 0.3);
  P.klot(5.4, 1.6, 5.2, 4.4, L); P.streck(4.4, -2, 4.4, 5, 0.7, F.guld[2]); P.del(() => { P.klot(-0.8, 0.6, 3.4, 3.2, B); P.klot(-5.4, 0.4, 3.4, 3.4, F.mork); });
  P.bage(-6.4, -2.4, -7, -6, -9.4, -6.4, 0.8, F.mork[2]); P.bage(-4.6, -2.6, -4, -6.4, -5.6, -7.6, 0.8, F.mork[2]); P.px(-6.8, 0, V); P.px(-5.8, 0, V); P.px(-6.8, 1, '#2a1c1e'); if (stor) for (const x of [-2, 1, 4]) P.streck(x, 4, x - 0.6, 6, 0.7, F.mork[2]);
  return P.kontur().canvas();
}
// en såpbubbla (bubbelleken och lekvalets kort): ringen i färgen, ljust innandöme och två reflexer
const bubb = new Map();
// korten i Para ihop: 'bak' (rosa med hjärta), 'fram' (gräddvit) eller 'klar' (gräddvit med guldram). w ändras när kortet vänds.
const kort = new Map();
export function ritaKort(sort, w, h) {
  const key = sort + w + 'x' + h; let k = kort.get(key);
  if (!k) {
    const P = new Rit(w, h, 1), R = sort === 'bak' ? F.rosa : sort === 'klar' ? F.guld : F.vit;
    const runt = (x0, y0, x1, y1, r) => (x, y) => { const dx = Math.max(x0 + r - x, x - (x1 - r), 0), dy = Math.max(y0 + r - y, y - (y1 - r), 0); return x >= x0 && x <= x1 && y >= y0 && y <= y1 && dx * dx + dy * dy <= r * r; };
    P.kanta(1, 1, w - 1, h - 1, runt(1, 1, w - 1, h - 1, 4), R); P.rect(5, h - 3, w - 10, 1, R[2]);
    if (w > 16) {
      if (sort === 'klar') P.fyll(4, 4, w - 4, h - 5, runt(4, 4, w - 4, h - 5, 3), F.vit[1]);
      if (sort === 'bak') { const i = runt(4, 4, w - 4, h - 5, 3), u = runt(5, 5, w - 5, h - 6, 2); P.fyll(4, 4, w - 4, h - 5, (x, y) => i(x, y) && !u(x, y), F.rosa[0]); }
    }
    if (sort === 'bak' && w > 44) {
      const cx = w / 2, cy = h / 2, inne = (x, y) => { const a = (x - cx) / 9.5, b = -(y - cy - 0.5) / 9.5; return (a * a + b * b - 0.6) ** 3 - a * a * b ** 3 * 1.6 < 0; };
      P.del(() => P.kanta(cx - 11, cy - 11, cx + 11, cy + 11, inne, F.vit));
      for (const [x, y] of [[9, 9], [w - 10, 9], [9, h - 11], [w - 10, h - 11]]) { P.rect(x - 1, y, 3, 1, F.rosa[0]); P.rect(x, y - 1, 1, 3, F.rosa[0]); }
    }
    k = P.kontur().canvas(); kort.set(key, k);
  }
  return k;
}
export function bubbla(r, col) {
  let k = bubb.get(r + col);
  if (!k) {
    const P = new Rit(2 * r + 5, 2 * r + 5, 1, r + 2.5, r + 2.5), M = mix(col, '#2c2650', 0.4);
    P.fyll(-r - 1, -r - 1, r + 1, r + 1, (x, y) => x * x + y * y <= (r + 0.8) ** 2, (x, y) => {
      const d = Math.hypot(x, y), s = -x * 0.6 - y * 0.8;
      if (d > r - 0.3) return M;
      if (d > r - 2.4) return s > r * 0.5 ? mix(col, V, 0.7) : s < -r * 0.6 ? mix(col, M, 0.35) : col;
      return s < -r * 0.45 ? mix(col, V, 0.3) : mix(col, V, 0.6);
    });
    P.fyll(-r, -r, 0, 0, (x, y) => (x + r * 0.42) ** 2 + (y + r * 0.45) ** 2 <= (r * 0.26) ** 2, V); P.px(r * 0.42, r * 0.4, V); P.px(r * 0.3, r * 0.55, V);
    k = P.canvas(); bubb.set(r + col, k);
  }
  return k;
}
