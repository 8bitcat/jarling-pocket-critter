// Lägger in nya översättningar i js/i18n/<id>.js från en JSON-fil { "<id>": { "<engelska>": "<översättning>" } }.
// Befintliga nycklar skrivs över, nya läggs sist. Filen skrivs om med samma form (export default { t: { … } }).
//   node tools/i18n-in.mjs tools/oversatt/u8.json
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const fil = process.argv[2];
if (!fil) { console.log('använd: node tools/i18n-in.mjs <fil.json>'); process.exit(1); }
const NY = JSON.parse(fs.readFileSync(fil, 'utf8'));
for (const [id, par] of Object.entries(NY)) {
  const jf = path.join(ROOT, 'js/i18n', id + '.js');
  const T = { ...((await import(pathToFileURL(jf).href + '?' + Date.now())).default?.t || {}) };
  let n = 0;
  for (const [en, s] of Object.entries(par)) { if (T[en] !== s) n++; T[en] = s; }
  fs.writeFileSync(jf, 'export default {\n  t: {\n' + Object.entries(T).map(([k, v]) => `    ${JSON.stringify(k)}: ${JSON.stringify(v)}`).join(',\n') + '\n  }\n};\n');
  console.log(`${id}: ${n} ändrade/nya`);
}
