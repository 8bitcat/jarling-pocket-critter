// Plockar ut spelets alla textpar [engelska, svenska] ur js/*.js till tools/i18n-nycklar.json ({ engelska: svenska }).
// Översättningarna i js/i18n/<id>.js har den engelska texten som nyckel (L() i js/i18n.js slår upp den).
//   node tools/i18n-ut.mjs          skriv nyckelfilen och visa antal
//   node tools/i18n-ut.mjs saknas   visa nycklar som saknas i något språk
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const STR = String.raw`'(?:[^'\\\n]|\\.)*'|"(?:[^"\\\n]|\\.)*"|\x60(?:[^\x60\\$]|\\.)*\x60`;
const PAR = new RegExp(String.raw`\[\s*(${STR})\s*,\s*(${STR})\s*\]`, 'g');
const avkoda = (s) => { const q = s[0], inner = s.slice(1, -1); return q === '"' ? JSON.parse(s) : inner.replace(/\\(.)/g, (_, c) => (c === 'n' ? '\n' : c)); };
const HOPPA = new Set(['i18n.js', 'font.js', 'sprites.js']);
const ut = {};
for (const f of fs.readdirSync(path.join(ROOT, 'js')).filter((f) => f.endsWith('.js') && !HOPPA.has(f))) {
  const src = fs.readFileSync(path.join(ROOT, 'js', f), 'utf8');
  for (const m of src.matchAll(PAR)) {
    const en = avkoda(m[1]), sv = avkoda(m[2]);
    if (/^#[0-9a-f]{3,8}$/i.test(en) || !/[A-Za-z]/.test(en)) continue;   // färger, siffror
    if (en === sv && !/\s/.test(en) && en.length < 3) continue;
    if (/^[a-z0-9_]+$/.test(en) && /^[a-z0-9_]+$/.test(sv)) continue;      // id:n, t.ex. ['parts', 'look']
    ut[en] ??= sv;
  }
}
const fil = path.join(ROOT, 'tools', 'i18n-nycklar.json');
fs.writeFileSync(fil, JSON.stringify(ut, null, 1) + '\n');
console.log(`${Object.keys(ut).length} texter → tools/i18n-nycklar.json`);
if (process.argv[2] === 'saknas') {
  const { LANGS } = await import(pathToFileURL(path.join(ROOT, 'js', 'i18n.js')).href);
  for (const [id] of LANGS.filter(([id]) => id !== 'en' && id !== 'sv')) {
    const p = path.join(ROOT, 'js', 'i18n', id + '.js');
    const T = fs.existsSync(p) ? (await import(pathToFileURL(p).href)).default.t : {};
    const s = Object.keys(ut).filter((k) => !(k in T));
    console.log(`${id}: ${s.length} saknas${s.length ? ' – ' + s.slice(0, 5).map((x) => JSON.stringify(x)).join(', ') : ''}`);
  }
}
