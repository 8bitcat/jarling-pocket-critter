// Jarlings språk (skrivet för Jarling 18 dec 2026): 15 språk enligt grundregel 0.
// I koden skrivs varje text som paret [engelska, svenska] och L() väljer. {0}, {1} … byts mot argumenten.
// De 13 andra språken ligger i js/i18n/<id>.js med den engelska texten som nyckel: export default { t: { 'Feed': 'Füttern' } }.
// Nycklarna tas fram med node tools/i18n-ut.mjs. Saknas en översättning visas engelskan.
// Valet sparas i 'jarling.sprak'. Utan val gäller telefonens språk, annars engelska. ?lang=<id> tvingar ett språk (prov, bilder).
export const LANGS = 'en English|sv Svenska|de Deutsch|fr Français|es Español|it Italiano|pt Português|nl Nederlands|nb Norsk|da Dansk|fi Suomi|pl Polski|tr Türkçe|id Bahasa Indonesia|cs Čeština'
  .split('|').map((p) => [p.slice(0, 2), p.slice(3)]);
const finns = (id) => LANGS.some(([k]) => k === id);
// telefonens språkkoder som heter något annat hos oss
const ALIAS = { no: 'nb', nn: 'nb', in: 'id' };

function startsprak() {
  const forslag = [];
  try { forslag.push(new URLSearchParams(location.search).get('lang')); } catch { /* ingen adress */ }
  try { forslag.push(localStorage.getItem('jarling.sprak')); } catch { /* ingen lagring */ }
  const tel = typeof navigator === 'undefined' ? [] : navigator.languages?.length ? navigator.languages : [navigator.language];
  for (const kod of tel) { const bas = String(kod || '').split('-')[0].toLowerCase(); forslag.push(ALIAS[bas] || bas); }
  return forslag.find(finns) || 'en';
}
// engelska och svenska står i koden; de andra laddas som moduler
async function ordlista(id) {
  if (id === 'en' || id === 'sv') return {};
  try { const m = await import(`./i18n/${id}.js`); return (m.default && m.default.t) || {}; }
  catch (e) { console.warn('språkfilen kunde inte laddas:', id, e && e.message); return {}; }
}

export let LANG = typeof window === 'undefined' ? 'en' : startsprak();
let ord = await ordlista(LANG);
// byter språk direkt; nästa bildruta ritas på det nya språket
export async function setLang(id) {
  if (!finns(id)) id = 'en';
  ord = await ordlista(id);
  LANG = id;
  try { localStorage.setItem('jarling.sprak', id); } catch { /* ok */ }
}
export const langName = (id = LANG) => (LANGS.find(([k]) => k === id) || LANGS[0])[1];
export function L(text, ...arg) {
  const en = Array.isArray(text) ? text[0] : String(text ?? '');
  let ut = LANG === 'sv' && Array.isArray(text) ? text[1] : LANG === 'en' || LANG === 'sv' ? en : ord[en] ?? en;
  arg.forEach((v, i) => { ut = ut.replaceAll(`{${i}}`, String(v)); });
  return ut;
}
// u8: tal med rätt böjning. one = [engelska, svenska] för 1, other = för fler: Lp(n, ['{0} day in a row', '{0} dag i rad'],
// ['{0} days in a row', '{0} dagar i rad'], n). Franskan använder one även för 0. Polska och tjeckiska har en tredje form
// (2–4, inte 12–14 på polska) i språkfilen under nyckeln '<engelska för fler>|few'.
export function pluralKat(n, id = LANG) {
  n = Math.abs(Number(n) || 0);
  if (id === 'fr') return n < 2 ? 'one' : 'other';
  if (n === 1) return 'one';
  if (id === 'pl') return n % 10 >= 2 && n % 10 <= 4 && (n % 100 < 12 || n % 100 > 14) ? 'few' : 'many';
  if (id === 'cs') return n >= 2 && n <= 4 ? 'few' : 'other';
  return 'other';
}
export function Lp(n, one, other, ...arg) {
  const k = pluralKat(n);
  if (k === 'one') return L(one, ...arg);
  if (k === 'few' && typeof ord[other[0] + '|few'] === 'string') {
    let ut = ord[other[0] + '|few'];
    arg.forEach((v, i) => { ut = ut.replaceAll(`{${i}}`, String(v)); });
    return ut;
  }
  return L(other, ...arg);
}
