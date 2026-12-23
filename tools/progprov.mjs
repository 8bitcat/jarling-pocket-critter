// Progressionsprov: spolar fram tiden dag för dag och sköter Jarlingen på olika sätt.
// Kollar att den förvandlas genom alla steg, att formen följer omsorgen, att sviten räknas och att ett nytt ägg kommer.
// node tools/progprov.mjs
import { chromium } from 'playwright';
import { startServer } from './serve.mjs';
const P = 9000 + Math.floor(Math.random() * 900); await startServer(P);
const br = await chromium.launch({ args: ['--use-angle=d3d11', '--enable-gpu', '--ignore-gpu-blocklist'] }); const pg = await br.newPage({ viewport: { width: 393, height: 852 } });
const errs = []; pg.on('pageerror', (e) => errs.push(e.message));
await pg.route('**/*.8bitcat.io/**', (r) => r.fulfill({ status: 200, contentType: 'application/json', body: '{"kod":"482915","vanner":[]}' }));
let fel = 0; const kolla = (ok, msg) => { console.log((ok ? '✓ ' : '✗ ') + msg); if (!ok) fel++; };
// ett datum utanför vinterveckan (19 dec–6 jan): då blir en Hoppling alltid Snöhopp
async function kor(plan) {
  await pg.goto(`http://127.0.0.1:${P}/?notch=1&prov`); await pg.evaluate(() => { localStorage.clear(); localStorage.setItem('jarling.prov.off', String(new Date(2027, 1, 15, 12).getTime() - Date.now())); });
  await pg.goto(`http://127.0.0.1:${P}/?notch=1&prov`); await pg.waitForFunction(() => window.__jl?.ready);
  return pg.evaluate(async (plan) => {
    const J8 = await import('/js/jarling.js'), St = await import('/js/state.js');
    const J = St.jar(); J8.hatch(J);
    const log = [J.form];
    for (let d = 0; d < plan.dagar; d++) {
      const k = plan.sätt[d % plan.sätt.length];
      for (const a of k) { if (a === 'mossa') J8.feed('mossa', J); if (a === 'bar') J8.feed('bar', J); if (a === 'lek') J8.played(5, J); if (a === 'stad') J8.cleaned(J); if (a === 'besok') J8.visited(J); if (a === 'sov') { J8.sleep(J); St.spola(8); J8.wake(J); St.spola(-8); } }
      if (log[log.length - 1] !== J.form) log.push(J.form);
      if (plan.nyttAgg && J8.newEggReady(J)) { J8.newEgg(J); J8.hatch(J); log.push('|', J.form); }
      St.spola(24); St.markDay(); J8.tick(J); J.mat = 80; J.lek = 80; J.ren = 90;
    }
    return { log, stage: J.stage, vuxen: J8.isAdult(J), agg: J8.newEggReady(J), svit: St.streakNow(), forms: Object.keys(St.S.forms).length, glim: St.S.glimmer };
  }, plan);
}
// lek + bär → hopp-grenen; städ + sov → glans/dröm
let r = await kor({ dagar: 14, sätt: [['lek', 'bar'], ['lek', 'stad'], ['lek', 'sov']] });
console.log(r);
kolla(r.log[0] === 'pip' && r.log[1] === 'hopp', 'leka mest blir Hoppling');
kolla(r.stage === 4 && r.vuxen, 'fullvuxen efter 14 dagar (steg 4)');
kolla(r.svit >= 13, 'sviten räknas varje dag');
kolla(r.log[3] === 'stjarnhopp', 'första Jarlingen blir en vanlig vuxen form (Stjärnhopp), inte den sällsynta');
r = await kor({ dagar: 24, nyttAgg: true, sätt: [['lek', 'bar'], ['lek', 'stad'], ['lek', 'stad']] });
console.log(r);
kolla(r.log.indexOf('stjarnjarling') > r.log.indexOf('|') && r.log.indexOf('|') > 0, 'andra Jarlingen med svit 14+ och glada dagar blir Stjärnjarling');
r = await kor({ dagar: 16, sätt: [['bar', 'mossa', 'lek'], ['bar', 'stad']] });
console.log(r);
kolla(r.log[1] === 'bar', 'bär mest blir Bärling');
kolla(r.agg, 'ett nytt ägg efter vilodagarna');
r = await kor({ dagar: 14, sätt: [['mossa', 'besok'], ['mossa', 'besok', 'stad']] });
console.log(r);
kolla(r.log[1] === 'moss', 'mossa mest blir Mossling');
r = await kor({ dagar: 3, sätt: [['mossa']] });
kolla(r.stage === 1, 'bara en sorts omsorg räknas inte som omsorgsdag');
console.log(errs.length ? 'SIDFEL: ' + errs.join(' | ') : 'inga sidfel');
await br.close(); process.exit(fel ? 1 : 0);
