// Startskärmen (rummet, burken med Jarlingen, mätarna och knapparna) och alla rutor: mata, formboken, möblerna och
// temana, vänner och besök, presenter, butiken, dagens gåva, sviten, förvandlingen, namnet, inställningar, språk,
// guiden, fler spel och notisfrågan. Allt nås inom två tryck från startskärmen (grundregel 2).
import { V, PAL, rect, panel, glow, icon, selout, SHADE, mix, rnd } from './gfx.js';
import { text, para, textW, wrap, LINE } from './font.js';
import { hit, button, iconButton, modal, scroll, endScroll, dot, fingerNu } from './ui.js';
import { G, say1 } from './app.js';
import { L, Lp, LANG, LANGS, setLang, langName } from './i18n.js';
import { play, music, ambience, musicOn, soundOn, setMusic, setSfx } from './sound.js';
import { FORMS, formOf, JARLING_FORMS, SKYMNING_FORMS, VINTER_FORMS, FOOD, FURN, furnOf, THEMES, THEME_ORDER, WISHES, PRESENTS, GIFTS, MORE, NEIGHBOUR, HATTAR, MAL, STUND, LV_MAX, lvStil } from './data.js';
import {
  S, persist, jar, today, streakNow, giftReady, takeGift, nick, rollNick, owns, ORDER, PRODUCTS, mossLeft, takeMoss,
  ownsFurn, buyFurn, furnLv, lvNext, lvUp, stundNu, ownsTheme, randomName, isNight, hour, dayCount, glim, winter, hogtid,
} from './state.js';
import {
  tick, hearts, isEgg, isAdult, growNeed, growHave, growLeft, newEggReady, hatch, newEgg, feed, cleaned, sleep, wake,
  sleepGlimmer, wantNow, dirt, visited, placedFurniture, sleptEnough, petted, minnen,
} from './jarling.js';
import { creatureSprite, creature, silhouette, egg, jarArt, room, smallJar, burkBild, furnIcon, skyPhase, mini, sparkle, flySprite, wallSnow, garland, jarFrost, bow, easterEgg } from './art.js';
import { bubbla, ritaKort } from './mobler.js';
import { buy, restore, priceText, canBuy } from './shop.js';
import { askOnce, declineAsk, notisOn, setNotis } from './notify.js';
import { vanner } from './vanner.js';
import { VERSION, WEB, APP_STORE_ID, BUNDLE } from './config.js';
import { startLek } from './lek.js';
import { shareForm } from './share.js';
import { kanFota, fotoCanvas, delaFoto, FW, FH } from './foto.js';

const openUrl = (u) => { try { window.open(u, '_blank'); } catch { /* ok */ } };
const fmt = (n) => String(n).replace(/\B(?=(\d{3})+(?!\d))/g, ' ');
export const productName = (k) => L(PTEXT[k].name);
export const formName = (id) => L(formOf(id).name);
export function goHome() { G.go('home'); G.stad = null; music(isNight() ? 'natt' : 'meny'); ambience(isNight() ? 'amb_natt' : 'amb_dag'); }
// kortar en rad med … så att den ryms i w bildpunkter
const fit = (s, w) => { if (textW(s) <= w) return s; while (s.length > 1 && textW(s + '…') > w) s = s.slice(0, -1); return s.trimEnd() + '…'; };
const found = (list) => list.filter((f) => S.forms[f.id]).length;
G.rects = {};
// ägget: tre tryck kläcker det
G.eggTaps = 0;

// en mätare: rundad ränna med blank fyllning (9 hög, ritas från y − 1)
function bar(c, x, y, w, f, col) {
  y -= 1; w = Math.round(w); const m = selout(PAL.tra3);
  rect(c, x + 1, y, w - 2, 9, m); rect(c, x, y + 1, w, 7, m); rect(c, x + 1, y + 1, w - 2, 7, PAL.tra4); rect(c, x + 1, y + 1, w - 2, 1, selout(PAL.tra4));
  const fw = Math.round((w - 2) * Math.max(0, Math.min(1, f)));
  if (fw > 0) { rect(c, x + 1, y + 1, fw, 7, mix(col, PAL.ink0, 0.22)); rect(c, x + 1, y + 1, fw, 5, col); rect(c, x + 1, y + 1, fw, 1, mix(col, '#ffffff', 0.5)); if (fw > 6) rect(c, x + 3, y + 3, Math.min(8, fw - 4), 1, PAL.cream0); }
}
function heartsRow(c, x, y, n) { for (let i = 0; i < 5; i++) icon(c, i < n ? 'heart' : 'heart0', x + i * 13, y + 2, { liten: true }); }
// priset på en sak man inte har: glimmer och siffran nederst i rutan
function pris(c, x, y, w, n, can) { const x0 = Math.round(x + (w - 15 - textW(String(n))) / 2); icon(c, 'glimmer', x0, y, { liten: true, alpha: can ? 1 : 0.6 }); text(c, String(n), x0 + 15, y + 3, { color: can ? PAL.ink1 : PAL.st4 }); }
// burken står på bordet strax ovanför önskeskylten; omsorgsknapparna ligger under
const careY = () => V.H - V.bot - 92;
const tableY = () => careY() - 46;
const HUD_H = 72;
const jarBox = () => { const w = Math.min(V.cw - 74, 152), h = Math.max(130, Math.min(166, tableY() + 2 - (V.top + HUD_H + 36))); return { x: Math.round(V.W / 2 - w / 2), y: tableY() + 2 - h, w, h }; };
// G.anim: { kind: 'ata' | 'glad' | 'gaspar' | 'strack', t0 } – korta animationer i burken
const animPose = () => { const a = G.anim; if (!a) return null; const age = G.t - a.t0; if (age > (a.len || 1.6)) { G.anim = null; return null; } return a.kind; };
// hatten Jarlingen bär (i vinterveckan julmössan, om ingen annan är vald och den inte tagits av)
export const hatOf = (J = jar()) => (J.hatt && S.hattar[J.hatt] ? J.hatt : J.hatt !== 'ingen' && winter() ? 'julmossa' : null);
// den första dagen: en liten lista i stället för önskemålet (mata och leka ger den första omsorgsdagen)
const firstDay = (J) => J.fam === 'j' && J.cycle === 0 && J.stage === 1 && !J.care.length && !J.sleep;
// gången fram och tillbaka i burken, och små påhitt var 6–10:e sekund (hoppa, titta sig om, sätta sig, vinka)
const WALK = { x: 0, dir: 1, lt: 0, next: 5, idle: null };
const IDLE_LEN = { hopp: 0.9, titta: 1.8, sitta: 2.2, vinka: 1.5 };
function walkStep(t, still) {
  const dt = Math.min(0.1, Math.max(0, t - WALK.lt)); WALK.lt = t;
  if (still) { WALK.idle = null; return; }
  if (!WALK.idle && t >= WALK.next) WALK.idle = { kind: ['hopp', 'titta', 'sitta', 'vinka'][Math.floor(Math.random() * 4)], t0: t };
  if (WALK.idle && t - WALK.idle.t0 > IDLE_LEN[WALK.idle.kind]) { WALK.idle = null; WALK.next = t + 6 + Math.random() * 4; }
  if ((!WALK.idle || WALK.idle.kind === 'hopp') && !G.anim) { WALK.x += WALK.dir * 7 * dt; if (WALK.x > 18) { WALK.x = 18; WALK.dir = -1; } if (WALK.x < -18) { WALK.x = -18; WALK.dir = 1; } }
}
// små effekter i burken: städgnistor med +3 (G.fx), glansen efter städningen (G.gleam), hjärtan efter en omsorgsdag (G.hjartan)
G.fx = [];
// u6: önskeskylten är en knapp som leder dit önskemålet görs
const lekStart = () => (S.tot.lek >= 1 ? G.show('lekval') : startLek('flugor'));
const WISH_GO = {
  bar: () => G.show('mata'), mossa: () => G.show('mata'), leka: lekStart, snoflinga: () => startLek('flugor'),
  stada: () => startStad(), mobel: () => { G.show('mobler'); G.mbTab = 'mobel'; G.st8('mobler_oppnad'); }, besok: () => G.show('friends'), sova: () => toggleSleep(),
};
function wishSign(c, x, y, w, want, t) {
  const fn = WISH_GO[want], h = 22;
  const nere = hit(x, y, w, h, fn ? () => { G.st8('onskan_tryck'); fn(); } : null);
  const d = nere ? 1 : 0;
  rect(c, x + 1, y + h, w - 2, 2, 'rgba(30,26,20,0.26)');
  panel(c, x, y + d, w, h - d, 'brass', false);
  // ram: en ljus inre linje så att skylten ser ut som en knapp
  rect(c, x + 2, y + d + 2, w - 4, 1, PAL.gold0); rect(c, x + 2, y + h - 3, w - 4, 1, PAL.gold3);
  if (!fn) return;
  // pilen till höger rör sig lite, så att man ser att skylten går att trycka på
  const ax = x + w - 10 + (Math.floor(t * 3) % 3 === 0 ? 1 : 0), ay = y + d + Math.round(h / 2) - 3;
  for (let k = 0; k < 4; k++) rect(c, ax + k, ay + k, 2, 7 - k * 2 > 0 ? 7 - k * 2 : 1, PAL.red2);
}

// ---------- startskärmen ----------
// s5: påskens äggjakt – tre ägg om dagen gömda i burkens mossa
const PASK_FARG = ['#ff9ec4', '#a8e4f0', '#f6d050', '#a8d65a', '#c8a0e8'];
function paskAgg(B) {
  const d = today(), n = +d.replace(/-/g, '') % 9973;
  if (!S.pask || S.pask.d !== d) S.pask = { d, hittat: [] };
  const fy = B.y + B.h - 16;
  return [0, 1, 2].filter((i) => !S.pask.hittat.includes(i)).map((i) => ({ i, x: Math.round(B.x + 16 + ((i + rnd(n + i * 7)) / 3) * (B.w - 32)), y: fy + 3 + Math.floor(rnd(n * 3 + i) * 6), col: PASK_FARG[(n + i) % PASK_FARG.length] }));
}
// s4: klappa (håll fingret på burken) och kittla (dra fram och tillbaka)
const KL = { t: 0, held: 0, lastHeld: 0, lastX: null, dir: 0, flips: 0, amt: 0, purrT: 0, giggleT: 0, roll: null, cd: '' };
function klappLage(J, B, HT, t) {
  const F = fingerNu(), dt = Math.min(0.1, Math.max(0, t - KL.t)); KL.t = t;
  const kan = !isEgg(J) && !J.sleep && !G.stad && !HT && !G.modal && G.screen === 'home';
  const inne = F.startX >= B.x && F.startX < B.x + B.w && F.startY >= B.y + 10 && F.startY < B.y + B.h;
  if (!kan || !F.nere || !inne) { if (KL.held) KL.lastHeld = KL.held; KL.held = 0; KL.lastX = null; KL.dir = 0; KL.flips = 0; return null; }
  if (!KL.held) KL.lastHeld = 0;
  let k = null;
  if (!F.drog) { KL.held += dt; if (KL.held > 0.35) k = 'klappa'; }
  else {
    KL.held = Math.max(KL.held, 0.36);
    if (KL.lastX == null) KL.lastX = F.x;
    const dx = F.x - KL.lastX;
    if (Math.abs(dx) > 4) { const d = Math.sign(dx); if (KL.dir && d !== KL.dir) KL.flips++; KL.dir = d; KL.lastX = F.x; }
    k = KL.flips >= 2 ? 'kittla' : 'klappa';
  }
  KL.amt += dt;
  if (k === 'klappa' && t > KL.purrT) { play('kurr', 0.45, 0.72); KL.purrT = t + 0.9; }
  if (k === 'kittla' && t > KL.giggleT) { play('fniss', 0.7, 0.95 + Math.random() * 0.15); KL.giggleT = t + 0.42; }
  if (k === 'kittla' && KL.flips >= 6 && !(KL.roll && t - KL.roll.t0 < 0.9)) { KL.roll = { t0: t, dir: KL.dir || 1 }; KL.flips = 2; G.st8('kittla_rulla'); }
  // en gång om dagen räknas det som omsorg
  if (KL.amt > 1.2 && KL.cd !== today()) {
    KL.cd = today(); KL.amt = 0; G.st8(k === 'kittla' ? 'kittla' : 'klappa');
    const r = petted(J);
    if (r) { const forst = !S.seen.klappa; if (forst) { S.seen.klappa = 1; persist(); } after(r, forst ? L(['{0} loves being petted. Once a day it counts as care.', '{0} älskar att bli klappad. En gång om dagen räknas det som omsorg.'], J.namn) : null); }
  }
  return k;
}
export function drawHome(c) {
  const t = G.t, J = jar();
  tick(J);
  // kläckningen: ägget skakar och spricker, ljuset slår ut och Jarlingen hoppar fram; namnet kommer efteråt
  const HT = G.hatching, hAge = HT ? t - HT.t0 : 0;
  if (HT && !HT.done && hAge >= 0.8) { HT.done = true; doHatch(); }
  if (HT && hAge >= 2.3) { G.hatching = null; if (HT.done) afterHatch(); }
  // en ny möbel faller ned när rutan har stängts
  if (G.drop && G.drop.t0 == null && !G.modal && G.screen === 'home') { G.drop.t0 = t; G.anim = { kind: 'glad', t0: t + 0.3, len: 1.2 }; }
  if (G.drop && G.drop.t0 != null && t - G.drop.t0 > 1.2) G.drop = null;
  if (sleptEnough(J)) { const g = wake(J); G.st8('vakna'); G.anim = { kind: 'strack', t0: t, len: 1.4 }; if (g) { play('vakna'); G.show('reward', { icon: 'sun', title: L(['{0} woke up!', '{0} har vaknat!'], J.namn), body: L(['It slept well and gathered {0} glimmer in the night.', 'Den har sovit gott och samlat {0} glimmer i natt.'], g) }); } }
  const ph = J.sleep ? 'natt' : skyPhase(hour()), night = ph === 'natt';
  const B = jarBox(), pose = animPose(), vinter = winter(), ht = hogtid();
  // fönstret sitter i väggen ovanför burken, till höger; bordet under
  const winW = Math.min(64, V.cx + V.cw - B.x - B.w + 34), winY = V.top + HUD_H + 10;
  room(c, V, { t, phase: ph, wx: V.cx + V.cw - winW - 14, wy: winY + 4, ww: winW, wh: Math.min(56, Math.max(36, B.y - winY + 20)), tableY: tableY(), winter: vinter, fyrverkeri: ht === 'nyar', burk: { x: B.x, y: B.y, w: B.w } });
  // ett inramat porträtt på väggen till vänster om fönstret (den senaste formen), om det finns plats
  if (B.y - winY > 44 && !isEgg(J)) {
    const fx = V.cx + 16, fy = winY + 8, fw = 34, fh = 30, dark = ph === 'natt';
    rect(c, fx + fw / 2 - 1, fy - 6, 2, 2, PAL.tra4); rect(c, fx + 6, fy - 4, fw - 12, 1, PAL.tra4);
    rect(c, fx - 1, fy - 1, fw + 2, fh + 2, selout(PAL.tra2)); rect(c, fx, fy, fw, fh, dark ? PAL.tra3 : PAL.tra1); rect(c, fx, fy, fw, 1, PAL.tra0);
    rect(c, fx + 3, fy + 3, fw - 6, fh - 6, dark ? '#8a7aa0' : '#f2e0b8'); rect(c, fx + 3, fy + fh - 9, fw - 6, 6, dark ? '#5e6a4c' : '#a8d65a');
    mini(c, S.shelf.length ? S.shelf[S.shelf.length - 1].form : J.form, fx + fw / 2, fy + fh - 4);
    rect(c, fx + 1, fy + fh + 1, fw, 2, 'rgba(30,26,20,0.26)');
    // s8: porträttet öppnar minnesboken (en liten bok i hörnet visar att det går att trycka)
    icon(c, 'book', fx + fw - 9, fy + fh - 8);
    hit(fx - 2, fy - 6, fw + 4, fh + 10, () => { G.show('minnen', {}); G.st8('minnen_oppnad'); });
  }
  // a7: vinterveckan – snöflingor singlar förbi framför väggen (bakom burken)
  if (vinter) wallSnow(c, V.cx + 6, V.cx + V.cw - 6, winY - 4, tableY() - 6, t);
  if (ht === 'alla') wallSnow(c, V.cx + 6, V.cx + V.cw - 6, winY - 4, tableY() - 6, t, 'hjarta');
  // s5: en hälsning första gången varje högtid
  if (ht && !G.modal && G.screen === 'home' && !HT) { const key = 'ht_' + ht + today().slice(0, 4); if (!S.seen[key]) { S.seen[key] = 1; persist(); G.st8('hogtid_' + ht); say1(ht === 'nyar' ? L(['Happy New Year! Look at the fireworks in the window.', 'Gott nytt år! Titta på fyrverkeriet i fönstret.']) : ht === 'alla' ? L(["Happy Valentine's Day! {0} got a bow.", 'Glad alla hjärtans dag! {0} har fått en rosett.'], J.namn) : L(['Easter egg hunt! Find three eggs in the jar.', 'Äggjakt! Hitta tre ägg i burken.'])); } }
  // de vuxna som flyttat ut står i små burkar bredvid (högst två på varje sida)
  S.shelf.slice(-4).forEach((it, i) => { const side = i % 2 ? 1 : -1, k = i >> 1; smallJar(c, side < 0 ? B.x - 14 - k * 22 : B.x + B.w + 14 + k * 22, tableY() + 2, it.form); });

  // ---- burken ----
  const want = wantNow(J), eggReady = !isEgg(J) && newEggReady(J);
  // m6: den första möbelönskan kommer med en gratis Mossmatta
  if (J.wish.gava && !J.wish.gavaSagd && !HT && G.screen === 'home') { J.wish.gavaSagd = 1; persist(); G.show('reward', { icon: 'chair', title: L(['A gift: the Moss rug!', 'En gåva: Mossmattan!']), body: L(['{0} wishes for something new in the jar. Place the Moss rug under Furniture.', '{0} önskar sig något nytt i burken. Ställ in Mossmattan under Möbler.'], J.namn) }); }
  const klapp = klappLage(J, B, HT, t), rulla = KL.roll && t - KL.roll.t0 < 0.8 ? KL.roll : null;
  walkStep(t, J.sleep || isEgg(J) || !!HT || !!klapp || !!rulla);
  jarArt(c, B.x, B.y, B.w, B.h, {
    t, theme: J.tema, place: J.place, stil: (id) => lvStil(furnLv(id)), night, flies: J.sleep ? 5 : 3 + (J.place.hang === 'lykta' || J.place.hang === 'guldlykta' ? 1 : 0),
    dirt: G.stad ? G.stad.spots : dirt(J).slice(0, 3),
    drop: G.drop?.t0 != null ? { slot: G.drop.slot, age: t - G.drop.t0 } : null,
    gleam: G.gleam != null ? t - G.gleam : null,
    inner: (cc, fy) => {
      const cx = B.x + B.w / 2;
      if (isEgg(J)) {
        // tre tryck spricker ägget; sedan skakar det, spricker mer och lyser upp
        const crack = HT ? 3 + Math.min(2, Math.floor(hAge * 3)) : G.eggTaps;
        if (HT) { glow(cc, cx, fy - 12, 16 + hAge * 50, '#fff0a0', 1.1 + hAge); sparkle(cc, cx, fy - 12, hAge % 0.9, 26); }
        egg(cc, cx + (HT ? Math.round(Math.sin(t * 40) * 2) : 0), fy, { t: HT ? t * 2 : t, crack, fam: J.fam });
        return;
      }
      if (ht === 'pask') for (const e of paskAgg(B)) easterEgg(cc, e.x, e.y, e.col, t);
      // ett nytt ägg lyser bredvid den vuxna Jarlingen (väcks från Formboken)
      if (eggReady) egg(cc, cx - 34, fy, { t, fam: J.fam });
      const sad = hearts(J) <= 1 && !J.sleep, id = WALK.idle, ia = id ? t - id.t0 : 0;
      let p = J.sleep ? 'sover' : pose === 'ata' ? 'ata' : pose === 'glad' ? 'glad' : sad ? 'ledsen' : 'idle', lift = 0;
      if (pose === 'gaspar') p = 'gaspar';
      if (pose === 'strack') { const a = t - G.anim.t0; p = a < 0.7 ? 'gaspar' : 'glad'; lift = a < 0.7 ? Math.min(3, a * 6) : 0; }
      if (!pose && !J.sleep && id) { if (id.kind === 'hopp' || id.kind === 'vinka') p = 'glad'; if (id.kind === 'sitta') { p = 'blink'; lift = -1; } }
      let wx = cx + (J.sleep ? -12 : Math.round(WALK.x)), flip = WALK.dir < 0 && !J.sleep;
      if (!pose && id?.kind === 'titta') flip = Math.floor(ia / 0.45) % 2 === 1;
      if (!pose && id?.kind === 'vinka') wx += Math.floor(ia * 8) % 2;
      // kläckningen: Jarlingen hoppar ur skalet i ett ljussken
      if (HT && HT.done) {
        const a = hAge - 0.8;
        glow(cc, wx, fy - 14, Math.max(0, 54 * (1 - a / 1.5)), '#fff0a0', 1.3);
        sparkle(cc, wx, fy - 14, a, 34);
        if (a < 0.5) lift = Math.sin((a / 0.5) * Math.PI) * 14;
        p = 'glad';
        for (const sd of [-1, 1]) { const sx = wx + sd * (14 + Math.min(6, a * 10)); rect(cc, sx - 4, fy - 4, 8, 4, '#b09070'); rect(cc, sx - 3, fy - 5, 6, 4, '#f6e8d0'); rect(cc, sx - 3 + (sd > 0 ? 3 : 0), fy - 6, 3, 1, '#f6e8d0'); }
      }
      if (klapp === 'klappa' && !pose) { p = 'blink'; lift = 0; }
      if (klapp === 'kittla' && !pose) { p = 'glad'; wx += Math.floor(t * 14) % 2 ? 1 : -1; }
      if (rulla) {
        // kittlad länge: den rullar runt ett varv (fyra kvartsvarv, pixlarna hålls skarpa)
        const a = (t - rulla.t0) / 0.8, q = Math.floor(a * 4) % 4, rx = Math.round(wx + rulla.dir * 12 * Math.sin(a * Math.PI)), sp = creatureSprite(J.form, 'glad', 0, true), cy = Math.round(fy - sp.h / 2);
        cc.save(); cc.translate(rx, cy); cc.rotate(q * rulla.dir * Math.PI / 2); cc.translate(-rx, -cy);
        creature(cc, J.form, rx, fy, { t, pose: 'glad', hatt: hatOf(J), big: true, noShadow: true });
        cc.restore();
      } else creature(cc, J.form, wx, fy, { t, pose: p, flip, lift, hatt: hatOf(J), big: true });
      // klappas: ett hjärta stiger då och då; kittlas: små skrattstreck
      if (klapp === 'klappa') { const ha = (t * 0.8) % 1; icon(cc, 'heart', wx + 14, fy - 46 - ha * 18, { alpha: 1 - ha }); }
      if (klapp === 'kittla' || rulla) for (const sd of [-1, 1]) { const k2 = Math.floor(t * 8) % 2; rect(cc, wx + sd * (30 + k2), fy - 34 - k2, 3, 1, PAL.ink1); rect(cc, wx + sd * (32 + k2), fy - 30, 3, 1, PAL.ink1); }
      if (pose === 'ata') { const a = G.t - G.anim.t0; if (a < 0.6) icon(cc, G.anim.food === 'bar' ? 'berry' : 'moss', wx - 6, fy - 60 + a * 50); }
      if (!pose && id?.kind === 'vinka') icon(cc, 'heart', wx + 10, fy - 40 - Math.round(ia * 10), { alpha: Math.max(0, 1 - ia / 1.5) });
      if (J.sleep) for (let i = 0; i < 3; i++) { const zt = (t * 0.6 + i / 3) % 1; text(cc, 'z', wx + 12 + zt * 10, fy - 30 - zt * 26, { color: PAL.cream0, outline: PAL.ink2 }); }
      // omsorgsdagen: hjärtan stiger ur burken
      if (G.hjartan != null && t - G.hjartan < 2) { const a = t - G.hjartan; for (let i = 0; i < 5; i++) { const ha = a - i * 0.18; if (ha < 0 || ha > 1.3) continue; icon(cc, 'heart', wx - 22 + i * 10, fy - 30 - ha * 34, { alpha: 1 - ha / 1.3 }); } }
    },
  });
  // a7: frost i glasets hörn och en girlang med ljus längs bordskanten
  if (ht === 'alla') bow(c, B.x + B.w / 2 - 24, B.y - 4);
  if (vinter) { jarFrost(c, B.x, B.y, B.w, B.h); garland(c, V.cx - 4, V.cx + V.cw + 4, tableY() + 9, t); }
  // städgnistorna: +3 stiger där smutsen satt
  G.fx = G.fx.filter((f) => t - f.t0 < 0.9);
  for (const f of G.fx) { const a = t - f.t0; sparkle(c, f.x, f.y, a, 12); text(c, '+' + (f.g ?? 3), f.x, f.y - 8 - a * 18, { align: 'c', color: PAL.gold1, outline: PAL.ink0 }); }
  G.rects.burk = { x: B.x, y: B.y, w: B.w, h: B.h };
  // tryck i burken: ägget, smutsen, eller ett kurr
  hit(B.x, B.y, B.w, B.h, (p) => {
    if (isEgg(J)) { if (G.hatching) return; G.eggTaps++; play('klacka', 0.9, 0.9 + G.eggTaps * 0.1); if (G.eggTaps >= 3) { G.hatching = { t0: G.t, done: false }; play('glitter'); } return; }
    if (G.stad) { wipe(p, B); return; }
    if (ht === 'pask') { const e = paskAgg(B).find((q) => Math.hypot(q.x - p.x, q.y - 4 - p.y) < 11); if (e) { S.pask.hittat.push(e.i); const alla = S.pask.hittat.length === 3, g = alla ? 15 : 5; glim(g); persist(); play(alla ? 'gava' : 'glitter'); G.fx.push({ x: e.x, y: e.y - 6, t0: G.t, g }); G.st8(alla ? 'paskagg_alla' : 'paskagg'); say1(alla ? L(['All three eggs found! +{0} glimmer', 'Alla tre äggen hittade! +{0} glimmer'], g) : L(['An Easter egg! +{0} glimmer', 'Ett påskägg! +{0} glimmer'], g)); return; } }
    if (J.sleep) { play('snark', 0.6); return; }
    if (KL.lastHeld > 0.35) { KL.lastHeld = 0; return; }   // s4: fingret klappade, inget tryck
    play(Math.random() < 0.5 ? 'pip' : 'kurr', 0.8); G.anim = { kind: 'glad', t0: G.t, len: 0.9 };
  }, { quiet: true });
  // två burkar (Andra ägget): pilar för att byta
  if (S.jars.length > 1) {
    iconButton(c, B.x - 22, B.y + B.h / 2 - 10, 'back', () => { S.cur = (S.cur + S.jars.length - 1) % S.jars.length; G.stad = null; persist(); }, { size: 20, kind: 'stone' });
    iconButton(c, B.x + B.w + 2, B.y + B.h / 2 - 10, 'next', () => { S.cur = (S.cur + 1) % S.jars.length; G.stad = null; persist(); }, { size: 20, kind: 'stone' });
  }

  // ---- överst: glimmer (+ = butiken), namnet, gåvan och menyn; under: humöret, sviten och växten ----
  const ty = V.top + 4, tx = V.cx + 4, tw = V.cw - 8;
  panel(c, tx, ty, tw, HUD_H, 'hud');
  icon(c, 'glimmer', tx + 6, ty + 6);
  const gtx = fmt(S.glimmer), gw2 = textW(gtx);
  text(c, gtx, tx + 24, ty + 10, { color: PAL.gold0, outline: PAL.tra4 });
  { const px = tx + 28 + gw2; rect(c, px, ty + 7, 11, 11, selout(PAL.grn3)); rect(c, px + 1, ty + 8, 9, 9, PAL.grn1); rect(c, px + 1, ty + 8, 9, 1, PAL.grn0); rect(c, px + 5, ty + 10, 1, 5, PAL.cream0); rect(c, px + 3, ty + 12, 5, 1, PAL.cream0); }
  hit(tx + 2, ty + 1, Math.max(64, gw2 + 42), 28, () => { G.show('shop'); });
  const nm = isEgg(J) ? L(['A glowing egg', 'Ett lysande ägg']) : J.namn;
  text(c, nm, V.W / 2, ty + 6, { align: 'c', color: PAL.cream0, outline: PAL.tra4 });
  text(c, isEgg(J) ? L(['Tap it!', 'Tryck på det!']) : formName(J.form), V.W / 2, ty + 17, { align: 'c', color: PAL.gold1, outline: PAL.tra4 });
  iconButton(c, tx + tw - 58, ty + 3, 'gift', () => G.show('gift'), { size: 22, dot: giftReady(), on: giftReady() });
  iconButton(c, tx + tw - 28, ty + 3, 'settings', () => G.show('settings'), { size: 22 });
  text(c, fit(L(['Gift', 'Gåva']), 30), tx + tw - 47, ty + 28, { align: 'c', color: PAL.cream0, outline: PAL.tra4 });
  text(c, fit(L(['Menu', 'Meny']), 30), tx + tw - 17, ty + 28, { align: 'c', color: PAL.cream0, outline: PAL.tra4 });
  rect(c, tx + 6, ty + 38, tw - 12, 1, PAL.tra3);
  const my = ty + 42;
  if (!isEgg(J)) {
    // vänster, två rader: hjärtana med «Glädje» (u10: ett tryck förklarar dem) och sviten med lågan (ett tryck förklarar sviten)
    const lw = tw / 2 - 4;
    G.rects.gladje = { x: tx + 2, y: my - 5, w: lw, h: 18 };
    const hn = hit(tx + 2, my - 5, lw, 18, () => { G.show('gladje'); G.st8('gladje_oppnad'); });
    heartsRow(c, tx + 6, my - 2 + (hn ? 1 : 0), hearts(J));
    text(c, fit(L(['Joy', 'Glädje']), lw - 73), tx + 74, my + 2, { color: PAL.gold0, outline: PAL.tra4 });
    rect(c, tx + 74, my + 11, Math.min(lw - 73, textW(L(['Joy', 'Glädje']))), 1, PAL.gold2);
    const sn = hit(tx + 2, my + 13, lw, 17, () => G.show('streak'));
    icon(c, 'streak', tx + 4, my + 13 + (sn ? 1 : 0));
    text(c, fit(Lp(streakNow(), ['Streak: {0} day', 'Svit: {0} dag'], ['Streak: {0} days', 'Svit: {0} dagar'], streakNow()), lw - 22), tx + 22, my + 17, { color: PAL.cream0, outline: PAL.tra4 });
    // höger: växtmätaren med text om hur länge det är kvar
    const vx = tx + tw / 2 + 2, vw = tw / 2 - 8;
    G.rects.vaxt = { x: vx - 2, y: my - 4, w: vw + 4, h: 30 };
    const need = growNeed(J), have = growHave(J), adult = isAdult(J), left = growLeft(J);
    if (G.vaxtGlow != null && t - G.vaxtGlow < 3) glow(c, vx + vw / 2, my + 4, vw * 0.7, '#fff0a0', 1.2 * (1 - (t - G.vaxtGlow) / 3));
    bar(c, vx + 2, my + 2, vw - 4, need ? have / need : 1, adult ? PAL.gold1 : PAL.grn1);
    const vt = adult ? (newEggReady(J) ? L(['A new egg is ready!', 'Ett nytt ägg är klart!']) : Lp(left, ['New egg in {0} day', 'Nytt ägg om {0} dag'], ['New egg in {0} days', 'Nytt ägg om {0} dagar'], left))
      : Lp(left, ['Transforms in {0} day', 'Förvandlas om {0} dag'], ['Transforms in {0} days', 'Förvandlas om {0} dagar'], left);
    text(c, fit(vt, vw), vx + vw / 2, my + 13, { align: 'c', color: PAL.cream0, outline: PAL.tra4 });
    hit(vx - 2, my - 4, vw + 4, 30, () => G.show('vaxt'));
  }

  // ---- under burken: vad den vill (den första dagen en liten lista; ett nytt ägg = en lysande knapp) ----
  const wy = tableY() + 20;
  if (eggReady && !J.sleep) {
    const lab = L(['A new egg glows: tap here', 'Ett nytt ägg lyser: tryck här']), ww = Math.min(V.cw - 12, textW(lab) + 34);
    glow(c, V.W / 2, wy + 8, ww * 0.55, '#fff0a0', 0.7 + Math.sin(t * 3) * 0.3);
    button(c, V.W / 2 - ww / 2, wy - 4, ww, 24, lab, () => G.show('formbok'), { kind: 'brass', icon: 'egg' });
  } else if (firstDay(J)) {
    // u6: skylten är en knapp; den första dagen leder den till det som inte är gjort än (mata, sedan leka)
    const d0 = J.today.d === today() ? J.today.did : {};
    const lab = L(['Today: feed and play with {0}', 'I dag: mata och leka med {0}'], J.namn), lw = textW(lab), ww = Math.min(V.cw - 8, lw + 58), x0 = Math.round(V.W / 2 - ww / 2);
    const go = !d0.mata ? 'bar' : !d0.leka ? 'leka' : null;
    wishSign(c, x0, wy - 2, ww, go, t);
    text(c, fit(lab, ww - 58), x0 + 5, wy + 5, { color: PAL.ink1 });
    [['berry', d0.mata], ['firefly', d0.leka]].forEach(([ic, done], i) => { const ix = x0 + ww - 50 + i * 20; icon(c, ic, ix, wy + 1, { alpha: done ? 0.45 : 1 }); if (done) icon(c, 'check', ix + 4, wy + 1); });
  } else {
    const wantText = {
      agg: L(['Tap the egg three times!', 'Tryck tre gånger på ägget!']), sover: L(['Sleeps up to 9 h: wake it any time. +{0}', 'Sover upp till 9 h: väck när du vill. +{0}'], sleepGlimmer(J)),
      nojd: L(['{0} is happy ♥', '{0} är nöjd ♥'], J.namn),
    }[want] || L(['{0} wishes for {1}', '{0} önskar sig {1}'], J.namn, L(WISHES[want]?.t || ['?', '?']));
    const knapp = !!WISH_GO[want], ww = Math.min(V.cw - 16, textW(wantText) + (knapp ? 38 : 30)), x0 = Math.round(V.W / 2 - ww / 2);
    if (knapp) wishSign(c, x0, wy - 2, ww, want, t);
    else panel(c, x0, wy, ww, 18, want === 'nojd' || want === 'sover' ? 'cream' : 'brass', false);
    if (WISHES[want]) icon(c, WISHES[want].icon, x0 + 3, wy + 1);
    if (want === 'sover') icon(c, 'glimmer', V.W / 2 + ww / 2 - 18, wy + 1);
    text(c, fit(wantText, ww - (knapp ? 32 : 24)), V.W / 2 + (WISHES[want] ? 8 : 0) - (want === 'sover' ? 8 : 0) - (knapp ? 4 : 0), wy + 5, { align: 'c', color: PAL.ink1 });
  }
  if (G.stad) para(c, L(['Tap the leaves and dust to wipe them away!', 'Tryck på löv och damm för att torka bort dem!']), B.x + 4, B.y + 12, B.w - 8, { align: 'c', color: PAL.cream0, outline: PAL.tra4 });

  // ---- omsorgsknapparna ----
  const ry = careY(), gw = Math.floor((V.cw - 12 - 9) / 4), eggNow = isEgg(J);
  const did = J.today.d === today() ? J.today.did : {};
  [['mata', 'berry', L(['Feed', 'Mata']), 'green', () => G.show('mata')],
    ['leka', 'firefly', L(['Play', 'Leka']), 'red', lekStart],
    ['stada', 'broom', L(['Clean', 'Städa']), 'sky', () => startStad()],
    [J.sleep ? 'vakna' : 'sov', J.sleep ? 'sun' : 'moon', J.sleep ? L(['Wake', 'Väck']) : L(['Sleep', 'Sov']), 'stone', () => toggleSleep()],
  ].forEach(([id, ic, lab, kind, fn], i) => {
    const x = V.cx + 6 + i * (gw + 3);
    G.rects[id === 'vakna' ? 'sov' : id] = { x, y: ry, w: gw, h: 40 };
    const off = eggNow || (J.sleep && id !== 'vakna');
    button(c, x, ry, gw, 40, '', fn, { kind, disabled: off, onDisabled: () => say1(eggNow ? L(['Hatch the egg first: tap it three times.', 'Kläck ägget först: tryck tre gånger på det.']) : L(['{0} is sleeping. Wake it first.', '{0} sover. Väck den först.'], J.namn)), noDeco: true });
    icon(c, ic, x + gw / 2 - 11, ry + 2, { alpha: off ? 0.5 : 1, stor: true });
    text(c, lab, x + gw / 2, ry + 25, { align: 'c', color: off ? PAL.st1 : kind === 'stone' ? PAL.cream0 : PAL.ink0, outline: kind === 'stone' && !off ? selout(PAL.tra3) : null });
    const k = { mata: 'mata', leka: 'leka', stada: 'stada', sov: 'sova', vakna: 'sova' }[id];
    if (did[k]) icon(c, 'check', x + gw - 13, ry - 4);
    else if (!off && (firstDay(J) ? id === 'mata' || id === 'leka' : want === { mata: 'bar', leka: 'leka', stada: 'stada', sov: 'sova' }[id])) dot(c, x + gw - 6, ry - 2);
  });

  // ---- nedersta raden: formboken, möblerna, vänner, butiken ----
  const by = V.H - V.bot - 46;
  const n24 = found(JARLING_FORMS) + found(SKYMNING_FORMS);
  const nTot = owns('andraagget') ? 32 : 24;
  const mk = malKlara();
  [['formbok', 'book', L(['Forms', 'Former']), () => { if (mk > 0 && !newEggReady(J)) G.fbTab = 'mal'; G.show('formbok'); }, newEggReady(J) && !mk],
    ['mobler', 'chair', L(['Furniture', 'Möbler']), () => { G.show('mobler'); G.st8('mobler_oppnad'); }, false],
    ['vanner', 'friends', L(['Friends', 'Vänner']), () => G.show('friends'), false],
    ['butik', 'shop', L(['Shop', 'Butik']), () => { G.show('shop'); }, false],
  ].forEach(([id, ic, lab, fn, d], i) => {
    const x = V.cx + 6 + i * (gw + 3);
    G.rects[id] = { x, y: by, w: gw, h: 40 };
    button(c, x, by, gw, 40, '', fn, { kind: 'cream', dot: d, noDeco: true, disabled: eggNow && id !== 'butik', onDisabled: () => say1(L(['Hatch the egg first: tap it three times.', 'Kläck ägget först: tryck tre gånger på det.'])) });
    if (id === 'formbok' && mk > 0) numDot(c, x + gw - 7, by - 5, mk);
    if (id === 'formbok') { const cnt = `${n24}/${nTot}`, cw2 = 16 + 2 + textW(cnt), ix = Math.round(x + gw / 2 - cw2 / 2); icon(c, ic, ix, by + 4, { alpha: eggNow ? 0.5 : 1 }); text(c, cnt, ix + 18, by + 8, { color: PAL.red2 }); }
    else icon(c, ic, x + gw / 2 - 11, by + 2, { alpha: eggNow && id !== 'butik' ? 0.5 : 1, stor: true });
    text(c, fit(lab, gw - 4), x + gw / 2, by + 25, { align: 'c', color: PAL.ink1 });
    // Startburken: timmarna som är kvar syns på Butik-knappen
    if (id === 'butik' && !owns('startpaket') && startLeft() > 0) { const bt = L(['{0} h', '{0} h'], startLeft()), bw = textW(bt) + 6; rect(c, x + gw - bw + 2, by - 5, bw, 11, selout('#e070a0')); rect(c, x + gw - bw + 3, by - 4, bw - 2, 9, '#ff9ec4'); text(c, bt, x + gw - bw + 5, by - 3, { color: PAL.ink0 }); }
  });
}

// ---------- ägget kläcks ----------
function doHatch() {
  const J = jar(), r = hatch(J);
  G.eggTaps = 0;
  if (!r) { G.hatching = null; return; }
  play('forvandling');
  G.st8(J.fam === 's' ? 'agg2_klackt' : 'intro_klar');
}
// när Jarlingen har hoppat fram: namnet, och första gången guiden
function afterHatch() {
  G.show('namn', { first: true });
  if (!S.seen.guide) { S.seen.guide = 1; persist(); G.show('guide'); G.guideStep = 0; }
}
// ---------- städa: torka bort smutsen ----------
function startStad() {
  const J = jar(), spots = dirt(J);
  if (J.ren >= 90 || !spots.length) { say1(L(['The jar is already sparkling clean!', 'Burken är redan skinande ren!'])); play('glas'); return; }
  G.stad = { spots };
  G.st8('stada_start');
}
function wipe(p, B) {
  const sp = G.stad.spots;
  let best = -1, bd = 14;
  bd = 18;
  sp.forEach((d, i) => { const dx = B.x + 10 + d.u * (B.w - 20) + 4, dy = B.y + 14 + d.v * (B.h - 40) + 3, dd = Math.hypot(dx - p.x, dy - p.y); if (dd < bd) { bd = dd; best = i; } });
  if (best < 0) { play('glas', 0.5); return; }
  const d = sp[best];
  G.fx.push({ x: B.x + 10 + d.u * (B.w - 20) + 4, y: B.y + 14 + d.v * (B.h - 40) + 3, t0: G.t });
  sp.splice(best, 1); play('stad', 0.8, 0.9 + Math.random() * 0.2); glim(3);
  if (!sp.length) { G.stad = null; G.gleam = G.t; play('glitter'); after(cleaned(jar()), L(['Sparkling clean!', 'Skinande rent!'])); }
}
// ---------- sömnen ----------
function toggleSleep() {
  const J = jar();
  // vaknar: sträcker på sig först, sedan rutan med glimret
  if (J.sleep) { const g = wake(J); play('vakna'); G.st8('vakna'); G.anim = { kind: 'strack', t0: G.t, len: 1.4 }; music('meny'); setTimeout(() => G.show('reward', { icon: 'sun', title: L(['Good morning, {0}!', 'God morgon, {0}!'], J.namn), body: g ? L(['It gathered {0} glimmer while it slept.', 'Den samlade {0} glimmer medan den sov.'], g) : L(['A short nap. Sleep longer to gather more glimmer.', 'En kort tupplur. Sov längre för att samla mer glimmer.']) }), 1200); return; }
  play('gaspa'); music('natt'); G.anim = { kind: 'gaspar', t0: G.t, len: 1.4 }; G.st8('sov');
  after(sleep(J), L(['Good night, {0}. It sleeps up to 9 hours: wake it whenever you like.', 'God natt, {0}. Den sover upp till 9 timmar: väck den när du vill.'], J.namn));
}
// efter varje omsorg: önskemålet, omsorgsdagen, sviten och förvandlingen
export function after(r, msg) {
  if (!r) return;
  const J = jar();
  if (msg) say1(msg);
  if (r.wish) { play('glitter'); setTimeout(() => say1(L(['Wish granted! +{0} glimmer', 'Önskemålet uppfyllt! +{0} glimmer'], r.wish.g)), 900); G.st8('onskan'); }
  if (r.careDay) {
    G.st8('omsorgsdag');
    if (!S.seen.forstaDag) { S.seen.forstaDag = 1; persist(); G.st8('forsta_vinst'); }
    // omsorgsdagen firas: mätaren lyser, hjärtan stiger ur burken och en ruta säger hur långt det är kvar
    setTimeout(() => {
      G.vaxtGlow = G.t; G.hjartan = G.t; play('glitter', 0.8);
      if (!r.forv) G.show('omsorg', { left: growLeft(J), adult: isAdult(J) });
      if (r.streak?.milestone) { play('streak'); G.st8('svit_' + r.streak.milestone); G.show('reward', { icon: 'streak', title: Lp(r.streak.milestone, ['Streak: {0} day', 'Svit: {0} dag'], ['Streak: {0} days', 'Svit: {0} dagar'], r.streak.milestone), body: L(['Every care day counts, and the daily gift grows with the streak.', 'Varje omsorgsdag räknas, och dagens gåva växer med sviten.']) }); }
    }, 900);
  }
  if (r.forv) { play('forvandling'); G.show('forv', r.forv); G.st8('forv_' + r.forv.to); G.onForv?.(r.forv); }
}

// ---------- rutorna ----------
const M = {};
export function drawModal(c) { M[G.modal]?.(c, G.mdata || {}); }

// mata: mossa (gratis, fyra om dagen) eller ljusbär (glimmer eller en gåva från en vän)
M.mata = (c) => {
  const J = jar(), r = modal(c, 220, 168, L(['Feed', 'Mata']), G.close);
  const cw = (r.w - 6) / 2;
  const opts = [
    { k: 'mossa', ic: 'moss', sub: mossLeft() > 0 ? L(['Free · {0} left today', 'Gratis · {0} kvar i dag'], mossLeft()) : L(['None left today', 'Slut för i dag']), ok: mossLeft() > 0 },
    { k: 'bar', ic: 'berry', sub: S.berries > 0 ? L(['Gift from a friend ×{0}', 'Gåva från en vän ×{0}'], S.berries) : L(['{0} glimmer', '{0} glimmer'], FOOD.bar.cost), ok: S.berries > 0 || S.glimmer >= FOOD.bar.cost },
  ];
  opts.forEach((o, i) => {
    const x = r.x + i * (cw + 6), y = r.y + 2;
    panel(c, x, y, cw, 102, o.ok ? 'cream' : 'muted', false);
    icon(c, o.ic, x + cw / 2 - 11, y + 4, { alpha: o.ok ? 1 : 0.5, stor: true });
    text(c, L(FOOD[o.k].name), x + cw / 2, y + 28, { align: 'c', color: PAL.red2 });
    para(c, L(FOOD[o.k].about), x + 4, y + 40, cw - 8, { align: 'c', color: PAL.ink3 });
    button(c, x + 4, y + 71, cw - 8, 27, o.sub, () => {
      if (o.k === 'mossa' && !takeMoss()) return;
      if (o.k === 'bar') { if (S.berries > 0) S.berries--; else if (S.glimmer >= FOOD.bar.cost) S.glimmer -= FOOD.bar.cost; else return; persist(); }
      G.close(); play('mumsa'); G.anim = { kind: 'ata', t0: G.t, len: 1.6, food: o.k };
      const res = feed(o.k, J);
      if (!S.seen.forstaMat) { S.seen.forstaMat = 1; persist(); G.st8('forsta_mat'); }
      setTimeout(() => { after(res, L(['Yum! {0} is full and happy.', 'Mums! {0} är mätt och glad.'], J.namn)); G.onFed?.(); }, 1500);
    }, { kind: o.ok ? 'green' : 'dark', disabled: !o.ok, onDisabled: () => say1(o.k === 'mossa' ? L(['The moss grows back tomorrow.', 'Mossan växer ut igen i morgon.']) : L(['Not enough glimmer. Play to earn more!', 'Inte tillräckligt med glimmer. Lek för att tjäna mer!'])), noDeco: true });
  });
  text(c, L(['Full: {0} %', 'Mätt: {0} %'], Math.round(J.mat)), r.x + r.w / 2, r.y + r.h - 12, { align: 'c', color: PAL.ink3 });
};

// välj lek (från den andra leken): eldflugorna, bubblorna eller paren. Varje lek har ett litet mål som byts tre gånger om dagen
M.lekval = (c) => {
  const J = jar(), r = modal(c, 240, 286, L(['Play', 'Leka']), G.close), v = stundNu();
  para(c, L(['New little goals every morning, midday and evening.', 'Nya små mål varje morgon, mitt på dagen och på kvällen.']), r.x + 2, r.y, r.w - 4, { align: 'c', color: PAL.ink3 });
  const h = Math.floor((r.h - 26) / 3);
  [['flugor', L(['Fireflies', 'Eldflugor']), L(['Catch fireflies in the dark jar.', 'Fånga eldflugor i den mörka burken.'])],
    ['bubbel', L(['Bubbles', 'Bubblor']), L(["Pop the bubbles in the heart's color.", 'Spräck bubblorna i hjärtats färg.'])],
    ['par', L(['Pairs', 'Para ihop']), L(['Find two of the same. Take your time!', 'Hitta två likadana. Ta den tid du vill!'])]].forEach(([k, name, about], i) => {
    const x = r.x, y = r.y + 26 + i * h, w = r.w, m = STUND[k], n = Math.min(m.n, v[k] | 0), klar = n >= m.n;
    panel(c, x, y, w, h - 4, 'cream', false);
    if (k === 'flugor') bigFly(c, x + 20, y + 22, G.t);
    else if (k === 'bubbel') for (const [dx, dy, rr, col] of [[-8, 5, 8, formOf(J.form)?.hjarta || '#ff9ec4'], [8, -4, 6, '#a8e4f0'], [7, 12, 4, '#f6d050']]) { const k2 = bubbla(rr, col); c.drawImage(k2, Math.round(x + 20 + dx - k2.width / 2), Math.round(y + 20 + dy + Math.sin(G.t * 2 + dx) * 1.5 - k2.height / 2)); }
    else for (const [dx, dy] of [[2, 6], [13, 12]]) { c.drawImage(ritaKort('fram', 22, 27), x + dx, y + dy); icon(c, 'berry', x + dx + 3, y + dy + 5, { liten: true }); }
    text(c, name, x + 42, y + 5, { color: PAL.red2 });
    para(c, about, x + 42, y + 17, w - 106, { color: PAL.ink3 });
    button(c, x + w - 60, y + 6, 55, 27, L(['Play', 'Leka']), () => { G.close(); startLek(k); }, { kind: 'red', noDeco: true });
    // målet: mätaren och belöningen
    const by = y + h - 17;
    bar(c, x + 42, by, w - 106, n / m.n, klar ? PAL.gold1 : PAL.grn1);
    if (klar) icon(c, 'check', x + w - 40, by - 5); else { text(c, `${n}/${m.n}`, x + 38, by, { align: 'r', color: PAL.ink3 }); icon(c, 'glimmer', x + w - 58, by - 4); text(c, `+${m.g}`, x + w - 42, by, { color: PAL.ink1 }); }
  });
};

// u9: en stor, lysande eldfluga på lekvalets kort (mitten vid x, y)
function bigFly(c, x, y, t) {
  const on = Math.sin(t * 4) > -0.5, w = Math.floor(t * 10) % 2, yy = Math.round(y) + Math.round(Math.sin(t * 2.4) * 2);
  glow(c, x + 4, yy + 2, 20, '#fff0a0', on ? 1.6 : 0.7);
  c.drawImage(flySprite(on, w), Math.round(x - 13), yy - 11);
}
// växtmätaren förklarad
M.vaxt = (c) => {
  const J = jar(), r = modal(c, 220, 176, L(['Growing', 'Växandet']), G.close);
  const adult = isAdult(J);
  creature(c, J.form, r.x + 30, r.y + 58, { t: G.t });
  para(c, adult ? (newEggReady(J) ? L(['{0} is all grown up. A new egg glows in the jar: start it from the Form book.', '{0} är fullvuxen. Ett nytt ägg lyser i burken: väck det från Formboken.'], J.namn) : Lp(growLeft(J), ['{0} is all grown up. After {1} more care day a new egg starts to glow.', '{0} är fullvuxen. Efter {1} omsorgsdag till börjar ett nytt ägg lysa.'], ['{0} is all grown up. After {1} more care days a new egg starts to glow.', '{0} är fullvuxen. Efter {1} omsorgsdagar till börjar ett nytt ägg lysa.'], J.namn, growLeft(J)))
    : Lp(growLeft(J), ['{0} care day left until {1} transforms.', '{0} omsorgsdag kvar tills {1} förvandlas.'], ['{0} care days left until {1} transforms.', '{0} omsorgsdagar kvar tills {1} förvandlas.'], growLeft(J), J.namn), r.x + 66, r.y + 4, r.w - 68, { color: PAL.ink1 });
  para(c, L(['A care day is a day with two kinds of care: feed, play, clean, sleep or visit. Which form it becomes depends on how you care for it.', 'En omsorgsdag är en dag med två sorters omsorg: mata, leka, städa, sova eller hälsa på. Vilken form den blir beror på hur du sköter den.']), r.x + 2, r.y + 74, r.w - 4, { color: PAL.ink3 });
};

// u10: hjärtana (glädjen) förklarade: vad som fyller och tömmer dem, och att de avgör de sällsynta formerna
M.gladje = (c) => {
  const J = jar(), r = modal(c, 226, 236, L(['Joy', 'Glädje']), G.close);
  heartsRow(c, r.x + r.w / 2 - 32, r.y + 2, hearts(J));
  let y = r.y + 22;
  [['berry', L(['Full', 'Mätt']), J.mat, PAL.grn1], ['firefly', L(['Fun', 'Rolig']), J.lek, '#ff9ec4'], ['broom', L(['Clean jar', 'Ren burk']), J.ren, '#a8e4f0']].forEach(([ic, lab, v, col]) => {
    icon(c, ic, r.x + 2, y); text(c, lab, r.x + 22, y + 4, { color: PAL.ink1 });
    bar(c, r.x + 92, y + 4, r.w - 96, v / 100, col); y += 19;
  });
  y += 4;
  y += para(c, L(['Feeding, playing and cleaning fill the hearts. They slowly sink over time, half as fast while it sleeps, and furniture makes them last longer.', 'Mata, leka och städa fyller hjärtana. De sjunker långsamt med tiden, hälften så fort när den sover, och möbler gör att de håller längre.']), r.x + 2, y, r.w - 4, { color: PAL.ink1 }) * LINE + 6;
  icon(c, 'star', r.x + 2, y - 3);
  para(c, L(['A happy Jarling on its care days can become one of the rare forms. Keep the hearts full!', 'En glad Jarling på omsorgsdagarna kan bli en av de sällsynta formerna. Håll hjärtana fulla!']), r.x + 20, y, r.w - 22, { color: PAL.red2 });
  button(c, r.x + 30, r.y + r.h - 28, r.w - 60, 26, 'OK', G.close, { kind: 'green' });
};

// omsorgsdagen: { left, adult }
M.omsorg = (c, d) => {
  const J = jar(), r = modal(c, 210, 170, L(['A care day!', 'En omsorgsdag!']), G.close);
  for (let i = 0; i < 6; i++) { const a = ((G.t * 0.8 + i / 6) % 1); icon(c, 'heart', r.x + 20 + i * 30, r.y + 40 - a * 30, { alpha: 1 - a }); }
  glow(c, r.x + r.w / 2, r.y + 30, 30, '#ffd0e0', 1.1);
  creature(c, J.form, r.x + r.w / 2, r.y + 52, { t: G.t, pose: 'glad', hatt: hatOf(J) });
  const body = d.adult ? L(['{0} feels at home. Every care day brings a new egg closer.', '{0} trivs. Varje omsorgsdag tar ett nytt ägg närmare.'], J.namn)
    : Lp(d.left, ['{0} day left until the transformation. Come back tomorrow!', '{0} dag kvar till förvandlingen. Kom tillbaka i morgon!'], ['{0} days left until the transformation. Come back tomorrow!', '{0} dagar kvar till förvandlingen. Kom tillbaka i morgon!'], d.left);
  para(c, body, r.x + 4, r.y + 60, r.w - 8, { align: 'c', color: PAL.ink1 });
  button(c, r.x + 30, r.y + r.h - 29, r.w - 60, 27, 'OK', G.close, { kind: 'green' });
};

// förvandlingen: den gamla formen lyser upp och blir den nya
M.forv = (c, d) => {
  const J = jar(), r = modal(c, 214, 234, L(['Transformation!', 'Förvandling!']), G.close);
  const age = G.t - (d.t0 ?? (d.t0 = G.t)), cx = r.x + r.w / 2, fy = r.y + 96;
  for (let i = 0; i < 16; i++) { const a = G.t * 1.6 + i * 0.4; rect(c, cx + Math.cos(a) * (46 + (i % 3) * 6), r.y + 60 + Math.sin(a) * 34, 2, 2, ['#ff9ec4', '#fff0a0', '#a8d65a', '#a8e4f0'][i % 4]); }
  glow(c, cx, fy - 24, 44, '#fff0a0', 1.3);
  if (age < 1.2 && d.from) { if (Math.floor(age * 10) % 2) silhouette(c, d.from, cx, fy, '#fff8ec'); else creature(c, d.from, cx, fy, { t: G.t, noGlow: true }); }
  else creature(c, d.to, cx, fy, { t: G.t, pose: 'glad' });
  text(c, L(['{0} became a {1}!', '{0} blev en {1}!'], J.namn, formName(d.to)), cx, r.y + 106, { align: 'c', color: PAL.red2 });
  if (d.first) text(c, L(['New in the form book! {0}/24', 'Ny i formboken! {0}/24'], found(JARLING_FORMS)), cx, r.y + 120, { align: 'c', color: PAL.grn3 });
  para(c, L(formOf(d.to).hint), r.x + 4, r.y + 134, r.w - 8, { align: 'c', color: PAL.ink3 });
  const bw = (r.w - 6) / 2;
  button(c, r.x, r.y + r.h - 29, bw, 27, L(['Share', 'Dela']), () => shareForm(J.namn, formName(d.to), found(JARLING_FORMS)), { kind: 'sky', icon: 'share' });
  button(c, r.x + bw + 6, r.y + r.h - 29, bw, 27, 'OK', G.close, { kind: 'green' });
};

// namnet: väljs ur en lista, tärningen ger ett nytt (ingen textinmatning)
M.namn = (c, d) => {
  const J = jar(), r = modal(c, 204, 184, d.first ? L(["It's a Jarling!", 'Det är en Jarling!']) : L(['Name', 'Namn']), d.first ? null : G.close);
  glow(c, r.x + r.w / 2, r.y + 30, 30, '#ffd0e0', 1);
  creature(c, J.form, r.x + r.w / 2, r.y + 56, { t: G.t, pose: 'glad' });
  if (d.first) para(c, L(['It lives on light, moss and company. What shall we call it?', 'Den lever av ljus, mossa och sällskap. Vad ska den heta?']), r.x + 4, r.y + 64, r.w - 8, { align: 'c', color: PAL.ink3 });
  text(c, J.namn, r.x + r.w / 2 - 12, r.y + 100, { align: 'c', color: PAL.red2, scale: 2 });
  iconButton(c, r.x + r.w / 2 + textW(J.namn, 2) / 2 - 4, r.y + 96, 'dice', () => { J.namn = randomName(J.namn); persist(); play('klick'); }, { size: 22 });
  button(c, r.x + 20, r.y + r.h - 29, r.w - 40, 27, L(['That\'s the name!', 'Det får den heta!']), () => { G.close(); if (d.first) play('pip'); }, { kind: 'red', icon: 'heart' });
};

// ---------- formboken ----------
M.formbok = (c) => {
  const J = jar(), tab = ['s', 'mal'].includes(G.fbTab) ? G.fbTab : 'j', r = modal(c, 244, 392, L(['Form book', 'Formboken']), () => { G.fbSel = null; G.close(); });
  const list = tab === 's' ? SKYMNING_FORMS : [...JARLING_FORMS, ...VINTER_FORMS];
  // flikarna: Jarling, Skymning och (u11) Mål med en siffra för mål som väntar på att hämtas
  const tw = Math.floor((r.w - 6) / 3), nk = malKlara(), klara = MAL.filter((m) => S.mal[m.id]).length;
  button(c, r.x, r.y, tw, 24, fit(L(['Jarling {0}/24', 'Jarling {0}/24'], found(JARLING_FORMS)), tw - 4), () => { G.fbTab = 'j'; G.fbSel = null; }, { kind: tab === 'j' ? 'red' : 'cream', noDeco: true });
  const lock = !owns('andraagget');
  button(c, r.x + tw + 3, r.y, tw, 24, fit(lock ? L(['Twilight', 'Skymning']) : L(['Twilight {0}/8', 'Skymning {0}/8'], found(SKYMNING_FORMS)), tw - (lock ? 22 : 4)), () => { G.fbTab = 's'; G.fbSel = null; }, { kind: tab === 's' ? 'red' : 'cream', noDeco: true, icon: lock ? 'lock' : null });
  button(c, r.x + 2 * (tw + 3), r.y, tw, 24, fit(L(['Goals {0}/{1}', 'Mål {0}/{1}'], klara, MAL.length), tw - 22), () => { G.fbTab = 'mal'; G.fbSel = null; if (tab !== 'mal') G.st8('mal_oppnad'); }, { kind: tab === 'mal' ? 'red' : 'brass', noDeco: true, icon: 'trophy' });
  if (nk > 0) numDot(c, r.x + 3 * tw + 6 - 7, r.y - 4, nk);
  iconButton(c, r.x - 12, r.y - 27, 'book', () => { G.fbSel = null; G.modal = 'minnen'; G.mdata = { tillbaka: 'formbok' }; G.st8('minnen_oppnad'); }, { size: 22, on: true });
  if (tab === 'mal') { malLista(c, r, r.y + 30); return; }
  let y = r.y + 30;
  // ett nytt ägg att väcka
  if (newEggReady(J)) {
    panel(c, r.x, y, r.w - 2, 42, 'brass', false); icon(c, 'egg', r.x + 4, y + 3);
    text(c, L(['A new egg glows in the jar!', 'Ett nytt ägg lyser i burken!']), r.x + 24, y + 7, { color: PAL.ink1 });
    button(c, r.x + 4, y + 17, r.w - 10, 23, fit(L(['Wake it ({0} moves to the shelf)', 'Väck det ({0} flyttar till hyllan)'], J.namn), r.w - 16), () => { newEgg(J); G.fbSel = null; G.close(); play('glas'); say1(L(['{0} moved to the shelf. Tap the new egg!', '{0} flyttade till hyllan. Tryck på det nya ägget!'], S.shelf[S.shelf.length - 1].namn)); G.st8('nytt_agg'); }, { kind: 'green', noDeco: true });
    y += 46;
  }
  if (tab === 's' && !owns('andraagget')) {
    para(c, L(['The Second Egg gives you a second jar with a twilight egg. It can become 8 forms of its own.', 'Andra ägget ger dig en andra burk med ett skymningsägg. Det kan bli 8 egna former.']), r.x + 2, y + 4, r.w - 4, { align: 'c', color: PAL.ink3 });
    y += 40;
  }
  // rutnätet: tre i bredd (formernas namn ryms på alla språk)
  const per = 3, cw = Math.floor((r.w - 2 - (per - 1) * 3) / per), ch = 66, sel = G.fbSel;
  const rows = Math.ceil(list.length / per), gridH = rows * (ch + 3);
  const detailH = sel ? 100 : 0, bottom = r.y + r.h - detailH - 2;
  const off = scroll(c, 'formbok' + tab, r.x, y, r.w, bottom - y, gridH + 4);
  list.forEach((f, i) => {
    const x = r.x + (i % per) * (cw + 3), yy = y + Math.floor(i / per) * (ch + 3) - off;
    if (yy > bottom || yy + ch < y) return;
    const have = !!S.forms[f.id], here = J.form === f.id;
    panel(c, x, yy, cw, ch, here ? 'brass' : sel === f.id ? 'cream' : have ? 'cream' : 'muted', false);
    if (f.vinter) { const sx = x + cw - 6, sy = yy + 5; rect(c, sx - 3, sy, 7, 1, '#7c9cc8'); rect(c, sx, sy - 3, 1, 7, '#7c9cc8'); rect(c, sx - 2, sy - 2, 1, 1, '#a8c8e0'); rect(c, sx + 2, sy - 2, 1, 1, '#a8c8e0'); rect(c, sx - 2, sy + 2, 1, 1, '#a8c8e0'); rect(c, sx + 2, sy + 2, 1, 1, '#a8c8e0'); rect(c, sx, sy, 1, 1, '#fff8ec'); }
    else if (f.rare) { rect(c, x + cw - 7, yy + 2, 5, 5, selout('#f6d050')); rect(c, x + cw - 6, yy + 3, 3, 3, '#f6d050'); }
    c.save(); c.beginPath(); c.rect(x + 1, yy + 1, cw - 2, ch - 12); c.clip();
    if (have) creature(c, f.id, x + cw / 2, yy + ch - 14, { t: G.t + i, noGlow: true }); else silhouette(c, f.id, x + cw / 2, yy + ch - 14, mix('#8a8278', '#d8c8ac', 0.3));
    c.restore();
    text(c, have ? fit(formName(f.id), cw - 2) : '???', x + cw / 2, yy + ch - 10, { align: 'c', color: have ? PAL.ink1 : PAL.st4 });
    hit(x, yy, cw, ch, () => {
      G.fbSel = f.id; play('klick');
      if (f.rare && !have && !owns('formlyktan') && !S.seen.offerLykta && S.sessions >= 2) { S.seen.offerLykta = 1; persist(); G.st8('erbjudande_visat_formlyktan'); setTimeout(() => G.show('shop', { mark: 'formlyktan', pitch: L(['Curious? The Form Lantern shows exactly what every rare form needs, and gives three rare jar themes.', 'Nyfiken? Formlyktan visar exakt vad varje sällsynt form behöver, och ger tre sällsynta burkteman.']) }), 400); }
    });
  });
  endScroll(c);
  // vald form: ledtråden (och exakt med Formlyktan)
  if (sel) {
    const f = formOf(sel), have = !!S.forms[sel], dy = r.y + r.h - detailH;
    panel(c, r.x, dy, r.w - 2, detailH - 2, 'cream', false);
    text(c, have ? formName(sel) : '???', r.x + 6, dy + 5, { color: PAL.red2 });
    text(c, L(['Form {0}', 'Form {0}'], f.s) + (f.rare ? ' · ' + L(['rare', 'sällsynt']) : ''), r.x + r.w - 8, dy + 5, { align: 'r', color: PAL.ink4 });
    let ly = dy + 17;
    ly += para(c, L(f.hint), r.x + 6, ly, r.w - 14, { color: PAL.ink3 }) * LINE + 2;
    if (f.exakt && owns('formlyktan')) { icon(c, 'lantern', r.x + 4, ly - 2); para(c, L(f.exakt), r.x + 22, ly, r.w - 30, { color: PAL.grn3 }); }
    else if (f.exakt) button(c, r.x + 6, dy + detailH - 31, r.w - 14, 27, L(['Form Lantern: show exactly how', 'Formlyktan: visa exakt hur']), () => { G.modal = 'shop'; G.mdata = { mark: 'formlyktan' }; G.st8('erbjudande_visat_formlyktan'); }, { kind: 'brass', icon: 'lantern', noDeco: true });
  }
  // Andra ägget erbjuds efter den första förvandlingen
  if (!owns('andraagget') && !sel && (tab === 's' || S.tot.forv >= 1)) {
    const yy = r.y + r.h - 28;
    button(c, r.x, yy, r.w - 2, 27, L(['Second Egg: a second jar · {0}', 'Andra ägget: en andra burk · {0}'], priceText('andraagget')), () => { G.modal = 'shop'; G.mdata = { mark: 'andraagget' }; }, { kind: 'sky', icon: 'egg' });
    if (!G.aggSett) { G.aggSett = 1; G.st8('erbjudande_visat_andraagget'); }
  }
};

// ---------- s8: minnesboken ----------
// ett uppslag per Jarling: de i burkarna först, sedan de som flyttat till hyllan (nyast först)
const datum = (t) => { if (!t) return '–'; const d = new Date(t); return `${d.getDate()}/${d.getMonth() + 1} ${d.getFullYear()}`; };
M.minnen = (c, d) => {
  const sidor = [...S.jars.filter((J) => J.form).map((J) => minnen(J)), ...[...S.shelf].reverse().map((s0) => minnen({ ...s0, cnt: {} }))];
  const r = modal(c, 236, 320, L(['Memory book', 'Minnesboken']), () => { if (d.tillbaka) G.modal = d.tillbaka; else G.close(); });
  if (!sidor.length) { para(c, L(['When your egg hatches, its story begins here.', 'När ditt ägg kläcks börjar dess historia här.']), r.x + 6, r.y + 40, r.w - 12, { align: 'c', color: PAL.ink3 }); return; }
  const i = Math.max(0, Math.min(sidor.length - 1, d.i | 0)), m = sidor[i];
  // uppslaget: porträtt i ram, namnet och kläckningsdagen
  const px = r.x + r.w / 2;
  rect(c, px - 31, r.y + 1, 62, 58, selout(PAL.tra2)); rect(c, px - 30, r.y + 2, 60, 56, PAL.tra1); rect(c, px - 27, r.y + 5, 54, 50, '#f2e0b8'); rect(c, px - 27, r.y + 44, 54, 11, '#a8d65a');
  creature(c, m.form, px, r.y + 50, { t: G.t, pose: 'idle' });
  text(c, m.namn || '?', px, r.y + 64, { align: 'c', color: PAL.red2 });
  text(c, L(['Hatched {0}', 'Kläcktes {0}'], datum(m.born)), px, r.y + 76, { align: 'c', color: PAL.ink3 });
  // formerna med datum
  let y = r.y + 92;
  text(c, L(['Forms', 'Former']), r.x + 4, y, { color: PAL.ink1 }); y += 12;
  for (const h of m.hist.slice(-5)) {
    rect(c, r.x + 2, y - 2, r.w - 6, 18, PAL.cream2);
    mini(c, h.f, r.x + 12, y + 15);
    text(c, fit(formName(h.f), r.w - 90), r.x + 24, y + 3, { color: PAL.ink1 });
    text(c, datum(h.t), r.x + r.w - 6, y + 3, { align: 'r', color: PAL.ink4 });
    y += 20;
  }
  // favoritmaten och vännerna
  y += 4;
  icon(c, m.fav === 'bar' ? 'berry' : 'moss', r.x + 2, y - 2);
  text(c, m.fav ? L(['Favourite food: {0}', 'Favoritmat: {0}'], L(FOOD[m.fav].name)) : L(['Favourite food: not yet known', 'Favoritmat: inte känd än']), r.x + 20, y + 2, { color: PAL.ink1 }); y += 18;
  icon(c, 'friends', r.x + 2, y - 2);
  const vn = m.vanner.length ? m.vanner.join(', ') : L(['No visits yet', 'Inga besök än']);
  para(c, L(['Friends: {0}', 'Vänner: {0}'], vn), r.x + 20, y + 2, r.w - 24, { color: PAL.ink1 });
  // bläddra
  if (sidor.length > 1) {
    const by = r.y + r.h - 26;
    if (i > 0) iconButton(c, r.x + 2, by, 'back', () => { d.i = i - 1; play('klick'); }, { size: 24, kind: 'stone' });
    if (i < sidor.length - 1) iconButton(c, r.x + r.w - 28, by, 'next', () => { d.i = i + 1; play('klick'); }, { size: 24, kind: 'stone' });
    text(c, `${i + 1}/${sidor.length}`, px, by + 8, { align: 'c', color: PAL.ink3 });
  }
};

// ---------- möbler och burkteman ----------
M.mobler = (c) => {
  const J = jar(), tab = ['tema', 'hatt'].includes(G.mbTab) ? G.mbTab : 'mobel', r = modal(c, 244, 384, L(['Furniture', 'Möbler']), G.close);
  icon(c, 'glimmer', r.x + 2, r.y); text(c, fmt(S.glimmer), r.x + 21, r.y + 4, { color: PAL.ink1 });
  const tw = (r.w - 6) / 3;
  [['mobel', L(['Furniture', 'Möbler'])], ['tema', L(['Jar themes', 'Burkteman'])], ['hatt', L(['Hats', 'Hattar'])]].forEach(([k, lab], i) => button(c, r.x + i * (tw + 3), r.y + 14, tw, 24, fit(lab, tw - 4), () => { G.mbTab = k; }, { kind: tab === k ? 'red' : 'cream', noDeco: true }));
  const y0 = r.y + 44, per = 3, cw = Math.floor((r.w - 2 - (per - 1) * 3) / per), ch = tab === 'mobel' ? 88 : tab === 'tema' ? 72 : 74;
  if (tab === 'hatt') { garderob(c, r, J, y0, per, cw, ch); return; }
  let offerFurn = null;
  if (tab === 'mobel') {
    const list = FURN.filter((f) => !f.only || ownsFurn(f.id));
    // hjälptexten är tre rader på några språk: då blir listan lite kortare
    const hj = L(['Tap a thing to place it. The arrow raises its level: prettier, and the joy lasts longer.', 'Tryck på en sak för att ställa in den. Pilen höjer nivån: finare, och glädjen håller längre.']), hjH = Math.max(2, wrap(hj, r.w - 4).length) * LINE;
    const bottom = r.y + r.h - 7 - hjH;
    const off = scroll(c, 'mobler', r.x, y0, r.w, bottom - y0, Math.ceil(list.length / per) * (ch + 3));
    list.forEach((f, i) => {
      const x = r.x + (i % per) * (cw + 3), yy = y0 + Math.floor(i / per) * (ch + 3) - off;
      if (yy > bottom || yy + ch < y0) return;
      const have = ownsFurn(f.id), placed = J.place[f.slot] === f.id, can = S.glimmer >= f.cost;
      if (!have && !can && f.cost - S.glimmer <= 200 && (!offerFurn || f.cost < offerFurn.cost)) offerFurn = f;
      const ner = have ? 0 : 5;   // ingen nivåknapp än: bilden och namnet får mer luft
      panel(c, x, yy, cw, ch, placed ? 'brass' : have ? 'cream' : 'muted', false);
      c.save(); c.beginPath(); c.rect(x + 1, yy + 1 + ner, cw - 2, 38); c.clip(); furnIcon(c, f.id, x + cw / 2, yy + 20 + ner, lvStil(furnLv(f.id)), G.t); c.restore();
      para(c, L(f.name), x + 2, yy + 38 + ner, cw - 4, { align: 'c', color: PAL.ink1 });
      if (placed) icon(c, 'check', x + cw - 14, yy + 2);
      else if (!have) pris(c, x, yy + ch - 14, cw, f.cost, can);
      hit(x, yy, cw, ch, () => {
        if (have) { if (placed) delete J.place[f.slot]; else { J.place[f.slot] = f.id; G.drop = { slot: f.slot, t0: null }; const w = placedFurniture(J); if (w) after({ wish: w }); } persist(); play('mobel'); return; }
        if (buyFurn(f.id)) { J.place[f.slot] = f.id; G.drop = { slot: f.slot, t0: null }; persist(); play('mobel'); play('glitter', 0.6); G.st8('mobel_' + f.id); say1(L(['{0} is in the jar!', '{0} står i burken!'], L(f.name))); const w = placedFurniture(J); if (w) after({ wish: w }); }
        else { play('fel', 0.6); window.balans8?.valutaSlut(); say1(L(['{0} glimmer needed. Play to earn more!', '{0} glimmer behövs. Lek för att tjäna mer!'], f.cost)); }
      });
      // nivån som en stjärna med siffra, och knappen som höjer den ett steg
      if (have) {
        const lv = furnLv(f.id), pris = lvNext(f.id), rad = pris != null && S.glimmer >= pris;
        text(c, '★' + lv, x + 4, yy + 5, { color: lv >= 7 ? PAL.gold4 : PAL.red2, outline: PAL.cream0 });
        if (pris == null) text(c, '★★★', x + cw / 2, yy + ch - 17, { align: 'c', color: PAL.gold2 });
        else {
          button(c, x + 3, yy + ch - 27, cw - 6, 25, '', () => hojNiva(f, J), { kind: rad ? 'green' : 'cream', noDeco: true, quiet: true });
          const bw = 10 + 18 + textW(String(pris)), bx = Math.round(x + cw / 2 - bw / 2), by = yy + ch - 27;
          for (let k = 0; k < 4; k++) rect(c, bx + 3 - k, by + 8 + k, 1 + k * 2, 1, PAL.ink1); rect(c, bx + 2, by + 12, 3, 4, PAL.ink1);
          icon(c, 'glimmer', bx + 10, by + 4, { alpha: rad ? 1 : 0.6 }); text(c, String(pris), bx + 27, by + 8, { color: rad ? PAL.ink1 : PAL.st4 });
        }
      }
    });
    endScroll(c);
    // Glimmerburken erbjuds från dag 2 när en möbel kostar lite mer än man har (aldrig första sessionen)
    if (offerFurn && dayCount() >= 2 && S.sessions >= 2) {
      button(c, r.x, r.y + r.h - 28, r.w - 2, 27, L(['Glimmer Jar: 500 glimmer · {0}', 'Glimmerburk: 500 glimmer · {0}'], priceText('glimmerburk')), () => doBuy('glimmerburk'), { kind: 'sky', icon: 'glimmerjar' });
      if (!G.glimSett) { G.glimSett = 1; G.st8('erbjudande_visat_glimmerburk'); }
    } else para(c, hj, r.x + 2, r.y + r.h - 4 - hjH, r.w - 4, { align: 'c', color: PAL.ink3 });
    return;
  }
  // temana
  THEME_ORDER.forEach((id, i) => {
    const T = THEMES[id], x = r.x + (i % per) * (cw + 3), yy = y0 + Math.floor(i / per) * (ch + 3);
    const have = ownsTheme(id), sel = J.tema === id, can = !T.rare && S.glimmer >= T.cost;
    panel(c, x, yy, cw, ch, sel ? 'brass' : have ? 'cream' : 'muted', false);
    // en liten burk i temat
    const jk = burkBild(id, 28, 26); c.drawImage(jk, Math.round(x + cw / 2 - jk.width / 2), yy + 4);
    para(c, L(T.name), x + 2, yy + 38, cw - 4, { align: 'c', color: PAL.ink1 });
    if (sel) icon(c, 'check', x + cw - 14, yy + 2);
    else if (!have && T.rare) icon(c, 'lantern', x + 2, yy + 2, { alpha: 0.7 });
    else if (!have && T.vinter) icon(c, 'gift', x + 2, yy + 2, { alpha: 0.7 });
    else if (!have) pris(c, x, yy + ch - 14, cw, T.cost, can);
    hit(x, yy, cw, ch, () => {
      if (have) { J.tema = id; persist(); play('glas'); return; }
      if (T.vinter) { say1(L(['Comes with the daily gift in the winter week (19 Dec–6 Jan).', 'Följer med dagens gåva i vinterveckan (19 dec–6 jan).'])); return; }
      if (T.rare) { G.modal = 'shop'; G.mdata = { mark: 'formlyktan', pitch: L(['The three rare jar themes come with the Form Lantern.', 'De tre sällsynta burktemana följer med Formlyktan.']) }; G.st8('erbjudande_visat_formlyktan'); return; }
      if (S.glimmer >= T.cost) { S.glimmer -= T.cost; S.themes[id] = 1; J.tema = id; persist(); play('glas'); play('glitter', 0.6); G.st8('tema_' + id); }
      else { play('fel', 0.6); say1(L(['{0} glimmer needed.', '{0} glimmer behövs.'], T.cost)); }
    });
  });
};

// en nivå till på en möbel; nivå 4, 7 och 10 byter utseende och visas i en egen ruta
function hojNiva(f, J) {
  const pris = lvNext(f.id), fore = lvStil(furnLv(f.id));
  if (!lvUp(f.id)) { play('fel', 0.6); window.balans8?.valutaSlut(); say1(L(['{0} glimmer needed. Play to earn more!', '{0} glimmer behövs. Lek för att tjäna mer!'], pris)); return; }
  const lv = furnLv(f.id), stil = lvStil(lv);
  play('mobel'); play('glitter', 0.6); G.st8('mobelniva_' + lv);
  if (FURN.every((x) => !ownsFurn(x.id) || furnLv(x.id) >= LV_MAX) && FURN.every((x) => x.only || ownsFurn(x.id))) window.balans8?.ingetAttKopa();
  const w = J.place[f.slot] === f.id ? placedFurniture(J) : null; if (w) after({ wish: w });
  if (stil > fore) { G.drop = J.place[f.slot] === f.id ? { slot: f.slot, t0: null } : null; G.modal = 'nystil'; G.mdata = { id: f.id, lv, stil }; }
  else say1(L(['{0}: level {1}!', '{0}: nivå {1}!'], L(f.name), lv));
}
M.nystil = (c, d) => {
  const ut = () => { G.modal = 'mobler'; G.mdata = null; };   // tillbaka till möblerna
  const r = modal(c, 204, 150, L(['A new look!', 'Nytt utseende!']), ut);
  glow(c, r.x + r.w / 2, r.y + 30, 34, '#fff0a0', 1.2);
  furnIcon(c, d.id, r.x + r.w / 2 - 34, r.y + 36, Math.max(0, d.stil - 1), G.t); icon(c, 'next', r.x + r.w / 2 - 8, r.y + 28); furnIcon(c, d.id, r.x + r.w / 2 + 34, r.y + 36, d.stil, G.t);
  para(c, L(['{0}: level {1}!', '{0}: nivå {1}!'], L(furnOf(d.id).name), d.lv), r.x + 4, r.y + 66, r.w - 8, { align: 'c', color: PAL.red2 });
  button(c, r.x + 30, r.y + r.h - 29, r.w - 60, 27, 'OK', ut, { kind: 'green' });
};

// ---------- garderoben: mössor och hattar (fliken Hattar under Möbler) ----------
function garderob(c, r, J, y0, per, cw, ch) {
  const cur = hatOf(J);
  let offerHatt = null;
  HATTAR.forEach((h, i) => {
    const x = r.x + (i % per) * (cw + 3), yy = y0 + Math.floor(i / per) * (ch + 3);
    const have = !!S.hattar[h.id], on = cur === h.id, can = S.glimmer >= h.cost;
    if (!have && !can && h.cost - S.glimmer <= 200 && (!offerHatt || h.cost < offerHatt.cost)) offerHatt = h;
    panel(c, x, yy, cw, ch, on ? 'brass' : have ? 'cream' : 'muted', false);
    c.save(); c.beginPath(); c.rect(x + 1, yy + 1, cw - 2, 40); c.clip();
    if (J.form && !isEgg(J)) creature(c, J.form, x + cw / 2, yy + 52, { t: G.t + i, noGlow: true, noShadow: true, hatt: h.id });
    c.restore();
    para(c, L(h.name), x + 2, yy + 44, cw - 4, { align: 'c', color: PAL.ink1 });
    if (on) icon(c, 'check', x + cw - 14, yy + 2);
    else if (!have) pris(c, x, yy + ch - 14, cw, h.cost, can);
    hit(x, yy, cw, ch, () => {
      if (isEgg(J)) { say1(L(['Hatch the egg first: tap it three times.', 'Kläck ägget först: tryck tre gånger på det.'])); return; }
      if (have) { J.hatt = on ? 'ingen' : h.id; persist(); play('glas'); if (!on) G.anim = { kind: 'glad', t0: G.t, len: 1 }; return; }
      if (S.glimmer >= h.cost) { S.glimmer -= h.cost; S.hattar[h.id] = 1; J.hatt = h.id; persist(); play('kop'); play('glitter', 0.6); G.st8('hatt_' + h.id); say1(L(['{0} wears the {1}!', '{0} har på sig {1}!'], J.namn, L(h.name))); }
      else { play('fel', 0.6); say1(L(['{0} glimmer needed. Play to earn more!', '{0} glimmer behövs. Lek för att tjäna mer!'], h.cost)); }
    });
  });
  const ny = y0 + 2 * (ch + 3) + 6;
  // p9: Glimmerburken erbjuds under hattarna på samma sätt som under möblerna
  if (offerHatt && dayCount() >= 2 && S.sessions >= 2) {
    button(c, r.x, r.y + r.h - 28, r.w - 2, 27, L(['Glimmer Jar: 500 glimmer · {0}', 'Glimmerburk: 500 glimmer · {0}'], priceText('glimmerburk')), () => doBuy('glimmerburk'), { kind: 'sky', icon: 'glimmerjar' });
    if (!G.glimHattSett) { G.glimHattSett = 1; G.st8('erbjudande_visat_glimmerburk_hatt'); }
  }
  para(c, winter() && !S.hattar.julmossa ? L(['In the winter week your Jarling wears a Santa hat for free.', 'I vinterveckan bär din Jarling en julmössa gratis.']) : L(['Tap a hat you own to put it on or take it off. Friends see it when they visit.', 'Tryck på en hatt du har för att ta på eller av den. Vänner ser den när de hälsar på.']), r.x + 4, ny, r.w - 8, { align: 'c', color: PAL.ink3 });
}

// ---------- milstolpar (Formboken → trofén) ----------
function malVarde(v) {
  if (v === 'former') return Object.keys(S.forms).length;
  if (v === 'svit') return Math.max(S.streak.best | 0, streakNow());
  if (v === 'mobler') return FURN.filter((f) => ownsFurn(f.id)).length;
  if (v === 'vanner') return friendsCached().length;
  if (v === 'flugor') return S.tot.flugor | 0;
  if (v === 'hylla') return S.shelf.length;
  return 0;
}
export const malKlara = () => MAL.filter((m) => !S.mal[m.id] && malVarde(m.v) >= m.n).length;
// målen visas som fliken Mål i Formboken (u11); M.mal öppnar Formboken på den fliken
M.mal = () => { G.modal = 'formbok'; G.fbTab = 'mal'; };
function malLista(c, r, top) {
  const done = MAL.filter((m) => S.mal[m.id]).length;
  text(c, L(['{0}/{1} goals reached', '{0}/{1} mål klara'], done, MAL.length), r.x + r.w / 2, top + 2, { align: 'c', color: PAL.red2 });
  const y0 = top + 14, rowH = 30, off = scroll(c, 'mal', r.x, y0, r.w, r.y + r.h - y0, MAL.length * rowH);
  MAL.forEach((m, i) => {
    const yy = y0 + i * rowH - off, v = Math.min(m.n, malVarde(m.v)), took = !!S.mal[m.id], ready = !took && v >= m.n;
    panel(c, r.x, yy, r.w - 4, rowH - 3, took ? 'muted' : ready ? 'brass' : 'cream', false);
    icon(c, took ? 'check' : 'trophy', r.x + 3, yy + 5, { alpha: took || ready ? 1 : 0.6 });
    text(c, fit(m.t1 && m.n === 1 ? L(m.t1, m.n) : Lp(m.n, m.t1 || m.t, m.t, m.n), r.w - 92), r.x + 22, yy + 5, { color: took ? PAL.st3 : PAL.ink1 });
    text(c, `${v}/${m.n}`, r.x + 22, yy + 15, { color: took ? PAL.st3 : PAL.ink3 });
    if (ready) button(c, r.x + r.w - 62, yy + 1, 56, 25, `+${m.g}`, () => { S.mal[m.id] = 1; S.glimmer += m.g; persist(); play('gava'); G.st8('mal_' + m.id); say1(L(['Goal reached! +{0} glimmer', 'Målet nått! +{0} glimmer'], m.g)); }, { kind: 'green', icon: 'glimmer', noDeco: true });
    else if (!took) { icon(c, 'glimmer', r.x + r.w - 50, yy + 5, { alpha: 0.6 }); text(c, `+${m.g}`, r.x + r.w - 32, yy + 9, { color: PAL.st4 }); }
  });
  endScroll(c);
}
// en röd bricka med en siffra (mål som väntar)
function numDot(c, x, y, n) {
  const t = String(n), w = Math.max(9, textW(t) + 5), k = selout(PAL.red2);
  rect(c, x - w + 9, y + 1, w, 9, k); rect(c, x - w + 10, y, w - 2, 11, k);
  rect(c, x - w + 10, y + 1, w - 2, 9, PAL.red1); rect(c, x - w + 10, y + 1, w - 2, 1, PAL.red0);
  text(c, t, x - w + 9 + Math.round((w - textW(t)) / 2), y + 2, { color: PAL.cream0 });
}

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
    icon(c, g.mobel ? 'chair' : g.box ? 'gift' : 'glimmer', x + w / 2 - 11, y + 13, { stor: true });
    text(c, g.mobel ? L(['Furniture', 'Möbel']) : g.box ? L(['Surprise', 'Hemlis']) : `+${g.g}`, x + w / 2, y + 36, { align: 'c', color: took ? PAL.st3 : PAL.ink1 });
    if (took) icon(c, 'check', x + w - 16, y + ch - 16);
  });
  if (giftReady()) button(c, r.x + 10, r.y + r.h - 28, r.w - 20, 26, L(['TAKE IT', 'TA EMOT']), () => {
    const g = takeGift(); if (!g) return;
    play('gava'); G.st8('gava'); G.close();
    const parts = [];
    if (g.g) parts.push(L(['{0} glimmer', '{0} glimmer'], g.g));
    if (g.mobel) parts.push(L(['the {0}!', '{0}!'], L(furnOf(g.mobel).name)));
    G.show('reward', { icon: g.mobel ? 'chair' : 'glimmer', title: L(['Day {0}', 'Dag {0}'], g.day), body: parts.join(', ') + (g.mobel ? ' ' + L(['Place it under Furniture.', 'Ställ in den under Möbler.']) : '') });
    if (g.tema) G.show('reward', { icon: 'star', title: L(['Winter week!', 'Vinterveckan!']), body: L(['A gift for the winter week: the Snow globe jar theme. Choose it under Furniture → Jar themes.', 'En gåva till vinterveckan: burktemat Snöglas. Välj det under Möbler → Burkteman.']) });
  }, { kind: 'red', icon: 'gift' });
  else text(c, L(['Come back tomorrow!', 'Kom tillbaka i morgon!']), r.x + r.w / 2, r.y + r.h - 18, { align: 'c', color: PAL.ink3 });
};

// ---------- sviten ----------
M.streak = (c) => {
  const r = modal(c, 214, 150, L(['Care streak', 'Omsorgssviten']), G.close);
  icon(c, 'streak', r.x + 4, r.y + 6);
  text(c, Lp(streakNow(), ['Streak: {0} day', 'Svit: {0} dag'], ['Streak: {0} days', 'Svit: {0} dagar'], streakNow()), r.x + 26, r.y + 10, { color: PAL.red2 });
  para(c, L(['Every day with two kinds of care adds a day to the streak. If you miss a day it just waits for you. The streak makes the daily gift bigger.', 'Varje dag med två sorters omsorg ger en dag till i sviten. Missar du en dag väntar den bara på dig. Sviten gör dagens gåva större.']), r.x + 2, r.y + 30, r.w - 4, { color: PAL.ink1 });
  text(c, Lp(S.streak.best, ['Best: {0} day', 'Bäst: {0} dag'], ['Best: {0} days', 'Bäst: {0} dagar'], S.streak.best), r.x + 2, r.y + r.h - 12, { color: PAL.ink3 });
};

// belöningsruta: { icon | form, title, body }
M.reward = (c, d) => {
  const rader = wrap(d.body || '', 178).length, r = modal(c, 204, Math.max(162, 134 + rader * LINE), null, G.close);
  for (let i = 0; i < 14; i++) { const a = G.t * 2 + i * 0.45; rect(c, r.x + r.w / 2 + Math.cos(a) * (40 + (i % 3) * 6), r.y + 34 + Math.sin(a) * 24, 2, 2, ['#ff9ec4', '#fff0a0', '#a8d65a', '#a8e4f0'][i % 4]); }
  glow(c, r.x + r.w / 2, r.y + 32, 30, '#fff0a0', 1.2);
  if (d.form) creature(c, d.form, r.x + r.w / 2, r.y + 50, { t: G.t, pose: d.pose || 'glad' });
  else icon(c, d.icon || 'gift', r.x + r.w / 2 - 11, r.y + 21, { stor: true });
  text(c, d.title || '', r.x + r.w / 2, r.y + 60, { align: 'c', color: PAL.red2 });
  para(c, d.body || '', r.x + 4, r.y + 74, r.w - 8, { color: PAL.ink1, align: 'c' });
  if (d.again) {
    const bw = (r.w - 6) / 2;
    button(c, r.x, r.y + r.h - 29, bw, 27, L(['Play again', 'Spela igen']), () => { if (d.again === 'val') { G.queue.push(['lekval', null]); G.close(); } else { G.close(); G.queue.length = 0; startLek(d.again); } }, { kind: 'red', icon: 'play' });
    button(c, r.x + bw + 6, r.y + r.h - 29, bw, 27, 'OK', G.close, { kind: 'green' });
  } else button(c, r.x + 30, r.y + r.h - 29, r.w - 60, 27, 'OK', G.close, { kind: 'green' });
};

// ---------- butiken ----------
const PTEXT = {
  glimmerburk: { name: ['Glimmer Jar', 'Glimmerburk'], what: ['500 glimmer for furniture, themes and light-berries.', '500 glimmer till möbler, teman och ljusbär.'] },
  andraagget: { name: ['Second Egg', 'Andra ägget'], what: ['A second jar with a twilight egg that can become 8 forms of its own. Switch jars with the arrows.', 'En andra burk med ett skymningsägg som kan bli 8 egna former. Byt burk med pilarna.'] },
  formlyktan: { name: ['Form Lantern', 'Formlyktan'], what: ['Shows exactly what every rare form needs, and gives three rare jar themes.', 'Visar exakt vad varje sällsynt form behöver, och ger tre sällsynta burkteman.'] },
  startpaket: { name: ['Starter Jar', 'Startburken'], what: ['300 glimmer, the Mushroom Bed and the Golden Lantern right away.', '300 glimmer, Svampsängen och Guldlyktan direkt.'] },
  helaburken: { name: ['The Whole Jar', 'Hela burken'], what: ['Everything at once: the Second Egg, the Form Lantern, the Starter Jar and 3,000 glimmer.', 'Allt på en gång: Andra ägget, Formlyktan, Startburken och 3 000 glimmer.'] },
};
let busy = false;
export async function doBuy(k) {
  if (busy) return;
  if (!canBuy()) { say1(L(['Purchases are made in the iPhone app.', 'Köp görs i iPhone-appen.'])); return; }
  busy = true;
  const res = await buy(k);
  busy = false;
  if (res === 'ok') { play('kop'); if (G.modal === 'shop' || G.modal === 'mobler') G.close(); G.show('reward', { icon: PRODUCTS[k].icon, title: productName(k), body: L(['Thank you! Your purchase is ready.', 'Tack! Ditt köp är klart.']) + (k === 'andraagget' ? ' ' + L(['Use the arrows beside the jar to switch jars.', 'Byt burk med pilarna bredvid burken.']) : '') }); }
  else if (res === 'pending') say1(L(['The purchase is waiting for approval.', 'Köpet väntar på godkännande.']));
  else if (res === 'error') say1(L(['Could not reach the App Store.', 'Kunde inte nå App Store.']), 'bad');
}
const restoreSay = (n) => say1(n === 'web' ? L(['Purchases are made in the iPhone app.', 'Köp görs i iPhone-appen.']) : n === 'error' ? L(['Could not reach the App Store.', 'Kunde inte nå App Store.']) : n > 0 ? L(['Purchases restored.', 'Köpen är återställda.']) : L(['Nothing to restore.', 'Inget att återställa.']));
M.shop = (c, d) => {
  const r = modal(c, 244, 372, L(['Shop', 'Butik']), G.close);
  let y = r.y;
  if (d.pitch) y += para(c, d.pitch, r.x + 2, y, r.w - 4, { color: PAL.red2, align: 'c' }) * LINE + 4;
  // Startburken syns bara de 72 timmarna efter erbjudandet (G2), eller när den är köpt
  const list = ORDER.filter((k) => k !== 'startpaket' || owns(k) || startLeft() > 0);
  const hOf = (k) => (k === 'helaburken' ? 92 : 80), top = y, bot = r.y + r.h - 32;
  const off = scroll(c, 'shop', r.x, top, r.w, bot - top, list.reduce((a, k) => a + hOf(k) + 6, 0) + 34);
  y = top - off;
  for (const k of list) {
    const h = hOf(k), mark = d.mark === k, own = owns(k) && PRODUCTS[k].once;
    if (y > bot || y + h < top) { y += h + 6; continue; }
    panel(c, r.x, y, r.w - 2, h, mark ? 'brass' : 'cream', false);
    if (mark) { rect(c, r.x - 1, y - 1, r.w, 1, '#ff9ec4'); rect(c, r.x - 1, y + h, r.w, 1, '#ff9ec4'); }
    if (k === 'andraagget') egg(c, r.x + 18, y + 40, { t: G.t, fam: 's' });
    else if (k === 'startpaket') { icon(c, 'gift', r.x + 7, y + 6, { stor: true }); icon(c, 'glimmer', r.x + 12, y + 30); }
    else if (k === 'helaburken') { egg(c, r.x + 14, y + 50, { t: G.t, fam: 's' }); icon(c, 'lantern', r.x + 14, y + 8); icon(c, 'glimmer', r.x + 7, y + 64, { stor: true }); }
    else icon(c, PRODUCTS[k].icon, r.x + 7, y + 12, { stor: true });
    if (PRODUCTS[k].best && !own) { const bt = L(['Best value', 'Bäst värde']), bw = textW(bt) + 8; rect(c, r.x + r.w - bw - 6, y + 3, bw, 11, selout('#e070a0')); rect(c, r.x + r.w - bw - 5, y + 4, bw - 2, 9, '#ff9ec4'); text(c, bt, r.x + r.w - bw - 2, y + 5, { color: PAL.ink0 }); }
    if (k === 'startpaket' && !own) { const left = startLeft(); if (left > 0) text(c, L(['{0} h left', '{0} h kvar'], left), r.x + r.w - 8, y + 6, { align: 'r', color: PAL.red1 }); }
    text(c, productName(k), r.x + 36, y + 6, { color: PAL.red2 });
    para(c, L(PTEXT[k].what), r.x + 36, y + 18, r.w - 44, { color: PAL.ink1 });
    button(c, r.x + 36, y + h - 30, r.w - 44, 27, own ? L(['✓ Yours', '✓ Din']) : priceText(k), () => doBuy(k), { kind: own ? 'dark' : 'red', disabled: own, onDisabled: () => {} });
    y += h + 6;
  }
  para(c, L(['One-time purchases, no subscriptions, no ads. Purchases follow your Apple account. Your Jarling can never die or run away, and all 24 forms can be reached without paying.', 'Engångsköp, inga prenumerationer, inga annonser. Köpen följer ditt Apple-konto. Din Jarling kan aldrig dö eller rymma, och alla 24 former går att nå utan att betala.']), r.x + 2, y, r.w - 4, { color: PAL.ink3, align: 'c' });
  endScroll(c);
  button(c, r.x + 24, r.y + r.h - 28, r.w - 48, 27, L(['Restore purchases', 'Återställ köp']), async () => restoreSay(await restore()), { kind: 'stone', icon: 'restore' });
};
// Startburken: 72 timmar från att den erbjöds första gången (G2)
export const startLeft = () => (S.seen.startOffer ? Math.max(0, Math.ceil((S.seen.startOffer + 72 * 3600e3 - Date.now()) / 3600e3)) : 0);

// ---------- vänner, besök och presenter ----------
let fr = { list: null, t: -99, code: '', busy: false, entering: false };
export const friendsCached = () => fr.list || vanner.cachad?.()?.vanner || [];
M.friends = (c) => {
  const r = modal(c, 240, 360, L(['Friends', 'Vänner']), () => { fr.entering = false; G.close(); });
  if (G.t - fr.t > 20 && !fr.busy) { fr.t = G.t; fr.busy = true; G.tellServer?.(); vanner.lista(today()).then((l) => { fr.list = l?.vanner || vanner.cachad?.()?.vanner || fr.list || []; fr.busy = false; }).catch(() => { fr.busy = false; }); G.hamtaPresenter?.(); }
  const kod = vanner.kod();
  let y = r.y;
  panel(c, r.x, y, r.w, 54, 'hud', false);
  text(c, L(['Your friend code', 'Din vänkod']), r.x + 8, y + 5, { color: PAL.st1 });
  text(c, kod ? kod.slice(0, 3) + ' ' + kod.slice(3) : '· · ·', r.x + 8, y + 17, { scale: 2, color: PAL.gold1 });
  text(c, nick(), r.x + 8, y + 40, { color: PAL.cream0 });
  iconButton(c, r.x + r.w - 52, y + 28, 'dice', () => { rollNick(); fr.t = -99; }, { size: 20 });
  iconButton(c, r.x + r.w - 26, y + 28, 'share', () => G.invite?.(), { size: 20, on: true });
  y += 60;
  if (fr.entering) {
    text(c, L(["Enter a friend's code", 'Skriv en väns kod']), r.x + r.w / 2, y + 2, { align: 'c', color: PAL.red2 });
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
          if (res?.ok) { fr.list = res.vanner || fr.list; fr.entering = false; fr.code = ''; play('gava'); say1(L(['Friend added!', 'Vän tillagd!'])); G.st8('kompis'); } else { play('fel'); say1(res?.fel === 'kod' ? L(['No player has that code.', 'Ingen spelare har den koden.']) : res?.fel === 'egen' ? L(['That is your own code.', 'Det är din egen kod.']) : L(['Could not reach the server.', 'Kunde inte nå servern.']), 'bad'); }
        } else if (fr.code.length < 6) fr.code += k;
      }, { kind: k === 'OK' ? (fr.code.length === 6 ? 'red' : 'dark') : 'cream', noDeco: true });
    });
    button(c, r.x + 40, y + 40 + 4 * (kh + 4) + 2, r.w - 80, 27, L(['Cancel', 'Avbryt']), () => { fr.entering = false; fr.code = ''; }, { kind: 'stone' });
    return;
  }
  button(c, r.x, y, r.w, 27, L(['Add a friend with a code', 'Lägg till en vän med kod']), () => { fr.entering = true; fr.code = ''; }, { kind: 'green', icon: 'friends' });
  y += 32;
  // grannen finns alltid, sedan vännerna
  const list = [{ granne: true, namn: L(NEIGHBOUR.namn), kod: NEIGHBOUR.kod }, ...friendsCached()];
  const rowH = 34, off = scroll(c, 'friends', r.x, y, r.w, r.y + r.h - y, list.length * rowH + (list.length < 2 ? 40 : 0));
  list.forEach((f, i) => {
    const yy = y + i * rowH - off;
    panel(c, r.x, yy, r.w - 4, rowH - 3, 'cream', false);
    if (f.granne) mini(c, 'mossbjorn', r.x + 12, yy + 24); else if (f.burk?.form && formOf(f.burk.form) && f.burk.form !== 'agg') mini(c, f.burk.form, r.x + 12, yy + 24); else icon(c, 'egg', r.x + 4, yy + 7);
    rect(c, r.x + 22, yy + 4, 5, 5, PAL.ink0); rect(c, r.x + 23, yy + 5, 3, 3, f.granne || f.inne ? PAL.grn1 : PAL.st2);
    text(c, f.namn || '?', r.x + 30, yy + 4, { color: PAL.ink1 });
    const sub = f.granne ? L(['Your neighbour. Visit once a day.', 'Din granne. Hälsa på en gång om dagen.']) : f.burk?.namn ? `${f.burk.namn} · ${formOf(f.burk.form).id === f.burk.form ? formName(f.burk.form) : ''}` : L(['has not hatched yet', 'har inte kläckt än']);
    text(c, fit(sub, r.w - 96), r.x + 30, yy + 16, { color: PAL.ink3 });
    const gav = f.granne ? S.granne === today() : !!f.gav || S.gav[f.kod] === today();
    button(c, r.x + r.w - 58, yy + 4, 52, 24, gav ? '✓' : L(['Visit', 'Besök']), () => { G.modal = 'besok'; G.mdata = { f }; G.st8('besok_oppnat'); }, { kind: gav ? 'cream' : 'green', noDeco: true });
  });
  if (list.length < 2) para(c, L(["Share your code. Friends can visit each other's jars and leave presents.", 'Dela din kod. Vänner kan hälsa på i varandras burkar och lämna presenter.']), r.x + 6, y + rowH + 6 - off, r.w - 12, { color: PAL.ink3, align: 'c' });
  endScroll(c);
};
// besöket: vännens burk och tre presenter att lämna (en om dagen per vän)
M.besok = (c, d) => {
  const f = d.f || {}, r = modal(c, 236, 340, f.namn || '', () => { G.modal = 'friends'; });
  const b = f.granne ? neighbourJar() : f.burk || {}, B = { x: r.x + 28, y: r.y + 16, w: r.w - 56, h: 150 };
  jarArt(c, B.x, B.y, B.w, B.h, {
    t: G.t, theme: THEMES[b.tema] ? b.tema : 'glas', place: placeFrom(b.mobler), night: false, flies: 3,
    inner: (cc, fy) => {
      if (!(b.form && b.form !== 'agg' && FORMS.some((x) => x.id === b.form))) { egg(cc, B.x + B.w / 2, fy, { t: G.t }); return; }
      // a9: vännens Jarling hoppar till och vinkar när besöket börjar, och gör ett glädjehopp med hjärtan när den får en present
      const a = G.t - d.t0, gl = d.glad ? G.t - d.glad.t0 : -1;
      let x = B.x + B.w / 2 + Math.round(Math.sin(G.t * 0.4) * 14), lift = 0, pose = 'idle', vinka = false;
      if (gl >= 0) { pose = 'glad'; lift = gl > 0.35 && gl < 1.5 ? Math.abs(Math.sin((gl - 0.35) * 8.4)) * 12 : 0; x = B.x + B.w / 2; }
      else if (a < 0.45) { pose = 'glad'; lift = Math.sin((a / 0.45) * Math.PI) * 12; }
      else if (a < 1.9) { pose = 'glad'; vinka = true; x += Math.floor(a * 8) % 2; }
      const sp = creature(cc, b.form, x, fy, { t: G.t, hatt: hatFrom(b.mobler), big: true, pose, lift });
      if (vinka) {
        // vinkstreck vid kroppens högra kant och en pratbubbla «Hej!»
        const ex = x + sp.rx + 3, ey = fy - Math.round(sp.h * 0.55), s2 = Math.floor(a * 6) % 2;
        for (const [dx, dy] of [[0, -4], [2, 0], [0, 4]]) rect(cc, ex + dx + s2, ey + dy, 3, 1, PAL.ink1);
        const hw = textW(L(['Hi!', 'Hej!'])) + 8, hx = Math.min(B.x + B.w - 6 - hw, ex + 4), hy = fy - sp.h - 12;
        rect(cc, hx, hy, hw, 13, PAL.ink1); rect(cc, hx + 1, hy + 1, hw - 2, 11, PAL.cream0); rect(cc, hx + 4, hy + 13, 3, 2, PAL.ink1); rect(cc, hx + 5, hy + 12, 1, 2, PAL.cream0);
        text(cc, L(['Hi!', 'Hej!']), hx + hw / 2, hy + 3, { align: 'c', color: PAL.ink1 });
      }
      if (gl >= 0) {
        // presenten faller ned i burken, sedan stiger hjärtan
        if (gl < 0.4) icon(cc, PRESENTS[d.glad.sak]?.icon || 'gift', x - 8, B.y + 8 + (fy - 20 - B.y - 8) * (gl / 0.4));
        else if (gl < 0.7) sparkle(cc, x, fy - 14, gl - 0.4, 22);
        for (let i = 0; i < 5; i++) { const ha = gl - 0.4 - i * 0.15; if (ha < 0 || ha > 1.2) continue; icon(cc, 'heart', x - 24 + i * 11, fy - 34 - ha * 34, { alpha: 1 - ha / 1.2 }); }
      }
    },
  });
  if (d.t0 == null) d.t0 = G.t;
  // efter glädjehoppet: tillbaka till vänlistan
  if (d.glad && G.t - d.glad.t0 > 1.7 && !d.glad.klar) { d.glad.klar = true; after(visited(jar(), d.glad.vn), d.glad.msg); G.modal = 'friends'; return; }
  const who = b.namn ? `${b.namn}${b.form && b.form !== 'agg' && FORMS.some((x) => x.id === b.form) ? ' · ' + formName(b.form) : ''}` : '';
  text(c, who, r.x + r.w / 2, B.y + B.h + 6, { align: 'c', color: PAL.red2 });
  const gav = f.granne ? S.granne === today() : !!f.gav || S.gav[f.kod] === today();
  let y = B.y + B.h + 20;
  if (d.glad) return;
  if (gav) { para(c, L(['You have visited today. Come back tomorrow!', 'Du har hälsat på i dag. Kom tillbaka i morgon!']), r.x + 4, y + 8, r.w - 8, { align: 'c', color: PAL.ink3 }); return; }
  text(c, f.granne ? L(['Say hello and leave a present:', 'Säg hej och lämna en present:']) : L(['Leave a present they will see:', 'Lämna en present som de ser:']), r.x + r.w / 2, y, { align: 'c', color: PAL.ink1 });
  y += 14;
  const keys = Object.keys(PRESENTS), pw = (r.w - 8) / 3;
  keys.forEach((k, i) => {
    const x = r.x + i * (pw + 4);
    panel(c, x, y, pw, 50, 'cream', false);
    icon(c, PRESENTS[k].icon, x + pw / 2 - 11, y + 1, { stor: true });
    para(c, L(PRESENTS[k].name), x + 2, y + 24, pw - 4, { align: 'c', color: PAL.ink1 });
    hit(x, y, pw, 50, async () => {
      if (f.granne) { S.granne = today(); persist(); }
      else {
        const res = await vanner.present(f.kod, k);
        if (!res.ok && res.fel !== 'idag') { play('fel'); say1(L(['Could not reach the server. Try again later.', 'Kunde inte nå servern. Försök igen senare.']), 'bad'); return; }
        S.gav[f.kod] = today(); persist(); f.gav = true;
      }
      play('present'); G.st8(f.granne ? 'besok_granne' : 'present');
      S.tot.presenter++; persist();
      if (f.granne) { glim(5); }
      setTimeout(() => play('pip', 0.8, 1.3), 450);
      d.glad = { t0: G.t, sak: k, vn: f.namn || '', msg: f.granne ? L(['{0} waves back and gives {1} a hug.', '{0} vinkar tillbaka och kramar {1}.'], f.namn, jar().namn) : L(['{0} will see your present next time.', '{0} ser din present nästa gång.'], f.namn) };
    });
  });
};
// grannens burk följer datumet (en ny möbel ibland, och Tant Tuvas Mossbjörn)
function neighbourJar() { const d = new Date(); const m = ['svampsang', 'lykta', 'blomma', 'bokhylla', 'boll', 'tekopp'][d.getDate() % 6]; return { form: 'mossbjorn', tema: ['glas', 'barnsten', 'frost'][d.getDay() % 3], mobler: ['matta', m], namn: 'Moss' }; }
// hatten skickas som ett «möbel»-id hatt_<id> i burkbilden (servern behåller bara form, tema, möbler …)
function hatFrom(ids = []) { const h = (ids || []).find((m) => typeof m === 'string' && m.startsWith('hatt_')); const id = h?.slice(5); return HATTAR.some((x) => x.id === id) ? id : null; }
function placeFrom(ids = []) { const p = {}; for (const id of ids || []) { const f = furnOf(id); if (f && !p[f.slot]) p[f.slot] = id; } return p; }

// presenter som kommit från vänner (läses vid start och när vänlistan öppnas)
M.presenter = (c, d) => {
  const list = d.list || [], r = modal(c, 220, 126 + Math.min(5, list.length) * 18, L(['Presents!', 'Presenter!']), G.close);
  glow(c, r.x + r.w / 2, r.y + 14, 24, '#fff0a0', 1);
  icon(c, 'gift', r.x + r.w / 2 - 8, r.y + 4);
  list.slice(0, 5).forEach((p, i) => {
    const y = r.y + 28 + i * 18;
    icon(c, PRESENTS[p.sak]?.icon || 'gift', r.x + 2, y - 3);
    text(c, L(['{0} left {1}', '{0} lämnade {1}'], p.fran || '?', L(PRESENTS[p.sak]?.name || ['a present', 'en present'])), r.x + 20, y + 1, { color: PAL.ink1 });
  });
  if (list.length > 5) text(c, L(['…and {0} more', '…och {0} till'], list.length - 5), r.x + r.w / 2, r.y + 28 + 5 * 18, { align: 'c', color: PAL.ink3 });
  button(c, r.x + 30, r.y + r.h - 29, r.w - 60, 27, L(['Thank you!', 'Tack!']), G.close, { kind: 'green', icon: 'heart' });
};

// ---------- inställningar ----------
function toggle(c, x, y, w, label, on, fn, ic) {
  icon(c, ic, x, y + 2);
  text(c, label, x + 20, y + 6, { color: PAL.ink1 });
  const bx = x + w - 30;
  hit(x, y - 3, w, 26, fn);
  const yta = on ? PAL.grn1 : PAL.st2, k = selout(on ? PAL.grn3 : PAL.st3), kx = bx + (on ? 16 : 0);
  rect(c, bx + 1, y + 3, 28, 14, k); rect(c, bx, y + 4, 30, 12, k); rect(c, bx + 1, y + 4, 28, 12, yta); rect(c, bx + 1, y + 4, 28, 2, on ? PAL.grn3 : PAL.st3);
  rect(c, kx + 1, y + 2, 12, 16, selout(PAL.cream4)); rect(c, kx, y + 3, 14, 14, selout(PAL.cream4)); rect(c, kx + 1, y + 3, 12, 14, PAL.cream); rect(c, kx + 1, y + 3, 12, 1, PAL.cream0); rect(c, kx + 1, y + 3, 1, 13, PAL.cream0); rect(c, kx + 1, y + 15, 12, 2, PAL.cream3);
}
M.settings = (c) => {
  const foto = !isEgg() && kanFota(), r = modal(c, 232, foto ? 430 : 400, L(['Settings', 'Inställningar']), G.close);
  let y = r.y;
  toggle(c, r.x + 2, y, r.w - 4, L(['Music', 'Musik']), musicOn(), () => setMusic(!musicOn()), musicOn() ? 'music' : 'music_off'); y += 26;
  toggle(c, r.x + 2, y, r.w - 4, L(['Sound', 'Ljud']), soundOn(), () => setSfx(!soundOn()), soundOn() ? 'sound' : 'sound_off'); y += 26;
  toggle(c, r.x + 2, y, r.w - 4, L(['Reminders', 'Påminnelser']), notisOn(), () => setNotis(!notisOn()), notisOn() ? 'bell' : 'bell_off'); y += 26;
  icon(c, 'language', r.x + 2, y + 2); text(c, L(['Language', 'Språk']), r.x + 22, y + 6, { color: PAL.ink1 });
  button(c, r.x + r.w - 100, y - 2, 98, 24, langName(), () => { G.modal = 'lang'; }, { kind: 'cream', noDeco: true }); y += 28;
  const b = (label, ic, fn, kind = 'cream') => { button(c, r.x, y, r.w, 27, label, fn, { kind, icon: ic }); y += 30; };
  b(L(['More games from 8bitcat', 'Fler spel från 8bitcat']), 'more', () => { G.modal = 'more'; G.st8('fler_spel'); }, 'green');
  if (foto) b(L(['Take a photo of {0}', 'Ta ett foto av {0}'], jar().namn), 'camera', () => { G.modal = 'foto'; G.mdata = { t: G.t }; G.st8('foto_oppnat'); }, 'red');
  b(L(['How to play', 'Så spelar du']), 'info', () => { G.modal = 'guide'; G.guideStep = 0; }, 'sky');
  if (!isEgg()) b(L(['Rename {0}', 'Byt namn på {0}'], jar().namn), 'dice', () => { G.modal = 'namn'; G.mdata = {}; });
  b(L(['Restore purchases', 'Återställ köp']), 'restore', async () => restoreSay(await restore()));
  b(L(['Rate the game', 'Betygsätt spelet']), 'rate', () => openUrl(`https://apps.apple.com/app/id${APP_STORE_ID}?action=write-review`));
  b(L(['Reset my friend code', 'Nollställ min vänkod']), 'friends', async () => {
    if (G.resetAsk !== Math.floor(G.t / 8)) { G.resetAsk = Math.floor(G.t / 8); say1(L(['Tap again to erase your code, friends and presents from the server.', 'Tryck igen för att radera din kod, dina vänner och presenter från servern.'])); return; }
    const q = await vanner.nollstall(); G.resetAsk = null;
    say1(q.ok ? L(['Erased. You have a new code.', 'Raderat. Du har fått en ny kod.']) : L(['Could not reach the server. Try again later.', 'Kunde inte nå servern. Försök igen senare.']), q.ok ? 'good' : 'bad');
  });
  const half = (r.w - 4) / 2;
  button(c, r.x, y, half, 27, L(['Privacy', 'Integritet']), () => openUrl(WEB + 'privacy.html'), { kind: 'cream', icon: 'info' });
  button(c, r.x + half + 4, y, half, 27, 'Support', () => openUrl(WEB + 'support.html'), { kind: 'cream', icon: 'info' });
  text(c, `Jarling: Virtual Pet Care ${VERSION}${G.appinfo ? ' · ' + G.appinfo : ''}`, r.x + r.w / 2, r.y + r.h - 10, { align: 'c', color: PAL.ink4 });
  text(c, '8bitcat', r.x + r.w / 2, r.y + r.h - 21, { align: 'c', color: PAL.ink4 });
};
// s6: fotoläget – bilden i ramen och Dela
M.foto = (c, d) => {
  const J = jar(), r = modal(c, FW + 16, FH + 44, L(['Photo', 'Foto']), () => { G.modal = 'settings'; });
  if (!d.cv) d.cv = fotoCanvas(J, hatOf(J), formName(J.form), d.t ?? G.t);
  // blixten när bilden tas
  const a = G.t - (d.t0 ?? (d.t0 = G.t));
  c.drawImage(d.cv, Math.round(r.x + r.w / 2 - FW / 2), r.y);
  if (a < 0.25) { c.save(); c.globalAlpha = 1 - a / 0.25; rect(c, r.x + r.w / 2 - FW / 2, r.y, FW, FH, PAL.cream0); c.restore(); }
  button(c, r.x + 4, r.y + r.h - 29, r.w - 8, 27, L(['Share', 'Dela']), async () => {
    const res = await delaFoto(d.cv, J.namn);
    if (res === 'delad') G.st8('foto_delat'); else if (res === 'fel') { play('fel'); say1(L(['Could not share the photo.', 'Kunde inte dela fotot.']), 'bad'); }
  }, { kind: 'sky', icon: 'share' });
};
M.lang = (c) => {
  const r = modal(c, 220, 360, L(['Language', 'Språk']), () => { G.modal = 'settings'; });
  const rowH = 27, off = scroll(c, 'lang', r.x, r.y + 2, r.w, r.h - 2, LANGS.length * rowH + 2);
  LANGS.forEach(([id, name], i) => {
    const y = r.y + 2 + i * rowH - off;
    button(c, r.x, y, r.w - 6, rowH - 3, name, async () => { await setLang(id); G.st8('sprak_' + id); G.tellServer?.(); }, { kind: id === LANG ? 'red' : 'cream', noDeco: true });
  });
  endScroll(c);
};

// ---------- guiden: pekar på de riktiga knapparna (visas efter kläckningen, öppnas igen från inställningarna) ----------
const GUIDE = [
  ['burk', ['Your Jarling', 'Din Jarling'], ['It sleeps, eats and grows in real time, and it can never die or run away. Tap the jar to say hi.', 'Den sover, äter och växer i riktig tid, och den kan aldrig dö eller rymma. Tryck på burken för att säga hej.']],
  ['mata', ['Feed', 'Mata'], ['Moss is free, four servings a day. Light-berries cost a little glimmer and make it extra happy.', 'Mossa är gratis, fyra portioner om dagen. Ljusbär kostar lite glimmer och gör den extra glad.']],
  ['leka', ['Play', 'Leka'], ['Catch fireflies together for 30 seconds. Every firefly gives glimmer.', 'Fånga eldflugor tillsammans i 30 sekunder. Varje eldfluga ger glimmer.']],
  ['vaxt', ['Grow', 'Växa'], ['Two kinds of care in a day make a care day. The bar shows how many days are left until it transforms.', 'Två sorters omsorg på en dag blir en omsorgsdag. Mätaren visar hur många dagar det är kvar till förvandlingen.']],
  ['formbok', ['24 forms', '24 former'], ['How you care for it decides what it becomes. The Form book has a clue for every form.', 'Hur du sköter den avgör vad den blir. Formboken har en ledtråd till varje form.']],
  ['sov', ['Good night', 'God natt'], ['Put it to bed in the evening. The jar darkens and glimmer gathers overnight.', 'Lägg den att sova på kvällen. Burken mörknar och glimmer samlas över natten.']],
];
M.guide = (c) => {
  const n = GUIDE.length, i = Math.max(0, Math.min(n - 1, G.guideStep | 0)), [target, t, body] = GUIDE[i];
  const done = () => { G.close(); G.st8('guide_klar'); };
  const R = G.screen === 'home' ? G.rects[target] : null;
  const next = () => { if (i < n - 1) G.guideStep = i + 1; else done(); };
  // grundregel 1c: allt utom den riktiga knappen tonas ned, och ett tryck på knappen tar nästa steg
  const veil = 'rgba(42,28,30,0.62)';
  if (R) {
    const x0 = R.x - 3, y0 = R.y - 3, x1 = R.x + R.w + 3, y1 = R.y + R.h + 3;
    rect(c, 0, 0, V.W, y0, veil); rect(c, 0, y1, V.W, V.H - y1, veil);
    rect(c, 0, y0, x0, y1 - y0, veil); rect(c, x1, y0, V.W - x1, y1 - y0, veil);
  } else rect(c, 0, 0, V.W, V.H, veil);
  hit(0, 0, V.W, V.H, null, { quiet: true });
  if (R) hit(R.x - 3, R.y - 3, R.w + 6, R.h + 6, next);
  if (R) {
    const p = Math.floor(G.t * 4) % 2;
    rect(c, R.x - 3 - p, R.y - 3 - p, R.w + 6 + p * 2, 2, '#fff0a0'); rect(c, R.x - 3 - p, R.y + R.h + 1 + p, R.w + 6 + p * 2, 2, '#fff0a0');
    rect(c, R.x - 3 - p, R.y - 3 - p, 2, R.h + 6 + p * 2, '#fff0a0'); rect(c, R.x + R.w + 1 + p, R.y - 3 - p, 2, R.h + 6 + p * 2, '#fff0a0');
  }
  const w = Math.min(V.cw - 16, 214), h = 118 + (R ? LINE + 2 : 0) + Math.max(0, wrap(L(body), w - 16).length - 3) * LINE;
  const below = R && R.y + R.h / 2 < V.H / 2;
  const x = Math.round(V.W / 2 - w / 2), y = R ? (below ? Math.min(V.H - V.bot - h - 6, R.y + R.h + 12) : Math.max(V.top + 4, R.y - h - 12)) : Math.round(V.H / 2 - h / 2);
  panel(c, x, y, w, h, 'cream');
  hit(x, y, w, h, null, { quiet: true });
  if (R) { const ax = Math.round(Math.max(x + 10, Math.min(x + w - 14, R.x + R.w / 2 - 3))), ay = below ? y - 5 : y + h; for (let k = 0; k < 5; k++) rect(c, ax + k - (below ? 0 : 0), below ? ay + 4 - k : ay + k, 7 - k * 2 > 0 ? 7 - k * 2 : 1, 1, PAL.tra4); }
  text(c, L(t), x + w / 2, y + 6, { align: 'c', color: PAL.red2 });
  para(c, L(body), x + 8, y + 20, w - 16, { color: PAL.ink1 });
  if (R) text(c, L(['Tap the glowing button', 'Tryck på den lysande knappen']), x + w / 2, y + h - 56, { align: 'c', color: PAL.red2 });
  for (let k = 0; k < n; k++) { const dx = Math.round(x + w / 2 - (n - 1) * 5 + k * 10 - 3); rect(c, dx, y + h - 42, 6, 6, PAL.ink0); rect(c, dx + 1, y + h - 41, 4, 4, k === i ? '#ff9ec4' : PAL.cream2); }
  const bw = (w - 20) / 2, by = y + h - 32;
  if (i > 0) button(c, x + 6, by, bw, 27, L(['Back', 'Tillbaka']), () => { G.guideStep = i - 1; }, { kind: 'cream', noDeco: true });
  else button(c, x + 6, by, bw, 27, L(['Skip', 'Hoppa över']), done, { kind: 'cream', noDeco: true });
  // «Nästa» bara på steg som enbart förklarar (ingen knapp att peka på), annars «Hoppa över»
  if (!R) button(c, x + w - bw - 6, by, bw, 27, i < n - 1 ? L(['Next', 'Nästa']) : L(['Done', 'Klar']), next, { kind: 'red', noDeco: true });
  else if (i > 0) button(c, x + w - bw - 6, by, bw, 27, L(['Skip', 'Hoppa över']), done, { kind: 'cream', noDeco: true });
};

// ---------- fler spel ----------
const moreIcons = {};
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
const reservMore = () => MORE.filter((g) => g.id !== APP_STORE_ID && (!g.bara || g.bara === LANG))
  .map((g) => ({ id: g.id, bundle: '', namn: g[LANG] || g.en || g.sv, ikon: '', url: `https://apps.apple.com/app/id${g.id}?pt=129555837&ct=jarling-flerspel&mt=8` }));
const fler = { list: null, lang: null, busy: false };
function flerLista() {
  if ((!fler.list || fler.lang !== LANG) && !fler.busy) {
    fler.busy = true; fler.lang = LANG;
    const reserv = reservMore();
    const p = window.flerspel8?.hamta ? window.flerspel8.hamta({ app: 'jarling', bundle: BUNDLE, reserv }) : Promise.resolve(reserv);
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
    if (im) { c.save(); c.imageSmoothingEnabled = true; c.drawImage(im, r.x + 4, yy + 3, 28, 28); c.restore(); } else icon(c, 'more', r.x + 10, yy + 9);
    para(c, g.namn, r.x + 38, yy + 6, r.w - 64, { color: PAL.ink1 });
    icon(c, 'play', r.x + r.w - 24, yy + 9);
    hit(r.x, yy, r.w - 4, rowH - 4, () => { try { window.stats8?.flerSpel(String(g.bundle || g.id || '').replace(/^io\.eightbitcat\./, '').slice(0, 30)); } catch { /* ok */ } openUrl(g.url || `https://apps.apple.com/app/id${g.id}`); });
  });
  endScroll(c);
};

// spelets egen ruta före Apples fråga om notiser (efter första matningen)
M.notis = (c) => {
  const J = jar(), r = modal(c, 220, 206, L(['Sleeps and wakes in real time', 'Sover och vaknar i riktig tid']), null);
  creature(c, J.form, r.x + 30, r.y + 56, { t: G.t, pose: 'glad' });
  para(c, L(['{0} wakes up every morning with a new wish, and friends can leave presents. Shall I tell you when?', '{0} vaknar varje morgon med ett nytt önskemål, och vänner kan lämna presenter. Ska jag säga till när?'], J.namn), r.x + 66, r.y + 2, r.w - 68, { color: PAL.ink1 });
  para(c, L(['At most two reminders a day. Turn them off in the settings.', 'Högst två påminnelser om dagen. Stäng av i inställningarna.']), r.x + 2, r.y + 88, r.w - 4, { color: PAL.ink3, align: 'c' });
  button(c, r.x, r.y + r.h - 60, r.w, 27, L(['Yes, remind me', 'Ja, påminn mig']), () => { G.close(); askOnce(); }, { kind: 'red', icon: 'bell' });
  button(c, r.x + 30, r.y + r.h - 29, r.w - 60, 27, L(['Not now', 'Inte nu']), () => { declineAsk(); G.close(); }, { kind: 'cream' });
};
export { dot };
