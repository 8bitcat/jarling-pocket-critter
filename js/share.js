// Delning. Allt som delas bär spelets RIKTIGA App Store-länk (aldrig vår webbplats): flerspel8.dela bygger den av
// APP_STORE_ID. «Bjud in en vän» har vänkoden i texten; vännen skriver in den under Vänner.
import { L } from './i18n.js';
import { APP_STORE_ID } from './config.js';

export const APP_LINK = `https://apps.apple.com/app/id${APP_STORE_ID}`;
const dela = (text) => window.flerspel8?.dela({ id: APP_STORE_ID, text, titel: 'Jarling: Virtual Pet Care' });
// en ny form att visa upp: «Min Jarling Lumi blev en Månhare!»
export async function shareForm(namn, formName, n) {
  const msg = L(['My Jarling {0} just became a {1}! {2} of 24 forms found. Can you find them all?', 'Min Jarling {0} blev precis en {1}! {2} av 24 former hittade. Hittar du alla?'], namn, formName, n);
  try { window.stats8?.h('dela'); } catch { /* ok */ }
  try { return (await dela(msg)) !== 'avbruten'; } catch { return false; }
}
export async function shareInvite(code) {
  const msg = L(['Visit my Jarling in its little glass jar! My friend code: {0}', 'Hälsa på min Jarling i sin lilla glasburk! Min vänkod: {0}'], code);
  try { return (await dela(msg)) !== 'avbruten'; } catch { return false; }
}
