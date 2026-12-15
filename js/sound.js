// Ljudet. Filerna i audio/sfx och audio/music görs av vår lokala AI (ACE-Step + Stable Audio, ai-ljud/kb_kedja.sh).
// Saknas en fil spelas en enkel syntton i stället, så att varje tryck alltid hörs. Musik och ljud slås av var för sig.
const KEY = 'kitebell.ljud';
const S = (() => { try { return { music: true, sfx: true, ...JSON.parse(localStorage.getItem(KEY) || '{}') }; } catch { return { music: true, sfx: true }; } })();
const persist = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch { /* ok */ } };
export const soundOn = () => S.sfx, musicOn = () => S.music;

let ac = null, master = null, musicGain = null, ambGain = null, glideGain = null;
const bufs = new Map(), missing = new Set();
const SFX = ['klick', 'oppna', 'stang', 'fel', 'hopp', 'dubbelhopp', 'landa', 'fjader', 'klocka', 'vakna', 'vind', 'kra', 'kugge', 'fall', 'kop', 'gava', 'del_ny', 'streak', 'rekord', 'varld', 'halsning', 'amb_torn', 'amb_glid', 'lykta', 'fladder', 'samling'];
const MUSIC = ['meny', 'klattra', 'urverk', 'lykta'];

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
    if (!r.ok) throw 0;
    const b = await ac.decodeAudioData(await r.arrayBuffer());
    bufs.set(path, b);
    return b;
  } catch { missing.add(path); return null; }
}
export function preload() { if (!ctxOk()) return; for (const n of SFX) loadBuf(`audio/sfx/${n}.m4a`); }

// reservljud: korta synttoner. [vågform, frekvenser, längd per ton, styrka]
const SYN = {
  klick: ['square', [1200], 0.025, 0.04], oppna: ['triangle', [392, 523], 0.05, 0.08], stang: ['triangle', [523, 392], 0.05, 0.08], fel: ['square', [140], 0.12, 0.08],
  hopp: ['triangle', [330, 520], 0.04, 0.07], dubbelhopp: ['triangle', [440, 660, 880], 0.035, 0.07], landa: ['square', [110], 0.03, 0.05], fjader: ['sine', [1760, 2349], 0.05, 0.07],
  klocka: ['sine', [262, 262, 0, 262], 0.5, 0.16], vakna: ['triangle', [523, 659, 784, 1047, 1319], 0.1, 0.1], vind: ['sawtooth', [90], 0.5, 0.02],
  kra: ['sawtooth', [520, 380], 0.08, 0.06], kugge: ['square', [180, 90], 0.05, 0.1], fall: ['triangle', [660, 520, 400, 300], 0.09, 0.08],
  kop: ['triangle', [1047, 1319, 1568], 0.08, 0.1], gava: ['triangle', [523, 784, 1047, 1568], 0.08, 0.11], del_ny: ['sine', [880, 1175, 1568, 2093], 0.07, 0.1],
  streak: ['triangle', [784, 988, 1175], 0.09, 0.08], rekord: ['triangle', [523, 659, 784, 1047, 1319], 0.12, 0.13], varld: ['triangle', [392, 523, 659, 784, 1047, 1319], 0.12, 0.13],
  halsning: ['square', [500, 620, 560], 0.05, 0.04],
  lykta: ['sine', [1319, 1760, 2093], 0.06, 0.08], fladder: ['square', [900, 700], 0.04, 0.05], samling: ['triangle', [523, 659, 784, 1047, 1319, 1568], 0.11, 0.12],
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
  meny: { bpm: 84, bas: [48, 55, 52, 55, 45, 52, 47, 55], mel: [72, 0, 76, 79, 0, 76, 74, 0, 72, 0, 69, 72, 0, 74, 76, 0] },
  klattra: { bpm: 112, bas: [45, 52, 48, 55, 43, 50, 47, 52], mel: [69, 72, 76, 72, 74, 76, 79, 76, 72, 76, 81, 79, 76, 74, 72, 0] },
  lykta: { bpm: 92, bas: [40, 47, 43, 47, 45, 52, 47, 50], mel: [76, 0, 79, 83, 0, 79, 76, 74, 71, 0, 74, 76, 0, 71, 67, 0] },
  urverk: { bpm: 96, bas: [43, 50, 47, 50, 41, 48, 45, 50], mel: [67, 71, 74, 71, 72, 74, 76, 0, 74, 72, 71, 67, 69, 71, 72, 0] },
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
// drakens fladder: en slinga som går medan Wren glider
export function loopOn(name, vol = 0.5) { loops.glide.vol = vol; setLoop('glide', name, `audio/sfx/${name}.m4a`); }
export function loopOff() { setLoop('glide', null, null); }
export function setMusic(on) { S.music = !!on; persist(); if (ac) musicGain.gain.setTargetAtTime(on && loops.music.src ? loops.music.vol : 0, ac.currentTime, 0.2); }
export function setSfx(on) { S.sfx = !!on; persist(); if (ac) { ambGain.gain.setTargetAtTime(on && loops.amb.src ? loops.amb.vol : 0, ac.currentTime, 0.2); glideGain.gain.setTargetAtTime(on && loops.glide.src ? loops.glide.vol : 0, ac.currentTime, 0.1); } }
// iOS: ljudet får starta först efter ett tryck
export function unlock() { if (ctxOk()) preload(); }
document.addEventListener('visibilitychange', () => { if (!ac) return; if (document.hidden) ac.suspend().catch(() => {}); else ac.resume().catch(() => {}); });
export const _sound = { SFX, MUSIC };
