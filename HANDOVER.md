# Jarling: Virtual Pet Care – överlämning (22 dec 2026 kväll, fönstret stängs, ikontestet hos Apple)

## Läge nu
- **Ute i App Store: 1.2 (bygge 4)**, READY_FOR_SALE 22 dec. Självuppdateringen 1.1.1 gäller fortfarande som spelpaket.
  Rapportens förslag från 19 dec är ute (u6–u12, m5–m6, a7–a9, s4–s8, p6–p9). Varje del har en rad i BESLUT.md.
- **Ikontestet (p10)** «Ikon: Jarlingen nära» (`9bf752aa-f7ca-4209-8b15-bfc0f1b5396e`, AppIcon mot AppIconNara, 50 %) är
  inskickat till App Review i `296d9fd9-1853-4efc-b766-d22ab87afdce`, WAITING_FOR_REVIEW. Läget: `node app/tools/asc-ppo.mjs koll`.
- **Kampanjtexten om vinterveckan** (p8) är satt på 1.0, 1.1 och 1.2.
- **«Fler spel»** (p6) visar Jarling först i Santa Surfer, Pixel City och Jupiter Incident Lite till 22 jan (gemensamma Workern
  appar.8bitcat.io, appar-8bitcat `9eceba8`).
- **Tornet:** rapporten jarling-pocket-critter står på 21/22. p10 väntar på att testet godkänns och startas.

## Väntar
- **På Apple:** granskningen av ikontestet. Ingen appversion ligger hos Apple.
- **Byggkön och grafikkortet:** inget. Inga bakgrundsskal eller vaktloopar körs.

## Nästa steg när du väcks
1. **När ikontestet är godkänt:** `node app/tools/asc-ppo.mjs starta`, kolla med `koll` att det står som startat, och sedan
   `node D:/GamesProjects/kontrolltorn/app/tools/framsteg.mjs --rapport jarling-pocket-critter --klar p10` och en klart-notis.
2. **Om testet avvisas:** läs skälet, rätta och kör `asc-ppo.mjs skicka` igen.
3. Testet behöver några veckor med trafik. Välj sedan den ikon som ger flest hämtningar per visning.

## Datum att komma ihåg
- **7 jan 2027:** `node app/tools/asc-app.mjs promo` sätter tillbaka den vanliga kampanjtexten (vinterveckan slutar 6 jan).
- **22 jan 2027:** «Nytt»-märkningen för Jarling slutar av sig själv (`D:\GamesProjects\appar-8bitcat\src\index.js`, `NYTT.till`).
  Inget behöver återställas i de andra apparna.

## Bevis
- Ikontestet: `node app/tools/asc-ppo.mjs koll` visar versionerna (1.2 READY_FOR_SALE) och testet `9bf752aa…` (WAITING_FOR_REVIEW). BESLUT.md, avsnittet «22 dec: 1.2 ute, ikontestet inskickat» (`eeed750`).
- BESLUT.md, avsnittet «22 dec: rapportens 22 förslag byggda»: en rad per del med commit och raden om inskicket av 1.2.
- Bygget: `bygg-1.2.0.log` (inskickskoll 0 fel, VALID). I ipa:n finns AppIconNara, behörighetstexten, Stats8Brygga och FilesystemPlugin.
- Likhetskollen 22 dec mot 106 spel: allt ok, högst Kitebell Tower 16 %.
- Startprovet: inga kraschrapporter för bygge 4. Det ligger i `asc-app.mjs skicka` (`57587ae`).
- Självuppdateringen: version.json på https://8bitcat.github.io/jarling-pocket-critter/version.json visar 1.1.1.
- Skärmbilder från proven ligger i `shots/` (rok-*, skott-*).

## Öppna frågor
- Inga.
