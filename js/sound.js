// Jarlings ljud (skrivet för Jarling 18 dec 2026). Tre bussar: effekter, musik och rummets bakgrundsljud.
// Filerna ligger i audio/sfx/<namn>.m4a och audio/music/<namn>.m4a (lokal AI, se audio/KALLOR.md). Finns inte en fil
// spelas speldosans syntljud i stället, så varje tryck hörs ändå. Musik och effekter slås av var för sig.
const LAGRING = 'jarling.ljud';
const val = { music: true, sfx: true };
try { Object.assign(val, JSON.parse(localStorage.getItem(LAGRING) || '{}')); } catch { /* första starten */ }
const spara = () => { try { localStorage.setItem(LAGRING, JSON.stringify(val)); } catch { /* ok */ } };
export const soundOn = () => val.sfx;
export const musicOn = () => val.music;

const EFFEKTER = 'klick oppna stang fel kop gava streak mumsa pip kurr gaspa snark glas fanga guldfluga stad glitter forvandling klacka mobel present vakna amb_natt amb_dag'.split(' ');
let ac = null;
const buss = {};                       // effekter, musik, miljo: GainNode
const ljud = new Map();                // sökväg → AudioBuffer, eller null om filen saknas
const vantar = new Map();              // sökväg → Promise medan filen laddas

function motor() {
  if (!ac) {
    try { ac = new (window.AudioContext || window.webkitAudioContext)(); } catch { return null; }
    for (const [namn, start] of [['effekter', 0.9], ['musik', 0], ['miljo', 0]]) { buss[namn] = ac.createGain(); buss[namn].gain.value = start; buss[namn].connect(ac.destination); }
  }
  if (ac.state === 'suspended') ac.resume().catch(() => {});
  return ac;
}
function hamta(sokvag) {
  if (ljud.has(sokvag)) return Promise.resolve(ljud.get(sokvag));
  if (!vantar.has(sokvag)) {
    vantar.set(sokvag, (async () => {
      let b = null;
      try {
        const svar = await fetch(sokvag);
        // Capacitor på iPhone svarar ljudfiler med status 0 fast filen kom (APPLE-FEL.md); bara riktiga fel räknas
        if (svar.ok || svar.status === 0) b = await ac.decodeAudioData(await svar.arrayBuffer());
      } catch { b = null; }
      ljud.set(sokvag, b); vantar.delete(sokvag);
      return b;
    })());
  }
  return vantar.get(sokvag);
}
const sfx = (n) => `audio/sfx/${n}.m4a`;

// ---------- speldosans reservljud ----------
// «vågform styrka tonlängd: toner» (Hz, 0 = paus); s = sinus, t = triangel, q = fyrkant
const SYNT = {
  klick: 'q .04 .025: 1200', oppna: 't .08 .05: 523 659', stang: 't .08 .05: 659 523', fel: 'q .07 .12: 160',
  kop: 't .1 .08: 1047 1319 1568', gava: 't .11 .08: 523 784 1047 1568', streak: 't .08 .09: 784 988 1175',
  mumsa: 'q .05 .05: 220 0 240 0 210', pip: 's .09 .06: 1319 1760', kurr: 's .08 .08: 330 294 330',
  gaspa: 's .07 .12: 659 523 392', snark: 's .05 .3: 110 98', glas: 's .06 .06: 2637 3136',
  fanga: 's .08 .04: 1568 2093', guldfluga: 's .09 .05: 1568 2093 2637 3136', stad: 't .05 .03: 1760 1975',
  glitter: 's .06 .04: 2093 2637 3136 2637', forvandling: 't .12 .11: 523 659 784 1047 1319 1568 2093',
  klacka: 'q .07 .05: 300 0 260 0 420', mobel: 't .1 .06: 196 262', present: 't .1 .08: 784 1047 1319', vakna: 't .09 .1: 523 659 784 1047',
  fniss: 's .07 .045: 1568 1319 1760 1397 1976', spinna: 't .05 .12: 110 0 98 0 110',
};
const VAG = { s: 'sine', t: 'triangle', q: 'square' };
function ton(hz, start, langd, vag, styrka, mal) {
  const o = ac.createOscillator(), g = ac.createGain();
  o.type = vag; o.frequency.value = hz;
  g.gain.setValueAtTime(0, start);
  g.gain.linearRampToValueAtTime(styrka, start + Math.min(0.01, langd / 4));
  g.gain.exponentialRampToValueAtTime(0.0008, start + langd);
  o.connect(g); g.connect(mal);   // två anrop: äldre Safari returnerar inte noden från connect
  o.start(start); o.stop(start + langd + 0.05);
}
function synt(namn, vol) {
  const rad = SYNT[namn]; if (!rad) return;
  const [huvud, toner] = rad.split(':'), [v, styrka, langd] = huvud.split(' ');
  toner.trim().split(' ').map(Number).forEach((hz, i) => { if (hz) ton(hz, ac.currentTime + i * +langd, 1.8 * +langd, VAG[v], +styrka * vol, buss.effekter); });
}
export function play(namn, vol = 1, rate = 1) {
  if (!val.sfx || !motor()) return;
  const b = ljud.get(sfx(namn));
  if (!b) { if (!ljud.has(sfx(namn))) hamta(sfx(namn)); synt(namn, vol); return; }
  const kalla = ac.createBufferSource(), g = ac.createGain();
  kalla.buffer = b; kalla.playbackRate.value = rate; g.gain.value = vol;
  kalla.connect(g); g.connect(buss.effekter); kalla.start();
}

// ---------- musik och rummets ljud ----------
// reservmusik: speldosa i åttondelar över en bas i fjärdedelar (midinoter, 0 = paus)
const SLINGOR = {
  meny: [80, '48 55 52 55 45 52 47 55', '76 0 79 84 0 79 76 0 74 0 72 74 0 76 79 0'],
  natt: [60, '45 52 48 52 43 50 47 50', '69 0 0 72 0 0 76 0 74 0 0 72 0 0 69 0'],
  lek: [116, '48 55 50 57 45 52 47 55', '72 76 79 76 81 79 76 74 72 74 76 79 84 81 79 0'],
};
function speldosa(namn) {
  const [bpm, basRad, melRad] = SLINGOR[namn], bas = basRad.split(' ').map(Number), mel = melRad.split(' ').map(Number);
  const atton = 30 / bpm, hz = (m) => 440 * 2 ** ((m - 69) / 12);
  let steg = 0, nasta = ac.currentTime + 0.5;
  const klocka = setInterval(() => {
    for (; nasta < ac.currentTime + 0.3; nasta += atton, steg++) {
      const m = mel[steg % mel.length];
      if (m) ton(hz(m), nasta, 1.6 * atton, 'triangle', 0.1, buss.musik);
      if (!(steg & 1)) ton(hz(bas[(steg >> 1) % bas.length]), nasta, 1.9 * atton, 'sine', 0.16, buss.musik);
    }
  }, 100);
  return { stop: () => clearInterval(klocka) };
}
// en slinga per buss; byte tonar ut den gamla och in den nya
const spar = { musik: { namn: null, kalla: null, niva: 0.34, pa: () => val.music }, miljo: { namn: null, kalla: null, niva: 0.3, pa: () => val.sfx } };
async function slinga(bussNamn, namn, sokvag) {
  const S = spar[bussNamn];
  if (S.namn === namn) return;
  S.namn = namn;
  if (!motor()) return;
  const g = buss[bussNamn].gain;
  g.cancelScheduledValues(ac.currentTime); g.setTargetAtTime(0, ac.currentTime, 0.25);
  const gammal = S.kalla; S.kalla = null;
  if (gammal) setTimeout(() => { try { gammal.stop(); } catch { /* redan stoppad */ } }, 900);
  if (!namn) return;
  const b = await hamta(sokvag);
  if (S.namn !== namn) return;            // hann bytas medan filen laddades
  if (b) {
    const k = ac.createBufferSource(); k.buffer = b; k.loop = true; k.connect(buss[bussNamn]);
    k.start(ac.currentTime + 0.6); S.kalla = k;
  } else if (bussNamn === 'musik' && SLINGOR[namn]) S.kalla = speldosa(namn);
  else return;
  g.setTargetAtTime(S.pa() ? S.niva : 0, ac.currentTime + 0.5, 0.5);
}
export const music = (namn) => slinga('musik', namn, `audio/music/${namn}.m4a`);
export const ambience = (namn) => slinga('miljo', namn, sfx(namn));
const vrid = (bussNamn) => { if (ac) buss[bussNamn].gain.setTargetAtTime(spar[bussNamn].kalla && spar[bussNamn].pa() ? spar[bussNamn].niva : 0, ac.currentTime, 0.2); };
export function setMusic(pa) { val.music = !!pa; spara(); vrid('musik'); }
export function setSfx(pa) { val.sfx = !!pa; spara(); vrid('miljo'); }
// iOS släpper fram ljudet först efter ett tryck: då startar motorn och effekterna laddas
export function unlock() { if (motor()) EFFEKTER.forEach((n) => hamta(sfx(n))); }
document.addEventListener('visibilitychange', () => { if (ac) (document.hidden ? ac.suspend() : ac.resume()).catch(() => {}); });
