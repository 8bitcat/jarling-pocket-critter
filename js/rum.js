// Rummet bakom burken och lekens bakgrunder (omritade 23 dec 2026): honungsgul brädvägg, fönster med gardiner, hyllplan med böcker,
// en ampel, bordet och skåpet under. Det som står still ritas en gång per skärmstorlek; himlen rör sig bakom rutan.
import { rect, selout, lighten, darken, glow, disc, mix, rnd } from './gfx.js';
import { Rit, F } from './rit.js';
import { ormbunke, svamp, tuva } from './burk.js';
import { fireworks } from './art.js';

const V = '#fffdf6', SHADE_ = 'rgba(30,26,20,0.26)';
const SKY = {
  dag: ['#a8e4f0', '#c8eef4', '#fff4dc'], kvall: ['#e8a868', '#f2c27e', '#ffd8b0'], natt: ['#3e2a4c', '#4e3660', '#6a4a7c'], morgon: ['#f2b88a', '#f2dca0', '#fff4dc'],
};
export const skyPhase = (h) => (h >= 21 || h < 6 ? 'natt' : h < 8 ? 'morgon' : h >= 18 ? 'kvall' : 'dag');
const cache = new Map();
function duk(key, w, h, rita) {
  let k = cache.get(key);
  if (!k) { if (cache.size > 24) cache.clear(); k = document.createElement('canvas'); k.width = w; k.height = h; rita(k.getContext('2d')); cache.set(key, k); }
  return k;
}
const motiv = (w, h, ox, oy, rita) => { const P = new Rit(w, h, 1, ox, oy); rita(P); return P.kontur().canvas(); };

function himmel(c, wx, wy, ww, wh, ph, sn, t, fyr) {
  const night = ph === 'natt', S = SKY[fyr ? 'natt' : ph];
  rect(c, wx, wy, ww, wh, S[0]); rect(c, wx, wy + wh * 0.42, ww, wh * 0.58, S[1]); rect(c, wx, wy + wh * 0.72, ww, wh * 0.28, S[2]);
  if (night || fyr) {
    for (let i = 0; i < 9; i++) if (Math.floor(t * 1.5 + i) % 5) rect(c, wx + 3 + Math.floor(rnd(i * 5 + 1) * (ww - 6)), wy + 3 + Math.floor(rnd(i * 7 + 2) * (wh - 14)), 1, 1, V);
    disc(c, wx + ww - 22, wy + 15, 6, '#fff4dc'); disc(c, wx + ww - 19, wy + 13, 5, S[0]);
  } else {
    disc(c, wx + 18, wy + 14, ph === 'kvall' ? 7 : 5, ph === 'kvall' ? '#fff0c0' : '#fff0a0');
    for (const [ox, oy] of [[30, 20], [2, 33]]) {
      const x = Math.round(wx + ((ox + t * 2) % (ww + 24)) - 12), y = wy + oy;
      for (const [a, r] of [[-5, 3], [0, 4.5], [6, 3.5]]) disc(c, x + a, y - (r > 4 ? 1 : 0), r, V);
      rect(c, x - 8, y + 2, 18, 2, V); rect(c, x - 7, y + 3, 16, 1, mix(V, S[0], 0.4));
    }
  }
  const K = sn ? (night ? ['#b8b4d8', '#8c8aa8', '#74729a'] : [V, '#e8f4ff', '#c8dcf0']) : night ? ['#56507a', '#46406a', '#3a345a'] : ['#c4e87c', '#a8d65a', '#7cb850'];
  for (let x = 0; x < ww; x++) {
    const a = 13 + Math.round(Math.sin(x * 0.1 + 1) * 3), b = 7 + Math.round(Math.sin(x * 0.14 + 4) * 2.4);
    rect(c, wx + x, wy + wh - a, 1, a, K[1]); rect(c, wx + x, wy + wh - a, 1, 1, K[0]); rect(c, wx + x, wy + wh - b, 1, b, K[2]);
  }
  const gran = sn ? ['#8cb8a0', '#5c8a78'] : night ? ['#3e3a5e', '#322e50'] : ['#6aa848', '#4c8a36'];
  for (const [u, h] of [[0.3, 12], [0.42, 8], [0.7, 11]]) for (let j = 0; j < h; j++) { const b = 1 + Math.floor((j % 4) + j / 3), x = Math.round(wx + ww * u); rect(c, x - (b >> 1), wy + wh - 8 - h + j, b, 1, sn && j % 4 === 0 ? V : j % 4 === 3 ? gran[1] : gran[0]); }
  if (sn) for (let i = 0; i < 12; i++) rect(c, wx + 2 + (((i * 23 + Math.round(Math.sin(t * 0.8 + i) * 3)) % (ww - 4)) + ww - 4) % (ww - 4), wy + ((t * (6 + (i % 3) * 2) + i * 17) % wh), i % 4 ? 1 : 2, i % 4 ? 1 : 2, V);
  if (fyr) fireworks(c, wx, wy, ww, wh, t);
}
const natta = (R, n) => (n ? R.map((c) => mix(c, '#2c1e3c', 0.5)) : R);
// en vänstergardin: 17 bred, samlad med ett band
function gardin(wh, n) {
  const R = natta(['#fff4f0', '#ffd8d8', '#f4b0b8', '#d88898'], n), B = natta(F.rod, n);
  return motiv(20, wh + 10, 1, 1, (P) => {
    P.fyll(0, 0, 18, wh + 6, (x, y) => { const u = y / wh, b = u < 0.62 ? 17 - 11 * (u / 0.62) ** 1.7 : 6 + (u - 0.62) * 12; return x >= 0 && x < b && y < wh + 4 + Math.sin(x * 1.4) * 1.2; }, (x, y) => { const v = Math.sin((x / (17 - Math.min(10, y * 0.16))) * 9); return y > wh + 1 ? R[2] : v > 0.45 ? R[0] : v < -0.55 ? R[2] : R[1]; });
    P.rect(0, wh * 0.6, 7, 3, B[1]); P.rect(0, wh * 0.6, 7, 1, B[0]);
  });
}
const ampel = (n) => motiv(38, 70, 19, 1, (P) => {
  const G = natta(F.gron, n), K = natta(F.papper, n), T = natta(['#f8c0a0', '#e08c64', '#c06a4a', '#8e4634'], n);
  P.streck(0, 0, 0, 4, 1, K[3]); for (const s of [-1, 1]) P.streck(0, 4, s * 9, 25, 1, K[2]);
  for (const [x, y, l, v] of [[-7, 18, 7, 0.7], [7, 18, 7, -0.7], [-3, 15, 7, 1.2], [4, 14, 7, -1.2], [0, 17, 6, 1.57]]) P.del(() => P.klot(x, y, l, 2.8, G, v));
  P.del(() => { P.yta([[-10, 23], [10, 23], [7, 36], [-7, 36]], T); P.rect(-10, 23, 20, 3, T[1]); P.rect(-10, 23, 20, 1, T[0]); });
  for (const [x, l] of [[-10, 30], [-6, 20], [8, 25], [11, 36]]) for (let j = 0; j < l; j += 5) { const a = x + Math.sin(j * 0.3 + x) * 1.6; P.streck(a, 24 + j, a, 28 + j, 1, G[2]); P.klot(a + (j % 2 ? 2 : -2), 27 + j, 2.4, 1.6, G, j % 2 ? 0.6 : -0.6); }
});
const hylla = (n, w) => motiv(w + 4, 40, 2, 28, (P) => {
  const X = (R) => natta(R, n), px = w - 8;
  P.del(() => { P.lada(0, 0, w, 4, X(F.tra)); P.rect(4, 4, 2, 5, X(F.mork)[1]); P.rect(w - 6, 4, 2, 5, X(F.mork)[1]); });
  let x = 1;
  for (const [b, h, R] of [[4, 15, F.bla], [3, 18, F.rod], [4, 13, F.guld], [3, 16, F.lila]]) { const r = X(R), bx = x; P.del(() => P.lada(bx, -h, b, h, r)); P.rect(bx + 1, -h + 3, b - 2, 1, X(F.vit)[1]); x += b; }
  P.del(() => { P.klot(px - 3, -12, 2.4, 5, X(F.gron), -0.5); P.klot(px + 3, -12, 2.4, 5, X(F.gron), 0.5); P.klot(px, -14, 2.4, 6, X(F.gron)); });
  P.del(() => P.yta([[px - 5, -8], [px + 5, -8], [px + 3.6, 0], [px - 3.6, 0]], X(F.vit))); P.rect(px - 4, -5, 8, 1, X(F.bla)[1]);
});
function stilla(c, W, H, wx, wy, ww, wh, n, sn, ty, burk) {
  const vagg = n ? ['#6a4a58', '#573c4a', '#44303e'] : ['#efc88c', '#dfae6c', '#c08c50'], adra = mix(vagg[1], vagg[2], 0.45);
  rect(c, 0, 0, W, H, vagg[1]);
  for (let x = 0, i = 0; x < W; x += 18, i++) {
    rect(c, x, 0, 1, H, vagg[2]); rect(c, x + 1, 0, 1, H, vagg[0]);
    for (let y = (i * 37) % 60; y < H; y += 62 + (i % 3) * 13) { rect(c, x + 6, y, 1, 14, adra); rect(c, x + 7, y + 5, 1, 16, adra); if (i % 2) { rect(c, x + 11, y + 24, 3, 4, adra); rect(c, x + 12, y + 25, 1, 2, vagg[2]); } }
  }
  // fönstret: karm, spröjs, bräda och gardiner
  const T = natta(['#fffdf6', '#fff0d8', '#e4cca4', '#b89468'], n), mk = selout(T[3]), mx = wx + (ww >> 1), my = wy + Math.round(wh * 0.48);
  rect(c, wx - 6, wy - 6, ww + 12, wh + 12, mk); rect(c, wx - 5, wy - 5, ww + 10, wh + 10, T[1]); rect(c, wx - 5, wy - 5, ww + 10, 1, T[0]); rect(c, wx - 5, wy - 5, 1, wh + 10, T[0]); rect(c, wx + ww + 4, wy - 4, 1, wh + 9, T[2]); rect(c, wx - 1, wy - 1, ww + 2, wh + 2, T[3]);
  c.clearRect(wx, wy, ww, wh);
  rect(c, mx - 2, wy, 4, wh, T[3]); rect(c, wx, my - 1, ww, 4, T[3]); rect(c, mx - 1, wy, 2, wh, T[1]); rect(c, wx, my, ww, 2, T[1]);
  if (burk) {
    const g = gardin(wh, n), S = natta(F.tra, n);
    c.drawImage(g, wx - 8, wy - 6); c.save(); c.translate(wx + ww + 8, 0); c.scale(-1, 1); c.drawImage(g, 0, wy - 6); c.restore();
    rect(c, wx - 11, wy - 9, ww + 22, 4, selout(S[2])); rect(c, wx - 10, wy - 8, ww + 20, 2, S[1]); rect(c, wx - 10, wy - 8, ww + 20, 1, S[0]);
    for (const x of [wx - 13, wx + ww + 9]) { rect(c, x, wy - 10, 4, 6, selout(S[2])); rect(c, x + 1, wy - 9, 2, 4, S[1]); }
  }
  rect(c, wx - 9, wy + wh + 4, ww + 18, 6, mk); rect(c, wx - 8, wy + wh + 5, ww + 16, 4, T[1]); rect(c, wx - 8, wy + wh + 5, ww + 16, 1, T[0]); rect(c, wx - 7, wy + wh + 10, ww + 16, 2, SHADE_);
  if (sn) for (let x = wx - 8; x < wx + ww + 8; x++) { const h = 2 + Math.round(Math.sin(x * 0.5) + 0.6); rect(c, x, wy + wh + 5 - h, 1, h + 1, V); }
  if (ty == null) return;
  // ampeln och hyllplanet på var sin sida om burken
  if (burk) {
    const v = burk.x, hb = W - burk.x - burk.w;
    if (v >= 36) { const x = Math.round(v / 2 - 1), y = burk.y + 13; rect(c, x - 2, y - 2, 5, 3, selout(F.tra[3])); rect(c, x - 1, y - 2, 3, 1, F.tra[1]); c.drawImage(ampel(n), x - 19, y); }
    if (hb >= 36) { const b = Math.min(34, hb - 6), x = Math.round(burk.x + burk.w + hb / 2 - b / 2), y = burk.y + 62; rect(c, x + 2, y + 5, b, 2, SHADE_); c.drawImage(hylla(n, b), x - 2, y - 28); }
  }
  // bordet: skivan sedd lite uppifrån, tjock framkant och skåpet under
  const B = natta(['#ffdca4', '#eebc78', '#d49a58', '#a86c3c'], n), y0 = ty - 7;
  rect(c, 0, y0 - 1, W, 1, selout(B[3])); rect(c, 0, y0, W, 15, B[1]); rect(c, 0, y0, W, 1, B[0]);
  for (let i = 0; i < W / 26; i++) { const x = i * 26 + rnd(i + 40) * 10, y = y0 + 3 + ((i * 5) % 9); rect(c, x, y, 13, 1, B[2]); rect(c, x + 9, y + 2, 8, 1, mix(B[1], B[2], 0.5)); }
  rect(c, 0, y0 + 15, W, 1, B[0]); rect(c, 0, y0 + 16, W, 7, B[2]); rect(c, 0, y0 + 21, W, 2, B[3]); rect(c, 0, y0 + 23, W, 1, selout(B[3]));
  const S = natta(['#c98e58', '#a86e42', '#8c5636', '#6a3e2a'], n), sy = y0 + 24, pb = Math.round(W / 2);
  rect(c, 0, sy, W, H - sy, S[1]); rect(c, 0, sy, W, 4, mix(S[3], S[2], 0.4)); rect(c, 0, sy + 4, W, 2, S[2]);
  for (const x of [0, pb]) {
    rect(c, x + 4, sy + 10, pb - 8, H - sy - 22, S[3]); rect(c, x + 5, sy + 11, pb - 9, H - sy - 23, S[2]); rect(c, x + 5, H - 12, pb - 9, 1, S[0]); rect(c, x + pb - 4, sy + 11, 1, H - sy - 23, S[0]);
    for (let i = x + 20; i < x + pb - 8; i += 16) rect(c, i, sy + 11, 1, H - sy - 23, mix(S[2], S[3], 0.5));
  }
  rect(c, pb - 1, sy, 2, H - sy, S[3]);
}
// o: { t, phase, wx, wy, ww, wh, tableY, winter, fyrverkeri, burk } – burk = { x, y, w }: ger gardiner, ampel och hylla
export function room(c, Vy, o) {
  const t = o.t || 0, ph = o.phase || 'dag', n = ph === 'natt', ww = Math.round(o.ww || 60), wh = Math.round(o.wh || 52), wx = Math.round(o.wx ?? Vy.cx + Vy.cw - 76), wy = Math.round(o.wy ?? Vy.top + 74);
  himmel(c, wx, wy, ww, wh, ph, o.winter, t, o.fyrverkeri);
  const b = o.burk, key = ['rum', Vy.W, Vy.H, wx, wy, ww, wh, n, !!o.winter, o.tableY, b ? `${b.x}/${b.y}/${b.w}` : ''].join();
  c.drawImage(duk(key, Vy.W, Vy.H, (g) => stilla(g, Vy.W, Vy.H, wx, wy, ww, wh, n, o.winter, o.tableY == null ? null : Math.round(o.tableY), b)), 0, 0);
  if (!n) glow(c, wx + ww / 2, wy + wh / 2, 40, '#fff4dc', 0.4);
}
// lekens bakgrund: skogsbryn i skymning (eldflugorna) eller en glänta i gryningen (bubblorna)
export function lekBakgrund(c, W, H, bub, t, bot = 0) {
  c.drawImage(duk(`lek${bub}${W}x${H}/${bot}`, W, H, (g) => {
    const S = bub ? ['#3a5a80', '#4e7698', '#6c98ac', '#8cb8b4'] : ['#3a2648', '#523458', '#744868', '#a06478'];
    S.forEach((s, i) => rect(g, 0, Math.round((H * i) / 4), W, Math.ceil(H / 4) + 1, s));
    const P = new Rit(W, H, 1), G = bub ? ['#7cc09c', '#4e9c84', '#347868', '#245650'] : ['#7a9a58', '#56783e', '#3c5a38', '#283e30'], D = G.map((c1) => mix(c1, S[1], 0.55));
    for (const [x, b] of [[2, 11], [W - 4, 13]]) { P.rect(x - b / 2, 0, b, H, mix(bub ? '#5c6a70' : '#4a3040', S[0], 0.3)); P.rect(x - b / 2 + 2, 0, 2, H, mix('#8a6a70', S[1], 0.5)); }
    for (let x = -4; x < W + 10; x += 15) P.klot(x, rnd(x + 50) * 8, 13, 9 + rnd(x + 9) * 5, D, 0.2);
    const mark = (x) => H - bot - 64 + Math.sin(x * 0.04) * 5;
    P.fyll(0, H - bot - 76, W, H, (x, y) => y > mark(x), (x, y) => (y < mark(x) + 2 ? G[0] : y < H - bot - 24 + Math.sin(x * 0.06 + 2) * 3 ? G[1] : G[2]));
    for (let i = 0; i < W / 26; i++) {
      const x = 8 + i * 26 + rnd(i * 3) * 8;
      if (i % 3 === 1) svamp(P, x, H - 14 - rnd(i) * 8, 6, bub ? F.lila : F.rod); else tuva(P, x, H - 12 - rnd(i) * 10, 5, 9, G);
      if (i % 3 === 0) { P.klot(x + 13, H - 24, 2, 2, bub ? F.vit : F.rosa); P.px(x + 13, H - 24, F.guld[1]); }
    }
    ormbunke(P, 14, H - bot - 34, 30, 1, G); ormbunke(P, W - 14, H - bot - 34, 30, -1, G);
    g.drawImage(P.kontur().canvas(), 0, 0);
  }), 0, 0);
  for (let i = 0; i < 26; i++) if (Math.floor(t * 1.2 + i) % 5) rect(c, (i * 53) % W, 16 + ((i * 97) % (H * 0.6)), 1, 1, bub ? '#d8f0f4' : '#ffe8c8');
}
// en girlang av gran med ljus längs bordskanten (vinterveckan)
export function garland(c, x0, x1, y, t) {
  const steg = 34, sag = 5, col = ['#e8604c', '#f6d050', '#6cc4e4', '#ff9ec4'];
  const k = duk('gran', steg, 14, (g) => { for (let j = 0; j < steg; j++) { const gy = 2 + Math.round(Math.sin((j / steg) * Math.PI) * sag); rect(g, j, gy - 1 - (j % 2), 1, 5 + (j % 3 ? 1 : 0), '#2f5e2a'); rect(g, j, gy - (j % 2), 1, 3, '#4c8a36'); if (j % 3 === 0) rect(g, j, gy - 1, 1, 2, '#86c04a'); } });
  for (let x = Math.round(x0), n = 0; x < x1; x += steg, n++) {
    c.drawImage(k, x, Math.round(y - 2));
    for (const [u, q] of [[0.27, 0], [0.73, 1]]) {
      const bx = Math.round(x + u * steg), by = Math.round(y + Math.sin(u * Math.PI) * sag) + 2, f = col[(n * 2 + q) % 4], on = Math.floor(t * 1.5 + n + q * 2) % 3 !== 0;
      rect(c, bx, by - 1, 2, 2, '#a87020'); rect(c, bx - 1, by + 1, 4, 4, selout(f)); rect(c, bx, by + 1, 2, 5, selout(f)); rect(c, bx, by + 1, 2, 4, on ? lighten(f, 0.3) : darken(f, 0.1)); rect(c, bx, by + 1, 1, 2, on ? V : f);
      if (on) glow(c, bx + 1, by + 3, 8, f, 0.6);
    }
    for (const a of [-3, 1]) { rect(c, x + a, y - 2, 3, 3, '#8c2636'); rect(c, x + a, y - 2, 3, 2, '#e8604c'); }
    rect(c, x, y - 2, 1, 3, '#ff9a84');
  }
}
// en rosett (alla hjärtans dag på burkens lock), mitten vid (x, y)
export function bow(c, x, y) {
  let k = cache.get('rosett');
  if (!k) {
    k = motiv(25, 18, 12, 6, (P) => {
      P.yta([[-1, 2], [-6, 9], [-3, 9], [1, 3]], F.rosa); P.yta([[1, 2], [6, 9], [3, 9], [-1, 3]], F.rosa);
      P.del(() => { P.klot(-5.4, -0.4, 5, 3.8, F.rosa, 0.3); P.klot(5.4, -0.4, 5, 3.8, F.rosa, -0.3); }); P.del(() => P.klot(0, 0, 2.4, 2.6, F.rosa));
    });
    cache.set('rosett', k);
  }
  c.drawImage(k, Math.round(x - 12), Math.round(y - 6));
}
// ett påskägg i mossan, fötterna vid (x, y)
export function easterEgg(c, x, y, col, t = 0) {
  let k = cache.get('pask' + col);
  if (!k) {
    const R = [lighten(col, 0.5), col, darken(col, 0.16)];
    k = motiv(13, 15, 6, 14, (P) => {
      P.fyll(-5, -12, 5, 0, (a, b) => (a / 4.8) ** 2 + ((b + 5.4) / (b < -5.4 ? 6.6 : 5.2)) ** 2 <= 1, (a, b) => (a + b < -9.5 ? R[0] : a + b > -1.4 ? R[2] : R[1]));
      for (let i = -4; i <= 4; i++) P.px(i, -6 + (Math.abs(i) % 2), V);
      P.px(-2, -3, V); P.px(1, -3, V); P.px(0, -9, V);
    });
    cache.set('pask' + col, k);
  }
  c.drawImage(k, Math.round(x - 6), Math.round(y - 14));
  if (Math.floor(t * 2 + x) % 7 === 0) { rect(c, x + 4, y - 14, 1, 3, V); rect(c, x + 3, y - 13, 3, 1, V); }
}
