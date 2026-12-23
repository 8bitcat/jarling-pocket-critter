// Köpen i App Store (StoreKit 2 via @capgo/native-purchases, samma tillägg som Santa Surfer och Kurvkungen).
// Produkterna skapas i App Store Connect med asc/asc-iap.mjs (id io.eightbitcat.jarling.<nyckel>).
// Engångsköpen (andraagget, formlyktan, startpaket) går att återställa. Glimmerburken är förbrukningsbar och bokförs per
// transaktions-id, så samma köp aldrig ger glimmer två gånger. Webben har inga köp ("Finns i appen"). ?testkop=1 låtsas köpa (testerna).
import { known } from './font.js';
import { kop, persistKop, grantProduct, PRODUCTS, owns, dayCount } from './state.js';

const PFX = 'io.eightbitcat.jarling.';
const consumable = (k) => !PRODUCTS[k]?.once;
const TEST = (() => { try { return new URLSearchParams(location.search).has('testkop'); } catch { return false; } })();
const plug = () => { try { return window.Capacitor?.isNativePlatform?.() ? window.Capacitor.Plugins?.NativePurchases || null : null; } catch { return null; } };
export const canBuy = () => !!plug() || TEST;
const prices = {}, belopp = {}, valuta = {};   // p7: pris som tal och valuta till statistiken
const st8 = (h) => { try { window.stats8?.h(h); } catch { /* ingen statistik */ } };
// G1: köpet med produkt, pris (cent i USD-nivån) och speldag, t.ex. kop:glimmerburk:199:d3
const kopSt8 = (k) => { try { window.stats8?.kop(k, belopp[k] ?? PRODUCTS[k]?.usd, valuta[k] || (belopp[k] == null ? 'USD' : undefined)); } catch { /* ok */ } st8(`kop:${k}:${Math.round(parseFloat(String(PRODUCTS[k]?.usd || '0').replace(/[^0-9.]/g, '')) * 100)}:d${dayCount()}`); };
let kopPagar = false;                                    // ett köp via buy() pågår (statistiken räknar det där)
export const priceText = (k) => prices[k] || (plug() ? '...' : PRODUCTS[k].usd);   // kopkollen: inget pris förrän App Store har svarat
// nya köp (1.1) visas i appen först när App Store har svarat med ett pris (annars är de inte godkända än)
export const offered = (k) => !PRODUCTS[k]?.ny || !plug() || !!prices[k] || !!kop.own[k];

function book(tx) {
  const id = String(tx?.productIdentifier || '');
  if (!id.startsWith(PFX)) return null;
  const k = id.slice(PFX.length);
  if (!PRODUCTS[k] || tx.revocationDate) return null;
  const tid = String(tx.transactionId || tx.id || '');
  if (tid && kop.tx.includes(tid)) return null;
  const ok = grantProduct(k);
  if (tid) { kop.tx.push(tid); if (kop.tx.length > 400) kop.tx.splice(0, kop.tx.length - 400); }
  persistKop();
  return ok ? k : null;
}

// → 'ok' | 'cancel' | 'pending' | 'error' | 'web' | 'owned'
export async function buy(k) {
  const p = PRODUCTS[k];
  if (!p) return 'error';
  if (p.once && owns(k)) return 'owned';
  const NP = plug();
  if (!NP) { if (TEST) { grantProduct(k); kopSt8(k); return 'ok'; } return 'web'; }
  kopPagar = true;
  try { window.stats8?.kopStart(k); } catch { /* ok */ }
  try {
    const tx = await NP.purchaseProduct({ productIdentifier: PFX + k, productType: 'inapp', quantity: 1, isConsumable: consumable(k) });
    if (!book(tx) && !tx?.transactionId) grantProduct(k);
    kopSt8(k);
    return 'ok';
  } catch (e) {
    const m = String(e?.message || e || ''), res = /pending|deferred/i.test(m) ? 'pending' : /cancel/i.test(m) ? 'cancel' : 'error';
    try { if (res === 'cancel') window.stats8?.kopAvbrutet(k, undefined, 'avbrutet'); else if (res === 'pending') window.stats8?.kopVantar(k); else window.stats8?.kopFel(k, undefined, m.slice(0, 80)); } catch { /* ok */ }
    return res;
  } finally { kopPagar = false; }
}
// → antal engångsköp som kom tillbaka, eller 'web' / 'error'
export async function restore(quiet = false) {
  const NP = plug();
  if (!NP) return TEST ? 0 : 'web';
  try {
    if (!quiet) { try { window.stats8?.aterstall(); } catch { /* ok */ } await NP.restorePurchases(); }
    const r = await NP.getPurchases({ productType: 'inapp', onlyCurrentEntitlements: true });
    let n = 0;
    for (const tx of r?.purchases || []) {
      const k = String(tx.productIdentifier || '').slice(PFX.length);
      if (book(tx)) n++;
    }
    return n;
  } catch { return 'error'; }
}
// vid start: priser i rätt valuta och köp som blir klara senare (t.ex. när en förälder godkänner)
export function startShop(onBought) {
  const NP = plug();
  if (!NP) return;
  try { NP.addListener?.('transactionUpdated', (tx) => { const k = book(tx); if (k) { if (!kopPagar) kopSt8(k); onBought?.(k); } }); } catch { /* ok */ }
  NP.getProducts({ productIdentifiers: Object.keys(PRODUCTS).map((k) => PFX + k), productType: 'inapp', vantaTills: true })
    .then((r) => { for (const pr of r?.products || []) { const k = String(pr.identifier || pr.productIdentifier || '').slice(PFX.length); if (PRODUCTS[k] && pr.price != null) { belopp[k] = Number(pr.price); valuta[k] = pr.currencyCode; } if (PRODUCTS[k] && pr.priceString) { const ps = String(pr.priceString).replace(/[\u00a0\u202f\u2009]/g, ' '); prices[k] = known(ps) ? ps : (pr.price != null && pr.currencyCode ? `${pr.price} ${pr.currencyCode}` : ps.replace(/[^0-9.,' ]/g, '').trim() || PRODUCTS[k].usd); } } onBought?.(null); })
    .catch(() => {});
  setTimeout(() => { restore(true).then((n) => { if (n > 0) onBought?.(null); }).catch(() => {}); }, 3000);
}
