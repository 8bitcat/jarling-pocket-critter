// Skärmbilder till App Store ur riktigt spel (aldrig startbilden, APPLE-FEL B 2.3.3), stående, utan rubriker.
//   node tools/storebilder.mjs [en|sv] [iphone69|iphone65|ipad]
//   → app/store/skarmbilder/<en|sv>/iphone69-N.png (1320×2868), iphone65-N.png (1242×2688), ipad-N.png (2064×2752)
//   node tools/storebilder.mjs iap  → app/store/iap/granskning.jpg (butiken, 1242×2208)
// Bilderna: 1 glid med draken i Urverket, 2 hopp i Molnträdgården, 3 tornet på startskärmen, 4 kartan,
// 5 ateljén (drakdelarna), 6 dagens torn med kompisarnas höjder.
import { chromium } from 'playwright';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { startServer } from './serve.mjs';
const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const PORT = 9100 + Math.floor(Math.random() * 300);
const IAP = process.argv[2] === 'iap';
const SPRAK = IAP ? ['en'] : process.argv[2] ? [process.argv[2]] : ['en', 'sv'];
const ENHET = { iphone69: { vp: [440, 956], dpr: 3 }, iphone65: { vp: [414, 896], dpr: 3 }, ipad: { vp: [1032, 1376], dpr: 2 }, iap: { vp: [414, 736], dpr: 3 } };
const ENHETER = IAP ? ['iap'] : process.argv[3] ? [process.argv[3]] : ['iphone69', 'iphone65', 'ipad'];
const VANNER = { ok: true, kod: '482915', vanner: [
  { kod: '222333', namn: 'Breezy Owl', rang: 31, streak: 9, inne: true, idag: { stjarnor: 3, tips: 864 } },
  { kod: '555111', namn: 'Mossy Lantern', rang: 18, streak: 4, inne: false, idag: { stjarnor: 2, tips: 455 } },
  { kod: '777444', namn: 'Tiny Sparrow', rang: 7, streak: 0, inne: false, idag: null },
] };
const fel = [];
const srv = await startServer(PORT);
const br = await chromium.launch();
for (const lang of SPRAK) for (const enh of ENHETER) {
  const E = ENHET[enh];
  const pg = await br.newPage({ viewport: { width: E.vp[0], height: E.vp[1] }, deviceScaleFactor: E.dpr, hasTouch: true });
  pg.on('pageerror', (e) => fel.push(`${lang} ${enh}: ${e.message}`));
  await pg.route('**/stats.8bitcat.io/**', (r) => r.fulfill({ status: 204, body: '' }));
  await pg.route('**/kitebell.8bitcat.io/**', (r) => r.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify(VANNER) }));
  // en spelare en bit upp i tornet: 24 klockor ringda, några drakdelar, solgångsdraken, en svit och dagens torn klättrat
  await pg.addInitScript(() => {
    const d = new Date(), idag = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
    localStorage.setItem('kitebell.save', JSON.stringify({ v: 1, feathers: 640, rung: 23, parts: { glid: 2, dubbel: 1, magnet: 1 }, look: 'sol', looks: { lapp: 1, sol: 1 },
      best: 1490, gift: { i: 3, last: idag }, streak: { n: 6, last: idag, best: 6, freeze: '' }, daily: { [idag]: { done: true, best: 612, stars: 2, tries: 3 } },
      quests: { d: '', list: [] }, days: [idag], nick: 'Swift Wren', seen: { first: 1, tut: 1, offerNyckel: 1, offerSilke: 1 }, sessions: 9, fallsAt: {}, falls: 4,
      tot: { bells: 24, feathers: 1900, glide: 300 }, t0: Date.now() - 6 * 864e5 }));
    localStorage.setItem('kitebell.ljud', JSON.stringify({ music: false, sfx: false }));
  });
  await pg.goto(`http://127.0.0.1:${PORT}/?lang=${lang}${enh.startsWith('iphone') || IAP ? '&notch' : ''}`);
  await pg.waitForFunction(() => window.__kb?.ready, null, { timeout: 20000 });
  await pg.waitForTimeout(800);
  const ev = (f, a) => pg.evaluate(f, a);
  const mapp = IAP ? path.join(ROOT, 'app', 'store', 'iap') : path.join(ROOT, 'app', 'store', 'skarmbilder', lang);
  fs.mkdirSync(mapp, { recursive: true });
  const modal = (m, data = null) => ev(([m, d]) => { const G = window.__kb.G; G.queue = []; G.modal = m; G.mdata = d; }, [m, data]);
  if (IAP) {
    await ev(() => window.__kb.goHome()); await modal('shop', {});
    await pg.waitForTimeout(4500);   // prestationsrutan vid start hinner försvinna
    // 1.1: rulla butiken så att de nya köpen (Norrskenspaketet, Klätterpaketet) syns i granskningsbilden
    if (process.argv[3] !== 'topp') { await pg.mouse.move(207, 560); await pg.mouse.down(); await pg.mouse.move(207, 330, { steps: 8 }); await pg.mouse.up(); await pg.waitForTimeout(500); }
    await pg.screenshot({ path: path.join(mapp, 'granskning.jpg'), type: 'jpeg', quality: 92 });
    console.log('✓ app/store/iap/granskning.jpg'); await pg.close(); continue;
  }
  let n = 0;
  const bild = async (vanta = 400) => { await pg.waitForTimeout(vanta); await pg.screenshot({ path: path.join(mapp, `${enh}-${++n}.png`) }); };
  const [cx, cy] = [E.vp[0] / 2, E.vp[1] * 0.6];
  const tap = async (hold = 60) => { await pg.mouse.move(cx, cy); await pg.mouse.down(); await pg.waitForTimeout(hold); await pg.mouse.up(); };

  // 1. Urverket: två hopp uppför, sedan ett hopp där draken bär henne (bilden tas mitt i glidet)
  await ev(() => { window.__kb.G.modal = null; window.__kb.startClimb(21); });
  await pg.waitForTimeout(900);
  await tap(); await pg.waitForTimeout(700); await tap(); await pg.waitForTimeout(700);
  await pg.mouse.move(cx, cy); await pg.mouse.down(); await pg.waitForTimeout(650);
  await bild(0); await pg.mouse.up();
  // 2. Lyktloftet (1.1): lyktavsatser, fladdermöss och Sparven som följer med, mitt i ett hopp
  await ev(() => { const S = window.__kb.S; S.rung = 44; S.pets = { sparv: 1 }; S.pet = 'sparv'; S.lyktor = { 0: 1, 1: 1, 2: 1 }; window.__kb.startClimb(41); });
  await pg.waitForTimeout(900);
  await tap(); await pg.waitForTimeout(800); await tap(); await pg.waitForTimeout(260);
  await bild(0);
  await ev(() => { const S = window.__kb.S; S.rung = 23; S.pet = ''; S.pets = {}; S.lyktor = {}; });
  // 3. startskärmen med de väckta våningarna
  await ev(() => { window.__kb.goHome(); window.__kb.G.modal = null; window.__kb.G.queue = []; });
  await bild(900);
  // 4. kartan  5. ateljén  6. dagens torn med kompisarna
  await modal('map'); await bild(500);
  await modal('atelier'); await bild(500);
  await modal('dagens'); await bild(1200);
  console.log(`✓ ${lang} ${enh}: ${n} bilder`);
  await pg.close();
}
await br.close(); srv.close();
console.log(fel.length ? fel.join('\n') : 'inga fel');
