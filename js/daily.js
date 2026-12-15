// Dagens torn: en specialbana med samma layout för alla samma dag (fröet är datumet). Ett liv, inga
// kontrollpunkter – höjden räknas. Stjärnorna: 150, 400 och 800 m.
import { makeTower } from './world.js';

export const dayNo = (date) => Math.max(1, Math.round((new Date(date + 'T12:00:00') - new Date('2026-12-01T12:00:00')) / 864e5) + 1);
export const STARS = [150, 400, 800];
export const starsFor = (m) => STARS.filter((s) => m >= s).length;
const cache = new Map();
export function dailyTower(date) {
  if (!cache.has(date)) cache.set(date, makeTower('dagens-' + date, { daily: true }));
  return { date, n: dayNo(date), T: cache.get(date) };
}
