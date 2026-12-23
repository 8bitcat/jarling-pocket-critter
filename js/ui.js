// Jarlings gränssnitt (skrivet för Jarling 18 dec 2026): tryck, rullande listor, knappar och rutor.
// Varje bildruta ritas allt om. En knapp anmäler sin yta med hit(); när fingret släpps utan att ha dragits går trycket
// till den översta ytan (den som anmäldes sist). block() gör att ytor under en öppen ruta inte längre tar emot tryck.
// Utseendet: knapparna är mjuka plattor av bär, mossa, glas, honung och trä med en mörkare «läpp» som trycks ned;
// rutorna är brädramar med pergament och en hängande träskylt med mossa som rubrik.
import { V, PAL, rect, panel, icon, selout, SHADE } from './gfx.js';
import { text, textW } from './font.js';
import { play } from './sound.js';

// ---------- tryck ----------
const finger = { nere: false, x: -1, y: -1, startX: 0, startY: 0, drog: false, lista: null };
let slapp = null;          // ett tryck som släpptes sedan förra bildrutan
let ytor = [];             // anmälda ytor i ritordning
let golv = 0;              // ytor under detta index är spärrade (block)
const listor = new Map();  // rullande listor per id: { off, fart, x, y, w, h, synlig }
const klipp = [];          // öppna klipprutor (en knapp i en rullande lista räknas bara inom listan)

const innanfor = (px, py, r) => px >= r.x && px < r.x + r.w && py >= r.y && py < r.y + r.h;
export function initInput(duk) {
  const logisk = (e) => { const b = duk.getBoundingClientRect(); return [(e.clientX - b.left) * V.W / b.width, (e.clientY - b.top) * V.H / b.height]; };
  duk.addEventListener('pointerdown', (e) => {
    const [x, y] = logisk(e);
    Object.assign(finger, { nere: true, x, y, startX: x, startY: y, drog: false, lista: null });
    for (const [id, L] of listor) if (L.synlig && innanfor(x, y, L)) { finger.lista = id; L.fart = 0; }
    try { duk.setPointerCapture(e.pointerId); } catch { /* ok */ }
    e.preventDefault();
  });
  duk.addEventListener('pointermove', (e) => {
    if (!finger.nere) return;
    const [x, y] = logisk(e), steg = y - finger.y;
    finger.x = x; finger.y = y;
    if (!finger.drog && Math.abs(x - finger.startX) + Math.abs(y - finger.startY) > 5) finger.drog = true;
    const L = finger.drog && finger.lista ? listor.get(finger.lista) : null;
    if (L) { L.off -= steg; L.fart = -steg; }
  });
  duk.addEventListener('pointerup', () => { if (finger.nere && !finger.drog) slapp = { x: finger.x, y: finger.y }; finger.nere = false; });
  duk.addEventListener('pointercancel', () => { finger.nere = false; });
}
// s4: fingrets läge (klappa och kittla Jarlingen)
export const fingerNu = () => finger;
// början av varje bildruta: inga ytor, inga synliga listor
export function begin() { ytor = []; golv = 0; listor.forEach((L) => { L.synlig = false; }); }
// anmäler en tryckyta; → true medan fingret hålls på den (knappen ritas nedtryckt)
export function hit(x, y, w, h, fn, o = {}) {
  ytor.push({ x, y, w, h, fn, tyst: !!o.quiet, inom: klipp.length ? klipp[klipp.length - 1] : null });
  return finger.nere && !finger.drog && innanfor(finger.x, finger.y, { x, y, w, h });
}
export function block() { golv = ytor.length; }
// slutet av varje bildruta: trycket går till översta ytan som täcker det. → true om någon yta tog det
export function end() {
  const t = slapp; slapp = null;
  if (!t) return false;
  for (let i = ytor.length - 1; i >= golv; i--) {
    const Y = ytor[i];
    if (!innanfor(t.x, t.y, Y) || (Y.inom && !innanfor(t.x, t.y, Y.inom))) continue;
    if (!Y.tyst) play('klick');
    if (Y.fn) Y.fn(t);
    return true;
  }
  return false;
}

// ---------- rullande listor ----------
// → hur långt listan är rullad; rita innehållet förskjutet med det och avsluta med endScroll()
export function scroll(c, id, x, y, w, h, innehall) {
  const L = listor.get(id) || { off: 0, fart: 0 };
  listor.set(id, Object.assign(L, { x, y, w, h, synlig: true }));
  const langst = Math.max(0, innehall - h);
  if (finger.lista !== id || !finger.nere) { L.off += L.fart; L.fart = Math.abs(L.fart) < 0.1 ? 0 : L.fart * 0.92; }
  L.off = Math.min(langst, Math.max(0, L.off));
  c.save(); c.beginPath(); c.rect(Math.round(x), Math.round(y), Math.round(w), Math.round(h)); c.clip();
  klipp.push({ x, y, w, h });
  if (langst > 0) {   // en tunn rullningslist längs högerkanten
    const lh = Math.max(8, Math.round((h * h) / innehall));
    rect(c, x + w - 2, y + Math.round(((h - lh) * L.off) / langst), 2, lh, 'rgba(124,74,42,0.6)');
  }
  return Math.round(L.off);
}
export function endScroll(c) { klipp.pop(); c.restore(); }

// ---------- knappar ----------
// Varje sort: ljus överkant, yta, läpp (underkant), kontur, textfärg och en liten egen detalj.
const PLATTOR = {
  red: { ljus: '#ffd0e0', yta: '#ff9ec4', lapp: '#e070a0', bild: 'bar' },       // bär: huvudknappen
  green: { ljus: PAL.grn0, yta: PAL.grn1, lapp: PAL.grn3, bild: 'mossa' },      // mossa
  sky: { ljus: '#eef8ff', yta: '#c8e4f4', lapp: '#8cb8d8', bild: 'glas', text: PAL.ink1 },
  brass: { ljus: PAL.gold0, yta: PAL.gold1, lapp: PAL.gold2, text: PAL.ink1 },  // honung
  stone: { ljus: PAL.tra1, yta: PAL.tra2, lapp: PAL.tra3, bild: 'nitar', text: PAL.cream0, ram: true },
  cream: { ljus: PAL.cream0, yta: PAL.cream, lapp: PAL.cream3, kant: PAL.tra4, text: PAL.ink1 },
  dark: { ljus: PAL.st2, yta: PAL.st3, lapp: PAL.st4, text: PAL.st1 },          // avstängd
};
const kantAv = (P) => P.kant || selout(P.lapp);
function detalj(c, P, x, y, w, h) {
  if (P.bild === 'mossa') for (let i = x + 3; i < x + w - 3; i += 5) { rect(c, i, y - 1, 2, 2, PAL.grn0); rect(c, i + 2, y, 1, 1, PAL.grn2); }
  else if (P.bild === 'glas') { rect(c, x + 3, y + 3, 2, h - 9, '#fff8ec'); rect(c, x + w - 6, y + 3, 1, 3, '#fff8ec'); }
  else if (P.bild === 'bar' && h >= 18) { rect(c, x + w - 6, y + 2, 2, 2, '#fff8ec'); rect(c, x + w - 8, y + 4, 1, 1, '#ffd0e0'); }
  else if (P.bild === 'nitar' && h >= 18) for (const nx of [x + 3, x + w - 5]) { rect(c, nx, y + 3, 2, 2, PAL.gold3); rect(c, nx, y + 3, 1, 1, PAL.gold0); }
}
// o: kind, icon, disabled (+ onDisabled), quiet, noDeco, dot
export function button(c, x, y, w, h, label, fn, o = {}) {
  [x, y, w, h] = [x, y, w, h].map(Math.round);
  const av = !!o.disabled, P = PLATTOR[av ? 'dark' : o.kind || 'brass'], kant = kantAv(P);
  const nere = hit(x, y - 2, w, h + 2, av ? o.onDisabled || null : fn, { quiet: o.quiet || (av && !o.onDisabled) }) && !av;
  const d = nere ? 2 : 0;
  if (!nere) rect(c, x + 2, y + h - 1, w - 2, 2, SHADE);
  rect(c, x + 1, y + d, w - 2, h - d - 1, kant); rect(c, x, y + d + 1, w, h - d - 3, kant);
  rect(c, x + 1, y + d + 1, w - 2, h - d - 3, P.yta);
  rect(c, x + 2, y + d + 1, w - 4, 1, P.ljus); rect(c, x + 1, y + d + 2, 1, h - d - 6, P.ljus);
  if (!nere) rect(c, x + 1, y + h - 4, w - 2, 2, P.lapp);
  if (!av && !(o.noDeco && P.bild !== 'glas')) detalj(c, P, x, y + d, w, h);
  // ikon och text centrerade tillsammans
  const ikonB = o.icon ? (label ? 20 : 16) : 0, x0 = x + Math.round((w - textW(label) - ikonB) / 2);
  if (o.icon) icon(c, o.icon, x0, y + d + Math.round((h - 16) / 2));
  if (label) text(c, label, x0 + (o.icon ? 20 : 0), y + d + Math.round((h - 8) / 2), { color: av ? PAL.st1 : P.text || PAL.ink0, outline: !av && P.ram ? kant : null });
  if (o.dot) dot(c, x + w - 5, y - 2);
}
// röd prick: något nytt finns bakom knappen
export function dot(c, x, y) {
  const k = selout(PAL.red2);
  rect(c, x, y + 1, 6, 4, k); rect(c, x + 1, y, 4, 6, k);
  rect(c, x + 1, y + 1, 4, 4, PAL.red1); rect(c, x + 1, y + 1, 2, 1, PAL.red0); rect(c, x + 4, y + 3, 1, 2, PAL.red2);
}
// rund ikonknapp, en liten glasbubbla (on = rosa bär, kind 'stone' = trä). o: size, on, kind, dot, badge
const BUBBLOR = { glas: ['#eef8ff', '#c8e4f4', '#8cb8d8'], bar: ['#ffd0e0', '#ff9ec4', '#e070a0'], tra: [PAL.tra0, PAL.tra1, PAL.tra2] };
export function iconButton(c, x, y, name, fn, o = {}) {
  x = Math.round(x); y = Math.round(y);
  const s = o.size || 22, [ljus, yta, lapp] = BUBBLOR[o.on ? 'bar' : o.kind === 'stone' ? 'tra' : 'glas'], kant = selout(lapp);
  const nere = hit(x - 3, y - 3, s + 6, s + 6, fn), d = nere ? 1 : 0;
  if (!nere) rect(c, x + 2, y + s - 1, s - 2, 2, SHADE);
  // en rundad ruta: tre lager kontur, sedan ytan
  for (const [a, b] of [[2, 0], [0, 2], [1, 1]]) rect(c, x + a, y + b + d, s - 2 * a, s - 1 - (a === 0 ? 4 : b === 1 ? 2 : 0), kant);
  rect(c, x + 2, y + d + 1, s - 4, s - 3, yta); rect(c, x + 1, y + d + 2, s - 2, s - 5, yta);
  if (!nere) { rect(c, x + 2, y + s - 4, s - 4, 2, lapp); rect(c, x + 1, y + s - 5, 1, 2, lapp); rect(c, x + s - 2, y + s - 5, 1, 2, lapp); }
  rect(c, x + 3, y + d + 1, s - 6, 1, ljus); rect(c, x + 1, y + d + 3, 1, s - 8, ljus);
  icon(c, name, x + ((s - 16) >> 1), y + d + ((s - 16) >> 1));
  if (o.dot) dot(c, x + s - 5, y - 2);
  if (o.badge != null) {
    const b = String(o.badge), bw = textW(b);
    rect(c, x + s - bw - 3, y + s - 9, bw + 4, 9, PAL.tra4); rect(c, x + s - bw - 2, y + s - 8, bw + 2, 7, PAL.cream);
    text(c, b, x + s - bw - 1, y + s - 8, { color: PAL.red2 });
  }
}

// ---------- rutor ----------
// rubriken: en träskylt som hänger i två snören, med mosstuvor och en blomma på ovankanten
function skylt(c, mitt, y, rubrik) {
  const w = textW(rubrik) + 18, x = Math.round(mitt - w / 2), kant = selout(PAL.tra3);
  for (const sx of [x + 4, x + w - 5]) rect(c, sx, y - 6, 1, 7, PAL.tra4);
  rect(c, x + 2, y + 14, w - 2, 2, SHADE);
  rect(c, x, y + 1, w, 12, kant); rect(c, x + 1, y, w - 2, 14, kant);
  rect(c, x + 1, y + 1, w - 2, 12, PAL.tra1);
  rect(c, x + 2, y + 1, w - 4, 1, PAL.tra0); rect(c, x + 1, y + 2, 1, 10, PAL.tra0);
  rect(c, x + 2, y + 12, w - 4, 1, PAL.tra3); rect(c, x + 2, y + 7, w - 4, 1, PAL.tra2);
  for (let m = x + 3; m < x + w - 6; m += 7) { rect(c, m, y - 1, 3, 2, PAL.grn1); rect(c, m + 1, y - 2, 1, 1, PAL.grn0); }
  rect(c, x + w - 8, y - 2, 2, 2, '#ff9ec4');
  text(c, rubrik, mitt, y + 3, { align: 'c', color: PAL.cream0, outline: kant });
}
// slöja över spelet och en brädram med pergament i mitten. Tryck utanför stänger (onClose). → innehållets yta
export function modal(c, w, h, title, onClose) {
  rect(c, 0, 0, V.W, V.H, 'rgba(42,28,30,0.62)');
  block();
  hit(0, 0, V.W, V.H, onClose || null, { quiet: true });
  w = Math.min(w, V.cw - 8); h = Math.min(h, V.H - V.top - V.bot - 20);
  const x = Math.round((V.W - w) / 2), y = Math.round(V.top + 4 + (V.H - V.top - V.bot - h) / 2);
  hit(x, y, w, h, null, { quiet: true });   // trycket i rutan ska inte stänga den
  panel(c, x, y, w, h, 'stone');
  // pergamentet: mörk fals, gräddvit yta, ljus kant uppe/vänster och nere
  rect(c, x + 5, y + 12, w - 10, h - 17, PAL.tra4);
  rect(c, x + 6, y + 13, w - 12, h - 19, PAL.cream);
  rect(c, x + 6, y + 13, w - 12, 1, PAL.cream2); rect(c, x + 6, y + 13, 1, h - 19, PAL.cream2); rect(c, x + 6, y + h - 7, w - 12, 1, PAL.cream0);
  if (title) skylt(c, V.W / 2, y - 7, title);
  if (onClose) iconButton(c, x + w - 19, y - 10, 'close', onClose, { size: 22, on: true });
  return { x: x + 9, y: y + 17, w: w - 18, h: h - 23 };
}
