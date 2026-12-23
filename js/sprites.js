// Jarlings ikoner (omritade 23 dec 2026): ritade med penseln i rit.js i ett rutnät på 16×16 enheter. icon() i gfx.js
// rastrerar dem i 16 bildpunkter, eller i 22 med { stor: true } (startskärmens knappar och butiken): samma bildpunkter, fler av dem.
import { Rit, F } from './rit.js';
import { stjarna, blomma, krona } from './varelse.js';

const V = '#fffdf6', M = '#3e2a26';
const G2 = ['#d8d0c0', '#b8b0a0', '#9a9284', '#746c64'];
const kors = (P) => { P.streck(2.6, 13.4, 13.4, 2.6, 2.4, F.rod[1]); P.streck(2.6, 13.4, 13.4, 2.6, 1, F.rod[0]); };
const hjarta = (P, R) => { P.klot(5, 5.8, 3.6, 3.5, R); P.klot(11, 5.8, 3.6, 3.5, R); P.fyll(1, 6, 15, 14.6, (x, y) => Math.abs(x - 8) < (14.4 - y) * 0.86 && y > 6.2, (x, y) => (x > 10.6 || y > 12 ? R[2] : R[1])); P.rect(4.6, 4.6, 6.6, 3.6, R[1]); P.ell(4.4, 5, 1.6, 1.3, R[0]); };
const not = (P, R) => { P.klot(4.4, 12, 2.9, 2.4, R); P.klot(11.6, 10.6, 2.9, 2.4, R); P.streck(6.4, 11.6, 6.4, 3.4, 1.2, R[2]); P.streck(13.6, 10.4, 13.6, 2.2, 1.2, R[2]); P.yta([[5.8, 2.6], [14.2, 1.4], [14.2, 4.6], [5.8, 5.8]], R); };
const hogtalare = (P, R) => { P.lada(1.4, 5.6, 3.6, 4.8, R); P.yta([[4.6, 5.6], [8.6, 1.8], [8.6, 14.2], [4.6, 10.4]], R); };
const klocka = (P, R) => { P.klot(8, 13.2, 1.7, 1.4, F.tra); P.kanta(2, 1.4, 14, 13, (x, y) => (y < 7 ? ((x - 8) / 4.3) ** 2 + ((y - 6.6) / 4.6) ** 2 <= 1 : y < 12.4 && Math.abs(x - 8) < 4.2 + Math.max(0, y - 9) * 0.62), R); P.rect(2.4, 11, 11.2, 1.4, R[2]); P.streck(6, 5.4, 6, 9, 1, R[0]); P.klot(8, 1.8, 1.2, 1.1, R); };

const burk = (P, inre) => {
  P.fyll(2, 4, 14, 15, (x, y) => Math.abs(x - 8) < (y < 6 ? 3.6 + (y - 4) * 0.9 : y > 13.4 ? 4.6 : 5.4), (x, y) => (x < 4 ? F.glas[0] : x > 12.2 ? F.glas[2] : F.glas[1]));
  inre(); P.streck(4.2, 7, 4.2, 10.6, 1, V); P.lada(4, 1.4, 8, 3, F.tra); P.rect(4.4, 4.2, 7.2, 0.8, F.glas[3]);
};

export const IKONER = {
  glimmer: (P) => { P.yta([[8, 0.9], [9.9, 6.1], [15.1, 8], [9.9, 9.9], [8, 15.1], [6.1, 9.9], [0.9, 8], [6.1, 6.1]], F.guld); P.klot(8, 8, 2.6, 2.6, ['#fffdf6', '#fff0a0', '#f6d050', '#d8a030']); P.px(7.4, 7.2, V); P.px(8, 3.6, F.guld[0]); P.px(4, 8, F.guld[0]); },
  heart: (P) => hjarta(P, F.rosa),
  heart0: (P) => hjarta(P, G2),
  berry: (P) => { P.bage(8, 6, 8, 3, 10.4, 1.4, 1.1, F.gron[2]); P.klot(5, 3.4, 3.2, 1.7, F.gron, 0.35); P.klot(8.6, 9.6, 5.4, 5.1, F.rod); P.yta([[4.6, 5.6], [8.4, 4.2], [12.4, 5.6], [10.4, 7.2], [8.6, 6.2], [6.6, 7.4]], F.gron); P.klot(6.2, 9, 1.1, 1.4, [V, V, '#ffc8b8', '#ff9a84']); P.px(9.6, 11.6, '#ffd0a0'); P.px(12, 9.6, '#ffd0a0'); P.px(7.6, 13, '#ffd0a0'); },
  moss: (P) => { P.klot(8, 11.4, 6.8, 3.4, F.gron); for (const [x, h] of [[3, 5], [5.4, 7.6], [8, 9], [10.6, 7.4], [13, 4.6]]) P.yta([[x - 1.6, 11.6], [x + (x - 8) * 0.16, 11 - h], [x + 1.6, 11.6]], x % 2 > 0.5 ? F.gron : ['#e0f4a8', '#a8d65a', '#76ae44']); P.klot(4.6, 11, 1.2, 1.2, F.rosa); P.klot(11.4, 12, 1.2, 1.2, F.guld); },
  firefly: (P) => { P.klot(4.4, 5.2, 3.2, 2.1, F.glas, 0.5); P.klot(11.6, 5.2, 3.2, 2.1, F.glas, -0.5); P.klot(8, 11, 4, 4.1, F.guld); P.klot(7.6, 11.4, 2, 2.2, [V, V, '#fff0a0', '#f6d050']); P.del(() => P.klot(8, 6.4, 3.4, 2.7, F.mork)); P.streck(6.4, 4, 5, 1.6, 0.9, F.mork[1]); P.streck(9.6, 4, 11, 1.6, 0.9, F.mork[1]); P.px(6.6, 5.8, V); P.px(9.2, 5.8, V); },
  broom: (P) => { P.streck(14, 2, 8, 8.4, 1.8, F.tra[1]); P.streck(13.4, 1.6, 7.6, 7.8, 0.9, F.tra[0]); P.yta([[5.6, 6.8], [9.4, 10.4], [7.6, 15], [1, 14.4], [1.6, 8.8]], F.guld); P.streck(6, 7, 9.2, 10.2, 1.7, F.rod[1]); for (const [a, b] of [[2.8, 13.2], [4.8, 13.8], [2.8, 10.6]]) P.streck(a + 2.6, b - 2.8, a, b, 0.8, F.guld[3]); },
  moon: (P) => { P.fyll(1, 1, 14, 15, (x, y) => (x - 7.4) ** 2 + (y - 8) ** 2 <= 40 && (x - 11) ** 2 + (y - 6) ** 2 > 27, (x, y) => (x + y < 9 ? '#fffbe0' : x + y > 18 ? F.guld[1] : F.guld[0])); P.px(4.4, 9.2, F.guld[1]); P.px(5.4, 11.6, F.guld[1]); stjarna(P, 12, 5, 2.8, F.guld); },
  sun: (P) => { for (let i = 0; i < 8; i++) { const a = (i * Math.PI) / 4; P.streck(8 + Math.cos(a) * 5.4, 8 + Math.sin(a) * 5.4, 8 + Math.cos(a) * 6.8, 8 + Math.sin(a) * 6.8, 1.5, F.guld[2]); } P.del(() => P.klot(8, 8, 4.4, 4.4, F.guld)); P.px(6.4, 7.4, M); P.px(9.4, 7.4, M); P.rect(7, 9.4, 2, 0.8, F.guld[3]); },
  book: (P) => { P.lada(2.4, 1.6, 11, 12.8, F.rod); P.rect(3.6, 12, 10, 1.8, F.papper[0]); P.rect(3.6, 13, 10, 0.8, F.papper[2]); P.rect(2.4, 1.6, 1.8, 12.6, F.rod[2]); stjarna(P, 8.8, 6.8, 3.6, F.guld); P.rect(11.6, 11.4, 1.4, 3.6, F.bla[2]); },
  chair: (P) => { P.lada(3.4, 1.4, 9.2, 8, F.tra); P.rect(5, 3, 6, 4.6, F.rosa[1]); P.rect(5, 3, 6, 0.9, F.rosa[0]); P.rect(3, 10, 1.8, 5, F.tra[3]); P.rect(11.2, 10, 1.8, 5, F.tra[3]); P.del(() => P.lada(1.8, 8.4, 12.4, 3, F.tra)); P.klot(8, 8.6, 5, 1.6, F.rosa); },
  friends: (P) => { P.klot(11, 9.6, 4, 4.4, F.bla); P.klot(9.4, 4.8, 1.2, 2.6, F.bla, -0.2); P.klot(12.8, 4.8, 1.2, 2.6, F.bla, 0.2); P.del(() => { P.klot(5.4, 9.8, 4.4, 4.6, F.rosa); P.klot(3, 5.8, 1.6, 1.6, F.rosa); P.klot(7.8, 5.8, 1.6, 1.6, F.rosa); }); for (const x of [3.8, 6.8, 11, 13.2]) { P.px(x, 8.8, M); P.px(x, 9.7, M); } P.px(5.3, 11, '#c25a7a'); P.px(12.1, 11, F.bla[3]); },
  shop: (P) => { P.lada(2.4, 7, 11.2, 7.6, F.papper); P.lada(8.6, 9, 3.6, 5.6, F.tra); P.rect(3.8, 9, 3.6, 3.2, F.bla[1]); P.px(4, 9.2, F.bla[0]); for (let i = 0; i < 5; i++) { const R = i % 2 ? F.vit : F.rod, x = 1.2 + i * 2.72; P.rect(x, 2, 2.72, 4.6, R[1]); P.rect(x, 2, 2.72, 0.9, R[0]); P.klot(x + 1.36, 6.6, 1.36, 1.4, [R[1], R[1], R[2], R[2]]); } },
  glimmerjar: (P) => burk(P, () => { P.klot(8, 11.4, 4.2, 2.8, F.guld); P.yta([[8, 5.4], [9, 7.6], [11, 8.6], [9, 9.6], [8, 11.6], [7, 9.6], [5, 8.6], [7, 7.6]], F.guld); P.px(8, 8, V); }),
  settings: (P) => { for (let i = 0; i < 8; i++) { const a = (i * Math.PI) / 4; P.streck(8 + Math.cos(a) * 4, 8 + Math.sin(a) * 4, 8 + Math.cos(a) * 6.2, 8 + Math.sin(a) * 6.2, 2.4, G2[a > 0.7 && a < 3.5 ? 2 : 1]); } P.klot(8, 8, 5.1, 5.1, G2); P.ell(8, 8, 2.3, 2.3, '#5c5048'); P.ell(8.3, 8.4, 1.5, 1.5, '#7c7064'); },
  gift: (P) => { P.klot(5.2, 3.6, 2.8, 2, F.rod, 0.4); P.klot(10.8, 3.6, 2.8, 2, F.rod, -0.4); P.lada(2.4, 7.4, 11.2, 7.4, F.guld); P.del(() => P.lada(1.4, 4.8, 13.2, 3.2, F.guld)); P.rect(6.8, 4.8, 2.4, 10, F.rod[1]); P.rect(6.8, 4.8, 0.9, 10, F.rod[0]); P.klot(8, 4.4, 1.3, 1.2, F.rod); },
  streak: (P) => { P.fyll(1, 0.5, 15, 15, (x, y) => { const u = (15 - y) / 14.5, w = 5.6 * Math.sin(Math.min(1, u * 1.5 + 0.28) * Math.PI * 0.72) * (1 - u * u) + 0.4; return y < 14.8 && Math.abs(x - 8 - Math.sin(u * 4) * 1.6) < w + (u < 0.15 ? -1 : 0); }, (x) => (x < 6 ? '#ff8a5a' : x > 10.6 ? F.rod[2] : F.rod[1])); P.klot(3.6, 8.6, 1.4, 2.4, ['#ff8a5a', F.rod[1], F.rod[1], F.rod[2]]); P.klot(8.4, 11, 3.2, 3.8, F.guld); P.klot(8.4, 12.4, 1.7, 2.2, [V, '#fff8c8', '#fff0a0', '#f6d050']); },
  lock: (P) => { P.bage(4.6, 8, 4, 0.6, 8, 2, 1.8, G2[1]); P.bage(8, 2, 12, 0.6, 11.4, 8, 1.8, G2[2]); P.lada(2.8, 7, 10.4, 7.8, F.guld); P.klot(8, 10, 1.4, 1.4, F.mork); P.rect(7.5, 10.6, 1.2, 2.4, F.mork[2]); },
  check: (P) => { P.streck(3, 8.4, 6.6, 12, 2.6, F.gron[1]); P.streck(6.6, 12, 13.2, 4, 2.6, F.gron[1]); P.streck(2.6, 8, 6.2, 11.4, 1, F.gron[0]); P.streck(6.4, 11.2, 12.8, 3.6, 1, F.gron[0]); },
  close: (P) => { P.streck(4.4, 4.4, 11.6, 11.6, 2.4, V); P.streck(11.6, 4.4, 4.4, 11.6, 2.4, V); },
  back: (P) => P.yta([[1.4, 8], [7.6, 2], [7.6, 5.6], [14.4, 5.6], [14.4, 10.4], [7.6, 10.4], [7.6, 14]], F.vit),
  next: (P) => P.yta([[14.6, 8], [8.4, 2], [8.4, 5.6], [1.6, 5.6], [1.6, 10.4], [8.4, 10.4], [8.4, 14]], F.vit),
  play: (P) => P.yta([[4, 1.8], [13.8, 8], [4, 14.2]], F.vit),
  music: (P) => not(P, F.lila), music_off: (P) => { not(P, G2); P.del(kors); },
  sound: (P) => { hogtalare(P, F.guld); P.bage(10.6, 5.4, 12.4, 8, 10.6, 10.6, 1.3, F.guld[2]); P.bage(12.6, 3.2, 15.6, 8, 12.6, 12.8, 1.3, F.guld[2]); }, sound_off: (P) => { hogtalare(P, G2); P.streck(10.4, 5.8, 14.2, 10.2, 1.6, F.rod[1]); P.streck(14.2, 5.8, 10.4, 10.2, 1.6, F.rod[1]); },
  bell: (P) => klocka(P, F.guld), bell_off: (P) => { klocka(P, G2); P.del(kors); },
  language: (P) => { P.klot(8, 8, 6.6, 6.6, F.bla); P.yta([[3, 4.4], [6.6, 2.4], [8.4, 4.4], [6.6, 7.4], [5.6, 9.6], [3, 7]], F.gron); P.yta([[9.4, 7.4], [13.8, 6.6], [13.4, 10.6], [10.8, 13.2]], F.gron); P.px(5, 4, V); },
  info: (P) => { P.klot(8, 8, 6.6, 6.6, F.bla); P.rect(7, 7, 2.2, 5, V); P.rect(6.2, 11.2, 3.8, 1.2, V); P.rect(6.2, 7, 1.6, 1, V); P.ell(8, 4.6, 1.2, 1.2, V); },
  rate: (P) => { stjarna(P, 8, 8.4, 7.4, F.guld); P.px(6.4, 6.4, V); P.px(5.4, 7, F.guld[0]); },
  star: (P) => { stjarna(P, 8, 8.4, 7.2, F.guld); P.px(6.4, 6.4, V); },
  restore: (P) => { for (let i = 0; i <= 26; i++) { const a = -0.5 + (i / 26) * 5; P.rect(8 + Math.cos(a) * 5 - 1, 8.4 + Math.sin(a) * 5 - 1, 2, 2, a > 3 ? F.gron[0] : a < 1.4 ? F.gron[2] : F.gron[1]); } P.yta([[9, 0.8], [14.8, 4.6], [9.4, 8]], F.gron); },
  share: (P) => { P.kanta(2.4, 7.6, 13.6, 14.8, (x, y) => y > 7.6 && y < 14.8 && x > 2.4 && x < 13.6 && !(y < 12.6 && x > 4.6 && x < 11.4), F.tra); P.rect(7, 4, 2, 7, F.vit[1]); P.yta([[8, 0.8], [12.6, 5.6], [3.4, 5.6]], F.vit); },
  more: (P) => { P.lada(1.4, 1.4, 5.8, 5.8, F.rosa); P.lada(8.8, 1.4, 5.8, 5.8, F.bla); P.lada(1.4, 8.8, 5.8, 5.8, F.gron); P.lada(8.8, 8.8, 5.8, 5.8, F.guld); },
  egg: (P) => { P.fyll(2, 1, 14, 15, (x, y) => ((x - 8) / (y < 9 ? 5.2 - (9 - y) * 0.12 : 5.3)) ** 2 + ((y - 9) / (y < 9 ? 7.6 : 5.8)) ** 2 <= 1, (x, y) => (x + y < 11.6 ? F.vit[0] : x + y > 20 ? F.vit[2] : F.vit[1])); for (const [x, y] of [[6, 7], [10, 5.6], [8.6, 10.6], [5.4, 11.4]]) P.klot(x, y, 1.1, 1, F.rosa); P.px(11.6, 9.4, F.rosa[1]); },
  lantern: (P) => { P.bage(5, 3.6, 8, -1, 11, 3.6, 1.1, F.tra[3]); P.lada(3.6, 3, 8.8, 2.2, F.tra); P.rect(4.4, 5, 7.2, 7.4, F.guld[0]); P.klot(8, 9, 2.4, 3, ['#fffdf6', '#fff8c8', '#f6d050', '#e8a040']); P.streck(4.6, 5, 4.6, 12, 1, F.tra[2]); P.streck(11.4, 5, 11.4, 12, 1, F.tra[3]); P.lada(2.8, 12, 10.4, 2.6, F.tra); },
  dice: (P) => { P.lada(2, 2, 12, 12, F.vit); for (const [x, y] of [[5, 5], [11, 5], [8, 8], [5, 11], [11, 11]]) P.ell(x, y, 1.2, 1.2, F.rod[2]); },
  home: (P) => { P.lada(3, 7, 10, 7.4, F.papper); P.yta([[8, 1.2], [15, 8], [1, 8]], F.rod); P.lada(6.6, 9.6, 3, 4.8, F.tra); },
  jar: (P) => burk(P, () => { P.rect(3, 11.8, 10, 2.6, F.gron[1]); P.rect(3, 11.8, 10, 0.8, F.gron[0]); P.klot(8, 9.6, 2.7, 2.7, F.rosa); P.px(7, 9.2, M); P.px(9, 9.2, M); }),
  camera: (P) => { P.lada(3.4, 2.2, 4.6, 3, G2); P.lada(1.2, 4.4, 13.6, 9.8, F.tra); P.rect(1.6, 9, 12.8, 1.6, F.tra[2]); P.klot(8, 9.2, 4, 4, G2); P.klot(8, 9.2, 2.6, 2.6, F.bla); P.px(7, 8, V); P.klot(12.8, 6.2, 1, 1, F.guld); },
  trophy: (P) => { P.bage(4, 3.4, 0.4, 4, 5, 8.4, 1.3, F.guld[2]); P.bage(12, 3.4, 15.6, 4, 11, 8.4, 1.3, F.guld[2]); P.fyll(3.4, 1.6, 12.6, 10, (x, y) => y > 1.6 && Math.abs(x - 8) < 4.6 * Math.sqrt(Math.max(0, 1 - ((y - 1.6) / 8.2) ** 2.4)), (x) => (x < 5.6 ? F.guld[0] : x > 10.4 ? F.guld[2] : F.guld[1])); P.rect(7.1, 9.6, 1.9, 2.8, F.guld[2]); P.lada(4.4, 12, 7.2, 2.6, F.tra); stjarna(P, 8, 5.2, 2.2, [V, V, '#fff0a0']); },
  flower: (P) => blomma(P, 8, 8, 6.4, F.rosa),
  crown: (P) => krona(P, 8, 13.6, 5.6),
};
export function ikonBild(namn, k = 1) {
  const P = new Rit(16, 16, k);
  IKONER[namn](P);
  return P.kontur().canvas();
}
