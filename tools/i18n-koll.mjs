// Kollar översättningarna för de 13 språken utöver en/sv:
//   js/i18n/<id>.js            alla nycklar i tools/i18n-nycklar.json, samma {0}/{1} och radbrytningar, bara tecken som
//                              pixeltypsnittet har (js/font.js med accenterna för de 15 språken)
//   app/appstore-<id>.md       Name, Subtitle, Promotional Text, Description, Keywords, What's New inom Apples gränser
//   app/store/sprak/<id>.json  köpen, prestationerna, topplistorna och händelsen inom gränserna
//   node tools/i18n-koll.mjs            alla språk
//   node tools/i18n-koll.mjs de fr      bara de här
// Fel ger exit 1. Varning: speltext mycket längre än engelskan (rutorna i spelet är smala).
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const NYCKLAR = JSON.parse(fs.readFileSync(path.join(ROOT, 'tools/i18n-nycklar.json'), 'utf8'));
const KALLA = JSON.parse(fs.readFileSync(path.join(ROOT, 'app/store/sprak/en.json'), 'utf8'));
const ALLA = ['de', 'fr', 'es', 'it', 'pt', 'nl', 'nb', 'da', 'fi', 'pl', 'tr', 'id', 'cs'];

// tecknen pixeltypsnittet har (samma regler som accentblocket i js/font.js, från Hollowmere 1.2)
const OK = new Set();
for (let i = 32; i < 127; i++) OK.add(String.fromCharCode(i));
for (const ch of '’‘“”–—«»…×·°åäöÅÄÖéÉü€£¥łčñç★☆♥♪→✓✗●•ıíìîïďťßæÆøØœŒŁÿ¿¡„‚ÍÌÎÏİĎŤŸ\n') OK.add(ch);
const SET = { acute: 'aAeEoOuUyYnNcCsSzZ', grave: 'aAeEoOuU', circ: 'aAeEoOuU', uml: 'aAeEiIoOuUyY', tilde: 'aAoOnN', caron: 'cCsSzZrReEnN', ring: 'aAuU', dot: 'zZ', ogonek: 'aAeE', cedilla: 'cCsS' };
const NAME = { acute: '́', grave: '̀', circ: '̂', uml: '̈', tilde: '̃', caron: '̌', ring: '̊', dot: '̇', ogonek: '̨', cedilla: '̧' };
for (const [m, bs] of Object.entries(SET)) for (const b of bs) { const ch = (b + NAME[m]).normalize('NFC'); if (ch.length === 1) OK.add(ch); }
OK.add('ğ'); OK.add('Ğ');
const saknade = (s) => [...new Set([...String(s)].filter((ch) => !OK.has(ch)))];
const ph = (s) => (String(s).match(/\{\d\}/g) || []).sort().join('') + '|' + (String(s).match(/\n/g) || []).length;

// bredder (px, spelets typsnitt) för texter som ritas på en enda rad i en smal ruta (js/screens.js)
globalThis.document ??= { createElement: () => ({ getContext: () => ({ fillRect() {} }) }) };
const { textW } = await import(pathToFileURL(path.join(ROOT, 'js/font.js')).href);
const D = await import(pathToFileURL(path.join(ROOT, 'js/data.js')).href);
// Jarling: knapparna i de två raderna (~55 px), flikarna, märket i butiken och formernas namn i formboken (4 per rad)
const BREDD = { Feed: 54, Play: 54, Clean: 54, Sleep: 54, Wake: 54, Forms: 54, Furniture: 54, Friends: 54, Shop: 54, 'Best value': 90, Skip: 90, Back: 90, Next: 90, Done: 90, Visit: 48, Gift: 30, Menu: 30, Hats: 72, Fireflies: 96, Bubbles: 96 };
for (const f of D.FORMS) BREDD[f.name[0]] = 64;
const PETORD = [];
const MATT = (s) => textW(String(s).replace(/\{\d\}/g, '888'));
const ids = process.argv.slice(2).length ? process.argv.slice(2) : ALLA;
let fel = 0, varn = 0;
const F = (id, s) => { fel++; console.log(`  FEL ${id}: ${s}`); };
const V = (id, s) => { varn++; if (varn < 400) console.log(`  varning ${id}: ${s}`); };
for (const id of ids) {
  console.log(`\n${id}`);
  // 1. spelet
  const jf = path.join(ROOT, 'js/i18n', id + '.js');
  if (!fs.existsSync(jf)) F(id, `js/i18n/${id}.js saknas`);
  else {
    const T = (await import(pathToFileURL(jf).href + '?' + Date.now())).default?.t || {};
    for (const [en] of Object.entries(NYCKLAR)) {
      const s = T[en];
      if (typeof s !== 'string' || !s.trim()) { F(id, `saknar ${JSON.stringify(en)}`); continue; }
      if (ph(s) !== ph(en)) F(id, `platshållare/radbrytning skiljer: ${JSON.stringify(en)} → ${JSON.stringify(s)}`);
      const x = saknade(s); if (x.length) F(id, `tecken typsnittet saknar ${x.join(' ')} i ${JSON.stringify(s)}`);
      if (en.length <= 24 && s.length > Math.max(en.length * 1.5, en.length + 6)) V(id, `lång (${s.length} mot ${en.length}): ${JSON.stringify(en)} → ${JSON.stringify(s)}`);
    }
    for (const k of Object.keys(T)) if (!(k in NYCKLAR) && !(k.endsWith('|few') && k.slice(0, -4) in NYCKLAR)) V(id, `okänd nyckel ${JSON.stringify(k)}`);
    for (const k of Object.keys(T)) if (k.endsWith('|few') && ph(T[k]) !== ph(k.slice(0, -4))) F(id, `platshållare skiljer i ${JSON.stringify(k)}`);
    for (const [en, max] of Object.entries(BREDD)) if (T[en] && MATT(T[en]) > max) F(id, `för bred (${MATT(T[en])}/${max} px): ${JSON.stringify(en)} → ${JSON.stringify(T[en])}`);
    for (const en of PETORD) { const ord = String(T[en] || '').split(' ').pop(); if (textW(ord) > 46) F(id, `följeslagarens sista ord för brett (${textW(ord)}/46 px): ${JSON.stringify(T[en])}`); }
  }
  // 2. App Store-sidan
  const mf = path.join(ROOT, 'app', `appstore-${id}.md`);
  if (!fs.existsSync(mf)) F(id, `app/appstore-${id}.md saknas`);
  else {
    const MD = fs.readFileSync(mf, 'utf8').replace(/\r\n/g, '\n');
    for (const [rub, max] of [['Name', 30], ['Subtitle', 30], ['Promotional Text', 170], ['Description', 4000], ['Keywords', 100], ["What's New", 4000]]) {
      const m = MD.match(new RegExp(`\\*\\*${rub}\\*\\*[^\\n]*\\n\`\`\`\\n([\\s\\S]*?)\\n\`\`\``));
      if (!m && rub === "What's New") continue;   // 1.0 har inga nyheter (App Store tar inte emot dem för första versionen)
      if (!m) { F(id, `**${rub}** saknas i appstore-${id}.md`); continue; }
      const t = m[1].trim();
      if (t.length > max) F(id, `${rub} ${t.length}/${max}`);
      if (/\p{Extended_Pictographic}/u.test(t)) F(id, `${rub}: emojier`);
      if (rub === 'Keywords' && /,\s/.test(t)) F(id, 'Keywords: mellanslag efter komma');
    }
  }
  // 3. köp, prestationer, topplistor, händelse
  const sf = path.join(ROOT, 'app/store/sprak', id + '.json');
  if (!fs.existsSync(sf)) F(id, `app/store/sprak/${id}.json saknas`);
  else {
    const S = JSON.parse(fs.readFileSync(sf, 'utf8'));
    for (const [k] of Object.entries(KALLA.iap)) { const [n, d] = S.iap?.[k] || []; if (!n || !d) F(id, `iap ${k} saknas`); else { if (n.length > 30) F(id, `iap ${k} namn ${n.length}/30`); if (d.length > 45) F(id, `iap ${k} beskrivning ${d.length}/45 «${d}»`); } }
    for (const [k] of Object.entries(KALLA.ach || {})) { const [n, f, e] = S.ach?.[k] || []; if (!n || !f || !e) F(id, `ach ${k} saknas`); else { if (n.length > 30) F(id, `ach ${k} namn ${n.length}/30`); if (f.length > 200 || e.length > 200) F(id, `ach ${k} text över 200`); } }
    for (const [k] of Object.entries(KALLA.tavlor || {})) { const t = S.tavlor?.[k]; if (!t || t.length !== 3 || !t[0]) F(id, `tavla ${k} saknas`); else if (t[0].length > 30) F(id, `tavla ${k} namn ${t[0].length}/30`); }
    const [en_, ek, el] = S.event || [];
    if (!KALLA.event) { /* ingen händelse i 1.0 */ } else if (!en_ || !ek || !el) F(id, 'event saknas'); else { if ([...en_].length > 30) F(id, `event namn ${[...en_].length}/30`); if ([...ek].length > 50) F(id, `event kort ${[...ek].length}/50`); if ([...el].length > 120) F(id, `event lång ${[...el].length}/120`); }
    if (/\p{Extended_Pictographic}/u.test(JSON.stringify(S))) F(id, 'emojier i sprak-json');
  }
}
console.log(`\n${fel} fel, ${varn} varningar`);
process.exit(fel ? 1 : 0);
