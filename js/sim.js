// Wrens fysik: springa fram och tillbaka på avsatsen, hoppa, dubbelhoppa, glidflyga, uppvindar, faror och fjädrar.
// Ren JS utan canvas (provet tools/balans.mjs kör den i node). Spelet ritar bara det som står här.
import { PW, ledgeX, ledgeDX, crowPos, gearPos, batPos } from './world.js';
import { FLOOR_H } from './data.js';

export const K = {
  RUN: 56, GLIDE_RUN: 74, GRAV: 640, JUMP: 310, JUMP2: 285, GLIDE_FALL: 34, WIND_ACC: 1500, WIND_MAX: 230,
  W: 8, H: 11,                       // Wrens kropp (fötterna i x,y)
};
// kite = { glide: 0..5, dubbel: 0|1, magnet: 0..3, silk: bool }
export const glideTime = (k) => (1.0 + 0.3 * (k.glide || 0)) * (k.silk ? 1.3 : 1);
export const magnetR = (k) => [0, 26, 40, 56][k.magnet || 0];

export function newWren(T, floor, kite) {
  const F = T.floor(floor);
  return { T, kite, x: PW / 2 - 30, y: F.y0, vx: 0, vy: 0, dir: 1, ground: F.ledges[0], gf: floor, stam: glideTime(kite), gliding: false,
    jumps: 0, t: 0, dead: false, hitBy: null, glideT: 0, winds: new Set(), got: new Set(), best: F.y0, top: floor, landT: 0 };
}

// ledges i våningarna runt Wren (golv + avsatser)
function near(W) {
  const f = Math.max(0, Math.floor(W.y / FLOOR_H)), out = [];
  for (let k = f - 1; k <= f + 1; k++) { const F = W.T.floor(k); if (F) out.push(F); }
  return out;
}

// ett steg. inp = { press: bool (nytt tryck), hold: bool }. → lista med händelser
export function step(W, inp, dt) {
  const ev = [];
  if (W.dead) return ev;
  W.t += dt;
  const t = W.t, floors = near(W);
  if (W.ground) {
    const l = W.ground, lx = ledgeX(l, t);
    W.x += ledgeDX(l, t, dt);
    W.x += W.dir * K.RUN * dt;
    // vänd vid kanten (och vid spikar: Wren är försiktig när hon springer)
    let a = lx + 3, b = lx + l.w - 3;
    if (l.spike) { const s0 = l.spike[0] + (lx - l.x), s1 = l.spike[1] + (lx - l.x); if (W.x < s0) b = Math.min(b, s0 - 4); else a = Math.max(a, s1 + 4); }
    // tornväggen räknas som kant (annars fastnar hon mot väggen på golvavsatsen, som är hela bredden)
    a = Math.max(a, 4); b = Math.min(b, PW - 4);
    if (W.x > b) { W.x = b; W.dir = -1; } else if (W.x < a) { W.x = a; W.dir = 1; }
    W.y = l.y;
    if (inp.press) { W.vy = K.JUMP; W.ground = null; W.jumps = 1; ev.push({ t: 'hopp' }); }
  } else {
    if (inp.press && W.jumps < 1 + (W.kite.dubbel ? 1 : 0)) { W.vy = K.JUMP2; W.jumps++; ev.push({ t: 'dubbelhopp' }); }
    W.vy -= K.GRAV * dt;
    W.gliding = !!(inp.hold && W.vy < 0 && W.stam > 0);
    if (W.gliding) { W.vy = Math.max(W.vy, -K.GLIDE_FALL); W.stam = Math.max(0, W.stam - dt); W.glideT += dt; }
    // uppvindar
    for (const F of floors) for (let i = 0; i < F.winds.length; i++) {
      const z = F.winds[i];
      if (W.x > z.x && W.x < z.x + z.w && W.y > z.y - 4 && W.y < z.y + z.h) {
        W.vy = Math.min(K.WIND_MAX * (W.gliding ? 1 : 0.75), W.vy + K.WIND_ACC * (W.gliding ? 1 : 0.6) * dt);
        const key = F.f + ':' + i; if (!W.winds.has(key)) { W.winds.add(key); ev.push({ t: 'vind' }); }
      }
    }
    const sp = W.gliding ? K.GLIDE_RUN : K.RUN;
    W.x += W.dir * sp * dt;
    if (W.x > PW - 5) { W.x = PW - 5; W.dir = -1; } else if (W.x < 5) { W.x = 5; W.dir = 1; }
    const py = W.y;
    W.y += W.vy * dt;
    // landa (genom avsatser underifrån, på dem ovanifrån)
    if (W.vy <= 0) {
      for (const F of floors) for (const l of F.ledges) {
        if (py >= l.y - 0.01 && W.y <= l.y) {
          const lx = ledgeX(l, t);
          if (W.x >= lx - 3 && W.x <= lx + l.w + 3) {
            W.y = l.y; W.vy = 0; W.ground = l; W.gliding = false; W.jumps = 0; W.stam = glideTime(W.kite); W.landT = t;
            if (l.spike) { const s0 = l.spike[0] + (lx - l.x), s1 = l.spike[1] + (lx - l.x); if (W.x > s0 - 3 && W.x < s1 + 3) { hit(W, 'spike', ev); return ev; } }
            ev.push({ t: 'landa', l });
            if (l.base && F.f >= 1 && l.y === F.y0) ev.push({ t: 'klocka', floor: F.f - 1 });   // klockavsatsen = nästa våningens golv
            break;
          }
        }
      }
    }
  }
  W.best = Math.max(W.best, W.y);
  W.top = Math.max(W.top, Math.floor((W.y + 1) / FLOOR_H));
  // faror: kråkor och kugghjul
  const cx = W.x, cy = W.y + K.H / 2;
  for (const F of floors) {
    for (const c of F.crows) { const p = crowPos(c, t); if (Math.abs(p.x - cx) < 8 && Math.abs(p.y - cy) < 8) { hit(W, 'kra', ev); return ev; } }
    for (const g of F.gears) { const p = gearPos(g, t); if ((p.x - cx) ** 2 + (p.y - cy) ** 2 < (g.r + 4) ** 2) { hit(W, 'kugge', ev); return ev; } }
    for (const b of F.bats || []) { const p = batPos(b, t); if (Math.abs(p.x - cx) < 7 && Math.abs(p.y - cy) < 6) { hit(W, 'fladder', ev); return ev; } }
  }
  // lyktan i Lyktloftet (1.1)
  for (const F of floors) {
    const L = F.lantern, key = 'L' + F.f;
    if (L && !W.got.has(key) && (L.x - cx) ** 2 + (L.y - cy) ** 2 < 12 * 12) { W.got.add(key); ev.push({ t: 'lykta', i: L.i, x: L.x, y: L.y }); }
  }
  // fjädrar (magneten gör räckvidden större)
  const R = 9 + magnetR(W.kite);
  for (const F of floors) for (const fe of F.feathers) {
    const key = F.f + ':' + fe.i;
    if (W.got.has(key)) continue;
    if ((fe.x - cx) ** 2 + (fe.y - cy) ** 2 < R * R) { W.got.add(key); ev.push({ t: 'fjader', x: fe.x, y: fe.y }); }
  }
  return ev;
}
function hit(W, by, ev) { W.dead = true; W.hitBy = by; W.ground = null; ev.push({ t: 'traff', by }); }
