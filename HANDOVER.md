# Jarling: Virtual Pet Care – överlämning (22 dec 2026)

## Läge nu
- **Ute i App Store: 1.1 (bygge 3)**, READY_FOR_SALE sedan 22 dec, med namnet «Jarling: Virtual Pet Care» på alla 15 språk, nya bilder och sökord.
  - Självuppdateringen **1.0.2** med vinterveckan 19 dec–6 jan gäller fortfarande.
  - Läget syns med `node app/tools/asc-app.mjs koll`.
- Ingen ny version ligger hos Apple eller väntar på inskick.
- **Händelsen Winter Week** (ASC 6849226228) är APPROVED.
- **TestFlight:** bygge 3 står som IN_BETA_TESTING och Carl som INSTALLED.
- **Ny apprapport 19 dec:** https://kingensdator.taildec823.ts.net/rapport/jarling-pocket-critter/
  - Den förra rapporten ligger i `arkiv-2026-12-18/`.
  - Alla 22 förslag från 18 dec syns i spelet.
  - 22 nya förslag: u6–u12, m5–m6, a7–a9, s4–s8 och p6–p10.
  - Ingen kod är ändrad.

## Klart 19 dec (bevis)
- Rapportens filer ligger i `D:\GamesProjects\kontrolltorn\app\rapporter\jarling-pocket-critter\` (index.html, b/ och v/).
- Verktygen ligger i `D:\GamesProjects\kontrolltorn\app\rapporter\_verktyg\jarling2\`:
  - `ux.mjs` tar skärmbilderna (51 lägen × 3 storlekar).
  - `analys.cjs` analyserar knapparna (591 tryckytor, 0 utanför skärmen eller bakom andra).
  - `film.mjs` filmar de 14 scenerna, och `klipp.sh` och `remsa.py` gör klipp och bildremsor.
- Sidkollen gav 0 sidfel och 0 trasiga bilder i 390 och 1280. Tornet lade in 26 rutor.
- Rapporten finns i BESLUT.md (`df2e20b`). KLART-notisen är skickad.

## Väntar
- **Carls kryss i rapporten.** Tornet skickar valet hit.
- Inget ligger i byggkön eller i grafikkortets kö, och inga bakgrundsskal körs.

## Nästa steg när du väcks
1. **Rapportval från tornet:** bygg de valda förslagen i kryssordningen (1.1 är ute, så inget väntar längre på Apple).
   - Allt utom p8 och p10 går som självuppdatering (`tools/slapp.mjs`).
   - p8 (kampanjtexten) och p10 (ikontestet) görs i App Store Connect.
   - Ändra inga priser och föreslå inga Apple Ads.

## Öppna frågor
- Inga.
