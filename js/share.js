// Delningsbilden för dagens torn: tornet med höjden och stjärnorna, utan att visa banan.
// I appen delas bilden med iOS delningsruta (Filesystem + Share) om de finns, annars texten via flerspel8.dela.
import { PAL, rect, spr, sky, selout, lighten, darken, shadow } from './gfx.js';
import { text } from './font.js';
import { L } from './i18n.js';
import { streakNow, lookOf } from './state.js';
import { APP_STORE_ID } from './config.js';

// Allt som delas bär spelets RIKTIGA App Store-länk (aldrig vår webbplats): flerspel8.dela bygger den av APP_STORE_ID.
export const APP_LINK = `https://apps.apple.com/app/id${APP_STORE_ID}`;
export function shareText(r) {
  const st = '★'.repeat(r.stars || 0) + '☆'.repeat(3 - (r.stars || 0));
  return L(["Kitebell Tower – today's tower #{0}\n{1}  {2} m\nCan you climb higher?", 'Kitebell Tower – dagens torn #{0}\n{1}  {2} m\nKlättrar du högre?'], r.n, st, r.m);
}
const dela = (text) => window.flerspel8?.dela({ id: APP_STORE_ID, text, titel: 'Kitebell Tower' });
export function shareCanvas(r) {
  const W = 216, H = 216, k = document.createElement('canvas'); k.width = W; k.height = H;
  const c = k.getContext('2d'); c.imageSmoothingEnabled = false;
  sky(c, 0, 0, W, H, ['#f2b88a', '#f2dca0', '#fff4dc']);
  // tornet: en stenpelare som fylls med guld upp till höjden
  const tx = 84, tw = 48, base = 196, top = 46, frac = Math.min(1, r.m / 1000), hy = Math.round(base - (base - top) * frac);
  shadow(c, tx + tw / 2 + 4, base + 2, tw + 24, 6);
  rect(c, tx - 1, top - 1, tw + 2, base - top + 2, selout(PAL.st2));
  rect(c, tx, top, tw, base - top, PAL.st2);
  for (let y = top + 6; y < base; y += 8) { rect(c, tx, y, tw, 1, darken(PAL.st2, 0.34)); rect(c, tx, y + 1, tw, 1, lighten(PAL.st2, 0.18)); for (let x = tx + ((y / 8) % 2 ? 4 : 12); x < tx + tw; x += 16) { rect(c, x, y - 7, 1, 7, darken(PAL.st2, 0.34)); rect(c, x + 1, y - 6, 1, 6, lighten(PAL.st2, 0.18)); } }
  rect(c, tx + 2, hy, tw - 4, base - hy, 'rgba(246,208,80,0.45)');
  rect(c, tx - 6, hy, tw + 12, 2, PAL.red1); rect(c, tx - 6, hy, tw + 12, 1, PAL.red0);
  spr(c, 'wren', tx + tw / 2 - 7, hy - 17, { f: 5 });
  spr(c, 'kite', tx + tw / 2 - 6, hy - 34, { swap: { X: lookOf().a, O: lookOf().b } });
  spr(c, 'bell', tx + tw / 2 - 7, top - 16, { swap: { Y: PAL.gold1 } });
  text(c, 'KITEBELL TOWER', W / 2, 6, { align: 'c', scale: 2, color: PAL.cream0, outline: PAL.tra4 });
  text(c, L(["Today's tower #{0}", 'Dagens torn #{0}'], r.n), W / 2, 26, { align: 'c', color: PAL.ink1 });
  text(c, `${r.m} m`, 40, 90, { align: 'c', scale: 2, color: PAL.red2, outline: PAL.cream0 });
  for (let i = 0; i < 3; i++) text(c, i < r.stars ? '★' : '☆', 26 + i * 12, 112, { color: i < r.stars ? PAL.gold2 : PAL.st2, outline: PAL.ink0 });
  const sn = streakNow();
  if (sn > 1) text(c, L(['{0} days in a row', '{0} dagar i rad'], sn), 176, 96, { align: 'c', color: PAL.red2 });
  text(c, L(['Can you climb higher?', 'Klättrar du högre?']), 176, 110, { align: 'c', color: PAL.ink1 });
  const big = document.createElement('canvas'); big.width = W * 5; big.height = H * 5;
  const b = big.getContext('2d'); b.imageSmoothingEnabled = false; b.drawImage(k, 0, 0, W * 5, H * 5);
  return big;
}
export async function shareResult(r) {
  const msg = shareText(r);
  try { window.stats8?.h('dela'); } catch { /* ok */ }
  const P = window.Capacitor?.isNativePlatform?.() ? window.Capacitor.Plugins : null;
  try {
    // i appen: bilden på tornet + texten + App Store-länken i iOS delningsruta
    if (P?.Filesystem && P?.Share) {
      const data = shareCanvas(r).toDataURL('image/png').split(',')[1];
      const f = await P.Filesystem.writeFile({ path: 'kitebell-torn.png', data, directory: 'CACHE' });
      await P.Share.share({ title: 'Kitebell Tower', text: msg, url: APP_LINK, files: [f.uri], dialogTitle: 'Kitebell Tower' });
      return true;
    }
  } catch (e) { if (/cancel|abort/i.test(String(e?.message || e?.name || e))) return false; }
  // annars (och om bilden inte gick): texten + länken via flerspel8 (delningsruta eller kopierad länk)
  try { return (await dela(msg)) !== 'avbruten'; } catch { return false; }
}
// «Bjud in en vän»: koden i texten, App Store-länken som länk (vännen skriver in koden under Kompisar)
export async function shareInvite(code) {
  const msg = L(['Climb with me in Kitebell Tower! My climber code: {0}', 'Klättra med mig i Kitebell Tower! Min klätterkod: {0}'], code);
  try { return (await dela(msg)) !== 'avbruten'; } catch { return false; }
}
