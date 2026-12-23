// App Store-bilder med rubrik och en stor Jarling (apprapporten 18 dec, p2), stående, på spelets 15 språk.
//   node tools/storebilder.mjs [språk,språk…] [iphone69|iphone65]
//   → app/store/skarmbilder/<språk>/iphone69-N.png (1320×2868) och iphone65-N.png (1242×2688)
// Varje bild: rubrik överst i spelets eget typsnitt, en riktig skärmbild ur spelet (aldrig startbilden, APPLE-FEL B 2.3.3)
// i en ram, och en stor Jarling som sitter på ramen. Allt i heltalsskala utan utjämning: en bildpunkt är lika stor som i
// spelet (3 skärmpixlar), rubriken är 4× och Jarlingen 2× burkens storlek.
// Bilderna: 1 burken, 2 kläckningen, 3 förvandlingen, 4 formboken, 5 hattarna, 6 bubbelleken, 7 besöket hos en vän.
import { chromium } from 'playwright';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { startServer } from './serve.mjs';
const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const ALLA = ['en', 'sv', 'de', 'fr', 'es', 'it', 'pt', 'nl', 'nb', 'da', 'fi', 'pl', 'tr', 'id', 'cs'];
const SPRAK = process.argv[2] ? process.argv[2].split(',') : ALLA;
// vp = spelets skärm (dpr 2), P = skärmpixlar per bildpunkt (= spelets V.S), W×H = App Stores mått
const ENHET = { iphone69: { vp: [400, 870], P: 3, W: 1320, H: 2868 }, iphone65: { vp: [376, 814], P: 3, W: 1242, H: 2688 } };
const ENHETER = [process.argv[3] || 'iphone69'];

// rubrikerna (Fireflies/Bubbles/hattarna med spelets egna ord)
const RUB = {
  en: ['A tiny friend in a glass jar', 'Hatch your very own Jarling', 'It transforms as it grows', 'Discover all 24 forms', 'Hats, furniture and cozy jars', 'Play Fireflies and Bubbles', 'Visit friends and send gifts'],
  sv: ['En liten vän i en glasburk', 'Kläck din alldeles egen Jarling', 'Den förvandlas när den växer', 'Upptäck alla 24 former', 'Hattar, möbler och mysiga burkar', 'Lek Eldflugor och Bubblor', 'Hälsa på vänner och ge presenter'],
  de: ['Ein kleiner Freund im Glas', 'Brüte deinen eigenen Jarling aus', 'Er verwandelt sich beim Wachsen', 'Entdecke alle 24 Formen', 'Hüte, Möbel und gemütliche Gläser', 'Spiele Glühwürmchen und Blasen', 'Besuche Freunde und schenke'],
  fr: ['Un petit ami dans un bocal', 'Fais éclore ton propre Jarling', 'Il se transforme en grandissant', 'Découvre les 24 formes', 'Chapeaux, meubles et bocaux doux', 'Joue aux Lucioles et aux Bulles', 'Rends visite à tes amis'],
  es: ['Un amiguito en un tarro', 'Haz nacer a tu propio Jarling', 'Se transforma al crecer', 'Descubre las 24 formas', 'Sombreros, muebles y tarros', 'Juega a Luciérnagas y Burbujas', 'Visita amigos y envía regalos'],
  it: ['Un piccolo amico in un barattolo', 'Fai nascere il tuo Jarling', 'Si trasforma mentre cresce', 'Scopri tutte le 24 forme', 'Cappelli, mobili e barattoli', 'Gioca a Lucciole e Bolle', 'Visita gli amici e fai regali'],
  pt: ['Um amiguinho num pote de vidro', 'Choque seu próprio Jarling', 'Ele se transforma ao crescer', 'Descubra as 24 formas', 'Chapéus, móveis e potes', 'Jogue Vaga-lumes e Bolhas', 'Visite amigos e mande presentes'],
  nl: ['Een klein vriendje in een pot', 'Broed je eigen Jarling uit', 'Hij verandert als hij groeit', 'Ontdek alle 24 vormen', 'Hoeden, meubels en knusse potten', 'Speel Vuurvliegjes en Bellen', 'Bezoek vrienden en geef cadeaus'],
  nb: ['En liten venn i en glasskrukke', 'Klekk din helt egen Jarling', 'Den forvandles når den vokser', 'Oppdag alle 24 former', 'Hatter, møbler og koselige krukker', 'Lek Ildfluer og Bobler', 'Besøk venner og gi gaver'],
  da: ['En lille ven i en glaskrukke', 'Klæk din helt egen Jarling', 'Den forvandles, når den vokser', 'Opdag alle 24 former', 'Hatte, møbler og hyggelige krukker', 'Leg Ildfluer og Bobler', 'Besøg venner og giv gaver'],
  fi: ['Pieni ystävä lasipurkissa', 'Kuoriuta oma Jarling', 'Se muuttuu kasvaessaan', 'Löydä kaikki 24 muotoa', 'Hattuja, huonekaluja ja purkkeja', 'Leiki Tulikärpäsiä ja Kuplia', 'Vieraile ystävillä ja anna lahjoja'],
  pl: ['Mały przyjaciel w słoiku', 'Wykluj własnego Jarlinga', 'Zmienia się, gdy rośnie', 'Odkryj wszystkie 24 formy', 'Czapki, meble i przytulne słoiki', 'Graj w Świetliki i Bańki', 'Odwiedzaj znajomych i daj prezent'],
  tr: ['Cam kavanozda minik bir dost', 'Kendi Jarling’ini çıkar', 'Büyüdükçe dönüşür', '24 formun hepsini keşfet', 'Şapkalar, mobilyalar, kavanozlar', 'Ateş böcekleri ve Baloncuklar oyna', 'Arkadaşlarını ziyaret et'],
  id: ['Teman kecil dalam toples kaca', 'Tetaskan Jarling milikmu sendiri', 'Ia berubah saat tumbuh', 'Temukan ke-24 wujud', 'Topi, perabot, dan toples lucu', 'Main Kunang-kunang dan Gelembung', 'Kunjungi teman dan kirim hadiah'],
  cs: ['Malý kamarád ve sklenici', 'Vylíhni si vlastního Jarlinga', 'Mění se, jak roste', 'Objev všech 24 podob', 'Čepice, nábytek a útulné sklenice', 'Hraj Světlušky a Bubliny', 'Navštěvuj přátele a dávej dárky'],
};
// den stora Jarlingen på ramen per bild: [form, pose, hatt]
const STOR = [['rosenglans', 'idle', 'rosett'], ['pip', 'glad', null], ['rosenglans', 'glad', null], ['stjarnhopp', 'idle', 'krona'], ['daggmossa', 'idle', 'blomkrans'], ['gladhopp', 'glad', null], ['mossbjorn', 'idle', 'lovhatt']];
// bakgrunden per bild (spelets palett, varm)
const BG = [['#f2e0b8', '#e0c890'], ['#b8d8ff', '#8fb8ec'], ['#f6d8c8', '#e8b8a4'], ['#d4ecb0', '#b4d68a'], ['#f2e0b8', '#e0c890'], ['#cfe6f4', '#a8cce4'], ['#f6d8c8', '#e8b8a4']];

const VANNER = { ok: true, kod: '482915', vanner: [
  { kod: '222333', namn: 'Mossy Owl', rang: 12, streak: 9, inne: true, burk: { form: 'daggdrake', namn: 'Pim', tema: 'frost', mobler: ['lykta', 'svampsang', 'blomma', 'teleskop', 'hatt_krona'] }, gav: false },
  { kod: '555111', namn: 'Tiny Sparrow', rang: 7, streak: 4, inne: false, burk: { form: 'drombar', namn: 'Sol', tema: 'barnsten', mobler: ['matta', 'boll'] }, gav: false },
] };
const PORT = 9300 + Math.floor(Math.random() * 300);
const srv = await startServer(PORT);
const br = await chromium.launch({ args: ['--use-angle=d3d11', '--enable-gpu', '--ignore-gpu-blocklist'] });
const fel = [];

async function sida(E, lang, nyAgg) {
  const pg = await br.newPage({ viewport: { width: E.vp[0], height: E.vp[1] }, deviceScaleFactor: 2, hasTouch: true, isMobile: true });
  pg.on('pageerror', (e) => fel.push(`${lang}: ${e.message}`));
  await pg.route('**/stats.8bitcat.io/**', (r) => r.fulfill({ status: 204, body: '' }));
  await pg.route('**/appar.8bitcat.io/**', (r) => r.fulfill({ status: 503, body: '' }));
  await pg.route('**/jarling.8bitcat.io/**', (r) => r.fulfill({ status: 200, contentType: 'application/json', body: r.request().url().includes('/presenter') ? '{"presenter":[]}' : JSON.stringify(VANNER) }));
  await pg.addInitScript(() => { localStorage.clear(); localStorage.setItem('jarling.ljud', JSON.stringify({ music: false, sfx: false })); });
  if (nyAgg) await pg.clock.install();
  // en dag utanför vinterveckan, så bilderna håller hela året
  await pg.goto(`http://127.0.0.1:${PORT}/?lang=${lang}&notch=1&dag=2026-11-20`);
  if (nyAgg) { for (let i = 0; i < 300; i++) { await pg.clock.runFor(100); if (await pg.evaluate(() => !!window.__jl?.ready)) break; } }
  else await pg.waitForFunction(() => window.__jl?.ready, null, { timeout: 20000 });
  return pg;
}

async function rakor(E, lang) {
  const bilder = [];
  const ta = async (pg) => bilder.push((await pg.screenshot({ type: 'png' })).toString('base64'));
  // --- kläckningen (egen sida med Playwrights klocka, så att ögonblicket blir rätt)
  {
    const pg = await sida(E, lang, true);
    await pg.clock.runFor(3000);
    await pg.evaluate(() => { const G = window.__jl.G; G.queue.length = 0; G.modal = null; });
    await pg.clock.pauseAt((await pg.evaluate(() => Date.now())) + 50);
    const tapR = async (k) => { const p = await pg.evaluate((k) => { const R = window.__jl.G.rects[k], v = window.__jl.V, r = document.getElementById('game').getBoundingClientRect(); return [(R.x + R.w / 2) * r.width / v.W, (R.y + R.h / 2) * r.height / v.H]; }, k); await pg.mouse.click(p[0], p[1]); await pg.clock.runFor(60); };
    for (let i = 0; i < 3; i++) { await tapR('burk'); await pg.clock.runFor(200); }
    await pg.clock.runFor(+(process.env.KLACK || 950));
    var klack = (await pg.screenshot({ type: 'png' })).toString('base64');
    await pg.close();
  }
  // --- resten: en spelare en vecka in (som tools/appbilder.mjs)
  const pg = await sida(E, lang, false);
  await pg.evaluate(async () => {
    const St = await import('/js/state.js'), J8 = await import('/js/jarling.js');
    const S = St.S, J = St.jar();
    J8.hatch(J);
    const h = new Date().getHours(); St.spola(((14 - h) + 24) % 24);
    J.t = St.now(); Object.assign(J, { form: 'rosenglans', stage: 4, namn: 'Lumi', mat: 96, lek: 94, ren: 97, tema: 'barnsten', hatt: 'rosett', place: { hang: 'stjarnmobil', sang: 'svampsang', golvH: 'teleskop', golvV: 'blomma', golvM: 'matta', bak: 'bokhylla' } });
    for (const f of ['matta', 'boll', 'lykta', 'blomma', 'svampsang', 'bokhylla', 'stjarnmobil', 'teleskop']) S.furn[f] = 1;
    S.themes.barnsten = 1; S.themes.frost = 1;
    S.hattar = { rosett: 1, krona: 1, blomkrans: 1 };
    for (const f of ['pip', 'hopp', 'bar', 'moss', 'glanshopp', 'dromhopp', 'glansbar', 'delbar', 'daggmossa', 'stjarnhopp', 'rosenglans', 'mossbjorn', 'gladhopp']) S.forms[f] = Date.now();
    S.shelf = [{ form: 'stjarnhopp', namn: 'Bo' }, { form: 'mossbjorn', namn: 'Moss' }];
    S.glimmer = 1240; S.streak = { n: 12, last: St.today(), best: 12, freeze: '' }; S.sessions = 2; S.seen.first = 1; S.seen.guide = 1; S.seen.forstaDag = 1;
    S.tot.forv = 9; S.tot.lek = 8;
    St.persist();
    const G = window.__jl.G; G.modal = null; G.queue.length = 0;
  });
  const modal = (m, d = {}) => pg.evaluate(([m, d]) => { const G = window.__jl.G; G.queue.length = 0; G.modal = m; G.mdata = d; }, [m, d]);
  const stang = () => pg.evaluate(() => { const G = window.__jl.G; G.modal = null; G.queue.length = 0; });
  await pg.waitForTimeout(1500); await ta(pg);                                                    // 1 burken
  bilder.push(klack);                                                                              // 2 kläckningen
  await modal('forv', { from: 'glansbar', to: 'rosenglans', first: true, t0: -10 }); await pg.waitForTimeout(700); await ta(pg); await stang();   // 3
  await pg.evaluate(() => { const G = window.__jl.G; G.fbTab = 'j'; G.fbSel = 'rosenglans'; });
  await modal('formbok'); await pg.waitForTimeout(600); await ta(pg); await stang();               // 4 formboken
  await pg.evaluate(() => { window.__jl.G.fbSel = null; window.__jl.G.mbTab = 'hatt'; });
  await modal('mobler'); await pg.waitForTimeout(600); await ta(pg); await stang();                // 5 hattarna
  await pg.evaluate(async () => { (await import('/js/lek.js')).startLek('bubbel'); });
  await pg.waitForTimeout(6500); await ta(pg);                                                     // 6 bubbelleken
  await pg.evaluate(async () => { const R = (await import('/js/lek.js')).lekNu(); if (R) R.over = true; window.__jl.goHome(); });
  await stang();
  const v = VANNER.vanner[0];
  await modal('besok', { f: { kod: v.kod, namn: v.namn, burk: v.burk } }); await pg.waitForTimeout(800); await ta(pg);   // 7 besöket
  await pg.close();
  return bilder;
}

// sätter ihop bilden i en sida som laddar spelets egna moduler (typsnitt, figurer, palett)
const kompPg = await br.newPage({ viewport: { width: 400, height: 400 } });
await kompPg.goto(`http://127.0.0.1:${PORT}/?lang=en&notch=1&dag=2026-11-20`);
await kompPg.waitForFunction(() => window.__jl?.ready, null, { timeout: 20000 });

for (const lang of SPRAK) for (const enh of ENHETER) {
  const E = ENHET[enh];
  const raka = await rakor(E, lang);
  const mapp = path.join(ROOT, 'app', 'store', 'skarmbilder', lang);
  fs.mkdirSync(mapp, { recursive: true });
  for (let i = 0; i < raka.length; i++) {
    const png = await kompPg.evaluate(async ([E, b64, rub, stor, bg]) => {
      const F = await import('/js/font.js'), A = await import('/js/art.js'), Gx = await import('/js/gfx.js');
      const { P, W, H } = E, w = W / P, h = H / P;
      const im = new Image(); im.src = 'data:image/png;base64,' + b64; await im.decode();
      const sw = im.width / P, sh = im.height / P;         // skärmbilden i bildpunkter
      const L = document.createElement('canvas'); L.width = w; L.height = h;
      const c = L.getContext('2d'); c.imageSmoothingEnabled = false;
      // bakgrund: platt med små stjärnor i en ljusare ton
      c.fillStyle = bg[0]; c.fillRect(0, 0, w, h);
      let s = 7; const r = () => ((s = (s * 16807) % 2147483647) / 2147483647);
      for (let k = 0; k < 40; k++) { const x = Math.floor(r() * w), y = Math.floor(r() * h); c.fillStyle = k % 3 ? bg[1] : '#fff8ec'; c.fillRect(x, y, 1, 1); if (k % 4 === 0) { c.fillRect(x - 1, y, 3, 1); c.fillRect(x, y - 1, 1, 3); } }
      // ramen runt skärmbilden
      const fx = Math.round((w - sw) / 2), fy = h - Math.ceil(sh) - 14;
      const ram = (x, y, ww, hh, col) => { c.fillStyle = col; c.fillRect(x + 2, y, ww - 4, hh); c.fillRect(x + 1, y + 1, ww - 2, hh - 2); c.fillRect(x, y + 2, ww, hh - 4); };
      ram(fx - 4 + 3, fy - 4 + 3, sw + 8, sh + 8, 'rgba(42,28,30,0.28)');   // markskugga
      ram(fx - 4, fy - 4, Math.ceil(sw) + 8, Math.ceil(sh) + 8, Gx.PAL.ink0);
      ram(fx - 3, fy - 3, Math.ceil(sw) + 6, Math.ceil(sh) + 6, Gx.PAL.ink2);
      // rubriken: 4× (3× om den blir för lång), högst tre rader, centrerad ovanför den stora Jarlingen
      let sc = 4, rader = F.wrap(rub, w - 24, sc);
      if (rader.length > 3) { sc = 3; rader = F.wrap(rub, w - 24, sc); }
      const lh = (F.LINE + 1) * sc, ty = 14 + 6 * sc;
      rader.forEach((ln, i) => F.text(c, ln, w / 2, ty + i * lh, { scale: sc, color: Gx.PAL.ink0, align: 'c', shadow: '#fff8ec' }));
      const textSlut = ty + rader.length * lh;
      // den stora Jarlingen (3×) sitter på ramens överkant till höger
      const J = document.createElement('canvas'); J.width = 110; J.height = 100;
      const jc = J.getContext('2d'); jc.imageSmoothingEnabled = false;
      A.creature(jc, stor[0], 55, 94, { pose: stor[1], t: stor[1] === 'glad' ? 0.05 : 0, hatt: stor[2] || undefined, noShadow: true, noGlow: false, big: true });
      const K = 2, jx = Math.min(w - 104 * K, fx + Math.ceil(sw) - 55 * K - 60), jy = fy - 4 - 94 * K;
      c.drawImage(J, jx, jy, 110 * K, 100 * K);
      const ut = document.createElement('canvas'); ut.width = W; ut.height = H;
      const u = ut.getContext('2d'); u.imageSmoothingEnabled = false;
      u.drawImage(L, 0, 0, W, H);
      u.drawImage(im, fx * P, fy * P);
      return { png: ut.toDataURL('image/png').split(',')[1], textSlut, jTopp: jy + 94 * K - 50 * K, okand: !F.known(rub) };
    }, [E, raka[i], RUB[lang][i], STOR[i], BG[i]]);
    if (png.okand) fel.push(`${lang} ${i + 1}: tecken som typsnittet saknar i «${RUB[lang][i]}»`);
    fs.writeFileSync(path.join(mapp, `${enh}-${i + 1}.png`), Buffer.from(png.png, 'base64'));
  }
  console.log(`✓ ${lang} ${enh}: ${raka.length} bilder`);
}
await br.close(); srv.close?.();
console.log(fel.length ? 'FEL:\n' + fel.join('\n') : 'inga sidfel');
process.exit(fel.length ? 1 : 0);
