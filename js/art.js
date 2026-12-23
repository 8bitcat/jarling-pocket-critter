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
import { ritaVarelse, ritaMini } from './varelse.js';
import { HANGER, ritaMobel, ritaHatt, ritaAgg, ritaFluga } from './mobler.js';
import { IKONER } from './sprites.js';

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
  const hangs = HANGER.includes(id), sc = o.big ? FURN_K[id] || 1 : 1;
  let k = fcache.get(id + sc);
  if (!k) { k = ritaMobel(id, sc); fcache.set(id + sc, k); }
  const sw = hangs ? Math.round(Math.sin((o.t || 0) * 1.4) * 1) : 0;
  if (hangs) { c.drawImage(k, Math.round(x - k.width / 2 + sw), Math.round(y)); if (id === 'lykta' || id === 'guldlykta') glow(c, x + sw, y + 18 * sc, 17 * sc, '#fff0a0', 0.9); return; }
  if (id !== 'matta') shadow(c, x, y, Math.round((id === 'bokhylla' ? 18 : 14) * sc), 3);
  c.drawImage(k, Math.round(x - k.width / 2), Math.round(y - k.height + 1));
}
// en möbel som ikon (butiken): mitten vid (x, y)
export function furnIcon(c, id, x, y) {
  const hangs = HANGER.includes(id);
  if (hangs) furn(c, id, x, y - 15, {}); else furn(c, id, x, y + 14, {});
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
  if (!k) { k = ritaMini(id); cache.set('mini' + id, k); }
  c.drawImage(k, Math.round(x - k.width / 2), Math.round(y - k.height + 1));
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
  const F = (slot, fx, fy) => { if (P[slot]) furn(c, P[slot], fx, fy + fall(slot), { t, big: true }); };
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
