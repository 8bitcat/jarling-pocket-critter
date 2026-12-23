// s6 (22 dec 2026): fotoläget. En bild av burken med Jarlingen, hatten och möblerna i en träram med «Jarling»
// överst och appens namn nederst, förstorad med heltal (skarpa pixlar) och delad med App Store-länken.
// I appen skrivs bilden till cachen med @capacitor/filesystem och delas med @capacitor/share. Kameran visas bara när
// båda finns (från 1.2): dela-arket kan spara bilden till Bilder, och det kräver NSPhotoLibraryAddUsageDescription i
// Info.plist, som kom samtidigt. I webbläsaren: navigator.share med filen, annars laddas bilden ned.
import { PAL, rect, selout } from './gfx.js';
import { text, textW } from './font.js';
import { jarArt, creature } from './art.js';
import { L } from './i18n.js';
import { lvStil } from './data.js';
import { furnLv } from './state.js';
import { APP_LINK } from './share.js';

export const FW = 150, FH = 200, FSKALA = 6;
const nativ = () => !!window.Capacitor?.isNativePlatform?.();
export const kanFota = () => { const P = window.Capacitor?.Plugins; return nativ() ? !!(P?.Filesystem && P?.Share) : true; };

// → en canvas FW×FH (logiska pixlar). J = burken, hatt = hatten den bär, formNamn = formens namn, t = ögonblicket
export function fotoCanvas(J, hatt, formNamn, t) {
  const cv = document.createElement('canvas'); cv.width = FW; cv.height = FH;
  const c = cv.getContext('2d'); c.imageSmoothingEnabled = false;
  // träramen och väggen
  rect(c, 0, 0, FW, FH, selout('#a46a3a')); rect(c, 1, 1, FW - 2, FH - 2, '#c98e52'); rect(c, 1, 1, FW - 2, 1, '#e8b878');
  for (let x = 7, i = 0; x < FW - 7; x += 14, i++) rect(c, x, 7, 1, FH - 14, '#8a5a34');
  rect(c, 6, 6, FW - 12, FH - 12, selout('#7c4a2a'));
  rect(c, 7, 7, FW - 14, FH - 14, '#f2e0b8');
  for (let x = 7; x < FW - 7; x += 16) { rect(c, x, 7, 1, FH - 14, '#e8d0a0'); }
  // rubriken «Jarling»
  const tw = textW('Jarling', 2);
  rect(c, FW / 2 - tw / 2 - 6, 12, tw + 12, 20, selout('#c23e3a')); rect(c, FW / 2 - tw / 2 - 5, 13, tw + 10, 18, '#e8604c'); rect(c, FW / 2 - tw / 2 - 5, 13, tw + 10, 1, '#ff9a84');
  text(c, 'Jarling', FW / 2, 16, { align: 'c', scale: 2, color: PAL.cream0, outline: '#7c2a28' });
  // burken med Jarlingen (glad), hatten och möblerna
  const B = { x: 20, y: 51, w: FW - 40, h: 108 };
  jarArt(c, B.x, B.y, B.w, B.h, {
    t, theme: J.tema, place: J.place, stil: (id) => lvStil(furnLv(id)), night: false, flies: 3,
    inner: (cc, fy) => creature(cc, J.form, B.x + B.w / 2, fy, { t, pose: 'glad', hatt, big: true }),
  });
  // namnet och formen, appens namn längst ned
  text(c, `${J.namn} · ${formNamn}`, FW / 2, B.y + B.h + 8, { align: 'c', color: PAL.red2 });
  text(c, 'Jarling: Virtual Pet Care', FW / 2, FH - 20, { align: 'c', color: PAL.ink3 });
  return cv;
}

// förstorar med heltal och delar. → 'delad' | 'avbruten' | 'fel'
export async function delaFoto(cv, namn) {
  const big = document.createElement('canvas'); big.width = cv.width * FSKALA; big.height = cv.height * FSKALA;
  const g = big.getContext('2d'); g.imageSmoothingEnabled = false; g.drawImage(cv, 0, 0, big.width, big.height);
  const msg = L(['Meet my Jarling {0}!', 'Det här är min Jarling {0}!'], namn);
  try { window.stats8?.h('foto_delat'); } catch { /* ok */ }
  try {
    if (nativ()) {
      const P = window.Capacitor.Plugins;
      const f = await P.Filesystem.writeFile({ path: 'jarling-foto.png', data: big.toDataURL('image/png').split(',')[1], directory: 'CACHE' });
      await P.Share.share({ title: 'Jarling', text: msg, url: APP_LINK, files: [f.uri], dialogTitle: 'Jarling' });
      return 'delad';
    }
    const blob = await new Promise((r) => big.toBlob(r, 'image/png'));
    const file = new File([blob], 'jarling.png', { type: 'image/png' });
    if (navigator.canShare?.({ files: [file] })) { await navigator.share({ files: [file], text: `${msg} ${APP_LINK}` }); return 'delad'; }
    const a = document.createElement('a'); a.href = big.toDataURL('image/png'); a.download = 'jarling.png'; a.click();
    return 'delad';
  } catch (e) {
    return /cancel|abort/i.test(String(e?.message || e?.name || e)) ? 'avbruten' : 'fel';
  }
}
