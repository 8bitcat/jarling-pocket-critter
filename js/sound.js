// Ljudet. Filerna i audio/sfx och audio/music görs av vår lokala AI (ACE-Step + Stable Audio, ai-ljud/jl_kedja.sh;
// tills den har gått ligger AI-ljud från våra andra spel som reserv, se audio/KALLOR.md).
// Saknas en fil spelas en enkel syntton i stället, så att varje tryck alltid hörs. Musik och ljud slås av var för sig.
const KEY = 'jarling.ljud';
const S = (() => { try { return { music: true, sfx: true, ...JSON.parse(localStorage.getItem(KEY) || '{}') }; } catch { return { music: true, sfx: true }; } })();
const persist = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch { /* ok */ } };
export const soundOn = () => S.sfx, musicOn = () => S.music;

let ac = null, master = null, musicGain = null, ambGain = null, glideGain = null;
const bufs = new Map(), missing = new Set();
const SFX = ['klick', 'oppna', 'stang', 'fel', 'kop', 'gava', 'streak', 'mumsa', 'pip', 'kurr', 'gaspa', 'snark', 'glas', 'fanga', 'guldfluga', 'stad', 'glitter', 'forvandling', 'klacka', 'mobel', 'present', 'vakna', 'amb_natt', 'amb_dag'];
const MUSIC = ['meny', 'natt', 'lek'];

function ctxOk() {
  if (!ac) {
    try {
      ac = new (window.AudioContext || window.webkitAudioContext)();
      master = ac.createGain(); master.gain.value = 0.9; master.connect(ac.destination);
      musicGain = ac.createGain(); musicGain.gain.value = 0; musicGain.connect(ac.destination);
      ambGain = ac.createGain(); ambGain.gain.value = 0; ambGain.connect(ac.destination);
      glideGain = ac.createGain(); glideGain.gain.value = 0; glideGain.connect(ac.destination);
    } catch { return false; }
  }
  if (ac.state === 'suspended') ac.resume().catch(() => {});
  return true;
}
async function loadBuf(path) {
  if (bufs.has(path)) return bufs.get(path);
  if (missing.has(path)) return null;
  try {
    const r = await fetch(path);
    // iPhone: Capacitors filserver svarar ljudfiler med status 0 (ok = false) fast filen kom (APPLE-FEL.md, Beacon Beat 5c97e93).
    if ((!r.ok && r.status !== 0)) throw 0;
    const b = await ac.decodeAudioData(await r.arrayBuffer());
    bufs.set(path, b);
    return b;
  } catch { missing.add(path); return null; }
}
export function preload() { if (!ctxOk()) return; for (const n of SFX) loadBuf(`audio/sfx/${n}.m4a`); }

// reservljud: korta synttoner. [vågform, frekvenser, längd per ton, styrka]
const SYN = {
  klick: ['square', [1200], 0.025, 0.04], oppna: ['triangle', [523, 659], 0.05, 0.08], stang: ['triangle', [659, 523], 0.05, 0.08], fel: ['square', [160], 0.12, 0.07],
  kop: ['triangle', [1047, 1319, 1568], 0.08, 0.1], gava: ['triangle', [523, 784, 1047, 1568], 0.08, 0.11], streak: ['triangle', [784, 988, 1175], 0.09, 0.08],
  mumsa: ['square', [220, 0, 240, 0, 210], 0.05, 0.05], pip: ['sine', [1319, 1760], 0.06, 0.09], kurr: ['sine', [330, 294, 330], 0.08, 0.08],
  gaspa: ['sine', [659, 523, 392], 0.12, 0.07], snark: ['sine', [110, 98], 0.3, 0.05], glas: ['sine', [2637, 3136], 0.06, 0.06],
  fanga: ['sine', [1568, 2093], 0.04, 0.08], guldfluga: ['sine', [1568, 2093, 2637, 3136], 0.05, 0.09], stad: ['triangle', [1760, 1975], 0.03, 0.05],
  glitter: ['sine', [2093, 2637, 3136, 2637], 0.04, 0.06], forvandling: ['triangle', [523, 659, 784, 1047, 1319, 1568, 2093], 0.11, 0.12],
  klacka: ['square', [300, 0, 260, 0, 420], 0.05, 0.07], mobel: ['triangle', [196, 262], 0.06, 0.1], present: ['triangle', [784, 1047, 1319], 0.08, 0.1],
  vakna: ['triangle', [523, 659, 784, 1047], 0.1, 0.09],
};
function synth(name, vol) {
  const d = SYN[name]; if (!d) return;
  const [type, freqs, len, gain] = d;
  freqs.forEach((f, i) => {
    if (!f) return;
    const o = ac.createOscillator(), g = ac.createGain(), t0 = ac.currentTime + i * len;
    o.type = type; o.frequency.value = f;
    g.gain.setValueAtTime(0, t0); g.gain.linearRampToValueAtTime(gain * vol, t0 + 0.005); g.gain.exponentialRampToValueAtTime(0.0008, t0 + len * 1.8);
    o.connect(g); g.connect(master); o.start(t0); o.stop(t0 + len * 2);
  });
}
export function play(name, vol = 1, rate = 1) {
  if (!S.sfx || !ctxOk()) return;
  const b = bufs.get(`audio/sfx/${name}.m4a`);
  if (!b) { loadBuf(`audio/sfx/${name}.m4a`); synth(name, vol); return; }
  const src = ac.createBufferSource(), g = ac.createGain();
  src.buffer = b; src.playbackRate.value = rate; g.gain.value = vol;
  src.connect(g); g.connect(master); src.start();
}
// figurens röst när texten skrivs fram: ett kort mummel i figurens tonläge
let lastBlip = 0;
export function blip(pitch = 'mellan') {
  if (!S.sfx || !ctxOk()) return;
  const now = performance.now();
  if (now - lastBlip < 70) return;
  lastBlip = now;
  const f = ({ lag: 150, mellan: 250, hog: 380 })[pitch] || 250;
  const o = ac.createOscillator(), g = ac.createGain(), t0 = ac.currentTime;
  o.type = 'square'; o.frequency.value = f * (0.9 + Math.random() * 0.25);
  g.gain.setValueAtTime(0.028, t0); g.gain.exponentialRampToValueAtTime(0.001, t0 + 0.05);
  o.connect(g); g.connect(master); o.start(t0); o.stop(t0 + 0.06);
}

// reservmusik: pentatoniska slingor (midinoter, 0 = paus), melodi i åttondelar och bas i fjärdedelar
const PAT = {
  meny: { bpm: 80, bas: [48, 55, 52, 55, 45, 52, 47, 55], mel: [76, 0, 79, 84, 0, 79, 76, 0, 74, 0, 72, 74, 0, 76, 79, 0] },
  natt: { bpm: 60, bas: [45, 52, 48, 52, 43, 50, 47, 50], mel: [69, 0, 0, 72, 0, 0, 76, 0, 74, 0, 0, 72, 0, 0, 69, 0] },
  lek: { bpm: 116, bas: [48, 55, 50, 57, 45, 52, 47, 55], mel: [72, 76, 79, 76, 81, 79, 76, 74, 72, 74, 76, 79, 84, 81, 79, 0] },
};
function synthMusic(name) {
  const p = PAT[name], len = 60 / p.bpm / 2;
  let i = 0, next = ac.currentTime + 0.5;
  const note = (m, t, d, type, vol) => {
    const o = ac.createOscillator(), g = ac.createGain();
    o.type = type; o.frequency.value = 440 * 2 ** ((m - 69) / 12);
    g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vol, t + 0.01); g.gain.exponentialRampToValueAtTime(0.0008, t + d);
    o.connect(g); g.connect(musicGain); o.start(t); o.stop(t + d + 0.05);
  };
  const id = setInterval(() => {
    while (next < ac.currentTime + 0.3) {
      const m = p.mel[i % p.mel.length]; if (m) note(m, next, len * 1.6, 'triangle', 0.1);
      if (i % 2 === 0) note(p.bas[(i >> 1) % p.bas.length], next, len * 1.9, 'sine', 0.16);
      next += len; i++;
    }
  }, 100);
  return { stop: () => clearInterval(id) };
}

// musik och bakgrundsljud: en slinga i taget av varje, mjuk övergång
const loops = { music: { name: null, src: null, gain: () => musicGain, vol: 0.34 }, amb: { name: null, src: null, gain: () => ambGain, vol: 0.3 }, glide: { name: null, src: null, gain: () => glideGain, vol: 0.5 } };
async function setLoop(kind, name, path) {
  const L = loops[kind];
  if (L.name === name) return;
  L.name = name;
  if (!ctxOk()) return;
  const g = L.gain(), t = ac.currentTime;
  g.gain.cancelScheduledValues(t); g.gain.setTargetAtTime(0, t, 0.25);
  const old = L.src; L.src = null;
  if (old) setTimeout(() => { try { old.stop(); } catch { /* ok */ } }, 900);
  if (!name) return;
  const b = await loadBuf(path);
  if (L.name !== name) return;
  if (!b) {
    // ingen musikfil (AI-musiken kommer med självuppdateringen): en enkel syntslinga, så att musiken ändå hörs
    if (kind === 'music' && PAT[name]) { L.src = synthMusic(name); g.gain.setTargetAtTime(S.music ? L.vol : 0, ac.currentTime + 0.4, 0.5); }
    return;
  }
  const src = ac.createBufferSource(); src.buffer = b; src.loop = true; src.connect(g);
  src.start(ac.currentTime + (kind === 'glide' ? 0 : 0.6)); L.src = src;
  const on = kind === 'music' ? S.music : S.sfx;
  g.gain.setTargetAtTime(on ? L.vol : 0, ac.currentTime + (kind === 'glide' ? 0.02 : 0.6), kind === 'glide' ? 0.08 : 0.5);
}
export const music = (name) => setLoop('music', name, `audio/music/${name}.m4a`);
export const ambience = (name) => setLoop('amb', name, `audio/sfx/${name}.m4a`);
// en extra slinga (t.ex. eldflugornas surr i leken)
export function loopOn(name, vol = 0.5) { loops.glide.vol = vol; setLoop('glide', name, `audio/sfx/${name}.m4a`); }
export function loopOff() { setLoop('glide', null, null); }
export function setMusic(on) { S.music = !!on; persist(); if (ac) musicGain.gain.setTargetAtTime(on && loops.music.src ? loops.music.vol : 0, ac.currentTime, 0.2); }
export function setSfx(on) { S.sfx = !!on; persist(); if (ac) { ambGain.gain.setTargetAtTime(on && loops.amb.src ? loops.amb.vol : 0, ac.currentTime, 0.2); glideGain.gain.setTargetAtTime(on && loops.glide.src ? loops.glide.vol : 0, ac.currentTime, 0.1); } }
// iOS: ljudet får starta först efter ett tryck
export function unlock() { if (ctxOk()) preload(); }
document.addEventListener('visibilitychange', () => { if (!ac) return; if (document.hidden) ac.suspend().catch(() => {}); else ac.resume().catch(() => {}); });
export const _sound = { SFX, MUSIC };
