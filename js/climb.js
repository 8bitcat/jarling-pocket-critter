// Klättringen: kameran, tornet (väggar som vaknar när klockan ringer), avsatserna, farorna, Wren med draken,
// HUD:en och guiden på första våningen. Fysiken står i sim.js och tornet i world.js – här ritas och styrs det.
import { V, PAL, rect, spr, disc, glow, sky, wind, mix, rnd, icon, panel, shadow, selout, lighten, darken, SHADE, line } from './gfx.js';
import { text, textW } from './font.js';
import { hit, iconButton, button, pointer, onButton } from './ui.js';
import { G, say, moveBubble, drawBubble } from './app.js';
import { L } from './i18n.js';
import { play, music, ambience, loopOn, loopOff } from './sound.js';
import { PW, makeTower, ledgeX, crowPos, gearPos, batPos } from './world.js';
import { newWren, step, glideTime, magnetR, K } from './sim.js';
import { FLOOR_H, WORLDS, FOLK, HELLO, worldOf, LANTERNS } from './data.js';
import { S, persist, kite, lookOf, featherMul, meters, checkpoint, questAdd, today, takeLantern, lanternCount, petOf } from './state.js';
import { dailyTower, starsFor } from './daily.js';

export const MAIN = makeTower('kitebell');
let R = null;                         // pågående klättring
export const current = () => R;
const FOLKS = ['ivy', 'cloud', 'clock', 'storm', 'lantern'];

// ---------- start ----------
export function startClimb(floor = checkpoint()) {
  R = newRun('main', MAIN, floor);
  G.go('climb');
  G.st8('klattra');
}
export function startDaily() {
  const d = dailyTower(today());
  R = newRun('daily', d.T, 0); R.day = d;
  G.go('climb');
  G.st8('dagens_start');
}
function newRun(mode, T, floor) {
  const W = newWren(T, floor, kite());
  const run = { mode, T, W, floor0: floor, cp: floor, cam: Math.max(-26, W.y - 60), t: 0, feathers: 0, bells: 0, deadT: null, parts: [], wake: null, flash: 0, shake: 0, press: false, glideOn: false, tut: null, fallsHere: 0, startY: W.y };
  setMusicFor(run, floor);
  ambience('amb_torn');
  if (mode === 'main' && !S.seen.tut && floor === 0) run.tut = 'hopp';
  return run;
}
function setMusicFor(run, floor) { const id = worldOf(floor + 1).id; music(id === 'lantern' ? 'lykta' : id === 'clock' || id === 'storm' ? 'urverk' : 'klattra'); }

// ---------- input: ett tryck var som helst (utom på knappar) = hopp; hålla inne = glid ----------
let holding = false;
export function initClimbInput(cv) {
  const pos = (e) => { const r = cv.getBoundingClientRect(); return { x: (e.clientX - r.left) * (V.W / r.width), y: (e.clientY - r.top) * (V.H / r.height) }; };
  cv.addEventListener('pointerdown', (e) => { if (G.screen !== 'climb' || G.modal || !R || R.deadT != null) return; const p = pos(e); if (onButton(p.x, p.y)) return; R.press = true; holding = true; });
  const up = () => { holding = false; };
  cv.addEventListener('pointerup', up); cv.addEventListener('pointercancel', up);
  window.addEventListener('keydown', (e) => { if (e.repeat || e.code !== 'Space' || G.screen !== 'climb' || G.modal || !R) return; R.press = true; holding = true; e.preventDefault(); });
  window.addEventListener('keyup', (e) => { if (e.code === 'Space') holding = false; });
}

// ---------- uppdatering ----------
const H = 1 / 120;
export function updateClimb(dt) {
  if (!R || G.modal) { if (R) loopOff(); return; }
  R.t += dt;
  const W = R.W;
  if (R.deadT != null) {
    // Wren tumlar ned; sedan tillbaka vid klockan (eller resultatet i dagens torn)
    W.vy -= K.GRAV * dt; W.y += W.vy * dt; W.x += W.dir * 20 * dt;
    if (R.t - R.deadT > 1.3) afterFall();
    tickParts(dt);
    return;
  }
  let acc = dt, press = R.press; R.press = false;
  while (acc > 1e-6) {
    const h = Math.min(H, acc); acc -= h;
    const ev = step(W, { press, hold: holding }, h);
    press = false;
    for (const e of ev) onEvent(e);
    if (W.dead) break;
  }
  if (W.gliding) { loopOn('amb_glid', 0.45); R.glideAcc = (R.glideAcc || 0) + dt; if (R.glideAcc >= 1) { R.glideAcc -= 1; questAdd('glid', 1); S.tot.glide++; } } else loopOff();
  // kameran följer Wren mjukt, lite nedanför mitten
  const target = Math.max(-26, W.y - (V.H - V.top - V.bot) * 0.36);
  R.cam += (target - R.cam) * Math.min(1, dt * (W.y > R.cam ? 5 : 3));
  R.shake = Math.max(0, R.shake - dt * 3);
  R.flash = Math.max(0, R.flash - dt * 2);
  if (worldOf(Math.floor(W.y / FLOOR_H) + 1).id === 'storm' && rnd(Math.floor(R.t * 3)) > 0.985 && R.flash <= 0) R.flash = 1;
  tickParts(dt);
  tutorial();
  if (R.mode === 'main') S.best = Math.max(S.best, meters(W.best));
}
function onEvent(e) {
  const W = R.W;
  if (e.t === 'hopp') { play('hopp', 0.7, 0.95 + Math.random() * 0.1); puff(W.x, W.y, 4, PAL.cream2); if (R.tut === 'hopp') { R.tut = 'glid'; R.tutT = R.t; G.st8('tips_hopp'); } }
  else if (e.t === 'dubbelhopp') { play('dubbelhopp', 0.8); puff(W.x, W.y + 4, 6, lookOf().a); }
  else if (e.t === 'landa') { if (R.t - (R.lastLand || 0) > 0.15) play('landa', 0.4); R.lastLand = R.t; }
  else if (e.t === 'vind') { play('vind', 0.6); questAdd('vind', 1); }
  else if (e.t === 'fjader') {
    const n = featherMul(); R.feathers += n; S.feathers += n; S.tot.feathers += n; questAdd('fjadrar', n);
    play('fjader', 0.6, 0.95 + Math.min(0.3, (R.combo = (R.t - (R.lastF || 0) < 0.6 ? (R.combo || 0) + 1 : 0)) * 0.05)); R.lastF = R.t;
    R.parts.push({ x: e.x, y: e.y, vx: 0, vy: 30, life: 0.6, t: 0, kind: 'plus', txt: '+' + n });
    if (R.tut === 'fjader') R.tut = 'klocka';
    if (S.tot.feathers % 20 === 0) persist();
  } else if (e.t === 'lykta') {
    if (R.mode !== 'main') return;
    const res = takeLantern(e.i);
    if (!res) return;
    play('lykta'); R.flash = 0.2; puff(e.x, e.y, 10, PAL.gold1);
    R.parts.push({ x: e.x, y: e.y + 6, vx: 0, vy: 24, life: 1.4, t: 0, kind: 'text', txt: L(['Lantern {0}/{1}', 'Lykta {0}/{1}'], lanternCount(), LANTERNS) });
    G.onLantern?.(res === 2);
  } else if (e.t === 'klocka') onBell(e.floor);
  else if (e.t === 'traff') {
    R.deadT = R.t; R.shake = 1; play(e.by === 'kra' ? 'kra' : e.by === 'kugge' ? 'kugge' : e.by === 'fladder' ? 'fladder' : 'fel'); setTimeout(() => play('fall', 0.7), 150);
    W.vy = 180; loopOff();
    R.parts.push({ x: W.x, y: W.y + 16, vx: 0, vy: 20, life: 1, t: 0, kind: 'text', txt: e.by === 'kra' ? 'KRA!' : e.by === 'kugge' ? 'KLONK!' : e.by === 'fladder' ? 'PIP!' : 'AJ!' });
    persist();
  }
}
function onBell(k) {
  if (R.mode === 'daily') {
    R.bells++; play('klocka', 0.6); wakeFx(k);
    if (R.bells === 1) questAdd('klockor', 1);
    return;
  }
  R.cp = Math.max(R.cp, k + 1);
  if (k <= S.rung) return;   // redan väckt (man startade längre ned)
  S.rung = k; S.tot.bells++; R.bells++;
  const n = 10 * featherMul(); S.feathers += n; R.feathers += n;
  play('klocka'); setTimeout(() => play('vakna', 0.8), 500);
  wakeFx(k);
  persist();
  if (R.tut === 'klocka' || R.tut === 'fjader' || R.tut === 'glid') { R.tut = null; S.seen.tut = 1; persist(); G.st8('intro_klar'); }
  G.onBell?.(k, R);
}
function wakeFx(k) {
  R.wake = { floor: k, t0: R.t };
  const y = (k + 1) * FLOOR_H;
  for (let i = 0; i < 28; i++) R.parts.push({ x: PW / 2, y: y + 30, vx: (Math.random() - 0.5) * 160, vy: 40 + Math.random() * 120, life: 1.4, t: 0, kind: 'petal', col: [PAL.gold1, PAL.red1, PAL.cream0, PAL.grn1, PAL.sky0][i % 5] });
  const F = R.T.floor(k);
  if (F) { say(HELLO[F.folk.say], ox() + folkX(F), sy0(F.top) - 14, 2.8); R.bubbleFloor = k; }
  setMusicFor(R, k + 1);
}
function afterFall() {
  const W = R.W;
  if (R.mode === 'daily') {
    const m = meters(W.best - R.startY);
    const run = R; R = { ...R, deadT: null, over: true };
    G.onDailyOver?.({ m, stars: starsFor(m), n: run.day.n, bells: run.bells, feathers: run.feathers });
    return;
  }
  const f = Math.floor(W.best / FLOOR_H);
  S.falls++; S.fallsAt[f] = (S.fallsAt[f] || 0) + 1; persist();
  G.onFall?.(f, S.fallsAt[f]);
  const cp = R.cp;
  R.W = newWren(R.T, cp, kite()); R.deadT = null; R.cam = Math.max(-26, R.W.y - 60); R.startY = R.W.y;
  R.parts.push({ x: R.W.x, y: R.W.y + 30, vx: 0, vy: 10, life: 1.6, t: 0, kind: 'text', txt: L(['Back at bell {0}', 'Tillbaka vid klocka {0}'], cp) });
}

// ---------- partiklar (i världskoordinater) ----------
function puff(x, y, n, col) { for (let i = 0; i < n; i++) R.parts.push({ x, y, vx: (Math.random() - 0.5) * 50, vy: Math.random() * 20, life: 0.35, t: 0, kind: 'dot', col }); }
function tickParts(dt) { for (const p of R.parts) { p.t += dt; p.x += p.vx * dt; p.y += p.vy * dt; if (p.kind === 'petal') { p.vy -= 120 * dt; p.vx *= 0.98; } } R.parts = R.parts.filter((p) => p.t < p.life); }

// ---------- guiden på första våningen (pekar på det riktiga: hela skärmen, fjädern, klockan) ----------
function tutorial() {
  const W = R.W;
  if (!R.tut) return;
  if (R.tut === 'glid' && W.glideT > 0.35) { R.tut = 'fjader'; G.st8('tips_glid'); }
  if (R.tut === 'fjader' && W.y > FLOOR_H * 0.55) R.tut = 'klocka';
}
export function skipTutorial() { if (R) R.tut = null; S.seen.tut = 1; persist(); G.st8('intro_hoppa'); }

// ---------- ritning ----------
const ox = () => Math.round((V.W - PW) / 2);
const base = () => V.H - V.bot - 34;                       // skärmens y för kamerans nedre kant
const sy0 = (y) => Math.round(base() - (y - R.cam));        // världens y → skärmens y
const woke = (f) => (R.mode === 'main' ? f <= S.rung : (R.wake && f <= R.wake.floor) || false);

export function drawClimb(c) {
  if (!R) return;
  const t = G.t, W = R.W, X = ox(), shake = R.shake > 0 ? Math.round((Math.random() - 0.5) * 4 * R.shake) : 0;
  const midF = Math.max(0, Math.floor((R.cam + 200) / FLOOR_H)), wo = worldOf(midF + 1);
  // himlen (syns genom fönstren och vid sidorna)
  sky(c, 0, 0, V.W, V.H, wo.sky);
  if (wo.id === 'lantern') for (let i = 0; i < 40; i++) { const sx = Math.floor(rnd(i * 13 + 5) * V.W), sy = Math.floor((rnd(i * 7 + 2) * V.H + R.cam * 0.05) % V.H); if (Math.floor(G.t * 2 + i) % 9) rect(c, sx, sy, 1, 1, PAL.cream0); }
  wind(c, 0, 0, V.W, V.H, t, 0.25, PAL.cream0, R.cam * 0.2);
  c.save(); c.translate(shake, 0);
  // våningarna som syns
  const yTop = R.cam + (base() - 0) + 40, yBot = R.cam - 60;
  const f0 = Math.max(0, Math.floor(yBot / FLOOR_H)), f1 = Math.floor(yTop / FLOOR_H);
  const g0 = sy0(0);
  if (g0 < V.H) grass(c, g0);
  for (let f = f0; f <= f1; f++) drawWall(c, f, X);
  for (let f = f0; f <= f1; f++) drawFloor(c, f, X);
  drawWren(c, X);
  // partiklar
  for (const p of R.parts) {
    const px = X + p.x, py = sy0(p.y), a = 1 - p.t / p.life;
    if (p.kind === 'dot') rect(c, px, py, 1, 1, p.col);
    else if (p.kind === 'petal') rect(c, px, py, 2, 2, p.col);
    else if (p.kind === 'plus') text(c, p.txt, px, py, { align: 'c', color: PAL.gold1, outline: PAL.ink0 });
    else if (p.kind === 'text') { c.save(); c.globalAlpha = Math.min(1, a * 2); text(c, p.txt, Math.max(V.cx + 30, Math.min(V.cx + V.cw - 30, px)), py, { align: 'c', color: PAL.cream0, outline: PAL.ink0 }); c.restore(); }
  }
  c.restore();
  if (R.flash > 0.6) rect(c, 0, 0, V.W, V.H, `rgba(255,248,236,${(R.flash - 0.6) * 1.2})`);
  if (R.bubbleFloor != null) { const F = R.T.floor(R.bubbleFloor); if (F) moveBubble(X + folkX(F), sy0(F.top) - 14); }
  drawBubble(c);
  drawHud(c);
}

// gräset vid tornets fot: mellangrön yta, glesa tuvor i ljusare och mörkare grönt, några gula och vita blomprickar
export function grass(c, g0, seed = 0) {
  rect(c, 0, g0, V.W, V.H - g0, PAL.grn2);
  rect(c, 0, g0, V.W, 1, PAL.grn4); rect(c, 0, g0 + 1, V.W, 2, PAL.grn1); rect(c, 0, g0 + 3, V.W, 1, PAL.grn0);
  const hgt = Math.max(1, V.H - g0 - 6);
  for (let i = 0; i < 70; i++) {
    const gx = Math.floor(rnd(seed + i * 5 + 3) * V.W), gy = g0 + 6 + Math.floor(rnd(seed + i * 7 + 1) * hgt), k = i % 7;
    if (k < 3) { rect(c, gx, gy, 1, 2, PAL.grn3); rect(c, gx + 2, gy - 1, 1, 3, PAL.grn3); rect(c, gx + 1, gy, 1, 2, PAL.grn4); }
    else if (k < 5) { rect(c, gx, gy, 1, 2, PAL.grn1); rect(c, gx + 1, gy - 1, 1, 2, PAL.grn0); }
    else if (k === 5) { rect(c, gx, gy, 1, 1, PAL.gold1); rect(c, gx, gy + 1, 1, 1, PAL.grn3); }
    else { rect(c, gx, gy, 1, 1, PAL.cream0); rect(c, gx, gy + 1, 1, 1, PAL.grn3); }
  }
}
// invånaren står på klockavsatsen bredvid klockan (inte under den)
const folkX = (F) => (Math.abs(F.folk.x - PW / 2) < 26 ? F.folk.x + (F.folk.x < PW / 2 ? -40 : 40) : F.folk.x);
// bakväggen för våning f: stenblock och fönster; grå och sömnig tills dess klocka ringt, sedan varm och färgad
function drawWall(c, f, X) {
  const F = R.T.floor(f); if (!F) return;
  const yA = sy0(F.top), yB = sy0(F.y0), w = WORLDS[F.world];
  let awake = woke(f) ? 1 : 0;   // våning f vaknar när dess klocka (högst upp) ringer
  if (R.wake && R.wake.floor === f) awake = Math.min(1, (R.t - R.wake.t0) / 1.2);
  // en sovande våning är dämpad mot varm mörk sten; den vaknar till sin egen färg
  const stone = mix(darken(mix(w.wall, PAL.st3, 0.6), 0.12), w.wall, awake);
  const hi = lighten(stone, 0.18), seam = darken(stone, 0.34), spot = darken(stone, 0.14);
  const top = Math.max(yA, -2), bot = Math.min(yB, V.H + 2);
  if (bot <= top) return;
  rect(c, X, top, PW, bot - top, stone);
  // stenrader: fog, ljus överkant och vänsterkant på varje sten, en och annan detaljpixel
  for (let y = yB - 10, row = 0; y > yA - 1; y -= 10, row++) {
    if (y < -12 || y > V.H + 10) continue;
    rect(c, X, y, PW, 1, seam); rect(c, X, y + 1, PW, 1, hi);
    for (let x = (row % 2 ? 8 : 20), k = 0; x < PW; x += 24, k++) {
      rect(c, X + x, y + 1, 1, 9, seam); rect(c, X + x + 1, y + 2, 1, 8, hi);
      const r0 = rnd(f * 977 + row * 31 + k);
      if (r0 < 0.3) rect(c, X + x + 6 + Math.floor(r0 * 30), y + 4 + (k % 3), 2, 1, spot);
    }
  }
  // fönster med spröjs, fönsterbräda och (i de två första världarna) en blomlåda
  for (let i = 0; i < 3; i++) {
    const wy = yA + 70 + i * 140, wx = X + (i % 2 ? PW - 52 : 22);
    if (wy < -60 || wy > V.H + 10) continue;
    const frame = darken(stone, 0.42), lit = awake > 0.5;
    rect(c, wx - 2, wy + 4, 34, 42, frame); rect(c, wx + 2, wy, 26, 6, frame); rect(c, wx + 6, wy - 2, 18, 4, frame);
    const pane = lit ? mix(w.sky[0], w.sky[1], 0.4) : mix(PAL.st5, PAL.ink1, 0.5);
    rect(c, wx, wy + 6, 30, 38, pane); rect(c, wx + 4, wy + 2, 22, 4, pane); rect(c, wx + 8, wy, 14, 2, pane);
    if (lit) { for (let k = 0; k < 4; k++) rect(c, wx + 3 + k, wy + 18 - k * 3, 1, 3, lighten(pane, 0.45)); rect(c, wx + 18, wy + 30, 1, 3, lighten(pane, 0.45)); }
    rect(c, wx + 14, wy, 2, 44, PAL.tra3); rect(c, wx + 14, wy, 1, 44, PAL.tra2); rect(c, wx, wy + 22, 30, 2, PAL.tra3); rect(c, wx, wy + 22, 30, 1, PAL.tra2);
    // fönsterbrädan
    rect(c, wx - 4, wy + 44, 38, 4, darken(stone, 0.4)); rect(c, wx - 3, wy + 44, 36, 2, lighten(stone, 0.3)); rect(c, wx - 3, wy + 48, 37, 2, SHADE);
    if (lit && F.world <= 1) {
      rect(c, wx + 2, wy + 37, 26, 7, PAL.tra4); rect(c, wx + 3, wy + 38, 24, 5, PAL.tra2); rect(c, wx + 3, wy + 38, 24, 1, PAL.tra1);
      for (let k = 0; k < 6; k++) { const fx = wx + 4 + k * 4; rect(c, fx, wy + 34, 3, 3, PAL.grn2); rect(c, fx + 1, wy + 33, 1, 1, PAL.grn0); rect(c, fx + 1, wy + 34, 1, 1, [PAL.red1, PAL.gold1, PAL.cream0][(k + f) % 3]); }
    }
  }
  // världens dekor på väckta våningar: murgröna, blomkrukor, kugghjul i väggen, lyktor, skiffer
  if (awake > 0.3) {
    for (let i = 0; i < 6; i++) {
      const dx = X + Math.floor(rnd(f * 31 + i) * (PW - 10)), dy = yA + 20 + Math.floor(rnd(f * 17 + i) * (FLOOR_H - 60));
      if (dy < -10 || dy > V.H) continue;
      if (F.world === 0) { for (let k = 0; k < 5; k++) spr(c, 'ivy', dx + (k % 2) * 3, dy + k * 4); }
      else if (F.world === 1) spr(c, 'pot', dx, dy);
      else if (F.world === 2) { const a = t0() * (i % 2 ? 1 : -1); disc(c, dx + 6, dy + 6, 8, selout(PAL.gold3)); disc(c, dx + 6, dy + 6, 7, PAL.gold2); disc(c, dx + 5, dy + 5, 5, PAL.gold1); rect(c, dx + 6 + Math.round(Math.cos(a) * 4), dy + 6 + Math.round(Math.sin(a) * 4), 2, 2, PAL.gold0); disc(c, dx + 6, dy + 6, 2, PAL.gold3); }
      else if (F.world === 4) { if (i % 2) { glow(c, dx + 4, dy + 8, 10, PAL.lamp, 0.6); rect(c, dx + 4, dy - 6, 1, 6, PAL.tra4); spr(c, 'lykta', dx, dy, { alpha: 0.9 }); } else rect(c, dx, dy, 1, 1, PAL.gold0); }
      else { rect(c, dx, dy, 14, 6, darken(stone, 0.3)); rect(c, dx + 1, dy + 1, 12, 4, lighten(stone, 0.12)); rect(c, dx + 1, dy + 1, 12, 1, lighten(stone, 0.3)); }
    }
  }
  // våningsnumret på en träskylt vid golvet
  const lab = String(f + 1), lw = textW(lab) + 8;
  if (yB - 26 > -12 && yB - 26 < V.H) {
    rect(c, X + 6, yB - 13, lw, 2, SHADE);
    rect(c, X + 4, yB - 26, lw, 13, selout(PAL.tra2)); rect(c, X + 5, yB - 25, lw - 2, 11, awake ? PAL.tra1 : PAL.tra3); rect(c, X + 5, yB - 25, lw - 2, 1, awake ? PAL.tra0 : PAL.tra2);
    text(c, lab, X + 4 + lw / 2, yB - 23, { align: 'c', color: awake ? PAL.ink1 : PAL.tra1 });
  }
}
const t0 = () => G.t;

function drawFloor(c, f, X) {
  const F = R.T.floor(f); if (!F) return;
  const t = R.W.t;
  // uppvindar
  for (const z of F.winds) {
    const zx = X + z.x, zy = sy0(z.y + z.h), zh = z.h;
    if (zy > V.H || zy + zh < 0) continue;
    c.save(); c.globalAlpha = 0.16; rect(c, zx, zy, z.w, zh, PAL.cream0); c.restore();
    for (let k = 0; k < 4; k++) {
      const py = zy + zh - ((G.t * 50 + k * zh / 4) % zh);
      const cx = zx + z.w / 2;
      for (let s = 0; s < 4; s++) { rect(c, cx - s - 1, py + s, 1, 1, PAL.cream0); rect(c, cx + s, py + s, 1, 1, PAL.cream0); }
    }
  }
  // avsatserna
  for (const l of F.ledges) {
    const lx = X + Math.round(ledgeX(l, t)), ly = sy0(l.y);
    if (ly < -20 || ly > V.H + 20) continue;
    if (l.base) drawBase(c, F, l, X, ly);
    else drawLedge(c, F, l, lx, ly);
  }
  // klockan hänger ovanför klockavsatsen (= golvet för våning f+1); här ritas klockan för våning f
  const by = sy0(F.top) - 34, bx = X + PW / 2;
  if (by > -40 && by < V.H + 10) {
    const rung = woke(f), swing = R.wake && R.wake.floor === f && R.t - R.wake.t0 < 2.4 ? 1 + (Math.floor((R.t - R.wake.t0) * 6) % 2) : 0;
    rect(c, bx - 25, by - 7, 50, 6, selout(PAL.tra2)); rect(c, bx - 24, by - 6, 48, 4, PAL.tra2); rect(c, bx - 24, by - 6, 48, 1, PAL.tra0); rect(c, bx - 24, by - 3, 48, 1, PAL.tra3);
    rect(c, bx - 23, by - 1, 47, 2, SHADE);
    rect(c, bx - 1, by - 2, 2, 4, PAL.tra4);
    if (rung) glow(c, bx, by + 8, 22, PAL.lamp, 0.8);
    spr(c, 'bell', bx - 7, by + 1, { f: swing, swap: { Y: rung ? PAL.gold1 : PAL.st3, u: rung ? PAL.gold0 : PAL.st2, z: rung ? PAL.gold3 : PAL.st4 } });
    if (!rung && R.mode === 'main' && f === S.rung + 1 && Math.floor(G.t * 2) % 2) text(c, '!', bx + 10, by + 2, { color: PAL.red1, outline: PAL.ink0 });
  }
  // fjädrarna (magneten drar dem lite mot Wren)
  const mr = magnetR(R.W.kite), W = R.W;
  for (const fe of F.feathers) {
    if (W.got.has(F.f + ':' + fe.i)) continue;
    let fx = fe.x, fy = fe.y + Math.sin(G.t * 3 + fe.i) * 1.5;
    const d = Math.hypot(fx - W.x, fy - W.y - 5);
    if (mr && d < mr + 9) { const u = 1 - d / (mr + 9); fx += (W.x - fx) * u * 0.5; fy += (W.y + 5 - fy) * u * 0.5; }
    const sx = X + fx - 3, sy = sy0(fy) - 4;
    if (sy < -10 || sy > V.H) continue;
    spr(c, 'feather', sx, sy, { f: Math.floor(G.t * 2 + fe.i) % 6 === 0 ? 1 : 0 });
  }
  // kugghjul
  for (const g of F.gears) { const p = gearPos(g, t); drawGear(c, X + p.x, sy0(p.y), g.r, p.a); }
  // kråkor
  for (const cr of F.crows) { const p = crowPos(cr, t); const sx = X + p.x - 6, sy = sy0(p.y) - 5; if (sy > -12 && sy < V.H) spr(c, 'crow', sx, sy, { f: Math.floor(G.t * 6 + cr.ph) % 2, flip: p.dir < 0 }); }
  // fladdermöss (1.1)
  for (const b of F.bats || []) { const p = batPos(b, t); const sx = X + p.x - 6, sy = sy0(p.y) - 4; if (sy > -12 && sy < V.H) spr(c, 'bat', sx, sy, { f: Math.floor(G.t * 8 + b.ph) % 2, flip: p.dir < 0 }); }
  // lyktan att samla (1.1): lyser tills den är tagen
  if (F.lantern && R.mode === 'main' && !S.lyktor[F.lantern.i] && !W.got.has('L' + F.f)) {
    const lx = X + F.lantern.x, ly = sy0(F.lantern.y) - 6 + Math.round(Math.sin(G.t * 2.5) * 1.5);
    if (ly > -20 && ly < V.H + 10) { glow(c, lx, ly + 6, 16, PAL.lamp, 0.9 + Math.sin(G.t * 4) * 0.2); spr(c, 'lykta', lx - 4, ly); }
  }
  // invånaren på väckta våningar (står på golvet)
  if (woke(f)) { const sp = FOLK[FOLKS[F.world]].spr, fy = sy0(F.top) - 12; if (fy > -12 && fy < V.H) { shadow(c, X + folkX(F), fy + 12, 11, 3); spr(c, sp, X + folkX(F) - 6, fy, { f: Math.floor(G.t * 1.5 + f) % 4 === 0 ? 1 : 0, flip: folkX(F) > PW / 2 }); } }
}
// avsatsernas material (ljus, bas, skugga, mörk) per värld
const MAT = {
  stone: [PAL.st0, PAL.st2, PAL.st3, PAL.st4], cloud: [PAL.cream0, '#f0e4cc', '#d8c8ac', '#b0a898'],
  brass: [PAL.gold0, PAL.gold1, PAL.gold2, PAL.gold3], slate: ['#8cb0c0', '#6a8ea4', '#4e6e86', '#364e68'],
  lantern: [PAL.tra0, PAL.tra1, PAL.tra2, PAL.tra3],
};
function drawBase(c, F, l, X, ly) {
  const awake = F.f === 0 || woke(F.f - 1), M = MAT[F.kind] || MAT.stone;
  const m = awake ? M : M.map((col) => mix(col, PAL.st5, 0.55));
  rect(c, X - 30, ly + 10, PW + 60, 3, SHADE);
  rect(c, X - 30, ly, PW + 60, 10, selout(m[1]));
  rect(c, X - 30, ly + 1, PW + 60, 8, m[1]);
  rect(c, X - 30, ly + 1, PW + 60, 1, m[0]); rect(c, X - 30, ly + 7, PW + 60, 2, m[2]);
  for (let x = 6; x < PW; x += 16) { rect(c, X + x, ly + 2, 1, 6, m[3]); rect(c, X + x + 1, ly + 2, 1, 5, m[0]); }
}
function drawLedge(c, F, l, lx, ly) {
  const w = l.w, kind = F.kind, C = MAT[kind] || MAT.stone, edge = selout(C[1]);
  if (l.mv) { rect(c, lx + 4, ly - 30, 1, 30, PAL.tra3); rect(c, lx + w - 5, ly - 30, 1, 30, PAL.tra3); rect(c, lx + 4, ly - 30, 1, 30, PAL.tra3); }
  rect(c, lx + 1, ly + 8, w, 2, SHADE);
  rect(c, lx, ly - 1, w, 9, edge); rect(c, lx - 1, ly, w + 2, 7, edge);
  rect(c, lx, ly, w, 7, C[1]); rect(c, lx, ly, w, 1, C[0]); rect(c, lx, ly + 1, 1, 5, C[0]);
  rect(c, lx, ly + 5, w, 2, C[2]); rect(c, lx + w - 1, ly + 1, 1, 5, C[2]);
  if (kind === 'stone' || kind === 'slate') for (let x = 7; x < w - 2; x += 12) { rect(c, lx + x, ly + 1, 1, 5, C[3]); rect(c, lx + x + 1, ly + 1, 1, 4, C[0]); }
  if (kind === 'brass') for (let x = 3; x < w - 2; x += 10) { rect(c, lx + x, ly + 2, 2, 2, C[2]); rect(c, lx + x, ly + 2, 1, 1, PAL.gold0); }
  if (kind === 'cloud') { for (const [dx, dy, r] of [[4, 2, 4], [w - 4, 2, 4], [w / 2, 0, 5]]) disc(c, lx + dx, ly + dy, r + 1, edge); for (const [dx, dy, r] of [[4, 2, 4], [w - 4, 2, 4], [w / 2, 0, 5]]) { disc(c, lx + dx, ly + dy, r, C[1]); disc(c, lx + dx - 1, ly + dy - 1, r - 2, C[0]); } }
  if (kind === 'stone' && F.world === 0 && w > 30) { spr(c, 'ivy', lx + 4, ly + 6); spr(c, 'ivy', lx + 6, ly + 10); }
  if (kind === 'lantern') { for (let x = 9; x < w - 2; x += 14) { rect(c, lx + x, ly + 1, 1, 5, C[3]); rect(c, lx + x + 1, ly + 1, 1, 4, C[0]); } if (l.lamp) { rect(c, lx + w / 2, ly + 7, 1, 3, PAL.tra4); glow(c, lx + w / 2, ly + 15, 9, PAL.lamp, 0.7); spr(c, 'lykta', lx + w / 2 - 4, ly + 9); } }
  if (l.spike) {
    const sx = lx + (l.spike[0] - l.x), sw = l.spike[1] - l.spike[0], se = selout(PAL.st3);
    for (let x = 0; x + 5 <= sw; x += 5) {
      rect(c, sx + x, ly - 1, 5, 1, se); rect(c, sx + x + 1, ly - 2, 3, 1, se); rect(c, sx + x + 2, ly - 5, 1, 3, se);
      rect(c, sx + x + 1, ly - 1, 3, 1, PAL.st2); rect(c, sx + x + 2, ly - 3, 1, 2, PAL.st0); rect(c, sx + x + 3, ly - 1, 1, 1, PAL.st3);
    }
  }
}
// kugghjul: skiva + tänder som roterar
function drawGear(c, x, y, r, a) {
  if (y < -20 || y > V.H + 20) return;
  const e = selout(PAL.gold2);
  shadow(c, x + 2, y + r + 3, r * 2, 3);
  disc(c, x, y, r + 1, e);
  for (let i = 0; i < 8; i++) { const an = a + i * Math.PI / 4, tx = x + Math.cos(an) * (r + 1), ty = y + Math.sin(an) * (r + 1); rect(c, tx - 2, ty - 2, 4, 4, e); rect(c, tx - 1, ty - 1, 2, 2, PAL.gold2); }
  disc(c, x, y, r, PAL.gold2); disc(c, x - 1, y - 1, r - 2, PAL.gold1); disc(c, x, y, 3, PAL.gold3); rect(c, x - 1, y - 1, 1, 1, PAL.gold4);
  rect(c, x + Math.round(Math.cos(a) * (r - 4)) - 1, y + Math.round(Math.sin(a) * (r - 4)) - 1, 2, 2, PAL.gold0);
}

function drawWren(c, X) {
  const W = R.W, look = lookOf(), swap = { X: look.a, O: look.b };
  const x = X + Math.round(W.x), y = sy0(W.y), flip = W.dir < 0;
  let f = W.ground ? Math.floor(G.t * 8) % 2 : W.gliding ? 3 : 2;
  if (R.deadT != null) f = 4;
  const open = !W.ground && R.deadT == null;
  if (open) {
    // draken öppen ovanför, linorna till händerna och svansen fladdrar bakom
    const kx = x - 6 - W.dir * 3, ky = y - 40 - (W.gliding ? 2 : 0);
    const tail = look.tail;
    for (let i = 0; i < 9; i++) rect(c, kx + 6 - W.dir * (i * 2 + 2), ky + 12 + i * 2 + Math.round(Math.sin(G.t * 10 + i) * 1.5), 2, 2, tail[i % tail.length]);
    line(c, kx + 6, ky + 12, x - 6, y - 14, PAL.tra3); line(c, kx + 6, ky + 12, x + 5, y - 14, PAL.tra3);
    spr(c, 'kite', kx, ky, { swap });
  } else if (R.deadT == null) spr(c, 'kitepack', x - 3 - W.dir * 6, y - 17, { swap });
  if (W.ground && R.deadT == null) shadow(c, x, y, 12, 3);
  spr(c, 'wren', x - 7, y - 17, { f, flip });
  // följeslagaren (1.1) flyger lite bakom och ovanför
  const pet = petOf();
  if (pet && R.deadT == null) { R.petX = R.petX == null ? x : R.petX + (x - W.dir * 16 - R.petX) * 0.08; R.petY = R.petY == null ? y : R.petY + (y - 30 - R.petY) * 0.1; spr(c, pet, Math.round(R.petX) - 4, Math.round(R.petY + Math.sin(G.t * 5) * 2), { f: Math.floor(G.t * 7) % 2, flip }); }
  // glidkraften: en liten mätare ovanför när hon glider
  if (W.gliding || (!W.ground && W.stam < glideTime(W.kite) - 0.01)) {
    const fr = W.stam / glideTime(W.kite), bw = 18;
    rect(c, x - bw / 2 - 1, y + 3, bw + 2, 4, PAL.tra4); rect(c, x - bw / 2, y + 4, bw, 2, PAL.tra3); rect(c, x - bw / 2, y + 4, Math.round(bw * fr), 2, fr > 0.3 ? PAL.sky1 : PAL.red1); rect(c, x - bw / 2, y + 4, Math.round(bw * fr), 1, fr > 0.3 ? PAL.sky0 : PAL.red0);
  }
}

const fmtM = (n) => String(n).replace(/\B(?=(\d{3})+(?!\d))/g, ' ');
function drawHud(c) {
  const W = R.W, y = V.top + 4, x = V.cx + 4, w = V.cw - 8;
  panel(c, x, y, w, 23, 'cream');
  const fl = Math.floor(W.y / FLOOR_H) + 1, m = R.mode === 'daily' ? meters(W.best - R.startY) : meters(W.y);
  if (R.mode === 'daily') text(c, L(["TODAY'S TOWER #{0}", 'DAGENS TORN #{0}'], R.day.n), x + 6, y + 3, { color: PAL.red2 });
  else text(c, L(['FLOOR {0}', 'VÅNING {0}'], fl), x + 6, y + 3, { color: PAL.red2 });
  text(c, fmtM(m) + ' m', x + 6, y + 12, { color: PAL.ink1 });
  icon(c, 'feather', x + w - 82, y + 3);
  text(c, String(R.mode === 'daily' ? R.feathers : S.feathers), x + w - 64, y + 8, { color: PAL.ink1 });
  iconButton(c, x + w - 24, y + 1, 'pause', () => G.show('pause'), { size: 20, kind: 'stone' });
  if (R.mode === 'main' && WORLDS[Math.floor(Math.floor(W.y / FLOOR_H + 1) / 10) % WORLDS.length].id === 'lantern') { panel(c, x + w - 82, y + 25, 58, 14, 'cream', false); spr(c, 'lykta', x + w - 78, y + 26); text(c, `${lanternCount()}/${LANTERNS}`, x + w - 64, y + 28, { color: PAL.ink1 }); }
  // guiden på första våningen
  if (R.tut && R.deadT == null) {
    const msg = { hopp: ['TAP to jump', 'TRYCK för att hoppa'], glid: ['HOLD while falling to glide with the kite', 'HÅLL INNE när du faller för att glida'], fjader: ['Feathers buy kite parts in the workshop', 'Fjädrar köper drakdelar i ateljén'], klocka: ['Ring the bell at the top of the floor!', 'Ring i klockan högst upp på våningen!'] }[R.tut];
    const by = V.H - V.bot - 52;
    panel(c, V.cx + 10, by, V.cw - 20, 31, 'cream');
    text(c, L(msg), V.W / 2, by + 5, { align: 'c', color: PAL.ink1 });
    if (R.tut === 'hopp' || R.tut === 'glid') { const p = Math.floor(G.t * 3) % 2; rect(c, V.W / 2 - 4, by - 15 + p * 2, 8, 10, selout(PAL.cream2)); rect(c, V.W / 2 - 3, by - 23 + p * 2, 6, 9, selout(PAL.cream2)); rect(c, V.W / 2 - 3, by - 14 + p * 2, 6, 8, PAL.cream0); rect(c, V.W / 2 - 2, by - 22 + p * 2, 4, 8, PAL.cream0); rect(c, V.W / 2 + 1, by - 14 + p * 2, 2, 7, PAL.cream2); }
    if (R.tut === 'klocka') { const bx = ox() + PW / 2, bys = sy0(FLOOR_H) - 44; if (bys > V.top + 30) text(c, 'v', bx, bys - 6 + Math.round(Math.sin(G.t * 6) * 2), { align: 'c', color: PAL.red1, outline: PAL.cream0, scale: 2 }); }
    button(c, V.cx + V.cw - 82, by + 16, 68, 12, L(['Skip guide', 'Hoppa över']), skipTutorial, { kind: 'cream', quiet: false });
  } else if (R.mode === 'main' && S.rung < 2 && W.ground && !R.tut) {
    text(c, L(['TAP = jump   HOLD = glide', 'TRYCK = hopp   HÅLL = glid']), V.W / 2, V.H - V.bot - 14, { align: 'c', color: PAL.ink1, outline: PAL.cream0 });
  }
}
export const _climb = { get R() { return R; } };
