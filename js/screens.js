// Startskärmen (tornet med Wren och den stora KLÄTTRA-knappen) och alla rutor: paus, tornkartan, ateljén,
// dagens gåva, sviten, dagens torn med uppdragen, resultatet, butiken, kompisar, inställningar, guiden,
// fler spel, notisfrågan och belöningar. Allt nås inom två tryck från startskärmen.
import { V, PAL, rect, panel, spr, disc, glow, sky, wind, rnd, icon, mix, shadow, selout, lighten, darken, SHADE, line } from './gfx.js';
import { text, para, textW, wrap, LINE } from './font.js';
import { hit, button, iconButton, modal, scroll, endScroll, dot } from './ui.js';
import { G, say1 } from './app.js';
import { L, LANG, LANGS, setLang, langName } from './i18n.js';
import { play, music, ambience, musicOn, soundOn, setMusic, setSfx } from './sound.js';
import { WORLDS, FOLK, PARTS, LOOKS, GIFTS, MORE, FLOOR_H, worldOf, worldIdx, PETS, ACH, NY, LANTERNS } from './data.js';
import {
  S, persist, today, checkpoint, floorsWoken, bestM, partCost, buyPart, hasLook, lookOf, streakNow, giftReady, takeGift,
  quests, takeQuest, questReady, nick, rollNick, owns, ORDER, PRODUCTS, meters, buyLook, hasPet, petOf, lanternCount,
} from './state.js';
import { gcVisa, gcFinns } from './gamecenter.js';
import { buy, restore, priceText, canBuy, offered } from './shop.js';
import { askOnce, declineAsk, notisOn, setNotis } from './notify.js';
import { vanner } from './vanner.js';
import { VERSION, WEB, APP_STORE_ID } from './config.js';
import { startClimb, startDaily, current, grass } from './climb.js';
import { dayNo, STARS } from './daily.js';
import { shareResult } from './share.js';

const openUrl = (u) => { try { window.open(u, '_blank'); } catch { /* ok */ } };
const fmt = (n) => String(n).replace(/\B(?=(\d{3})+(?!\d))/g, ' ');
const FOLKS = ['ivy', 'cloud', 'clock', 'storm', 'lantern'];
function bar(c, x, y, w, f, col = PAL.grn1) { rect(c, x, y, w, 7, PAL.tra4); rect(c, x + 1, y + 1, w - 2, 5, PAL.tra3); const fw = Math.round((w - 2) * Math.max(0, Math.min(1, f))); rect(c, x + 1, y + 1, fw, 5, col); rect(c, x + 1, y + 1, fw, 1, PAL.cream0); }
// «Nytt»-märket (1.1): en liten röd lapp
function nyTag(c, x, y) { const t = L(['NEW', 'NY']), w = textW(t) + 6; rect(c, x, y, w, 10, selout(PAL.red2)); rect(c, x + 1, y + 1, w - 2, 8, PAL.red1); text(c, t, x + w / 2, y + 2, { align: 'c', color: PAL.cream0 }); }
const nyOsedd = () => S.nySett !== NY;
// ett moln: gräddvita bollar med sel-out-kontur och en skuggad underkant
function cloud(c, x, y) {
  const B = [[0, 0, 7], [8, -3, 8], [16, 0, 6]], e = selout(PAL.cream3);
  for (const [dx, dy, r] of B) disc(c, x + dx, y + dy, r + 1, e);
  for (const [dx, dy, r] of B) disc(c, x + dx, y + dy, r, PAL.cream2);
  for (const [dx, dy, r] of B) disc(c, x + dx - 1, y + dy - 1, r - 1, PAL.cream0);
}
function stars(c, n, x, y) { for (let i = 0; i < 3; i++) text(c, i < n ? '★' : '☆', x + i * 9, y, { color: i < n ? PAL.gold2 : PAL.st2 }); }
export const productName = (k) => L(PTEXT[k].name);
export function goHome() { G.go('home'); music('meny'); ambience('amb_torn'); }
export function playDaily() { G.show('dagens'); }

// ---------- startskärmen ----------
export function drawHome(c) {
  const t = G.t, cp = checkpoint(), w = worldOf(cp + 1);
  sky(c, 0, 0, V.W, V.H, w.sky);
  wind(c, 0, 0, V.W, V.H, t, 0.35, PAL.cream0, t * 8);
  // moln som driver förbi
  for (let i = 0; i < 6; i++) { const x = ((rnd(i * 7 + 1) * V.W + t * (4 + i)) % (V.W + 60)) - 30, y = V.top + 60 + rnd(i * 3 + 2) * (V.H * 0.55); cloud(c, x, y); }

  // ---- tornet: våningarna runt kontrollpunkten, väckta lyser ----
  const tw = 96, tx = Math.round(V.W / 2 - tw / 2), fh = 34, baseY = V.H - V.bot - 112;
  const lo = Math.max(0, cp - 3);
  grass(c, baseY, 11);
  shadow(c, V.W / 2 + 6, baseY + 3, tw + 34, 7);
  for (let i = 0; i < 9; i++) {
    const f = lo + i, y = baseY - (i + 1) * fh;
    if (y < V.top + 74) break;
    const W2 = WORLDS[worldIdx(f + 1)], awake = f <= S.rung;
    const stone = awake ? W2.wall : mix(W2.wall, PAL.st3, 0.6), hi = lighten(stone, 0.18), seam = darken(stone, 0.34);
    rect(c, tx - 1, y, tw + 2, fh, selout(stone));
    rect(c, tx, y, tw, fh - 1, stone);
    rect(c, tx, y, 1, fh - 1, hi);
    for (let yy = y + 8, row = 0; yy < y + fh - 2; yy += 8, row++) { rect(c, tx, yy, tw, 1, seam); rect(c, tx, yy + 1, tw, 1, hi); for (let xx = tx + (row % 2 ? 6 : 14); xx < tx + tw; xx += 16) { rect(c, xx, yy - 7, 1, 7, seam); rect(c, xx + 1, yy - 6, 1, 6, hi); } }
    // två fönster med spröjs och fönsterbräda
    for (const wx of [tx + 14, tx + tw - 30]) {
      rect(c, wx - 1, y + 9, 18, 18, darken(stone, 0.45));
      const lit = awake ? (Math.floor(t + f) % 7 ? PAL.lamp : PAL.gold1) : mix(PAL.st5, PAL.ink1, 0.5);
      rect(c, wx, y + 10, 16, 16, lit);
      if (awake) { rect(c, wx + 1, y + 11, 2, 1, PAL.cream0); rect(c, wx + 1, y + 12, 1, 2, PAL.cream0); }
      rect(c, wx + 7, y + 10, 2, 16, PAL.tra3); rect(c, wx, y + 17, 16, 2, PAL.tra3); rect(c, wx + 7, y + 10, 1, 16, PAL.tra2); rect(c, wx, y + 17, 16, 1, PAL.tra2);
      rect(c, wx - 2, y + 26, 20, 2, lighten(stone, 0.3)); rect(c, wx - 2, y + 28, 20, 1, SHADE);
      if (awake) glow(c, wx + 8, y + 18, 12, PAL.lamp, 0.5);
    }
    // golvlist (trä på väckta våningar) + klocka i mitten
    rect(c, tx - 5, y + fh - 4, tw + 10, 4, selout(awake ? PAL.tra2 : PAL.st3)); rect(c, tx - 4, y + fh - 3, tw + 8, 2, awake ? PAL.tra1 : PAL.st3); rect(c, tx - 4, y + fh - 3, tw + 8, 1, awake ? PAL.tra0 : PAL.st2);
    const bellY = y + 4, rung = awake, next = f === cp;
    spr(c, 'bell', V.W / 2 - 7, bellY + 6, { swap: { Y: rung ? PAL.gold1 : PAL.st3, u: rung ? PAL.gold0 : PAL.st2, z: rung ? PAL.gold3 : PAL.st4 }, f: next && Math.floor(t * 3) % 2 ? 1 : 0 });
    if (next && Math.floor(t * 2) % 2) text(c, '!', V.W / 2 + 8, bellY + 6, { color: PAL.red1, outline: PAL.ink0 });
    text(c, String(f + 1), tx + tw + 6, y + 12, { color: PAL.cream0, outline: PAL.tra4 });
    // invånaren i fönstret på väckta våningar
    if (awake && i % 2 === 0) spr(c, FOLK[FOLKS[worldIdx(f + 1)]].spr, tx + 16, y + 14, { f: Math.floor(t * 1.2 + f) % 5 === 0 ? 1 : 0 });
  }
  // grunden: sten med ljus överkant
  rect(c, tx - 8, baseY - 2, tw + 16, 6, selout(PAL.st3)); rect(c, tx - 7, baseY - 1, tw + 14, 4, PAL.st2); rect(c, tx - 7, baseY - 1, tw + 14, 1, PAL.st0);
  // Wren med draken ovanför tornet på kontrollpunktens våning
  const wy = baseY - (cp - lo) * fh - 12, bob = Math.round(Math.sin(t * 2) * 2), look = lookOf();
  const kx = V.W / 2 + 30, ky = wy - 46 + bob;
  for (let i = 0; i < 9; i++) rect(c, kx + 6 - i * 2 - 2, ky + 12 + i * 2 + Math.round(Math.sin(t * 6 + i) * 1.5), 2, 2, look.tail[i % look.tail.length]);
  line(c, kx + 6, ky + 13, V.W / 2 + 24, wy + 1, PAL.tra3);
  spr(c, 'kite', kx, ky, { swap: { X: look.a, O: look.b } });
  shadow(c, V.W / 2 + 19, wy + 10, 12, 3);
  spr(c, 'wren', V.W / 2 + 12, wy - 7, { f: Math.floor(t * 0.6) % 4 === 0 ? 5 : 0 });
  const pet = petOf();
  if (pet) spr(c, pet, V.W / 2 - 2, wy - 16 + Math.round(Math.sin(t * 4) * 2), { f: Math.floor(t * 6) % 2 });

  // ---- toppen: loggan och de runda knapparna ----
  const ty = V.top + 6;
  panel(c, V.cx + 4, ty, V.cw - 8, 46, 'stone');
  text(c, 'KITEBELL', V.W / 2, ty + 7, { align: 'c', color: PAL.cream0, outline: PAL.tra4, scale: 2 });
  text(c, 'TOWER', V.W / 2, ty + 27, { align: 'c', color: PAL.gold1, outline: PAL.tra4 });
  iconButton(c, V.cx + 10, ty + 12, 'streak', () => G.show('streak'), { size: 22, badge: streakNow() || null });
  iconButton(c, V.cx + 36, ty + 12, 'settings', () => G.show('settings'), { size: 22 });
  iconButton(c, V.cx + V.cw - 58, ty + 12, 'gift', () => G.show('gift'), { size: 22, dot: giftReady(), on: giftReady() });
  iconButton(c, V.cx + V.cw - 32, ty + 12, 'friends', () => G.show('friends'), { size: 22 });
  // fjädrar och bästa höjd
  const iy = ty + 52;
  panel(c, V.cx + 8, iy, V.cw - 16, 17, 'cream', false);
  icon(c, 'feather', V.cx + 10, iy);
  text(c, fmt(S.feathers), V.cx + 28, iy + 5, { color: PAL.ink1 });
  text(c, L(['Best {0} m', 'Bäst {0} m'], fmt(bestM())), V.cx + V.cw - 12, iy + 5, { align: 'r', color: PAL.red2 });
  hit(V.cx + 8, iy, V.cw / 2, 16, () => G.show('atelier'));

  // ---- KLÄTTRA ----
  const by = V.H - V.bot - 102, bx = V.cx + 8, bw = V.cw - 16;
  panel(c, bx, by, bw, 52, 'brass');
  text(c, L(['{0} · floor {1}', '{0} · våning {1}'], L(w.name), cp + 1), bx + bw / 2, by + 6, { align: 'c', color: PAL.ink1 });
  button(c, bx + 8, by + 18, bw - 16, 28, L(['CLIMB', 'KLÄTTRA']), () => startClimb(cp), { kind: 'red', icon: 'kite' });
  // ---- flikraden: ateljén, kartan, dagens torn, butiken ----
  const ry = V.H - V.bot - 44, gw = Math.floor((V.cw - 12 - 9) / 4);
  const done = !!S.daily[today()]?.done;
  const canAfford = PARTS.some((p) => { const k = partCost(p.id); return k != null && S.feathers >= k; });
  [['atelier', L(['Workshop', 'Ateljé']), () => G.show('atelier'), canAfford],
    ['map', L(['Map', 'Karta']), () => G.show('map'), false],
    ['daily', L(['Daily', 'Dagens']), () => G.show('dagens'), !done || questReady()],
    ['shop', L(['Shop', 'Butik']), () => G.show('shop'), false]].forEach(([ic, lab, fn, d], i) => {
    const x = V.cx + 6 + i * (gw + 3);
    button(c, x, ry, gw, 38, '', fn, { kind: i === 2 ? 'sky' : 'stone', dot: d, noDeco: true });
    icon(c, ic, x + gw / 2 - 8, ry + 4);
    text(c, lab, x + gw / 2, ry + 24, { align: 'c', color: i === 2 ? PAL.ink1 : PAL.cream0, outline: i === 2 ? null : selout(PAL.tra3) });
    if (ic === 'map' && nyOsedd()) nyTag(c, x + gw - 18, ry - 4);
  });
}

// ---------- rutorna ----------
const M = {};
export function drawModal(c) { M[G.modal]?.(c, G.mdata || {}); }

M.pause = (c) => {
  const R = current(), daily = R?.mode === 'daily';
  const r = modal(c, 190, daily ? 160 : 128, L(['Paused', 'Paus']), G.close);
  let y = r.y + 6;
  button(c, r.x + 4, y, r.w - 8, 24, L(['Continue', 'Fortsätt']), G.close, { kind: 'red', icon: 'play' }); y += 32;
  if (daily) { button(c, r.x + 4, y, r.w - 8, 24, L(['Start over', 'Börja om']), () => { G.close(); startDaily(); }, { kind: 'sky', icon: 'restore' }); y += 32; }
  button(c, r.x + 4, y, r.w - 8, 24, L(['Settings', 'Inställningar']), () => { G.modal = 'settings'; }, { icon: 'settings' }); y += 32;
  button(c, r.x + 4, y, r.w - 8, 24, L(['Back to the tower', 'Tillbaka till tornet']), () => { G.modal = null; G.queue = []; goHome(); }, { kind: 'stone', icon: 'back' });
};

// ---------- tornkartan: alla våningar i en lodrät rad ----------
M.map = (c) => {
  const r = modal(c, 236, 380, L(['Tower map', 'Tornkartan']), G.close);
  if (nyOsedd()) { S.nySett = NY; persist(); }
  const cp = checkpoint(), top = cp + 3, rowH = 26;
  const y0 = r.y + para(c, owns('nyckel') ? L(['Your bell key opens every woken floor. Tap one to start there.', 'Din klocknyckel öppnar varje väckt våning. Tryck på en för att börja där.']) : L(['Woken floors glow. You climb on from the last bell you rang.', 'Väckta våningar lyser. Du klättrar vidare från den sista klockan du ringde.']), r.x + 2, r.y, r.w - 4, { color: PAL.ink3, align: 'c' }) * LINE + 4;
  const rows = [];
  for (let f = top; f >= 0; f--) { if ((f + 1) % 10 === 9 || f === top) rows.push({ world: worldIdx(f + 1) }); rows.push({ f }); }
  const H = rows.reduce((s, x) => s + (x.f != null ? rowH : 16), 0);
  const off = scroll(c, 'map', r.x, y0, r.w, r.y + r.h - 26 - y0, H);
  let yy = y0 - off;
  if (!G.mapScrolled) { G.mapScrolled = true; }
  for (const row of rows) {
    if (row.f == null) {
      if (yy > y0 - 16 && yy < r.y + r.h) { const W2 = WORLDS[row.world]; rect(c, r.x, yy + 2, r.w - 4, 12, W2.wall); text(c, L(W2.name), r.x + (r.w - 4) / 2, yy + 4, { align: 'c', color: PAL.cream0 }); if (W2.id === 'lantern') { spr(c, 'lykta', r.x + r.w - 40, yy + 2); text(c, `${lanternCount()}/${LANTERNS}`, r.x + r.w - 8, yy + 4, { align: 'r', color: PAL.gold1 }); if (W2.ny === NY) nyTag(c, r.x + 3, yy + 3); } }
      yy += 16; continue;
    }
    const f = row.f, awake = f <= S.rung, here = f === cp, open = f <= cp;
    if (yy > y0 - rowH && yy < r.y + r.h) {
      panel(c, r.x, yy, r.w - 4, rowH - 3, here ? 'brass' : awake ? 'cream' : 'muted', false);
      spr(c, 'bell', r.x + 4, yy + 4, { swap: { Y: awake ? PAL.gold1 : PAL.st3, u: awake ? PAL.gold0 : PAL.st2, z: awake ? PAL.gold3 : PAL.st4 } });
      text(c, L(['Floor {0}', 'Våning {0}'], f + 1), r.x + 24, yy + 3, { color: awake || here ? PAL.ink1 : PAL.st4 });
      text(c, `${fmt(meters(f * FLOOR_H))} m`, r.x + 24, yy + 12, { color: awake || here ? PAL.ink3 : PAL.st3 });
      if (here) text(c, L(['You are here', 'Du är här']), r.x + r.w - 10, yy + 8, { align: 'r', color: PAL.red2 });
      else if (open) { icon(c, owns('nyckel') ? 'play' : 'key', r.x + r.w - 26, yy + 2); }
      else icon(c, 'lock', r.x + r.w - 26, yy + 2, { alpha: 0.6 });
      if (open) hit(r.x, yy, r.w - 4, rowH - 3, () => {
        if (here || owns('nyckel')) { G.close(); startClimb(f); return; }
        G.modal = 'shop'; G.mdata = { mark: 'nyckel', pitch: L(["The Bell Ringer's Key lets you start from any woken bell, and doubles every feather.", 'Klockringarens nyckel låter dig börja från vilken väckt klocka som helst och dubblar varje fjäder.']) };
      });
    }
    yy += rowH;
  }
  endScroll(c);
  button(c, r.x, r.y + r.h - 22, r.w, 20, L(['Achievements', 'Prestationer']), () => { G.modal = 'ach'; G.st8('prestationer'); }, { kind: 'brass', icon: 'trophy' });
};

// ---------- prestationerna (1.1), samma som i Game Center ----------
M.ach = (c) => {
  const r = modal(c, 236, 380, L(['Achievements', 'Prestationer']), G.close);
  const klara = ACH.filter((a) => S.ach[a.id]).length;
  text(c, L(['{0} of {1} done', '{0} av {1} klara'], klara, ACH.length), r.x + r.w / 2, r.y, { align: 'c', color: PAL.ink3 });
  // raderna är så höga som texten (beskrivningen radbryts; på tyska, franska … blir den ofta två rader)
  const y0 = r.y + 12, bot = r.y + r.h - (gcFinns() ? 26 : 0), tw = r.w - 48;
  const rader = ACH.map((a) => wrap(L(a.how), tw)), hojd = rader.map((ln) => 19 + ln.length * 9);
  const off = scroll(c, 'ach', r.x, y0, r.w, bot - y0, hojd.reduce((s2, h) => s2 + h, 0));
  let yy = y0 - off;
  ACH.forEach((a, i) => {
    const have = !!S.ach[a.id], rowH = hojd[i];
    if (yy >= y0 - rowH && yy <= bot) {
      panel(c, r.x, yy, r.w - 4, rowH - 3, have ? 'cream' : 'muted', false);
      icon(c, a.icon, r.x + 3, yy + 4, { alpha: have ? 1 : 0.5 });
      text(c, L(a.name), r.x + 22, yy + 3, { color: have ? PAL.red2 : PAL.st4 });
      rader[i].forEach((ln, j) => text(c, ln, r.x + 22, yy + 13 + j * 9, { color: have ? PAL.ink3 : PAL.st3 }));
      if (have) icon(c, 'check', r.x + r.w - 22, yy + 4); else icon(c, 'lock', r.x + r.w - 22, yy + 4, { alpha: 0.6 });
    }
    yy += rowH;
  });
  endScroll(c);
  if (gcFinns()) button(c, r.x, r.y + r.h - 22, r.w, 20, 'Game Center', () => gcVisa(), { kind: 'sky', icon: 'trophy' });
};

// ---------- ateljén: drakdelar och utseende ----------
M.atelier = (c) => {
  const r = modal(c, 240, 340, L(['Kite workshop', 'Drakateljén']), G.close);
  icon(c, 'feather', r.x + 2, r.y); text(c, fmt(S.feathers), r.x + 20, r.y + 4, { color: PAL.ink1 });
  if (owns('nyckel')) text(c, L(['Feathers ×2', 'Fjädrar ×2']), r.x + r.w - 4, r.y + 4, { align: 'r', color: PAL.grn3 });
  // två flikar (1.1): drakdelarna och utseendet (duk + följeslagare)
  const tab = G.atTab === 'look' ? 'look' : 'parts', tw = (r.w - 4) / 2;
  button(c, r.x, r.y + 18, tw, 18, L(['Kite parts', 'Drakdelar']), () => { G.atTab = 'parts'; }, { kind: tab === 'parts' ? 'red' : 'cream', noDeco: true });
  button(c, r.x + tw + 4, r.y + 18, tw, 18, L(['Looks', 'Utseende']), () => { G.atTab = 'look'; }, { kind: tab === 'look' ? 'red' : 'cream', noDeco: true });
  if (tab === 'look') { atelierLooks(c, r); return; }
  let y = r.y + 42, short = null;
  for (const p of PARTS) {
    const lv = S.parts[p.id] | 0, max = p.cost.length, cost = partCost(p.id), h = 62;
    panel(c, r.x, y, r.w - 2, h, 'cream', false);
    icon(c, p.icon, r.x + 4, y + 4);
    text(c, L(p.name), r.x + 24, y + 4, { color: PAL.red2 });
    for (let k = 0; k < max; k++) { rect(c, r.x + r.w - 12 - (max - k) * 9, y + 5, 7, 7, PAL.ink0); rect(c, r.x + r.w - 11 - (max - k) * 9, y + 6, 5, 5, k < lv ? PAL.gold1 : PAL.cream2); }
    para(c, L(p.about), r.x + 24, y + 15, r.w - 30, { color: PAL.ink3 });
    if (cost == null) text(c, L(['Complete!', 'Klar!']), r.x + r.w / 2, y + h - 18, { align: 'c', color: PAL.grn3 });
    else {
      const can = S.feathers >= cost;
      if (!can && cost - S.feathers <= 800 && (!short || cost < short.cost)) short = { id: p.id, cost };
      button(c, r.x + 24, y + h - 24, r.w - 32, 20, L(['Upgrade · {0}', 'Uppgradera · {0}'], fmt(cost)), () => {
        if (!buyPart(p.id)) return;
        play('del_ny'); G.st8('del_' + p.id + '_' + S.parts[p.id]);
        say1(L(['{0} level {1}!', '{0} nivå {1}!'], L(p.name), S.parts[p.id]));
        if (partCost(p.id) == null) G.onPartFull?.(p.id);
      }, { kind: can ? 'red' : 'dark', icon: 'feather', disabled: !can, onDisabled: () => say1(L(['Not enough feathers yet. Climb and collect more!', 'Inte tillräckligt med fjädrar än. Klättra och samla fler!'])) });
    }
    y += h + 5;
  }
  y += 4;
  if (short) button(c, r.x, Math.min(y, r.y + r.h - 22), r.w, 20, L(['Feather Basket: 800 feathers · {0}', 'Fjäderkorg: 800 fjädrar · {0}'], priceText('fjaderkorg')), () => doBuy('fjaderkorg'), { kind: 'sky', icon: 'basket' });
  if (short && !G.basketSeen) { G.basketSeen = true; G.st8('fjaderkorg_visad'); }
};

// ateljéns andra flik: drakduken (sex dukar), följeslagarna och lyktsamlingen
function atelierLooks(c, r) {
  let y = r.y + 42;
  text(c, L(['Kite cloth', 'Drakduken']), r.x + 2, y, { color: PAL.red2 }); y += 11;
  const ks = Object.keys(LOOKS), per = 3, kw = Math.floor((r.w - 2 - (per - 1) * 4) / per);
  ks.forEach((k, i) => {
    const x = r.x + (i % per) * (kw + 4), yy = y + Math.floor(i / per) * 48, have = hasLook(k), sel = lookOf() === LOOKS[k], Lk = LOOKS[k];
    panel(c, x, yy, kw, 44, sel ? 'brass' : 'cream', false);
    spr(c, 'kite', x + kw / 2 - 6, yy + 4, { swap: { X: Lk.a, O: Lk.b }, alpha: have ? 1 : 0.4 });
    for (let j = 0; j < 4; j++) rect(c, x + kw / 2 - 1 - j * 2, yy + 18 + j * 2, 2, 2, Lk.tail[j % Lk.tail.length]);
    if (!have) icon(c, 'lock', x + kw - 16, yy + 2);
    if (!have && Lk.cost) { icon(c, 'feather', x + 2, yy + 20); text(c, String(Lk.cost), x + 18, yy + 24, { color: PAL.ink3 }); }
    text(c, L(Lk.short), x + kw / 2, yy + 33, { align: 'c', color: PAL.ink1 });
    hit(x, yy, kw, 44, () => {
      if (have) { S.look = k; persist(); play('klick'); return; }
      if (k === 'regnbage') { G.modal = 'shop'; G.mdata = { mark: 'silke' }; return; }
      if (k === 'norrsken') { G.modal = 'shop'; G.mdata = { mark: 'norrsken' }; return; }
      if (Lk.cost) { if (buyLook(k)) { play('del_ny'); G.st8('drake_' + k); say1(L(['The {0} is yours!', '{0} är din!'], L(Lk.name))); } else say1(L(['{0} feathers needed.', '{0} fjädrar behövs.'], Lk.cost)); return; }
      say1(k === 'lykta' ? L(['Find all ten lanterns in the Lantern Loft.', 'Hitta alla tio lyktor i Lyktloftet.']) : L(['Day 7 of the daily gift gives this kite.', 'Dag 7 i dagens gåva ger den här draken.']));
    });
  });
  y += Math.ceil(ks.length / per) * 48 + 2;
  // följeslagarna (1.1)
  text(c, L(['Companions', 'Följeslagare']), r.x + 2, y, { color: PAL.red2 }); y += 11;
  const ps = [...Object.keys(PETS), ''], pw = Math.floor((r.w - 2 - (ps.length - 1) * 4) / ps.length);
  ps.forEach((k, i) => {
    const x = r.x + i * (pw + 4), have = !k || hasPet(k), sel = (petOf() || '') === k;
    panel(c, x, y, pw, 40, sel ? 'brass' : 'cream', false);
    if (k) spr(c, k, x + pw / 2 - 5, y + 6, { f: Math.floor(G.t * 6) % 2, alpha: have ? 1 : 0.35 }); else icon(c, 'close', x + pw / 2 - 8, y + 4, { alpha: 0.5 });
    if (!have) icon(c, 'lock', x + pw - 16, y + 1);
    text(c, k ? L(PETS[k].name).split(' ').pop().replace(/^./, (s) => s.toUpperCase()) : L(['None', 'Ingen']), x + pw / 2, y + 28, { align: 'c', color: PAL.ink1 });
    hit(x, y, pw, 40, () => {
      if (have) { S.pet = k; persist(); play('klick'); return; }
      if (k === 'uggla') { G.modal = 'shop'; G.mdata = { mark: 'norrsken' }; return; }
      say1(L(PETS[k].how));
    });
  });
  y += 46;
  // lyktsamlingen
  const n = lanternCount();
  panel(c, r.x, y, r.w - 2, 34, 'dark', false);
  spr(c, 'lykta', r.x + 6, y + 6);
  text(c, L(['Lantern collection {0}/{1}', 'Lyktsamlingen {0}/{1}'], n, LANTERNS), r.x + 22, y + 5, { color: PAL.gold1 });
  bar(c, r.x + 22, y + 18, r.w - 30, n / LANTERNS, PAL.gold2);
  if (n >= LANTERNS) text(c, L(['Complete!', 'Komplett!']), r.x + r.w - 8, y + 5, { align: 'r', color: PAL.grn1 });
}

// ---------- sviten ----------
M.streak = (c) => {
  const r = modal(c, 214, 150, L(['Bell streak', 'Klocksviten']), G.close);
  icon(c, 'streak', r.x + 4, r.y + 6);
  text(c, L(['{0} days in a row', '{0} dagar i rad'], streakNow()), r.x + 26, r.y + 10, { color: PAL.red2 });
  para(c, L(["Ring a bell or climb today's tower each day to keep the streak. One missed day a week is forgiven. The streak makes the daily gift bigger.", 'Ring i en klocka eller klättra i dagens torn varje dag för att hålla sviten. En missad dag i veckan förlåts. Sviten gör dagens gåva större.']), r.x + 2, r.y + 30, r.w - 4, { color: PAL.ink1 });
  text(c, L(['Best: {0}', 'Bäst: {0}'], S.streak.best), r.x + 2, r.y + r.h - 12, { color: PAL.ink3 });
};

// ---------- dagens gåva: sju kort ----------
M.gift = (c) => {
  const r = modal(c, 236, 236, L(["Today's gift", 'Dagens gåva']), G.close);
  para(c, L(['One gift for every day you visit. Missing a day never takes anything away.', 'En gåva för varje dag du kommer. En missad dag tar aldrig bort något.']), r.x + 2, r.y, r.w - 4, { color: PAL.ink3, align: 'c' });
  const cw = Math.floor((r.w - 12) / 4), ch = 52, cur = S.gift.i % 7;
  GIFTS.forEach((g, i) => {
    const big = i === 6, col = big ? 2 : i % 4, row = big ? 1 : Math.floor(i / 4);
    const x = r.x + col * (cw + 4), y = r.y + 28 + row * (ch + 6), w = big ? cw * 2 + 4 : cw;
    const took = i < cur || (i === cur && !giftReady()), now = i === cur && giftReady();
    panel(c, x, y, w, ch, now ? 'brass' : took ? 'muted' : 'cream', now);
    text(c, L(['Day {0}', 'Dag {0}'], i + 1), x + w / 2, y + 4, { align: 'c', color: now ? PAL.ink1 : took ? PAL.st3 : PAL.ink3 });
    icon(c, g.part ? 'kite' : g.box ? 'chest' : 'feather', x + w / 2 - 8, y + 16);
    text(c, g.part ? L(['Kite part', 'Drakdel']) : g.box ? L(['Mystery', 'Mysterium']) : `+${g.f}`, x + w / 2, y + 36, { align: 'c', color: now ? PAL.ink1 : took ? PAL.st3 : PAL.ink1 });
    if (took) icon(c, 'check', x + w - 16, y + ch - 16);
  });
  if (giftReady()) button(c, r.x + 10, r.y + r.h - 28, r.w - 20, 26, L(['TAKE IT', 'TA EMOT']), () => {
    const g = takeGift(); if (!g) return;
    play('gava'); G.st8('gava'); G.close();
    const parts = [];
    if (g.f) parts.push(L(['{0} feathers', '{0} fjädrar'], g.f));
    if (g.part) parts.push(L(['{0} +1 level', '{0} +1 nivå'], L(PARTS.find((p) => p.id === g.part).name)));
    if (g.look) parts.push(L(['the Sunrise kite!', 'Soluppgångsdraken!']));
    G.show('reward', { icon: g.part ? 'kite' : 'feather', title: L(['Day {0}', 'Dag {0}'], g.day), body: parts.join(', ') });
  }, { kind: 'red', icon: 'gift' });
  else text(c, L(['Come back tomorrow!', 'Kom tillbaka i morgon!']), r.x + r.w / 2, r.y + r.h - 18, { align: 'c', color: PAL.ink3 });
};

// belöningsruta: { icon | world, title, body }
M.reward = (c, d) => {
  const r = modal(c, 204, 156, null, G.close);
  for (let i = 0; i < 14; i++) { const a = G.t * 2 + i * 0.45; rect(c, r.x + r.w / 2 + Math.cos(a) * (40 + (i % 3) * 6), r.y + 36 + Math.sin(a) * 26, 2, 2, [PAL.red1, PAL.gold1, PAL.grn1, PAL.sky0][i % 4]); }
  glow(c, r.x + r.w / 2, r.y + 34, 30, PAL.lamp, 1.2);
  if (d.world != null) spr(c, FOLK[FOLKS[d.world]].spr, r.x + r.w / 2 - 6, r.y + 26, { f: Math.floor(G.t * 2) % 2 });
  else if (d.pet) spr(c, d.pet, r.x + r.w / 2 - 5, r.y + 28, { f: Math.floor(G.t * 6) % 2 });
  else icon(c, d.icon || 'gift', r.x + r.w / 2 - 8, r.y + 26);
  text(c, d.title || '', r.x + r.w / 2, r.y + 62, { align: 'c', color: PAL.red2 });
  para(c, d.body || '', r.x + 4, r.y + 76, r.w - 8, { color: PAL.ink1, align: 'c' });
  button(c, r.x + 30, r.y + r.h - 26, r.w - 60, 22, 'OK', G.close, { kind: 'green' });
};

// ---------- dagens torn: banan, kompisarna och invånarnas uppdrag ----------
let lb = { list: null, t: -99, busy: false };
function friendsToday() {
  if (G.t - lb.t > 20 && !lb.busy) { lb.t = G.t; lb.busy = true; vanner.lista(today()).then((l) => { lb.list = l?.vanner || vanner.cachad?.()?.vanner || []; lb.busy = false; }).catch(() => { lb.busy = false; }); }
  return lb.list || vanner.cachad?.()?.vanner || [];
}
M.dagens = (c) => {
  const rec = S.daily[today()] || {}, n = dayNo(today());
  const r = modal(c, 240, 392, L(["Today's tower #{0}", 'Dagens torn #{0}'], n), G.close);
  let y = r.y;
  panel(c, r.x, y, r.w - 2, 76, 'brass', false);
  stars(c, rec.stars | 0, r.x + 8, y + 6);
  text(c, rec.done ? L(['Best today: {0} m', 'Bäst i dag: {0} m'], fmt(rec.best)) : L(['Not climbed yet today', 'Inte klättrat än i dag']), r.x + 40, y + 6, { color: PAL.ink1 });
  para(c, L(['Same tower for everyone. Stars at {0}, {1} and {2} m.', 'Samma torn för alla. Stjärnor vid {0}, {1} och {2} m.'], ...STARS), r.x + 8, y + 18, r.w - 18, { color: PAL.ink3 });
  const bw = rec.done ? (r.w - 22) / 2 : r.w - 18;
  button(c, r.x + 8, y + 44, bw, 26, rec.done ? L(['Climb again', 'Klättra igen']) : L(['CLIMB', 'KLÄTTRA']), () => { G.close(); startDaily(); }, { kind: 'red', icon: 'play' });
  if (rec.done) button(c, r.x + 14 + bw, y + 44, bw, 26, L(['Share', 'Dela']), () => shareResult({ n, stars: rec.stars | 0, m: rec.best }), { kind: 'sky', icon: 'share' });
  y += 82;
  // uppdragen
  text(c, L(['Tasks from the tower folk', 'Uppdrag från tornets invånare']), r.x + 2, y, { color: PAL.red2 }); y += 12;
  for (const q of quests()) {
    const done = q.have >= q.n;
    panel(c, r.x, y, r.w - 2, 30, q.taken ? 'muted' : 'cream', false);
    text(c, L(q.t, fmt(q.n)), r.x + 6, y + 4, { color: q.taken ? PAL.st4 : PAL.ink1 });
    bar(c, r.x + 6, y + 16, 90, q.have / q.n, PAL.gold2);
    text(c, `${fmt(Math.min(q.have, q.n))}/${fmt(q.n)}`, r.x + 102, y + 16, { color: q.taken ? PAL.st3 : PAL.ink3 });
    if (q.taken) icon(c, 'check', r.x + r.w - 22, y + 7);
    else if (done) button(c, r.x + r.w - 62, y + 5, 56, 20, `+${q.f}`, () => { const f = takeQuest(q.id); if (f) { play('gava'); G.st8('uppdrag'); say1(L(['+{0} feathers!', '+{0} fjädrar!'], f)); } }, { kind: 'green', icon: 'feather' });
    else { icon(c, 'feather', r.x + r.w - 46, y + 7, { alpha: 0.6 }); text(c, `+${q.f}`, r.x + r.w - 28, y + 11, { color: PAL.ink3 }); }
    y += 34;
  }
  // kompisarna i dag
  y += 2;
  text(c, L(['Friends today', 'Kompisar i dag']), r.x + 2, y, { color: PAL.red2 }); y += 12;
  const list = [{ namn: nick() + ' ★', idag: rec.done ? { stjarnor: rec.stars, tips: rec.best } : null }, ...friendsToday()]
    .sort((a, b) => (b.idag ? b.idag.tips : -1) - (a.idag ? a.idag.tips : -1));
  list.slice(0, 5).forEach((f, i) => {
    const yy = y + i * 13;
    text(c, `${i + 1}. ${f.namn || '?'}`, r.x + 4, yy, { color: PAL.ink1 });
    if (f.idag) { stars(c, f.idag.stjarnor | 0, r.x + r.w - 84, yy); text(c, `${fmt(f.idag.tips | 0)} m`, r.x + r.w - 4, yy, { align: 'r', color: PAL.ink3 }); } else text(c, L(['not yet', 'inte än']), r.x + r.w - 4, yy, { align: 'r', color: PAL.ink4 });
  });
  if (list.length < 2) para(c, L(["Add friends with a code and compare today's tower.", 'Lägg till kompisar med en kod och jämför dagens torn.']), r.x + 2, y + 16, r.w - 4, { color: PAL.ink3, align: 'c' });
  button(c, r.x, r.y + r.h - 22, r.w, 20, L(['Friends', 'Vänner']), () => { G.modal = 'friends'; }, { kind: 'stone', icon: 'friends' });
};

// resultatet efter dagens torn
M.dresult = (c, d) => {
  const r = modal(c, 220, 196, d.record ? L(['New record!', 'Nytt rekord!']) : L(['Good climb!', 'Bra klättrat!']), null);
  glow(c, r.x + r.w / 2, r.y + 20, 26, PAL.lamp, 1);
  text(c, `${fmt(d.m)} m`, r.x + r.w / 2, r.y + 6, { align: 'c', color: PAL.red2, scale: 2 });
  stars(c, d.stars, r.x + r.w / 2 - 13, r.y + 28);
  const nxt = STARS.find((s) => s > d.m);
  text(c, nxt ? L(['Next star at {0} m', 'Nästa stjärna vid {0} m'], nxt) : L(['All three stars!', 'Alla tre stjärnorna!']), r.x + r.w / 2, r.y + 42, { align: 'c', color: PAL.ink3 });
  text(c, L(['{0} bells · {1} feathers', '{0} klockor · {1} fjädrar'], d.bells, d.feathers), r.x + r.w / 2, r.y + 56, { align: 'c', color: PAL.ink1 });
  if (d.best > d.m) text(c, L(['Best today: {0} m', 'Bäst i dag: {0} m'], fmt(d.best)), r.x + r.w / 2, r.y + 70, { align: 'c', color: PAL.ink3 });
  const bw = (r.w - 6) / 2, y = r.y + r.h - 58;
  button(c, r.x, y, bw, 24, L(['Again', 'Igen']), () => { G.close(); startDaily(); }, { kind: 'red', icon: 'restore' });
  button(c, r.x + bw + 6, y, bw, 24, L(['Share', 'Dela']), () => shareResult({ n: d.n, stars: d.bestStars, m: d.best }), { kind: 'sky', icon: 'share' });
  button(c, r.x, y + 30, r.w, 22, L(['Back to the tower', 'Tillbaka till tornet']), () => { G.close(); goHome(); }, { kind: 'stone', icon: 'back' });
};

// ---------- butiken ----------
const PTEXT = {
  nyckel: { name: ["Bell Ringer's Key", 'Klockringarens nyckel'], what: ['Start from any woken bell on the tower map, and get double feathers forever.', 'Börja från vilken väckt klocka som helst på tornkartan, och få dubbla fjädrar för alltid.'] },
  silke: { name: ['Silk Kite', 'Silkesdraken'], what: ['The kite glides 30 % longer, with its own rainbow tail.', 'Draken glider 30 % längre och får en egen regnbågssvans.'] },
  fjaderkorg: { name: ['Feather Basket', 'Fjäderkorg'], what: ['800 feathers for the kite workshop.', '800 fjädrar till drakateljén.'] },
  norrsken: { name: ['Aurora Pack', 'Norrskenspaketet'], what: ['The Aurora kite and the Owlet companion. Looks only, the climb stays the same.', 'Norrskensdraken och följeslagaren Ugglungen. Bara utseende, klättringen är densamma.'] },
  startpaket: { name: ["Climber's Starter Pack", 'Klätterpaketet'], what: ['600 feathers, the Sunrise kite and the Sparrow companion right away.', '600 fjädrar, Soluppgångsdraken och följeslagaren Sparven direkt.'] },
};
let busy = false;
async function doBuy(k) {
  if (busy) return;
  if (!canBuy()) { say1(L(['Purchases are made in the iPhone app.', 'Köp görs i iPhone-appen.'])); return; }
  busy = true;
  const res = await buy(k);
  busy = false;
  if (res === 'ok') { play('kop'); if (G.modal === 'shop') G.close(); G.show('reward', { icon: PRODUCTS[k].icon, title: productName(k), body: L(['Thank you! Your purchase is ready.', 'Tack! Ditt köp är klart.']) }); }
  else if (res === 'pending') say1(L(['The purchase is waiting for approval.', 'Köpet väntar på godkännande.']));
  else if (res === 'error') say1(L(['Could not reach the App Store.', 'Kunde inte nå App Store.']), 'bad');
}
const restoreSay = (n) => say1(n === 'web' ? L(['Purchases are made in the iPhone app.', 'Köp görs i iPhone-appen.']) : n === 'error' ? L(['Could not reach the App Store.', 'Kunde inte nå App Store.']) : n > 0 ? L(['Purchases restored.', 'Köpen är återställda.']) : L(['Nothing to restore.', 'Inget att återställa.']));
M.shop = (c, d) => {
  const r = modal(c, 244, 360, L(['Shop', 'Butik']), G.close);
  let y = r.y;
  if (d.pitch) y += para(c, d.pitch, r.x + 2, y, r.w - 4, { color: PAL.red2, align: 'c' }) * LINE + 4;
  const lst = ORDER.filter((k) => offered(k)), h = 74, top = y, bot = r.y + r.h - 26;
  const off = scroll(c, 'shop', r.x, top, r.w, bot - top, lst.length * (h + 6) + 34);
  y = top - off;
  for (const k of lst) {
    const mark = d.mark === k, own = owns(k) && PRODUCTS[k].once;
    if (y > bot || y + h < top) { y += h + 6; continue; }
    panel(c, r.x, y, r.w - 2, h, mark ? 'brass' : 'cream', false);
    if (mark) { rect(c, r.x - 1, y - 1, r.w, 1, PAL.red1); rect(c, r.x - 1, y + h, r.w, 1, PAL.red1); }
    if (k === 'nyckel') { spr(c, 'bell', r.x + 8, y + 8, { swap: { Y: PAL.gold1 } }); icon(c, 'key', r.x + 14, y + 26); }
    else if (k === 'silke') { spr(c, 'kite', r.x + 10, y + 6, { swap: { X: LOOKS.regnbage.a, O: LOOKS.regnbage.b } }); for (let j = 0; j < 8; j++) rect(c, r.x + 15 - j, y + 20 + j * 2 + Math.round(Math.sin(G.t * 6 + j)), 2, 2, LOOKS.regnbage.tail[j % 5]); }
    else if (k === 'norrsken') { spr(c, 'kite', r.x + 10, y + 6, { swap: { X: LOOKS.norrsken.a, O: LOOKS.norrsken.b } }); spr(c, 'uggla', r.x + 12, y + 30, { f: Math.floor(G.t * 3) % 2 }); }
    else if (k === 'startpaket') { icon(c, 'gift', r.x + 8, y + 8); spr(c, 'sparv', r.x + 12, y + 30, { f: Math.floor(G.t * 6) % 2 }); }
    else { icon(c, 'basket', r.x + 8, y + 10); icon(c, 'feather', r.x + 16, y + 28); }
    if (PRODUCTS[k].ny && nyOsedd()) nyTag(c, r.x + r.w - 30, y + 4);
    text(c, productName(k), r.x + 36, y + 6, { color: PAL.red2 });
    para(c, L(PTEXT[k].what), r.x + 36, y + 18, r.w - 44, { color: PAL.ink1 });
    button(c, r.x + 36, y + h - 24, r.w - 44, 20, own ? L(['✓ Yours', '✓ Din']) : priceText(k), () => doBuy(k), { kind: own ? 'dark' : 'red', disabled: own, onDisabled: () => {} });
    y += h + 6;
  }
  para(c, L(['One-time purchases, no subscriptions. No ads, no tracking. Every floor can be climbed without paying.', 'Engångsköp, inga prenumerationer. Inga annonser, ingen spårning. Varje våning går att klättra utan att betala.']), r.x + 2, y, r.w - 4, { color: PAL.ink3, align: 'c' });
  endScroll(c);
  button(c, r.x + 30, r.y + r.h - 22, r.w - 60, 20, L(['Restore purchases', 'Återställ köp']), async () => restoreSay(await restore()), { kind: 'stone', icon: 'restore' });
};

// ---------- kompisar: sexsiffrig kod, smeknamn ur en fast lista, ingen inloggning ----------
let fr = { list: null, t: -99, code: '', busy: false, entering: false };
M.friends = (c) => {
  const r = modal(c, 240, 340, L(['Friends', 'Vänner']), () => { fr.entering = false; G.close(); });
  if (G.t - fr.t > 20 && !fr.busy) { fr.t = G.t; fr.busy = true; vanner.reg({ namn: nick(), sprak: LANG, rang: floorsWoken(), streak: streakNow() }).then(() => vanner.lista(today())).then((l) => { fr.list = l?.vanner || vanner.cachad?.()?.vanner || fr.list || []; fr.busy = false; }).catch(() => { fr.busy = false; }); }
  const kod = vanner.kod();
  let y = r.y;
  panel(c, r.x, y, r.w, 54, 'dark', false);
  text(c, L(['Your climber code', 'Din klätterkod']), r.x + 8, y + 5, { color: PAL.st2 });
  text(c, kod ? kod.slice(0, 3) + ' ' + kod.slice(3) : '· · ·', r.x + 8, y + 17, { scale: 2, color: PAL.gold1 });
  text(c, nick(), r.x + 8, y + 40, { color: PAL.cream0 });
  iconButton(c, r.x + r.w - 52, y + 28, 'restore', () => { rollNick(); fr.t = -99; }, { size: 20 });
  iconButton(c, r.x + r.w - 26, y + 28, 'share', () => G.invite?.(), { size: 20, on: true });
  y += 60;
  if (fr.entering) {
    text(c, L(["Enter a friend's code", 'Skriv en kompis kod']), r.x + r.w / 2, y + 2, { align: 'c', color: PAL.red2 });
    const shown = (fr.code + '------').slice(0, 6);
    text(c, shown.slice(0, 3) + ' ' + shown.slice(3), r.x + r.w / 2, y + 14, { align: 'c', scale: 2, color: PAL.ink1 });
    const kw = Math.floor((r.w - 8) / 3), kh = 24;
    ['1', '2', '3', '4', '5', '6', '7', '8', '9', '<', '0', 'OK'].forEach((k, i) => {
      const kx = r.x + (i % 3) * (kw + 4), ky = y + 40 + Math.floor(i / 3) * (kh + 4);
      button(c, kx, ky, kw, kh, k, async () => {
        if (k === '<') fr.code = fr.code.slice(0, -1);
        else if (k === 'OK') {
          if (fr.code.length !== 6) return;
          const res = await vanner.laggTill(fr.code);
          if (res?.ok) { fr.list = res.vanner || fr.list; fr.entering = false; fr.code = ''; play('gava'); say1(L(['Friend added!', 'Kompis tillagd!'])); G.st8('kompis'); } else { play('fel'); say1(res?.fel === 'kod' ? L(['No player has that code.', 'Ingen spelare har den koden.']) : res?.fel === 'egen' ? L(['That is your own code.', 'Det är din egen kod.']) : L(['Could not reach the server.', 'Kunde inte nå servern.']), 'bad'); }
        } else if (fr.code.length < 6) fr.code += k;
      }, { kind: k === 'OK' ? (fr.code.length === 6 ? 'red' : 'dark') : 'cream', noDeco: true });
    });
    button(c, r.x + 40, y + 40 + 4 * (kh + 4) + 2, r.w - 80, 20, L(['Cancel', 'Avbryt']), () => { fr.entering = false; fr.code = ''; }, { kind: 'stone' });
    return;
  }
  button(c, r.x, y, r.w, 22, L(['Add a friend with a code', 'Lägg till kompis med kod']), () => { fr.entering = true; fr.code = ''; }, { kind: 'green', icon: 'friends' });
  y += 28;
  const list = fr.list || vanner.cachad?.()?.vanner || [];
  if (!list.length) { para(c, fr.busy && !fr.list ? L(['Looking for your friends …', 'Letar efter dina kompisar …']) : L(["No friends yet. Share your code, and you will see each other's daily tower and who is online.", 'Inga kompisar än. Dela din kod, så ser ni varandras dagliga torn och vem som är inne.']), r.x + 6, y + 8, r.w - 12, { color: PAL.ink3, align: 'c' }); return; }
  const rowH = 30, off = scroll(c, 'friends', r.x, y, r.w, r.y + r.h - y, list.length * rowH);
  list.forEach((f, i) => {
    const yy = y + i * rowH - off;
    panel(c, r.x, yy, r.w - 4, rowH - 3, 'cream', false);
    rect(c, r.x + 6, yy + 10, 6, 6, PAL.ink0); rect(c, r.x + 7, yy + 11, 4, 4, f.inne ? PAL.grn1 : PAL.st2);
    text(c, f.namn || '?', r.x + 18, yy + 5, { color: PAL.ink1 });
    text(c, L(['{0} bells', '{0} klockor'], f.rang | 0) + (f.streak ? ` · ${f.streak} ` + L(['days', 'dagar']) : ''), r.x + 18, yy + 15, { color: PAL.ink3 });
    if (f.idag) { stars(c, f.idag.stjarnor | 0, r.x + r.w - 38, yy + 5); text(c, `${fmt(f.idag.tips | 0)} m`, r.x + r.w - 10, yy + 15, { align: 'r', color: PAL.grn3 }); } else text(c, L(['not yet today', 'inte än i dag']), r.x + r.w - 10, yy + 10, { align: 'r', color: PAL.ink4 });
  });
  endScroll(c);
};

// ---------- inställningar ----------
function toggle(c, x, y, w, label, on, fn, ic) {
  icon(c, ic, x, y + 2);
  text(c, label, x + 20, y + 6, { color: PAL.ink1 });
  const bx = x + w - 30;
  hit(x, y, w, 20, fn);
  rect(c, bx, y + 4, 30, 13, PAL.ink0); rect(c, bx + 1, y + 5, 28, 11, on ? PAL.grn1 : PAL.st2);
  rect(c, bx + (on ? 17 : 1), y + 5, 12, 11, PAL.ink0); rect(c, bx + (on ? 18 : 2), y + 6, 10, 9, PAL.cream0);
}
M.settings = (c) => {
  const r = modal(c, 232, 352, L(['Settings', 'Inställningar']), G.close);
  let y = r.y;
  toggle(c, r.x + 2, y, r.w - 4, L(['Music', 'Musik']), musicOn(), () => setMusic(!musicOn()), musicOn() ? 'music' : 'music_off'); y += 23;
  toggle(c, r.x + 2, y, r.w - 4, L(['Sound', 'Ljud']), soundOn(), () => setSfx(!soundOn()), soundOn() ? 'sound' : 'sound_off'); y += 23;
  toggle(c, r.x + 2, y, r.w - 4, L(['Reminders', 'Påminnelser']), notisOn(), () => setNotis(!notisOn()), notisOn() ? 'bell' : 'bell_off'); y += 23;
  // språket (15 språk, 1.1): ikon, «Språk» och en knapp med det valda språket som öppnar listan
  icon(c, 'language', r.x + 2, y + 2); text(c, L(['Language', 'Språk']), r.x + 22, y + 6, { color: PAL.ink1 });
  button(c, r.x + r.w - 100, y + 1, 98, 19, langName(), () => { G.modal = 'lang'; }, { kind: 'cream', noDeco: true }); y += 28;
  const b = (label, ic, fn, kind = 'cream') => { button(c, r.x, y, r.w, 22, label, fn, { kind, icon: ic }); y += 27; };
  b(L(['More games from 8bitcat', 'Fler spel från 8bitcat']), 'more', () => { G.modal = 'more'; G.st8('fler_spel'); }, 'green');
  b(L(['How to play', 'Så spelar du']), 'info', () => { G.modal = 'guide'; G.guideStep = 0; }, 'sky');
  b(L(['Restore purchases', 'Återställ köp']), 'restore', async () => restoreSay(await restore()));
  b(L(['Rate the game', 'Betygsätt spelet']), 'rate', () => openUrl(`https://apps.apple.com/app/id${APP_STORE_ID}?action=write-review`));
  b(L(['Reset my climber code', 'Nollställ min klätterkod']), 'friends', async () => {
    if (G.resetAsk !== Math.floor(G.t / 8)) { G.resetAsk = Math.floor(G.t / 8); say1(L(['Tap again to erase your code and friends from the server.', 'Tryck igen för att radera din kod och dina vänner från servern.'])); return; }
    const q = await vanner.nollstall(); G.resetAsk = null;
    say1(q.ok ? L(['Erased. You have a new code.', 'Raderat. Du har fått en ny kod.']) : L(['Could not reach the server. Try again later.', 'Kunde inte nå servern. Försök igen senare.']), q.ok ? 'good' : 'bad');
  });
  const half = (r.w - 4) / 2;
  button(c, r.x, y, half, 22, L(['Privacy', 'Integritet']), () => openUrl(WEB + 'privacy.html'), { kind: 'cream', icon: 'info' });
  button(c, r.x + half + 4, y, half, 22, 'Support', () => openUrl(WEB + 'support.html'), { kind: 'cream', icon: 'info' });
  text(c, `Kitebell Tower ${VERSION}${G.appinfo ? ' · ' + G.appinfo : ''}`, r.x + r.w / 2, r.y + r.h - 10, { align: 'c', color: PAL.ink4 });
  text(c, '8bitcat', r.x + r.w / 2, r.y + r.h - 21, { align: 'c', color: PAL.ink4 });
};

// ---------- så spelar du (öppnas från inställningarna; guiden på våning 1 visas första gången) ----------
const GUIDE = [
  ['play', ['Jump', 'Hoppa'], ['Wren runs by herself and turns at the walls. Tap anywhere to jump up to the next ledge.', 'Wren springer själv och vänder vid väggarna. Tryck var som helst för att hoppa upp till nästa avsats.']],
  ['kite', ['Glide', 'Glida'], ['Hold your finger down while falling. The kite opens and Wren glides across wide gaps. The bar under her shows how long the kite lasts.', 'Håll fingret nere när du faller. Draken öppnas och Wren glider över breda glipor. Mätaren under henne visar hur länge draken orkar.']],
  ['bell', ['Ring the bells', 'Ring i klockorna'], ['A sleeping bell waits at the top of every floor. Ring it and the floor wakes up. If you fall, you start again at the last bell.', 'En sovande klocka väntar högst upp på varje våning. Ring i den så vaknar våningen. Faller du börjar du om vid den senaste klockan.']],
  ['atelier', ['The workshop', 'Ateljén'], ['Feathers buy longer wings, a double jump and a wind magnet. Open the Workshop at the bottom of the tower screen.', 'Fjädrar köper längre vingar, dubbelhopp och vindmagnet. Öppna Ateljé längst ned på tornskärmen.']],
  ['lantern', ['Lanterns and companions', 'Lyktor och följeslagare'], ['High up in the Lantern Loft hang ten paper lanterns. Find them all for a new kite and a little moth that flies with you. Pick kites and companions under Looks in the Workshop.', 'Högt upp i Lyktloftet hänger tio papperslyktor. Hitta alla för en ny drake och en liten mal som flyger med dig. Välj drake och följeslagare under Utseende i Ateljén.']],
  ['daily', ['Every day', 'Varje dag'], ["Today's tower is the same for everyone: climb as high as you can and compare with friends. Take the daily gift and the tasks too.", 'Dagens torn är samma för alla: klättra så högt du kan och jämför med kompisar. Ta också dagens gåva och uppdragen.']],
];
M.guide = (c) => {
  const n = GUIDE.length, i = Math.max(0, Math.min(n - 1, G.guideStep | 0)), [ic, t, body] = GUIDE[i];
  const done = () => { G.close(); G.st8('guide_klar'); };
  const r = modal(c, 220, 214, L(['How to play', 'Så spelar du']), done);
  panel(c, r.x + r.w / 2 - 22, r.y + 2, 44, 36, 'brass', false);
  icon(c, ic, r.x + r.w / 2 - 8, r.y + 12);
  text(c, L(t), r.x + r.w / 2, r.y + 46, { align: 'c', color: PAL.red2 });
  para(c, L(body), r.x + 6, r.y + 60, r.w - 12, { color: PAL.ink1 });
  for (let k = 0; k < n; k++) { const dx = Math.round(r.x + r.w / 2 - (n - 1) * 5 + k * 10 - 3); rect(c, dx, r.y + r.h - 40, 6, 6, PAL.ink0); rect(c, dx + 1, r.y + r.h - 39, 4, 4, k === i ? PAL.red1 : PAL.cream2); }
  const bw = (r.w - 8) / 2, by = r.y + r.h - 26;
  if (i > 0) button(c, r.x, by, bw, 22, L(['Back', 'Tillbaka']), () => { G.guideStep = i - 1; }, { kind: 'cream' });
  else button(c, r.x, by, bw, 22, L(['Skip', 'Hoppa över']), done, { kind: 'cream' });
  button(c, r.x + bw + 8, by, bw, 22, i < n - 1 ? L(['Next', 'Nästa']) : L(['Done', 'Klar']), () => { if (i < n - 1) G.guideStep = i + 1; else done(); }, { kind: 'red' });
};

// ---------- fler spel ----------
const moreIcons = {};
// ikonen: Apples (mzstatic) när listan kom från appar.8bitcat.io, annars spelets egen img/more/<id>.jpg
function moreIcon(g) {
  const k = g.ikon || g.id;
  if (!(k in moreIcons)) {
    const i = new Image(); moreIcons[k] = null;
    i.onload = () => { moreIcons[k] = i; };
    i.onerror = () => { if (g.ikon) { delete moreIcons[k]; g.ikon = ''; } };
    i.src = g.ikon || `img/more/${g.id}.jpg`;
  }
  return moreIcons[k];
}
// «Fler spel från 8bitcat»: listan från appar.8bitcat.io via flerspel8 (sparad 12 h); utan nät MORE i data.js
const BUNDLE = 'io.eightbitcat.kitebelltower';
const reservMore = () => MORE.filter((g) => g.id !== APP_STORE_ID && (!g.bara || g.bara === LANG))
  .map((g) => ({ id: g.id, bundle: '', namn: g[LANG] || g.en || g.sv, ikon: '', url: `https://apps.apple.com/app/id${g.id}?pt=129555837&ct=kitebell-flerspel&mt=8` }));
const fler = { list: null, lang: null, busy: false };
function flerLista() {
  if ((!fler.list || fler.lang !== LANG) && !fler.busy) {
    fler.busy = true; fler.lang = LANG;
    const reserv = reservMore();
    const p = window.flerspel8?.hamta ? window.flerspel8.hamta({ app: 'kitebelltower', bundle: BUNDLE, reserv }) : Promise.resolve(reserv);
    p.then((l) => { fler.list = (l || []).filter((g) => g && g.id !== APP_STORE_ID && g.bundle !== BUNDLE); }, () => { fler.list = reserv; })
      .finally(() => { fler.busy = false; if (!fler.list?.length) fler.list = reserv; });
  }
  return fler.list || reservMore();
}
M.more = (c) => {
  const r = modal(c, 236, 340, L(['More games', 'Fler spel']), G.close);
  const list = flerLista();
  const y0 = r.y + para(c, L(['Other games and apps from 8bitcat. A tap opens the App Store.', 'Andra spel och appar från 8bitcat. Ett tryck öppnar App Store.']), r.x + 2, r.y, r.w - 4, { color: PAL.ink3 }) * LINE + 4;
  const rowH = 38, off = scroll(c, 'more', r.x, y0, r.w, r.y + r.h - y0, list.length * rowH);
  list.forEach((g, i) => {
    const yy = y0 + i * rowH - off;
    if (yy < y0 - rowH || yy > r.y + r.h) return;
    panel(c, r.x, yy, r.w - 4, rowH - 4, 'cream', false);
    const im = moreIcon(g);
    rect(c, r.x + 3, yy + 2, 30, 30, PAL.ink0);
    if (im) { c.save(); c.imageSmoothingEnabled = true; c.drawImage(im, r.x + 4, yy + 3, 28, 28); c.restore(); }
    para(c, g.namn, r.x + 38, yy + 6, r.w - 64, { color: PAL.ink1 });
    icon(c, 'play', r.x + r.w - 24, yy + 9);
    hit(r.x, yy, r.w - 4, rowH - 4, () => { G.st8('fler_spel_tryck'); openUrl(g.url || `https://apps.apple.com/app/id${g.id}`); });
  });
  endScroll(c);
};

// spelets egen ruta före Apples fråga om notiser (efter första ringda klockan)
M.notis = (c) => {
  const r = modal(c, 220, 192, L(['The tower is waking up', 'Tornet vaknar']), null);
  spr(c, 'pim', r.x + 4, r.y + 8, { f: Math.floor(G.t * 2) % 2 });
  para(c, L(["You rang your first bell! Today's tower gets a new course every day, and friends can beat your height. Shall I tell you when?", 'Du ringde din första klocka! Dagens torn får en ny bana varje dag, och kompisar kan slå din höjd. Ska jag säga till när?']), r.x + 24, r.y + 2, r.w - 26, { color: PAL.ink1 });
  para(c, L(['At most one reminder a day. Turn it off in the settings.', 'Högst en påminnelse om dagen. Stäng av i inställningarna.']), r.x + 2, r.y + 84, r.w - 4, { color: PAL.ink3, align: 'c' });
  button(c, r.x, r.y + r.h - 52, r.w, 24, L(['Yes, remind me', 'Ja, påminn mig']), () => { G.close(); askOnce(); }, { kind: 'red', icon: 'bell' });
  button(c, r.x + 30, r.y + r.h - 22, r.w - 60, 20, L(['Not now', 'Inte nu']), () => { declineAsk(); G.close(); }, { kind: 'cream' });
};
export { dot };
