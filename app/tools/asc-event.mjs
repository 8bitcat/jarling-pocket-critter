try { await import('file:///C:/GamesProjects/_lock/asc-vakt.mjs'); } catch { /* gemensam spärr för Apples timkvot, se APPSTORE-AUTOMATION.md */ }
// Händelser i App Store (In-App Events) för Jarling: Pocket Critter (pekar på Jarlings app sedan 2026-12-15; ingen händelse i 1.0) via API (kopierad från Frostline Anglers verktyg 2026-12-15, E5 i
// «Expandera Kitebell Tower»). Händelsen syns på produktsidan och i sökresultaten på engelska och svenska.
// Nyckeln (94H7H2CY53, App Manager) läses bara för att signera anropen – skrivs aldrig ut.
//   node app/tools/asc-event.mjs lage                                   händelserna och deras läge
//   node app/tools/asc-event.mjs skapa vinterveckan --start <ISO-tid>   skapa/uppdatera händelsen (slut 6 jan 2027, som vinterveckan i spelet)
//   node app/tools/asc-event.mjs bilder vinterveckan app/store/event/vinterveckan   kort.jpg (1920×1080) och sida.jpg (1080×1920)
//   node app/tools/asc-event.mjs skicka vinterveckan                    skicka händelsen till App Review (efter att 1.1 är godkänd)
import fs from 'fs';
import path from 'path';
import crypto from 'crypto';

const ISS = '08e19ca3-bbeb-4a09-8096-06f1e3eb6e4b', KID = '94H7H2CY53', APP = '6847475800';   // Jarling: Pocket Critter
const key = fs.readFileSync('C:/Users/palss/Downloads/AuthKey_94H7H2CY53.p8', 'utf8');
const b64 = (o) => Buffer.from(JSON.stringify(o)).toString('base64url');
function jwt() {
  const n = Math.floor(Date.now() / 1000);
  const h = b64({ alg: 'ES256', kid: KID, typ: 'JWT' }), p = b64({ iss: ISS, iat: n, exp: n + 1200, aud: 'appstoreconnect-v1' });
  return `${h}.${p}.${crypto.sign('sha256', Buffer.from(`${h}.${p}`), { key, dsaEncoding: 'ieee-p1363' }).toString('base64url')}`;
}
const API = 'https://api.appstoreconnect.apple.com';
async function call(method, p, body) {
  const r = await fetch(p.startsWith('http') ? p : API + p, { method, headers: { Authorization: `Bearer ${jwt()}`, 'Content-Type': 'application/json' }, body: body ? JSON.stringify(body) : undefined });
  const txt = await r.text();
  let j = null; try { j = JSON.parse(txt); } catch { /* tomt */ }
  if (!r.ok) { const e = new Error(`${method} ${p} → ${r.status}: ${txt.slice(0, 900)}`); e.status = r.status; throw e; }
  return j;
}
const get = (p) => call('GET', p);
async function alla(p) { const out = []; let next = p; while (next) { const j = await get(next); out.push(...(j.data || [])); next = j.links?.next || null; } return out; }
const steg = async (namn, fn) => { try { const r = await fn(); console.log(`✓ ${namn}${r ? ' – ' + r : ''}`); } catch (e) { console.log(`✗ ${namn}\n  ${e.message}`); process.exitCode = 1; } };

// appens språk i App Store Connect
const LOC = { sv: 'sv', en: 'en-US', de: 'de-DE', fr: 'fr-FR', es: 'es-ES', it: 'it', pt: 'pt-BR', nl: 'nl-NL', nb: 'no', da: 'da', fi: 'fi', pl: 'pl', tr: 'tr', id: 'id', cs: 'cs' };
const argv = process.argv.slice(2), opt = (k) => { const i = argv.indexOf('--' + k); return i >= 0 ? argv[i + 1] : null; };
const START = opt('start');
const plus = (iso, d) => new Date(new Date(iso).getTime() + d * 864e5).toISOString().replace('.000', '');
// text per språk: [namn ≤30, kort ≤50, lång ≤120] – Apple tillåter inga emojier. Namnet = spelets egen text (t('Fjorden öppnar')).
export const EVENTS = {
  vinterveckan: {
    ref: 'Vinterveckan (1.1)', lank: 'jarling://vinterveckan', badge: 'SPECIAL_EVENT', purpose: 'APPROPRIATE_FOR_ALL_USERS', priority: 'HIGH',
    publish: START, start: START, slut: '2027-01-06T22:59:00Z',
    text: {
      en: ['Winter Week', 'Snow in the jar, a Santa hat and a gift', 'Until 6 Jan: snow falls outside the jar, your Jarling wears a Santa hat and the daily gift brings the Snow globe jar.'],
      sv: ['Vinterveckan', 'Snö i burken, julmössa och en gåva', 'Till 6 jan: snön faller utanför burken, din Jarling bär julmössa och dagens gåva ger burktemat Snöglas.'],
      de: ['Winterwoche', 'Schnee im Glas, Mütze und ein Geschenk', 'Bis 6. Jan.: Schnee fällt vor dem Glas, dein Jarling trägt eine Weihnachtsmütze und es gibt das Glas Schneekugel.'],
      fr: ['Semaine d’hiver', 'Neige, bonnet de Noël et un cadeau', 'Jusqu’au 6 janv. : la neige tombe, ton Jarling porte un bonnet de Noël et le cadeau offre le bocal Boule à neige.'],
      es: ['Semana de invierno', 'Nieve, gorro navideño y un regalo', 'Hasta el 6 ene.: nieva fuera del tarro, tu Jarling lleva gorro navideño y el regalo trae el tarro Bola de nieve.'],
      it: ['Settimana d’inverno', 'Neve, berretto di Natale e un regalo', 'Fino al 6 gen: nevica fuori dal barattolo, il tuo Jarling porta il berretto e il regalo dà il barattolo Palla di neve.'],
      pt: ['Semana de inverno', 'Neve, gorro de Natal e um presente', 'Até 6 jan: neva fora do pote, seu Jarling usa gorro de Natal e o presente diário traz o pote Globo de neve.'],
      nl: ['Winterweek', 'Sneeuw, een kerstmuts en een cadeau', 'Tot 6 jan: sneeuw valt buiten de pot, je Jarling draagt een kerstmuts en het dagcadeau geeft de pot Sneeuwbol.'],
      nb: ['Vinteruka', 'Snø i krukka, nisselue og en gave', 'Til 6. jan.: snøen faller utenfor krukka, din Jarling har nisselue og dagens gave gir krukka Snøkule.'],
      da: ['Vinterugen', 'Sne i krukken, nissehue og en gave', 'Til 6. jan.: sneen falder uden for krukken, din Jarling har nissehue og dagens gave giver krukken Snekugle.'],
      fi: ['Talviviikko', 'Lunta, tonttulakki ja lahja', '6.1. asti: lunta sataa purkin ulkopuolella, Jarlingilla on tonttulakki ja päivän lahja tuo Lumipallo-purkin.'],
      pl: ['Zimowy tydzień', 'Śnieg, czapka Mikołaja i prezent', 'Do 6 sty: za słoikiem pada śnieg, twój Jarling nosi czapkę Mikołaja, a prezent daje słoik Śnieżna kula.'],
      tr: ['Kış Haftası', 'Kar, Noel şapkası ve bir hediye', '6 Ocak’a kadar: kavanozun dışında kar yağar, Jarling’in Noel şapkası takar ve hediye Kar küresi kavanozunu verir.'],
      id: ['Minggu Musim Dingin', 'Salju, topi Natal, dan hadiah', 'Sampai 6 Jan: salju turun di luar toples, Jarling-mu memakai topi Natal dan hadiah harian memberi toples Bola salju.'],
      cs: ['Zimní týden', 'Sníh, vánoční čepice a dárek', 'Do 6. 1.: za sklenicí padá sníh, tvůj Jarling nosí vánoční čepici a denní dárek přinese sklenici Sněžítko.'],
    },
  },
};
for (const [id, E] of Object.entries(EVENTS)) for (const [l, [a, b, c]] of Object.entries(E.text)) {
  if ([...a].length > 30 || [...b].length > 50 || [...c].length > 120) throw new Error(`${id} ${l}: för lång text (${[...a].length}/${[...b].length}/${[...c].length})`);
}
// inga emojier (Apple) och högst 31 dagar
for (const [id, E] of Object.entries(EVENTS)) {
  if (/\p{Extended_Pictographic}/u.test(JSON.stringify(E.text))) throw new Error(`${id}: emojier i texten`);
  if (E.start && (new Date(E.slut) - new Date(E.start)) / 864e5 > 31) throw new Error(`${id}: längre än 31 dagar`);
}
for (const [id, E] of Object.entries(EVENTS)) for (const [l, [n, k, lang]] of Object.entries(E.text)) {
  if ([...n].length > 30 || [...k].length > 50 || [...lang].length > 120) throw new Error(`${id} ${l}: ${[...n].length}/30 ${[...k].length}/50 ${[...lang].length}/120`);
}

const finns = async () => alla(`/v1/apps/${APP}/appEvents?limit=50`);
const [cmd, a1, a2] = argv;
if (cmd === 'lage') {
  for (const e of await finns()) {
    console.log(e.id, e.attributes.referenceName, e.attributes.eventState, e.attributes.badge);
    // bildernas läge per språk (COMPLETE = klar hos Apple)
    const lage = {};
    for (const l of await alla(`/v1/appEvents/${e.id}/localizations?limit=50`)) {
      for (const s of await alla(`/v1/appEventLocalizations/${l.id}/appEventScreenshots?limit=10`)) {
        const k = `${s.attributes.appEventAssetType} ${s.attributes.assetDeliveryState?.state}`;
        (lage[k] ||= []).push(l.attributes.locale);
      }
    }
    for (const [k, v] of Object.entries(lage)) console.log(`  ${k}: ${v.length} (${v.join(' ')})`);
  }
}
if (cmd === 'skapa') {
  // bara länderna där appen finns (Kina m.fl. är otillgängliga och ska inte få händelsen heller)
  const tillg = (await get(`/v1/apps/${APP}/appAvailabilityV2`)).data;
  const terr = (await alla(`/v2/appAvailabilities/${tillg.id}/territoryAvailabilities?limit=200&include=territory`))
    .filter((t) => t.attributes.available).map((t) => t.relationships?.territory?.data?.id).filter(Boolean);
  if (terr.length < 10) throw new Error(`för få länder (${terr.length}) – kolla tillgängligheten`);
  console.log(`länder: ${terr.length}${terr.includes('CHN') ? ' (MED Kina)' : ' (utan Kina)'}`);
  const har = await finns();
  if (a1 && !EVENTS[a1]) throw new Error(`okänd händelse: ${a1}`);
  if (!START) throw new Error('ange --start <ISO-tid>, t.ex. --start 2027-01-12T08:00:00Z (dagen 1.1 är ute)');
  for (const [id, E] of Object.entries(EVENTS).filter(([id]) => !a1 || id === a1)) {
    let ev = har.find((x) => x.attributes.referenceName === E.ref);
    const attrs = { referenceName: E.ref, deepLink: E.lank, badge: E.badge, primaryLocale: 'en-US', priority: E.priority, purpose: E.purpose, purchaseRequirement: 'NO_COST_ASSOCIATED',
      territorySchedules: [{ territories: terr, publishStart: E.publish, eventStart: E.start, eventEnd: E.slut }] };
    await steg(`händelse ${id}`, async () => {
      if (ev) { await call('PATCH', `/v1/appEvents/${ev.id}`, { data: { type: 'appEvents', id: ev.id, attributes: attrs } }); return `uppdaterad ${ev.id}`; }
      ev = (await call('POST', '/v1/appEvents', { data: { type: 'appEvents', attributes: attrs, relationships: { app: { data: { type: 'apps', id: APP } } } } })).data;
      return `skapad ${ev.id}`;
    });
    if (!ev) continue;
    const lok = await alla(`/v1/appEvents/${ev.id}/localizations?limit=50`);
    for (const [l, [name, shortDescription, longDescription]] of Object.entries(E.text)) {
      const locale = LOC[l], f = lok.find((x) => x.attributes.locale === locale);
      await steg(`  ${id} ${locale}`, async () => {
        if (f) { await call('PATCH', `/v1/appEventLocalizations/${f.id}`, { data: { type: 'appEventLocalizations', id: f.id, attributes: { name, shortDescription, longDescription } } }); return 'uppdaterad'; }
        await call('POST', '/v1/appEventLocalizations', { data: { type: 'appEventLocalizations', attributes: { locale, name, shortDescription, longDescription }, relationships: { appEvent: { data: { type: 'appEvents', id: ev.id } } } } });
        return 'ny';
      });
    }
  }
}
if (cmd === 'bilder') {
  const E = EVENTS[a1], mapp = a2;
  const ev = (await finns()).find((x) => x.attributes.referenceName === E?.ref);
  if (!ev) throw new Error('händelsen finns inte – kör skapa först');
  const lok = await alla(`/v1/appEvents/${ev.id}/localizations?limit=50`);
  for (const l of lok) {
    for (const [typ, fil] of [['EVENT_CARD', 'kort.jpg'], ['EVENT_DETAILS_PAGE', 'sida.jpg']]) {
      const loc = l.attributes.locale, egen = path.join(mapp, loc, fil), fall = path.join(mapp, fil);
      const f = fs.existsSync(egen) ? egen : fall;
      await steg(`  ${a1} ${loc} ${typ}`, async () => {
        const gamla = await alla(`/v1/appEventLocalizations/${l.id}/appEventScreenshots?limit=10`);
        for (const g of gamla.filter((x) => x.attributes.appEventAssetType === typ)) await call('DELETE', `/v1/appEventScreenshots/${g.id}`);
        const buf = fs.readFileSync(f);
        const res = (await call('POST', '/v1/appEventScreenshots', { data: { type: 'appEventScreenshots', attributes: { fileName: path.basename(f), fileSize: buf.length, appEventAssetType: typ }, relationships: { appEventLocalization: { data: { type: 'appEventLocalizations', id: l.id } } } } })).data;
        for (const op of res.attributes.uploadOperations) {
          const h = Object.fromEntries(op.requestHeaders.map((x) => [x.name, x.value]));
          const r = await fetch(op.url, { method: op.method, headers: h, body: buf.subarray(op.offset, op.offset + op.length) });
          if (!r.ok) throw new Error(`uppladdning ${r.status}`);
        }
        await call('PATCH', `/v1/appEventScreenshots/${res.id}`, { data: { type: 'appEventScreenshots', id: res.id, attributes: { uploaded: true } } });
        return path.relative(mapp, f);
      });
    }
  }
}
if (cmd === 'skicka') {
  const E = EVENTS[a1];
  const ev = (await finns()).find((x) => x.attributes.referenceName === E?.ref);
  if (!ev) throw new Error('händelsen finns inte');
  await steg(`${a1} → App Review`, async () => {
    // ett öppet inskick återanvänds (tomma inskick går inte att avbryta, och Apple tillåter bara ett öppet åt gången)
    const oppet = (await get(`/v1/reviewSubmissions?filter[app]=${APP}&filter[state]=READY_FOR_REVIEW&limit=5`)).data[0];
    const sub = oppet ? { data: oppet } : await call('POST', '/v1/reviewSubmissions', { data: { type: 'reviewSubmissions', attributes: { platform: 'IOS' }, relationships: { app: { data: { type: 'apps', id: APP } } } } });
    await call('POST', '/v1/reviewSubmissionItems', { data: { type: 'reviewSubmissionItems', relationships: { reviewSubmission: { data: { type: 'reviewSubmissions', id: sub.data.id } }, appEvent: { data: { type: 'appEvents', id: ev.id } } } } });
    await call('PATCH', `/v1/reviewSubmissions/${sub.data.id}`, { data: { type: 'reviewSubmissions', id: sub.data.id, attributes: { submitted: true } } });
    return `inskickad (${sub.data.id})`;
  });
}
