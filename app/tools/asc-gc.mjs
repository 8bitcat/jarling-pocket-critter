try { await import('file:///C:/GamesProjects/_lock/asc-vakt.mjs'); } catch { /* gemensam spärr för Apples timkvot, se APPSTORE-AUTOMATION.md */ }
// Game Center i App Store Connect: topplistor och prestationer, med språk och bilder. JARLING HAR INGET GAME CENTER I 1.0
// (beslut 2026-12-15) – verktyget är kvar från förlagan Kitebell Tower och pekar på Jarlings app, men js/data.js har
// inga ACH/BOARDS för Jarling än. Kör det inte förrän spelet har prestationer och App ID:t har GAME_CENTER.
// Innehållet läses ur js/data.js (ACH, BOARDS), samma som spelet rapporterar via js/gamecenter.js
// (GameCenterPlugin.swift). Nyckelfilen läses bara här för att signera anropen – den skrivs aldrig ut.
// Verktyget skickar aldrig in något: topplistorna och prestationerna följer med appversionen.
//   node app/tools/asc-gc.mjs lista            vad som finns
//   node app/tools/asc-gc.mjs allt             skapa det som saknas (gameCenterDetail, topplistor, prestationer, språk)
//   node app/tools/asc-gc.mjs bilder <mapp>    prestationsbilder <mapp>/kb_<id>.png (512×512 eller 1024×1024) på alla språk
//   node app/tools/asc-gc.mjs version <x.y>    koppla Game Center till appversionen (gameCenterAppVersions)
import fs from 'fs';
import crypto from 'crypto';
import path from 'path';
import { fileURLToPath } from 'url';
import { ACH, BOARDS } from '../../js/data.js';

const ISS = '08e19ca3-bbeb-4a09-8096-06f1e3eb6e4b', KID = '94H7H2CY53', APP = '6847475800';   // Jarling: Pocket Critter
const KEYFILE = 'C:/Users/palss/Downloads/AuthKey_94H7H2CY53.p8';
const key = fs.readFileSync(KEYFILE, 'utf8');
const b64 = (o) => Buffer.from(typeof o === 'string' ? o : JSON.stringify(o)).toString('base64url');
function jwt() {
  const now = Math.floor(Date.now() / 1000);
  const h = b64({ alg: 'ES256', kid: KID, typ: 'JWT' }), p = b64({ iss: ISS, iat: now - 60, exp: now + 1140, aud: 'appstoreconnect-v1' });
  return `${h}.${p}.${crypto.sign('sha256', Buffer.from(`${h}.${p}`), { key, dsaEncoding: 'ieee-p1363' }).toString('base64url')}`;
}
const API = 'https://api.appstoreconnect.apple.com';
async function call(method, p, body) {
  for (let n = 0; ; n++) {
    const r = await fetch(p.startsWith('http') ? p : API + p, { method, headers: { Authorization: `Bearer ${jwt()}`, 'Content-Type': 'application/json' }, body: body ? JSON.stringify(body) : undefined });
    const txt = await r.text();
    if (r.status === 429 && n < 8) { const w = 60 + 30 * n; console.log(`(429, väntar ${w} s)`); await new Promise((res) => setTimeout(res, w * 1000)); continue; }
    let j = null; try { j = JSON.parse(txt); } catch { /* tomt svar */ }
    if (!r.ok) { const e = new Error(`${method} ${p} → ${r.status}: ${txt.slice(0, 700)}`); e.status = r.status; throw e; }
    return j;
  }
}
async function alla(p) { const out = []; let next = p; while (next) { const j = await call('GET', next); out.push(...(j.data || [])); next = j.links?.next || null; } return out; }
const tyst404 = (pr) => pr.catch((e) => { if (e.status === 404) return null; throw e; });
const rel = (type, id) => ({ data: { type, id } });

// språken: engelska och svenska ur js/data.js, de 13 övriga ur app/store/sprak/<id>.json (tavlor, ach)
const SPRAK = { 'en-US': 0, sv: 1 };
const BUTIK = { de: 'de-DE', fr: 'fr-FR', es: 'es-ES', it: 'it', pt: 'pt-BR', nl: 'nl-NL', nb: 'no', da: 'da', fi: 'fi', pl: 'pl', tr: 'tr', id: 'id', cs: 'cs' };
const OVR = {};
for (const [id, loc] of Object.entries(BUTIK)) {
  const f = path.join(path.dirname(fileURLToPath(import.meta.url)), '..', 'store', 'sprak', id + '.json');
  if (fs.existsSync(f)) OVR[loc] = JSON.parse(fs.readFileSync(f, 'utf8'));
}
const LOCS = [...Object.keys(SPRAK), ...Object.keys(OVR)];
const TAVLOR = [
  { id: BOARDS.vaningar, ref: 'Highest floor', namn: ['Highest floor', 'Högsta våningen'], suffix: [' floors', ' våningar'], ett: [' floor', ' våning'] },
  { id: BOARDS.dagens, ref: "Today's tower", namn: ["Today's tower", 'Dagens torn'], suffix: [' m', ' m'], ett: [' m', ' m'] },
];
const POANG = ACH.reduce((s, a) => s + a.p, 0);
if (POANG > 1000 || ACH.some((a) => a.p > 100)) throw new Error(`prestationspoängen: ${POANG}/1000, högst 100 per prestation`);

async function detalj(skapa) {
  const d = await tyst404(call('GET', `/v1/apps/${APP}/gameCenterDetail`));
  if (d?.data) return d.data;
  if (!skapa) return null;
  const n = (await call('POST', '/v1/gameCenterDetails', { data: { type: 'gameCenterDetails', relationships: { app: rel('apps', APP) } } })).data;
  console.log(`+ Game Center påslaget för appen (${n.id})`);
  return n;
}

const cmd = process.argv[2] || 'lista';
const gc = await detalj(cmd === 'allt');
if (!gc) { console.log('Game Center är inte påslaget än: kör allt'); process.exit(0); }
const tavlor = () => alla(`/v1/gameCenterDetails/${gc.id}/gameCenterLeaderboards?limit=200`);
const prest = () => alla(`/v1/gameCenterDetails/${gc.id}/gameCenterAchievements?limit=200`);

if (cmd === 'lista') {
  for (const t of await tavlor()) {
    const loc = await alla(`/v1/gameCenterLeaderboards/${t.id}/localizations`);
    console.log('topplista', t.attributes.vendorIdentifier, t.attributes.submissionType, t.attributes.scoreSortType, loc.map((l) => `${l.attributes.locale}:${l.attributes.name}`).join(' | '));
  }
  for (const a of await prest()) {
    const loc = await alla(`/v1/gameCenterAchievements/${a.id}/localizations`);
    const bilder = [];
    for (const l of loc) { const b = await tyst404(call('GET', `/v1/gameCenterAchievementLocalizations/${l.id}/gameCenterAchievementImage`)); bilder.push(b?.data ? b.data.attributes.assetDeliveryState?.state || 'finns' : '–'); }
    console.log('prestation', a.attributes.vendorIdentifier, a.attributes.points, 'p', loc.map((l) => l.attributes.locale).join(' '), 'bilder:', bilder.join(' '));
  }
}

if (cmd === 'allt') {
  // topplistorna: heltal, bästa resultatet räknas, högst först
  const har = await tavlor();
  for (const T of TAVLOR) {
    let t = har.find((x) => x.attributes.vendorIdentifier === T.id);
    if (!t) {
      t = (await call('POST', '/v1/gameCenterLeaderboards', { data: { type: 'gameCenterLeaderboards', attributes: { referenceName: T.ref, vendorIdentifier: T.id, defaultFormatter: 'INTEGER', submissionType: 'BEST_SCORE', scoreSortType: 'DESC' }, relationships: { gameCenterDetail: rel('gameCenterDetails', gc.id) } } })).data;
      console.log(`+ topplista ${T.id} (${t.id})`);
    } else console.log(`✓ topplista ${T.id}`);
    const loc = await alla(`/v1/gameCenterLeaderboards/${t.id}/localizations`);
    for (const locale of LOCS) {
      if (loc.some((l) => l.attributes.locale === locale)) continue;
      const i = SPRAK[locale];
      const [name, formatterSuffix, formatterSuffixSingular] = i !== undefined ? [T.namn[i], T.suffix[i], T.ett[i]] : OVR[locale].tavlor[T.id];
      await call('POST', '/v1/gameCenterLeaderboardLocalizations', { data: { type: 'gameCenterLeaderboardLocalizations', attributes: { locale, name, formatterSuffix, formatterSuffixSingular }, relationships: { gameCenterLeaderboard: rel('gameCenterLeaderboards', t.id) } } });
      console.log(`  + ${locale}: ${name}`);
    }
  }
  // prestationerna: kb_<id>, poängen ur ACH, syns innan de klarats, går inte att ta igen
  const harA = await prest();
  for (const A of ACH) {
    const vid = 'kb_' + A.id;
    let a = harA.find((x) => x.attributes.vendorIdentifier === vid);
    if (!a) {
      a = (await call('POST', '/v1/gameCenterAchievements', { data: { type: 'gameCenterAchievements', attributes: { referenceName: A.name[0], vendorIdentifier: vid, points: A.p, showBeforeEarned: true, repeatable: false }, relationships: { gameCenterDetail: rel('gameCenterDetails', gc.id) } } })).data;
      console.log(`+ prestation ${vid} ${A.p} p (${a.id})`);
    } else console.log(`✓ prestation ${vid}`);
    const loc = await alla(`/v1/gameCenterAchievements/${a.id}/localizations`);
    for (const locale of LOCS) {
      if (loc.some((l) => l.attributes.locale === locale)) continue;
      const i = SPRAK[locale];
      const [name, fore, klar] = i !== undefined
        ? [A.name[i], A.how[i], i ? `Klart: ${A.how[1].replace(/\.$/, '').toLowerCase()}.` : `Done: ${A.how[0].replace(/\.$/, '').toLowerCase()}.`]
        : OVR[locale].ach[A.id];
      await call('POST', '/v1/gameCenterAchievementLocalizations', { data: { type: 'gameCenterAchievementLocalizations', attributes: { locale, name, beforeEarnedDescription: fore, afterEarnedDescription: klar }, relationships: { gameCenterAchievement: rel('gameCenterAchievements', a.id) } } });
      console.log(`  + ${locale}: ${name}`);
    }
  }
  console.log(`poäng totalt: ${POANG}/1000`);
}

// Laddar upp en bild till en prestations språk och väntar på COMPLETE.
async function laddaUpp(locId, fil) {
  const buf = fs.readFileSync(fil), fileName = path.basename(fil);
  const r = await call('POST', '/v1/gameCenterAchievementImages', { data: { type: 'gameCenterAchievementImages', attributes: { fileName, fileSize: buf.length }, relationships: { gameCenterAchievementLocalization: rel('gameCenterAchievementLocalizations', locId) } } });
  for (const op of r.data.attributes.uploadOperations) {
    const h = {}; for (const x of op.requestHeaders) h[x.name] = x.value;
    const u = await fetch(op.url, { method: op.method, headers: h, body: buf.subarray(op.offset, op.offset + op.length) });
    if (!u.ok) throw new Error(`uppladdningen: ${u.status} ${await u.text()}`);
  }
  await call('PATCH', `/v1/gameCenterAchievementImages/${r.data.id}`, { data: { type: 'gameCenterAchievementImages', id: r.data.id, attributes: { uploaded: true } } });
  for (let i = 0; i < 20; i++) {
    await new Promise((res) => setTimeout(res, 3000));
    const st = (await call('GET', `/v1/gameCenterAchievementImages/${r.data.id}`)).data.attributes.assetDeliveryState;
    if (st?.state === 'COMPLETE') return 'COMPLETE';
    if (st?.state === 'FAILED') return 'FAILED ' + JSON.stringify(st.errors);
  }
  return 'väntar fortfarande';
}

if (cmd === 'bilder') {
  const mapp = process.argv[3];
  if (!mapp || !fs.existsSync(mapp)) throw new Error('ange mappen: node app/tools/asc-gc.mjs bilder <mapp med kb_<id>.png>');
  for (const a of await prest()) {
    const fil = path.join(mapp, a.attributes.vendorIdentifier + '.png');
    if (!fs.existsSync(fil)) { console.log(`– ingen bild för ${a.attributes.vendorIdentifier}`); continue; }
    for (const l of await alla(`/v1/gameCenterAchievements/${a.id}/localizations`)) {
      const b = await tyst404(call('GET', `/v1/gameCenterAchievementLocalizations/${l.id}/gameCenterAchievementImage`));
      if (b?.data) { if (process.argv[4] !== '--byt') continue; await call('DELETE', `/v1/gameCenterAchievementImages/${b.data.id}`); }
      console.log(`${a.attributes.vendorIdentifier} ${l.attributes.locale}:`, await laddaUpp(l.id, fil));
    }
  }
}

if (cmd === 'version') {
  const v = process.argv[3];
  const vers = await alla(`/v1/apps/${APP}/appStoreVersions?filter[platform]=IOS&filter[versionString]=${v}`);
  if (!vers.length) throw new Error(`ingen appversion ${v}`);
  const kopplad = await tyst404(call('GET', `/v1/appStoreVersions/${vers[0].id}/gameCenterAppVersion`));
  if (kopplad?.data) console.log(`✓ Game Center redan kopplat till ${v}`);
  else {
    await call('POST', '/v1/gameCenterAppVersions', { data: { type: 'gameCenterAppVersions', relationships: { appStoreVersion: rel('appStoreVersions', vers[0].id) } } });
    console.log(`+ Game Center kopplat till ${v}`);
  }
}
