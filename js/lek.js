// Leken: fånga eldflugor i 30 sekunder. Eldflugorna driver runt i en stor mörk burk och blinkar; ett tryck nära en
// fångar den (+2 glimmer). Ibland kommer en guldfluga som flyger fortare (+6). Jarlingen hoppar av glädje vid varje fångst.
import { V, PAL, rect, glow, selout } from './gfx.js';
import { text } from './font.js';
import { G } from './app.js';
import { L } from './i18n.js';
import { play, music } from './sound.js';
import { iconButton } from './ui.js';
import { creature } from './art.js';
import { jar } from './state.js';

const LEN = 30;
let R = null;
export const lekNu = () => R;
export function startLek() {
  R = { t: 0, flies: [], caught: 0, gold: 0, glimmer: 0, spawn: 0, pops: [], over: false, glad: 0, nextGold: 5 + Math.random() * 4 };
  for (let i = 0; i < 5; i++) spawn(false);
  G.go('lek'); music('lek');
  G.st8('lek_start');
}
function spawn(gold) {
  const area = box();
  R.flies.push({
    x: area.x + 10 + Math.random() * (area.w - 20), y: area.y + 10 + Math.random() * (area.h * 0.7),
    a: Math.random() * 6.28, sp: gold ? 34 : 14 + Math.random() * 12, ph: Math.random() * 6.28, gold, life: gold ? 4.5 : 999,
  });
}
const box = () => ({ x: V.cx + 10, y: V.top + 54, w: V.cw - 20, h: V.H - V.top - V.bot - 120 });

export function initLekInput(cv) {
  cv.addEventListener('pointerdown', (e) => {
    if (G.screen !== 'lek' || G.modal || !R || R.over) return;
    const r = cv.getBoundingClientRect(), x = (e.clientX - r.left) * (V.W / r.width), y = (e.clientY - r.top) * (V.H / r.height);
    let best = null, bd = 16;
    for (const f of R.flies) { const d = Math.hypot(f.x - x, f.y - y); if (d < bd) { bd = d; best = f; } }
    if (!best) return;
    R.flies.splice(R.flies.indexOf(best), 1);
    const g = best.gold ? 6 : 2;
    R.caught++; R.glimmer += g; if (best.gold) R.gold++;
    R.pops.push({ x: best.x, y: best.y, t: 0, g });
    R.glad = 0.6;
    play(best.gold ? 'guldfluga' : 'fanga', 0.8, 0.9 + Math.random() * 0.25);
  });
}

export function updateLek(dt) {
  if (!R || R.over) return;
  R.t += dt; R.glad = Math.max(0, R.glad - dt);
  const area = box();
  for (const f of R.flies) {
    f.a += (Math.sin(R.t * 1.3 + f.ph) * 1.6) * dt;
    f.x += Math.cos(f.a) * f.sp * dt; f.y += Math.sin(f.a) * f.sp * dt * 0.8;
    if (f.x < area.x + 6 || f.x > area.x + area.w - 6) { f.a = Math.PI - f.a; f.x = Math.max(area.x + 6, Math.min(area.x + area.w - 6, f.x)); }
    if (f.y < area.y + 6 || f.y > area.y + area.h - 30) { f.a = -f.a; f.y = Math.max(area.y + 6, Math.min(area.y + area.h - 30, f.y)); }
    f.life -= dt;
  }
  R.flies = R.flies.filter((f) => f.life > 0);
  // alltid 4–7 vanliga eldflugor, fler mot slutet
  const want = 4 + Math.floor(R.t / 10);
  if (R.flies.filter((f) => !f.gold).length < want) spawn(false);
  if (R.t >= R.nextGold) { spawn(true); R.nextGold = R.t + 6 + Math.random() * 4; }
  for (const p of R.pops) p.t += dt;
  R.pops = R.pops.filter((p) => p.t < 0.8);
  if (R.t >= LEN) { R.over = true; G.onLekOver?.({ caught: R.caught, gold: R.gold, glimmer: R.glimmer }); }
}

export function drawLek(c) {
  const t = G.t, area = box();
  // en stor burk i skymning: varm mörklila, mossa i botten, glasets kanter
  rect(c, 0, 0, V.W, V.H, '#3e2a3c');
  for (let i = 0; i < 40; i++) { const sx = (i * 53) % V.W, sy = (i * 97) % V.H; if ((Math.floor(t * 1.2 + i) % 5)) rect(c, sx, sy, 1, 1, '#6a4a6c'); }
  rect(c, area.x - 4, area.y - 8, area.w + 8, area.h + 30, selout('#a8c8d0'));
  rect(c, area.x - 3, area.y - 7, area.w + 6, area.h + 28, '#4e3654');
  rect(c, area.x - 3, area.y - 7, 2, area.h + 28, '#a8c8d0'); rect(c, area.x + area.w + 1, area.y - 7, 2, area.h + 28, '#a8c8d0');
  const floor = area.y + area.h;
  rect(c, area.x - 1, floor - 6, area.w + 2, 26, '#4c8a36'); rect(c, area.x - 1, floor - 6, area.w + 2, 2, '#76ae44');
  for (let i = 0; i < area.w; i += 3) rect(c, area.x + i, floor - 8 - (i * 7) % 3, 2, 2 + (i * 7) % 3, i % 2 ? '#86c04a' : '#a8d65a');
  c.save(); c.globalAlpha = 0.4; rect(c, area.x + 4, area.y + 10, 3, area.h - 40, '#fff8ec'); c.restore();
  // eldflugorna
  if (R) for (const f of R.flies) {
    const on = Math.sin(t * 5 + f.ph) > -0.6, col = f.gold ? '#f6d050' : '#fff0a0';
    glow(c, f.x, f.y, f.gold ? 12 : 8, col, on ? 1.2 : 0.4);
    rect(c, f.x - 1, f.y - 1, 3, 3, f.gold ? '#d8a030' : '#a87020'); rect(c, f.x, f.y, 2, 2, on ? col : '#c8a062');
    const w = Math.floor(t * 12 + f.ph) % 2; rect(c, f.x - 2, f.y - 2 - w, 2, 1, '#fff8ec'); rect(c, f.x + 2, f.y - 2 - w, 2, 1, '#fff8ec');
  }
  // Jarlingen nere på mossan
  const J = jar();
  if (J.form) creature(c, J.form, V.W / 2, floor - 3, { pose: R?.glad > 0 ? 'glad' : 'idle', t });
  // +glimmer som stiger
  if (R) for (const p of R.pops) text(c, `+${p.g}`, p.x, p.y - 8 - p.t * 20, { align: 'c', color: p.g > 2 ? PAL.gold1 : PAL.cream0, outline: PAL.ink0 });
  // överst: tiden och fångsten
  const left = R ? Math.max(0, LEN - R.t) : LEN, bw = V.cw - 70;
  rect(c, V.cx + 8, V.top + 10, bw + 2, 9, PAL.ink0); rect(c, V.cx + 9, V.top + 11, bw, 7, '#5c3e5a');
  rect(c, V.cx + 9, V.top + 11, Math.round(bw * left / LEN), 7, left < 6 ? '#ff9ec4' : '#fff0a0'); rect(c, V.cx + 9, V.top + 11, Math.round(bw * left / LEN), 1, '#fff8ec');
  text(c, `${Math.ceil(left)}`, V.cx + 14 + bw, V.top + 11, { color: PAL.cream0, outline: PAL.ink0 });
  text(c, L(['Fireflies: {0}', 'Eldflugor: {0}'], R ? R.caught : 0), V.cx + 10, V.top + 26, { color: '#fff0a0', outline: PAL.ink0 });
  text(c, `+${R ? R.glimmer : 0}`, V.cx + V.cw - 30, V.top + 26, { align: 'r', color: PAL.gold1, outline: PAL.ink0 });
  iconButton(c, V.cx + V.cw - 28, V.top + 6, 'close', () => { if (R && !R.over) { R.over = true; G.onLekOver?.({ caught: R.caught, gold: R.gold, glimmer: R.glimmer, avbruten: true }); } }, { size: 20 });
  if (R && R.t < 2.5) text(c, L(['Tap the fireflies!', 'Tryck på eldflugorna!']), V.W / 2, area.y + area.h / 2 - 20, { align: 'c', color: PAL.cream0, outline: PAL.ink0, scale: 1 });
}
