// Leken, två sorter i 30 sekunder och en utan klocka:
//   'flugor'  fånga eldflugor som driver runt i en stor mörk burk (+2 glimmer, guldflugan +6). I vinterveckan
//             singlar också snöflingor ned (+4, och dagens snöflingeönskan).
//   'bubbel'  bubblor i fyra färger stiger från mossan; tryck på dem som har samma färg som Jarlingens hjärta (+2).
//             En bubbla i fel färg spricker utan glimmer.
//   'par'     tolv kort med sex par av möbler och former man har hittat (+4 per par). Ingen tid och inga avdrag.
// Jarlingen hoppar mot varje fångst. Alla räknas som «leka» (omsorgen, önskemålet och omsorgsdagen).
import { V, PAL, rect, glow, selout } from './gfx.js';
import { text, textW } from './font.js';
import { G } from './app.js';
import { L } from './i18n.js';
import { play, music } from './sound.js';
import { iconButton } from './ui.js';
import { creature, sparkle, furnIcon } from './art.js';
import { S, jar, winter } from './state.js';
import { formOf, FURN } from './data.js';

const LEN = 30;
const BUB = ['#ff9ec4', '#a8d65a', '#a8e4f0', '#f6d050'];
const BUB_NAMN = [['Pop the pink ones', 'Spräck de rosa'], ['Pop the green ones', 'Spräck de gröna'], ['Pop the blue ones', 'Spräck de blå'], ['Pop the yellow ones', 'Spräck de gula']];
// ett hjärta på 11×9 bildpunkter med kontur och ljus kant (skylten i bubbelleken)
const HJ = ['.##...##.', '####.####', '#########', '#########', '.#######.', '..#####..', '...###...', '....#....'];
function bigHeart(c, x, y, col) {
  const k = selout(col);
  HJ.forEach((row, j) => { for (let i = 0; i < row.length; i++) if (row[i] === '#') { for (const [dx, dy] of [[-1, 0], [1, 0], [0, -1], [0, 1]]) { const r2 = HJ[j + dy], ch = r2 ? r2[i + dx] : '.'; if (ch !== '#') rect(c, x + 1 + i + dx, y + j + dy, 1, 1, k); } } });
  HJ.forEach((row, j) => { for (let i = 0; i < row.length; i++) if (row[i] === '#') rect(c, x + 1 + i, y + j, 1, 1, j < 2 || (j < 4 && i < 2) ? '#fff8ec' : col); });
}
let R = null;
export const lekNu = () => R;
export function startLek(mode = 'flugor') {
  const J = jar();
  R = { mode, t: 0, flies: [], bubs: [], snow: [], caught: 0, gold: 0, snowN: 0, glimmer: 0, pops: [], over: false, glad: 0, puffs: [], nextGold: 5 + Math.random() * 4, nextSnow: 3, nextBub: 0, jx: 0, jt: -9, heart: formOf(J.form)?.hjarta || '#ff9ec4', miss: 0 };
  if (mode === 'flugor') for (let i = 0; i < 5; i++) spawn(false);
  // a8: bubbelleken börjar med fyra bubblor utspridda i burken
  if (mode === 'bubbel') { const a = box(); for (let i = 0; i < 4; i++) spawnBub(a.y + 50 + (i / 3) * (a.h - 90) + Math.random() * 14); R.nextBub = 1.2; }
  if (mode === 'par') R.kort = blanda();
  G.go('lek'); music('lek');
  G.st8(mode === 'par' ? 'par_start' : mode === 'bubbel' ? 'bubbel_start' : 'lek_start');
}
// paren: högst två former man har hittat, resten möbler; tolv kort i slumpad ordning
const blandad = (a) => { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
function blanda() {
  const former = blandad(Object.keys(S.forms).filter((f) => formOf(f).id === f)).slice(0, 2).map((id) => ({ form: id }));
  const sex = [...former, ...blandad(FURN.filter((f) => !f.only)).slice(0, 6 - former.length).map((f) => ({ mobel: f.id }))];
  return blandad(sex.flatMap((s, i) => [{ ...s, par: i, upp: false, klar: false, t: -9 }, { ...s, par: i, upp: false, klar: false, t: -9 }]));
}
export function kortRuta(i) { const a = box(), kw = Math.min(62, Math.floor((a.w - 24) / 3)), kh = Math.min(60, Math.floor((a.h - 92) / 4)), x0 = Math.round(V.W / 2 - (kw * 3 + 12) / 2); return { x: x0 + (i % 3) * (kw + 6), y: a.y + 22 + Math.floor(i / 3) * (kh + 5), w: kw, h: kh }; }
function vandKort(x, y) {
  if (R.vanta) return;   // två olika kort ligger uppe en stund
  const i = R.kort.findIndex((k, n) => { const q = kortRuta(n); return !k.klar && !k.upp && x >= q.x - 2 && x < q.x + q.w + 3 && y >= q.y - 2 && y < q.y + q.h + 3; });
  if (i < 0) return;
  const k = R.kort[i], forra = R.kort.find((q) => q.upp && !q.klar);
  k.upp = true; k.t = R.t; play('klick', 0.8);
  if (!forra) return;
  if (forra.par === k.par) { k.klar = forra.klar = true; R.caught++; R.glimmer += 4; const q = kortRuta(i); catchAt(q.x + q.w / 2, q.y + q.h / 2, 4); play('fanga', 0.8, 0.9 + R.caught * 0.06); if (R.caught >= 6) { R.slutT = R.t + 1; play('glitter'); } }
  else R.vanta = R.t + 0.9;
}
function spawn(gold) {
  const area = box();
  R.flies.push({
    x: area.x + 10 + Math.random() * (area.w - 20), y: area.y + 10 + Math.random() * (area.h * 0.7),
    a: Math.random() * 6.28, sp: gold ? 34 : 14 + Math.random() * 12, ph: Math.random() * 6.28, gold, life: gold ? 4.5 : 999,
  });
}
// bubblans färg: varannan har hjärtats färg, så att det alltid finns något att trycka på
// (minst två med hjärtats färg finns alltid i burken)
function spawnBub(y) {
  const area = box(), hc = nearest(R.heart), right = R.bubs.filter((b) => b.col === hc).length < 2 || Math.random() < 0.45;
  const others = BUB.filter((c) => c !== hc);
  R.bubs.push({ x: area.x + 14 + Math.random() * (area.w - 28), y: y ?? area.y + area.h - 8, r: 7 + Math.floor(Math.random() * 3), sp: 18 + Math.random() * 10 + R.t * 0.4, ph: Math.random() * 6.28, col: right ? hc : others[Math.floor(Math.random() * others.length)] });
}
// a8: en puff i bubblans färg (droppar som flyger ut och en ring som vidgas)
const puff = (b, liten) => R.puffs.push({ x: b.x, y: b.y, r: b.r, col: b.col, t: 0, liten });
// hjärtats färg avrundad till närmaste bubbelfärg
function nearest(hex) {
  const p = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16)), a = p(hex);
  let best = BUB[0], bd = 1e9;
  for (const c of BUB) { const b = p(c), d = (a[0] - b[0]) ** 2 + (a[1] - b[1]) ** 2 + (a[2] - b[2]) ** 2; if (d < bd) { bd = d; best = c; } }
  return best;
}
const box = () => ({ x: V.cx + 10, y: V.top + 54, w: V.cw - 20, h: V.H - V.top - V.bot - 120 });
const catchAt = (x, y, g) => { R.pops.push({ x, y, t: 0, g }); R.glad = 0.6; R.jx = x; R.jt = R.t; };

export function initLekInput(cv) {
  cv.addEventListener('pointerdown', (e) => {
    if (G.screen !== 'lek' || G.modal || !R || R.over) return;
    const r = cv.getBoundingClientRect(), x = (e.clientX - r.left) * (V.W / r.width), y = (e.clientY - r.top) * (V.H / r.height);
    if (y < V.top + 36) return;   // överst: stäng-knappen
    if (R.mode === 'par') { vandKort(x, y); return; }
    if (R.mode === 'bubbel') {
      let best = null, bd = 99;
      for (const b of R.bubs) { const d = Math.hypot(b.x - x, b.y - y); if (d < b.r + 7 && d < bd) { bd = d; best = b; } }
      if (!best) return;
      R.bubs.splice(R.bubs.indexOf(best), 1); puff(best, false);
      if (best.col === nearest(R.heart)) { R.caught++; R.glimmer += 2; catchAt(best.x, best.y, 2); play('fanga', 0.8, 1.1 + Math.random() * 0.25); }
      else { R.miss++; R.pops.push({ x: best.x, y: best.y, t: 0, g: 0 }); play('glas', 0.5, 1.3); }
      return;
    }
    let best = null, bd = 20, kind = 'fly';
    for (const f of R.flies) { const d = Math.hypot(f.x - x, f.y - y); if (d < bd) { bd = d; best = f; kind = 'fly'; } }
    for (const s of R.snow) { const d = Math.hypot(s.x - x, s.y - y); if (d < bd) { bd = d; best = s; kind = 'snow'; } }
    if (!best) return;
    if (kind === 'snow') { R.snow.splice(R.snow.indexOf(best), 1); R.snowN++; R.glimmer += 4; catchAt(best.x, best.y, 4); play('glitter', 0.7, 1.2); return; }
    R.flies.splice(R.flies.indexOf(best), 1);
    const g = best.gold ? 6 : 2;
    R.caught++; R.glimmer += g; if (best.gold) R.gold++;
    catchAt(best.x, best.y, g);
    play(best.gold ? 'guldfluga' : 'fanga', 0.8, 0.9 + Math.random() * 0.25);
  });
}

const over = (avbruten) => { R.over = true; G.onLekOver?.({ caught: R.caught, gold: R.gold, glimmer: R.glimmer, snow: R.snowN, bubbel: R.mode === 'bubbel', par: R.mode === 'par', avbruten }); };
export function updateLek(dt) {
  if (!R || R.over) return;
  R.t += dt; R.glad = Math.max(0, R.glad - dt);
  const area = box();
  if (R.mode === 'par') {
    if (R.vanta && R.t >= R.vanta) { R.vanta = 0; for (const k of R.kort) if (k.upp && !k.klar) { k.upp = false; k.t = R.t; } }
  } else if (R.mode === 'bubbel') {
    for (const b of R.bubs) { b.y -= b.sp * dt; b.x += Math.sin(R.t * 2 + b.ph) * 8 * dt; }
    // a8: bubblorna stiger hela vägen upp till halsen och spricker där med en liten puff
    for (const b of R.bubs) if (b.y < area.y + b.r - 2) puff(b, true);
    R.bubs = R.bubs.filter((b) => b.y >= area.y + b.r - 2);
    // 5–7 bubblor åt gången (fler mot slutet), en ny i taget
    const want = Math.min(7, 5 + Math.floor(R.t / 12));
    if (R.bubs.length < want && R.t >= R.nextBub) { spawnBub(); R.nextBub = R.t + 0.45; }
  } else {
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
    // vinterveckan: en snöflinga singlar ned då och då
    if (winter() && R.t >= R.nextSnow) { R.snow.push({ x: area.x + 14 + Math.random() * (area.w - 28), y: area.y + 4, ph: Math.random() * 6.28 }); R.nextSnow = R.t + 4 + Math.random() * 3; }
    for (const s of R.snow) { s.y += 12 * dt; s.x += Math.sin(R.t * 1.5 + s.ph) * 10 * dt; }
    R.snow = R.snow.filter((s) => s.y < area.y + area.h - 20);
  }
  for (const p of R.pops) p.t += dt;
  R.pops = R.pops.filter((p) => p.t < 0.8);
  for (const p of R.puffs) p.t += dt;
  R.puffs = R.puffs.filter((p) => p.t < (p.liten ? 0.4 : 0.55));
  if (R.mode === 'par' ? R.slutT && R.t >= R.slutT : R.t >= LEN) over(false);
}

export function drawLek(c) {
  const t = G.t, area = box(), bub = R?.mode === 'bubbel', par = R?.mode === 'par';
  // en stor burk i skymning: varm mörklila, mossa i botten, glasets kanter, halsen och locket
  rect(c, 0, 0, V.W, V.H, bub ? '#2e3a4c' : '#3e2a3c');
  for (let i = 0; i < 40; i++) { const sx = (i * 53) % V.W, sy = (i * 97) % V.H; if ((Math.floor(t * 1.2 + i) % 5)) rect(c, sx, sy, 1, 1, bub ? '#4a5c74' : '#6a4a6c'); }
  const kant = '#a8c8d0';
  rect(c, area.x - 4, area.y - 8, area.w + 8, area.h + 30, selout(kant));
  rect(c, area.x - 3, area.y - 7, area.w + 6, area.h + 28, bub ? '#3a4a60' : '#4e3654');
  rect(c, area.x - 3, area.y - 7, 2, area.h + 28, kant); rect(c, area.x + area.w + 1, area.y - 7, 2, area.h + 28, kant);
  rect(c, area.x + 4, area.y - 13, area.w - 8, 6, selout(kant)); rect(c, area.x + 5, area.y - 12, area.w - 10, 4, kant); rect(c, area.x + 5, area.y - 12, area.w - 10, 1, '#fff8ec');
  const floor = area.y + area.h;
  rect(c, area.x - 1, floor - 6, area.w + 2, 26, '#4c8a36'); rect(c, area.x - 1, floor - 6, area.w + 2, 2, '#76ae44');
  for (let i = 0; i < area.w; i += 3) rect(c, area.x + i, floor - 8 - (i * 7) % 3, 2, 2 + (i * 7) % 3, i % 2 ? '#86c04a' : '#a8d65a');
  c.save(); c.globalAlpha = 0.4; rect(c, area.x + 4, area.y + 10, 3, area.h - 40, '#fff8ec'); rect(c, area.x + area.w - 8, area.y + 16, 2, 22, '#fff8ec'); c.restore();
  // eldflugorna: större och med ett tydligt sken
  if (R && !bub && !par) for (const f of R.flies) {
    const on = Math.sin(t * 5 + f.ph) > -0.6, col = f.gold ? '#f6d050' : '#fff0a0';
    glow(c, f.x, f.y, f.gold ? 16 : 12, col, on ? 1.4 : 0.5);
    rect(c, f.x - 2, f.y - 1, 5, 4, f.gold ? '#d8a030' : '#a87020'); rect(c, f.x - 1, f.y - 2, 3, 6, f.gold ? '#d8a030' : '#a87020');
    rect(c, f.x - 1, f.y - 1, 3, 3, on ? col : '#c8a062'); rect(c, f.x - 1, f.y - 1, 1, 1, '#fff8ec');
    const w = Math.floor(t * 12 + f.ph) % 2; rect(c, f.x - 4, f.y - 3 - w, 3, 1, '#fff8ec'); rect(c, f.x + 2, f.y - 3 - w, 3, 1, '#fff8ec');
  }
  // snöflingorna
  if (R && !bub) for (const s of R.snow) { glow(c, s.x, s.y, 9, '#e8f4ff', 1); rect(c, s.x - 3, s.y, 7, 1, '#fff8ec'); rect(c, s.x, s.y - 3, 1, 7, '#fff8ec'); rect(c, s.x - 2, s.y - 2, 1, 1, '#c8dcf0'); rect(c, s.x + 2, s.y - 2, 1, 1, '#c8dcf0'); rect(c, s.x - 2, s.y + 2, 1, 1, '#c8dcf0'); rect(c, s.x + 2, s.y + 2, 1, 1, '#c8dcf0'); }
  // bubblorna
  if (R && bub) for (const b of R.bubs) {
    const x = Math.round(b.x), y = Math.round(b.y), rr = b.r;
    for (let j = -rr; j <= rr; j++) { const hw = Math.round(Math.sqrt(rr * rr - j * j)); rect(c, x - hw, y + j, hw * 2 + 1, 1, b.col); }
    for (let j = -rr + 2; j <= rr - 2; j++) { const hw = Math.round(Math.sqrt((rr - 2) ** 2 - j * j)); rect(c, x - hw, y + j, hw * 2 + 1, 1, '#fff8ec'); }
    c.save(); c.globalAlpha = 0.55; for (let j = -rr + 2; j <= rr - 2; j++) { const hw = Math.round(Math.sqrt((rr - 2) ** 2 - j * j)); rect(c, x - hw, y + j, hw * 2 + 1, 1, b.col); } c.restore();
    rect(c, x - rr + 3, y - rr + 3, 2, 2, '#fff8ec');
  }
  // paren: korten vänds (blir smalare och bredare igen) och de hittade paren ligger kvar med ljus kant
  if (R && par) R.kort.forEach((k, i) => {
    const q = kortRuta(i), a = Math.min(1, (R.t - k.t) / 0.18), oppen = a < 0.5 ? !k.upp : k.upp, w = Math.max(4, Math.round(q.w * Math.abs(1 - 2 * a))), x = Math.round(q.x + (q.w - w) / 2);
    const yta = oppen ? '#fff4dc' : '#ff9ec4', kant = selout(k.klar ? '#d8a030' : yta);
    rect(c, x + 2, q.y + q.h, w - 2, 2, 'rgba(30,26,20,0.3)');
    rect(c, x + 1, q.y, w - 2, q.h, kant); rect(c, x, q.y + 1, w, q.h - 2, kant);
    if (w < 8) return;
    rect(c, x + 1, q.y + 1, w - 2, q.h - 2, k.klar ? '#f6d050' : yta); if (k.klar) rect(c, x + 3, q.y + 3, w - 6, q.h - 6, '#fff4dc');
    rect(c, x + 2, q.y + 1, w - 4, 1, oppen ? '#fff8ec' : '#ffd0e0'); rect(c, x + 1, q.y + q.h - 3, w - 2, 2, k.klar ? '#d8a030' : oppen ? '#e0c890' : '#e070a0');
    if (w < q.w - 6) return;
    const mx = q.x + q.w / 2, my = q.y + q.h / 2;
    if (!oppen) { bigHeart(c, Math.round(mx - 6), Math.round(my - 5), '#ffd0e0'); return; }
    c.save(); c.beginPath(); c.rect(q.x + 2, q.y + 2, q.w - 4, q.h - 5); c.clip();
    if (k.form) creature(c, k.form, mx, q.y + q.h - 8, { t, noGlow: true, noShadow: true, pose: k.klar ? 'glad' : 'idle' }); else furnIcon(c, k.mobel, mx, my + 3);
    c.restore();
  });
  // a8: puffarna
  if (R && bub) for (const p of R.puffs) {
    const len = p.liten ? 0.4 : 0.55, u = p.t / len, n = p.liten ? 6 : 10, dist = p.r + (p.liten ? 6 : 12) * Math.sqrt(u);
    c.save(); c.globalAlpha = 1 - u;
    // ringen: bubblans kant som vidgas och bryts upp
    if (u < 0.5) { const rr = Math.round(p.r + u * 10); for (let i = 0; i < 24; i++) { if (i % 3 === 2) continue; const a = (i / 24) * 6.283; rect(c, Math.round(p.x + Math.cos(a) * rr), Math.round(p.y + Math.sin(a) * rr), p.liten ? 1 : 2, p.liten ? 1 : 2, i % 6 < 2 ? '#fff8ec' : p.col); } }
    for (let i = 0; i < n; i++) { const a = (i / n) * 6.283 + p.r, dx = Math.round(p.x + Math.cos(a) * dist), dy = Math.round(p.y + Math.sin(a) * dist + u * u * 6), sz = p.liten ? (u < 0.5 ? 2 : 1) : u < 0.35 ? (i % 2 ? 2 : 3) : u < 0.75 ? 2 : 1; rect(c, dx, dy, sz, sz, p.col); if (sz > 1) rect(c, dx, dy, 1, 1, '#fff8ec'); }
    c.restore();
  }
  // Jarlingen nere på mossan hoppar mot varje fångst
  const J = jar();
  if (J.form && R) {
    const ja = R.t - R.jt, target = Math.max(area.x + 20, Math.min(area.x + area.w - 20, R.jx));
    const base = V.W / 2, k = ja < 0.5 ? Math.sin((ja / 0.5) * Math.PI) : 0, jx = base + (target - base) * 0.35 * k;
    const sp = creature(c, J.form, jx, floor - 3, { pose: R.glad > 0 ? 'glad' : 'idle', t, lift: k * 10, flip: target < base && ja < 0.6 });
    if (bub) glow(c, jx + (sp.heart.x - sp.ox), floor - 3 - (sp.oy - sp.heart.y) - Math.round(k * 10), 12, nearest(R.heart), 1.2 + Math.sin(t * 5) * 0.4);
  }
  // +glimmer som stiger
  if (R) for (const p of R.pops) { sparkle(c, p.x, p.y, p.t, 14); if (p.g) text(c, `+${p.g}`, p.x, p.y - 8 - p.t * 20, { align: 'c', color: p.g > 2 ? PAL.gold1 : PAL.cream0, outline: PAL.ink0 }); }
  // överst: tiden (sekunder kvar; för paren hur många som är hittade) och fångsten
  const left = par ? LEN * R.caught / 6 : R ? Math.max(0, LEN - R.t) : LEN, bw = V.cw - 82;
  rect(c, V.cx + 8, V.top + 12, bw + 2, 9, PAL.ink0); rect(c, V.cx + 9, V.top + 13, bw, 7, '#5c3e5a');
  rect(c, V.cx + 9, V.top + 13, Math.round(bw * left / LEN), 7, !par && left < 6 ? '#ff9ec4' : '#fff0a0'); rect(c, V.cx + 9, V.top + 13, Math.round(bw * left / LEN), 1, '#fff8ec');
  text(c, par ? `${R.caught}/6` : L(['{0} s', '{0} s'], Math.ceil(left)), V.cx + 14 + bw, V.top + 13, { color: !par && left < 6 ? '#ff9ec4' : PAL.cream0, outline: PAL.ink0 });
  text(c, par ? L(['Find the pairs', 'Hitta paren']) : bub ? L(['Bubbles: {0}', 'Bubblor: {0}'], R ? R.caught : 0) : L(['Fireflies: {0}', 'Eldflugor: {0}'], R ? R.caught : 0), V.cx + 10, V.top + 28, { color: '#fff0a0', outline: PAL.ink0 });
  text(c, `+${R ? R.glimmer : 0}`, V.cx + V.cw - 34, V.top + 28, { align: 'r', color: PAL.gold1, outline: PAL.ink0 });
  iconButton(c, V.cx + V.cw - 30, V.top + 6, 'close', () => { if (R && !R.over) over(true); }, { size: 22 });
  // bubbelleken: vilken färg som gäller (hjärtats)
  if (R && bub) {
    // u9: skylten överst med ett stort hjärta i målfärgen och färgens namn; samma färg står längst ner
    const hc = nearest(R.heart), lab = L(BUB_NAMN[BUB.indexOf(hc)] || BUB_NAMN[0]), sw = textW(lab) + 40, sx = Math.round(V.W / 2 - sw / 2), sy = area.y + 2;
    rect(c, sx + 2, sy + 22, sw - 2, 2, 'rgba(30,26,20,0.3)');
    rect(c, sx + 1, sy, sw - 2, 22, PAL.ink0); rect(c, sx, sy + 1, sw, 20, PAL.ink0);
    rect(c, sx + 1, sy + 1, sw - 2, 20, '#fff4dc'); rect(c, sx + 2, sy + 1, sw - 4, 1, '#fff8ec'); rect(c, sx + 1, sy + 18, sw - 2, 3, '#e0c890');
    const pulse = 0.8 + Math.sin(t * 5) * 0.3;
    for (const hx of [sx + 6, sx + sw - 17]) { glow(c, hx + 5, sy + 10, 10, hc, pulse); bigHeart(c, hx, sy + 6, hc); }
    text(c, lab, V.W / 2, sy + 7, { align: 'c', color: PAL.ink1 });
    text(c, L(["Pop the bubbles in {0}'s heart color", 'Spräck bubblorna i {0}s hjärtfärg'], J.namn), V.W / 2, floor + 8, { align: 'c', color: PAL.cream0, outline: PAL.ink0 });
  }
  if (R && !par && R.t < 2.5) text(c, bub ? L(['Tap the bubbles that match the heart!', 'Tryck på bubblorna som har hjärtats färg!']) : L(['Tap the fireflies!', 'Tryck på eldflugorna!']), V.W / 2, area.y + area.h / 2 - 20, { align: 'c', color: PAL.cream0, outline: PAL.ink0, scale: 1 });
}
