// Notiserna (grundreglerna: lokala påminnelser + push från vår egen server jarling.8bitcat.io).
// - Lokalt, schemalagt när appen går i bakgrunden: Jarlingen vaknar nästa morgon vid den tid man brukar komma
//   (texten följer dagens önskemål), «förvandlingen är nära» när en omsorgsdag är kvar, en räddning för sviten på
//   kvällen och en sista efter 3 och 7 dagar. Högst 2 per dag, aldrig 21–08, ingenting efter 14 dagar utan appen.
// - Frågan ställs efter att ägget kläckts och Jarlingen fått mat: först spelets egen ruta (screens.js «notis»), sedan Apples.
// - Pushkoden går till servern via vanner.reg({ token }) – servern skickar «Sara hälsade på din Jarling och lämnade en eldfluga».
import { L, Lp, LANG } from './i18n.js';
import { S, streakNow, today, nick, jar, addDays } from './state.js';
import { vanner } from './vanner.js';
import { growLeft, isEgg, isAdult } from './jarling.js';
import { formOf } from './data.js';

const KEY = 'jarling.notis';
const plugins = () => { try { return window.Capacitor?.isNativePlatform?.() ? window.Capacitor.Plugins || {} : {}; } catch { return {}; } };
const TESTN = (() => { try { return new URLSearchParams(location.search).has('testnotis'); } catch { return false; } })();
const LN = () => plugins().LocalNotifications || (TESTN ? { checkPermissions: async () => ({ display: 'prompt' }), requestPermissions: async () => ({ display: 'granted' }) } : null);
const PN = () => plugins().PushNotifications || null;
const DAY = 864e5;
const IDS = { knock: 501, streak: 502, back3: 503, back7: 504, forv: 505 };
const st8 = (h) => { try { window.stats8?.h(h); } catch { /* ingen statistik */ } };
function read() { try { return { asked: false, token: '', hour: 18, ...JSON.parse(localStorage.getItem(KEY) || '{}') }; } catch { return { asked: false, token: '', hour: 18 }; } }
const N = read();
const persistN = () => { try { localStorage.setItem(KEY, JSON.stringify(N)); } catch { /* ok */ } };

export const KNOCKS = [
  ['{0} has woken up and is craving a light-berry.', '{0} har vaknat och är sugen på ljusbär.'],
  ['{0} is waving at you from the jar. Time to play?', '{0} vinkar till dig från burken. Dags att leka?'],
  ['The fireflies are out in the jar. {0} wants to catch some with you.', 'Eldflugorna har kommit ut i burken. {0} vill fånga några med dig.'],
  ['{0} slept well and has a new wish today.', '{0} har sovit gott och har ett nytt önskemål i dag.'],
  ['A leaf fell into the jar overnight. {0} would love a clean home.', 'Ett löv föll ner i burken i natt. {0} vill gärna ha det rent.'],
  ['{0} is humming a little tune. Say good morning?', '{0} nynnar på en liten visa. Säg god morgon?'],
];
function allowed(ms) { const d = new Date(ms); if (d.getHours() >= 21) { d.setDate(d.getDate() + 1); d.setHours(9, 0, 0, 0); } else if (d.getHours() < 8) d.setHours(9, 0, 0, 0); return d.getTime(); }
const at = (daysAhead, h, m = 0) => { const d = new Date(); d.setDate(d.getDate() + daysAhead); d.setHours(h, m, 0, 0); return d.getTime(); };

// alla notiser som borde ligga i kö just nu: [{ id, prio, t, body }]
export function plan(now = Date.now()) {
  const out = [], J = jar(), done = S.streak.last === today(), sn = streakNow(), h = Math.min(20, Math.max(9, N.hour | 0));
  if (isEgg(J)) return [];
  const namn = J.namn || 'Jarling', dayNo = Math.floor(now / DAY);
  if (sn >= 2) out.push({ id: IDS.streak, prio: 0, t: at(done ? 1 : 0, 19, 30), body: Lp(sn, ['Your streak of {0} days has a few hours left. Feeding and playing with {1} keeps it.', 'Din svit på {0} dagar har några timmar kvar. Mata och lek med {1}, så håller den.'], ['Your streak of {0} days has a few hours left. Feeding and playing with {1} keeps it.', 'Din svit på {0} dagar har några timmar kvar. Mata och lek med {1}, så håller den.'], sn, namn) });
  if (!isAdult(J) && growLeft(J) <= 1) out.push({ id: IDS.forv, prio: 0, t: at(1, h, 0), body: L(['Something is happening in the jar… {0} is about to transform!', 'Något händer i burken… {0} är nära att förvandlas!'], namn) });
  out.push({ id: IDS.knock, prio: 1, t: at(1, h, 5), body: L(KNOCKS[(dayNo + 1) % KNOCKS.length], namn) });
  out.push({ id: IDS.back3, prio: 2, t: at(3, h, 5), body: L(['{0} misses you. The jar is quiet without you.', '{0} saknar dig. Det är tyst i burken utan dig.'], namn) });
  out.push({ id: IDS.back7, prio: 2, t: at(7, h, 5), body: L(['{0} is safe and sound, and has saved up a whole week of wishes for you.', '{0} mår bra och har sparat en hel veckas önskemål till dig.'], namn) });
  for (const n of out) { n.t = allowed(n.t); n.title = 'Jarling'; }
  const perDay = new Map(), keep = [];
  for (const n of out.sort((a, b) => a.prio - b.prio)) { const d = new Date(n.t).toDateString(), k = perDay.get(d) || 0; if (k < 2) { perDay.set(d, k + 1); keep.push(n); } }
  return keep.filter((n) => n.t > now && n.t < now + 14 * DAY).sort((a, b) => a.t - b.t);
}
async function granted() { const ln = LN(); if (!ln) return false; try { return (await ln.checkPermissions())?.display === 'granted'; } catch { return false; } }
async function clearLocal() { const ln = LN(); if (!ln?.cancel) return; try { await ln.cancel({ notifications: Object.values(IDS).map((id) => ({ id })) }); } catch { /* ok */ } }
async function schedule() {
  const ln = LN(); if (!ln?.schedule || N.on === false || !(await granted())) return;
  try {
    await clearLocal();
    const list = plan();
    if (list.length) await ln.schedule({ notifications: list.map((n) => ({ id: n.id, title: n.title, body: n.body, extra: { djup: 'burk' }, schedule: { at: new Date(n.t), allowWhileIdle: true } })) });
  } catch (e) { console.warn('notiser:', e?.message || e); }
}
// en bild av burken till vännernas besök (form, tema, möbler, namn, ålder, humör)
export function burkSnap() {
  const J = S.jars[0];
  const hatt = J.hatt && S.hattar?.[J.hatt] ? ['hatt_' + J.hatt] : [];   // hatten åker med som ett möbel-id
  return { form: J.form || 'agg', tema: J.tema || 'glas', mobler: [...Object.values(J.place || {}).slice(0, 11), ...hatt], namn: J.namn || '', dag: Math.max(0, Math.floor((Date.now() - (J.born || Date.now())) / DAY)), humor: Math.round((J.mat + J.lek + J.ren) / 60) };
}
// servern får veta att vi finns (och pushkoden om lov getts); anropas vid start och när appen kommer fram
export function tellServer() {
  try { vanner.reg({ namn: nick(), sprak: LANG, rang: Object.keys(S.forms).length, streak: streakNow(), burk: burkSnap(), ...(N.token ? { token: N.on === false ? null : N.token } : {}) }); } catch { /* inget nät */ }
}
async function registerPush() {
  const pn = PN(); if (!pn) return;
  try { const p = await pn.checkPermissions(); if (p?.receive === 'prompt') await pn.requestPermissions(); if ((await pn.checkPermissions())?.receive === 'granted') await pn.register(); } catch { /* ok */ }
}
// Apples ruta, en gång (efter spelets egen ruta)
export async function askOnce() {
  const ln = LN(); if (N.asked) return;
  N.asked = true; persistN();
  if (!ln) return;
  try { if ((await ln.checkPermissions())?.display === 'prompt') { const r = await ln.requestPermissions(); st8(r?.display === 'granted' ? 'notis_ja' : 'notis_nej'); } } catch { /* ok */ }
  registerPush();
}
export const canAsk = () => !N.asked && !!LN();
export function declineAsk() { N.asked = true; N.on = false; persistN(); st8('notis_nej'); }
export const notisOn = () => N.asked && N.on !== false;
export function setNotis(on) {
  N.on = !!on; persistN();
  if (on && !N.asked) askOnce(); else if (on) registerPush();
  if (!on) clearLocal();
  tellServer();
}
export function startNotify(onOpen) {
  const ln = LN(), pn = PN();
  N.hour = new Date().getHours(); persistN();
  if (ln?.addListener) ln.addListener('localNotificationActionPerformed', (a) => { st8('notis_oppnad'); onOpen?.(a?.notification?.extra?.djup || 'burk'); });
  if (pn?.addListener) {
    pn.addListener('registration', (tok) => { if (tok?.value) { N.token = tok.value; persistN(); tellServer(); } });
    pn.addListener('pushNotificationActionPerformed', (a) => { st8('notis_oppnad'); onOpen?.(a?.notification?.data?.djup || 'presenter'); });
    if (N.asked && N.on !== false) registerPush();
  }
  document.addEventListener('visibilitychange', () => { if (document.hidden) schedule(); else { clearLocal(); tellServer(); } });
  clearLocal(); tellServer();
}
export const _notis = { N, plan };
