// Game Center (1.1): topplistor och prestationer via appens eget lilla tillägg (app/ios/App/App/GameCenterPlugin.swift).
// Inloggningen är tyst: är spelaren inte inloggad i Game Center händer ingenting, och spelet väntar aldrig på svar.
// På webben och i 1.0-bygget (utan tillägget) gör modulen ingenting.
import { ACH, BOARDS } from './data.js';
import { S } from './state.js';

const GC = () => { try { return window.Capacitor?.isNativePlatform?.() ? window.Capacitor.Plugins?.GameCenter || null : null; } catch { return null; } };
const tyst = (p) => { try { p?.catch?.(() => {}); } catch { /* ok */ } };
let inne = false;
export const gcFinns = () => !!GC();
export const gcInne = () => inne;

// vid start: logga in tyst och skicka det som redan är klart (Game Center ignorerar dubbletter)
export async function gcStart() {
  const g = GC(); if (!g) return;
  try {
    const r = await g.logga();
    inne = !!r?.inne;
    if (!inne) return;
    for (const a of ACH) if (S.ach[a.id]) gcPrestation(a.id);
    if (S.rung >= 0) gcPoang('vaningar', S.rung + 1);
    const bast = Math.max(0, ...Object.values(S.daily).map((d) => d.best | 0));
    if (bast > 0) gcPoang('dagens', bast);
  } catch { inne = false; }
}
export function gcPoang(tavla, varde) { const g = GC(); if (!g || !inne || !BOARDS[tavla]) return; tyst(g.poang({ id: BOARDS[tavla], varde: Math.round(varde) })); }
export function gcPrestation(id) { const g = GC(); if (!g || !inne) return; tyst(g.prestation({ id: 'kb_' + id })); }
export function gcVisa() { const g = GC(); if (!g) return false; tyst(g.visa()); return true; }
