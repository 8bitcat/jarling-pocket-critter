// Jarlingens liv i riktig tid: behoven sjunker, omsorgsdagar räknas, förvandlingen väljer gren, sömnen samlar
// glimmer, och varje morgon kommer ett nytt önskemål. Ritar ingenting; skärmarna läser härifrån.
//
// Behoven (0–100): mat (mätt), lek (rolig), ren (ren burk). Varje timme sjunker de, hälften så fort när den sover.
// Humöret = hjärtan 0–5 av de tre. Jarlingen kan aldrig dö eller rymma: med tomma behov blir den bara ledsen.
// En omsorgsdag = en dag med minst två olika sorters omsorg (mata, leka, städa, sova, hälsa på).
import { FORMS, formOf, GROW, GROW_LATER, ADULT_REST, MAX_STAGE, WISHES, WISH_GLIMMER, FOOD, FURN } from './data.js';
import { S, persist, now, today, jar, bumpStreak, ownsFurn, isNight, furnLv, lvNext, randomName, owns, streakNow, winter, hour, dateStr } from './state.js';

const DECAY = { mat: 5.5, lek: 4.5, ren: 3 };   // per timme vaken
const SLEEP_MAX_H = 9;
export const clamp = (v, a = 0, b = 100) => Math.max(a, Math.min(b, v));

// ---------- tiden går ----------
export function tick(J = jar(), t = now()) {
  if (!J.t) J.t = t;
  const h = Math.max(0, (t - J.t) / 3600e3);
  if (h <= 0) return;
  const cozy = Math.min(0.45, Object.values(J.place).reduce((a, id) => a + 0.05 + 0.005 * Math.max(0, furnLv(id) - 1), 0));   // möblerna gör att humöret håller längre
  if (J.stage > 0) {
    const f = (J.sleep ? 0.5 : 1) * (1 - cozy);
    J.mat = clamp(J.mat - DECAY.mat * h * f);
    J.lek = clamp(J.lek - DECAY.lek * h * f);
    J.ren = clamp(J.ren - DECAY.ren * h * (J.sleep ? 0.5 : 1));
  }
  J.t = t;
}
export const hearts = (J = jar()) => (J.stage === 0 ? 5 : Math.max(0, Math.min(5, Math.round((J.mat + J.lek + J.ren) / 60))));
export const isEgg = (J = jar()) => J.stage === 0;
export const isAdult = (J = jar()) => J.stage >= MAX_STAGE[J.fam];

// ---------- tillväxten ----------
export function growNeed(J = jar()) {
  if (J.stage === 0) return 0;
  if (isAdult(J)) return ADULT_REST;
  return (J.cycle > 0 ? GROW_LATER : GROW)[J.fam][J.stage];
}
export const growHave = (J = jar()) => (isAdult(J) ? J.adultCare : J.care.length);
export const growLeft = (J = jar()) => Math.max(0, growNeed(J) - growHave(J));
export const newEggReady = (J = jar()) => isAdult(J) && J.adultCare >= ADULT_REST;

// vilken form blir det vid nästa förvandling? (räknas på steget som gick)
const pick = (c, keys) => keys.reduce((best, k) => ((c[k] | 0) > (c[best] | 0) ? k : best), keys[0]);
export function nextForm(J = jar()) {
  const cur = formOf(J.form), kids = FORMS.filter((f) => f.fran === cur.id), c = J.cnt;
  if (!kids.length && !(J.fam === 's' && J.stage === 2)) return null;
  // sällsynta former först
  if (J.fam === 'j' && J.stage === 3) {
    const glada = J.moodDays.length >= 1 && J.moodDays.every((m) => m >= 4);
    if (glada && streakNow() >= 14) return 'stjarnjarling';
    // s7: ett ägg som kläcktes i vinterveckan och växte upp som Hoppling blir en Snöhopp
    if (J.born && winter(dateStr(new Date(J.born))) && formOf(J.form).fran === 'hopp') return 'snohopp';
    if ((c.gavor | 0) >= 2) return 'lyktjarling';
  }
  if (J.fam === 's' && J.stage === 2 && J.moodDays.length >= 1 && J.moodDays.every((m) => m >= 5) && streakNow() >= 10) return 'norrsken';
  if (J.stage === 1) {
    const g = pick(c, ['lek', 'bar', 'mossa']);
    return kids.find((k) => k.gren === g)?.id || kids[0].id;
  }
  if (J.stage === 2 && J.fam === 'j') {
    const g = pick(c, ['stad', 'sov', 'besok']);
    return kids.find((k) => k.gren === g)?.id || kids[0].id;
  }
  return kids[0]?.id || null;
}
function transform(J) {
  const id = nextForm(J); if (!id) return null;
  const from = J.form;
  J.hist = [...(J.hist || []), { f: id, t: now() }];   // s8: minnesboken
  J.form = id; J.stage = formOf(id).s; J.care = []; J.moodDays = []; J.cnt = { lek: 0, bar: 0, mossa: 0, stad: 0, sov: 0, besok: 0, gavor: 0 }; J.adultCare = 0;
  const first = !S.forms[id];
  if (first) S.forms[id] = now();
  S.tot.forv++;
  persist();
  return { from, to: id, first };
}

// ---------- ägget ----------
export function hatch(J = jar()) {
  if (J.stage !== 0) return null;
  const id = J.fam === 's' ? 'skymmis' : 'pip';
  J.stage = 1; J.form = id; J.born = now(); J.t = now(); J.mat = 70; J.lek = 60; J.ren = 90;
  J.hist = [{ f: id, t: J.born }]; J.liv = { bar: 0, mossa: 0 }; J.vanner = [];   // s8: minnesboken
  if (!J.namn) J.namn = randomName();
  const first = !S.forms[id];
  if (first) S.forms[id] = now();
  persist();
  return { to: id, first };
}
// ett nytt ägg: den vuxna Jarlingen flyttar till hyllan (finns kvar att titta på) och ett ägg börjar lysa i burken
export function newEgg(J = jar()) {
  if (!newEggReady(J)) return false;
  S.shelf.push({ form: J.form, namn: J.namn, t: now(), born: J.born, hist: J.hist, liv: J.liv, vanner: J.vanner, fam: J.fam });
  const keep = { place: J.place, tema: J.tema, cycle: J.cycle + 1, fam: J.fam };
  Object.assign(J, { stage: 0, form: null, namn: '', mat: 80, lek: 70, ren: 90, sleep: null, care: [], today: { d: '', did: {} }, cnt: { lek: 0, bar: 0, mossa: 0, stad: 0, sov: 0, besok: 0, gavor: 0 }, moodDays: [], adultCare: 0, wish: { d: '', done: false }, hist: [], liv: { bar: 0, mossa: 0 }, vanner: [], born: null }, keep);
  persist();
  return true;
}

// ---------- omsorg ----------
// kind: 'mata' | 'leka' | 'stada' | 'sova' | 'besok' | 'klappa'. → { careDay, streak, forv } (forv = förvandlingen om den kom nu)
export function care(kind, J = jar()) {
  const t = today(), out = {};
  if (J.stage === 0) return out;
  if (J.today.d !== t) J.today = { d: t, did: {} };
  J.today.did[kind] = 1;
  if (Object.keys(J.today.did).length >= 2 && !J.today.counted) {
    J.today.counted = 1; out.careDay = true;
    if (isAdult(J)) J.adultCare++;
    else { J.care.push(t); J.moodDays.push(hearts(J)); }
    out.streak = bumpStreak();
    if (!isAdult(J) && J.care.length >= growNeed(J)) out.forv = transform(J);
  }
  persist();
  return out;
}
export const caredKinds = (J = jar()) => (J.today.d === today() ? Object.keys(J.today.did) : []);

// mata: 'mossa' (gratis, fyra om dagen) eller 'bar' (glimmer eller en ljusbärsgåva från en vän)
export function feed(food, J = jar()) {
  const F = FOOD[food]; if (!F || J.stage === 0) return null;
  J.mat = clamp(J.mat + F.mat); J.lek = clamp(J.lek + F.lek);
  J.cnt[food === 'bar' ? 'bar' : 'mossa']++; S.tot.mat++;
  J.liv = J.liv || { bar: 0, mossa: 0 }; J.liv[food === 'bar' ? 'bar' : 'mossa']++;
  const r = care('mata', J);
  return { ...r, wish: wishCheck(food === 'bar' ? 'bar' : 'mossa', J) };
}
// snow = snöflingor som fångades (vinterveckan)
export function played(fireflies, J = jar(), snow = 0) {
  J.lek = clamp(J.lek + 55); J.cnt.lek++; S.tot.lek++; S.tot.flugor += fireflies;
  const r = care('leka', J);
  return { ...r, wish: wishCheck('leka', J) || (snow > 0 ? wishCheck('snoflinga', J) : null) };
}
export function cleaned(J = jar()) {
  J.ren = 100; J.cnt.stad++; S.tot.stad++;
  const r = care('stada', J);
  return { ...r, wish: wishCheck('stada', J) };
}
export function visited(J = jar(), namn = '') {
  J.cnt.besok++; S.tot.besok++;
  if (namn) { J.vanner = J.vanner || []; if (!J.vanner.includes(namn)) J.vanner.push(namn); }
  const r = care('besok', J);
  return { ...r, wish: wishCheck('besok', J) };
}
// s4: klappa eller kittla – räknas som omsorg en gång om dagen
export function petted(J = jar()) {
  if (J.stage === 0 || (J.today.d === today() && J.today.did.klappa)) return null;
  J.cnt.klappa = (J.cnt.klappa || 0) + 1; S.tot.klappa = (S.tot.klappa || 0) + 1;
  return care('klappa', J);
}
// s8: minnesboken – kläckningsdagen, formerna med datum, favoritmaten och vännerna. Äldre Jarlingar saknar historiken:
// då byggs formvägen bakåt via «fran» och datumen tas från Formboken (när formen hittades första gången).
export function minnen(J) {
  let hist = J.hist && J.hist.length ? J.hist : null;
  if (!hist && J.form) {
    const kedja = []; let f = formOf(J.form);
    for (let i = 0; i < 6 && f; i++) { kedja.unshift(f.id); f = f.fran ? formOf(f.fran) : (f.s > 1 && J.fam !== 's' ? formOf('pip') : null); if (f && kedja.includes(f.id)) break; }
    hist = kedja.map((id, i) => ({ f: id, t: i === 0 ? J.born || S.forms[id] || null : S.forms[id] && (!J.born || S.forms[id] >= J.born) ? S.forms[id] : null }));
  }
  const liv = J.liv && (J.liv.bar || J.liv.mossa) ? J.liv : J.cnt || {};
  const fav = (liv.bar | 0) === 0 && (liv.mossa | 0) === 0 ? null : (liv.bar | 0) > (liv.mossa | 0) ? 'bar' : 'mossa';
  return { namn: J.namn, form: J.form, born: J.born || hist?.[0]?.t || null, hist: hist || [], fav, vanner: J.vanner || [] };
}
export function placedFurniture(J = jar()) { return wishCheck('mobel', J); }

// ---------- sömn ----------
export function sleep(J = jar()) { if (J.stage === 0 || J.sleep) return null; J.sleep = { from: now() }; J.cnt.sov++; S.tot.sov++; const r = care('sova', J); return { ...r, wish: wishCheck('sova', J) }; }
export const sleepGlimmer = (J = jar(), t = now()) => {
  if (!J.sleep) return 0;
  const h = Math.min(SLEEP_MAX_H, Math.max(0, (t - J.sleep.from) / 3600e3));
  return Math.floor(h * 11 * (ownsFurn('svampsang') && J.place.sang === 'svampsang' ? 1.25 : 1));
};
export function wake(J = jar()) {
  if (!J.sleep) return 0;
  const g = sleepGlimmer(J); J.sleep = null; S.glimmer += g; persist();
  return g;
}
// sover den ut av sig själv? (efter nio timmar vaknar den)
export const sleptEnough = (J = jar(), t = now()) => !!J.sleep && (t - J.sleep.from) / 3600e3 >= SLEEP_MAX_H;
export const sleepy = (J = jar()) => J.stage > 0 && !J.sleep && isNight();

// ---------- önskemålet ----------
const hashStr = (s) => { let h = 2166136261; for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } return h >>> 0; };
export function wishToday(J = jar()) {
  const t = today();
  if (J.wish.d !== t) {
    // tupplursönskan aldrig samma dag som den kläcktes; snöflingan bara i vinterveckan (då dubbelt så ofta)
    const born = J.born ? dateStr(new Date(J.born)) : '';
    let keys = Object.keys(WISHES).filter((k) => (k !== 'sova' || born !== t) && (!WISHES[k].vinter || winter(t)));
    if (winter(t)) keys = [...keys, 'snoflinga'];
    // m6: «något nytt i burken» bara när det går att uppfylla: en möbel att ställa in, råd med den billigaste,
    // eller (en gång) en gratis Mossmatta
    const ledig = FURN.some((f) => ownsFurn(f.id) && J.place[f.slot] !== f.id);
    const billig = Math.min(...FURN.map((f) => (ownsFurn(f.id) ? lvNext(f.id) ?? 1e9 : f.only ? 1e9 : f.cost)), 1e9);
    const gratis = !ledig && S.glimmer < billig && !S.seen.gratisMatta && !ownsFurn('matta');
    if (!ledig && S.glimmer < billig && !gratis) keys = keys.filter((k) => k !== 'mobel');
    J.wish = { d: t, done: false, k: keys[hashStr(t + ':' + J.seed + ':' + J.cycle) % keys.length] };
    if (J.wish.k === 'mobel' && gratis && J.stage > 0) { S.furn.matta = 1; S.seen.gratisMatta = 1; J.wish.gava = 'matta'; persist(); }
  }
  return J.wish;
}
function wishCheck(kind, J) {
  const w = wishToday(J);
  if (w.done || J.stage === 0) return null;
  const match = w.k === kind || (w.k === 'mossa' && kind === 'bar');
  if (!match) return null;
  w.done = true; S.glimmer += WISH_GLIMMER; persist();
  return { k: w.k, g: WISH_GLIMMER };
}
// vad Jarlingen helst vill just nu (det som står under burken)
export function wantNow(J = jar()) {
  if (J.stage === 0) return 'agg';
  if (J.sleep) return 'sover';
  if (J.mat < 30) return 'bar';
  if (J.ren < 25) return 'stada';
  if (J.lek < 30) return 'leka';
  const w = wishToday(J);
  if (!w.done && (w.k !== 'sova' || hour() >= 18)) return w.k;   // tupplursönskan syns först på kvällen
  if (isNight()) return 'sova';
  return 'nojd';
}

// ---------- smuts i burken (prickar att torka bort) ----------
export function dirt(J = jar()) {
  const n = J.stage === 0 ? 0 : Math.max(0, Math.min(6, Math.ceil((100 - J.ren) / 16)));
  const out = [], h = hashStr('smuts' + J.seed + ':' + J.cnt.stad + ':' + J.cycle);
  for (let i = 0; i < n; i++) {
    const r = (k) => ((h >>> ((i * 5 + k) % 24)) ^ Math.imul(i + 1, 2654435761 >>> 0) ^ (k * 977)) >>> 0;
    out.push({ u: (r(1) % 1000) / 1000, v: (r(2) % 1000) / 1000, k: r(3) % 3 });
  }
  return out;
}
export { owns };
