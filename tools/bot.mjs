// Botten: spelar tornet med den riktiga fysiken (sim.js) och ett enda finger – tryck = hopp, håll inne = glid.
// Den tittar framåt: provar ett hopp nu med olika långt glid och trycker när ett hopp landar högre utan att träffa något.
// Står den fast en stund hoppar den till en annan avsats (även nedåt), som en människa gör.
// Mäter sekunder per våning och antal fall, utan köp och med fulla drakdelar, och hur högt den kommer i dagens torn.
//   node tools/bot.mjs [antal våningar=40]
import { makeTower } from '../js/world.js';
import { newWren, step } from '../js/sim.js';

const DT = 1 / 120, GL = [0, 0.15, 0.3, 0.5, 0.8, 1.2, 9];
const clone = (W) => ({ ...W, winds: new Set(W.winds), got: new Set(W.got) });
function tj(W, g) {
  const S = clone(W); let first = true, gt = 0;
  for (let i = 0; i < 480; i++) {
    const hold = S.vy < 0 && gt < g; if (hold) gt += DT;
    const ev = step(S, { press: first, hold }, DT); first = false;
    for (const e of ev) { if (e.t === 'traff') return null; if (e.t === 'landa') return S.y; }
  }
  return null;
}
// kör från våning f0 tills tiden tar slut; dagens = ett liv
function run(T, kite, f0, { secs, floors, oneLife }) {
  let W = newWren(T, f0, kite), t = 0, plan = null, gt = 0, lastL = null, since = 0, cp = f0, last = 0, deaths = 0, k = 0;
  const per = [];
  while (t < secs && cp - f0 < floors) {
    let press = false;
    if (W.ground) {
      if (W.ground !== lastL) { lastL = W.ground; since = t; }
      plan = null; let best = null; const other = [];
      for (const g of GL) { const y = tj(W, g); if (y == null) continue; if (!best || y > best.y) best = { y, g }; if (Math.abs(y - W.y) > 1) other.push({ y, g }); }
      if (best && best.y > W.y + 4) { press = true; plan = best; gt = 0; }
      else if (t - since > 2.8 && other.length) { plan = other[Math.floor(Math.random() * other.length)]; press = true; gt = 0; }
    }
    const hold = !!plan && W.vy < 0 && gt < plan.g; if (hold) gt += DT;
    const ev = step(W, { press, hold }, DT); t += DT;
    for (const e of ev) {
      if (e.t === 'klocka' && e.floor + 1 > cp) { cp = e.floor + 1; per.push(+(t - last).toFixed(1)); last = t; }
      if (e.t === 'traff') { deaths++; if (oneLife) return { W, t, deaths, per, cp }; W = newWren(T, cp, kite); lastL = null; plan = null; }
    }
    if (t - last > 240) break;
  }
  return { W, t, deaths, per, cp };
}
const n = Number(process.argv[2] || 40);
const T = makeTower('kitebell');
for (const [namn, kite] of [['utan delar', { glide: 0, dubbel: 0, magnet: 0 }], ['fulla delar', { glide: 5, dubbel: 1, magnet: 3 }]]) {
  const r = run(T, kite, 0, { secs: 60 * 60, floors: n });
  console.log(`${namn}: ${r.cp}/${n} våningar på ${Math.floor(r.t / 60)} min ${Math.round(r.t % 60)} s, ${r.deaths} fall. Snitt ${(r.t / Math.max(1, r.cp)).toFixed(1)} s/våning`);
  console.log('  sekunder per våning:', r.per.join(' '));
}
for (const d of ['2026-12-14', '2026-12-15', '2027-01-01']) {
  const D = makeTower('dagens-' + d, { daily: true });
  const r = run(D, { glide: 0 }, 0, { secs: 600, floors: 99, oneLife: true });
  console.log(`dagens ${d}: ${Math.round(r.W.best / 8)} m på ${Math.round(r.t)} s (${r.deaths ? 'träffad' : 'tiden slut'})`);
}
