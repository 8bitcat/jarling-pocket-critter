# Jarling: Virtual Pet Care – överlämning (22 dec 2026)

## Läge nu
- **Ute i App Store: 1.1 (bygge 3)**, READY_FOR_SALE sedan 22 dec, med namnet «Jarling: Virtual Pet Care».
- **Självuppdatering 1.1.1** (22 dec, `b091541`, tagg v1.1.1) är ute. Den innehåller 20 av rapportens 22 förslag från 19 dec
  (u6–u12, m5–m6, a7–a9, s4–s8, p7, p9) och översättningarna på 13 språk. Varje del har en rad i BESLUT.md.
- **1.2 är skapad i App Store Connect** (PREPARE_FOR_SUBMISSION) med What's New på 15 språk och vinterns kampanjtext.
- **1.2.0 byggs** hemma i byggkön (job-000381, bygg:296, logg `bygg-1.2.0.log`). Nytt i skalet:
  - @capacitor/filesystem, så att fotot (s6) kan delas i appen. Utan det syns fotoknappen bara på webben.
  - NSPhotoLibraryAddUsageDescription för «Spara bild» i delningsrutan.
  - `Stats8Brygga` (SceneDelegate) säger kanalen testflight/appstore till stats8 (p7).
  - Den alternativa ikonen AppIconNara för ikontestet (p10). `ios-linux/paketera.sh` tar med alla ikonuppsättningar.
- **Kampanjtexten om vinterveckan** (p8) är satt på 1.0, 1.1 och 1.2.
- **«Fler spel»** (p6) i Santa Surfer, Pixel City och Jupiter Incident Lite visar Jarling först till 22 jan (appar-8bitcat `9eceba8`).
- **Tornet:** rapporten jarling-pocket-critter står på 21/22. p10 väntar på att 1.2 är ute.

## Nästa steg
1. När bygget är VALID: `node app/tools/asc-app.mjs bygge` (koppla) och `asc-testflight.mjs --bundle io.eightbitcat.jarling`.
   Carl ska stå som ACCEPTED eller INSTALLED.
2. Kontrollera innan inskick:
   - Likhetskollen är redan körd 22 dec mot 106 spel: allt ok, högst Kitebell Tower 16 %.
   - Startprovet ligger nu i `asc-app.mjs skicka` (`57587ae`) och stoppar vid kraschrapporter i TestFlight.
   - `inskickskoll.py` körs av bygg.sh.
3. `node app/tools/asc-app.mjs skicka` (AFTER_APPROVAL). Skriv version, bygge och inskicks-id i BESLUT.md och skicka en klart-notis.
4. **När 1.2 är ute:** starta ikontestet (Product Page Optimization) i App Store Connect med AppIconNara mot AppIcon.
   Markera sedan p10 klar: `framsteg.mjs --rapport jarling-pocket-critter --klar p10`.

## Datum att komma ihåg
- **7 jan 2027:** `node app/tools/asc-app.mjs promo` sätter tillbaka den vanliga kampanjtexten (vinterveckan slutar 6 jan).
- **22 jan 2027:** «Nytt»-märkningen för Jarling i appar-8bitcat (`NYTT.till`) slutar av sig själv.

## Öppna frågor
- Inga.
