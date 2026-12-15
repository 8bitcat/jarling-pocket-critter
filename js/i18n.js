// Språk: 15 (grundregel 0). All text i spelet är par [engelska, svenska]; L() väljer. {0}, {1} byts mot argument.
// Övriga språk ligger i js/i18n/<id>.js och har den engelska texten som nyckel:
//   export default { t: { 'English text {0}': 'Übersetzung {0}', … } }
// Nycklarna tas fram med node tools/i18n-ut.mjs (tools/i18n-nycklar.json). Saknas en text visas engelskan.
// Språket väljs i inställningarna (sparas i 'kitebell.sprak'); utan val gäller enhetens språk, annars engelska.
//   ?lang=de   tvingar ett språk (tester, skärmbilder)
export const LANGS = [
  ['en', 'English'], ['sv', 'Svenska'], ['de', 'Deutsch'], ['fr', 'Français'], ['es', 'Español'], ['it', 'Italiano'],
  ['pt', 'Português'], ['nl', 'Nederlands'], ['nb', 'Norsk'], ['da', 'Dansk'], ['fi', 'Suomi'], ['pl', 'Polski'],
  ['tr', 'Türkçe'], ['id', 'Bahasa Indonesia'], ['cs', 'Čeština'],
];
const IDS = LANGS.map((l) => l[0]);
const KEY = 'kitebell.sprak';
function pick() {
  try { const q = new URLSearchParams(location.search).get('lang'); if (IDS.includes(q)) return q; } catch { /* ok */ }
  try { const s = localStorage.getItem(KEY); if (IDS.includes(s)) return s; } catch { /* ok */ }
  const navs = (typeof navigator !== 'undefined' && (navigator.languages?.length ? navigator.languages : [navigator.language])) || [];
  for (const l of navs) {
    const b = String(l || '').toLowerCase().split('-')[0];
    const id = b === 'no' || b === 'nn' ? 'nb' : b === 'in' ? 'id' : b;
    if (IDS.includes(id)) return id;
  }
  return 'en';
}
let TX = {};
async function ladda(id) {
  if (id === 'en' || id === 'sv') return {};
  try { return (await import(`./i18n/${id}.js`)).default?.t || {}; } catch (e) { console.warn('språket saknas:', id, e?.message); return {}; }
}
export let LANG = typeof window !== 'undefined' ? pick() : 'en';
TX = await ladda(LANG);
// byter språk direkt (texten ritas om varje bildruta)
export async function setLang(l) {
  const id = IDS.includes(l) ? l : 'en';
  TX = await ladda(id); LANG = id;
  try { localStorage.setItem(KEY, LANG); } catch { /* ok */ }
}
export const langName = (id = LANG) => (LANGS.find((l) => l[0] === id) || LANGS[0])[1];
export function L(p, ...a) {
  let s;
  if (Array.isArray(p)) s = LANG === 'sv' ? p[1] : LANG === 'en' ? p[0] : TX[p[0]] ?? p[0];
  else { s = String(p ?? ''); if (LANG !== 'sv' && LANG !== 'en') s = TX[s] ?? s; }
  a.forEach((v, i) => { s = s.split(`{${i}}`).join(String(v)); });
  return s;
}
