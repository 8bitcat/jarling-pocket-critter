// Gränssnittets grund: tryck, rullning och knappar. Allt ritas om varje bildruta; varje knapp anmäler sin yta
// med hit(), och ett tryck går till den yta som anmäldes sist (överst). block() spärrar allt under en ruta.
// Utseendet (Jarling): knapparna är mjuka plattor av bär (rosa), mossa (grön med tuvor på ovansidan), glas (ljusblå
// med en glansstrimma) och trä; rutorna är träramar med pergament och en liten hängande träskylt med mossa som rubrik.
import { V, PAL, rect, panel, icon, rivet, pennant, selout, SHADE, VEIL } from './gfx.js';
import { text, textW } from './font.js';
import { play } from './sound.js';

const P = { x: -1, y: -1, down: false, sx: 0, sy: 0, moved: false, tap: null, scrollId: null, t0: 0 };
let hits = [], barrier = 0;
const scrolls = new Map();

export function initInput(cv) {
  const pos = (e) => { const r = cv.getBoundingClientRect(); return { x: (e.clientX - r.left) * (V.W / r.width), y: (e.clientY - r.top) * (V.H / r.height) }; };
  cv.addEventListener('pointerdown', (e) => { const p = pos(e); Object.assign(P, { x: p.x, y: p.y, sx: p.x, sy: p.y, down: true, moved: false, scrollId: null, t0: performance.now() });
    for (const [id, s] of scrolls) if (s.live && p.x >= s.x && p.x < s.x + s.w && p.y >= s.y && p.y < s.y + s.h) { P.scrollId = id; s.v = 0; }
    try { cv.setPointerCapture(e.pointerId); } catch { /* ok */ } e.preventDefault(); });
  cv.addEventListener('pointermove', (e) => { if (!P.down) return; const p = pos(e), dy = p.y - P.y; P.x = p.x; P.y = p.y;
    if (Math.abs(p.x - P.sx) + Math.abs(p.y - P.sy) > 5) P.moved = true;
    const s = P.scrollId && scrolls.get(P.scrollId);
    if (s && P.moved) { s.off -= dy; s.v = -dy; } });
  const up = () => { if (!P.down) return; P.down = false; if (!P.moved) P.tap = { x: P.x, y: P.y }; };
  cv.addEventListener('pointerup', up); cv.addEventListener('pointercancel', () => { P.down = false; });
}
export const pointer = P;
export function begin() { hits = []; barrier = 0; for (const s of scrolls.values()) s.live = false; }
export function hit(x, y, w, h, fn, o = {}) {
  hits.push({ x, y, w, h, fn, clip: clipStack[clipStack.length - 1] || null, quiet: o.quiet });
  return P.down && !P.moved && inside(P.x, P.y, x, y, w, h);
}
const inside = (px, py, x, y, w, h) => px >= x && px < x + w && py >= y && py < y + h;
export function block() { barrier = hits.length; }
// tryck som inte träffade någon knapp (spelet använder det för hopp): → true om trycket togs av en knapp
export function end() {
  const tp = P.tap; P.tap = null;
  if (window.__prov && window.__kb) window.__kb.hits = hits.slice(barrier).map((h) => ({ x: h.x, y: h.y, w: h.w, h: h.h }));
  if (!tp) return false;
  for (let i = hits.length - 1; i >= barrier; i--) {
    const h = hits[i];
    if (!inside(tp.x, tp.y, h.x, h.y, h.w, h.h)) continue;
    if (h.clip && !inside(tp.x, tp.y, h.clip.x, h.clip.y, h.clip.w, h.clip.h)) continue;
    if (!h.quiet) play('klick');
    h.fn?.(tp);
    return true;
  }
  return false;
}
// ligger punkten på någon anmäld knapp? (spelet frågar innan ett tryck blir ett hopp)
export const onButton = (x, y) => hits.some((h, i) => i >= barrier && h.fn && inside(x, y, h.x, h.y, h.w, h.h));

const clipStack = [];
export function scroll(c, id, x, y, w, h, contentH) {
  let s = scrolls.get(id);
  if (!s) { s = { off: 0, v: 0 }; scrolls.set(id, s); }
  Object.assign(s, { x, y, w, h, live: true });
  const max = Math.max(0, contentH - h);
  if (!(P.down && P.scrollId === id)) { s.off += s.v; s.v *= 0.92; if (Math.abs(s.v) < 0.1) s.v = 0; }
  s.off = Math.max(0, Math.min(max, s.off));
  c.save(); c.beginPath(); c.rect(Math.round(x), Math.round(y), Math.round(w), Math.round(h)); c.clip();
  clipStack.push({ x, y, w, h });
  if (max > 0) { const bh = Math.max(8, Math.round(h * h / contentH)); rect(c, x + w - 2, y + Math.round((h - bh) * s.off / max), 2, bh, 'rgba(124,74,42,0.6)'); }
  return Math.round(s.off);
}
export function endScroll(c) { clipStack.pop(); c.restore(); }
export function resetScroll(id) { scrolls.delete(id); }
export function scrollTo(id, off) { const s = scrolls.get(id) || { off: 0, v: 0 }; s.off = off; scrolls.set(id, s); }

// knapptyper: red (bär, huvudknapp), green (mossa), sky (glas), brass (honung), stone (trä), cream, dark
// Alla är rundade plattor med en «läpp» (mörkare underkant) som försvinner när man trycker. Konturen är sel-out.
const KINDS = {
  red: { top: '#ffd0e0', mid: '#ff9ec4', low: '#e070a0', edge: selout('#e070a0'), ink: PAL.ink0, berry: true },
  brass: { top: PAL.gold0, mid: PAL.gold1, low: PAL.gold2, edge: selout(PAL.gold2), ink: PAL.ink1 },
  sky: { top: '#eef8ff', mid: '#c8e4f4', low: '#8cb8d8', edge: selout('#8cb8d8'), ink: PAL.ink1, glass: true },
  stone: { top: PAL.tra1, mid: PAL.tra2, low: PAL.tra3, edge: selout(PAL.tra3), ink: PAL.cream0, out: selout(PAL.tra3), plate: true },
  cream: { top: PAL.cream0, mid: PAL.cream, low: PAL.cream3, edge: PAL.tra4, ink: PAL.ink1 },
  green: { top: PAL.grn0, mid: PAL.grn1, low: PAL.grn3, edge: selout(PAL.grn3), ink: PAL.ink0, moss: true },
  dark: { top: PAL.st2, mid: PAL.st3, low: PAL.st4, edge: selout(PAL.st4), ink: PAL.st1 },
};
export function button(c, x, y, w, h, label, fn, o = {}) {
  x = Math.round(x); y = Math.round(y); w = Math.round(w); h = Math.round(h);
  const K = KINDS[o.disabled ? 'dark' : o.kind || 'brass'];
  const down = hit(x, y - 2, w, h + 2, o.disabled ? o.onDisabled || null : fn, { quiet: o.quiet || (o.disabled && !o.onDisabled) }) && !o.disabled;
  const dy = down ? 2 : 0;
  if (!down) rect(c, x + 2, y + h - 1, w - 2, 2, SHADE);
  rect(c, x + 1, y + dy, w - 2, h - 1 - dy, K.edge); rect(c, x, y + 1 + dy, w, h - 3 - dy, K.edge);
  rect(c, x + 1, y + 1 + dy, w - 2, h - 3 - dy, K.mid);
  rect(c, x + 2, y + 1 + dy, w - 4, 1, K.top); rect(c, x + 1, y + 2 + dy, 1, h - 6 - dy, K.top);
  if (!down) rect(c, x + 1, y + h - 4, w - 2, 2, K.low);
  if (K.moss && !o.disabled && !o.noDeco) {   // mosstuvor längs ovankanten
    for (let i = x + 3; i < x + w - 3; i += 5) { rect(c, i, y - 1 + dy, 2, 2, PAL.grn0); rect(c, i + 2, y + dy, 1, 1, PAL.grn2); }
  }
  if (K.glass && !o.disabled) { rect(c, x + 3, y + 3 + dy, 2, h - 9, '#fff8ec'); rect(c, x + w - 6, y + 3 + dy, 1, 3, '#fff8ec'); }
  if (K.berry && !o.disabled && !o.noDeco && h >= 18) { rect(c, x + w - 6, y + 2 + dy, 2, 2, '#fff8ec'); rect(c, x + w - 8, y + 4 + dy, 1, 1, '#ffd0e0'); }
  if (K.plate && !o.disabled && h >= 18 && !o.noDeco) { rivet(c, x + 3, y + 3 + dy); rivet(c, x + w - 5, y + 3 + dy); }
  const tw = textW(label) + (o.icon ? (label ? 18 : 16) : 0), tx = x + Math.round((w - tw) / 2), ty = y + Math.round((h - 8) / 2) + dy;
  if (o.icon) icon(c, o.icon, tx, y + Math.round((h - 16) / 2) + dy);
  if (label) text(c, label, tx + (o.icon ? 18 : 0), ty, { color: o.disabled ? PAL.st1 : K.ink, outline: o.disabled ? null : K.out });
  if (o.dot) dot(c, x + w - 5, y - 2);
}
export function dot(c, x, y) { const e = selout(PAL.red2); rect(c, x + 1, y, 4, 6, e); rect(c, x, y + 1, 6, 4, e); rect(c, x + 1, y + 1, 4, 4, PAL.red1); rect(c, x + 1, y + 1, 2, 1, PAL.red0); rect(c, x + 4, y + 3, 1, 2, PAL.red2); }
// rund ikonknapp: en liten glasbubbla (on = rosa, stone = trä)
export function iconButton(c, x, y, name, fn, o = {}) {
  x = Math.round(x); y = Math.round(y);
  const s = o.size || 22, down = hit(x - 3, y - 3, s + 6, s + 6, fn), dy = down ? 1 : 0;
  const fill = o.on ? '#ff9ec4' : o.kind === 'stone' ? PAL.tra1 : '#c8e4f4', hi = o.on ? '#ffd0e0' : o.kind === 'stone' ? PAL.tra0 : '#eef8ff';
  const low = o.on ? '#e070a0' : o.kind === 'stone' ? PAL.tra2 : '#8cb8d8', e = selout(low);
  if (!down) rect(c, x + 2, y + s - 1, s - 2, 2, SHADE);
  rect(c, x + 2, y + dy, s - 4, s - 1, e); rect(c, x, y + 2 + dy, s, s - 5, e); rect(c, x + 1, y + 1 + dy, s - 2, s - 3, e);
  rect(c, x + 2, y + 1 + dy, s - 4, s - 3, fill); rect(c, x + 1, y + 2 + dy, s - 2, s - 5, fill);
  if (!down) { rect(c, x + 2, y + s - 4, s - 4, 2, low); rect(c, x + 1, y + s - 5, 1, 2, low); rect(c, x + s - 2, y + s - 5, 1, 2, low); }
  rect(c, x + 3, y + 1 + dy, s - 6, 1, hi); rect(c, x + 1, y + 3 + dy, 1, s - 8, hi);
  icon(c, name, x + ((s - 16) >> 1), y + ((s - 16) >> 1) + dy);
  if (o.dot) dot(c, x + s - 5, y - 2);
  if (o.badge != null) { const tw = textW(String(o.badge)); rect(c, x + s - tw - 3, y + s - 9, tw + 4, 9, PAL.tra4); rect(c, x + s - tw - 2, y + s - 8, tw + 2, 7, PAL.cream); text(c, String(o.badge), x + s - tw - 1, y + s - 8, { color: PAL.red2 }); }
}
// mörk slöja + centrerad stenram med pergament. → { x, y, w, h } för innehållet
export function modal(c, w, h, title, onClose, kind = 'stone') {
  rect(c, 0, 0, V.W, V.H, VEIL);
  block();
  hit(0, 0, V.W, V.H, onClose || null, { quiet: true });
  w = Math.min(w, V.cw - 8); h = Math.min(h, V.H - V.top - V.bot - 20);
  const x = Math.round((V.W - w) / 2), y = Math.round(V.top + 4 + (V.H - V.top - V.bot - h) / 2);
  hit(x, y, w, h, null, { quiet: true });
  panel(c, x, y, w, h, kind);
  if (kind === 'stone') { rect(c, x + 5, y + 12, w - 10, h - 17, PAL.tra4); rect(c, x + 6, y + 13, w - 12, h - 19, PAL.cream); rect(c, x + 6, y + 13, w - 12, 1, PAL.cream2); rect(c, x + 6, y + 13, 1, h - 19, PAL.cream2); rect(c, x + 6, y + h - 7, w - 12, 1, PAL.cream0); }
  if (title) pennant(c, V.W / 2, y - 7, title);
  if (onClose) iconButton(c, x + w - 19, y - 10, 'close', onClose, { size: 22, on: true });
  return kind === 'stone' ? { x: x + 9, y: y + 17, w: w - 18, h: h - 23 } : { x: x + 6, y: y + 12, w: w - 12, h: h - 18 };
}
