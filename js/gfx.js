// Jarlings ritmotor (skriven för Jarling 18 dec 2026): duken, färgerna och de små ritverktygen som burken, rummet och
// rutorna byggs av. Duken är en canvas i heltalsskala med logisk bredd 216–264 punkter, stående.
// Allt ritas i kod (ikonerna i js/sprites.js, figurerna, burken och rummet i js/art.js), så det finns inga bildfiler att vänta på.
// Stilen är Drömgårdens: ljus uppifrån vänster, kontur i brunlila (sel-out, aldrig svart), platta ytor och varma skuggor.
import { text, textW } from './font.js';
import { SPR } from './sprites.js';

// ---------- färger ----------
// Ramperna går från ljus till mörk. PAL får nycklarna <ramp><index> (ink0 … ink4, gold0 … gold4 osv.).
const RAMPER = {
  ink: '2a1c1e 3e2a26 56382e 74503c 9c7a5c',
  st: 'd8d0c0 c4bcac b0a898 8a8278 645e58 443e3c',
  gold: 'fff0a0 f6d050 d8a030 a87020 74482c',
  red: 'ff9a84 e8604c c23e3a 8c2636',
  grn: 'a8d65a 86c04a 67a63e 4c8a36 386c2e',
  tra: 'e8b878 c98e52 a46a3a 7c4a2a 56321e',
  blu: 'b8d8ff 5a90dc 3d6cb8',
  sky: 'a8e4f0 6cc4e4',
};
export const PAL = {};
for (const [namn, toner] of Object.entries(RAMPER)) toner.split(' ').forEach((h, i) => { PAL[namn + i] = '#' + h; });
// gräddtonerna har egna namn (cream utan siffra är pergamentets grundton)
Object.assign(PAL, { cream: '#fff4dc', cream0: '#fff8ec', cream2: '#f2e0b8', cream3: '#e0c890', cream4: '#c8a468', lamp: '#fff0a0', white: '#fff8ec', violet: '#a874d0' });
// markskuggan och slöjan bakom rutor: varma och genomskinliga
export const SHADE = 'rgba(30,26,20,0.26)';

const tillRGB = (h) => [parseInt(h.substr(1, 2), 16), parseInt(h.substr(3, 2), 16), parseInt(h.substr(5, 2), 16)];
const tillHex = (rgb) => '#' + rgb.map((v) => (v < 0 ? 0 : v > 255 ? 255 : Math.round(v)).toString(16).padStart(2, '0')).join('');
const MORK = tillRGB(PAL.ink0);
const per = (col, f) => tillHex(tillRGB(col).map(f));
// konturfärgen bredvid en yta: ytans ton dämpad (× 0,252) och dragen 40 % mot den mörka brunlila tonen
export const selout = (col) => per(col, (v, i) => 0.252 * v + 0.4 * MORK[i]);
export const lighten = (col, u = 0.22) => per(col, (v) => v + (255 - v) * 0.96 * u);
export const darken = (col, u = 0.18) => per(col, (v, i) => v - (v - MORK[i]) * u);
// blandar två färger (u = 0 → a, 1 → b)
export function mix(a, b, u) { const A = tillRGB(a), B = tillRGB(b); return tillHex(A.map((v, i) => v + (B[i] - v) * u)); }
const ljushet = (col) => { const c = tillRGB(col); return 0.3 * c[0] + 0.59 * c[1] + 0.11 * c[2]; };
// ett tal i [0, 1) som alltid blir detsamma för samma n (prickar, stjärnor, fläckar)
export function rnd(n) {
  let x = Math.imul(n ^ 0x9e3779b9, 0x85ebca6b);
  x = Math.imul(x ^ (x >>> 13), 0xc2b2ae35);
  return ((x ^ (x >>> 16)) >>> 0) / 4294967296;
}

// ---------- duken ----------
export const cv = document.getElementById('game');
export const ctx = cv.getContext('2d');
// V: logisk storlek (W×H), skala S, säkra marginaler upptill och nedtill, och innehållskolumnen (cx, cw ≤ 264)
export const V = { W: 216, H: 400, S: 5, top: 0, bot: 0, cx: 0, cw: 216 };

let marg = null;
function sakraMarginaler() {
  if (!marg) {
    marg = document.createElement('div');
    Object.assign(marg.style, { position: 'fixed', left: '0', top: '0', width: '0', height: '0', visibility: 'hidden', paddingTop: 'env(safe-area-inset-top)', paddingBottom: 'env(safe-area-inset-bottom)' });
    document.body.appendChild(marg);
  }
  const st = getComputedStyle(marg);
  return [parseFloat(st.paddingTop) || 0, parseFloat(st.paddingBottom) || 0];
}
export function resize() {
  const dpr = window.devicePixelRatio || 1;
  const bredd = Math.round(window.innerWidth * dpr), hojd = Math.round(window.innerHeight * dpr);
  // största heltalsskala där 216×400 får plats
  V.S = Math.max(1, Math.min(Math.floor(bredd / 216), Math.floor(hojd / 400)));
  V.W = Math.ceil(bredd / V.S); V.H = Math.ceil(hojd / V.S);
  cv.width = V.W; cv.height = V.H;
  cv.style.width = `${(V.W * V.S) / dpr}px`; cv.style.height = `${(V.H * V.S) / dpr}px`;
  ctx.imageSmoothingEnabled = false;
  let [upp, ned] = sakraMarginaler();
  // i appen på en hög telefon utan rapporterad notch: gissa notch och hemlinje
  if (window.Capacitor?.isNativePlatform?.() && upp === 0 && window.innerHeight > 2 * window.innerWidth) { upp = 50; ned = 30; }
  if (new URLSearchParams(location.search).has('notch')) { upp = 59; ned = 34; }   // prov och skärmbilder
  V.top = Math.ceil((upp * dpr) / V.S); V.bot = Math.ceil((ned * dpr) / V.S);
  V.cw = Math.min(V.W, 264); V.cx = (V.W - V.cw) >> 1;
}

// ---------- ritverktyg ----------
export function rect(c, x, y, w, h, col) { c.fillStyle = col; c.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h)); }
// förritade stämplar: en liten canvas per nyckel, ritad en gång
const stamplar = new Map();
function stampel(nyckel, w, h, mala) {
  let k = stamplar.get(nyckel);
  if (k === undefined) {
    k = document.createElement('canvas'); k.width = w; k.height = h;
    mala(k.getContext('2d'), w, h);
    stamplar.set(nyckel, k);
  }
  return k;
}
// fyller varje punkt (x, y) i en w×h-ruta där inne(x, y) är sant
const fyll = (g, w, h, col, inne) => { g.fillStyle = col; for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) if (inne(x + 0.5, y + 0.5)) g.fillRect(x, y, 1, 1); };

// platt markskugga (ellips) under det som står på marken; cx = mitten, y = markraden
export function shadow(c, cx, y, w, h = 0) {
  w = Math.max(4, Math.round(w));
  if (!h) h = Math.max(2, Math.round(w / 4));
  const k = stampel(`skugga${w}/${h}`, w, h, (g) => fyll(g, w, h, SHADE, (x, y2) => ((2 * x - w) / w) ** 2 + ((2 * y2 - h) / h) ** 2 <= 1));
  c.drawImage(k, Math.round(cx - w / 2), Math.round(y - h / 2));
}
// fylld pixelcirkel
export function disc(c, cx, cy, r, col) {
  const d = Math.ceil(2 * r) + 1;
  const k = stampel(`cirkel${r}${col}`, d, d, (g) => fyll(g, d, d, col, (x, y) => (x - d / 2) ** 2 + (y - d / 2) ** 2 <= r * r));
  c.drawImage(k, Math.round(cx - k.width / 2), Math.round(cy - k.height / 2));
}
// ljussken i rasterprickar (ingen mjuk gradient), adderas ovanpå
const RASTER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
export function glow(c, x, y, r, color = PAL.lamp, strength = 1) {
  r = Math.max(2, Math.round(r));
  const k = stampel(`sken${r}${color}`, 2 * r, 2 * r, (g, d) => fyll(g, d, d, color, (px, py) => {
    const a = Math.hypot(px - r, py - r) / r;
    return a < 1 && 20 * (1 - a) ** 2 > RASTER[(Math.floor(px) & 3) | ((Math.floor(py) & 3) << 2)] + 0.5;
  }));
  c.save(); c.globalCompositeOperation = 'lighter'; c.globalAlpha = 0.22 * strength;
  c.drawImage(k, Math.round(x - r), Math.round(y - r));
  c.restore();
}
// himmel i tre rastrerade band uppifrån och ned (fönstren i rutorna)
export function sky(c, x, y, w, h, cols) {
  const k = stampel(`himmel${w}x${h}${cols}`, w, h, (g) => {
    for (let py = 0; py < h; py++) {
      const u = py / Math.max(1, h - 1), band = u < 0.5 ? 0 : 1, v = 2 * (u - band / 2);
      for (let px = 0; px < w; px++) { g.fillStyle = 16 * v > RASTER[(px & 3) | ((py & 3) << 2)] + 0.5 ? cols[band + 1] : cols[band]; g.fillRect(px, py, 1, 1); }
    }
  });
  c.drawImage(k, Math.round(x), Math.round(y));
}

// ---------- ikonerna ----------
// En ikon är teckenrader + palett i js/sprites.js. 'k' är kontur och tar färg efter den vanligaste grannen (sel-out);
// ytorna får en ljus kant uppe/vänster och en skuggkant nere/höger.
const NARA = [[[0, 1], [-1, 0], [1, 0], [0, -1]], [[-1, -1], [1, -1], [-1, 1], [1, 1]], [[0, 2], [-2, 0], [2, 0], [0, -2]]];
function konturFarg(farg, x, y) {
  for (const ring of NARA) {
    const antal = new Map();
    for (const [dx, dy] of ring) { const f = farg(x + dx, y + dy); if (f) antal.set(f, (antal.get(f) || 0) + 1); }
    if (antal.size) return selout([...antal].sort((a, b) => b[1] - a[1] || ljushet(a[0]) - ljushet(b[0]))[0][0]);
  }
  return PAL.ink0;
}
function ritaIkon(g, def) {
  const rader = def.f[0], h = rader.length, w = Math.max(...rader.map((r) => r.length));
  const tecken = (x, y) => (x >= 0 && y >= 0 && x < w && y < h ? rader[y][x] || '.' : '.');
  const farg = (x, y) => { const t = tecken(x, y); return t === '.' || t === ' ' || t === 'k' ? null : def.p[t] || null; };
  const tom = (x, y) => { const t = tecken(x, y); return t === 'k' || !(farg(x, y) || t === 'k'); };
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    let f = farg(x, y);
    if (tecken(x, y) === 'k') f = konturFarg(farg, x, y);
    else if (f && !def.flat && [[0, 1], [0, -1], [1, 0], [-1, 0]].some(([dx, dy]) => farg(x + dx, y + dy) === f)) {
      const upp = tom(x, y - 1), vanster = tom(x - 1, y), ner = tom(x, y + 1), hoger = tom(x + 1, y);
      if ((upp || vanster) && !(upp && ner)) f = lighten(f, 0.2);
      else if ((ner || hoger) && !(upp || vanster)) f = darken(f, 0.16);
    }
    if (f) { g.fillStyle = f; g.fillRect(x, y, 1, 1); }
  }
}
// en ikon ur ikonarket (16×16), o.alpha = genomskinlighet; saknas den ritas första bokstaven på en platta
export function icon(c, name, x, y, o = {}) {
  const def = SPR['i_' + name];
  if (!def) { rect(c, x + 2, y + 2, 12, 12, PAL.ink3); text(c, name[0].toUpperCase(), x + 8, y + 4, { align: 'c', color: PAL.gold1 }); return; }
  const rader = def.f[0];
  const k = stampel('ikon' + name, Math.max(...rader.map((r) => r.length)), rader.length, (g) => ritaIkon(g, def));
  if (o.alpha == null) { c.drawImage(k, Math.round(x), Math.round(y)); return; }
  const a = c.globalAlpha; c.globalAlpha = a * o.alpha; c.drawImage(k, Math.round(x), Math.round(y)); c.globalAlpha = a;
}

// ---------- rutor ----------
// stone/dark = brädram (med guldhörn), brass = honungsplåt med nitar, cream = pergament, muted = blekt pergament (låst/tagen)
const RUTOR = {
  stone: { yta: PAL.tra2, fog: PAL.tra3, kant: PAL.ink0, ljus: PAL.tra1, skugg: PAL.tra3, brador: true },
  dark: { yta: PAL.tra3, fog: PAL.tra4, kant: PAL.ink0, ljus: PAL.tra2, skugg: PAL.tra4, brador: true },
  brass: { yta: PAL.gold2, kant: selout(PAL.gold3), ljus: PAL.gold1, skugg: PAL.gold3, nitar: true },
  cream: { yta: PAL.cream, kant: PAL.tra4, ljus: PAL.cream0, skugg: PAL.cream3, hornlinje: true },
  muted: { yta: '#e6dac0', kant: PAL.st3, ljus: '#f0e4cc', skugg: '#d8c8ac' },
};
export function panel(c, x, y, w, h, kind = 'stone', deco = true) {
  [x, y, w, h] = [x, y, w, h].map(Math.round);
  const R = RUTOR[kind] || RUTOR.stone, r = (a, b, cc, d, col) => rect(c, x + a, y + b, cc, d, col);
  r(2, h, w - 2, 2, SHADE);                                   // skuggan under
  r(1, 0, w - 2, h, R.kant); r(0, 1, w, h - 2, R.kant);      // kanten med avskurna hörn
  r(1, 1, w - 2, h - 2, R.yta);
  if (R.brador) {
    // en bräda var nionde rad: mörk fog, ljus överkant, och skarvar förskjutna varannan rad
    for (let rad = 0; 9 * (rad + 1) < h - 3; rad++) {
      const fy = 9 * (rad + 1);
      r(1, fy, w - 2, 1, R.fog); r(2, fy + 1, w - 4, 1, R.ljus);
      for (let sx = rad % 2 ? 22 : 48; sx < w - 6; sx += 56) { r(sx, fy - 8, 1, 8, R.fog); r(sx + 1, fy - 8, 1, 8, R.ljus); }
    }
  }
  r(2, 1, w - 4, 1, R.ljus); r(1, 2, 1, h - 4, R.ljus);       // ljus uppe och till vänster
  r(2, h - 2, w - 4, 1, R.skugg); r(w - 2, 2, 1, h - 4, R.skugg);
  if (!deco) return;
  if (R.brador) for (const [hx, hy, sx, sy] of [[0, 0, 1, 1], [w, 0, -1, 1], [0, h, 1, -1], [w, h, -1, -1]]) guldhorn(c, x + hx, y + hy, sx, sy);
  else if (R.nitar) for (const [nx, ny] of [[3, 3], [w - 5, 3], [3, h - 5], [w - 5, h - 5]]) { r(nx, ny, 2, 2, PAL.gold3); r(nx, ny, 1, 1, PAL.gold0); }
  else if (R.hornlinje && w > 30 && h > 20) { r(2, 2, 2, 1, PAL.cream4); r(2, 2, 1, 2, PAL.cream4); r(w - 4, h - 3, 2, 1, PAL.cream4); r(w - 3, h - 4, 1, 2, PAL.cream4); }
}
// guldhörn i en bräd­ram; (sx, sy) pekar in mot rutan
function guldhorn(c, x, y, sx, sy) {
  const p = (dx, dy, col) => rect(c, sx > 0 ? x + dx : x - dx - 1, sy > 0 ? y + dy : y - dy - 1, 1, 1, col);
  for (let i = 0; i < 6; i++) { p(i, 0, PAL.gold4); p(0, i, PAL.gold4); }
  for (let i = 1; i < 5; i++) { p(i, 1, i > 1 ? PAL.gold1 : PAL.gold0); p(1, i, PAL.gold1); }
  p(2, 2, PAL.gold2); p(3, 2, PAL.gold2); p(2, 3, PAL.gold2);
}
export { textW };
