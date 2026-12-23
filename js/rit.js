// Penseln som all grafik i Jarling ritas med (omritningen 23 dec 2026). Ett motiv beskrivs i egna mått (enheter) och
// rastreras i önskad storlek k, så att en stor och en liten bild av samma sak alltid får lika stora bildpunkter:
// inget förstoras efteråt. Ljuset kommer uppifrån vänster, en ramp har fyra toner [ljus, bas, skugga, mörk], ytorna är platta och
// konturen är en mörkare ton av färgen innanför (selout i gfx.js), aldrig svart.
import { selout, mix } from './gfx.js';

// ramperna som möblerna, burken och ikonerna delar
export const F = {
  guld: ['#fff0a0', '#f6d050', '#d8a030', '#a87020'], rod: ['#ff9a84', '#e8604c', '#c23e3a', '#8c2636'],
  gron: ['#c4e87c', '#86c04a', '#5a9a3c', '#386c2e'], tra: ['#e8b878', '#c98e52', '#a46a3a', '#7c4a2a'],
  mork: ['#a46a3a', '#7c4a2a', '#56321e', '#3e2a26'], sten: ['#e8e0d0', '#c4bcac', '#a09888', '#746c64'],
  bla: ['#b8d8ff', '#7ab0ec', '#5a90dc', '#3d6cb8'], rosa: ['#ffd8e6', '#ff9ec4', '#e070a0', '#a84a78'],
  vit: ['#fffdf6', '#fff4dc', '#e8d8b8', '#c0a888'], lila: ['#ecd4f8', '#c8a0e8', '#a074d0', '#6e4ca0'],
  glas: ['#f4fcff', '#cfe8f2', '#a0c8dc', '#6494b0'], natt: ['#9890d8', '#6a64b0', '#4a4488', '#322c60'],
  papper: ['#fff8ec', '#f2e0b8', '#e0c890', '#c8a468'],
};

export class Rit {
  // w × h enheter i skala k; (ox, oy) = var enheternas nollpunkt ligger i bilden
  constructor(w, h, k = 1, ox = 0, oy = 0) {
    this.k = k; this.w = Math.ceil(w * k); this.h = Math.ceil(h * k); this.ox = ox * k; this.oy = oy * k;
    this.a = new Array(this.w * this.h).fill(null);
  }
  X(x) { return this.ox + x * this.k; }
  Y(y) { return this.oy + y * this.k; }
  // ---- hela bildpunkter ----
  satt(i, j, c) { if (c && i >= 0 && j >= 0 && i < this.w && j < this.h) this.a[j * this.w + i] = c; }
  las(i, j) { return i < 0 || j < 0 || i >= this.w || j >= this.h ? null : this.a[j * this.w + i]; }
  // ---- i enheter ----
  px(x, y, c) { this.satt(Math.floor(this.X(x)), Math.floor(this.Y(y)), c); }
  rect(x, y, w, h, c) {
    const x0 = Math.round(this.X(x)), y0 = Math.round(this.Y(y)), x1 = Math.max(x0 + 1, Math.round(this.X(x + w))), y1 = Math.max(y0 + 1, Math.round(this.Y(y + h)));
    for (let j = y0; j < y1; j++) for (let i = x0; i < x1; i++) this.satt(i, j, c);
  }
  // fyller allt där inne(x, y) är sant (enheter); farg = en färg eller en funktion (x, y, i, j)
  fyll(x0, y0, x1, y1, inne, farg) {
    const f = typeof farg === 'function' ? farg : () => farg;
    for (let j = Math.floor(this.Y(y0)); j <= Math.ceil(this.Y(y1)); j++) for (let i = Math.floor(this.X(x0)); i <= Math.ceil(this.X(x1)); i++) {
      const x = (i + 0.5 - this.ox) / this.k, y = (j + 0.5 - this.oy) / this.k;
      if (inne(x, y)) this.satt(i, j, f(x, y, i, j));
    }
  }
  // en rundad kropp: ellips med vridning v (radianer), skuggad som ett klot i rampens toner
  klot(cx, cy, rx, ry, R, v = 0) {
    const co = Math.cos(v), si = Math.sin(v), m = Math.max(rx, ry), liten = Math.min(rx, ry) * this.k < 3.2;
    const uv = (x, y) => [((x - cx) * co + (y - cy) * si) / rx, (-(x - cx) * si + (y - cy) * co) / ry];
    this.fyll(cx - m, cy - m, cx + m, cy + m, (x, y) => { const [u, w] = uv(x, y); return u * u + w * w <= 1; }, (x, y) => {
      const [u, w] = uv(x, y), dx = u * co - w * si, dy = u * si + w * co;
      return liten ? (dx + dy * 1.2 < -0.75 ? R[0] : dx + dy * 1.2 > 0.7 ? R[2] : R[1]) : ton(R, dx, dy);
    });
  }
  // en platt ellips i en färg
  ell(cx, cy, rx, ry, c) { this.fyll(cx - rx, cy - ry, cx + rx, cy + ry, (x, y) => ((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2 <= 1, c); }
  // en platt yta med ljus kant uppe/vänster och skuggkant nere/höger; pts = [[x, y], …]
  yta(pts, R) {
    const xs = pts.map((p) => p[0]), ys = pts.map((p) => p[1]);
    this.kanta(Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys), (x, y) => {
      let in1 = false;
      for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) { const [ax, ay] = pts[i], [bx, by] = pts[j]; if (ay > y !== by > y && x < ((bx - ax) * (y - ay)) / (by - ay) + ax) in1 = !in1; }
      return in1;
    }, R);
  }
  lada(x, y, w, h, R) { this.yta([[x, y], [x + w, y], [x + w, y + h], [x, y + h]], R); }
  // en platt yta av valfri form med samma kantljus
  kanta(x0, y0, x1, y1, inne, R) {
    const s = 1 / this.k;
    this.fyll(x0, y0, x1, y1, inne, (x, y) => (!inne(x, y - s) || (!inne(x - s, y) && inne(x + s, y)) ? R[0] : !inne(x, y + s) || !inne(x + s, y) ? R[2] : R[1]));
  }
  // ett streck med tjockleken t (minst en bildpunkt)
  streck(x0, y0, x1, y1, t, c) {
    const n = Math.max(1, Math.ceil(Math.hypot(x1 - x0, y1 - y0) * this.k * 1.5));
    const d = Math.max(1, Math.round(t * this.k));
    for (let q = 0; q <= n; q++) { const i = Math.round(this.X(x0 + ((x1 - x0) * q) / n) - d / 2), j = Math.round(this.Y(y0 + ((y1 - y0) * q) / n) - d / 2); for (let b = 0; b < d; b++) for (let a = 0; a < d; a++) this.satt(i + a, j + b, c); }
  }
  // en mjuk båge genom punkterna (kvadratisk): svansar, stjälkar, snören
  bage(x0, y0, mx, my, x1, y1, t, c) {
    let px = x0, py = y0;
    for (let q = 1; q <= 10; q++) { const u = q / 10, a = (1 - u) ** 2, b = 2 * u * (1 - u), d = u * u, nx = a * x0 + b * mx + d * x1, ny = a * y0 + b * my + d * y1; this.streck(px, py, nx, ny, t, c); px = nx; py = ny; }
  }
  // en del som ligger framför det som redan är ritat: får en egen, mjukare kontur mot det bakom
  del(rita) {
    const under = this.a; this.a = new Array(under.length).fill(null); rita(this);
    const egen = this.a; this.a = under;
    for (let j = 0; j < this.h; j++) for (let i = 0; i < this.w; i++) {
      const c = egen[j * this.w + i];
      if (c) { this.a[j * this.w + i] = c; continue; }
      if (!under[j * this.w + i]) continue;
      for (const [dx, dy] of GRANNE) { const a = i + dx, b = j + dy; const g = a < 0 || b < 0 || a >= this.w || b >= this.h ? null : egen[b * this.w + a]; if (g) { this.a[j * this.w + i] = mix(g, selout(g), 0.62); break; } }
    }
    return this;
  }
  // konturen runt hela motivet
  kontur() {
    const ut = this.a.slice();
    for (let j = 0; j < this.h; j++) for (let i = 0; i < this.w; i++) {
      if (this.a[j * this.w + i]) continue;
      for (const [dx, dy] of GRANNE) { const g = this.las(i + dx, j + dy); if (g) { ut[j * this.w + i] = selout(g); break; } }
    }
    this.a = ut;
    return this;
  }
  canvas() {
    const k = document.createElement('canvas'); k.width = this.w; k.height = this.h;
    const g = k.getContext('2d');
    this.a.forEach((c, n) => { if (c) { g.fillStyle = c; g.fillRect(n % this.w, Math.floor(n / this.w), 1, 1); } });
    return k;
  }
}
const GRANNE = [[0, 1], [0, -1], [1, 0], [-1, 0]];
// tonen på ett klot i punkten (dx, dy) från mitten (−1 … 1): ljusfläck, bas, två skuggor och en ljusare rand av studsljus
export function ton(R, dx, dy) {
  const z = Math.sqrt(Math.max(0, 1 - dx * dx - dy * dy)), l = -0.5 * dx - 0.62 * dy + 0.6 * z;
  if (l > 0.93) return R[0];
  if (l > 0.78) return mix(R[0], R[1], 0.5);
  if (l > 0.2) return R[1];
  if (l > -0.12) return mix(R[1], R[2], 0.6);
  return z < 0.26 && dy > 0.1 ? mix(R[2], R[1], 0.35) : R[2];
}
