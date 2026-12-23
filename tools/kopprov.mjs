// Köpprov med ?testkop=1: varje köp ger det det lovar, och engångsköp kan inte köpas två gånger. node tools/kopprov.mjs
import { chromium } from 'playwright';
import { startServer } from './serve.mjs';
const P = 9000 + Math.floor(Math.random() * 900); await startServer(P);
const br = await chromium.launch({ args: ['--use-angle=d3d11', '--enable-gpu', '--ignore-gpu-blocklist'] }); const pg = await br.newPage({ viewport: { width: 393, height: 852 } });
const errs = []; pg.on('pageerror', (e) => errs.push(e.message));
await pg.route('**/*.8bitcat.io/**', (r) => r.fulfill({ status: 200, contentType: 'application/json', body: '{"kod":"482915","vanner":[]}' }));
await pg.goto(`http://127.0.0.1:${P}/?testkop=1&notch=1`); await pg.evaluate(() => localStorage.clear());
await pg.goto(`http://127.0.0.1:${P}/?testkop=1&notch=1`); await pg.waitForFunction(() => window.__jl?.ready);
let fel = 0; const kolla = (ok, msg) => { console.log((ok ? '✓ ' : '✗ ') + msg); if (!ok) fel++; };
const r = await pg.evaluate(async () => {
  const Sc = await import('/js/screens.js'), St = await import('/js/state.js'), J8 = await import('/js/jarling.js');
  J8.hatch(St.jar());
  const o = {}, g0 = St.S.glimmer;
  await Sc.doBuy('glimmerburk'); o.glim = St.S.glimmer - g0;
  await Sc.doBuy('glimmerburk'); o.glim2 = St.S.glimmer - g0;
  const g1 = St.S.glimmer; await Sc.doBuy('startpaket'); o.start = St.S.glimmer - g1; o.startFurn = St.ownsFurn('svampsang') && St.ownsFurn('guldlykta');
  const g2 = St.S.glimmer; await Sc.doBuy('startpaket'); o.start2 = St.S.glimmer - g2;
  o.jars0 = St.S.jars.length; await Sc.doBuy('andraagget'); o.jars1 = St.S.jars.length; o.fam = St.S.jars[1]?.fam; o.egg = St.S.jars[1]?.stage;
  await Sc.doBuy('andraagget'); o.jars2 = St.S.jars.length;
  o.tema0 = St.ownsTheme('stjarnnatt'); await Sc.doBuy('formlyktan'); o.tema1 = St.ownsTheme('stjarnnatt') && St.ownsTheme('korall') && St.ownsTheme('guldglas'); o.lykta = St.owns('formlyktan');
  // Hela burken på en ny spelare
  localStorage.clear();
  return o;
});
const h = await pg.evaluate(async () => { location.reload(); return 1; }).catch(() => 1);
await pg.waitForFunction(() => window.__jl?.ready);
const r2 = await pg.evaluate(async () => {
  const Sc = await import('/js/screens.js'), St = await import('/js/state.js');
  const g0 = St.S.glimmer; await Sc.doBuy('helaburken');
  return { g: St.S.glimmer - g0, jars: St.S.jars.length, agg: St.owns('andraagget'), lykta: St.owns('formlyktan'), start: St.owns('startpaket'), tema: St.ownsTheme('korall'), furn: St.ownsFurn('guldlykta'), igen: await (await import('/js/shop.js')).buy('andraagget') };
});
console.log(r2);
kolla(r2.g === 3300 && r2.jars === 2 && r2.agg && r2.lykta && r2.start && r2.tema && r2.furn && r2.igen === 'owned', 'Hela burken ger allt: 3 300 glimmer, andra burken, lyktan, temana, möblerna; Andra ägget räknas som ägt');
console.log(r);
kolla(r.glim === 500 && r.glim2 === 1000, 'Glimmerburk ger 500 varje gång');
kolla(r.start === 300 && r.startFurn && r.start2 === 0, 'Startburken ger 300 + Svampsäng + Guldlykta, en gång');
kolla(r.jars0 === 1 && r.jars1 === 2 && r.fam === 's' && r.egg === 0 && r.jars2 === 2, 'Andra ägget ger en burk med skymningsägg, en gång');
kolla(!r.tema0 && r.tema1 && r.lykta, 'Formlyktan ger de tre sällsynta temana');
console.log(errs.length ? 'SIDFEL: ' + errs.join(' | ') : 'inga sidfel');
await br.close(); process.exit(fel ? 1 : 0);
