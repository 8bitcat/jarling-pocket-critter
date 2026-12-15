// Tar exempelbilden av grafiken (tools/arket.html) till shots/arket.png.
//   node tools/arket.mjs [bara=wren,kite] [fil]
import { chromium } from 'playwright';
import { startServer } from './serve.mjs';
import fs from 'fs';
const bara = process.argv[2] || '', fil = process.argv[3] || 'shots/arket.png';
const srv = await startServer(8985);
fs.mkdirSync('shots', { recursive: true });
const b = await chromium.launch();
const pg = await b.newPage({ viewport: { width: 1200, height: 900 } });
const fel = [];
pg.on('pageerror', (e) => fel.push(e.message));
await pg.goto(`http://127.0.0.1:8985/tools/arket.html${bara ? '?bara=' + bara + '&z=' + (process.argv[4] || 6) : ''}`);
await pg.waitForFunction(() => window.__klar, null, { timeout: 10000 }).catch(() => fel.push('blev inte klar'));
await (await pg.$('#ark')).screenshot({ path: fil });
console.log(fel.length ? 'FEL: ' + fel.join(' | ') : 'ok ' + fil);
await b.close(); srv.close?.();
process.exit(0);
