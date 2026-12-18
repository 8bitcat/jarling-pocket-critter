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
