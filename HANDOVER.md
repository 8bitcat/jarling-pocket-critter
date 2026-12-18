# Jarling: Virtual Pet Care – överlämning (18 dec 2026, 18:20)

## Läge nu
- **Ute i App Store:**
  - 1.0 (bygge 1), med namnet «Jarling: Pocket Critter» tills 1.1 är ute.
  - Självuppdateringen **1.0.2** med 19 av apprapportens 22 förslag: kläckningen, menyraden, hattar, mål, bubbelleken och vinterveckan 19 dec–6 jan.
- **1.1 ligger hos App Review:** WAITING_FOR_REVIEW, AFTER_APPROVAL.
  - Bygge 1.1.0 (3), inskicket `4ab67744-a5cd-452e-9202-963f8e92b0d0`, inskickat 18 dec 18:09.
  - Läget syns med `node app/tools/asc-app.mjs koll`.
  - 1.1 innehåller:
    - Nytt namn och ny undertitel på 15 språk (en: «Jarling: Virtual Pet Care» / «Hatch & evolve a cute creature»), enligt NAMNVAL.
    - Nya sökord och What's New.
    - 210 nya App Store-bilder: 7 × 15 språk × 2 storlekar, med rubrik och en stor Jarling.
    - Jarlings egen motor: gfx.js, ui.js, sound.js och i18n.js är omskrivna (`46bdfeb`).
- **Händelsen Winter Week** (ASC 6849226228, SPECIAL_EVENT) väntar på granskning i inskicket `7b89807d-83e8-4fa1-b8c7-4623cb7cd9c6`.
  - Den gäller 19 dec 08:00 UTC till 6 jan 22:59 UTC och öppnar appen via jarling://vinterveckan.
  - Läget syns med `node app/tools/asc-event.mjs lage`.
- **TestFlight:** bygge 3 står som IN_BETA_TESTING och Carl som INSTALLED.
- **Apprapporten:** 22/22 förslag är klara (framsteg.mjs).

## Klart 18 dec (bevis)
- Rapporten finns på https://kingensdator.taildec823.ts.net/rapport/jarling-pocket-critter/ (BESLUT `92c29e2`).
- 1.0.2: `d5edb48` och släppet `c54f41a`.
- App Store-texterna för 1.1: `c886094`.
- Bilderna och händelsen: `421dc75`.
  - Verktygen är `tools/storebilder.mjs`, `tools/eventbilder.mjs` och `app/tools/asc-event.mjs` (som nu återanvänder ett öppet inskick).
- Motorn och likhetskollen: `46bdfeb` och `8aeaea5`.
  - Likhetskollen mot alla 73 spel i D:\GamesProjects ger högst 19 % (Kitebell Tower), och därefter Dustmote Attic 14 %. Gränsen är 30 %.
  - Proven går igenom: rok, guideprov, utan-nät, progprov, köpprov, ljudprov (24/24) och i18n-koll (0 fel).
- Bygge 3: job-000253 och loggen `bygg-1.1.0-b3.log` (git ignorerar den). Inskickskollen gav 0 fel och 0 varningar, och bygget är VALID.
- En rad per del står i BESLUT.md (avsnittet «18 dec: 1.1»).

## Väntar
- **Apple:** granskningen av 1.1 (bygge 3) och av händelsen Winter Week. Tornet väcker sessionen när läget ändras.
- Inget ligger i byggkön eller i grafikkortets kö, och inga bakgrundsskal körs.

## Nästa steg när du väcks
1. **1.1 godkänd:** den går ut av sig själv. Kolla att det nya namnet syns i App Store (`asc-app.mjs koll`) och säg till Carl. Skicka en klart-notis.
2. **1.1 avvisad:** läs Resolution Center och rätta enligt APPLE-FEL.md med de rekommenderade valen. Bygg ett nytt bygge om det behövs, via byggkön (`jobb.mjs ny --ko bygg`, sedan `kor`), och skicka in igen med `asc-app.mjs skicka`. Gäller avslaget 4.3(a): skicka inte in igen förrän Carl har sett en plan (APPLE-FEL.md).
3. **Händelsen avvisad:** rätta texten eller bilderna (`tools/eventbilder.mjs`), kör `asc-event.mjs skapa vinterveckan --start <framtida ISO-tid>` och `bilder`, och sedan `skicka`. Den får gälla högst till 6 jan.

## Öppna frågor
- Inga.
- 1.0.2 kom ut som självuppdatering före bygge 3, så den riktiga appen 1.0 kör fortfarande den gamla motorn. 1.1 har den nya. Ingen självuppdatering behövs för motorn.
