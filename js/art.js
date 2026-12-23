// Jarlings grafik, ritad i kod i Drömgården-stilen (D:\GamesProjects\grafikstilar\dromgarden\README.md):
// platta ytor med ljus uppifrån vänster, ramper med 3–5 toner, sel-out-kontur i en mörkare ton av grannfärgen
// (aldrig svart), varma skuggor och gräddvitt i stället för vitt. Allt ritas i bildpunkter och förstoras bara med heltal.
//
//   creature(c, form, x, y, o)   Jarlingen: fötterna vid (x, y). o: { pose: 'idle'|'blink'|'glad'|'ata'|'sover'|'ledsen', t, scale }
//   jarArt(c, x, y, w, h, o)     glasburken med mossa, möbler, smuts och eldflugor (o.inner(c) ritar figuren innanför glaset)
//   room(c, o)                   rummet bakom: brädvägg, fönster med himmel efter klockan, hyllan
//   furn(c, id, x, y)            en möbel, fötterna vid (x, y)
//   egg(c, x, y, o)              det lysande ägget
import { PAL, rect, selout, lighten, darken, shadow, glow, disc, mix, rnd } from './gfx.js';
import { formOf, RAMP, THEMES } from './data.js';

const K0 = '#2a1c1e';
// ---------- pixelbuffert med sel-out (som ARK.Pix i Drömgården) ----------
class Pix {
  constructor(w, h) { this.w = w; this.h = h; this.a = new Array(w * h).fill(null); }
  px(x, y, c) { x |= 0; y |= 0; if (x >= 0 && y >= 0 && x < this.w && y < this.h && c) this.a[y * this.w + x] = c; }
  get(x, y) { return x < 0 || y < 0 || x >= this.w || y >= this.h ? null : this.a[y * this.w + x]; }
  rect(x, y, w, h, c) { for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) this.px(x + i, y + j, c); }
  ell(cx, cy, rx, ry, c) { for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) if (((x + 0.5 - cx) / rx) ** 2 + ((y + 0.5 - cy) / ry) ** 2 <= 1) this.px(x, y, c); }
  // sel-out: varje tom bildpunkt som gränsar till en fylld får en mörkare ton av grannen
  kontur(skip = null) {
    const out = this.a.slice();
    for (let y = 0; y < this.h; y++) for (let x = 0; x < this.w; x++) {
      if (this.a[y * this.w + x]) continue;
      let n = null;
      for (const [dx, dy] of [[0, 1], [0, -1], [1, 0], [-1, 0]]) { const g = this.get(x + dx, y + dy); if (g && g !== skip) { n = g; break; } }
      if (n) out[y * this.w + x] = selout(n);
    }
    this.a = out;
    return this;
  }
  canvas() {
    const k = document.createElement('canvas'); k.width = this.w; k.height = this.h;
    const g = k.getContext('2d');
    for (let y = 0; y < this.h; y++) for (let x = 0; x < this.w; x++) { const c = this.a[y * this.w + x]; if (c) { g.fillStyle = c; g.fillRect(x, y, 1, 1); } }
    return k;
  }
}

// ---------- Jarlingen ----------
const cache = new Map();
const HEART = ['.##.##.', '#######', '#######', '.#####.', '..###..', '...#...'];
const HEART_S = ['##.##', '#####', '.###.', '..#..'];
function bodyMask(f, S) {
  const w = f.form === 'bred' ? S * 1.18 : f.form === 'hog' ? S * 0.86 : S, h = f.form === 'bred' ? S * 0.86 : f.form === 'hog' ? S * 1.14 : S * 0.94;
  return { w: Math.round(w), h: Math.round(h), rx: w / 2, ry: h / 2 };
}
// big (u7): i burken ritas kroppen med fler bildpunkter (samma pixelstorlek, ingen uppförstoring): Pip ≈ 43, vuxen ≈ 54–58
export const bodySize = (f, big) => (big ? Math.round(f.size * 1.8 + 18) : Math.round(f.size * 2.1));
function drawCreature(id, pose, frame, big) {
  const f = formOf(id), R = RAMP[f.ramp] || RAMP.creme, S = bodySize(f, big);
  const B = bodyMask(f, S), W = B.w + 26, H = B.h + 24;
  const P = new Pix(W, H), cx = W / 2, squash = pose === 'idle' && frame === 1 ? 1 : 0;
  const by = H - 3 - B.ry + squash * 0.5, rx = B.rx + squash * 0.5, ry = B.ry - squash * 0.5;   // kroppens mitt
  const top = by - ry;
  // ---- bakom kroppen: vingar och svans ----
  if (f.vinge) wings(P, f, cx, by, rx, ry, frame);
  if (f.svans) tail(P, f, R, cx + rx - 1, by + ry * 0.35, frame);
  // ---- öron och horn (bakom huvudets kant) ----
  if (f.ora) ears(P, f, R, cx, top, rx, frame, S / Math.round(f.size * 2.1));
  // ---- kroppen ----
  const inside = (x, y) => {
    let dx = (x + 0.5 - cx) / rx, dy = (y + 0.5 - by) / ry;
    if (f.form === 'droppe' && dy < 0) dx *= 1 + (-dy) * 0.55;   // spetsigare upptill
    return dx * dx + dy * dy <= 1;
  };
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    if (!inside(x, y)) continue;
    const dx = (x + 0.5 - cx) / rx, dy = (y + 0.5 - by) / ry;
    let col = R[1];
    const l = dx * 0.7 + dy;                        // ljus uppifrån vänster
    if (l < -0.78) col = R[0]; else if (l > 0.62) col = R[2];
    if (!inside(x + 1, y + 1) && inside(x, y)) col = R[2];          // skuggkant nere till höger
    if (!inside(x - 1, y - 1) && l < 0.2) col = R[0];               // ljus kant uppe till vänster
    P.px(x, y, col);
  }
  // mönster
  if (f.monster === 'mage' || f.form === 'bred') P.ell(cx, by + ry * 0.42, rx * 0.55, ry * 0.42, mix(R[0], '#fff8ec', 0.4));
  if (f.monster === 'prickar') for (const [u, v] of [[-0.55, -0.1], [0.6, 0.05], [-0.3, 0.55], [0.4, 0.55], [0.05, -0.7]]) P.rect(Math.round(cx + u * rx), Math.round(by + v * ry), 2, 2, R[0]);
  if (f.monster === 'rander') for (let i = -1; i <= 1; i++) P.rect(Math.round(cx + i * rx * 0.45), Math.round(top + 2), 1, Math.round(ry * 0.5), R[2]);
  // fötter
  const fy = Math.round(by + ry - 1);
  for (const s of [-1, 1]) { const fx = Math.round(cx + s * rx * 0.45 - 2); P.rect(fx, fy, 4, 2, R[2]); P.rect(fx, fy, 4, 1, R[1]); }
  // huvudet: det mesta saker på toppen
  if (f.topp) topp(P, f, R, cx, top, frame);
  if (f.horn) horns(P, f, cx, top, rx);
  P.kontur();
  // ---- ansiktet och hjärtat (efter konturen, inne i kroppen) ----
  const ey = Math.round(by - ry * 0.18), ex = Math.max(3, Math.round(rx * 0.42));
  face(P, pose, frame, Math.round(cx), ey, ex, R, S >= 44);
  const hy = Math.round(by + ry * 0.28), hcx = Math.round(cx);
  const HS = S >= 26 ? HEART : HEART_S, hw = HS[0].length;
  HS.forEach((row, j) => { for (let i = 0; i < row.length; i++) if (row[i] === '#') P.px(hcx - (hw >> 1) + i, hy + j, j === 0 && i < 3 ? lighten(f.hjarta, 0.5) : f.hjarta); });
  if (f.monster === 'stjarnor') for (const [u, v] of [[-0.62, 0.15], [0.62, -0.25], [0.5, 0.6]]) { const sx = Math.round(cx + u * rx), sy = Math.round(by + v * ry); P.px(sx, sy, '#fff8ec'); P.px(sx - 1, sy, R[0]); P.px(sx + 1, sy, R[0]); P.px(sx, sy - 1, R[0]); P.px(sx, sy + 1, R[0]); }
  return { k: P.canvas(), ox: Math.round(cx), oy: H - 1, w: W, h: H, heart: { x: hcx, y: hy + 2 }, top: Math.round(top), rx };
}
function face(P, pose, frame, cx, ey, ex, R, stor) {
  const eye = '#2a1c1e', glint = '#fff8ec', cheek = '#ff9ec4';
  const shut = pose === 'sover' || pose === 'gaspar' || (pose === 'blink') || (pose === 'idle' && frame === 3);
  for (const s of [-1, 1]) {
    const x = cx + s * ex - (s < 0 ? 2 : 0);
    if (shut) { P.rect(x, ey + 2, 3, 1, eye); if (pose === 'sover') P.px(x + 1, ey + 3, eye); }
    else if (pose === 'glad') { P.px(x, ey + 2, eye); P.px(x + 1, ey + 1, eye); P.px(x + 2, ey + 2, eye); }
    else if (pose === 'ledsen') { P.rect(x, ey + 1, 3, 3, eye); P.px(x + (s < 0 ? 0 : 2), ey + 1, R[1]); P.px(x + 1, ey + 2, glint); }
    else if (stor) { P.rect(x, ey - 1, 3, 5, eye); P.rect(x + (s < 0 ? -1 : 3), ey, 1, 3, eye); P.rect(x + (s < 0 ? -1 : 0), ey - 1, 2, 2, glint); P.px(x + 2, ey + 3, mix(eye, R[1], 0.4)); }
    else { P.rect(x, ey, 3, 4, eye); P.px(x, ey, glint); P.px(x + 2, ey + 3, mix(eye, R[1], 0.4)); }
    P.rect(cx + s * (ex + 2) - (s < 0 ? 1 : 0), ey + 4, 2, 1, cheek);
  }
  // munnen
  const my = ey + 5;
  if (pose === 'gaspar') { P.rect(cx - 1, my - 1, 3, 3, '#8c2636'); P.px(cx, my + 1, '#e8604c'); P.px(cx - 2, my, eye); P.px(cx + 2, my, eye); }
  else if (pose === 'ata' && frame % 2 === 0) { P.rect(cx - 1, my, 3, 2, '#8c2636'); P.px(cx, my + 1, '#e8604c'); }
  else if (pose === 'glad' || pose === 'ata') { P.px(cx - 1, my, eye); P.px(cx, my + 1, eye); P.px(cx + 1, my, eye); }
  else if (pose === 'ledsen') { P.px(cx - 1, my + 1, eye); P.px(cx, my, eye); P.px(cx + 1, my + 1, eye); }
  else if (pose === 'sover') P.px(cx, my, mix(eye, R[1], 0.5));
  else { P.px(cx - 1, my, eye); P.px(cx, my, eye); }
}
function ears(P, f, R, cx, top, rx, frame, kk = 1) {
  const inner = '#ffb8d0';
  for (const s of [-1, 1]) {
    const bx = Math.round(cx + s * rx * 0.55);
    if (f.ora === 'runda') { P.ell(bx, top + 2, 3.4, 3.4, R[1]); P.ell(bx, top + 2, 1.6, 1.6, R[0]); }
    else if (f.ora === 'spetsiga') { for (let j = 0; j < 7; j++) { const w = Math.max(1, 4 - Math.floor(j / 2)); P.rect(bx - (w >> 1) + s * Math.floor(j / 3), top + 3 - j, w, 1, j < 2 ? R[2] : R[1]); } P.px(bx + s, top, inner); }
    else if (f.ora === 'langa') { const n = Math.round(12 * kk), tip = frame === 2 ? s : 0; for (let j = 0; j < n; j++) { const xx = bx - 2 + s * Math.floor(j / Math.round(5 * kk)) + (j > n - 4 ? tip : 0); P.rect(xx, top + 3 - j, 4, 1, R[1]); if (j > 1 && j < n - 2) P.rect(xx + 1, top + 3 - j, 2, 1, inner); } P.rect(bx - 2 + s * Math.floor((n - 1) / Math.round(5 * kk)), top + 3 - n, 4, 1, R[0]); }
    else if (f.ora === 'flikar') { for (let j = 0; j < 7; j++) P.rect(Math.round(cx + s * (rx - 1) - (s < 0 ? 2 : 0) + s * Math.floor(j / 3)), top + 3 + j, 3, 1, j < 2 ? R[1] : R[2]); }
  }
}
function horns(P, f, cx, top, rx) {
  const bone = ['#fff8ec', '#f0e4cc', '#d8c8ac'], wood = ['#c98e52', '#a46a3a', '#7c4a2a'];
  if (f.horn === 'sma') for (const s of [-1, 1]) { const x = Math.round(cx + s * rx * 0.35); P.rect(x - 1, top - 1, 2, 3, bone[1]); P.px(x - 1, top - 2, bone[0]); }
  if (f.horn === 'gevir') for (const s of [-1, 1]) { const x = Math.round(cx + s * rx * 0.4); for (let j = 0; j < 7; j++) P.px(x + s * Math.floor(j / 3), top + 1 - j, wood[j < 3 ? 1 : 0]); P.px(x + s * 3, top - 4, wood[0]); P.px(x + s * 4, top - 5, wood[0]); P.px(x - s, top - 5, wood[0]); }
  if (f.horn === 'stjarna') { const y = top - 5, x = Math.round(cx); const g = ['#fff4b8', '#f6d870', '#e0aa40']; P.rect(x - 1, y - 2, 3, 5, g[1]); P.rect(x - 3, y, 7, 1, g[1]); P.px(x, y - 3, g[0]); P.px(x - 1, y - 1, g[0]); P.px(x + 1, y + 1, g[2]); P.rect(x, y + 3, 1, 2, '#d8a030'); }
  if (f.horn === 'spiral') { const x = Math.round(cx); for (let j = 0; j < 8; j++) P.rect(x - (j < 3 ? 1 : 0), top + 1 - j, j < 3 ? 3 : j < 6 ? 2 : 1, 1, j % 2 ? '#ecd4f8' : '#fff8ec'); }
}
function topp(P, f, R, cx, top, frame) {
  const x = Math.round(cx), sw = frame === 2 ? 1 : 0;
  if (f.topp === 'grodd' || f.topp === 'bar' || f.topp === 'blomma') { P.rect(x, top - 4, 1, 5, '#67a63e'); P.rect(x - 3, top - 4, 3, 2, '#86c04a'); P.px(x - 3, top - 4, '#a8d65a'); }
  if (f.topp === 'bar') { P.ell(x + 1 + sw, top - 6, 2.6, 2.6, '#c23e3a'); P.px(x + sw, top - 7, '#ff9a84'); P.ell(x + 4 + sw, top - 4, 1.8, 1.8, '#e8604c'); }
  if (f.topp === 'blomma') { const y = top - 6; for (const [dx, dy] of [[-2, 0], [2, 0], [0, -2], [0, 2]]) P.ell(x + dx + sw, y + dy, 1.6, 1.6, '#fff8ec'); P.px(x + sw, y, '#f6d050'); P.px(x + sw + 1, y, '#f6d050'); }
  if (f.topp === 'mossa') { for (let i = -4; i <= 4; i++) { const hh = 2 + ((i * 7 + 3) % 3); P.rect(x + i, top + 1 - hh, 1, hh + 1, i % 2 ? '#76ae44' : '#a8d65a'); } P.px(x - 2, top - 3, '#fff0a0'); }
  if (f.topp === 'svamp') { P.ell(x, top - 2, 7, 3.4, '#e8604c'); P.rect(x - 6, top - 1, 13, 1, '#c23e3a'); P.px(x - 3, top - 4, '#fff8ec'); P.px(x + 2, top - 3, '#fff8ec'); P.px(x + 4, top - 2, '#fff8ec'); P.px(x - 2, top - 4, '#ff9a84'); }
  if (f.topp === 'antenn') for (const s of [-1, 1]) { for (let j = 0; j < 5; j++) P.px(x + s * (2 + Math.floor(j / 2)), top - j, '#7c4a2a'); P.rect(x + s * 4 - 1 + sw, top - 7, 2, 2, '#fff0a0'); }
  if (f.topp === 'krona') { const g = ['#fff4b8', '#f6d870', '#e0aa40']; P.rect(x - 3, top - 2, 7, 2, g[1]); for (const dx of [-3, 0, 3]) P.rect(x + dx, top - 4, 1, 2, g[1]); P.px(x, top - 3, '#e8604c'); }
  if (f.topp === 'luva') { for (let j = 0; j < 6; j++) P.rect(x - 4 + j + sw * (j > 3 ? 1 : 0), top - j, 9 - j * 2 + 2, 1, j % 2 ? '#5a90dc' : '#3d6cb8'); P.rect(x - 5, top + 1, 11, 2, '#fff8ec'); P.ell(x + 4 + sw, top - 6, 1.6, 1.6, '#fff8ec'); }
}
function wings(P, f, cx, by, rx, ry, frame) {
  const flap = frame === 1 || frame === 2 ? 1 : 0;
  const C = { blad: ['#a8d65a', '#76ae44'], fjaril: ['#ffd0e0', '#c8a0e8'], mal: ['#f0e4cc', '#c8a468'], drake: ['#9ce0c0', '#38866c'] }[f.vinge];
  for (const s of [-1, 1]) {
    const wx = cx + s * (rx + 2), wy = by - ry * 0.35 - flap;
    if (f.vinge === 'drake') { for (let j = 0; j < 6; j++) P.rect(Math.round(wx + s * j * 0.8 - 2), Math.round(wy - 4 + j), 4, 1, C[j % 2]); P.rect(Math.round(wx + s * 4 - 1), Math.round(wy - 5), 2, 1, C[1]); }
    else { P.ell(wx + s, wy - 2, 4.4, 4.2 + flap * 0.4, C[0]); P.ell(wx, wy + 4, 3.2, 2.8, C[1]); if (f.vinge === 'mal') P.rect(Math.round(wx), Math.round(wy - 3), 2, 2, '#a46a3a'); if (f.vinge === 'fjaril') P.px(Math.round(wx + s), Math.round(wy - 3), '#fff8ec'); }
  }
}
function tail(P, f, R, x, y, frame) {
  const w = frame === 2 ? 1 : 0;
  if (f.svans === 'kort') P.ell(x + 2, y, 2.4, 2.2, R[0]);
  if (f.svans === 'fluff') { P.ell(x + 3, y - 1, 3.6, 3.4, mix(R[0], '#fff8ec', 0.5)); P.px(x + 2, y - 3, '#fff8ec'); }
  if (f.svans === 'krull') { for (const [dx, dy] of [[1, 0], [2, 0], [3, -1], [4, -2], [4, -3], [3, -4], [2, -4], [1, -3], [2, -2]]) P.px(x + dx + w, y + dy, R[1]); }
  if (f.svans === 'blad') { P.ell(x + 4, y - 2 + w, 3.6, 2, '#86c04a'); P.rect(x + 1, y - 2 + w, 6, 1, '#4c8a36'); }
  if (f.svans === 'lykta') { for (let j = 0; j < 5; j++) P.px(x + 1 + j, y - j, '#7c4a2a'); P.rect(x + 5, y - 8 + w, 3, 4, '#f6d050'); P.px(x + 5, y - 8 + w, '#fff4b8'); }
}
export function creatureSprite(id, pose = 'idle', frame = 0, big = false) {
  const key = id + pose + frame + (big ? 'B' : '');
  let s = cache.get(key);
  if (!s) { s = drawCreature(id, pose, frame, big); cache.set(key, s); }
  return s;
}
// ritar Jarlingen med fötterna vid (x, y); → spriten (för hjärtats glöd m.m.)
export function creature(c, id, x, y, o = {}) {
  const pose = o.pose || 'idle', t = o.t || 0;
  let frame = 0;
  if (pose === 'idle') { const p = Math.floor(t * 2) % 8; frame = p === 7 ? 3 : p % 2; }
  else if (pose === 'ata') frame = Math.floor(t * 6) % 2 ? 0 : 1;
  else if (pose === 'glad') frame = Math.floor(t * 6) % 2 ? 2 : 0;
  else frame = Math.floor(t * 1.5) % 2;
  const s = creatureSprite(id, pose, frame, !!o.big), sc = o.scale || 1;
  const hop = (pose === 'glad' ? -Math.abs(Math.round(Math.sin(t * 9) * 3)) : 0) - Math.round(o.lift || 0);
  if (!o.noShadow) shadow(c, x, y + 1, Math.round(s.rx * 2 * sc * 0.9), Math.max(2, Math.round(3 * sc)));
  if (o.flip) { c.save(); c.translate(Math.round(x), 0); c.scale(-1, 1); c.drawImage(s.k, -s.ox * sc, Math.round(y - s.oy * sc + hop), s.w * sc, s.h * sc); c.restore(); }
  else c.drawImage(s.k, Math.round(x - s.ox * sc), Math.round(y - s.oy * sc + hop), s.w * sc, s.h * sc);
  // en mössa eller hatt från garderoben vilar på huvudet
  if (o.hatt && sc === 1) { const hk = hatSprite(o.hatt, o.big ? 1.5 : 1); c.drawImage(hk, Math.round(x - hk.width / 2), Math.round(y - s.oy + s.top + hop - hk.height + (o.big ? 6 : 4))); }
  // hjärtat lyser
  if (!o.noGlow) glow(c, x + (s.heart.x - s.ox) * sc, y - (s.oy - s.heart.y) * sc + hop, 7 * sc, formOf(id).hjarta, pose === 'sover' ? 0.6 : 1);
  if (formOf(id).glans && pose !== 'sover') for (let i = 0; i < 3; i++) { const a = t * 1.3 + i * 2.1, gx = x + Math.cos(a) * (s.rx + 6) * sc, gy = y - s.h * 0.5 * sc + Math.sin(a * 1.3) * s.h * 0.4 * sc; if (Math.floor(t * 4 + i) % 3) { rect(c, gx, gy - 1, 1, 3, '#fff8ec'); rect(c, gx - 1, gy, 3, 1, '#fff8ec'); } }
  return s;
}
// formen som tyst siluett (formboken: låsta former)
const silh = new Map();
export function silhouette(c, id, x, y, col = '#8a8278') {
  let k = silh.get(id + col);
  if (!k) {
    const s = creatureSprite(id, 'idle', 0); k = document.createElement('canvas'); k.width = s.w; k.height = s.h;
    const g = k.getContext('2d'); g.drawImage(s.k, 0, 0); g.globalCompositeOperation = 'source-in'; g.fillStyle = col; g.fillRect(0, 0, s.w, s.h);
    k.ox = s.ox; k.oy = s.oy; silh.set(id + col, k);
  }
  c.drawImage(k, Math.round(x - k.ox), Math.round(y - k.oy));
}

// ---------- ägget ----------
export function egg(c, x, y, o = {}) {
  const t = o.t || 0, crack = Math.min(5, o.crack | 0), wob = crack ? Math.round(Math.sin(t * 30) * crack * 0.6) : Math.round(Math.sin(t * 2) * 0.6);
  const key = 'egg' + (o.fam || 'j') + crack;
  let k = cache.get(key);
  if (!k) {
    const P = new Pix(22, 26), R = o.fam === 's' ? RAMP.natt : ['#fff8ec', '#f6e8d0', '#e0c8a0', '#b09070'];
    for (let yy = 0; yy < 26; yy++) for (let xx = 0; xx < 22; xx++) {
      const dx = (xx + 0.5 - 11) / 9, dy = (yy + 0.5 - 14) / 11 * (yy < 14 ? 0.92 : 1), r = dx * dx * (1 + (yy < 14 ? (14 - yy) / 30 : 0)) + dy * dy;
      if (r > 1) continue;
      const l = dx * 0.7 + dy; P.px(xx, yy, l < -0.7 ? R[0] : l > 0.55 ? R[2] : R[1]);
    }
    // prickar som lyser
    for (const [px, py] of [[7, 9], [14, 12], [9, 18], [15, 19], [11, 6]]) { P.px(px, py, o.fam === 's' ? '#fff0a0' : '#ff9ec4'); P.px(px + 1, py, o.fam === 's' ? '#f6d050' : '#ffd0e0'); }
    if (crack) { const zz = [[11, 4], [10, 5], [11, 6], [12, 7], [11, 8], [10, 9], [11, 10]]; zz.slice(0, 2 + crack * 2).forEach(([a, b]) => P.px(a, b, '#74482c')); }
    if (crack >= 4) for (const [a, b] of [[12, 10], [13, 11], [14, 12], [15, 13], [9, 10], [8, 11], [7, 12], [6, 13]]) P.px(a, b, '#74482c');
    if (crack >= 5) for (const [a, b] of [[9, 7], [8, 8], [7, 8], [13, 5], [14, 6], [15, 6]]) P.px(a, b, '#74482c');
    P.kontur(); k = P.canvas(); cache.set(key, k);
  }
  shadow(c, x, y + 1, 18, 4);
  glow(c, x, y - 12, 18, o.fam === 's' ? '#c8c4f0' : '#ffd0e0', 0.8 + Math.sin(t * 2) * 0.3);
  c.drawImage(k, Math.round(x - 11 + wob), Math.round(y - 25));
}

// ---------- möblerna ----------
const fcache = new Map();
// k = skalan i burken (u3): samma ritning, men koordinaterna förstoras innan de blir bildpunkter, så att varje
// bildpunkt är lika stor som allt annat (inga uppförstorade block). k = 1 i möbelrutan.
export const FURN_K = { matta: 2, boll: 2, sten: 2, blomma: 2, svampbord: 2, teleskop: 2, svampsang: 1.5, bokhylla: 1.5, tekopp: 1.5, lykta: 1.5, guldlykta: 1.5, gunga: 1.5, stjarnmobil: 1.5 };
function scaled(P, k, X, Y) {
  const d = Math.max(1, Math.floor(k));
  return {
    px: (x, y, c) => P.rect(Math.round(X(x)), Math.round(Y(y)), d, d, c),
    rect: (x, y, w, h, c) => { const x0 = Math.round(X(x)), y0 = Math.round(Y(y)); P.rect(x0, y0, Math.max(1, Math.round(X(x + w)) - x0), Math.max(1, Math.round(Y(y + h)) - y0), c); },
    ell: (cx, cy, rx, ry, c) => P.ell(X(cx), Y(cy), rx * k, ry * k, c),
  };
}
// möbelnivåernas utseende: 1 = blad och blommor längs underkanten, 2 = guldkant, 3 = också gnistor (ritas i furn)
function kladd(R, stil) {
  if (stil >= 1) for (let x = 2, i = 0; x < R.w - 2; x += 3) {
    let y = R.h - 2; while (y > 1 && !R.get(x, y)) y--;
    if (y <= 1) continue;
    const blom = i++ % 2 ? ['#ff9ec4', '#ffd0e0'] : ['#86c04a', '#a8d65a'];
    R.px(x, y, blom[0]); R.px(x + 1, y, blom[0]); R.px(x, y - 1, blom[1]);
  }
  if (stil < 2) return R.kontur();
  const fore = R.a.slice(); R.kontur();
  R.a = R.a.map((c, i) => (c && !fore[i] ? (i % R.w + Math.floor(i / R.w) < (R.w + R.h) / 2 ? '#d8a030' : '#a87020') : c));   // ljus uppifrån vänster
  return R;
}
function furnPix(id, k = 1, stil = 0) {
  const W = Math.ceil(30 * k), H = Math.ceil(34 * k), R = new Pix(W, H), T = ['#e8b878', '#c98e52', '#a46a3a', '#7c4a2a'];
  const P = scaled(R, k, (x) => W / 2 + (x - 15) * k, (y) => H + (y - 34) * k);
  const bx = 15, by = 33;   // fötternas mitt
  switch (id) {
    case 'matta': P.ell(bx, by - 2, 13, 2.6, '#c98e52'); P.ell(bx, by - 2, 12, 2.1, '#e8b878'); P.ell(bx, by - 2, 10.5, 1.7, '#ffd0e0'); P.ell(bx, by - 2, 8, 1.2, '#ff9ec4'); P.px(bx - 5, by - 3, '#fff0a0'); P.px(bx + 6, by - 2, '#ff9ec4'); break;
    case 'boll': P.ell(bx, by - 5, 5, 5, '#76ae44'); P.ell(bx - 1, by - 6, 3, 3, '#a8d65a'); P.px(bx - 2, by - 8, '#d8f0a0'); P.px(bx + 2, by - 3, '#4c8a36'); break;
    case 'sten': P.ell(bx, by - 4, 6, 4, '#b0a898'); P.ell(bx - 1, by - 5, 4, 2.4, '#d8d0c0'); P.px(bx - 2, by - 6, '#a8e4f0'); P.px(bx + 2, by - 4, '#ff9ec4'); P.px(bx, by - 3, '#fff0a0'); break;
    case 'blomma': P.rect(bx, by - 10, 1, 10, '#67a63e'); P.ell(bx - 2, by - 5, 2, 1, '#86c04a'); for (const [dx, dy] of [[-2, 0], [2, 0], [0, -2], [0, 2]]) P.ell(bx + dx, by - 13 + dy, 1.8, 1.8, '#a8e4f0'); P.rect(bx - 1, by - 14, 2, 2, '#fff0a0'); break;
    case 'svampsang': P.rect(bx - 2, by - 8, 4, 8, '#f0e4cc'); P.ell(bx, by - 10, 11, 4, '#e8604c'); P.rect(bx - 10, by - 9, 21, 2, '#c23e3a'); for (const [dx, dy] of [[-5, -12], [2, -12], [6, -10], [-1, -10]]) P.px(bx + dx, by + dy, '#fff8ec'); P.rect(bx - 8, by - 2, 16, 2, '#f0e4cc'); P.rect(bx - 8, by - 3, 16, 1, '#ff9ec4'); break;
    case 'svampbord': P.rect(bx - 1, by - 7, 3, 7, '#f0e4cc'); P.ell(bx, by - 8, 7, 2.6, '#c98e52'); P.rect(bx - 6, by - 8, 13, 1, '#e8b878'); P.rect(bx + 2, by - 12, 3, 3, '#fff8ec'); P.px(bx + 3, by - 13, '#d8c8ac'); break;
    case 'tekopp': P.rect(bx - 7, by - 8, 14, 7, '#fff8ec'); P.ell(bx, by - 2, 7, 2, '#f0e4cc'); P.rect(bx - 6, by - 8, 12, 1, '#a8e4f0'); P.rect(bx + 7, by - 7, 2, 4, '#f0e4cc'); P.px(bx - 3, by - 5, '#ff9ec4'); P.px(bx + 2, by - 5, '#ff9ec4'); P.ell(bx, by - 1, 9, 1.4, '#d8c8ac'); break;
    case 'bokhylla': P.rect(bx - 8, by - 22, 16, 22, T[2]); P.rect(bx - 7, by - 21, 14, 20, T[3]); for (const yy of [by - 14, by - 7]) P.rect(bx - 7, yy, 14, 1, T[1]); [['#e8604c', 3], ['#5a90dc', 2], ['#86c04a', 3], ['#f6d050', 2]].forEach(([cc, w], i) => { P.rect(bx - 6 + i * 3, by - 20, w, 6, cc); P.rect(bx - 5 + i * 3, by - 13, w, 6, ['#a874d0', '#ff9a84', '#6cc4e4', '#e8b878'][i]); }); P.rect(bx - 8, by - 23, 16, 1, T[0]); break;
    case 'teleskop': P.rect(bx - 1, by - 9, 2, 9, T[2]); P.rect(bx - 4, by - 1, 8, 1, T[2]); for (let j = 0; j < 8; j++) P.rect(bx - 6 + j, by - 12 - Math.floor(j / 2), 3, 3, j < 5 ? '#d8a030' : '#f6d050'); P.px(bx + 3, by - 16, '#fff0a0'); break;
    default: break;
  }
  return kladd(R, stil).canvas();
}
// hängande saker ritas från taket (x, ytop)
function hangPix(id, k = 1, stil = 0) {
  const W = Math.ceil(20 * k), H = Math.ceil(30 * k), R = new Pix(W, H), x = 10;
  const P = scaled(R, k, (xx) => W / 2 + (xx - 10) * k, (yy) => yy * k);
  if (id === 'lykta' || id === 'guldlykta') { const g = id === 'guldlykta'; P.rect(x, 0, 1, 12, '#7c4a2a'); P.rect(x - 4, 12, 9, 2, g ? '#d8a030' : '#a46a3a'); P.rect(x - 3, 14, 7, 8, g ? '#fff4b8' : '#fff0a0'); P.rect(x - 3, 14, 1, 8, '#fff8ec'); P.rect(x - 4, 22, 9, 2, g ? '#d8a030' : '#a46a3a'); P.px(x, 17, '#e8604c'); }
  if (id === 'gunga') { P.rect(x - 6, 0, 1, 20, '#7c4a2a'); P.rect(x + 6, 0, 1, 20, '#7c4a2a'); P.ell(x, 21, 8, 2.4, '#86c04a'); P.rect(x - 7, 21, 15, 1, '#4c8a36'); }
  if (id === 'stjarnmobil') { P.rect(x, 0, 1, 8, '#7c4a2a'); P.rect(x - 8, 8, 17, 1, '#a46a3a'); for (const [dx, l] of [[-8, 6], [0, 10], [8, 4]]) { P.rect(x + dx, 9, 1, l, '#c8a468'); const sy = 9 + l; P.rect(x + dx - 1, sy, 3, 3, '#f6d050'); P.px(x + dx, sy - 1, '#f6d050'); P.px(x + dx, sy + 3, '#f6d050'); P.px(x + dx - 1, sy, '#fff4b8'); } }
  return kladd(R, stil).canvas();
}
// o: { t, big } – big = burkens skala (FURN_K), annars 1:1 (möbelrutan)
export function furn(c, id, x, y, o = {}) {
  const hangs = ['lykta', 'guldlykta', 'gunga', 'stjarnmobil'].includes(id), sc = o.big ? FURN_K[id] || 1 : 1;
  const stil = o.stil | 0, key = id + sc + ':' + stil;
  let k = fcache.get(key);
  if (!k) { k = hangs ? hangPix(id, sc, stil) : furnPix(id, sc, stil); fcache.set(key, k); }
  if (stil >= 3) for (let i = 0; i < 3; i++) if (Math.floor((o.t || 0) * 2 + i * 1.7) % 3 === 0) { const gx = x + (i - 1) * k.width * 0.32, gy = (hangs ? y + k.height * 0.55 : y - k.height * 0.35) + (i % 2) * 7 * sc; rect(c, gx, gy - 1, 1, 3, '#fff0a0'); rect(c, gx - 1, gy, 3, 1, '#fff0a0'); }
  const sw = hangs ? Math.round(Math.sin((o.t || 0) * 1.4) * 1) : 0;
  if (hangs) { c.drawImage(k, Math.round(x - k.width / 2 + sw), Math.round(y)); if (id === 'lykta' || id === 'guldlykta') glow(c, x + sw, y + 18 * sc, 16 * sc, '#fff0a0', 0.9); return; }
  if (id !== 'matta') shadow(c, x, y, Math.round((id === 'bokhylla' ? 18 : 14) * sc), 3);
  c.drawImage(k, Math.round(x - k.width / 2), Math.round(y - k.height + 1));
}
// en möbel som ikon (butiken): mitten vid (x, y)
export function furnIcon(c, id, x, y, stil = 0, t = 0) {
  const hangs = ['lykta', 'guldlykta', 'gunga', 'stjarnmobil'].includes(id);
  if (hangs) furn(c, id, x, y - 16, { stil, t }); else furn(c, id, x, y + 12, { stil, t });
}

// ---------- rummet ----------
const SKY = {
  dag: ['#a8e4f0', '#c8eef4', '#fff4dc'], kvall: ['#e8a868', '#f2c27e', '#ffd8b0'], natt: ['#3e2a4c', '#4e3660', '#6a4a7c'], morgon: ['#f2b88a', '#f2dca0', '#fff4dc'],
};
export const skyPhase = (h) => (h >= 21 || h < 6 ? 'natt' : h < 8 ? 'morgon' : h >= 18 ? 'kvall' : 'dag');
export function room(c, V, o) {
  const t = o.t || 0, ph = o.phase || 'dag', night = ph === 'natt';
  // brädväggen (trä i varma ramper, mörkare på natten)
  const wall = night ? ['#5c3e3a', '#4c3230', '#3e2826'] : ['#c98e52', '#a46a3a', '#8a5a34'];
  rect(c, 0, 0, V.W, V.H, wall[1]);
  for (let x = 0, i = 0; x < V.W; x += 18, i++) { rect(c, x, 0, 1, V.H, wall[2]); rect(c, x + 1, 0, 1, V.H, wall[0]); for (let y = (i * 37) % 60; y < V.H; y += 60 + (i % 3) * 13) { rect(c, x + 3, y, 2, 2, wall[2]); rect(c, x + 3, y, 1, 1, darken(wall[2], 0.3)); } }
  // fönstret med himmel efter klockan
  const ww = o.ww || 60, wh = o.wh || 52, wx = o.wx ?? V.cx + V.cw - 76, wy = o.wy ?? V.top + 74;
  rect(c, wx - 4, wy - 4, ww + 8, wh + 8, selout(night ? '#7c4a2a' : '#a46a3a'));
  rect(c, wx - 3, wy - 3, ww + 6, wh + 6, night ? '#7c4a2a' : '#c98e52'); rect(c, wx - 3, wy - 3, ww + 6, 1, night ? '#a46a3a' : '#e8b878');
  const S2 = SKY[o.fyrverkeri ? 'natt' : ph];   // s5: nyårsfyrverkeriet syns mot en mörk himmel
  for (let y = 0; y < wh; y++) { const u = y / wh; rect(c, wx, wy + y, ww, 1, u < 0.45 ? S2[0] : u < 0.8 ? S2[1] : S2[2]); }
  if (night || o.fyrverkeri) { for (let i = 0; i < 9; i++) { const sx = wx + 3 + Math.floor(rnd(i * 5 + 1) * (ww - 6)), sy = wy + 3 + Math.floor(rnd(i * 7 + 2) * (wh - 14)); if ((Math.floor(t * 1.5 + i) % 5)) rect(c, sx, sy, 1, 1, '#fff8ec'); } disc(c, wx + ww - 16, wy + 13, 6, '#fff4dc'); disc(c, wx + ww - 13, wy + 11, 5, S2[0]); }
  else { disc(c, wx + 14, wy + 12, ph === 'kvall' ? 7 : 5, ph === 'kvall' ? '#ffd8b0' : '#fff8ec'); for (const [ox, oy] of [[30, 20], [8, 32]]) { const cx = wx + ((ox + t * 2) % (ww + 10)) - 5; disc(c, cx, wy + oy, 4, '#fff8ec'); disc(c, cx + 5, wy + oy - 1, 5, '#fff8ec'); } }
  // kullar i fönstret (snötäckta i vinterveckan)
  const sn = o.winter;
  for (let x = 0; x < ww; x++) { const hh = 6 + Math.round(Math.sin(x * 0.12) * 3 + Math.sin(x * 0.31) * 1.5); rect(c, wx + x, wy + wh - hh, 1, hh, sn ? (night ? '#8c8aa8' : '#e8f4ff') : night ? '#3e3a56' : '#86c04a'); rect(c, wx + x, wy + wh - hh, 1, 1, sn ? '#fff8ec' : night ? '#56507a' : '#a8d65a'); }
  if (sn) for (let i = 0; i < 12; i++) { const fx = wx + 2 + ((i * 23 + Math.round(Math.sin(t * 0.8 + i) * 3)) % (ww - 4) + ww - 4) % (ww - 4), fy = wy + ((t * (6 + (i % 3) * 2) + i * 17) % wh); rect(c, fx, fy, i % 4 ? 1 : 2, i % 4 ? 1 : 2, '#fff8ec'); }
  if (o.fyrverkeri) fireworks(c, wx, wy, ww, wh, t);   // s5: nyår
  // spröjs och fönsterbräda
  rect(c, wx + ww / 2 - 1, wy, 2, wh, night ? '#7c4a2a' : '#c98e52'); rect(c, wx, wy + wh / 2 - 1, ww, 2, night ? '#7c4a2a' : '#c98e52');
  rect(c, wx - 6, wy + wh + 3, ww + 12, 3, night ? '#a46a3a' : '#e8b878'); rect(c, wx - 6, wy + wh + 6, ww + 12, 1, SHADE_);
  if (sn) { rect(c, wx - 6, wy + wh + 2, ww + 12, 2, '#fff8ec'); for (let x = wx - 4; x < wx + ww + 4; x += 7) rect(c, x, wy + wh + 1, 3, 1, '#fff8ec'); }
  if (!night) glow(c, wx + ww / 2, wy + wh / 2, 40, '#fff4dc', 0.5);
  // bordet som burken står på (en tjock planka med framkant)
  if (o.tableY != null) {
    const ty = o.tableY, top = night ? ['#a46a3a', '#7c4a2a', '#56321e'] : ['#f0c890', '#d8a060', '#a46a3a'];
    rect(c, 0, ty, V.W, 7, top[1]); rect(c, 0, ty, V.W, 1, top[0]);
    for (let x = 9; x < V.W; x += 31) rect(c, x, ty + 3, 12, 1, top[0]);
    rect(c, 0, ty + 7, V.W, 1, selout(top[2])); rect(c, 0, ty + 8, V.W, 9, top[2]); rect(c, 0, ty + 8, V.W, 1, darken(top[1], 0.1));
    rect(c, 0, ty + 17, V.W, 3, SHADE_);
  }
}
// ---------- vinterveckan i rummet (a7) ----------
// snöflingor som då och då singlar ned framför väggen (mellan y0 och y1), bakom burken
export function wallSnow(c, x0, x1, y0, y1, t, sort = 'sno') {
  for (let i = 0; i < 4; i++) {
    const per = 11 + i * 3, ph = (t + i * 4.3) % per, len = 7.5;
    if (ph > len) continue;
    const u = ph / len, fx = Math.round(x0 + rnd(i * 17 + Math.floor((t + i * 4.3) / per) * 5) * (x1 - x0) + Math.sin(ph * 1.6 + i) * 5), fy = Math.round(y0 + u * (y1 - y0));
    const a = u < 0.15 ? u / 0.15 : u > 0.85 ? (1 - u) / 0.15 : 1;
    c.save(); c.globalAlpha = a;
    if (sort === 'hjarta') {   // s5: alla hjärtans dag – rosa hjärtan i stället för snö
      const col = i % 2 ? '#ff9ec4' : '#ff7aa8';
      rect(c, fx - 2, fy - 1, 2, 1, col); rect(c, fx + 1, fy - 1, 2, 1, col); rect(c, fx - 3, fy, 7, 2, col); rect(c, fx - 2, fy + 2, 5, 1, col); rect(c, fx - 1, fy + 3, 3, 1, col); rect(c, fx, fy + 4, 1, 1, col);
      rect(c, fx - 2, fy, 1, 1, '#fff8ec'); c.restore(); continue;
    }
    rect(c, fx - 1, fy, 3, 1, '#fff8ec'); rect(c, fx, fy - 1, 1, 3, '#fff8ec'); rect(c, fx, fy, 1, 1, '#c8dcf0');
    if (i % 2) { rect(c, fx - 2, fy - 2, 1, 1, '#e8f4ff'); rect(c, fx + 2, fy + 2, 1, 1, '#e8f4ff'); rect(c, fx + 2, fy - 2, 1, 1, '#e8f4ff'); rect(c, fx - 2, fy + 2, 1, 1, '#e8f4ff'); }
    c.restore();
  }
}
// s5: nyårsfyrverkeri i fönstret (klipps mot fönsterrutan)
export function fireworks(c, wx, wy, ww, wh, t) {
  c.save(); c.beginPath(); c.rect(wx, wy, ww, wh); c.clip();
  const cols = ['#f6d050', '#ff9ec4', '#a8e4f0', '#a8d65a', '#e8604c'];
  for (let i = 0; i < 3; i++) {
    const per = 1.7 + i * 0.35, n = Math.floor((t + i * 0.9) / per), ph = ((t + i * 0.9) % per) / per;
    const bx = wx + 8 + Math.floor(rnd(n * 7 + i * 31) * (ww - 16)), by = wy + 8 + Math.floor(rnd(n * 11 + i * 17) * (wh * 0.45)), col = cols[(n + i) % cols.length];
    if (ph < 0.2) { const yy = wy + wh - (wy + wh - by) * (ph / 0.25); rect(c, bx, Math.round(yy), 1, 3, '#fff8ec'); continue; }
    const u = (ph - 0.2) / 0.8, r = Math.round(3 + Math.sqrt(u) * 13);
    c.globalAlpha = u < 0.6 ? 1 : 1 - (u - 0.6) / 0.4;
    for (let k = 0; k < 14; k++) { const a = (k / 14) * 6.283, px = Math.round(bx + Math.cos(a) * r), py = Math.round(by + Math.sin(a) * r + u * u * 5); rect(c, px, py, u < 0.6 ? 2 : 1, u < 0.6 ? 2 : 1, k % 3 ? col : '#fff8ec'); if (u < 0.7) rect(c, Math.round(bx + Math.cos(a) * r * 0.55), Math.round(by + Math.sin(a) * r * 0.55 + u * u * 3), 1, 1, col); }
    if (u < 0.2) rect(c, bx - 1, by - 1, 3, 3, '#fff8ec');
    c.globalAlpha = 1;
  }
  c.restore();
}
// s5: en rosett (alla hjärtans dag på burkens lock), mitten vid (x, y)
export function bow(c, x, y) {
  const m = '#e8607c', l = '#ff9ec4', d = '#b83c5c', o = selout(m);
  for (const sd of [-1, 1]) { const ox = sd < 0 ? x - 8 : x + 2; rect(c, ox, y - 3, 6, 6, o); rect(c, ox + 1, y - 2, 4, 4, m); rect(c, ox + 1, y - 2, 4, 1, l); rect(c, sd < 0 ? ox + 4 : ox + 1, y - 1, 1, 2, d); }
  rect(c, x - 2, y - 2, 4, 5, o); rect(c, x - 1, y - 1, 2, 3, l);
  for (const sd of [-1, 1]) { rect(c, x + sd * 2 - (sd < 0 ? 1 : 0), y + 3, 2, 4, o); rect(c, x + sd * 2 - (sd < 0 ? 0 : -0), y + 3, 1, 3, m); }
}
// s5: ett påskägg (5×7), fötterna vid (x, y)
export function easterEgg(c, x, y, col, t = 0) {
  const o = selout(col), d = darken(col, 0.18);
  rect(c, x - 2, y - 11, 5, 1, o); rect(c, x - 3, y - 10, 7, 1, o); rect(c, x - 4, y - 9, 9, 7, o); rect(c, x - 3, y - 2, 7, 1, o); rect(c, x - 2, y - 1, 5, 1, o);
  rect(c, x - 2, y - 10, 5, 1, col); rect(c, x - 3, y - 9, 7, 7, col); rect(c, x - 2, y - 2, 5, 1, d); rect(c, x + 2, y - 8, 1, 5, d);
  rect(c, x - 2, y - 9, 2, 1, lighten(col, 0.35)); rect(c, x - 3, y - 7, 1, 2, lighten(col, 0.2));
  for (let k = 0; k < 7; k++) rect(c, x - 3 + k, y - 6 + (k % 2), 1, 1, '#fff8ec');
  rect(c, x - 1, y - 4, 1, 1, '#fff8ec'); rect(c, x + 1, y - 4, 1, 1, '#fff8ec');
  if (Math.floor(t * 2 + x) % 7 === 0) { rect(c, x + 4, y - 13, 1, 3, '#fff8ec'); rect(c, x + 3, y - 12, 3, 1, '#fff8ec'); }
}
// en girlang med ljus längs framkanten på bordet/hyllan som burken står på
export function garland(c, x0, x1, y, t) {
  const step = 34, sag = 4, bulb = ['#e8604c', '#f6d050', '#6cc4e4', '#86c04a'];
  for (let x = x0, n = 0; x < x1; x += step, n++) {
    for (let j = 0; j <= step; j++) {
      const gy = Math.round(y + Math.sin((j / step) * Math.PI) * sag);
      rect(c, x + j, gy - 1, 1, 3, '#2f5e2a'); rect(c, x + j, gy - 1, 1, 1, j % 3 ? '#4c8a36' : '#86c04a');
    }
    rect(c, x - 1, y - 2, 3, 2, '#7c4a2a');   // knappnålen
    for (const [u, k] of [[0.3, 0], [0.7, 1]]) {
      const bx = Math.round(x + u * step), by = Math.round(y + Math.sin(u * Math.PI) * sag) + 2, col = bulb[(n * 2 + k) % 4], on = Math.floor(t * 1.5 + n + k * 2) % 3 !== 0;
      rect(c, bx, by - 1, 2, 1, '#56321e');
      rect(c, bx - 1, by, 4, 3, selout(col)); rect(c, bx, by, 2, 3, on ? lighten(col, 0.25) : col); rect(c, bx, by, 1, 1, on ? '#fff8ec' : lighten(col, 0.2));
      if (on) glow(c, bx + 1, by + 2, 7, col, 0.55);
    }
  }
}
// frost i glasets hörn (ritas ovanpå burken; x, y, w, h som jarArt)
export function jarFrost(c, x, y, w, h) {
  const gx0 = x + 3, gx1 = x + w - 4, gy0 = y + 7, gy1 = y + h - 6;
  c.save(); c.globalAlpha = 0.92;
  for (const [cx, cy, sx, sy] of [[gx0, gy0, 1, 1], [gx1, gy0, -1, 1], [gx0, gy1, 1, -1], [gx1, gy1, -1, -1]]) {
    const r = cy === gy0 ? 24 : 30, P = (dx, dy, col) => rect(c, cx + sx * dx, cy + sy * dy, 1, 1, col);
    // platt frostfält i tre toner: tätast i hörnet, glesare utåt
    for (let dy = 0; dy < r; dy++) for (let dx = 0; dx < r; dx++) {
      const d = dx * 1.15 + dy + Math.floor(rnd(dx * 7 + dy * 13 + cx) * 5);
      if (d < r * 0.38) P(dx, dy, '#fff8ec');
      else if (d < r * 0.62) P(dx, dy, '#dceefa');
      else if (d < r * 0.8 && (dx + dy) % 2 === 0) P(dx, dy, '#b8d6ee');
    }
    // isormbunkar: två grenar som växer ut från hörnet med små sidoskott
    for (const [ax, ay] of [[1, 0.55], [0.5, 1]]) {
      for (let s = 2; s < r * 0.95; s++) {
        const px = Math.round(ax * s), py = Math.round(ay * s);
        P(px, py, '#fff8ec');
        if (s % 4 === 0 && s < r * 0.8) { P(px + (ay > ax ? 1 : 0), py + (ay > ax ? 0 : 1), '#b8d6ee'); P(px + (ay > ax ? 2 : -1), py + (ay > ax ? -1 : 2), '#dceefa'); P(px - (ay > ax ? 1 : -1), py - 1, '#dceefa'); }
      }
    }
    // en iskristall en bit ut från hörnet
    for (const [kx, ky] of [[cx + sx * (r + 1), cy + sy * 5], [cx + sx * 6, cy + sy * (r + 2)]]) { rect(c, kx - 2, ky, 5, 1, '#fff8ec'); rect(c, kx, ky - 2, 1, 5, '#fff8ec'); rect(c, kx - 1, ky - 1, 1, 1, '#e8f4ff'); rect(c, kx + 1, ky + 1, 1, 1, '#e8f4ff'); rect(c, kx + 1, ky - 1, 1, 1, '#e8f4ff'); rect(c, kx - 1, ky + 1, 1, 1, '#e8f4ff'); rect(c, kx, ky, 1, 1, '#a8c8e0'); }
  }
  c.restore();
}

// en liten burk med en vuxen Jarling som flyttat ut (står på bordet eller hyllan)
export function smallJar(c, jx, y, form) {
  rect(c, jx - 9, y - 18, 18, 18, '#7c8a8c'); rect(c, jx - 8, y - 18, 16, 17, '#e8dcc8'); rect(c, jx - 8, y - 4, 16, 3, '#86c04a'); rect(c, jx - 8, y - 4, 16, 1, '#a8d65a');
  rect(c, jx - 9, y - 22, 18, 4, '#7c4a2a'); rect(c, jx - 8, y - 21, 16, 2, '#c98e52'); rect(c, jx - 8, y - 21, 16, 1, '#e8b878');
  mini(c, form, jx, y - 1);
  rect(c, jx - 6, y - 16, 1, 6, '#fff8ec');
  rect(c, jx - 8, y, 18, 2, SHADE_);
}
const SHADE_ = 'rgba(30,26,20,0.26)';
// hyllan med de vuxna Jarlingarna som flyttat ut (små burkar)
export function shelf(c, x, y, w, list, t) {
  rect(c, x, y, w, 4, '#a46a3a'); rect(c, x, y, w, 1, '#e8b878'); rect(c, x, y + 4, w, 1, '#56321e'); rect(c, x + 1, y + 5, w - 2, 2, SHADE_);
  for (const s of [x + 6, x + w - 8]) { rect(c, s, y + 5, 2, 5, '#7c4a2a'); }
  list.slice(-5).forEach((it, i) => {
    const jx = x + 12 + i * 24;
    rect(c, jx - 8, y - 18, 16, 18, 'rgba(216,236,240,0.35)'); rect(c, jx - 9, y - 18, 1, 18, '#a8c8d0'); rect(c, jx + 8, y - 18, 1, 18, '#a8c8d0'); rect(c, jx - 8, y - 21, 16, 3, '#c98e52'); rect(c, jx - 8, y - 21, 16, 1, '#e8b878');
    mini(c, it.form, jx, y - 1);
    rect(c, jx - 6, y - 16, 1, 6, '#fff8ec');
  });
}
// en liten Jarling (12 bildpunkter) i formens färger: hyllan och små platser. Ritas 1:1, aldrig nedskalad.
export function mini(c, id, x, y) {
  let k = cache.get('mini' + id);
  if (!k) {
    const f = formOf(id), R = RAMP[f.ramp] || RAMP.creme, P = new Pix(16, 16);
    if (f.ora === 'langa') for (const s of [-1, 1]) P.rect(8 + s * 2 - (s < 0 ? 1 : 0), 1, 2, 5, R[1]);
    if (f.ora === 'spetsiga' || f.ora === 'runda') for (const s of [-1, 1]) P.rect(8 + s * 3 - (s < 0 ? 1 : 0), 4, 2, 2, R[1]);
    if (f.topp === 'bar') P.rect(7, 2, 3, 3, '#c23e3a');
    if (f.topp === 'mossa' || f.topp === 'blomma') P.rect(6, 4, 5, 2, '#86c04a');
    if (f.topp === 'svamp') P.rect(4, 3, 9, 3, '#e8604c');
    if (f.horn === 'stjarna' || f.topp === 'krona') P.rect(7, 2, 3, 3, '#f6d050');
    if (f.horn === 'gevir') for (const s of [-1, 1]) P.rect(8 + s * 3, 2, 1, 4, '#a46a3a');
    P.ell(8, 10.5, f.form === 'bred' ? 6.4 : 5.2, f.form === 'hog' ? 5.4 : 4.8, R[1]);
    P.ell(7, 9.5, 3, 2.4, R[0]);
    if (f.vinge) for (const s of [-1, 1]) P.rect(8 + s * 6 - (s < 0 ? 1 : 0), 8, 2, 3, R[0]);
    P.kontur();
    P.rect(5, 9, 2, 2, K0); P.rect(10, 9, 2, 2, K0); P.px(5, 9, '#fff8ec'); P.px(10, 9, '#fff8ec');
    P.px(8, 13, f.hjarta); P.px(7, 12, f.hjarta); P.px(9, 12, f.hjarta);
    k = P.canvas(); cache.set('mini' + id, k);
  }
  c.drawImage(k, Math.round(x - 8), Math.round(y - 15));
}

// ---------- burken ----------
// x, y = övre vänstra hörnet på glaset; w, h = glasets storlek. o: { theme, t, place, dirt, flies, night, inner(c, floorY), egg }
export function jarArt(c, x, y, w, h, o) {
  const T = THEMES[o.theme] || THEMES.glas, t = o.t || 0, M = RAMP[T.moss] || RAMP.moss;
  const floorY = y + h - 16;
  // skugga på hyllan
  shadow(c, x + w / 2 + 4, y + h + 2, w + 18, 8);
  // insidan: mörkare rum genom glaset
  const inn = mix(T.glas, o.night ? '#3e2a4c' : '#f0d4b0', o.night ? 0.6 : 0.45);
  rect(c, x + 3, y + 6, w - 6, h - 10, inn);
  rect(c, x + 3, y + 6, w - 6, Math.round(h * 0.3), mix(inn, '#fff8ec', o.night ? 0.06 : 0.25));
  // mossiga kullar längst in (djup utan gradient: två platta toner)
  for (let i = 0; i < w - 6; i++) { const hh = 14 + Math.round(Math.sin(i * 0.07 + 1) * 6 + Math.sin(i * 0.19) * 2); rect(c, x + 3 + i, y + h - 16 - hh, 1, hh, mix(inn, M[1], 0.35)); const h2 = 7 + Math.round(Math.sin(i * 0.11 + 3) * 3); rect(c, x + 3 + i, y + h - 16 - h2, 1, h2, mix(inn, M[2], 0.45)); }
  if (T.stjarnor || o.night) for (let i = 0; i < 12; i++) { const sx = x + 6 + Math.floor(rnd(i * 3 + 9) * (w - 12)), sy = y + 10 + Math.floor(rnd(i * 11 + 4) * (h - 40)); if (Math.floor(t + i) % 4) rect(c, sx, sy, 1, 1, '#fff4dc'); }
  // möbler längst bak och hängande
  const P = o.place || {}, cxj = x + w / 2;
  // en ny möbel faller ned, studsar och gnistrar (o.drop = { slot, age })
  const dr = o.drop && o.drop.age < 0.9 ? o.drop : null;
  const fall = (slot) => { if (!dr || dr.slot !== slot) return 0; const a = dr.age; if (a < 0.35) return -Math.round((1 - a / 0.35) ** 2 * 60); return -Math.round(Math.abs(Math.sin((a - 0.35) * 11)) * 6 * Math.max(0, 1 - (a - 0.35) / 0.55)); };
  const F = (slot, fx, fy) => { if (P[slot]) furn(c, P[slot], fx, fy + fall(slot), { t, big: true, stil: o.stil?.(P[slot]) }); };
  F('bak', cxj + 30, floorY + 2);
  F('hang', x + 26, y + 6);
  // mossgolvet med tuvor
  rect(c, x + 3, floorY, w - 6, h - (floorY - y) - 4, M[2]);
  rect(c, x + 3, floorY, w - 6, 2, M[1]);
  for (let i = 0; i < w - 6; i += 3) { const hh = 1 + ((i * 7) % 3); rect(c, x + 3 + i, floorY - hh, 2, hh, i % 2 ? M[1] : M[0]); }
  for (let i = 0; i < 6; i++) { rect(c, x + 8 + Math.floor(rnd(i * 13 + 5) * (w - 20)), floorY + 4 + (i % 3) * 3, 2, 1, i % 2 ? '#fff0a0' : '#ff9ec4'); }
  // golvmöbler
  F('golvM', cxj, floorY + 4);
  F('sang', cxj - 28, floorY + 4);
  F('golvV', x + 18, floorY + 6);
  F('golvH', x + w - 22, floorY + 6);
  if (dr) { const pos = { bak: [cxj + 30, floorY - 10], hang: [x + 26, y + 30], golvM: [cxj, floorY], sang: [cxj - 28, floorY - 6], golvV: [x + 18, floorY], golvH: [x + w - 22, floorY] }[dr.slot]; if (pos && dr.age > 0.3) sparkle(c, pos[0], pos[1] - 8, dr.age - 0.3, 22); }
  // figuren (eller ägget)
  o.inner?.(c, floorY + 3);
  // smutsen: löv och mossklumpar som går att torka bort (DIRT_HIT = mitten för trycket)
  for (const d of o.dirt || []) {
    const dx = Math.round(x + 10 + d.u * (w - 20)), dy = Math.round(y + 14 + d.v * (h - 40));
    if (d.k === 0) { rect(c, dx, dy + 1, 8, 4, selout('#a07c48')); rect(c, dx + 1, dy, 6, 5, selout('#a07c48')); rect(c, dx + 1, dy + 1, 6, 3, '#a07c48'); rect(c, dx + 2, dy + 1, 4, 1, '#c8a062'); rect(c, dx + 4, dy + 5, 1, 2, '#74482c'); }
    else if (d.k === 1) { rect(c, dx, dy + 1, 7, 5, selout('#96643c')); rect(c, dx + 1, dy, 5, 7, selout('#96643c')); rect(c, dx + 1, dy + 1, 5, 5, '#96643c'); rect(c, dx + 2, dy + 2, 3, 3, '#74482c'); rect(c, dx + 1, dy + 1, 2, 1, '#b98450'); }
    else { rect(c, dx, dy + 1, 9, 3, 'rgba(160,124,72,0.75)'); rect(c, dx + 1, dy, 7, 1, 'rgba(200,160,98,0.65)'); rect(c, dx + 2, dy + 4, 5, 1, 'rgba(160,124,72,0.5)'); }
  }
  // eldflugor i burken
  const nf = o.flies ?? 3;
  for (let i = 0; i < nf; i++) {
    const a = t * (0.4 + i * 0.13) + i * 2.4, fx = cxj + Math.cos(a) * (w * 0.32) + Math.sin(a * 2.3) * 6, fy = y + h * 0.35 + Math.sin(a * 1.7) * (h * 0.18);
    glow(c, fx, fy, 6, '#fff0a0', Math.floor(t * 3 + i) % 4 ? 1 : 0.4);
    rect(c, fx, fy, 2, 2, '#fff0a0'); rect(c, fx, fy, 1, 1, '#fff8ec');
  }
  // glaset: kant, reflexer och lock (ovanpå)
  const edge = selout(T.kant);
  rect(c, x, y + 6, 3, h - 10, edge); rect(c, x + w - 3, y + 6, 3, h - 10, edge);
  rect(c, x + 1, y + 6, 1, h - 10, T.kant); rect(c, x + w - 2, y + 6, 1, h - 10, T.kant);
  rect(c, x + 3, y + h - 4, w - 6, 3, edge); rect(c, x + 3, y + h - 5, w - 6, 1, T.kant);
  rect(c, x + 2, y + h - 6, 2, 2, edge); rect(c, x + w - 4, y + h - 6, 2, 2, edge);
  c.save(); c.globalAlpha = 0.18; rect(c, x + 3, y + 6, w - 6, h - 10, T.glas); c.restore();
  // ljusa reflexer (glaset skimrar)
  c.save(); c.globalAlpha = 0.55;
  rect(c, x + 7, y + 16, 3, h - 40, '#fff8ec'); rect(c, x + 12, y + 22, 1, h - 70, '#fff8ec');
  rect(c, x + w - 11, y + 20, 2, 18, '#fff8ec');
  c.restore();
  // halsen och locket
  rect(c, x + 6, y, w - 12, 8, edge); rect(c, x + 7, y + 1, w - 14, 6, T.kant); rect(c, x + 7, y + 1, w - 14, 1, '#fff8ec');
  const lw = w - 4, lx = x + 2, ly = y - 9;
  rect(c, lx, ly, lw, 10, selout(T.lock)); rect(c, lx + 1, ly + 1, lw - 2, 8, T.lock);
  rect(c, lx + 1, ly + 1, lw - 2, 2, lighten(T.lock, 0.3)); rect(c, lx + 1, ly + 7, lw - 2, 2, darken(T.lock, 0.25));
  for (let i = lx + 6; i < lx + lw - 4; i += 8) rect(c, i, ly + 3, 1, 4, darken(T.lock, 0.2));
  // en liten knopp av mossa på locket
  rect(c, x + w / 2 - 4, ly - 3, 8, 3, M[1]); rect(c, x + w / 2 - 3, ly - 4, 6, 1, M[0]); rect(c, x + w / 2 - 1, ly - 5, 2, 1, '#ff9ec4');
  // natt: burken lyser varmt inifrån
  if (o.night) glow(c, x + w / 2, y + h / 2, w * 0.6, '#ffd0e0', 0.35);
  // nyss städad: en glansstrimma sveper över glaset (o.gleam = sekunder sedan)
  if (o.gleam != null && o.gleam < 1.1) {
    const gx = x - 20 + (o.gleam / 1.1) * (w + 40);
    c.save(); c.beginPath(); c.rect(x + 3, y + 6, w - 6, h - 10); c.clip(); c.globalAlpha = 0.7;
    for (let j = 0; j < h; j += 2) { rect(c, gx + j * 0.35, y + 6 + j, 6, 2, '#fff8ec'); rect(c, gx + 10 + j * 0.35, y + 6 + j, 2, 2, '#fff8ec'); }
    c.restore();
    sparkle(c, x + w / 2, y + h / 2, o.gleam, w * 0.45);
  }
}
// gnistor som sprids ut från (x, y): age i sekunder, r = hur långt de når
export function sparkle(c, x, y, age, r = 20) {
  if (age < 0 || age > 0.9) return;
  const u = age / 0.9;
  for (let i = 0; i < 10; i++) {
    const a = i * 0.63 + 0.3, d = r * (0.3 + u * 0.7) * (0.7 + (i % 3) * 0.15), sx = Math.round(x + Math.cos(a) * d), sy = Math.round(y + Math.sin(a) * d * 0.8);
    const col = ['#fff8ec', '#fff0a0', '#ff9ec4', '#a8e4f0'][i % 4];
    if (u < 0.6 || i % 2) { rect(c, sx, sy - 1, 1, 3, col); rect(c, sx - 1, sy, 3, 1, col); }
  }
}

// ---------- mössor och hattar (garderoben) ----------
// ritas på huvudet: fötterna = (8, 11) i en 16×12-buffert
export const HATS = ['julmossa', 'blomkrans', 'stjarna', 'rosett', 'lovhatt', 'krona'];
const hcache = new Map();
export function hatSprite(id, kk = 1) {
  let k = hcache.get(id + kk);
  if (k) return k;
  // kk > 1 (den stora Jarlingen i burken): samma ritning med förstorade koordinater, bildpunkterna är lika stora
  const W = Math.ceil(18 * kk), H = Math.ceil(14 * kk), RP = new Pix(W, H), x = 9, b = 12;
  const P = kk === 1 ? RP : scaled(RP, kk, (xx) => W / 2 + (xx - 9) * kk, (yy) => H + (yy - 14) * kk);
  if (id === 'julmossa') { for (let j = 0; j < 8; j++) P.rect(x - 5 + Math.floor(j / 2), b - 3 - j, 11 - j - Math.floor(j / 2), 1, j < 2 ? '#c23e3a' : j % 3 ? '#e8604c' : '#c23e3a'); P.rect(x + 3, b - 11, 2, 2, '#e8604c'); P.ell(x + 6, b - 11, 2, 2, '#fff8ec'); P.rect(x - 6, b - 2, 13, 3, '#fff8ec'); P.rect(x - 6, b, 13, 1, '#f0e4cc'); }
  if (id === 'blomkrans') { P.rect(x - 6, b - 2, 13, 2, '#76ae44'); P.rect(x - 6, b - 2, 13, 1, '#a8d65a'); [[-5, '#ff9ec4'], [-1, '#fff0a0'], [3, '#a8e4f0'], [6, '#ff9ec4']].forEach(([dx, col]) => { P.ell(x + dx, b - 3, 1.8, 1.8, col); P.px(x + dx, b - 3, '#f6d050'); }); }
  if (id === 'stjarna') { const g = ['#fff4b8', '#f6d870', '#e0aa40']; P.rect(x - 1, b - 9, 3, 7, g[1]); P.rect(x - 4, b - 7, 9, 3, g[1]); P.rect(x - 2, b - 4, 2, 2, g[2]); P.rect(x + 1, b - 4, 2, 2, g[2]); P.px(x, b - 10, g[0]); P.px(x - 1, b - 8, g[0]); P.px(x - 3, b - 7, g[0]); P.rect(x, b - 2, 1, 2, '#d8a030'); }
  if (id === 'rosett') { P.ell(x - 3, b - 3, 3, 2.6, '#ff9ec4'); P.ell(x + 3, b - 3, 3, 2.6, '#ff9ec4'); P.px(x - 4, b - 4, '#ffd0e0'); P.px(x + 2, b - 4, '#ffd0e0'); P.rect(x - 1, b - 4, 2, 3, '#e070a0'); P.rect(x - 2, b - 1, 1, 2, '#e070a0'); P.rect(x + 1, b - 1, 1, 2, '#e070a0'); }
  if (id === 'lovhatt') { P.ell(x, b - 2, 7, 2.2, '#4c8a36'); P.ell(x, b - 4, 5, 3.2, '#76ae44'); P.ell(x - 1, b - 5, 3, 1.8, '#a8d65a'); P.rect(x, b - 9, 1, 3, '#7c4a2a'); P.ell(x + 2, b - 9, 1.8, 1, '#86c04a'); }
  if (id === 'krona') { const g = ['#fff4b8', '#f6d870', '#e0aa40']; P.rect(x - 5, b - 4, 11, 4, g[1]); P.rect(x - 5, b - 1, 11, 1, g[2]); for (const dx of [-5, -1, 3]) { P.rect(x + dx, b - 7, 3, 3, g[1]); P.px(x + dx + 1, b - 8, g[0]); } P.rect(x - 5, b - 4, 11, 1, g[0]); P.px(x - 3, b - 2, '#e8604c'); P.px(x + 1, b - 2, '#5a90dc'); P.px(x + 4, b - 2, '#86c04a'); }
  k = RP.kontur().canvas(); hcache.set(id + kk, k);
  return k;
}
// u9: en stor eldfluga (lekvalets kort): on = bakkroppen lyser, w = vingarna uppe/nere. Mitten av kroppen vid (12, 10).
export function flySprite(on, w) {
  const key = 'fluga' + on + w;
  let k = cache.get(key);
  if (k) return k;
  const P = new Pix(26, 22);
  // vingarna (genomskinligt ljusblå med vit kant), bakom kroppen
  P.ell(9, 6 - w, 4.6, 3, '#d8ecf0'); P.ell(16, 6 - w, 4.6, 3, '#d8ecf0'); P.ell(8, 5 - w, 2.4, 1.4, '#fff8ec'); P.ell(15, 5 - w, 2.4, 1.4, '#fff8ec');
  // bakkroppen som lyser, mellankroppen och huvudet
  P.ell(17, 12, 5.4, 4.6, on ? '#fff0a0' : '#d8a030'); P.ell(16, 11, 3, 2.4, on ? '#fff8ec' : '#f6d050');
  P.ell(11, 11, 3.6, 3.4, '#a87020'); P.ell(10, 10, 1.8, 1.4, '#d8a030');
  P.ell(6, 11, 3, 3, '#74482c'); P.px(5, 10, '#a87020');
  // antennerna och benen
  P.px(4, 7, '#74482c'); P.px(3, 6, '#74482c'); P.px(6, 7, '#74482c'); P.px(6, 6, '#74482c'); P.px(5, 5, '#74482c');
  for (const x of [9, 12, 15]) P.px(x, 15, '#74482c');
  P.kontur();
  P.px(5, 11, '#2a1c1e'); P.px(4, 10, '#fff8ec');
  k = P.canvas(); cache.set(key, k);
  return k;
}
export { Pix };
