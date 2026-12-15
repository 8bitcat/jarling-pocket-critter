// Notiserna (grundreglerna: lokala påminnelser + push från vår egen server kitebell.8bitcat.io).
// - Lokalt, schemalagt när appen går i bakgrunden: dagens torn nästa dag vid den tid man brukar spela (texterna
//   roterar), en räddning för sviten på kvällen, och en sista efter 3 och 7 dagar. Högst 2 per dag,
//   aldrig 21–08, och ingenting efter 14 dagar utan appen.
// - Frågan ställs efter första ringda klockan: först spelets egen ruta (screens.js «notis»), sedan Apples.
// - Pushkoden går till servern via vanner.reg({ token }) – servern skickar «din kompis klättrade 1 450 m i dagens torn».
import { L, LANG } from './i18n.js';
import { S, streakNow, today, nick, floorsWoken } from './state.js';
import { vanner } from './vanner.js';
import { worldOf } from './data.js';

const KEY = 'kitebell.notis';
const plugins = () => { try { return window.Capacitor?.isNativePlatform?.() ? window.Capacitor.Plugins || {} : {}; } catch { return {}; } };
const TESTN = (() => { try { return new URLSearchParams(location.search).has('testnotis'); } catch { return false; } })();
const LN = () => plugins().LocalNotifications || (TESTN ? { checkPermissions: async () => ({ display: 'prompt' }), requestPermissions: async () => ({ display: 'granted' }) } : null);
const PN = () => plugins().PushNotifications || null;
const DAY = 864e5;
const IDS = { knock: 501, streak: 502, back3: 503, back7: 504 };
const st8 = (h) => { try { window.stats8?.h(h); } catch { /* ingen statistik */ } };
function read() { try { return { asked: false, token: '', hour: 18, ...JSON.parse(localStorage.getItem(KEY) || '{}') }; } catch { return { asked: false, token: '', hour: 18 }; } }
const N = read();
const persistN = () => { try { localStorage.setItem(KEY, JSON.stringify(N)); } catch { /* ok */ } };

export const KNOCKS = [
  ["The wind has turned! Today's tower has a new course.", 'Vinden har vänt! Dagens torn har en ny bana.'],
  ['A sleepy bell is waiting on the next floor. One ring wakes it up.', 'En sömnig klocka väntar på nästa våning. En ringning väcker den.'],
  ['Pim the bell mouse polished your kite. Ready to climb?', 'Klockmusen Pim har putsat din drake. Redo att klättra?'],
  ['Warm updrafts in the tower today. Perfect gliding weather.', 'Varma uppvindar i tornet i dag. Perfekt glidväder.'],
  ['The crows are napping. Sneak up a floor or two?', 'Kråkorna tar en tupplur. Smyg upp en våning eller två?'],
  ['New little tasks from the tower folk are waiting.', 'Nya små uppdrag från tornets invånare väntar.'],
  ['Feathers drifted in through the windows overnight.', 'Fjädrar har blåst in genom fönstren i natt.'],
  ['The tower hums when the wind is up. Today it is humming.', 'Tornet nynnar när det blåser. I dag nynnar det.'],
];
function allowed(ms) { const d = new Date(ms); if (d.getHours() >= 21) { d.setDate(d.getDate() + 1); d.setHours(9, 0, 0, 0); } else if (d.getHours() < 8) d.setHours(9, 0, 0, 0); return d.getTime(); }
const at = (daysAhead, h, m = 0) => { const d = new Date(); d.setDate(d.getDate() + daysAhead); d.setHours(h, m, 0, 0); return d.getTime(); };

// alla notiser som borde ligga i kö just nu: [{ id, prio, t, body }]
export function plan(now = Date.now()) {
  const out = [], done = S.streak.last === today(), sn = streakNow(), h = Math.min(20, Math.max(9, N.hour | 0));
  const dayNo = Math.floor(now / DAY);
  if (sn >= 2) out.push({ id: IDS.streak, prio: 0, t: at(done ? 1 : 0, 19, 30), body: L(['Your streak of {0} days has 2 hours left. One bell is enough to keep it.', 'Din streak på {0} dagar räcker 2 timmar till. En klocka räcker för att hålla den.'], sn) });
  out.push({ id: IDS.knock, prio: 1, t: at(1, h, 5), body: L(KNOCKS[(dayNo + 1) % KNOCKS.length]) });
  const w = worldOf(floorsWoken() + 1);
  out.push({ id: IDS.back3, prio: 2, t: at(3, h, 5), body: L(['The bells in {0} are still asleep. Wren\'s kite is ready.', 'Klockorna i {0} sover fortfarande. Wrens drake är redo.'], L(w.name)) });
  // 1.1: den som inte nått Lyktloftet får veta att en ny värld är öppen (E6)
  out.push({ id: IDS.back7, prio: 2, t: at(7, h, 5), body: S.rung < 39 ? L(['A new world is open! The Lantern Loft glows at the top of the tower, with ten lanterns to find.', 'En ny värld är öppen! Lyktloftet lyser högst upp i tornet, med tio lyktor att hitta.']) : L(['The wind has been waiting for you all week. The tower is quiet without its bell ringer.', 'Vinden har väntat på dig hela veckan. Tornet är tyst utan sin klockringare.']) });
  for (const n of out) { n.t = allowed(n.t); n.title = 'Kitebell Tower'; }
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
    if (list.length) await ln.schedule({ notifications: list.map((n) => ({ id: n.id, title: n.title, body: n.body, extra: { djup: n.id === IDS.knock ? 'dagens' : 'klattra' }, schedule: { at: new Date(n.t), allowWhileIdle: true } })) });
  } catch (e) { console.warn('notiser:', e?.message || e); }
}
// servern får veta att vi finns (och pushkoden om lov getts); anropas vid start och när appen kommer fram
export function tellServer() {
  try { vanner.reg({ namn: nick(), sprak: LANG, rang: floorsWoken(), streak: streakNow(), ...(N.token ? { token: N.on === false ? null : N.token } : {}) }); } catch { /* inget nät */ }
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
  if (ln?.addListener) ln.addListener('localNotificationActionPerformed', (a) => { st8('notis_oppnad'); onOpen?.(a?.notification?.extra?.djup || 'klattra'); });
  if (pn?.addListener) {
    pn.addListener('registration', (tok) => { if (tok?.value) { N.token = tok.value; persistN(); tellServer(); } });
    pn.addListener('pushNotificationActionPerformed', (a) => { st8('notis_oppnad'); onOpen?.(a?.notification?.data?.djup || 'dagens'); });
    if (N.asked && N.on !== false) registerPush();
  }
  document.addEventListener('visibilitychange', () => { if (document.hidden) schedule(); else { clearLocal(); tellServer(); } });
  clearLocal(); tellServer();
}
export const _notis = { N, plan };
