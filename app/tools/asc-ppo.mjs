// p10: ikontestet i App Store (Product Page Optimization) – dagens ikon (AppIcon) mot AppIconNara (Jarlingen fyller rutan).
// Den alternativa ikonen ligger i binären sedan 1.2 (bygge 4). Testet skapas, får en behandling med ikonen och skickas till
// App Review för sig (behandlingar granskas innan testet kan starta). Starta när granskningen är klar.
//   node app/tools/asc-ppo.mjs koll       visa testerna och deras läge
//   node app/tools/asc-ppo.mjs skapa      skapa testet + behandlingen (gör inget om det redan finns)
//   node app/tools/asc-ppo.mjs skicka     skicka testet till App Review
//   node app/tools/asc-ppo.mjs starta     starta testet (när det är godkänt)
import fs from 'fs';
import crypto from 'crypto';

const ISS = '08e19ca3-bbeb-4a09-8096-06f1e3eb6e4b', KID = '94H7H2CY53';
const key = fs.readFileSync('C:/Users/palss/Downloads/AuthKey_94H7H2CY53.p8', 'utf8');
const BUNDLE = 'io.eightbitcat.jarling', NAMN = 'Ikon: Jarlingen nära', IKON = 'AppIconNara';
const b64 = (o) => Buffer.from(typeof o === 'string' ? o : JSON.stringify(o)).toString('base64url');
function jwt() {
  const now = Math.floor(Date.now() / 1000);
  const h = b64({ alg: 'ES256', kid: KID, typ: 'JWT' }), p = b64({ iss: ISS, iat: now - 60, exp: now + 1140, aud: 'appstoreconnect-v1' });
  return `${h}.${p}.${crypto.sign('sha256', Buffer.from(`${h}.${p}`), { key, dsaEncoding: 'ieee-p1363' }).toString('base64url')}`;
}
async function call(method, p, body) {
  const r = await fetch('https://api.appstoreconnect.apple.com' + p, { method, headers: { Authorization: `Bearer ${jwt()}`, 'Content-Type': 'application/json' }, body: body ? JSON.stringify(body) : undefined });
  const t = await r.text(); let j = null; try { j = JSON.parse(t); } catch { /* tomt */ }
  if (!r.ok) throw new Error(`${method} ${p} → ${r.status}: ${t.slice(0, 900)}`);
  return j;
}
const rel = (type, id) => ({ data: { type, id } });
const app = (await call('GET', `/v1/apps?filter[bundleId]=${BUNDLE}`)).data[0];
const tester = async () => (await call('GET', `/v1/apps/${app.id}/appStoreVersionExperimentsV2?limit=50`)).data || [];
const vart = async () => (await tester()).find((e) => e.attributes.name === NAMN);

const cmd = process.argv[2] || 'koll';
if (cmd === 'koll') {
  const vs = (await call('GET', `/v1/apps/${app.id}/appStoreVersions?filter[platform]=IOS&limit=5`)).data || [];
  console.log('versioner: ' + vs.map((v) => `${v.attributes.versionString} ${v.attributes.appStoreState}`).join(' | '));
  for (const e of await tester()) {
    const tr = (await call('GET', `/v2/appStoreVersionExperiments/${e.id}/appStoreVersionExperimentTreatments`)).data || [];
    console.log(`${e.id} «${e.attributes.name}» ${e.attributes.state} trafik ${e.attributes.trafficProportion} % start ${e.attributes.startDate || '–'} | ${tr.map((t) => `${t.attributes.name}: ${t.attributes.appIconName}`).join(', ')}`);
  }
} else if (cmd === 'skapa') {
  let e = await vart();
  if (!e) {
    e = (await call('POST', '/v2/appStoreVersionExperiments', { data: { type: 'appStoreVersionExperiments', attributes: { name: NAMN, platform: 'IOS', trafficProportion: 50 }, relationships: { app: rel('apps', app.id) } } })).data;
    console.log(`✓ test skapat: ${e.id}`);
  } else console.log(`= testet finns: ${e.id} (${e.attributes.state})`);
  const tr = (await call('GET', `/v2/appStoreVersionExperiments/${e.id}/appStoreVersionExperimentTreatments`)).data || [];
  if (!tr.some((t) => t.attributes.appIconName === IKON)) {
    const t = (await call('POST', '/v1/appStoreVersionExperimentTreatments', { data: { type: 'appStoreVersionExperimentTreatments', attributes: { name: 'Jarlingen nära', appIconName: IKON }, relationships: { appStoreVersionExperimentV2: rel('appStoreVersionExperiments', e.id) } } })).data;
    console.log(`✓ behandling: ${t.id} ikon ${IKON}`);
  } else console.log(`= behandlingen med ${IKON} finns`);
} else if (cmd === 'skicka') {
  const e = await vart(); if (!e) throw new Error('inget test – kör skapa');
  const s = (await call('POST', '/v1/reviewSubmissions', { data: { type: 'reviewSubmissions', attributes: { platform: 'IOS' }, relationships: { app: rel('apps', app.id) } } })).data;
  await call('POST', '/v1/reviewSubmissionItems', { data: { type: 'reviewSubmissionItems', relationships: { reviewSubmission: rel('reviewSubmissions', s.id), appStoreVersionExperimentV2: rel('appStoreVersionExperiments', e.id) } } });
  await call('PATCH', `/v1/reviewSubmissions/${s.id}`, { data: { type: 'reviewSubmissions', id: s.id, attributes: { submitted: true } } });
  console.log(`✓ testet inskickat till App Review: ${s.id}`);
} else if (cmd === 'starta') {
  const e = await vart(); if (!e) throw new Error('inget test – kör skapa');
  await call('PATCH', `/v2/appStoreVersionExperiments/${e.id}`, { data: { type: 'appStoreVersionExperiments', id: e.id, attributes: { started: true } } });
  console.log(`✓ testet startat: ${e.id}`);
} else console.log('kommandon: koll | skapa | skicka | starta');
