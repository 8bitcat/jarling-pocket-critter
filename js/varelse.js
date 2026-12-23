// Jarlingarna (omritade 23 dec 2026). Varje form byggs av samma delar som i data.js, men med tre tydliga släkten:
// hopparna och björnen har päls med kindtofsar, bären har en bladkrage och små frön, mossorna har tuvor i pälsen.
// Måtten är i enheter där en vuxen är 48 bred; figuren rastreras i rätt storlek (rit.js) i stället för att förstoras.
import { selout, mix, lighten } from './gfx.js';
import { formOf, RAMP } from './data.js';
import { Rit, F, ton } from './rit.js';

const OGA = '#2a1c1e', GLIMT = '#fffdf6';
const HJARTA = ['.##.##.', '#######', '#######', '.#####.', '..###..', '...#...'], HJARTA_S = ['##.##', '#####', '.###.', '..#..'];
// kroppens bredd i bildpunkter: i burken (big) och på små ställen (rutorna, formboken)
export const bodySize = (f, big) => Math.round(big ? f.size * 1.8 + 18 : f.size * 1.75);
const MATT = { rund: [23.5, 21.5], hog: [20.5, 26], bred: [27, 20.5], droppe: [23.5, 23] };

// o: { pose, frame, big, bar } – bar = inget på huvudet (en hatt från garderoben sitter där)
export function ritaVarelse(id, pose, frame, big, bar) {
  const f = formOf(id), R = RAMP[f.ramp] || RAMP.creme, k = bodySize(f, big) / 48;
  let [rx, ry] = MATT[f.form] || MATT.rund;
  const tryck = pose === 'idle' && frame === 1 ? 0.8 : 0;   // andningen: lite bredare och lägre
  rx += tryck * 0.8; ry -= tryck;
  const halvW = rx + 17, topH = ry * 2 + 25, P = new Rit(halvW * 2, topH + 4, k, halvW, topH);
  const by = -2.4 - ry, topp = by - ry;                     // kroppens mitt och hjässan (y = 0 är marken)
  const bar1 = f.form === 'droppe', moss = f.form === 'bred' && f.ramp !== 'rost', pals = !bar1 && !moss;
  const trott = pose === 'sover' || pose === 'gaspar' || pose === 'ledsen', gung = frame === 2 ? 1 : 0;
  // hur mycket kroppen smalnar av: päronform, bären spetsiga upptill
  const smal = (dy) => (bar1 && dy < 0 ? 1 + 0.1 * -dy + 0.42 * dy * dy : 1 - 0.09 * dy);
  const inne = (x, y) => { const dy = (y - by) / ry, dx = (x / rx) * smal(dy); return dx * dx + dy * dy <= 1; };

  // ---- bakom kroppen ----
  if (f.vinge) vingar(P, f, by, rx, ry, frame, pose);
  if (f.svans) svans(P, f, R, rx - 1.5, by + ry * 0.42, gung);
  if (f.ora) oron(P, f, R, topp, rx, trott, gung);
  // tuvor och tofsar som sticker ut ur kroppens kant
  if (pals) for (const s of [-1, 1]) for (const [u, v, l] of [[0.9, 0.2, 3.6], [0.93, 0.42, 3.4], [0.84, 0.62, 2.8]]) { const x = s * rx * u, y = by + ry * v; P.yta([[x - s * 3, y - 2.2], [x + s * l, y + 1.2], [x - s * 3, y + 2.6]], [R[1], R[1], R[2]]); }
  if (moss) for (let i = 0; i < 9; i++) { const a = Math.PI * (1.08 + (i / 8) * 0.84), x = Math.cos(a) * (rx - 0.5), y = by + Math.sin(a) * (ry - 0.5), l = 2.6 + ((i * 5) % 3); P.yta([[x - 2.2, y + 2], [x + Math.cos(a) * l * 0.5 + (i % 2 ? 0.8 : -0.8), y - l], [x + 2.2, y + 2]], [R[0], i % 2 ? R[1] : R[0], R[1]]); }

  // ---- kroppen ----
  P.del(() => P.fyll(-rx - 2, topp - 1, rx + 2, by + ry, inne, (x, y) => { const dy = (y - by) / ry; return ton(R, Math.max(-1, Math.min(1, (x / rx) * smal(dy))), dy); }));
  const iKropp = (x, y, m = 1.2) => inne(x * m, by + (y - by) * m);
  // magen: ljusare, med en mjuk skugga nederst
  const magF = f.monster === 'mage' ? '#fff0d8' : mix(R[0], R[1], 0.22), mb = f.form === 'bred' ? 0.62 : 0.54;
  P.fyll(-rx, by, rx, by + ry, (x, y) => (x / (rx * mb)) ** 2 + ((y - by - ry * 0.5) / (ry * 0.44)) ** 2 <= 1 && iKropp(x, y, 1.04), (x, y) => (y > by + ry * 0.76 ? mix(magF, R[2], 0.35) : magF));
  // ytans struktur: päls, mosskrullor eller frön
  const m1 = mix(R[1], R[2], 0.55), m0 = mix(R[0], R[1], 0.35);
  if (pals) for (const [u, v] of [[-0.62, -0.42], [0.5, -0.52], [0.74, -0.1], [-0.78, 0.02], [0.22, -0.78], [-0.3, -0.74]]) { const x = u * rx, y = by + v * ry; if (iKropp(x, y)) { P.px(x - 1.2, y, m1); P.px(x, y + 1.1, m1); P.px(x + 1.2, y, m1); } }
  if (moss) for (const [u, v] of [[-0.6, -0.5], [-0.2, -0.76], [0.28, -0.7], [0.64, -0.42], [0.82, 0.04], [-0.84, 0], [-0.7, 0.42], [0.74, 0.44]]) { const x = u * rx, y = by + v * ry; if (iKropp(x, y)) { P.px(x - 1.2, y + 1, m1); P.px(x, y, m0); P.px(x + 1.2, y + 1, m1); P.px(x, y + 1.2, R[2]); } }
  if (bar1) for (const [u, v] of [[-0.6, -0.12], [0.62, -0.2], [-0.8, 0.34], [0.8, 0.3], [-0.32, -0.5], [0.34, -0.52], [0.66, 0.66], [-0.64, 0.68]]) { const x = u * rx, y = by + v * ry; if (iKropp(x, y)) { P.px(x, y, R[0]); P.px(x, y + 1.1, R[2]); } }
  if (f.monster === 'prickar') for (const [u, v, r] of [[-0.64, -0.36, 2.2], [0.6, -0.42, 2.6], [0.1, -0.76, 2], [0.8, 0.12, 1.9], [-0.84, 0.16, 1.7], [-0.62, 0.62, 1.9], [0.64, 0.62, 2]]) P.klot(u * rx, by + v * ry, r, r, [GLIMT, '#ffe8d0', '#ffd0b0', R[2]]);
  if (f.monster === 'rander') for (let i = -1; i <= 1; i++) P.streck(i * rx * 0.36, topp + 2.5, i * rx * 0.42, topp + 8, 1.6, R[2]);
  if (f.monster === 'stjarnor') for (const [u, v, g] of [[-0.68, -0.34, 1], [0.66, -0.42, 1], [0.8, 0.26, 0], [-0.8, 0.34, 0], [0.18, -0.74, 0]]) { const x = u * rx, y = by + v * ry, h = g && k > 0.8 ? 2 : 1; for (let q = -h; q <= h; q++) { P.px(x + q / k, y, g ? '#fff4b8' : R[0]); P.px(x, y + q / k, g ? '#fff4b8' : R[0]); } P.px(x, y, GLIMT); }

  // ---- fötterna ----
  const fot = pals ? mix(R[0], R[1], 0.5) : R[1];
  for (const s of [-1, 1]) P.del(() => { const x = s * rx * 0.42; P.klot(x, -2.5, 5.2, 2.9, [R[0], fot, R[2], R[3]]); if (k > 0.8) { P.px(x - 1.6, -1.2, R[2]); P.px(x + 1.4, -1.2, R[2]); } });

  // ---- det på huvudet ----
  if (bar1 && f.topp !== 'luva' && !bar) krage(P, topp, rx);
  if (f.horn && !bar) horn(P, f, topp, rx);
  if (f.topp && !bar) pahuvud(P, f, topp, rx, gung);

  // ---- armarna: vid magen, uppsträckta när den är glad, vid munnen när den äter ----
  const arm = [R[0], pals ? mix(R[0], R[1], 0.55) : R[1], R[2], R[3]];
  for (const s of [-1, 1]) P.del(() => {
    if (pose === 'glad') P.klot(s * (rx + 0.6), by - 1.5 - gung * 1.5, 3, 5.2, arm, s * 0.6);
    else if (pose === 'ata') P.klot(s * rx * 0.34, by + ry * 0.26 - (frame ? 1 : 0), 3.4, 3.2, arm);
    else if (pose === 'gaspar') P.klot(s * (rx - 0.4), by - 5, 3, 5, arm, s * 0.45);
    else P.klot(s * rx * 0.74, by + ry * 0.36, 3.1, 4.7, arm, s * -0.45);
  });
  P.kontur();

  // ---- ansiktet och hjärtat ritas i hela bildpunkter så att de alltid blir skarpa ----
  const cx = Math.floor(P.X(0)), ey = Math.round(P.Y(by - ry * 0.16));
  const hj = k >= 0.62 ? HJARTA : HJARTA_S, hw = hj[0].length, hy = Math.round(P.Y(by + ry * (pose === 'ata' ? 0.5 : 0.4)));
  hj.forEach((rad, j) => { for (let i = 0; i < hw; i++) if (rad[i] === '#') P.satt(cx - (hw >> 1) + i, hy + j, j === 0 && i < 3 ? lighten(f.hjarta, 0.6) : j >= hj.length - 2 || (j > 0 && i === hw - 1) ? mix(f.hjarta, '#c25a5a', 0.3) : f.hjarta); });
  ansikte(P, pose, frame, cx, ey, Math.max(4, Math.round(rx * k * 0.46)), R, k, pals);
  return { k: P.canvas(), ox: cx, oy: Math.round(P.Y(0)) - 1, w: P.w, h: P.h, heart: { x: cx, y: hy + 2 }, top: Math.round(P.Y(topp)), rx: rx * k };
}

function ansikte(P, pose, frame, cx, ey, ex, R, k, nos) {
  const s1 = (x, y, c) => P.satt(x, y, c), ruta = (x, y, w, h, c) => { for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) s1(x + i, y + j, c); };
  const kind = mix(R[1], '#ff6f9c', 0.52), W = k >= 1.02 ? 5 : k >= 0.72 ? 4 : 3, H = k >= 1.1 ? 8 : k >= 0.9 ? 7 : k >= 0.72 ? 6 : k >= 0.6 ? 5 : 4;
  const blund = pose === 'sover' || pose === 'gaspar' || pose === 'blink' || (pose === 'idle' && frame === 3);
  const stor = W === 5, mitt = ey + (H >> 1);
  for (const s of [-1, 1]) {
    const x = s < 0 ? cx - ex - (W >> 1) : cx + ex - ((W - 1) >> 1);
    if (blund) { ruta(x + 1, mitt + 1, W - 2, 1, OGA); s1(x, mitt, OGA); s1(x + W - 1, mitt, OGA); if (stor) s1(s < 0 ? x - 1 : x + W, mitt - 1, OGA); }
    else if (pose === 'glad') { ruta(x + 1, mitt - 1, W - 2, 1, OGA); s1(x, mitt, OGA); s1(x + W - 1, mitt, OGA); if (stor) { ruta(x + 1, mitt - 2, 3, 1, OGA); s1(x, mitt - 1, OGA); s1(x + 4, mitt - 1, OGA); s1(x + 2, mitt - 1, R[1]); s1(x, mitt + 1, OGA); s1(x + 4, mitt + 1, OGA); } }
    else {
      const led = pose === 'ledsen', y0 = led ? ey + 1 : ey, h = led ? H - 1 : H;
      ruta(x + (stor ? 1 : 0), y0, stor ? 3 : W, h, OGA); if (stor) ruta(x, y0 + 1, 5, h - 2, OGA);
      // irisen nederst i en varm ton, en stor och en liten glimt
      if (H >= 6) { ruta(x + 1, y0 + h - 3, W - 2, 1, '#5a3a48'); ruta(x + 1, y0 + h - 2, W - 2, 1, '#8a5a68'); }
      ruta(x + (stor ? 1 : 0), y0 + 1, H >= 6 ? 2 : 1, H >= 7 ? 2 : 1, GLIMT); if (H >= 5) s1(x + W - 2, y0 + h - 3, '#ffe8f0');
      if (led) { const b = s < 0 ? [x, x + W - 1] : [x + W - 1, x]; s1(b[0], y0 - 1, R[2]); s1(b[1], y0 - 3, OGA); s1((b[0] + b[1]) >> 1, y0 - 2, OGA); }
    }
    // rosiga kinder
    const kx = cx + s * (ex + (stor ? 4 : 3)) - (s < 0 ? 2 : 0), ky = ey + H;
    ruta(kx - (stor ? 1 : 0), ky, stor ? 4 : 3, 1, kind); if (H >= 6) ruta(kx - (stor ? 0 : 0), ky + 1, stor ? 2 : 3, 1, mix(kind, R[1], 0.4)); if (stor) s1(kx, ky - 1, mix(kind, R[1], 0.4));
  }
  const my = ey + H - (H >= 7 ? 1 : 0), rod = '#8c2636', tunga = '#ff8a7a';
  if (nos && H >= 6) { ruta(cx - 1, my - 1, 3, 1, '#e0708c'); s1(cx, my, '#b84a68'); }
  const m = nos && H >= 6 ? my + 1 : my;
  if (pose === 'gaspar') { ruta(cx - 1, m, 3, H >= 6 ? 4 : 3, rod); s1(cx, m + 2, tunga); if (stor) { ruta(cx - 2, m + 1, 1, 2, rod); ruta(cx + 2, m + 1, 1, 2, rod); s1(cx - 1, m + 3, tunga); } }
  else if (pose === 'glad' || (pose === 'ata' && frame % 2 === 0)) { ruta(cx - 2, m, 5, 1, OGA); ruta(cx - 1, m + 1, 3, 1, rod); if (H >= 6) { ruta(cx - 1, m + 2, 3, 1, tunga); s1(cx - 2, m + 1, OGA); s1(cx + 2, m + 1, OGA); } }
  else if (pose === 'ledsen') { s1(cx, m + 1, OGA); s1(cx - 1, m + 1, OGA); s1(cx + 1, m + 1, OGA); s1(cx - 2, m + 2, OGA); s1(cx + 2, m + 2, OGA); }
  else if (pose === 'sover') ruta(cx - 1, m + 1, 2, 1, OGA);
  else if (H >= 6) { s1(cx - 2, m, OGA); s1(cx - 1, m + 1, OGA); s1(cx, m, OGA); s1(cx + 1, m + 1, OGA); s1(cx + 2, m, OGA); }
  else { s1(cx - 1, m, OGA); s1(cx, m + 1, OGA); s1(cx + 1, m, OGA); }
}

const INNER = ['#ffe0ec', '#ffb8d0', '#f090b0', '#c86a8c'];
function oron(P, f, R, top, rx, trott, gung) {
  for (const s of [-1, 1]) {
    if (f.ora === 'langa') {
      // långa öron; hängande när den sover eller är ledsen, och ett litet ryck då och då
      const v = trott ? s * 1.15 : s * (0.2 + (s > 0 ? gung * 0.22 : 0)), l = trott ? 9.5 : 11.5, x = s * rx * 0.42 + Math.sin(v) * l * 0.8, y = top + 5 - Math.cos(v) * l * 0.85;
      P.del(() => { P.klot(x, y, 4.6, l, R, v); }); P.klot(x + s * 0.3, y + 1.2, 2.3, l - 3.4, INNER, v);
    } else if (f.ora === 'runda') { P.klot(s * rx * 0.62, top + 3, 6.4, 6.2, R); P.klot(s * rx * 0.62, top + 3.8, 3.4, 3.4, INNER); }
    else if (f.ora === 'spetsiga') { const b = s * rx * 0.56; P.yta([[b - s * 7, top + 4], [b + s * (4 + gung), top - 9], [b + s * 7.5, top + 10]], R); P.yta([[b - s * 2.6, top + 4], [b + s * (3.4 + gung), top - 5], [b + s * 5, top + 7]], [INNER[1], INNER[1], INNER[2]]); }
    else if (f.ora === 'flikar') { P.klot(s * (rx - 1), top + 13, 4.4, 9, R, s * -0.5); P.klot(s * (rx - 0.6), top + 14.5, 2, 5.5, INNER, s * -0.5); }
  }
}
// bärens krage av blad
function krage(P, top, rx) {
  P.del(() => { for (const [x, y, l, v] of [[-7.4, 4.6, 6.4, 1.05], [7.4, 4.6, 6.4, -1.05], [-3.8, 4.4, 5.4, 0.45], [3.8, 4.4, 5.4, -0.45], [0, 3.6, 5, 0]]) P.klot(x * Math.min(1, rx / 22), top + y, 2.7, l, F.gron, v); });
}
function horn(P, f, top, rx) {
  const ben = F.vit;
  if (f.horn === 'sma') for (const s of [-1, 1]) { const x = s * rx * 0.4; P.del(() => P.yta([[x - 3, top + 4], [x + s * 1.5, top - 6], [x + 3, top + 4]], ben)); P.streck(x - 1.4, top + 0.4, x + 1.8, top + 0.4, 0.8, ben[2]); }
  if (f.horn === 'gevir') for (const s of [-1, 1]) {
    const x = s * rx * 0.36, a = F.tra;
    P.bage(x, top + 3, x + s * 7, top - 1, x + s * 7, top - 12, 2, a[1]); P.streck(x + s * 4.6, top - 2, x + s * 1.5, top - 8, 1.6, a[1]); P.streck(x + s * 6.6, top - 5, x + s * 11, top - 9, 1.6, a[1]);
    P.px(x + s * 7, top - 12, a[0]); P.px(x + s * 1.5, top - 8, a[0]); P.klot(x + s * 10.6, top - 9.6, 1.8, 1.4, F.gron); P.klot(x + s * 2, top - 8.8, 1.6, 1.3, F.gron);
  }
  if (f.horn === 'stjarna') { P.streck(0, top + 1, 0, top - 4, 1.2, F.guld[2]); P.del(() => stjarna(P, 0, top - 8.5, 6.4, F.guld)); P.px(-1.6, top - 9.6, GLIMT); }
  if (f.horn === 'spiral') { P.del(() => P.yta([[-3.4, top + 3], [0.6, top - 13], [3.4, top + 3]], ['#fffdf6', '#f4e0fa', '#c8a0e8'])); for (let i = 0; i < 4; i++) P.streck(-2.6 + i * 0.6, top - i * 3.2, 2.4 - i * 0.4, top - 1.6 - i * 3.2, 0.9, ['#a8e4f0', '#ff9ec4', '#c8a0e8', '#fff0a0'][i]); }
}
export function stjarna(P, cx, cy, r, R) {
  const p = []; for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + (i * Math.PI) / 5, q = i % 2 ? r * 0.48 : r; p.push([cx + Math.cos(a) * q, cy + Math.sin(a) * q]); }
  P.yta(p, R);
}
// en blomma med fem kronblad
export function blomma(P, cx, cy, r, R, mitt = F.guld) {
  for (let i = 0; i < 5; i++) { const a = -Math.PI / 2 + (i * 2 * Math.PI) / 5; P.klot(cx + Math.cos(a) * r * 0.72, cy + Math.sin(a) * r * 0.72, r * 0.56, r * 0.56, R); }
  P.klot(cx, cy, r * 0.4, r * 0.4, mitt);
}
function pahuvud(P, f, top, rx, g) {
  const T = f.topp;
  if (T === 'grodd') { P.streck(0, top + 1, 0, top - 5, 1.2, F.gron[2]); P.klot(-3.4, top - 6, 3.6, 2, F.gron, 0.4); P.klot(3.4, top - 6.6, 3.6, 2, F.gron, -0.4); }
  if (T === 'bar') P.del(() => { P.bage(0, top + 1, -1, top - 6, 3 + g, top - 9, 1.2, F.gron[2]); P.klot(-4, top - 7, 4.2, 2.2, F.gron, -0.35); P.klot(4 + g, top - 5.4, 4, 4, F.rod); P.px(2.6 + g, top - 7, GLIMT); });
  if (T === 'blomma') P.del(() => { P.streck(0, top + 1, 0, top - 3, 1.2, F.gron[2]); P.klot(-5, top - 1.6, 4, 2, F.gron, 0.4); P.klot(5, top - 1.6, 4, 2, F.gron, -0.4); blomma(P, g * 0.8, top - 6.4, 6, F.vit); });
  if (T === 'mossa') P.del(() => { for (let i = -4; i <= 4; i++) { const h = 6 + ((i * i * 3 + 7) % 4) - Math.abs(i) * 0.7; P.yta([[i * 2.1 - 1.8, top + 3], [i * 2.7 + (i % 2) * 0.8 + g * 0.5, top + 1 - h], [i * 2.1 + 1.8, top + 3]], i % 2 ? F.gron : ['#e0f4a8', '#a8d65a', '#76ae44']); } P.klot(4.5, top - 3.2, 1.7, 1.7, F.rosa); P.klot(-4, top - 2, 1.4, 1.4, F.guld); });
  if (T === 'svamp') P.del(() => {
    P.fyll(-13, top - 9, 13, top + 3, (x, y) => (x / 12.5) ** 2 + ((y - top - 2) / 10) ** 2 <= 1 && y < top + 2, (x, y) => ton(F.rod, x / 12.5, (y - top + 2.5) / 6)); P.rect(-10.5, top + 1.2, 21, 1.6, F.vit[2]);
    for (const [x, y, r] of [[-6, -3, 1.9], [1, -5, 2.1], [7, -1.6, 1.6], [-0.6, -0.4, 1.2]]) P.klot(x, top + y, r, r * 0.85, F.vit);
  });
  if (T === 'antenn') for (const s of [-1, 1]) { P.bage(s * 3, top + 2, s * 4, top - 6, s * (9 + g), top - 9, 1.2, F.tra[3]); for (let q = 0; q < 3; q++) P.streck(s * (4.4 + q * 1.5), top - 4 - q * 1.7, s * (6.4 + q * 1.6), top - 3 - q * 1.7, 0.8, F.tra[2]); P.klot(s * (10 + g), top - 9.6, 2.5, 2.5, F.guld); P.px(s * (10 + g) - 0.8, top - 10.6, GLIMT); }
  if (T === 'krona') P.del(() => krona(P, 0, top + 1.5, 7));
  if (T === 'luva') P.del(() => {
    const B = F.bla; P.yta([[-rx * 0.58, top + 4], [-6, top - 6], [3, top - 11], [12 + g, top - 5], [rx * 0.58, top + 4]], B); P.yta([[4, top - 11], [13, top - 9], [17 + g, top + 1], [12, top - 1]], B);
    for (const [x, y] of [[-6, -2], [1, -6], [6, -1]]) { P.px(x, top + y, '#fff4b8'); P.px(x + 1.1, top + y, '#f6d050'); }
    P.fyll(-rx, top + 1, rx, top + 8, (x, y) => { const q = top + 5.4 + (x / rx) ** 2 * 4 - 2; return Math.abs(x) < rx * 0.66 && y > q - 2.2 && y < q + 2.2; }, (x, y) => (y < top + 3.2 + (x / rx) ** 2 * 4 ? F.vit[0] : F.vit[1])); P.klot(17 + g, top + 3, 3.4, 3.4, F.vit);
  });
}
export function krona(P, x, y, w) {
  P.yta([[x - w, y], [x - w - 1, y - 9], [x - w * 0.45, y - 5], [x, y - 11], [x + w * 0.45, y - 5], [x + w + 1, y - 9], [x + w, y]], F.guld);
  P.rect(x - w + 0.5, y - 2.2, w * 2 - 1, 1, F.guld[3]); P.klot(x, y - 4, 1.5, 1.6, F.rod); P.klot(x - w * 0.6, y - 3.4, 1, 1.1, F.bla); P.klot(x + w * 0.6, y - 3.4, 1, 1.1, F.bla);
  for (const [a, b] of [[-w - 1, -9.6], [0, -11.8], [w + 1, -9.6]]) P.klot(x + a, y + b, 1.3, 1.3, F.guld);
}
function vingar(P, f, by, rx, ry, frame, pose) {
  const fl = frame === 1 || frame === 2 ? 1 : 0, upp = pose === 'glad' ? -0.25 : 0;
  for (const s of [-1, 1]) {
    const x = s * (rx + 3), y = by - ry * 0.3 - fl * 1.2, v = s * (0.55 + fl * 0.18 + upp);
    if (f.vinge === 'fjaril') {
      P.klot(x + s * 0.5, y + 8, 5.4, 6.6, F.lila, -s * 0.5); P.klot(x + s * 0.8, y + 9, 2, 2.6, F.guld);
      P.klot(x + s * 2.4, y - 4, 7.4, 10.4, F.rosa, v); P.klot(x + s * 3.6, y - 6, 3.4, 4.8, ['#fffdf6', '#ffe8f4', '#ffc4dc', '#e070a0'], v); P.px(x + s * 7, y - 12, GLIMT); P.px(x + s * 8.4, y - 8, GLIMT);
    } else if (f.vinge === 'mal') {
      const M = ['#fff4dc', '#e8d0a0', '#c8a468', '#96643c'];
      P.klot(x, y + 7.5, 5.4, 6, M, -s * 0.5); P.klot(x + s * 2.4, y - 3, 8, 9.6, M, v); P.klot(x + s * 3.2, y - 4, 3.2, 3.2, F.mork); P.klot(x + s * 3.2, y - 4, 1.4, 1.4, F.guld);
      for (let q = -1; q <= 1; q++) P.px(x + s * (8 + q), y + 2 + q * 2.4, M[3]);
    } else if (f.vinge === 'drake') {
      const D = ['#c8f4e0', '#7cd0ac', '#4ca884', '#38866c'];
      P.yta([[x - s * 5, y + 3], [x + s * 1, y - 11], [x + s * 11, y - 13 + fl * 3], [x + s * 9.4, y - 5], [x + s * 12.6, y - 1 + fl], [x + s * 7, y + 1], [x + s * 6.4, y + 6], [x - s * 1, y + 5]], D);
      P.streck(x, y + 2, x + s * 9.6, y - 11 + fl * 3, 1, D[3]); P.streck(x, y + 3, x + s * 11, y - 1 + fl, 1, D[3]);
    } else P.klot(x + s * 2, y - 2, 4.4, 9, F.gron, v);
  }
}
function svans(P, f, R, x, y, g) {
  if (f.svans === 'kort') P.klot(x + 2.4, y + 1, 4.2, 3.8, [R[0], mix(R[0], R[1], 0.4), R[1], R[2]]);
  if (f.svans === 'fluff') { const V = ['#fffdf6', mix(R[0], '#fff8ec', 0.6), R[1], R[2]]; for (const [a, b, r] of [[3, 3, 4], [5.6, -1, 4.4], [2, -3, 4]]) P.klot(x + a + g * 0.6, y + b, r, r, V); }
  if (f.svans === 'krull') { P.bage(x, y + 3, x + 9, y + 5, x + 9 + g, y - 3, 2.4, R[1]); P.bage(x + 9 + g, y - 3, x + 8, y - 9, x + 4 + g, y - 6, 2.4, R[1]); P.streck(x + 4 + g, y - 6, x + 5.4 + g, y - 3.4, 2, R[2]); }
  if (f.svans === 'blad') { P.bage(x, y + 3, x + 5, y + 4, x + 7, y, 1.6, F.gron[3]); P.yta([[x + 4, y + 2], [x + 6, y - 5 + g], [x + 14, y - 9 + g], [x + 14.6, y - 1 + g], [x + 9, y + 3.6]], F.gron); P.streck(x + 6, y + 1, x + 13, y - 6.6 + g, 0.8, F.gron[3]); }
  if (f.svans === 'lykta') { P.bage(x, y + 3, x + 9, y + 4, x + 9, y - 7, 1.8, F.tra[2]); P.bage(x + 9, y - 7, x + 9, y - 11, x + 12.4, y - 10, 1.6, F.tra[2]); P.del(() => { P.rect(x + 10, y - 9.4 + g, 5.4, 1.4, F.tra[3]); P.klot(x + 12.6, y - 4.6 + g, 3.4, 4, F.guld); P.klot(x + 12.4, y - 4.6 + g, 1.5, 2, [GLIMT, GLIMT, '#fff0a0', '#f6d050']); P.rect(x + 10.4, y - 0.8 + g, 4.6, 1.2, F.tra[3]); }); }
}

// en liten Jarling (hyllan, vänlistan, porträttet): 16×16 bildpunkter, huvud och kropp i ett
export function ritaMini(id) {
  const f = formOf(id), R = RAMP[f.ramp] || RAMP.creme, P = new Rit(18, 20, 1, 9, 19), b = f.form === 'bred' ? 7 : 6, h = f.form === 'hog' ? 6.4 : 5.6, t = -1 - 2 * h;
  if (f.vinge) for (const s of [-1, 1]) P.klot(s * (b + 0.6), -8, 2, 3, f.vinge === 'mal' ? F.papper : f.vinge === 'drake' ? RAMP.mynta : F.rosa);
  for (const s of [-1, 1]) {
    if (f.ora === 'langa') { P.klot(s * 2.9, t - 1.6, 1.6, 4, R); P.rect(s * 2.9 - 0.5, t - 3, 1, 3, INNER[1]); }
    if (f.ora === 'runda') P.klot(s * 4.4, t + 1.6, 2.2, 2.2, R);
    if (f.ora === 'spetsiga') P.yta([[s * 1.6, t + 2], [s * 5, t - 2.4], [s * 6, t + 4]], R);
    if (f.ora === 'flikar') P.klot(s * b, -8, 1.6, 3, R);
    if (f.horn === 'gevir') { P.streck(s * 2, t + 1, s * 4, t - 3, 1, F.tra[2]); P.px(s * 5, t - 2, F.tra[1]); }
    if (f.horn === 'sma') P.rect(s * 3 - 0.5, t - 1, 1, 2, F.vit[1]);
  }
  P.klot(0, -1 - h, b, h, R);
  P.klot(0, -3.6, b * 0.56, 2.4, [R[0], mix(R[0], R[1], 0.25), R[1], R[2]]);
  if (f.form === 'droppe') { P.rect(-2, t - 0.4, 4, 1, F.gron[1]); P.px(-2.6, t + 0.6, F.gron[2]); P.px(2.4, t + 0.6, F.gron[2]); }
  if (f.topp === 'bar') P.klot(1, t - 1.8, 1.8, 1.8, F.rod);
  if (f.topp === 'blomma') { P.klot(0, t - 1.4, 2.2, 1.8, F.vit); P.px(0, t - 1.4, F.guld[1]); }
  if (f.topp === 'mossa') { P.rect(-3, t - 0.5, 6, 1.6, F.gron[1]); for (const x of [-3, -0.5, 2]) P.px(x, t - 1.4, F.gron[0]); }
  if (f.topp === 'svamp') { P.fyll(-6, t - 3, 6, t + 1.6, (x, y) => (x / 5.8) ** 2 + ((y - t - 1.4) / 4) ** 2 <= 1 && y < t + 1.4, F.rod[1]); P.px(-2, t - 1, F.vit[0]); P.px(1.6, t - 1.6, F.vit[0]); }
  if (f.topp === 'luva') { P.yta([[-4.4, t + 2], [0, t - 3], [5, t], [4.4, t + 2]], F.bla); P.px(5, t + 1, F.vit[0]); }
  if (f.topp === 'antenn') for (const s of [-1, 1]) { P.streck(s, t + 0.6, s * 3, t - 2, 1, F.tra[3]); P.px(s * 3.4, t - 3, F.guld[0]); }
  if (f.horn === 'stjarna' || f.topp === 'krona' || f.horn === 'spiral') P.yta([[-2, t + 0.6], [0, t - 4], [2, t + 0.6]], f.horn === 'spiral' ? F.vit : F.guld);
  P.kontur();
  const y = Math.floor(P.Y(-2 - h));
  for (const x of [5, 11]) { for (let j = 0; j < 3; j++) for (let i = 0; i < 2; i++) P.satt(x + i, y + j, OGA); P.satt(x, y, GLIMT); }
  P.satt(8, y + 3, OGA); P.satt(9, y + 3, OGA); const kd = mix(R[1], '#ff6f9c', 0.5); P.satt(4, y + 3, kd); P.satt(13, y + 3, kd);
  P.satt(8, y + 5, f.hjarta); P.satt(9, y + 5, f.hjarta); P.satt(8, y + 6, selout(f.hjarta) && f.hjarta); P.satt(9, y + 6, mix(f.hjarta, '#c25a5a', 0.3));
  return P.canvas();
}
