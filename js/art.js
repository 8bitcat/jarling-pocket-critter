// Jarlings grafik, ritad i kod i Drömgården-stilen (D:\GamesProjects\grafikstilar\dromgarden\README.md):
// platta ytor med ljus uppifrån vänster, ramper med 3–5 toner, sel-out-kontur i en mörkare ton av grannfärgen
// (aldrig svart), varma skuggor och gräddvitt i stället för vitt. Allt ritas i bildpunkter och förstoras bara med heltal.
//
//   creature(c, form, x, y, o)   Jarlingen: fötterna vid (x, y). o: { pose: 'idle'|'blink'|'glad'|'ata'|'sover'|'ledsen', t, scale }
//   jarArt(c, x, y, w, h, o)     glasburken med mossa, möbler, smuts och eldflugor (o.inner(c) ritar figuren innanför glaset)
//   room(c, o)                   rummet bakom: brädvägg, fönster med himmel efter klockan, hyllan
//   furn(c, id, x, y)            en möbel, fötterna vid (x, y)
//   egg(c, x, y, o)              det lysande ägget
import { rect, shadow, glow, rnd } from './gfx.js';
import { formOf } from './data.js';
import { ritaVarelse, ritaMini } from './varelse.js';
import { HANGER, ritaMobel, ritaHatt, ritaAgg, ritaFluga } from './mobler.js';
import { IKONER } from './sprites.js';
export { jarArt, jarFrost, smallJar, burkBild } from './burk.js';
export { room, skyPhase, garland, bow, easterEgg, lekBakgrund } from './rum.js';

// ---------- Jarlingen ----------
const cache = new Map();
export { bodySize } from './varelse.js';
export function creatureSprite(id, pose = 'idle', frame = 0, big = false, bar = false) {
  const key = id + pose + frame + (big ? 'B' : '') + (bar ? 'h' : '');
  let s = cache.get(key);
  if (!s) { s = ritaVarelse(id, pose, frame, big, bar); cache.set(key, s); }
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
  const s = creatureSprite(id, pose, frame, !!o.big, !!o.hatt), sc = o.scale || 1;
  const hop = (pose === 'glad' ? -Math.abs(Math.round(Math.sin(t * 9) * 3)) : 0) - Math.round(o.lift || 0);
  if (!o.noShadow) shadow(c, x, y + 1, Math.round(s.rx * 2 * sc * 0.9), Math.max(2, Math.round(3 * sc)));
  if (o.flip) { c.save(); c.translate(Math.round(x), 0); c.scale(-1, 1); c.drawImage(s.k, -s.ox * sc, Math.round(y - s.oy * sc + hop), s.w * sc, s.h * sc); c.restore(); }
  else c.drawImage(s.k, Math.round(x - s.ox * sc), Math.round(y - s.oy * sc + hop), s.w * sc, s.h * sc);
  // en mössa eller hatt från garderoben vilar på huvudet
  if (o.hatt && sc === 1) { const hk = hatSprite(o.hatt, o.big ? 1.45 : 1); c.drawImage(hk, Math.round(x - hk.mitt), Math.round(y - s.oy + s.top + hop - hk.fot + (o.big ? 6 : 4))); }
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
  if (!k) { k = ritaAgg(o.fam || 'j', crack); cache.set(key, k); }
  shadow(c, x, y + 1, 24, 5);
  glow(c, x, y - 16, 25, o.fam === 's' ? '#c8c4f0' : '#ffd0e0', 0.8 + Math.sin(t * 2) * 0.3);
  c.drawImage(k, Math.round(x - 17 + wob), Math.round(y - 37));
}

// ---------- möblerna ----------
const fcache = new Map();
// k = skalan i burken (u3): samma ritning, men koordinaterna förstoras innan de blir bildpunkter, så att varje
// bildpunkt är lika stor som allt annat (inga uppförstorade block). k = 1 i möbelrutan.
export const FURN_K = { matta: 2.6, boll: 2, sten: 2, blomma: 2.1, svampbord: 2, teleskop: 2, svampsang: 1.7, bokhylla: 1.9, tekopp: 1.7, lykta: 1.6, guldlykta: 1.6, gunga: 1.6, stjarnmobil: 1.6 };
// o: { t, big } – big = burkens skala (FURN_K), annars 1:1 (möbelrutan)
export function furn(c, id, x, y, o = {}) {
  const hangs = HANGER.includes(id), sc = o.big ? FURN_K[id] || 1 : o.k || 1;
  const stil = o.stil | 0, key = id + sc + ':' + stil;
  let k = fcache.get(key);
  if (!k) { k = ritaMobel(id, sc, stil); fcache.set(key, k); }
  const sw = hangs ? Math.round(Math.sin((o.t || 0) * 1.4) * 1) : 0;
  if (hangs) { c.drawImage(k, Math.round(x - k.width / 2 + sw), Math.round(y)); if (id === 'lykta' || id === 'guldlykta') glow(c, x + sw, y + 18 * sc, 17 * sc, '#fff0a0', 0.9); if (stil >= 3) gnistor(c, x, y + k.height * 0.55, k, o.t); return; }
  if (id !== 'matta') shadow(c, x, y, Math.round((id === 'bokhylla' ? 18 : 14) * sc), 3);
  c.drawImage(k, Math.round(x - k.width / 2), Math.round(y - k.height + 1));
  if (stil >= 3) gnistor(c, x, y - k.height * 0.42, k, o.t);
}
// möbelnivå 10: tre små gnistor som tänds i tur och ordning runt möbeln
function gnistor(c, x, y, k, t = 0) {
  for (let i = 0; i < 3; i++) {
    const u = (t * 0.9 + i / 3) % 1; if (u > 0.55) continue;
    const gx = Math.round(x + [-0.4, 0.38, 0.06][i] * k.width), gy = Math.round(y + [-0.1, 0.12, -0.36][i] * k.height), r = u < 0.12 || u > 0.42 ? 1 : 2;
    rect(c, gx, gy - r, 1, r * 2 + 1, '#fff0a0'); rect(c, gx - r, gy, r * 2 + 1, 1, '#fff0a0'); rect(c, gx, gy, 1, 1, '#fff8ec');
  }
}
// en möbel som ikon (butiken): mitten vid (x, y)
export function furnIcon(c, id, x, y, stil = 0, t = 0) {
  const hangs = HANGER.includes(id);
  if (hangs) furn(c, id, x, y - 19, { k: 1.35, stil, t }); else furn(c, id, x, y + 16, { k: id === 'bokhylla' ? 1.25 : 1.35, stil, t });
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
// en liten Jarling (12 bildpunkter) i formens färger: hyllan och små platser. Ritas 1:1, aldrig nedskalad.
export function mini(c, id, x, y) {
  let k = cache.get('mini' + id);
  if (!k) { k = ritaMini(id); cache.set('mini' + id, k); }
  c.drawImage(k, Math.round(x - k.width / 2), Math.round(y - k.height + 1));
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
  if (!k) { k = ritaHatt(id, kk); hcache.set(id + kk, k); }
  return k;
}
// u9: en stor eldfluga (lekvalets kort): on = bakkroppen lyser, w = vingarna uppe/nere. Mitten av kroppen vid (12, 10).
export function flySprite(on, w, stor = true, guld = false) {
  const key = 'fluga' + on + w + stor + guld;
  let k = cache.get(key);
  if (!k) { k = ritaFluga(on, w, stor, guld); cache.set(key, k); }
  return k;
}
export const IKONNAMN = Object.keys(IKONER);
