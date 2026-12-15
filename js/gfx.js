// Ritytan och grafiken för Jarling: Pocket Critter. Canvas i heltalsskala, logisk bredd 216–264 px, stående.
// All grafik är ritad i koden (js/sprites.js för ikonerna, js/art.js för Jarlingen, burken och rummet) – inga bildfiler behövs, så spelet startar direkt och utan nät.
// Formspråket följer Drömgården-stilen (D:\GamesProjects\grafikstilar\dromgarden\README.md): varm, grov pixelgrafik,
// ljus uppifrån vänster, sel-out-kontur i brunlila (aldrig svart), platta ytor med ljus kant och skuggkant,
// trä och pergament i gränssnittet, mjuka platta markskuggor.
import { text, textW } from './font.js';
import { SPR } from './sprites.js';

// Drömgårdens ramper (ljus → mörk). Namnen är kvar från förut, så resten av koden följer med.
export const PAL = {
  ink0: '#2a1c1e', ink1: '#3e2a26', ink2: '#56382e', ink3: '#74503c', ink4: '#9c7a5c',
  st0: '#d8d0c0', st1: '#c4bcac', st2: '#b0a898', st3: '#8a8278', st4: '#645e58', st5: '#443e3c',
  cream: '#fff4dc', cream0: '#fff8ec', cream2: '#f2e0b8', cream3: '#e0c890', cream4: '#c8a468',
  gold0: '#fff0a0', gold1: '#f6d050', gold2: '#d8a030', gold3: '#a87020', gold4: '#74482c',
  red0: '#ff9a84', red1: '#e8604c', red2: '#c23e3a', red3: '#8c2636',
  grn0: '#a8d65a', grn1: '#86c04a', grn2: '#67a63e', grn3: '#4c8a36', grn4: '#386c2e',
  tra0: '#e8b878', tra1: '#c98e52', tra2: '#a46a3a', tra3: '#7c4a2a', tra4: '#56321e',
  sky0: '#a8e4f0', sky1: '#6cc4e4', blu0: '#b8d8ff', blu1: '#5a90dc', blu2: '#3d6cb8',
  lamp: '#fff0a0', white: '#fff8ec', violet: '#a874d0',
};
// skuggan som allt på marken får, och slöjan bakom rutor (varma, aldrig grå eller svarta)
export const SHADE = 'rgba(30,26,20,0.26)';
export const VEIL = 'rgba(42,28,30,0.62)';

// sel-out: konturen är grannfärgen × 0,42, blandad 40 % mot #2a1c1e
const rgb = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
const hex = (a) => '#' + a.map((v) => Math.max(0, Math.min(255, Math.round(v))).toString(16).padStart(2, '0')).join('');
const K0 = rgb(PAL.ink0);
export const selout = (col) => hex(rgb(col).map((v, i) => v * 0.42 * 0.6 + K0[i] * 0.4));
export const lighten = (col, u = 0.22) => hex(rgb(col).map((v) => v + (255 - v) * u * 0.96));
export const darken = (col, u = 0.18) => hex(rgb(col).map((v, i) => v + (K0[i] - v) * u));
const lum = (col) => { const [r, g, b] = rgb(col); return r * 0.3 + g * 0.59 + b * 0.11; };

export const cv = document.getElementById('game');
export const ctx = cv.getContext('2d');
// V: logisk storlek, skala, säkra marginaler (notch/hemindikator) och innehållskolumnen (högst 264 bred)
export const V = { W: 216, H: 400, S: 5, top: 0, bot: 0, cx: 0, cw: 216 };

let probe = null;
function insets() {
  if (!probe) {
    probe = document.createElement('div');
    probe.style.cssText = 'position:fixed;left:0;top:0;width:0;height:0;visibility:hidden;padding-top:env(safe-area-inset-top);padding-bottom:env(safe-area-inset-bottom)';
    document.body.appendChild(probe);
  }
  const cs = getComputedStyle(probe);
  return { top: parseFloat(cs.paddingTop) || 0, bot: parseFloat(cs.paddingBottom) || 0 };
}
export function resize() {
  const dpr = window.devicePixelRatio || 1, iw = window.innerWidth, ih = window.innerHeight;
  const dw = Math.round(iw * dpr), dh = Math.round(ih * dpr);
  const S = Math.max(1, Math.min(Math.floor(dw / 216), Math.floor(dh / 400)));
  V.S = S; V.W = Math.ceil(dw / S); V.H = Math.ceil(dh / S);
  cv.width = V.W; cv.height = V.H;
  cv.style.width = (V.W * S / dpr) + 'px'; cv.style.height = (V.H * S / dpr) + 'px';
  ctx.imageSmoothingEnabled = false;
  const ins = insets();
  let top = ins.top, bot = ins.bot;
  const native = !!window.Capacitor?.isNativePlatform?.();
  if (native && top === 0 && ih / iw > 2) { top = 50; bot = 30; }
  const q = new URLSearchParams(location.search);
  if (q.has('notch')) { top = 59; bot = 34; }
  V.top = Math.ceil(top * dpr / S); V.bot = Math.ceil(bot * dpr / S);
  V.cw = Math.min(V.W, 264); V.cx = Math.floor((V.W - V.cw) / 2);
}

// ---------- små hjälpare ----------
export function rect(c, x, y, w, h, col) { c.fillStyle = col; c.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h)); }
const hashStr = (s) => { let h = 2166136261; for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } return h >>> 0; };
export const hash = hashStr;
export const rnd = (n) => { let x = Math.imul(n ^ 0x9e3779b9, 0x85ebca6b); x ^= x >>> 13; x = Math.imul(x, 0xc2b2ae35); x ^= x >>> 16; return (x >>> 0) / 4294967296; };
export const mix = (a, b, u) => { const p = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16)); const A = p(a), B = p(b); return '#' + A.map((v, i) => Math.round(v + (B[i] - v) * u).toString(16).padStart(2, '0')).join(''); };

// ---------- sprites: teckenrader + palett, förrenderade ----------
const sprCache = new Map();
function build(name, fi, swap, flip) {
  const s = SPR[name]; if (!s) return null;
  const fr = s.f[Math.max(0, Math.min(fi | 0, s.f.length - 1))];
  if (!fr) return null;
  const h = fr.length, w = Math.max(...fr.map((r) => r.length));
  const k = document.createElement('canvas'); k.width = w; k.height = h;
  const g = k.getContext('2d');
  // 1) fyllnadsfärgerna; 'k' är kontur och får färg efter grannen (sel-out)
  const col = [], isK = [];
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const ch = fr[y][x] || '.', i = y * w + x;
    isK[i] = ch === 'k';
    col[i] = ch === '.' || ch === ' ' || ch === 'k' ? null : (swap && swap[ch]) || s.p[ch] || null;
  }
  const at = (x, y) => (x < 0 || y < 0 || x >= w || y >= h ? null : col[y * w + x]);
  const solid = (x, y) => x >= 0 && y >= 0 && x < w && y < h && (col[y * w + x] || isK[y * w + x]);
  const out = col.slice();
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const i = y * w + x;
    if (isK[i]) {
      // vanligaste grannfärgen (4-grannar, sedan 8, sedan radie 2); lika många → den mörkaste
      let pick = null;
      for (const R of [[[0, 1], [-1, 0], [1, 0], [0, -1]], [[-1, -1], [1, -1], [-1, 1], [1, 1]], [[0, 2], [-2, 0], [2, 0], [0, -2]]]) {
        const n = new Map();
        for (const [dx, dy] of R) { const c2 = at(x + dx, y + dy); if (c2) n.set(c2, (n.get(c2) || 0) + 1); }
        if (n.size) { pick = [...n.entries()].sort((a, b) => b[1] - a[1] || lum(a[0]) - lum(b[0]))[0][0]; break; }
      }
      out[i] = pick ? selout(pick) : PAL.ink0;
    } else if (col[i] && !s.flat) {
      // 2) ljus uppifrån vänster: ljus kant upptill/till vänster, skuggkant nedtill/till höger (bara på ytor, inte på enstaka prickar)
      const c0 = col[i];
      const same = (dx, dy) => at(x + dx, y + dy) === c0;
      if (!(same(0, 1) || same(0, -1) || same(1, 0) || same(-1, 0))) continue;
      const edgeT = !solid(x, y - 1) || isK[(y - 1) * w + x], edgeL = !solid(x - 1, y) || isK[y * w + x - 1];
      const edgeB = !solid(x, y + 1) || isK[(y + 1) * w + x], edgeR = !solid(x + 1, y) || isK[y * w + x + 1];
      if ((edgeT || edgeL) && !(edgeB && edgeT)) out[i] = lighten(c0, 0.2);
      else if ((edgeB || edgeR) && !(edgeT || edgeL)) out[i] = darken(c0, 0.16);
    }
  }
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const c2 = out[y * w + x]; if (!c2) continue;
    g.fillStyle = c2; g.fillRect(flip ? w - 1 - x : x, y, 1, 1);
  }
  return k;
}
// en pixelrak linje (Bresenham), utan utjämning – till drakens linor
export function line(c, x0, y0, x1, y1, col) {
  x0 = Math.round(x0); y0 = Math.round(y0); x1 = Math.round(x1); y1 = Math.round(y1);
  const dx = Math.abs(x1 - x0), dy = -Math.abs(y1 - y0), sx = x0 < x1 ? 1 : -1, sy = y0 < y1 ? 1 : -1;
  let e = dx + dy; c.fillStyle = col;
  for (let i = 0; i < 400; i++) { c.fillRect(x0, y0, 1, 1); if (x0 === x1 && y0 === y1) break; const e2 = 2 * e; if (e2 >= dy) { e += dy; x0 += sx; } if (e2 <= dx) { e += dx; y0 += sy; } }
}
// mjuk platt markskugga (ellips) under det som står på marken: cx = mitten, y = markens rad
const shadows = new Map();
export function shadow(c, cx, y, w, h = 0) {
  w = Math.max(4, Math.round(w)); h = h || Math.max(2, Math.round(w / 4));
  const key = w + 'x' + h;
  let k = shadows.get(key);
  if (!k) {
    k = document.createElement('canvas'); k.width = w; k.height = h;
    const g = k.getContext('2d'); g.fillStyle = SHADE;
    for (let py = 0; py < h; py++) for (let px = 0; px < w; px++) if (((px + 0.5 - w / 2) / (w / 2)) ** 2 + ((py + 0.5 - h / 2) / (h / 2)) ** 2 <= 1) g.fillRect(px, py, 1, 1);
    shadows.set(key, k);
  }
  c.drawImage(k, Math.round(cx - w / 2), Math.round(y - h / 2));
}
export function sprite(name, fi = 0, swap = null, flip = false) {
  const key = name + '|' + fi + '|' + (swap ? JSON.stringify(swap) : '') + '|' + (flip ? 1 : 0);
  let k = sprCache.get(key);
  if (k === undefined) { k = build(name, fi, swap, flip); sprCache.set(key, k); }
  return k;
}
export const frames = (name) => SPR[name]?.f.length || 0;
export function spr(c, name, x, y, o = {}) {
  const k = sprite(name, o.f | 0, o.swap || null, !!o.flip);
  if (!k) return;
  if (o.alpha != null) { c.save(); c.globalAlpha = o.alpha; }
  c.drawImage(k, Math.round(o.center ? x - k.width / 2 : x), Math.round(o.center ? y - k.height / 2 : y));
  if (o.alpha != null) c.restore();
}
export const sprSize = (name) => { const k = sprite(name); return k ? { w: k.width, h: k.height } : { w: 0, h: 0 }; };

// ---------- pixelcirklar (förrenderade masker) ----------
const discs = new Map();
export function disc(c, cx, cy, r, col) {
  const key = r + col;
  let k = discs.get(key);
  if (!k) {
    const d = Math.ceil(r * 2) + 1; k = document.createElement('canvas'); k.width = k.height = d;
    const g = k.getContext('2d'); g.fillStyle = col;
    const m = d / 2;
    for (let y = 0; y < d; y++) for (let x = 0; x < d; x++) if ((x + 0.5 - m) ** 2 + (y + 0.5 - m) ** 2 <= r * r) g.fillRect(x, y, 1, 1);
    discs.set(key, k);
  }
  c.drawImage(k, Math.round(cx - k.width / 2), Math.round(cy - k.height / 2));
}

// rastrerat ljussken (ingen mjuk gradient): cachas per radie och färg
const glows = new Map();
const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
export function glow(c, x, y, r, color = PAL.lamp, strength = 1) {
  r = Math.max(2, Math.round(r));
  const key = r + color;
  let g = glows.get(key);
  if (!g) {
    g = document.createElement('canvas'); g.width = g.height = r * 2;
    const k = g.getContext('2d'); k.fillStyle = color;
    for (let py = 0; py < r * 2; py++) for (let px = 0; px < r * 2; px++) {
      const d = Math.hypot(px - r + 0.5, py - r + 0.5) / r;
      if (d >= 1) continue;
      const v = (1 - d) * (1 - d) * 1.25;
      if (v * 16 > BAYER[(px & 3) + (py & 3) * 4] + 0.5) k.fillRect(px, py, 1, 1);
    }
    glows.set(key, g);
  }
  c.save(); c.globalAlpha = 0.22 * strength; c.globalCompositeOperation = 'lighter';
  c.drawImage(g, Math.round(x - r), Math.round(y - r)); c.restore();
}

// himmel i rastrerade band (tre färger uppifrån och ned), cachas per storlek
const skies = new Map();
export function sky(c, x, y, w, h, cols) {
  const key = w + 'x' + h + cols.join();
  let k = skies.get(key);
  if (!k) {
    k = document.createElement('canvas'); k.width = w; k.height = h;
    const g = k.getContext('2d');
    for (let py = 0; py < h; py++) {
      const u = py / Math.max(1, h - 1), seg = u < 0.5 ? 0 : 1, v = (u - seg * 0.5) * 2;
      for (let px = 0; px < w; px++) { const pick = v * 16 > BAYER[(px & 3) + (py & 3) * 4] + 0.5 ? cols[seg + 1] : cols[seg]; g.fillStyle = pick; g.fillRect(px, py, 1, 1); }
    }
    skies.set(key, k);
  }
  c.drawImage(k, Math.round(x), Math.round(y));
}

// vindstreck som drar förbi (spelets motsvarighet till snöfall)
const streaks = Array.from({ length: 26 }, (_, i) => ({ x: rnd(i * 7 + 1) * 400, y: rnd(i * 13 + 2) * 700, s: 0.5 + rnd(i * 3 + 5) * 1.2, l: 4 + Math.floor(rnd(i * 17) * 9) }));
export function wind(c, x, y, w, h, t, alpha = 0.5, col = PAL.cream0, up = 0) {
  c.save(); c.beginPath(); c.rect(x, y, w, h); c.clip(); c.globalAlpha = alpha;
  for (const f of streaks) {
    const fx = x + ((((f.x + t * 46 * f.s) % (w + 20)) + w + 20) % (w + 20)) - 10;
    const fy = y + ((((f.y + up) % h) + h) % h);
    rect(c, fx, fy, f.l, 1, col);
  }
  c.restore();
}

// ---------- skyltar och rutor ----------
// kind: 'stone' (träram av brädor, som bokens pärm), 'brass' (mässingsplåt med nitar), 'cream' (pergament), 'dark' (mörkt trä), 'muted' (blekt pergament)
const PANEL = {
  stone: { a: PAL.tra2, b: PAL.tra3, edge: PAL.ink0, hi: PAL.tra1, lo: PAL.tra3, wood: true },
  brass: { a: PAL.gold2, b: PAL.gold3, edge: selout(PAL.gold3), hi: PAL.gold1, lo: PAL.gold3 },
  cream: { a: PAL.cream, b: PAL.cream2, edge: PAL.tra4, hi: PAL.cream0, lo: PAL.cream3 },
  dark: { a: PAL.tra3, b: PAL.tra4, edge: PAL.ink0, hi: PAL.tra2, lo: PAL.tra4, wood: true },
  muted: { a: '#e6dac0', b: '#d8c8ac', edge: PAL.st3, hi: '#f0e4cc', lo: '#d8c8ac' },   // låst eller redan tagen: blekt pergament
};
export function panel(c, x, y, w, h, kind = 'stone', deco = true) {
  x = Math.round(x); y = Math.round(y); w = Math.round(w); h = Math.round(h);
  const K = PANEL[kind] || PANEL.stone;
  rect(c, x + 2, y + h, w - 2, 2, SHADE);
  rect(c, x + 1, y, w - 2, h, K.edge); rect(c, x, y + 1, w, h - 2, K.edge);
  rect(c, x + 1, y + 1, w - 2, h - 2, K.a);
  if (K.wood) {   // brädor med fogar och en ljus överkant per bräda
    for (let py = y + 9, row = 0; py < y + h - 3; py += 9, row++) {
      rect(c, x + 1, py, w - 2, 1, K.b); rect(c, x + 2, py + 1, w - 4, 1, K.hi);
      for (let px = x + (row % 2 ? 22 : 48); px < x + w - 6; px += 56) { rect(c, px, py - 8, 1, 8, K.b); rect(c, px + 1, py - 8, 1, 8, K.hi); }
    }
  }
  rect(c, x + 2, y + 1, w - 4, 1, K.hi); rect(c, x + 1, y + 2, 1, h - 4, K.hi);
  rect(c, x + 2, y + h - 2, w - 4, 1, K.lo); rect(c, x + w - 2, y + 2, 1, h - 4, K.lo);
  if (deco && K.wood) { corner(c, x, y, 1, 1); corner(c, x + w, y, -1, 1); corner(c, x, y + h, 1, -1); corner(c, x + w, y + h, -1, -1); }
  else if (deco && kind === 'brass') { rivet(c, x + 3, y + 3); rivet(c, x + w - 5, y + 3); rivet(c, x + 3, y + h - 5); rivet(c, x + w - 5, y + h - 5); }
  else if (deco && kind === 'cream' && w > 30 && h > 20) { rect(c, x + 2, y + 2, 2, 1, PAL.cream4); rect(c, x + 2, y + 2, 1, 2, PAL.cream4); rect(c, x + w - 4, y + h - 3, 2, 1, PAL.cream4); rect(c, x + w - 3, y + h - 4, 1, 2, PAL.cream4); }
}
// guldhörn som på bokens pärm (sx/sy = riktning in mot rutan)
function corner(c, x, y, sx, sy) {
  const px = (dx, dy, col) => rect(c, sx > 0 ? x + dx : x - 1 - dx, sy > 0 ? y + dy : y - 1 - dy, 1, 1, col);
  for (let i = 0; i < 6; i++) { px(i, 0, PAL.gold4); px(0, i, PAL.gold4); }
  for (let i = 1; i < 5; i++) { px(i, 1, i === 1 ? PAL.gold0 : PAL.gold1); px(1, i, PAL.gold1); }
  for (let i = 2; i < 4; i++) { px(i, 2, PAL.gold2); px(2, i, PAL.gold2); }
}
export function rivet(c, x, y) { rect(c, x, y, 2, 2, PAL.gold3); rect(c, x, y, 1, 1, PAL.gold0); }
// en liten träskylt som hänger i två snören, med en mosstuva på ovankanten (rubriker)
export function pennant(c, cx, y, label) {
  const tw = textW(label) + 18, x = Math.round(cx - tw / 2), edge = selout(PAL.tra3);
  rect(c, x + 4, y - 6, 1, 7, PAL.tra4); rect(c, x + tw - 5, y - 6, 1, 7, PAL.tra4);
  rect(c, x + 2, y + 14, tw - 2, 2, SHADE);
  rect(c, x + 1, y, tw - 2, 14, edge); rect(c, x, y + 1, tw, 12, edge);
  rect(c, x + 1, y + 1, tw - 2, 12, PAL.tra1);
  rect(c, x + 2, y + 1, tw - 4, 1, PAL.tra0); rect(c, x + 1, y + 2, 1, 10, PAL.tra0); rect(c, x + 2, y + 12, tw - 4, 1, PAL.tra3);
  rect(c, x + 2, y + 7, tw - 4, 1, PAL.tra2);
  for (let i = x + 3; i < x + tw - 6; i += 7) { rect(c, i, y - 1, 3, 2, PAL.grn1); rect(c, i + 1, y - 2, 1, 1, PAL.grn0); }
  rect(c, x + tw - 8, y - 2, 2, 2, '#ff9ec4');
  text(c, label, cx, y + 3, { align: 'c', color: PAL.cream0, outline: edge });
}

// en ikon ur sprite-arket (16×16)
export function icon(c, name, x, y, o = {}) {
  if (SPR['i_' + name]) { spr(c, 'i_' + name, x, y, o); return; }
  rect(c, x + 2, y + 2, 12, 12, PAL.ink3); text(c, name[0].toUpperCase(), x + 8, y + 4, { align: 'c', color: PAL.gold1 });
}
export { textW };
