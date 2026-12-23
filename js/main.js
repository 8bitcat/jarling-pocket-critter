// Jarling: Pocket Critter – start och huvudloop. Krokarna (matad, lekt, förvandlad) delar ut belöningar,
// erbjudanden, notisfrågan och betygsfrågan i tur och ordning.
import { cv, ctx, V, resize } from './gfx.js';
import { initInput, begin, end } from './ui.js';
import { G, drawToast, say1 } from './app.js';
import { L, Lp } from './i18n.js';
import { S, isNew, persist, markDay, owns, jar, dayCount, isNight, today, spola, dateStr, stundPlus } from './state.js';
import { PRESENTS } from './data.js';
import { tick, played, isEgg } from './jarling.js';
import { drawHome, drawModal, goHome, productName, after, startLeft } from './screens.js';
import { initLekInput, updateLek, drawLek } from './lek.js';
import { unlock, music, ambience, play } from './sound.js';
import { startShop } from './shop.js';
import { startNotify, canAsk, tellServer } from './notify.js';
import { happyMoment } from './rate.js';
import { startaAppuppdatering, appinfo, vidAppinfo } from './appupdate.js';
import { shareInvite } from './share.js';
import { vanner } from './vanner.js';
import { VERSION, STATS_APP } from './config.js';

S.sessions = (S.sessions | 0) + 1; persist();
// p7: provkörningar (?prov) räknas som kanal dev; TestFlight och App Review (sandlådekvitto) märks av native-delen (Stats8Brygga, 1.2)
const PROV = (() => { try { return /[?&]prov\b/.test(location.search); } catch { return false; } })();
try { window.stats8?.start(STATS_APP, { version: VERSION, befintlig: false, forsta: dateStr(new Date(S.t0 || Date.now())), kanal: PROV ? 'dev' : undefined }); } catch { /* ingen statistik */ }
startaAppuppdatering();
const visaInfo = () => appinfo().then((i) => { G.appinfo = [i.app && `app ${i.app}`, i.vantar && `→ ${i.vantar}`].filter(Boolean).join(' '); }).catch(() => {});
visaInfo(); vidAppinfo(visaInfo);

G.tellServer = tellServer;
G.invite = () => { const k = vanner.kod(); if (!k) { say1(L(['No connection to the server right now.', 'Ingen kontakt med servern just nu.']), 'bad'); return; } shareInvite(k); G.st8('bjud_in'); };

// presenter från vänner: läggs i förrådet och visas i en ruta
G.hamtaPresenter = async () => {
  const list = await vanner.presenter();
  if (!list.length) return;
  for (const p of list) { if (p.sak === 'bar') S.berries++; else S.glimmer += PRESENTS[p.sak]?.ger || 10; }
  const J = jar(); J.cnt.gavor = (J.cnt.gavor | 0) + list.length;   // presenter från vänner lockar Lyktjarlingen
  persist(); play('present');
  G.show('presenter', { list });
  G.st8('present_fick');
};

// Startburken erbjuds en gång, tidigast session 3 och efter den första förvandlingen (aldrig första sessionen)
function offerStart() {
  if (owns('startpaket') || S.seen.startOffer || S.sessions < 3 || S.tot.forv < 1) return;
  S.seen.startOffer = Date.now(); persist();
  G.show('shop', { mark: 'startpaket', pitch: L(['A welcome gift for {0}: the Starter Jar, for a little while only.', 'En välkomstgåva till {0}: Startburken, bara en kort tid.'], jar().namn) });
  G.st8('erbjudande_visat_startpaket');
}
// förvandlingen (efter rutan): betygsfrågan i ett glatt ögonblick, och Startburken
G.onForv = (f) => {
  if (f.first) { happyMoment('form', dayCount()); window.balans8?.niva(Object.keys(S.forms).length); }
  setTimeout(offerStart, 600);
};
// efter första matningen: spelets egen ruta om påminnelser (sedan Apples)
G.onFed = () => { if (canAsk() && !S.seen.notisFragad) { S.seen.notisFragad = 1; persist(); G.show('notis'); } };
// leken är slut (eldflugorna, bubblorna eller paren)
G.onLekOver = (o) => {
  goHome();
  // m5: en hel runda ger alltid minst 2 glimmer, och 0 fångster får tröst och en Spela igen-knapp
  if (!o.avbruten && o.glimmer < 2) o.glimmer = 2;
  S.glimmer += o.glimmer; persist();
  const lek = o.par ? 'par' : o.bubbel ? 'bubbel' : 'flugor', mal = stundPlus(lek, o.caught);   // det lilla målet för leken
  if (mal) G.st8('litet_mal_' + lek);
  G.st8((o.par ? 'par_' : o.bubbel ? 'bubbel_' : 'lek_') + (o.avbruten ? 'avbruten' : 'klar'));
  if (o.caught > 0 || !o.avbruten) {
    const r = played(o.bubbel || o.par ? 0 : o.caught, jar(), o.snow || 0);
    if (o.caught === 0) {
      G.show('reward', { form: jar().form, title: L(['None this time. Try again!', 'Inga den här gången. Försök igen!']), body: L(['+{0} glimmer for trying. {1} still had fun.', '+{0} glimmer för försöket. {1} tyckte ändå att det var roligt.'], o.glimmer, jar().namn), again: o.bubbel ? 'bubbel' : 'flugor' });
      after(r);
      return;
    }
    const title = o.par ? Lp(o.caught, ['{0} pair!', '{0} par!'], ['{0} pairs!', '{0} par!'], o.caught) : o.bubbel ? Lp(o.caught, ['{0} bubble!', '{0} bubbla!'], ['{0} bubbles!', '{0} bubblor!'], o.caught) : Lp(o.caught, ['{0} firefly!', '{0} eldfluga!'], ['{0} fireflies!', '{0} eldflugor!'], o.caught);
    G.show('reward', { form: jar().form, title, body: L(['+{0} glimmer. {1} had so much fun.', '+{0} glimmer. {1} hade så roligt.'], o.glimmer, jar().namn) + (o.gold ? ' ' + L(['Golden fireflies: {0}', 'Guldflugor: {0}'], o.gold) : '') + (o.snow ? ' ' + L(['Snowflakes: {0}', 'Snöflingor: {0}'], o.snow) : '') + (mal ? ' ' + L(['Little goal reached: +{0} glimmer!', 'Litet mål klart: +{0} glimmer!'], mal) : ''), again: S.tot.lek >= 1 ? 'val' : null });
    after(r);
  }
};
G.onScreen = () => {};

// ---------- start ----------
let ready = false;
resize(); initInput(cv); initLekInput(cv);
window.addEventListener('resize', resize); window.addEventListener('orientationchange', () => setTimeout(resize, 200));
const firstTouch = () => { unlock(); if (ready) music(G.screen === 'lek' ? 'lek' : jar().sleep || isNight() ? 'natt' : 'meny'); window.removeEventListener('pointerdown', firstTouch); };
window.addEventListener('pointerdown', firstTouch);

function boot() {
  ready = true;
  markDay();
  for (const J of S.jars) tick(J);
  startShop((k) => { if (k) G.show('reward', { icon: 'check', title: productName(k), body: L(['Thank you! Your purchase is ready.', 'Tack! Ditt köp är klart.']) }); });
  startNotify((djup) => { if (G.screen === 'lek') return; if (djup === 'presenter') G.hamtaPresenter(); });
  goHome();
  if (isNew && !S.seen.first) { S.seen.first = 1; persist(); G.st8('intro_start'); }
  // vid start: presenter från vänner, sedan (en gång) Startburken
  setTimeout(() => { G.hamtaPresenter().catch(() => {}); }, 1200);
  if (!isEgg(jar())) setTimeout(offerStart, 2500);
  // djuplänk jarling://v/<kod> lägger till en vän
  try {
    const App = window.Capacitor?.Plugins?.App;
    App?.addListener?.('appUrlOpen', async (e) => { const k = vanner.kodUrLank?.(e?.url || ''); if (!k) return; const res = await vanner.laggTill(k); if (res?.ok) { say1(L(['Friend added!', 'Vän tillagd!'])); G.show('friends'); } });
    App?.addListener?.('appStateChange', (s) => { if (s?.isActive) { markDay(); for (const J of S.jars) tick(J); persist(); G.hamtaPresenter().catch(() => {}); } });
  } catch { /* ok */ }
}
boot();

let last = performance.now(), saveT = 0, lastModal = null, modalT0 = 0;
// p7: rutor som öppnas räknas här, en gång per öppning (butiken med platsen den öppnades från)
function modalOppnad(m, fran) {
  try {
    if (m === 'shop') window.stats8?.butik(G.mdata?.mark ? 'erbjudande_' + G.mdata.mark : fran || (G.screen === 'lek' ? 'lek' : 'hem'));
    else if (m === 'formbok') G.st8('formbok_oppnad');
    else if (m === 'streak') G.st8('sviten');
  } catch { /* ingen statistik */ }
}
// ?fart=4 snabbar upp tiden (bara för proven)
const FART = (() => { try { const f = Number(new URLSearchParams(location.search).get('fart')); return f > 0 && f <= 10 ? f : 1; } catch { return 1; } })();
function frame(now) {
  const dt = Math.min(0.05, (now - last) / 1000) * FART; last = now; G.t += dt;
  ctx.imageSmoothingEnabled = false;
  begin();
  if (G.screen === 'lek') { updateLek(dt); drawLek(ctx); } else drawHome(ctx);
  // rutorna poppar upp: 85 % → 100 % på 0,15 s (guiden ritas direkt, den pekar på riktiga knappar)
  if (G.modal !== lastModal) { modalOppnad(G.modal, lastModal); lastModal = G.modal; modalT0 = G.t; }
  if (G.modal) {
    const a = (G.t - modalT0) / 0.15;
    if (a < 1 && G.modal !== 'guide') { const k = 0.85 + 0.15 * (1 - (1 - a) * (1 - a)); ctx.save(); ctx.translate(V.W / 2, V.H / 2); ctx.scale(k, k); ctx.translate(-V.W / 2, -V.H / 2); drawModal(ctx); ctx.restore(); }
    else drawModal(ctx);
  }
  drawToast(ctx);
  window.balans8?.tick(dt);
  end();
  if ((saveT += dt) > 20) { saveT = 0; persist(); }
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
// för proven (tools/*.mjs)
window.__jl = { G, S, V, jar, goHome, persist, today, spola, get ready() { return ready; } };
window.__kb = window.__jl;
