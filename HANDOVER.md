# Jarling: Virtual Pet Care – överlämning (19 dec 2026)

## Läge nu
- **Ute i App Store:**
  - 1.0 (bygge 1), med namnet «Jarling: Pocket Critter» tills 1.1 är ute.
  - Självuppdateringen **1.0.2** med vinterveckan 19 dec–6 jan.
- **1.1 ligger hos App Review:** WAITING_FOR_REVIEW, AFTER_APPROVAL.
  - Bygge 1.1.0 (3), inskicket `4ab67744-a5cd-452e-9202-963f8e92b0d0`.
  - 1.1 har nytt namn, ny undertitel, nya sökord, 210 nya bilder och Jarlings egen motor (`46bdfeb`).
  - Läget syns med `node app/tools/asc-app.mjs koll`.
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
- **Apple:** granskningen av 1.1 (bygge 3). Tornet väcker sessionen när läget ändras.
- **Carls kryss i rapporten.** Tornet skickar valet hit.
- Inget ligger i byggkön eller i grafikkortets kö, och inga bakgrundsskal körs.

## Nästa steg när du väcks
1. **1.1 godkänd:** den går ut av sig själv. Kolla att det nya namnet syns (`asc-app.mjs koll`), säg till Carl och skicka en klart-notis.
2. **1.1 avvisad:** läs Resolution Center och rätta enligt APPLE-FEL.md. Bygg ett nytt bygge via byggkön (`jobb.mjs ny --ko bygg`, sedan `kor`) och skicka in igen med `asc-app.mjs skicka`. Gäller avslaget 4.3(a): skicka inte in igen förrän Carl har sett en plan.
3. **Rapportval från tornet:** bygg de valda förslagen i kryssordningen, men först när 1.1 är klar hos Apple.
   - Allt utom p8 och p10 går som självuppdatering (`tools/slapp.mjs`).
   - p8 (kampanjtexten) och p10 (ikontestet) görs i App Store Connect.
   - Ändra inga priser och föreslå inga Apple Ads.

## Öppna frågor
- Inga.
