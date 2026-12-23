// Burken, de små burkarna och frosten (omritade 23 dec 2026). Glaset har rundade axlar och botten, trälock med mossa och ett snöre
// med lapp. Allt som inte rör sig ritas en gång per storlek och tema i tre lager: bak (dis, kullar, ormbunkar), golv
// (mossa, jord, småsten) och fram (tuvor, glasets kant, reflexer, lock). Mellan lagren ställs möblerna och Jarlingen.
import { rect, selout, lighten, darken, shadow, glow, mix, rnd } from './gfx.js';
import { RAMP, THEMES } from './data.js';
import { Rit, F } from './rit.js';
import { blomma } from './varelse.js';
import { furn, mini, sparkle } from './art.js';

const MX = 6, MY = 20;   // marginalen runt lagren
const cache = new Map();
const V = '#fffdf6';
// hur långt in kanten går på rad j
function kantIn(j, w, h) {
  const n = Math.max(6, Math.min(10, Math.round(w * 0.06))), rs = 15, rb = 11;
  if (j < 7) return n;
  if (j < 7 + rs) { const u = 1 - (j - 6) / rs; return Math.round(n * (1 - Math.sqrt(Math.max(0, 1 - u * u)))); }
  if (j >= h - rb) { const v = (j - (h - rb) + 0.5) / rb; return Math.round(rb * 0.8 * (1 - Math.sqrt(Math.max(0, 1 - v * v)))); }
  return 0;
}
const inne = (w, h) => (x, y) => { const j = Math.floor(y); if (j < 0 || j >= h) return false; const k = kantIn(j, w, h); return x >= k && x < w - k; };
export function ormbunke(P, x, y, h, s, R) {
  let px = x, py = y;
  for (let q = 1; q <= 8; q++) {
    const u = q / 8, nx = x + s * u * u * h * 0.55, ny = y - h * (u - u * u * 0.22), l = (1 - u) * h * 0.26 + 1.2;
    P.streck(px, py, nx, ny, 1, R[2]);
    P.klot(nx - l * 0.6, ny + l * 0.15, l * 0.75, 1.1, R, 0.5); P.klot(nx + l * 0.6, ny + l * 0.15, l * 0.75, 1.1, R, -0.5);
    px = nx; py = ny;
  }
}
export function svamp(P, x, y, s, R) {
  P.rect(x - s * 0.22, y - s, s * 0.45, s, F.vit[1]); P.rect(x + s * 0.06, y - s, s * 0.17, s, F.vit[2]);
  P.del(() => {
    P.fyll(x - s, y - s * 1.8, x + s, y - s * 0.7, (a, b) => ((a - x) / (s * 0.85)) ** 2 + ((b - y + s * 0.8) / (s * 0.9)) ** 2 <= 1 && b < y - s * 0.75, (a, b) => (a < x - s * 0.2 && b < y - s * 1.2 ? R[0] : a > x + s * 0.4 ? R[2] : R[1]));
    if (s > 3) { P.px(x - s * 0.35, y - s * 1.15, V); P.px(x + s * 0.3, y - s * 1.35, V); }
  });
}
export function tuva(P, x, y, n, h, R) {
  for (let i = 0; i < n; i++) {
    const u = n < 2 ? 0 : (i / (n - 1)) * 2 - 1, hh = h * (1 - Math.abs(u) * 0.45) * (0.8 + rnd(i * 7 + Math.round(x)) * 0.4);
    P.yta([[x + u * n * 0.9 - 1.3, y], [x + u * n * 1.35, y - hh], [x + u * n * 0.9 + 1.3, y]], i % 2 ? R : [R[0], R[0], R[1], R[2]]);
  }
}
// lage: 'dag' | 'natt' | 'flugor' | 'bubbel' (de två sista är lekens stora burkar)
function lager(w, h, tema, lage) {
  const key = `${w}x${h}${tema}${lage}`;
  if (cache.has(key)) return cache.get(key);
  const T = THEMES[tema], dag = lage === 'dag', d = { natt: '#2c2650', flugor: '#3a2648', bubbel: '#22405e' }[lage];
  const M0 = RAMP[T.moss] || RAMP.moss, M = dag ? M0 : M0.map((c) => mix(c, d, lage === 'natt' ? 0.4 : 0.32));
  const g = T.glas, in1 = inne(w, h), nytt = () => new Rit(w + 2 * MX, h + MY + 6, 1, MX, MY);
  const ton = dag ? [mix(g, V, 0.55), mix(g, V, 0.15), mix(g, M[0], 0.35), mix(g, M[0], 0.62)] : [mix(g, d, 0.86), mix(g, d, 0.77), mix(g, d, 0.67), mix(d, '#6aa45c', 0.4)];
  // ---- bak ----
  const B = nytt(), golv = h - 16;
  B.fyll(0, 0, w, h, in1, (x, y) => {
    const a = h * 0.26 + Math.sin(x * 0.07) * 4 + Math.sin(x * 0.17 + 2) * 2, b = h * 0.52 + Math.sin(x * 0.055 + 2) * 5 + Math.sin(x * 0.21) * 1.5, e = h * 0.7 + Math.sin(x * 0.08 + 4) * 4;
    return y < a ? ton[0] : y < b ? ton[1] : y < e ? ton[2] : ton[3];
  });
  const kulle = (R, bas, a1, f1, fas) => B.fyll(3, golv - bas - a1 * 2, w - 3, golv + 2, (x, y) => in1(x, y) && y > golv - bas - Math.sin(x * f1 + fas) * a1 - Math.abs(Math.sin(x * 0.42 + fas)) * 1.6, (x, y) => (y < golv - bas - Math.sin(x * f1 + fas) * a1 + 1 ? R[0] : R[1]));
  const djup = (u) => M.map((c) => mix(ton[3], c, u));
  kulle(djup(0.3), 20, 6, 0.05, 1);
  const D = djup(0.45);
  for (const [u, hh, s] of [[0.13, 34, 1], [0.3, 22, -1], [0.72, 26, 1], [0.9, 38, -1]]) ormbunke(B, w * u, golv - 4, hh * Math.min(1.5, w / 152), s, D);
  kulle(djup(0.62), 9, 3.4, 0.09, 3);
  for (const [u, s, R] of [[0.22, 4.4, F.rod], [0.27, 3, F.rod], [0.8, 3.8, F.lila]]) svamp(B, w * u, golv + 1, s, R.map((c) => mix(c, ton[3], dag ? 0.35 : 0.6)));
  // ---- golvet ----
  const G = nytt(), i3 = (x, y) => in1(x, y) && in1(x - 2, y) && in1(x + 2, y) && y < h - 2;
  const jord = ['#a46a3a', '#8a5636', '#6e422c'].map((c) => (dag ? c : mix(c, d, 0.4)));
  G.fyll(0, golv - 1, w, h, (x, y) => i3(x, y) && y > golv - 0.4 + Math.sin(x * 0.13) * 0.9, (x, y) => {
    const v = y - golv, n = rnd(Math.floor(x / 2) * 31 + Math.floor(y / 2) * 97);
    if (v > 10.4 + Math.sin(x * 0.2) * 1.2) return n > 0.8 ? jord[0] : n < 0.25 ? jord[2] : jord[1];
    if (v < 1.4) return M[0];
    if (v < 5) return n > 0.86 ? M[0] : M[1];
    return n > 0.8 ? M[1] : n < 0.08 ? M[3] : v > 8.6 ? mix(M[2], M[3], 0.5) : M[2];
  });
  for (let x = 6; x < w - 6; x += 3) { const hh = 1 + Math.floor(rnd(x * 5) * 3); G.rect(x, golv - hh, 1, hh, x % 2 ? M[1] : M[0]); }
  for (let i = 0; i < w / 14; i++) {
    const x = 9 + rnd(i * 13 + 5) * (w - 18), y = golv + 3 + (i % 3) * 2.4, c = [F.rosa[1], F.guld[0], V, F.lila[0]][i % 4];
    G.px(x - 1, y, c); G.px(x + 1, y, c); G.px(x, y - 1, c); G.px(x, y + 1, c); G.px(x, y, F.guld[1]);
  }
  for (let i = 0; i < w / 13; i++) G.klot(11 + ((i * 13) % (w - 22)), h - 4.6 + (i % 2), 2.4, 1.7, (i % 3 ? F.sten : F.papper).map((c) => (dag ? c : mix(c, d, 0.45))));
  // ---- fram ----
  const P = nytt(), kant = T.kant, tom = () => new Array(P.w * P.h).fill(null);
  P.a = tom();
  tuva(P, 11, h - 4, 6, 11, M); svamp(P, 19, h - 4, 4.4, F.rod); tuva(P, w - 12, h - 4, 7, 9, M); P.klot(w - 24, h - 5, 3.4, 2.4, F.sten);
  P.kontur();
  for (let j = 0; j < P.h; j++) for (let i = 0; i < P.w; i++) if (!in1(i - MX - 1.5, j - MY + 0.5) || !in1(i - MX + 2.5, j - MY + 0.5)) P.a[j * P.w + i] = null;
  const djupIn = (x, y) => { for (let q = 1; q <= 4; q++) if (!in1(x - q, y) || !in1(x + q, y) || !in1(x, y + q) || (y < 24 && y > 7 && !in1(x, y - q))) return q; return 9; };
  P.fyll(0, 0, w, h, (x, y) => in1(x, y) && djupIn(x, y) <= 4, (x, y) => {
    const q = djupIn(x, y), v = x < w / 2;
    if (q === 1) return selout(kant);
    if (q === 2) return v ? mix(kant, V, 0.55) : kant;
    if (q === 3) return v ? 'rgba(255,253,246,0.45)' : 'rgba(255,253,246,0.18)';
    return y > h - 6 ? 'rgba(255,253,246,0.3)' : null;
  });
  // reflexerna: en böjd strimma till vänster, en smal bredvid och en kort till höger
  const a = dag ? 0.62 : 0.3;
  const strimma = (x0, b, y0, y1, al) => P.fyll(x0, y0, x0 + b + 14, y1, (x, y) => { const k = kantIn(Math.floor(y), w, h) * 0.9 + Math.max(0, (y0 + 6 - y) * 0.5); return x >= x0 + k && x < x0 + k + b && y < y1 - (x0 + k + b - x) * 1.2; }, `rgba(255,253,246,${al})`);
  strimma(7, 5, 13, h * 0.6, a); strimma(14, 2, 18, h * 0.48, a * 0.8); strimma(7, 5, h * 0.64, h * 0.71, a * 0.8);
  P.rect(w - 13, 21, 3, h * 0.13, `rgba(255,253,246,${a * 0.7})`);
  // halsen och snöret med lappen
  const n = kantIn(0, w, h), H = [mix(kant, V, 0.75), mix(kant, V, 0.35), kant, darken(kant, 0.2)];
  P.lada(n - 1, 1, w - 2 * n + 2, 6, H); P.rect(n + 5, 2, w * 0.2, 1, V);
  for (const x of [n - 2, w - n + 1]) P.rect(x, 1, 1, 6, selout(kant));
  P.rect(n - 1, 7, w - 2 * n + 2, 1, selout(kant));
  for (let x = n - 1; x < w - n + 1; x++) { P.px(x, 4, x % 3 ? F.papper[2] : F.tra[2]); P.px(x, 5, x % 3 === 1 ? F.papper[1] : F.papper[3]); }
  const lx = Math.round(w * 0.72);
  P.del(() => {
    P.streck(lx, 5, lx + 1, 9, 1, F.papper[3]); P.yta([[lx - 4, 10], [lx + 1, 8], [lx + 6, 10], [lx + 6, 18], [lx - 4, 18]], F.papper);
    const r = F.rosa[2]; P.rect(lx - 1, 12, 2, 2, r); P.rect(lx + 2, 12, 2, 2, r); P.rect(lx - 1, 13, 5, 2, r); P.rect(lx, 15, 3, 1, r); P.px(lx + 1, 16, r);
  });
  // locket av trä med mossa, en blomma och en svamp
  const K = [lighten(T.lock, 0.42), T.lock, darken(T.lock, 0.18), darken(T.lock, 0.36)], x0 = n - 4, b = w - 2 * x0, lock = nytt();
  const hx = (y) => (y < -9 ? 2 : y < -8 ? 1 : 0);
  lock.fyll(x0, -10, x0 + b, 1, (x, y) => y >= -10 && y < 1 && x >= x0 + hx(y) && x < x0 + b - hx(y), (x, y) => (y < -7 ? K[0] : y > -2 ? K[3] : (Math.floor(x) - x0) % 9 === 8 ? K[2] : y > -4 ? mix(K[1], K[2], 0.6) : K[1]));
  const mx = w * 0.4;
  lock.del(() => lock.fyll(mx - 18, -14, mx + 20, -7, (x, y) => ((x - mx) / 17) ** 2 + ((y + 9) / 4.2) ** 2 <= 1 && y < -8 + Math.abs(Math.sin(x * 0.6)) * 2.2, (x, y) => (y < -11.6 ? M0[0] : y < -9 ? M0[1] : M0[2])));
  svamp(lock, mx + 9, -11, 3.6, F.rod); lock.del(() => blomma(lock, mx - 6, -13, 2.8, F.rosa)); tuva(lock, mx + 1, -11, 3, 5, M0);
  lock.kontur();
  lock.a.forEach((c, i) => { if (c) P.a[i] = c; });
  const L = { bak: B.canvas(), golv: G.canvas(), fram: P.canvas() };
  cache.set(key, L);
  return L;
}
const motiv = (key, w, h, ox, oy, rita) => { let k = cache.get(key); if (!k) { const P = new Rit(w, h, 1, ox, oy); rita(P); k = P.kontur().canvas(); cache.set(key, k); } return k; };
const LOV = ['#e8a860', '#c87c3c', '#a05a2c', '#74402a'], KLUMP = ['#b98450', '#96643c', '#7a4c30', '#5a3826'];
const SMUTS = [
  (P) => { P.yta([[-5, 2], [-3, -2.4], [1, -3.4], [5, -2], [4, 1.6], [0, 3.4]], LOV); P.streck(-4, 1.6, 4, -1.6, 0.8, '#8a4c28'); P.streck(-4.4, 1.6, -6, 3.4, 1, '#74402a'); },
  (P) => { P.klot(0, 0, 4.6, 3.8, KLUMP); P.klot(-3.6, 2, 2, 1.7, KLUMP); P.px(2, -1, '#a8d65a'); P.px(3, 0, '#86c04a'); },
  // en liten dammtuss med två ögon
  (P) => { const D = ['#f4ece0', '#dccfc0', '#b8a898', '#8a7a70']; P.fyll(-7, -5, 7, 5, (x, y) => (x / 6) ** 2 + (y / 4.4) ** 2 <= 0.72 + 0.34 * Math.abs(Math.sin(Math.atan2(y, x) * 5.5)), (x, y) => (x + y * 1.4 < -4 ? D[0] : x + y * 1.4 > 4 ? D[2] : D[1])); P.px(-2, 0, '#4a3a38'); P.px(2, 0, '#4a3a38'); P.px(-2, 1, '#4a3a38'); P.px(2, 1, '#4a3a38'); },
];
// x, y = övre vänstra hörnet på glaset; w, h = glasets storlek. o: { theme, t, place, dirt, flies, night, lage, inner(c, floorY), drop, gleam }
export function jarArt(c, x, y, w, h, o) {
  [x, y, w, h] = [x, y, w, h].map(Math.round);
  const tema = THEMES[o.theme] ? o.theme : 'glas', t = o.t || 0, floorY = y + h - 16, cxj = x + w / 2, Lg = lager(w, h, tema, o.lage || (o.night ? 'natt' : 'dag'));
  shadow(c, x + w / 2 + 5, y + h + 1, w + 14, 9);
  c.drawImage(Lg.bak, x - MX, y - MY);
  if (THEMES[tema].stjarnor || o.night || o.lage) for (let i = 0; i < 14; i++) {
    const sx = x + 14 + Math.floor(rnd(i * 3 + 9) * (w - 28)), sy = y + 14 + Math.floor(rnd(i * 11 + 4) * (h * 0.55)), f = Math.floor(t + i) % 5;
    if (f) { rect(c, sx, sy, 1, 1, '#fff4dc'); if (f === 1 && i % 3 === 0) { rect(c, sx - 1, sy, 3, 1, '#fff4dc'); rect(c, sx, sy - 1, 1, 3, '#fff4dc'); } }
  }
  const P = o.place || {}, hx = x + Math.max(28, Math.round(w * 0.22)), dr = o.drop && o.drop.age < 0.9 ? o.drop : null;
  // en ny möbel faller ned, studsar och gnistrar (o.drop = { slot, age })
  const fall = (slot) => {
    if (!dr || dr.slot !== slot) return 0;
    const a = dr.age;
    if (a < 0.35) return -Math.round((1 - a / 0.35) ** 2 * 60);
    return -Math.round(Math.abs(Math.sin((a - 0.35) * 11)) * 6 * Math.max(0, 1 - (a - 0.35) / 0.55));
  };
  const stall = (slot, fx, fy) => { if (P[slot]) furn(c, P[slot], fx, fy + fall(slot), { t, big: true, stil: o.stil?.(P[slot]) }); };
  stall('hang', hx, y + 7);
  c.drawImage(Lg.golv, x - MX, y - MY);
  stall('bak', cxj + 32, floorY + 1); stall('golvM', cxj, floorY + 5); stall('sang', cxj - 28, floorY + 3); stall('golvV', x + 22, floorY + 6); stall('golvH', x + w - 24, floorY + 6);
  if (dr && dr.age > 0.3) {
    const pos = { bak: [cxj + 32, floorY - 10], hang: [hx, y + 30], golvM: [cxj, floorY], sang: [cxj - 28, floorY - 6], golvV: [x + 22, floorY], golvH: [x + w - 24, floorY] }[dr.slot];
    if (pos) sparkle(c, pos[0], pos[1] - 8, dr.age - 0.3, 22);
  }
  o.inner?.(c, floorY + 3);
  // smutsen: löv, jordklumpar och damm som går att torka bort
  for (const d of o.dirt || []) { const n = d.k in SMUTS ? d.k : 2; c.drawImage(motiv('smuts' + n, 15, 11, 7, 5, SMUTS[n]), Math.round(x + 10 + d.u * (w - 20)) - 3, Math.round(y + 14 + d.v * (h - 40)) - 2); }
  // eldflugor i burken
  for (let i = 0; i < (o.flies ?? 3); i++) {
    const a = t * (0.4 + i * 0.13) + i * 2.4, fx = Math.round(cxj + Math.cos(a) * (w * 0.32) + Math.sin(a * 2.3) * 6), fy = Math.round(y + h * 0.35 + Math.sin(a * 1.7) * (h * 0.18)), pa = Math.floor(t * 3 + i) % 4, vy = fy - 1 - (Math.floor(t * 10 + i) % 2);
    glow(c, fx, fy, 8, '#fff0a0', pa ? 1.2 : 0.5);
    rect(c, fx - 1, fy, 3, 2, pa ? '#f6d050' : '#a87020'); rect(c, fx, fy, 1, 1, V); rect(c, fx - 1, vy, 1, 1, '#f4fcff'); rect(c, fx + 1, vy, 1, 1, '#f4fcff');
  }
  if (o.night) glow(c, cxj, y + h * 0.55, w * 0.55, '#ffd0a0', 0.5);
  c.drawImage(Lg.fram, x - MX, y - MY);
  // nyss städad: en glansstrimma sveper över glaset (o.gleam = sekunder sedan)
  if (o.gleam != null && o.gleam < 1.1) {
    const gx = x - 20 + (o.gleam / 1.1) * (w + 40);
    c.save(); c.globalAlpha = 0.7;
    for (let j = 8; j < h - 3; j += 2) for (const [a, b] of [[0, 6], [10, 2]]) {
      const k = kantIn(j, w, h) + 3, s0 = Math.max(x + k, gx + a + j * 0.35), s1 = Math.min(x + w - k, gx + a + b + j * 0.35);
      if (s1 > s0) rect(c, s0, y + j, s1 - s0, 2, V);
    }
    c.restore(); sparkle(c, x + w / 2, y + h / 2, o.gleam, w * 0.45);
  }
}
// frost i glasets hörn (vinterveckan)
export function jarFrost(c, x, y, w, h) {
  const key = `frost${w}x${h}`;
  if (!cache.has(key)) {
    const P = new Rit(w, h, 1), in1 = inne(w, h), H = [[1, 9, 1, 1, 28], [w - 2, 9, -1, 1, 28], [2, h - 5, 1, -1, 34], [w - 3, h - 5, -1, -1, 34]];
    P.fyll(0, 8, w, h - 3, (a, b) => in1(a - 2, b) && in1(a + 2, b), (a, b, i, j) => {
      for (const [hx, hy, sx, sy, r] of H) {
        const dx = (a - hx) * sx, dy = (b - hy) * sy;
        if (dx < -2 || dy < -2) continue;
        const d = dx * 1.2 + dy + rnd(i * 7 + j * 131) * 6;
        if (d < r * 0.36) return 'rgba(255,253,246,0.95)';
        if (d < r * 0.62) return 'rgba(220,238,250,0.9)';
        if (d < r * 0.85 && (i + j) % 2 === 0) return 'rgba(184,214,238,0.85)';
      }
      return null;
    });
    // isormbunkar som växer ut från hörnen
    for (const [hx, hy, sx, sy, r] of H) for (const v of [0.35, 0.8, 1.25]) for (let s = 3; s < r * 0.9; s++) {
      const px = hx + sx * Math.cos(v) * s, py = hy + sy * Math.sin(v) * s;
      if (!in1(px - 2, py) || !in1(px + 2, py)) continue;
      P.px(px, py, V);
      if (s % 5 === 0) for (const e of [-0.8, 0.8]) for (let q = 1; q < 4; q++) P.px(px + sx * Math.cos(v + e) * q, py + sy * Math.sin(v + e) * q, q < 3 ? V : '#dceefa');
    }
    cache.set(key, P.canvas());
  }
  c.drawImage(cache.get(key), Math.round(x), Math.round(y));
}
// en liten burk (tema = glasets färg): burktemana i möbelrutan och de vuxna som flyttat ut
export function burkBild(tema, bw = 20, bh = 24) {
  const T = THEMES[tema] || THEMES.glas, M = RAMP[T.moss] || RAMP.moss;
  return motiv(`liten${tema}${bw}x${bh}`, bw + 4, bh + 8, bw / 2 + 2, bh + 6, (P) => {
    const form = (x, y) => y <= 0 && y >= -bh && Math.abs(x) < bw / 2 - (y > -1 ? 2 : y > -2 ? 1 : y < -bh + 3 ? 3 - (y + bh) : 0);
    P.fyll(-bw / 2, -bh, bw / 2, 0, form, (x, y) => {
      if (y > -3) return '#8a5636';
      if (y > -5 - Math.abs(Math.sin(x * 0.9)) * 1.6) return y < -5 ? M[0] : M[1];
      if (x < -bw / 2 + 2) return mix(T.kant, V, 0.6);
      if (x > bw / 2 - 2) return T.kant;
      if (y > -9 - Math.sin(x * 0.4) * 2) return mix(T.glas, M[1], 0.45);
      return y < -bh * 0.6 ? mix(T.glas, V, 0.45) : T.glas;
    });
    P.streck(-bw / 2 + 4, -bh + 6, -bw / 2 + 4, -bh * 0.45, 1, V);
    if (bw > 22) P.streck(-bw / 2 + 6, -bh + 7, -bw / 2 + 6, -bh * 0.6, 1, V);
    if (T.stjarnor) for (const [a, b] of [[-3, 0.7], [4, 0.62], [1, 0.48], [6, 0.8]]) P.px(a, -bh * b, V);
    P.del(() => P.lada(-bw / 2 + 1, -bh - 3, bw - 2, 4, [lighten(T.lock, 0.42), T.lock, darken(T.lock, 0.25), T.lock]));
    P.klot(-2, -bh - 3.4, 3, 1.4, M);
  });
}
export function smallJar(c, jx, y, form) {
  shadow(c, jx + 1, y, 22, 4);
  const k = burkBild('glas');
  c.drawImage(k, Math.round(jx - k.width / 2), Math.round(y - k.height + 2)); mini(c, form, jx, y - 3);
  rect(c, jx - 7, y - 19, 1, 8, V);
}
