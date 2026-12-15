// Kitebell Tower – start och huvudloop. Krokarna från klättringen (klocka, fall, dagens torn slut) delar ut
// belöningar, erbjudanden, notisfrågan och betygsfrågan i tur och ordning.
import { cv, ctx, V, resize } from './gfx.js';
import { initInput, begin, end } from './ui.js';
import { G, drawToast, say1 } from './app.js';
import { L } from './i18n.js';
import { S, isNew, persist, markDay, bumpStreak, owns, today, streakNow, questAdd, floorsWoken, newAchievements, givePet } from './state.js';
import { WORLDS, worldIdx, PETS } from './data.js';
import { gcStart, gcPoang, gcPrestation } from './gamecenter.js';
import { drawHome, drawModal, goHome, productName } from './screens.js';
import { startClimb, startDaily, initClimbInput, updateClimb, drawClimb, current, MAIN } from './climb.js';
import { starsFor, dailyTower } from './daily.js';
import { unlock, music, ambience, play } from './sound.js';
import { startShop } from './shop.js';
import { startNotify, canAsk } from './notify.js';
import { happyMoment } from './rate.js';
import { startaAppuppdatering, appinfo, vidAppinfo } from './appupdate.js';
import { shareInvite } from './share.js';
import { vanner } from './vanner.js';
import { VERSION, STATS_APP } from './config.js';

S.sessions = (S.sessions | 0) + 1; persist();
try { window.stats8?.start(STATS_APP, { version: VERSION, befintlig: false }); } catch { /* ingen statistik */ }
startaAppuppdatering();
const visaInfo = () => appinfo().then((i) => { G.appinfo = [i.app && `app ${i.app}`, i.vantar && `→ ${i.vantar}`].filter(Boolean).join(' '); }).catch(() => {});
visaInfo(); vidAppinfo(visaInfo);

G.invite = () => { const k = vanner.kod(); if (!k) { say1(L(['No connection to the server right now.', 'Ingen kontakt med servern just nu.']), 'bad'); return; } shareInvite(k); G.st8('bjud_in'); };
const MILES = new Set([1, 2, 3, 5, 10, 15, 20, 30, 40, 50, 75, 100]);
// prestationer (1.1): nya visas som en kort rad och skickas till Game Center
const ach = () => { for (const a of newAchievements()) { gcPrestation(a.id); play('del_ny', 0.7); say1(L(['Achievement: {0}', 'Prestation: {0}'], L(a.name))); G.st8('prest_' + a.id); } };
const questDone = (Q) => { if (Q) { play('del_ny', 0.6); say1(L(['Task done! Collect it in Daily.', 'Uppdrag klart! Hämta det under Dagens.'])); } };

// en klocka ringde i huvudtornet (k = våningsindex; våning k+1 är nu väckt)
G.onBell = (k) => {
  markDay();
  const st = bumpStreak(), fl = k + 1;
  questDone(questAdd('klockor', 1));
  if (MILES.has(fl)) G.st8('vaning_' + fl);
  if (S.tot.bells === 1) { G.st8('forsta_vinst'); if (canAsk()) G.show('notis'); }
  // ny värld var tionde våning
  if (fl % 10 === 0) {
    const wi = worldIdx(fl + 1), w = WORLDS[wi];
    play('varld');
    G.show('reward', { world: wi, title: L(w.name), body: L(w.about) });
    G.st8('varld_' + fl);
    happyMoment('varld', S.days.length);
  }
  // Klockringarens nyckel erbjuds när Urverket nås (våning 20)
  if (fl === 20 && !owns('nyckel') && !S.seen.offerNyckel) { S.seen.offerNyckel = 1; persist(); G.show('shop', { mark: 'nyckel', pitch: L(['The Clockwork! With the key you can start from any woken bell, and every feather counts double.', 'Urverket! Med nyckeln kan du börja från vilken väckt klocka som helst, och varje fjäder räknas dubbelt.']) }); G.st8('erbj_nyckel'); }
  if (st.milestone) { play('streak'); G.show('reward', { icon: 'streak', title: L(['{0} days in a row!', '{0} dagar i rad!'], st.milestone), body: L(['The bells ring for you. Keep the streak going!', 'Klockorna ringer för dig. Håll sviten vid liv!']) }); }
  // 1.1: Lyktloftet ger sparven, och Norrskenspaketet erbjuds en gång lite längre upp
  if (fl === 40 && givePet('sparv')) { G.show('reward', { pet: 'sparv', title: L(PETS.sparv.name), body: L(['A new companion flies with you! Change it under Looks in the Workshop.', 'En ny följeslagare flyger med dig! Byt under Utseende i Ateljén.']) }); G.st8('pet_sparv'); }
  if (fl === 43 && !owns('norrsken') && !S.seen.offerNorrsken) { S.seen.offerNorrsken = 1; persist(); G.show('shop', { mark: 'norrsken', pitch: L(['The night sky is yours: the Aurora kite and the Owlet companion.', 'Natthimlen är din: Norrskensdraken och följeslagaren Ugglungen.']) }); G.st8('erbj_norrsken'); }
  gcPoang('vaningar', fl);
  ach();
};
// en lykta i Lyktloftet (1.1); alla tio = lyktdraken, lilla malen och 300 fjädrar
G.onLantern = (alla) => {
  G.st8('lykta');
  if (!alla) return;
  S.looks.lykta = 1; givePet('mal'); S.feathers += 300; persist();
  play('samling');
  G.show('reward', { pet: 'mal', title: L(['All ten lanterns!', 'Alla tio lyktor!']), body: L(['The Lantern kite, the Little moth and 300 feathers are yours.', 'Lyktdraken, Lilla malen och 300 fjädrar är dina.']) });
  G.st8('lyktor_alla'); happyMoment('lyktor', S.days.length); ach();
};
// Wren föll (f = våningsindex, n = antal fall där). Silkesdraken erbjuds efter tre fall på samma våning, tidigast session 3
G.onFall = (f, n) => {
  if (n >= 3 && S.sessions >= 3 && !owns('silke') && !S.seen.offerSilke) {
    S.seen.offerSilke = 1; persist();
    G.show('shop', { mark: 'silke', pitch: L(['A tricky floor! The Silk Kite glides 30 % longer.', 'En klurig våning! Silkesdraken glider 30 % längre.']) });
    G.st8('erbj_silke');
  }
};
G.onPartFull = () => { happyMoment('del', S.days.length); ach(); };
// dagens torn slut: spara bästa höjden, rapportera till kompisarna, uppdrag, svit och resultatrutan
G.onDailyOver = (o) => {
  markDay();
  const st = bumpStreak(), t = today(), prev = S.daily[t];
  const best = Math.max(prev?.best | 0, o.m), record = !prev?.done || o.m > (prev.best | 0);
  S.daily[t] = { done: true, best, stars: starsFor(best), tries: (prev?.tries || 0) + 1 };
  persist();
  questDone(questAdd('dagens', 1)); questDone(questAdd('hojd', best));
  G.st8(prev?.done ? 'dagens_igen' : 'dagens_klar');
  if (record) vanner.rapportera({ dag: t, stjarnor: S.daily[t].stars, tips: best, ledtradar: S.daily[t].tries, streak: streakNow(), rang: floorsWoken() });
  goHome();
  G.show('dresult', { ...o, best, record: record && !!prev?.done, bestStars: S.daily[t].stars });
  if (st.milestone) { play('streak'); G.show('reward', { icon: 'streak', title: L(['{0} days in a row!', '{0} dagar i rad!'], st.milestone), body: L(['The bells ring for you. Keep the streak going!', 'Klockorna ringer för dig. Håll sviten vid liv!']) }); }
  if (record && prev?.done) { play('rekord'); happyMoment('rekord', S.days.length); }
  if (o.stars === 3) G.st8('dagens_3');
  gcPoang('dagens', best);
  ach();
};
G.onScreen = () => {};

// ---------- start ----------
let ready = false;
resize(); initInput(cv); initClimbInput(cv);
window.addEventListener('resize', resize); window.addEventListener('orientationchange', () => setTimeout(resize, 200));
const firstTouch = () => { unlock(); if (ready) music(G.screen === 'climb' ? 'klattra' : 'meny'); window.removeEventListener('pointerdown', firstTouch); };
window.addEventListener('pointerdown', firstTouch);

function boot() {
  ready = true;
  markDay();
  startShop((k) => { if (k) G.show('reward', { icon: 'check', title: productName(k), body: L(['Thank you! Your purchase is ready.', 'Tack! Ditt köp är klart.']) }); });
  startNotify((djup) => { if (G.screen !== 'climb') { if (djup === 'dagens') G.show('dagens'); } });
  ambience('amb_torn'); music('meny');
  gcStart().then(ach).catch(() => {});
  // 1.1: berätta om det nya för den som spelat förut (en gång). Nya spelare hittar det själva
  if (!S.seen.ny11) { S.seen.ny11 = 1; persist(); if (!isNew && S.sessions > 1) { G.show('reward', { icon: 'lantern', title: L(['New: the Lantern Loft', 'Nytt: Lyktloftet']), body: L(['A fifth world at the top of the tower, ten lanterns to find, companions, new kites and achievements.', 'En femte värld högst upp i tornet, tio lyktor att hitta, följeslagare, nya drakar och prestationer.']) }); G.st8('nytt_11'); } }
  // första starten går rakt in på våning 1 med guiden (ingen inloggning, inga frågor)
  if (isNew && !S.seen.first) { S.seen.first = 1; persist(); G.st8('intro_start'); startClimb(0); }
  // djuplänk kitebell://v/<kod> lägger till en kompis
  try {
    const App = window.Capacitor?.Plugins?.App;
    App?.addListener?.('appUrlOpen', async (e) => { const k = vanner.kodUrLank?.(e?.url || ''); if (!k) return; const res = await vanner.laggTill(k); if (res?.ok) { say1(L(['Friend added!', 'Kompis tillagd!'])); G.show('friends'); } });
  } catch { /* ok */ }
}
boot();

let last = performance.now();
// ?fart=4 snabbar upp tiden (bara för proven)
const FART = (() => { try { const f = Number(new URLSearchParams(location.search).get('fart')); return f > 0 && f <= 10 ? f : 1; } catch { return 1; } })();
function frame(now) {
  const dt = Math.min(0.05, (now - last) / 1000) * FART; last = now; G.t += dt;
  ctx.imageSmoothingEnabled = false;
  begin();
  if (G.screen === 'climb') { updateClimb(dt); drawClimb(ctx); } else drawHome(ctx);
  if (G.modal) drawModal(ctx);
  drawToast(ctx);
  end();
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
// för proven (tools/*.mjs)
window.__kb = { G, S, V, current, startClimb, startDaily, goHome, persist, MAIN, dailyTower, today, get ready() { return ready; } };
