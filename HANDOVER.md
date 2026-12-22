# Jarling: Virtual Pet Care – överlämning (22 dec 2026)

## Läge nu
- **Ute i App Store: 1.1 (bygge 3)**, READY_FOR_SALE sedan 22 dec, med namnet «Jarling: Virtual Pet Care».
- **Självuppdatering 1.1.1** (22 dec, `b091541`, tagg v1.1.1) är ute. Den innehåller 20 av rapportens 22 förslag från 19 dec
  (u6–u12, m5–m6, a7–a9, s4–s8, p7, p9) och översättningarna på 13 språk. Varje del har en rad i BESLUT.md.
- **1.2 är inskickad** med bygge 1.2.0 (4) i inskicket `35ae3c17-d7b6-433f-ab06-4e16c6776114`, WAITING_FOR_REVIEW, AFTER_APPROVAL.
  Bygge 4 står som IN_BETA_TESTING och Carl som INSTALLED. Nytt i skalet:
  - @capacitor/filesystem, så att fotot (s6) kan delas i appen. Utan det syns fotoknappen bara på webben.
  - NSPhotoLibraryAddUsageDescription för «Spara bild» i delningsrutan.
  - `Stats8Brygga` (SceneDelegate) säger kanalen testflight/appstore till stats8 (p7).
  - Den alternativa ikonen AppIconNara för ikontestet (p10). `ios-linux/paketera.sh` tar med alla ikonuppsättningar.
- **Kampanjtexten om vinterveckan** (p8) är satt på 1.0, 1.1 och 1.2.
- **«Fler spel»** (p6) i Santa Surfer, Pixel City och Jupiter Incident Lite visar Jarling först till 22 jan (appar-8bitcat `9eceba8`).
- **Tornet:** rapporten jarling-pocket-critter står på 21/22. p10 väntar på att 1.2 är ute.

## Nästa steg
1. **Ingen självuppdatering medan 1.2 granskas** (App Store-läget 22 dec).
2. **Om 1.2 avvisas:** läs avslaget, rätta och skicka om (`asc-app.mjs skicka` återanvänder inskicket).
3. **När 1.2 står som READY_FOR_SALE:** starta ikontestet (Product Page Optimization) i App Store Connect med AppIconNara mot AppIcon.
   Markera sedan p10 klar: `framsteg.mjs --rapport jarling-pocket-critter --klar p10`.

## Datum att komma ihåg
- **7 jan 2027:** `node app/tools/asc-app.mjs promo` sätter tillbaka den vanliga kampanjtexten (vinterveckan slutar 6 jan).
- **22 jan 2027:** «Nytt»-märkningen för Jarling slutar av sig själv. Den ligger i den gemensamma Workern appar.8bitcat.io (`D:\GamesProjects\appar-8bitcat\src\index.js`, `NYTT.till`), inte i de andra apparnas mappar, så inget behöver återställas där.

## Öppna frågor
- Inga.
