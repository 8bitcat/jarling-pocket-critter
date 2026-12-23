// Sparläget (jarling.save) och köpen (jarling.kop, för sig så att inget i spelet kan ta bort ett köp).
// Tiden: allt räknas i riktig tid (Date.now). Proven kan spola fram tiden med __jl.spola(timmar) och låtsas
// vara en annan dag med ?dag=ÅÅÅÅ-MM-DD.
import { GIFTS, FURN, NICK_A, NICK_B, JNAMES, LV_MAX, lvCost, STUND } from './data.js';

const KEY = 'jarling.save', KOP_KEY = 'jarling.kop';
export const freshJar = (fam = 'j') => ({
  fam, stage: 0, form: null, namn: '', born: 0, t: Date.now(),
  mat: 80, lek: 70, ren: 90, sleep: null,
  care: [], today: { d: '', did: {} }, cnt: { lek: 0, bar: 0, mossa: 0, stad: 0, sov: 0, besok: 0, gavor: 0 }, moodDays: [],
  cycle: 0, adultCare: 0, place: {}, tema: 'glas', wish: { d: '', done: false }, seed: Math.floor(Math.random() * 1e9),
});
const fresh = () => ({
  v: 1, glimmer: 30, jars: [freshJar('j')], cur: 0,
  furn: {}, themes: { glas: 1 }, food: { d: '', mossa: 0 }, berries: 0,
  gift: { i: 0, last: '' }, streak: { n: 0, last: '', best: 0, freeze: '' },
  days: [], nick: '', seen: {}, sessions: 0, forms: {}, shelf: [],
  tot: { flugor: 0, mat: 0, lek: 0, stad: 0, sov: 0, besok: 0, presenter: 0, forv: 0 },
  gav: {}, granne: '', t0: Date.now(), hattar: {}, mal: {},
});
function read() {
  try {
    const f = fresh(), s = { ...f, ...JSON.parse(localStorage.getItem(KEY) || '{}') };
    s.tot = { ...f.tot, ...s.tot };
    for (const k of ['furn', 'themes', 'seen', 'forms', 'gav', 'food', 'hattar', 'mal']) s[k] = s[k] || {};
    if (!Array.isArray(s.jars) || !s.jars.length) s.jars = [freshJar('j')];
    s.jars = s.jars.map((j) => ({ ...freshJar(j.fam || 'j'), ...j, cnt: { ...freshJar().cnt, ...(j.cnt || {}) }, today: j.today || { d: '', did: {} }, place: j.place || {}, wish: j.wish || { d: '', done: false } }));
    if (s.cur >= s.jars.length) s.cur = 0;
    return s;
  } catch { return fresh(); }
}
export const S = read();
export const isNew = !localStorage.getItem(KEY);
export function persist() { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch { /* ingen lagring */ } }

// ---------- tid ----------
let off = 0;
try { off = Number(localStorage.getItem('jarling.prov.off') || 0) || 0; } catch { /* ok */ }
export const now = () => Date.now() + off;
export function spola(h) { off += h * 3600e3; try { localStorage.setItem('jarling.prov.off', String(off)); } catch { /* ok */ } }
const pad = (n) => String(n).padStart(2, '0');
export const dateStr = (d = new Date(now())) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
let fake = null;
try { const q = new URLSearchParams(location.search).get('dag'); if (/^\d{4}-\d\d-\d\d$/.test(q || '')) fake = q; } catch { /* ok */ }
export const today = () => fake || dateStr();
export const addDays = (date, n) => { const d = new Date(date + 'T12:00:00'); d.setDate(d.getDate() + n); return dateStr(d); };
export function weekOf(date) { const d = new Date(date + 'T12:00:00'); const day = (d.getDay() + 6) % 7; d.setDate(d.getDate() - day + 3); const w1 = new Date(d.getFullYear(), 0, 4); return `${d.getFullYear()}-W${pad(1 + Math.round(((d - w1) / 864e5 - 3 + ((w1.getDay() + 6) % 7)) / 7))}`; }
export function markDay() { const t = today(); if (!S.days.includes(t)) { S.days.push(t); if (S.days.length > 400) S.days.shift(); persist(); } }
export const dayCount = () => S.days.length;
export const hour = () => new Date(now()).getHours();
export const isNight = () => { const h = hour(); return h >= 21 || h < 7; };
// vinterveckan: 19 december–6 januari (snö i fönstret, julmössan, Snöglaset i dagens gåva, snöflingeönskan)
export const winter = (d = today()) => { const md = d.slice(5); return md >= '12-19' || md <= '01-06'; };
// s5: högtidskalendern efter vinterveckan (samma ram): nyår 31 dec–1 jan, alla hjärtans dag 12–14 feb, påsk skärtorsdag–annandag
export function paskdag(y) {   // påskdagen (gregoriansk, anonyma algoritmen) → 'ÅÅÅÅ-MM-DD'
  const a = y % 19, b = Math.floor(y / 100), c = y % 100, d = Math.floor(b / 4), e = b % 4, f = Math.floor((b + 8) / 25), g = Math.floor((b - f + 1) / 3);
  const h = (19 * a + b - d - g + 15) % 30, i = Math.floor(c / 4), k = c % 4, l = (32 + 2 * e + 2 * i - h - k) % 7, m = Math.floor((a + 11 * h + 22 * l) / 451);
  const mon = Math.floor((h + l - 7 * m + 114) / 31), day = ((h + l - 7 * m + 114) % 31) + 1;
  return `${y}-${String(mon).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
}
export function hogtid(d = today()) {
  const md = d.slice(5);
  if (md === '12-31' || md === '01-01') return 'nyar';
  if (md >= '02-12' && md <= '02-14') return 'alla';
  const p = Date.parse(paskdag(+d.slice(0, 4)) + 'T12:00:00Z'), x = Date.parse(d + 'T12:00:00Z'), n = Math.round((x - p) / 864e5);
  if (n >= -3 && n <= 1) return 'pask';
  return null;
}

// ---------- burkarna ----------
export const jar = () => S.jars[S.cur] || S.jars[0];
export const glim = (n) => { S.glimmer = Math.max(0, S.glimmer + n); persist(); };

// ---------- mossa: fyra gratis portioner om dagen ----------
export function mossLeft() { if (S.food.d !== today()) { S.food = { d: today(), mossa: 0 }; } return Math.max(0, 4 - (S.food.mossa | 0)); }
export function takeMoss() { if (mossLeft() <= 0) return false; S.food.mossa = (S.food.mossa | 0) + 1; persist(); return true; }

// ---------- möbler och teman ----------
export const ownsFurn = (id) => !!S.furn[id] || ((id === 'guldlykta' || id === 'svampsang') && owns('startpaket'));
export function buyFurn(id) {
  const f = FURN.find((x) => x.id === id); if (!f || ownsFurn(id) || f.only || S.glimmer < f.cost) return false;
  S.glimmer -= f.cost; S.furn[id] = 1; persist(); return true;
}
// nivån sparas i S.furn[id] (1–20). Äldre sparfiler har 1; möblerna i Startburken saknar rad och räknas som nivå 1
export const furnLv = (id) => (ownsFurn(id) ? Math.max(1, Math.min(LV_MAX, S.furn[id] | 0)) : 0);
export const lvNext = (id) => { const l = furnLv(id); return l && l < LV_MAX ? lvCost(FURN.find((x) => x.id === id), l + 1) : null; };
export function lvUp(id) {
  const c = lvNext(id); if (c == null || S.glimmer < c) return false;
  S.glimmer -= c; S.furn[id] = furnLv(id) + 1; persist(); return true;
}
export const ownsTheme = (id) => !!S.themes[id] || (['stjarnnatt', 'korall', 'guldglas'].includes(id) && owns('formlyktan'));

// ---------- sviten (dagar med minst en omsorgsdag). En missad dag pausar den, den börjar aldrig om ----------
export const streakNow = () => (S.streak.last ? S.streak.n : 0);
export const caredToday = () => S.streak.last === today();
export function bumpStreak() {
  const t = today(), s = S.streak;
  if (s.last === t) return { n: s.n };
  s.n++; s.last = t; s.best = Math.max(s.best, s.n); persist();
  return { n: s.n, milestone: [3, 7, 14, 30, 50, 100].includes(s.n) ? s.n : 0 };
}

// ---------- de små målen i lekarna (STUND): del 0 = före 12, 1 = före 17, 2 = kvällen ----------
export function stundNu() {
  const h = hour(), k = today() + '-' + (h < 12 ? 0 : h < 17 ? 1 : 2);
  if (!S.stund || S.stund.k !== k) S.stund = { k, v: {} };
  return S.stund.v;
}
// n till i en lek → glimmer om målet blev klart nu, annars 0
export function stundPlus(lek, n) {
  const m = STUND[lek], v = stundNu(), fore = v[lek] | 0;
  if (!m || !(n > 0) || fore >= m.n) return 0;
  v[lek] = Math.min(m.n, fore + n);
  const g = v[lek] >= m.n ? m.g : 0;
  S.glimmer += g; persist();
  return g;
}

// ---------- dagens gåva: sju kort, ett per dag man kommer. En missad dag tar inte bort något ----------
export const giftReady = () => S.gift.last !== today();
const cheapestFurn = () => FURN.filter((f) => !f.only && !ownsFurn(f.id)).sort((a, b) => a.cost - b.cost)[0]?.id || null;
export function takeGift() {
  if (!giftReady()) return null;
  const g = GIFTS[S.gift.i % 7], day = (S.gift.i % 7) + 1, out = { day, g: 0 };
  const mul = 1 + Math.min(1, Math.max(0, streakNow() - 1) * 0.1);   // sviten ger 10 % mer per dag i rad, högst dubbelt
  if (g.g) out.g += Math.round(g.g * mul);
  if (g.box) { const id = cheapestFurn(); if (id && Math.random() < 0.4) { S.furn[id] = 1; out.mobel = id; } else out.g += 50 + Math.round(Math.random() * 60); }
  if (g.mobel) { const id = !ownsFurn('stjarnmobil') ? 'stjarnmobil' : cheapestFurn(); if (id) { S.furn[id] = 1; out.mobel = id; } else out.g += 150; }
  if (winter() && !S.themes.snoglas) { S.themes.snoglas = 1; out.tema = 'snoglas'; }   // vinterveckan: Snöglaset
  S.glimmer += out.g; S.gift.i++; S.gift.last = today();
  persist();
  return out;
}

// ---------- namn ----------
export function nick() { if (!S.nick) rollNick(); return S.nick; }
export function rollNick() { S.nick = NICK_A[Math.floor(Math.random() * NICK_A.length)] + ' ' + NICK_B[Math.floor(Math.random() * NICK_B.length)]; persist(); return S.nick; }
export const randomName = (not) => { let n; do n = JNAMES[Math.floor(Math.random() * JNAMES.length)]; while (n === not && JNAMES.length > 1); return n; };

// ---------- köpen ----------
// usd = reservpriset som visas tills StoreKit har svarat (StoreKit visar spelarens egen valuta)
export const PRODUCTS = {
  glimmerburk: { once: false, usd: '$1.99', icon: 'glimmerjar' },
  andraagget: { once: true, usd: '$4.99', icon: 'egg' },
  formlyktan: { once: true, usd: '$3.99', icon: 'lantern' },
  startpaket: { once: true, usd: '$0.99', icon: 'gift' },
  // «Allt» (SPELMENYER, G3): Andra ägget + Formlyktan + Startburken + 3 000 glimmer, värt ~$22
  helaburken: { once: true, usd: '$19.99', icon: 'jar', best: true, ingar: ['andraagget', 'formlyktan', 'startpaket'] },
};
export const ORDER = ['helaburken', 'startpaket', 'glimmerburk', 'formlyktan', 'andraagget'];
function readKop() { try { const k = JSON.parse(localStorage.getItem(KOP_KEY) || '{}'); return { own: k.own || {}, tx: k.tx || [] }; } catch { return { own: {}, tx: [] }; } }
export const kop = readKop();
export function persistKop() { try { localStorage.setItem(KOP_KEY, JSON.stringify(kop)); } catch { /* ok */ } }
export const owns = (k) => !!kop.own[k] || (k !== 'helaburken' && !!kop.own.helaburken && PRODUCTS.helaburken.ingar.includes(k));
export function grantProduct(k) {
  const p = PRODUCTS[k];
  if (!p) return false;
  if (p.once && kop.own[k]) return false;
  if (k === 'helaburken') { if (!S.seen.helaGlimmer) { S.seen.helaGlimmer = 1; S.glimmer += 3000; } if (!S.seen.startGlimmer) { S.seen.startGlimmer = 1; S.glimmer += 300; } if (S.jars.length < 2) S.jars.push(freshJar('s')); }
  if (p.once) kop.own[k] = true;
  if (k === 'glimmerburk') S.glimmer += 500;
  if (k === 'startpaket' && !S.seen.startGlimmer) { S.seen.startGlimmer = 1; S.glimmer += 300; }
  if (k === 'andraagget' && S.jars.length < 2) S.jars.push(freshJar('s'));
  persist(); persistKop();
  return true;
}
export function revokeProduct(k) { if (kop.own[k]) { delete kop.own[k]; persistKop(); } }
