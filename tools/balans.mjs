// Provet för tornet: varje våning (huvudtornet 0–159 och fem dagens torn) ska gå att klara med grundglidet,
// utan köp. Kör: node tools/balans.mjs
import { makeTower, checkFloor, difficulty, PW } from '../js/world.js';
import { newWren, step, glideTime, K } from '../js/sim.js';

let fel = 0, rader = 0, faror = { kra: 0, kugge: 0, spik: 0, vind: 0, fjader: 0 };
const prova = (T, n, namn) => {
  for (let f = 0; f < n; f++) {
    const F = T.floor(f), bad = checkFloor(F);
    rader += F.ledges.length; faror.kra += F.crows.length; faror.kugge += F.gears.length; faror.spik += F.spikesN; faror.vind += F.winds.length; faror.fjader += F.feathers.length;
    for (const l of F.ledges) if (l.x < 0 || l.x + l.w > PW || (l.mv && (l.x - l.mv.amp < 0 || l.x + l.w + l.mv.amp > PW))) { fel++; console.log(namn, 'våning', f + 1, 'avsats utanför tornet', l); }
    if (bad.length) { fel++; console.log(namn, 'våning', f + 1, 'går inte att nå:', JSON.stringify(bad)); }
  }
};
prova(makeTower('kitebell'), 160, 'huvudtornet');
for (const d of ['2026-12-14', '2026-12-15', '2027-01-01', '2027-03-09', '2027-06-30']) prova(makeTower('dagens-' + d, { daily: true }), 30, 'dagens ' + d);

// räckvidden i fysiken: hur långt kommer Wren i sidled med och utan glid, upp 50 px?
function rackvidd(glid) {
  const T = { floor: () => ({ f: 0, y0: 0, ledges: [], crows: [], gears: [], winds: [], feathers: [] }) };
  const W = newWren(T, 0, { glide: 0 }); W.ground = null; W.y = 0; W.vy = K.JUMP; W.jumps = 1; W.x = 10; W.dir = 1;
  let maxX = 0;
  for (let i = 0; i < 400; i++) { step(W, { press: false, hold: glid }, 1 / 120); if (W.vy < 0 && W.y >= 50) maxX = W.x - 10; if (W.y < 50 && W.vy < 0) break; }
  return Math.round(maxX);
}
console.log('räckvidd 50 px upp: utan glid', rackvidd(false), 'px, med grundglid', rackvidd(true), 'px (glidtid', glideTime({}), 's)');
console.log('per våning i snitt:', Object.fromEntries(Object.entries(faror).map(([k, v]) => [k, (v / 310).toFixed(1)])), 'avsatser', (rader / 310).toFixed(1));
console.log('svårighet v1, v10, v20, v40:', [0, 9, 19, 39].map((f) => JSON.stringify(difficulty(f))).join('\n'));
console.log(fel ? `FEL: ${fel}` : 'OK: alla våningar går att nå');
process.exit(fel ? 1 : 0);
