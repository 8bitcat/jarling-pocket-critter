// Provark för omritningen: ritar delar av grafiken direkt ur spelets moduler, utan att spela igenom spelet.
//   node tools/omr-prov.mjs figurer|poser|mobler|ikoner [skala]   → tools/out/omritning/_prov-<ark>.png
import { chromium } from 'playwright';
import { writeFileSync, mkdirSync } from 'node:fs';
import { startServer } from './serve.mjs';
const ark = process.argv[2] || 'figurer', sk = +(process.argv[3] || 3);
mkdirSync('tools/out/omritning', { recursive: true });
const PORT = 9950 + Math.floor(Math.random() * 40), srv = await startServer(PORT);
const br = await chromium.launch({ args: ['--use-angle=d3d11', '--enable-gpu', '--ignore-gpu-blocklist'] });
try {
  const pg = await br.newPage(); pg.on('pageerror', (e) => console.log('FEL', e.message)); pg.on('console', (m) => m.type() === 'error' && console.log(m.text()));
  await pg.route('**/prov.html', (r) => r.fulfill({ contentType: 'text/html', body: '<canvas id="game"></canvas>' }));
  await pg.goto(`http://127.0.0.1:${PORT}/prov.html`);
  const png = await pg.evaluate(async ([ark, sk]) => {
    const A = await import('/js/art.js'), D = await import('/js/data.js'), Gx = await import('/js/gfx.js');
    const K = document.createElement('canvas'); let c;
    const ny = (w, h, bg = '#cfe0d4') => { K.width = w; K.height = h; c = K.getContext('2d'); c.imageSmoothingEnabled = false; c.fillStyle = bg; c.fillRect(0, 0, w, h); };
    if (ark === 'figurer') { ny(11 * 88, 3 * 104 + 60); D.FORMS.forEach((f, i) => A.creature(c, f.id, 44 + (i % 11) * 88, 96 + Math.floor(i / 11) * 104, { big: true, t: 0 })); D.FORMS.forEach((f, i) => A.mini(c, f.id, 14 + i * 28, 350)); }
    if (ark === 'sma') { ny(11 * 66, 3 * 74); D.FORMS.forEach((f, i) => A.creature(c, f.id, 33 + (i % 11) * 66, 68 + Math.floor(i / 11) * 74, { t: 0 })); }
    if (ark === 'poser') { const P = ['idle', 'blink', 'glad', 'ata', 'sover', 'ledsen', 'gaspar']; ny(P.length * 92, 4 * 104); ['pip', 'hopp', 'rosenglans', 'mossbjorn'].forEach((f, j) => P.forEach((p, i) => A.creature(c, f, 46 + i * 92, 98 + j * 104, { big: true, pose: p, t: 0.05, hatt: j === 2 ? A.HATS[i % 6] : null }))); }
    if (ark === 'mobler') { ny(13 * 64, 70 + 44, '#f2e0b8'); D.FURN.forEach((f, i) => { const h = ['hang'].includes(f.slot); A.furn(c, f.id, 32 + i * 64, h ? 2 : 62, { big: true }); A.furnIcon(c, f.id, 32 + i * 64, 92); }); }
    if (ark === 'ikoner') { const N = A.IKONNAMN; ny(16 * 30, Math.ceil(N.length / 16) * 52, '#fff4dc'); N.forEach((n, i) => { const x = (i % 16) * 30, y = Math.floor(i / 16) * 52; Gx.icon(c, n, x + 4, y + 2); Gx.icon(c, n, x + 3, y + 22, { stor: true }); }); }
    const U = document.createElement('canvas'); U.width = K.width * sk; U.height = K.height * sk; const u = U.getContext('2d'); u.imageSmoothingEnabled = false; u.drawImage(K, 0, 0, U.width, U.height);
    return U.toDataURL('image/png');
  }, [ark, sk]);
  writeFileSync(`tools/out/omritning/_prov-${ark}.png`, Buffer.from(png.split(',')[1], 'base64')); console.log('ok');
} finally { await br.close(); srv.close?.(); }
process.exit(0);
