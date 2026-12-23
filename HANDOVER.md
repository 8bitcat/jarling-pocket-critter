# Jarling: Virtual Pet Care – överlämning (23 dec 2026, all grafik omritad)

## Läge nu
- **Självuppdateringen 1.3.0 är ute** (23 dec, tagg v1.3.0): all grafik omritad med penseln `js/rit.js`, ovanpå balansrundan 1.2.0.
- **App Store:** 1.2 (bygge 4) är ute. **1.3 (bygge 5) är inskickad 23 dec i `f05aefd7`**, WAITING_FOR_REVIEW, går ut av sig själv (AFTER_APPROVAL). Bygget är också i TestFlight.
- **Tornsidan med före och efter:** https://kingensdator.taildec823.ts.net/rapport/jarling-pocket-critter-omritning/
- **Ikontestet (p10)** `9bf752aa-f7ca-4209-8b15-bfc0f1b5396e` (AppIcon mot AppIconNara, 50 %) är godkänt och har startdatum
  22 dec 19:54 (Apples tid). Läget: `node app/tools/asc-ppo.mjs koll`.
  **App Store-bilderna och båda ikonerna byts med 1.3 (inskickad 23 dec).** Siffrorna före och efter att 1.3 går ut går inte att jämföra rakt av.

## Väntar
- **På Apple:** granskningen av 1.3. Kontrollerat 23 dec efter att byggjobbet job-000524 blev klart: inget mer att göra i kön.
- Blir 1.3 godkänd: inget att göra, den går ut själv. Blir den avvisad: läs skälet, rätta och skicka in igen.
- job-000120 (nytt ljud på grafikkortet) är pausat sedan tidigare och behövs inte för 1.3.

## Så är grafiken byggd
- `js/rit.js` penseln och ramperna, `js/varelse.js` och `js/mobler.js` motiven, `js/burk.js` burken, `js/rum.js` rummet och lekarnas bakgrunder.
  `js/art.js` samlar allt. Allt rastreras i rätt storlek direkt. Förstora aldrig en färdig bild.
- Nya burkteman i `THEMES` (js/data.js) ritas av sig själva. Möbelnivåernas utseende: `ritaMobel(id, k, stil)`.
- Bilder av varje skärm: `node tools/omr-bilder.mjs efter [scen,…]`. Tornsidan: `python tools/omr-sida.py` (före-bilderna ligger i tools/out/omritning).
- Ikon och startbild: `node tools/ikon.mjs`. App Store-bilder: `node tools/storebilder.mjs [språk]` (bara 6,9").

## Datum att komma ihåg
- **7 jan 2027:** `node app/tools/asc-app.mjs promo` sätter tillbaka den vanliga kampanjtexten (vinterveckan slutar 6 jan).
- **22 jan 2027:** «Nytt»-märkningen för Jarling slutar av sig själv (`D:\GamesProjects\appar-8bitcat\src\index.js`, `NYTT.till`).

## Öppna frågor
- Inga.
