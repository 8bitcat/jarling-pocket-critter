// Jarling: Pocket Critter – servern (Cloudflare Worker + en SQLite-Durable Object med eget alarm, gratisnivån).
// Kompisar via sexsiffrig kod, burkbilder att besöka, presenter till kompisar (med push) och kom tillbaka-push.
// Inget konto, ingen inloggning. Hela kontraktet står i README.md. Kort:
//   POST /reg       {id, namn, sprak, tz, token?, rang?, streak?, burk?}    → {kod}
//   POST /van       {id, kod}                                               → {ok, vanner} | {ok:false, fel:'kod'|'egen'|'full'|'id'}
//   POST /van/bort  {id, kod}                                               → {ok}
//   GET  /vanner?id=&dag=                                                   → {kod, vanner:[{kod, namn, rang, streak, idag, inne, burk, gav}]}
//   POST /present   {id, kod, sak, dag}                                     → {ok:true} | {ok:false, fel:'id'|'kod'|'van'|'idag'|'sak'}
//   GET  /presenter?id=                                                     → {presenter:[{fran, sak, t}]}  (markeras levererade)
//   POST /dag       {id, dag, stjarnor, tips, ledtradar, streak, rang}      → {ok}   (+ push till kompisarna; används inte i 1.0)
//   POST /bort      {id}                                                    → {ok}   (tar bort allt om installationen)
//   GET  /v/<kod>   landningssida för en delad kompislänk          GET /   → en rad text
//   POST /test/skicka {nyckel, token} · POST /test/tillbaka {nyckel, nu, koder:[]}   (bara med TEST_NYCKEL)
// Lagras: id, kod, smeknamn, språk, tidszon, pushkod, rang, streak, burkbilden, dagens resultat, presenterna (14 dagar)
// och när appen senast hördes av. Hemligheter: APNS_KEY (Apples .p8), TEST_NYCKEL. Variabler: TEAM_ID, APNS_KEY_ID, TOPIC.
import { DurableObject } from 'cloudflare:workers';

const APPSTORE = 'https://apps.apple.com/app/id6847475800';
const TILLATNA = new Set(['capacitor://localhost', 'https://jarling.8bitcat.io']);
const LOKALT = /^http:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/; // utveckling i webbläsaren
function cors(req) {
  const o = req.headers.get('origin') || '';
  const h = { 'access-control-allow-methods': 'GET, POST, OPTIONS', 'access-control-allow-headers': 'content-type', 'access-control-max-age': '86400', vary: 'origin' };
  if (TILLATNA.has(o) || LOKALT.test(o)) h['access-control-allow-origin'] = o;
  return h;
}

const ID_RE = /^[0-9A-Za-z-]{16,64}$/;
const KOD_RE = /^[0-9]{6}$/;
const TOKEN_RE = /^[0-9a-f]{64,200}$/i;
const DAG_RE = /^\d{4}-\d{2}-\d{2}$/;
const MIN = 60e3, H = 3600e3, DAG = 24 * H;
const MAX_VANNER = 30, INNE = 5 * MIN;
const TB1 = 3 * DAG, TB2 = 7 * DAG, GLOM = 180 * DAG;
const PER_VARV = 40; // gratisnivån: högst 50 utgående anrop per körning
const SAKER = ['eldfluga', 'bar', 'glimmer'];
const PRESENT_LIV = 14 * DAG, MAX_PRESENTER = 20, PRESENTPUSH_PER_DAG = 3;

const TITEL = 'Jarling';
// presentpushen: {namn} hälsade på och lämnade en sak. Böjningen av saken står i texten, så varje språk får egna meningar.
const PRESENT = {
  en: { _: (n, s) => `${n} visited your Jarling and left ${s}`, eldfluga: 'a firefly 🪲', bar: 'a light-berry 🫐', glimmer: 'a little glimmer ✨' },
  sv: { _: (n, s) => `${n} hälsade på din Jarling och lämnade ${s}`, eldfluga: 'en eldfluga 🪲', bar: 'ett ljusbär 🫐', glimmer: 'lite glimmer ✨' },
  de: { _: (n, s) => `${n} hat deinen Jarling besucht und ${s} dagelassen`, eldfluga: 'ein Glühwürmchen 🪲', bar: 'eine Lichtbeere 🫐', glimmer: 'ein bisschen Glimmer ✨' },
  fr: { _: (n, s) => `${n} est passé voir ton Jarling et a laissé ${s}`, eldfluga: 'une luciole 🪲', bar: 'une baie de lumière 🫐', glimmer: 'quelques éclats ✨' },
  es: { _: (n, s) => `${n} visitó a tu Jarling y dejó ${s}`, eldfluga: 'una luciérnaga 🪲', bar: 'una baya de luz 🫐', glimmer: 'un pequeño destello ✨' },
  it: { _: (n, s) => `${n} ha fatto visita al tuo Jarling e ha lasciato ${s}`, eldfluga: 'una lucciola 🪲', bar: 'una bacca di luce 🫐', glimmer: 'un piccolo luccichio ✨' },
  pt: { _: (n, s) => `${n} visitou seu Jarling e deixou ${s}`, eldfluga: 'um vaga-lume 🪲', bar: 'uma baga de luz 🫐', glimmer: 'um pequeno brilho ✨' },
  nl: { _: (n, s) => `${n} kwam langs bij je Jarling en liet ${s} achter`, eldfluga: 'een vuurvliegje 🪲', bar: 'een lichtbes 🫐', glimmer: 'een beetje glinster ✨' },
  nb: { _: (n, s) => `${n} besøkte Jarlingen din og la igjen ${s}`, eldfluga: 'en ildflue 🪲', bar: 'et lysbær 🫐', glimmer: 'litt glimmer ✨' },
  da: { _: (n, s) => `${n} besøgte din Jarling og efterlod ${s}`, eldfluga: 'en ildflue 🪲', bar: 'et lysbær 🫐', glimmer: 'lidt glimmer ✨' },
  fi: { _: (n, s) => `${n} kävi Jarlingisi luona ja jätti ${s}`, eldfluga: 'tulikärpäsen 🪲', bar: 'valomarjan 🫐', glimmer: 'pienen kimalluksen ✨' },
  pl: { _: (n, s) => `${n} wpada do Twojego Jarlinga i zostawia ${s}`, eldfluga: 'świetlika 🪲', bar: 'świetlistą jagodę 🫐', glimmer: 'odrobinę blasku ✨' },
  tr: { _: (n, s) => `${n} Jarling'ini ziyaret etti ve ${s} bıraktı`, eldfluga: 'bir ateş böceği 🪲', bar: 'bir ışık meyvesi 🫐', glimmer: 'küçük bir parıltı ✨' },
  id: { _: (n, s) => `${n} mengunjungi Jarling-mu dan meninggalkan ${s}`, eldfluga: 'seekor kunang-kunang 🪲', bar: 'sebutir buah cahaya 🫐', glimmer: 'sedikit kilau ✨' },
  cs: { _: (n, s) => `${n} se zastavuje u tvého Jarlinga a nechává ti ${s}`, eldfluga: 'světlušku 🪲', bar: 'světelnou bobuli 🫐', glimmer: 'trochu třpytu ✨' },
};
const TEXT = {
  van: {
    en: (n) => `${n} cared for their Jarling today – how is yours?`,
    sv: (n) => `${n} har tagit hand om sin Jarling i dag – hur mår din?`,
    de: (n) => `${n} hat sich heute um seinen Jarling gekümmert – wie geht es deinem?`,
    fr: (n) => `${n} s'est occupé de son Jarling aujourd'hui – et le tien, comment va-t-il ?`,
    es: (n) => `${n} cuidó hoy de su Jarling. ¿Cómo está el tuyo?`,
    it: (n) => `${n} si è preso cura del suo Jarling oggi. Come sta il tuo?`,
    pt: (n) => `${n} cuidou do Jarling hoje. Como está o seu?`,
    nl: (n) => `${n} heeft vandaag voor zijn Jarling gezorgd – hoe gaat het met de jouwe?`,
    nb: (n) => `${n} har stelt Jarlingen sin i dag – hvordan har din det?`,
    da: (n) => `${n} har passet sin Jarling i dag – hvordan har din det?`,
    fi: (n) => `${n} hoiti Jarlingiaan tänään – miten sinun Jarlingisi voi?`,
    pl: (n) => `${n} dba dziś o swojego Jarlinga. Jak się miewa Twój?`,
    tr: (n) => `${n} bugün Jarling'ine baktı. Seninki nasıl?`,
    id: (n) => `${n} merawat Jarling-nya hari ini. Bagaimana kabar Jarling-mu?`,
    cs: (n) => `${n} se dnes stará o svého Jarlinga. Jak se má ten tvůj?`,
  },
  // kom tillbaka efter 3 dagar
  tillbaka: {
    en: () => 'Your Jarling misses you – it has a new wish today.',
    sv: () => 'Din Jarling saknar dig – den har en ny önskan i dag.',
    de: () => 'Dein Jarling vermisst dich – er hat heute einen neuen Wunsch.',
    fr: () => 'Ton Jarling s\'ennuie de toi – il a un nouveau souhait aujourd\'hui.',
    es: () => 'Tu Jarling te echa de menos: hoy tiene un deseo nuevo.',
    it: () => 'Il tuo Jarling sente la tua mancanza: oggi ha un nuovo desiderio.',
    pt: () => 'Seu Jarling está com saudade: hoje ele tem um novo desejo.',
    nl: () => 'Je Jarling mist je – hij heeft vandaag een nieuwe wens.',
    nb: () => 'Jarlingen din savner deg – den har et nytt ønske i dag.',
    da: () => 'Din Jarling savner dig – den har et nyt ønske i dag.',
    fi: () => 'Jarlingisi ikävöi sinua – sillä on tänään uusi toive.',
    pl: () => 'Twój Jarling tęskni za Tobą – ma dziś nowe życzenie.',
    tr: () => 'Jarling\'in seni özledi; bugün yeni bir dileği var.',
    id: () => 'Jarling-mu merindukanmu – hari ini ia punya keinginan baru.',
    cs: () => 'Tvůj Jarling se po tobě stýská – dnes má nové přání.',
  },
  // kom tillbaka efter 7 dagar (den sista)
  tillbaka2: {
    en: () => 'Your Jarling is pressing its nose to the glass. Come and say hello?',
    sv: () => 'Din Jarling trycker nosen mot glaset. Kom och säg hej?',
    de: () => 'Dein Jarling drückt die Nase ans Glas. Kommst du Hallo sagen?',
    fr: () => 'Ton Jarling colle son nez contre la vitre. Tu viens lui dire bonjour ?',
    es: () => 'Tu Jarling pega la nariz al cristal. ¿Vienes a saludarlo?',
    it: () => 'Il tuo Jarling preme il naso contro il vetro. Vieni a salutarlo?',
    pt: () => 'Seu Jarling está com o nariz colado no vidro. Vem dizer oi?',
    nl: () => 'Je Jarling drukt zijn neus tegen het glas. Kom je even hallo zeggen?',
    nb: () => 'Jarlingen din trykker nesen mot glasset. Kommer du og sier hei?',
    da: () => 'Din Jarling trykker næsen mod glasset. Kommer du og siger hej?',
    fi: () => 'Jarlingisi painaa nenänsä lasia vasten. Tulisitko sanomaan hei?',
    pl: () => 'Twój Jarling przyciska nosek do szkła. Wpadniesz się przywitać?',
    tr: () => 'Jarling\'in burnunu cama dayamış. Gelip merhaba der misin?',
    id: () => 'Jarling-mu menempelkan hidungnya ke kaca. Mampir dan sapa dia?',
    cs: () => 'Tvůj Jarling tiskne nos ke sklu. Přijdeš ho pozdravit?',
  },
};
const text = (typ, sprak, ...a) => (TEXT[typ][sprak] || TEXT[typ].en)(...a);
const presentText = (sprak, namn, sak) => { const t = PRESENT[sprak] || PRESENT.en; return t._(namn, t[sak] || t.eldfluga); };
const tillbakaText = (sprak, steg) => text(steg >= 2 ? 'tillbaka2' : 'tillbaka', sprak);

// ---------- tvätt av indata ----------
const heltal = (v, min, max) => Math.max(min, Math.min(max, Math.round(+v || 0)));
const namnRen = (v) => String(v ?? '').replace(/[^\p{L}\p{N} '.\-]/gu, '').replace(/\s+/g, ' ').trim().slice(0, 24);
function rangRen(v) {
  if (typeof v === 'number' && Number.isFinite(v)) return heltal(v, 0, 9999);
  if (typeof v === 'string') return namnRen(v) || null;
  return null;
}
// burkbilden: bara kända fält, id:n med [a-z0-9_-] och högst 16 tecken, högst 12 möbler
const idRen = (v) => (typeof v === 'string' || typeof v === 'number' ? String(v).toLowerCase().replace(/[^a-z0-9_-]/g, '').slice(0, 16) : '');
function burkRen(v) {
  if (!v || typeof v !== 'object' || Array.isArray(v)) return null;
  return {
    form: idRen(v.form), tema: idRen(v.tema),
    mobler: (Array.isArray(v.mobler) ? v.mobler : []).slice(0, 12).map(idRen).filter(Boolean),
    namn: namnRen(v.namn).slice(0, 16).trim(),
    dag: heltal(v.dag, 0, 9999), humor: heltal(v.humor, 0, 5),
  };
}
// tz: IANA-namn («Europe/Stockholm») eller Date.getTimezoneOffset() i minuter (UTC − lokal)
function tzRen(v) {
  if (typeof v === 'number' && Number.isFinite(v)) return String(heltal(v, -840, 720));
  const s = String(v ?? '');
  if (s.length <= 40 && /^[A-Za-z_]+(\/[A-Za-z0-9_+\-]+){0,2}$/.test(s)) {
    try { new Intl.DateTimeFormat('en-CA', { timeZone: s }); return s; } catch { /* okänd zon */ }
  }
  return '0';
}
// mottagarens lokala timme och datum
function lokal(nu, tz) {
  if (!/^-?\d+$/.test(tz || '')) {
    try {
      const p = new Intl.DateTimeFormat('en-CA', { timeZone: tz, year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', hourCycle: 'h23' }).formatToParts(new Date(nu));
      const g = (t) => p.find((x) => x.type === t).value;
      return { h: +g('hour') % 24, dag: `${g('year')}-${g('month')}-${g('day')}` };
    } catch { tz = '0'; }
  }
  const d = new Date(nu - +tz * 60000);
  return { h: d.getUTCHours(), dag: d.toISOString().slice(0, 10) };
}
// spelarens kalenderdag: godta UTC-dagen ± 1
const dagOk = (dag, nu) => DAG_RE.test(dag) && [-1, 0, 1].some((k) => new Date(nu + k * DAG).toISOString().slice(0, 10) === dag);

// ---------- APNs (samma upplägg som School Tycoon, Earn Your Time och Kitebell Tower) ----------
let jwt = null, jwtT = 0;
const b64u = (buf) => btoa(String.fromCharCode(...new Uint8Array(buf))).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
async function apnsJwt(env) {
  const s = Math.floor(Date.now() / 1000);
  if (jwt && s - jwtT < 50 * 60) return jwt;
  const pem = String(env.APNS_KEY || '').replace(/-----[^-]+-----/g, '').replace(/\s+/g, '');
  const der = Uint8Array.from(atob(pem), (c) => c.charCodeAt(0));
  const key = await crypto.subtle.importKey('pkcs8', der, { name: 'ECDSA', namedCurve: 'P-256' }, false, ['sign']);
  const enc = (o) => b64u(new TextEncoder().encode(JSON.stringify(o)));
  const h = enc({ alg: 'ES256', kid: env.APNS_KEY_ID }), k = enc({ iss: env.TEAM_ID, iat: s });
  const sig = await crypto.subtle.sign({ name: 'ECDSA', hash: 'SHA-256' }, key, new TextEncoder().encode(`${h}.${k}`));
  jwt = `${h}.${k}.${b64u(sig)}`; jwtT = s;
  return jwt;
}
// djup = vart appen ska när notisen trycks: 'burk' (egna burken), 'presenter' (presenterna som väntar)
async function skickaPush(env, token, body, typ, djup = 'burk', collapse = typ) {
  if (!env.APNS_KEY) return { status: 0, reason: 'ingen APNS_KEY' };
  try {
    const r = await fetch(`https://api.push.apple.com/3/device/${token}`, {
      method: 'POST',
      headers: {
        authorization: `bearer ${await apnsJwt(env)}`, 'apns-topic': env.TOPIC, 'apns-push-type': 'alert', 'apns-priority': '5',
        'apns-expiration': String(Math.floor(Date.now() / 1000) + 6 * 3600), 'apns-collapse-id': collapse, 'content-type': 'application/json',
      },
      body: JSON.stringify({ aps: { alert: { title: TITEL, body }, sound: 'default' }, djup, typ }),
    });
    if (r.status === 200) return { status: 200 };
    const f = await r.json().catch(() => ({}));
    return { status: r.status, reason: f.reason || '' };
  } catch (e) { return { status: 0, reason: String(e) }; }
}
const borta = (r) => r.status === 410 || /BadDeviceToken|DeviceTokenNotForTopic|Unregistered/.test(r.reason || '');

const hubOf = (env) => env.HUB.get(env.HUB.idFromName('hub'));

// kompispush: listan kommer från hubben (som redan bokfört «en per mottagare och dag»)
async function kompisPush(env, namn, lista) {
  const res = await Promise.all(lista.map((p) => skickaPush(env, p.token, text('van', p.sprak, namn), 'van')));
  const bort = lista.filter((p, i) => borta(res[i])).map((p) => p.token);
  if (bort.length) await hubOf(env).glomToken(bort);
  return res;
}
// presentpush: hubben har redan räknat «högst 3 per mottagare och dag»
async function presentPush(env, p) {
  const r = await skickaPush(env, p.token, presentText(p.sprak, p.namn, p.sak), 'present', 'presenter', `present-${p.fran}`);
  if (borta(r)) await hubOf(env).glomToken([p.token]);
  return r;
}
// kom tillbaka-push: en gång efter 3 dagar utan besök, en gång efter 7, sedan tyst. Körs av hubbens eget alarm var
// 20:e minut (kontot har redan gratisnivåns fem cron-triggers i bruk), med hubben själv som hub.
async function tillbaka(env, nu, hub = hubOf(env)) {
  await hub.rensa(nu);
  const lista = await hub.plan(nu, null);
  const res = await Promise.all(lista.map((p) => skickaPush(env, p.token, tillbakaText(p.sprak, p.steg), 'tillbaka')));
  await hub.tbKlart(lista.filter((p, i) => res[i].status === 200).map((p) => ({ kod: p.kod, steg: p.steg })), nu);
  const bort = lista.filter((p, i) => borta(res[i])).map((p) => p.token);
  if (bort.length) await hub.glomToken(bort);
}

function landning(kod) {
  return `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<meta name="apple-itunes-app" content="app-id=6847475800"><meta name="robots" content="noindex"><title>Jarling: Pocket Critter</title>
<style>html,body{height:100%;margin:0}body{background:#2e2230;color:#fff8ec;font:17px/1.5 Georgia,'Times New Roman',serif;display:flex;align-items:center;justify-content:center;text-align:center}
main{padding:32px 24px;max-width:360px}h1{font-size:28px;margin:0 0 8px;letter-spacing:.5px}p{margin:0 0 20px;color:#d9c8b8}
.kod{font:700 34px/1 ui-monospace,Menlo,monospace;letter-spacing:6px;color:#f7c6d4;margin:0 0 28px}
a.knapp{display:block;background:#9fd18b;color:#2a1c1e;text-decoration:none;font-weight:700;padding:15px 20px;border-radius:12px;margin:0 0 18px}
a.lank{color:#f2d59b;font-size:15px}</style></head><body><main>
<h1>Jarling</h1><p>A friend wants you to visit their Jarling – and maybe leave a little present in the jar.</p>
<div class="kod">${kod}</div>
<a class="knapp" href="jarling://v/${kod}">Open Jarling</a>
<a class="lank" href="${APPSTORE}">Don't have Jarling yet? Get it on the App Store</a>
</main></body></html>`;
}

export default {
  async fetch(req, env, ctx) {
    const url = new URL(req.url), C = cors(req), sok = url.pathname.replace(/\/+$/, '') || '/';
    const svar = (data, status = 200) => new Response(JSON.stringify(data), { status, headers: { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store', ...C } });
    if (req.method === 'OPTIONS') return new Response(null, { status: 204, headers: C });
    const hub = hubOf(env), nu = Date.now();

    if (req.method === 'GET' || req.method === 'HEAD') {
      if (sok === '/') return new Response('Jarling – a little friend in a glass jar is waiting.\n', { headers: { 'content-type': 'text/plain; charset=utf-8', ...C } });
      if (sok.startsWith('/v/')) {
        const kod = sok.slice(3);
        if (!KOD_RE.test(kod)) return new Response('Not found\n', { status: 404, headers: { 'content-type': 'text/plain; charset=utf-8' } });
        return new Response(landning(kod), { headers: { 'content-type': 'text/html; charset=utf-8', 'cache-control': 'public, max-age=3600' } });
      }
      if (sok === '/vanner') {
        const id = url.searchParams.get('id') || '', dag = url.searchParams.get('dag') || '';
        if (!ID_RE.test(id)) return svar({ ok: false, fel: 'id', kod: null, vanner: [] }, 400);
        return svar(await hub.vanner(id, dagOk(dag, nu) ? dag : null, nu));
      }
      if (sok === '/presenter') {
        const id = url.searchParams.get('id') || '';
        if (!ID_RE.test(id)) return svar({ ok: false, fel: 'id', presenter: [] }, 400);
        return svar(await hub.presenter(id, nu));
      }
      return svar({ ok: false, fel: 'okänd adress' }, 404);
    }
    if (req.method !== 'POST') return svar({ ok: false, fel: 'metod' }, 405);

    let d;
    try { const t = await req.text(); if (t.length > 4000) return svar({ ok: false, fel: 'för stort' }, 413); d = JSON.parse(t); } catch { return svar({ ok: false, fel: 'trasig JSON' }, 400); }
    if (!d || typeof d !== 'object' || Array.isArray(d)) return svar({ ok: false, fel: 'trasig JSON' }, 400);
    const test = !!env.TEST_NYCKEL && typeof d.nyckel === 'string' && d.nyckel === env.TEST_NYCKEL;

    if (sok.startsWith('/test/')) {
      if (!test) return svar({ ok: false, fel: 'fel nyckel' }, 403);
      if (sok === '/test/skicka') {
        const tok = String(d.token || '');
        if (!TOKEN_RE.test(tok)) return svar({ ok: false, fel: 'token' }, 400);
        return svar({ ok: true, apple: await skickaPush(env, tok, tillbakaText(d.sprak, 1), 'tillbaka') });
      }
      // torrkörning av alarmets plan vid tiden `nu`, bara för de uppräknade testkoderna (skickar inget, men bokför)
      if (sok === '/test/tillbaka') {
        const koder = (Array.isArray(d.koder) ? d.koder : []).map(String).filter((k) => KOD_RE.test(k));
        const vid = +d.nu || nu, lista = koder.length ? await hub.plan(vid, koder) : [];
        await hub.tbKlart(lista.map((p) => ({ kod: p.kod, steg: p.steg })), vid);
        return svar({ ok: true, plan: lista.map((p) => ({ kod: p.kod, steg: p.steg, text: tillbakaText(p.sprak, p.steg) })) });
      }
      return svar({ ok: false, fel: 'okänd adress' }, 404);
    }

    const id = String(d.id || '');
    if (!ID_RE.test(id)) return svar({ ok: false, fel: 'id' }, 400);

    if (sok === '/reg') {
      const p = {
        namn: d.namn == null ? null : namnRen(d.namn) || null,
        sprak: d.sprak == null ? null : (TEXT.van[String(d.sprak).toLowerCase().slice(0, 2)] ? String(d.sprak).toLowerCase().slice(0, 2) : 'en'),
        tz: d.tz == null ? null : tzRen(d.tz),
        rang: d.rang == null ? null : rangRen(d.rang),
        streak: d.streak == null ? null : heltal(d.streak, 0, 99999),
        burk: burkRen(d.burk),
      };
      // token: utelämnad = oförändrad, null/'' = notiserna avstängda, annars APNs-koden
      if ('token' in d) {
        const tok = String(d.token || '');
        if (tok && !TOKEN_RE.test(tok)) return svar({ ok: false, fel: 'token' }, 400);
        p.token = tok ? tok.toLowerCase() : '';
      }
      return svar(await hub.reg(id, p, nu));
    }
    if (sok === '/van' || sok === '/van/bort') {
      const kod = String(d.kod ?? '').replace(/\D/g, '');
      if (!KOD_RE.test(kod)) return svar({ ok: false, fel: 'kod' });
      return svar(sok === '/van' ? await hub.van(id, kod, nu) : await hub.vanBort(id, kod, nu));
    }
    if (sok === '/present') {
      const kod = String(d.kod ?? '').replace(/\D/g, ''), sak = String(d.sak ?? '');
      if (!KOD_RE.test(kod)) return svar({ ok: false, fel: 'kod' });
      if (!SAKER.includes(sak)) return svar({ ok: false, fel: 'sak' });
      const dag = String(d.dag || '');
      const r = await hub.present(id, kod, sak, dagOk(dag, nu) ? dag : null, nu);
      if (!r.ok) return svar(r);
      if (test && d.torr) return svar({ ok: true, push: r.push ? { kod: r.push.kod, text: presentText(r.push.sprak, r.push.namn, sak) } : null });
      if (r.push) ctx.waitUntil(presentPush(env, r.push));
      return svar({ ok: true });
    }
    if (sok === '/dag') {
      const dag = String(d.dag || '');
      if (!dagOk(dag, nu)) return svar({ ok: false, fel: 'dag' });
      const p = {
        dag, stjarnor: heltal(d.stjarnor, 0, 9), tips: heltal(d.tips, 0, 99999), ledtradar: heltal(d.ledtradar, 0, 99),
        streak: d.streak == null ? null : heltal(d.streak, 0, 99999), rang: d.rang == null ? null : rangRen(d.rang),
      };
      const r = await hub.dag(id, p, nu);
      if (!r.ok) return svar(r);
      if (test && d.torr) return svar({ ok: true, push: r.push.map((x) => ({ kod: x.kod, text: text('van', x.sprak, r.namn) })) });
      if (r.push.length) ctx.waitUntil(kompisPush(env, r.namn, r.push));
      return svar({ ok: true });
    }
    if (sok === '/bort') return svar(await hub.bort(id));
    return svar({ ok: false, fel: 'okänd adress' }, 404);
  },
};

// ---------- Hubben: allt i en SQLite-Durable Object ----------
// spelare   id (installationens uuid), kod (sex siffror), namn, sprak, tz, token, rang, streak, burk (JSON),
//           sedd (ms, senast hörd), dag + stjarnor/tips/ledtradar/dag_t (senaste dagens resultat),
//           vpush (lokalt datum för senaste kompispush), ppush_dag + ppush_n (presentpushar i dag, mottagarens datum),
//           tb (0/1/2 = skickade kom tillbaka-push), tb_t
// vanner    (a, b) = två koder, en rad åt varje håll
// presenter (fran, till, dag) = koder + avsändarens datum, sak, t, levererad (0/1). Sparas i 14 dagar.
export class Hub extends DurableObject {
  constructor(ctx, env) {
    super(ctx, env);
    this.sql = ctx.storage.sql;
    this.sql.exec(`CREATE TABLE IF NOT EXISTS spelare (id TEXT PRIMARY KEY, kod TEXT NOT NULL UNIQUE, namn TEXT NOT NULL, sprak TEXT NOT NULL, tz TEXT NOT NULL,
        token TEXT, rang, streak INTEGER NOT NULL DEFAULT 0, burk TEXT, sedd INTEGER NOT NULL, dag TEXT, stjarnor INTEGER, tips INTEGER, ledtradar INTEGER, dag_t INTEGER,
        vpush TEXT, ppush_dag TEXT, ppush_n INTEGER NOT NULL DEFAULT 0, tb INTEGER NOT NULL DEFAULT 0, tb_t INTEGER);
      CREATE INDEX IF NOT EXISTS spelare_sedd ON spelare (sedd);
      CREATE INDEX IF NOT EXISTS spelare_token ON spelare (token);
      CREATE TABLE IF NOT EXISTS vanner (a TEXT NOT NULL, b TEXT NOT NULL, t INTEGER NOT NULL, PRIMARY KEY (a, b));
      CREATE TABLE IF NOT EXISTS presenter (fran TEXT NOT NULL, till TEXT NOT NULL, dag TEXT NOT NULL, sak TEXT NOT NULL, t INTEGER NOT NULL,
        levererad INTEGER NOT NULL DEFAULT 0, PRIMARY KEY (fran, till, dag));
      CREATE INDEX IF NOT EXISTS presenter_till ON presenter (till, levererad);
      CREATE INDEX IF NOT EXISTS presenter_t ON presenter (t);`);
    // alarmet ersätter cron: startas första gången hubben väcks och ställer sedan om sig själv
    ctx.blockConcurrencyWhile(async () => { if (!(await ctx.storage.getAlarm())) await ctx.storage.setAlarm(Date.now() + MIN); });
  }
  async alarm() {
    try { await tillbaka(this.env, Date.now(), this); } catch (e) { console.log('tillbaka:', e?.message || e); }
    finally { await this.ctx.storage.setAlarm(Date.now() + 20 * MIN); }
  }
  rader(q, ...a) { return this.sql.exec(q, ...a).toArray(); }
  rad(q, ...a) { return this.rader(q, ...a)[0] || null; }
  // den som anropar: slår upp raden och noterar besöket (nollställer kom tillbaka-räknaren)
  jag(id, nu) {
    const r = this.rad('SELECT * FROM spelare WHERE id = ?', id);
    if (r && (nu - r.sedd > MIN || r.tb)) this.sql.exec('UPDATE spelare SET sedd = ?, tb = 0, tb_t = NULL WHERE id = ?', nu, id);
    return r;
  }
  nyKod() {
    const b = new Uint32Array(1);
    for (let i = 0; i < 200; i++) {
      crypto.getRandomValues(b);
      const k = String(100000 + (b[0] % 900000));
      if (!this.rad('SELECT 1 AS x FROM spelare WHERE kod = ?', k)) return k;
    }
    throw new Error('inga lediga koder');
  }
  reg(id, p, nu) {
    const burk = p.burk ? JSON.stringify(p.burk) : null;
    let r = this.rad('SELECT kod FROM spelare WHERE id = ?', id);
    if (!r) {
      r = { kod: this.nyKod() };
      this.sql.exec('INSERT INTO spelare (id, kod, namn, sprak, tz, rang, streak, burk, sedd) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)',
        id, r.kod, p.namn || 'Friend', p.sprak || 'en', p.tz || '0', p.rang, p.streak || 0, burk, nu);
    } else {
      this.sql.exec(`UPDATE spelare SET namn = COALESCE(?, namn), sprak = COALESCE(?, sprak), tz = COALESCE(?, tz), rang = COALESCE(?, rang),
        streak = COALESCE(?, streak), burk = COALESCE(?, burk), sedd = ?, tb = 0, tb_t = NULL WHERE id = ?`, p.namn, p.sprak, p.tz, p.rang, p.streak, burk, nu, id);
    }
    if (p.token !== undefined) {
      if (p.token) this.sql.exec('UPDATE spelare SET token = NULL WHERE token = ? AND id <> ?', p.token, id); // en telefon = en spelare
      this.sql.exec('UPDATE spelare SET token = ? WHERE id = ?', p.token || null, id);
    }
    return { kod: r.kod };
  }
  antal(kod) { return this.rad('SELECT COUNT(*) AS n FROM vanner WHERE a = ?', kod).n; }
  lista(kod, dag, nu) {
    return this.rader(`SELECT s.kod, s.namn, s.rang, s.streak, s.burk, s.dag, s.stjarnor, s.tips, s.ledtradar, s.dag_t, s.sedd,
        EXISTS (SELECT 1 FROM presenter p WHERE p.fran = v.a AND p.till = v.b AND p.dag = ?) AS gav
      FROM vanner v JOIN spelare s ON s.kod = v.b WHERE v.a = ? ORDER BY v.t`, dag, kod).map((s) => ({
      kod: s.kod, namn: s.namn, rang: s.rang ?? null, streak: s.streak,
      idag: s.dag && s.dag === dag ? { stjarnor: s.stjarnor, tips: s.tips, ledtradar: s.ledtradar, t: s.dag_t } : null,
      inne: nu - s.sedd < INNE,
      burk: s.burk ? JSON.parse(s.burk) : null,
      gav: !!s.gav,
    }));
  }
  vanner(id, dag, nu) {
    const jag = this.jag(id, nu);
    if (!jag) return { ok: false, fel: 'id', kod: null, vanner: [] };
    return { kod: jag.kod, vanner: this.lista(jag.kod, dag || lokal(nu, jag.tz).dag, nu) };
  }
  van(id, kod, nu) {
    const jag = this.jag(id, nu);
    if (!jag) return { ok: false, fel: 'id' };
    if (kod === jag.kod) return { ok: false, fel: 'egen' };
    if (!this.rad('SELECT 1 AS x FROM spelare WHERE kod = ?', kod)) return { ok: false, fel: 'kod' };
    if (!this.rad('SELECT 1 AS x FROM vanner WHERE a = ? AND b = ?', jag.kod, kod)) {
      if (this.antal(jag.kod) >= MAX_VANNER || this.antal(kod) >= MAX_VANNER) return { ok: false, fel: 'full' };
      this.sql.exec('INSERT OR IGNORE INTO vanner (a, b, t) VALUES (?, ?, ?), (?, ?, ?)', jag.kod, kod, nu, kod, jag.kod, nu);
    }
    return { ok: true, vanner: this.lista(jag.kod, lokal(nu, jag.tz).dag, nu) };
  }
  vanBort(id, kod, nu) {
    const jag = this.jag(id, nu);
    if (!jag) return { ok: false, fel: 'id' };
    this.sql.exec('DELETE FROM vanner WHERE (a = ? AND b = ?) OR (a = ? AND b = ?)', jag.kod, kod, kod, jag.kod);
    return { ok: true };
  }
  // en present till en kompis: högst en per (från, till, dag). Svarar med pushen om mottagaren ska få en.
  present(id, kod, sak, dag, nu) {
    const jag = this.jag(id, nu);
    if (!jag) return { ok: false, fel: 'id' };
    const till = this.rad('SELECT id, kod, token, sprak, tz, ppush_dag, ppush_n FROM spelare WHERE kod = ?', kod);
    if (!till) return { ok: false, fel: 'kod' };
    if (!this.rad('SELECT 1 AS x FROM vanner WHERE a = ? AND b = ?', jag.kod, kod)) return { ok: false, fel: 'van' };
    dag = dag || lokal(nu, jag.tz).dag;
    if (this.rad('SELECT 1 AS x FROM presenter WHERE fran = ? AND till = ? AND dag = ?', jag.kod, kod, dag)) return { ok: false, fel: 'idag' };
    this.sql.exec('INSERT INTO presenter (fran, till, dag, sak, t) VALUES (?, ?, ?, ?, ?)', jag.kod, kod, dag, sak, nu);
    let push = null;
    if (till.token) {
      const l = lokal(nu, till.tz), n = till.ppush_dag === l.dag ? till.ppush_n : 0;
      if (l.h >= 8 && l.h < 22 && n < PRESENTPUSH_PER_DAG) { // tysta timmar 22–08 hos mottagaren; presenten väntar ändå i burken
        this.sql.exec('UPDATE spelare SET ppush_dag = ?, ppush_n = ? WHERE id = ?', l.dag, n + 1, till.id);
        push = { kod, token: till.token, sprak: till.sprak, namn: jag.namn, sak, fran: jag.kod };
      }
    }
    return { ok: true, push };
  }
  // presenterna som väntar på mig (de 20 nyaste från de senaste 14 dagarna); alla väntande markeras levererade
  presenter(id, nu) {
    const jag = this.jag(id, nu);
    if (!jag) return { ok: false, fel: 'id', presenter: [] };
    const lista = this.rader(`SELECT s.namn AS fran, p.sak, p.t FROM presenter p JOIN spelare s ON s.kod = p.fran
      WHERE p.till = ? AND p.levererad = 0 AND p.t >= ? ORDER BY p.t DESC LIMIT ?`, jag.kod, nu - PRESENT_LIV, MAX_PRESENTER).reverse();
    this.sql.exec('UPDATE presenter SET levererad = 1 WHERE till = ? AND levererad = 0', jag.kod);
    return { presenter: lista };
  }
  // sparar dagens resultat (första gången per dag) och svarar med vilka kompisar som ska få push (används inte i 1.0)
  dag(id, p, nu) {
    const jag = this.jag(id, nu);
    if (!jag) return { ok: false, fel: 'id' };
    this.sql.exec('UPDATE spelare SET streak = COALESCE(?, streak), rang = COALESCE(?, rang) WHERE id = ?', p.streak, p.rang, id);
    if (jag.dag && p.dag <= jag.dag) return { ok: true, namn: jag.namn, push: [] };
    this.sql.exec('UPDATE spelare SET dag = ?, stjarnor = ?, tips = ?, ledtradar = ?, dag_t = ? WHERE id = ?', p.dag, p.stjarnor, p.tips, p.ledtradar, nu, id);
    const push = [];
    for (const f of this.rader(`SELECT s.id, s.kod, s.token, s.sprak, s.tz, s.dag, s.vpush FROM vanner v JOIN spelare s ON s.kod = v.b
      WHERE v.a = ? AND s.token IS NOT NULL`, jag.kod)) {
      if (f.dag && f.dag >= p.dag) continue;          // har redan varit inne i dag
      const l = lokal(nu, f.tz);
      if (l.h < 8 || l.h >= 22) continue;             // tysta timmar 22–08 hos mottagaren
      if (f.vpush === l.dag) continue;                // högst en kompispush per mottagare och dag
      this.sql.exec('UPDATE spelare SET vpush = ? WHERE id = ?', l.dag, f.id);
      push.push({ kod: f.kod, token: f.token, sprak: f.sprak });
    }
    return { ok: true, namn: jag.namn, push };
  }
  bort(id) {
    const r = this.rad('SELECT kod FROM spelare WHERE id = ?', id);
    if (r) {
      this.sql.exec('DELETE FROM vanner WHERE a = ? OR b = ?', r.kod, r.kod);
      this.sql.exec('DELETE FROM presenter WHERE fran = ? OR till = ?', r.kod, r.kod);
      this.sql.exec('DELETE FROM spelare WHERE id = ?', id);
    }
    return { ok: true };
  }
  glomToken(tokens) { for (const t of tokens) this.sql.exec('UPDATE spelare SET token = NULL WHERE token = ?', t); }
  // presenter äldre än 14 dagar och installationer som varit tysta i ett halvår glöms helt
  rensa(nu) {
    this.sql.exec('DELETE FROM presenter WHERE t < ?', nu - PRESENT_LIV);
    this.sql.exec('DELETE FROM vanner WHERE a IN (SELECT kod FROM spelare WHERE sedd < ?) OR b IN (SELECT kod FROM spelare WHERE sedd < ?)', nu - GLOM, nu - GLOM);
    this.sql.exec('DELETE FROM presenter WHERE fran IN (SELECT kod FROM spelare WHERE sedd < ?) OR till IN (SELECT kod FROM spelare WHERE sedd < ?)', nu - GLOM, nu - GLOM);
    this.sql.exec('DELETE FROM spelare WHERE sedd < ?', nu - GLOM);
  }
  // kom tillbaka: steg 1 efter 3 dagar utan besök, steg 2 efter 7, sedan tyst. Bara 17–20 i mottagarens egen tid.
  plan(nu, bara) {
    return this.rader(`SELECT kod, token, sprak, tz, sedd, tb FROM spelare WHERE token IS NOT NULL AND tb < 2 AND sedd < ?
      AND (tb_t IS NULL OR tb_t < ?) ORDER BY sedd LIMIT 2000`, nu - TB1, nu - TB1)
      .filter((r) => !bara || bara.includes(r.kod))
      .map((r) => ({ kod: r.kod, token: r.token, sprak: r.sprak, tz: r.tz, steg: nu - r.sedd >= TB2 ? 2 : 1, tb: r.tb }))
      .filter((r) => r.steg > r.tb)
      .filter((r) => { const h = lokal(nu, r.tz).h; return h >= 17 && h < 20; })
      .slice(0, PER_VARV);
  }
  tbKlart(lista, nu) { for (const p of lista) this.sql.exec('UPDATE spelare SET tb = ?, tb_t = ? WHERE kod = ?', p.steg, nu, p.kod); }
}
