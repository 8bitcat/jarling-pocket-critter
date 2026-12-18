# Jarling – överlämning (18 dec 2026, kväll)

## Läge nu
- **Ute:** 1.0 (bygge 1) i App Store och självuppdateringen **1.0.2** med 19 av apprapportens 22 förslag: kläckningen, menyraden, hattar, mål, bubbelleken och vinterveckan.
- **1.1 i App Store Connect** (PREPARE_FOR_SUBMISSION):
  - Nytt namn «Jarling: Virtual Pet Care» på 15 språk.
  - Nya sökord, What's New och nya bilder (7 × 15 språk × 2 storlekar).
  - Bygget 1.1.0 (2) är VALID och kopplat. Carl har det i TestFlight (INSTALLED).
- **1.1 är INTE inskickad.** Likhetskollen ger 34 % mot Kitebell Tower (gränsen är 30 %). Planen står i **BLOCKERAT.md**: skriv om gfx.js, ui.js, sound.js och i18n.js, gör om proven och likhetskollen, sedan bygge 3 och inskick.
- **Händelsen Winter Week** (ASC 6849226228) väntar på granskning i inskick `7b89807d-…`. Den är skickad för sig och gäller 19 dec–6 jan.
- Ett tomt inskick `4ab67744-…` (READY_FOR_REVIEW) går inte att avbryta. Använd det när 1.1 skickas in.
- Apprapporten: 21/22 förslag klara (framsteg.mjs). p1, p2 och p4 är klara i ASC. Namnbytet når spelarna först när 1.1 är ute.

## Verktyg som tillkommit 18 dec
- `node tools/storebilder.mjs [språk] [iphone69|iphone65]` gör App Store-bilderna med rubrik och stor Jarling. Ladda upp med `node app/tools/asc-app.mjs bilder --om`.
- `node tools/eventbilder.mjs` gör händelsebilderna. `node app/tools/asc-event.mjs skapa|bilder|skicka vinterveckan` sköter händelsen i ASC.

---

# Jarling: Pocket Critter – överlämning (15 dec 2026, 09:20)

## Läge nu
- **1.0.0 bygge 1 ligger hos App Review** (WAITING_FOR_REVIEW), inskickad 15 dec 09:11 med AFTER_APPROVAL.
  Inskicks-id `14e0c1f9-3691-41c2-a851-3eb0fdf6e567`. Se läget med `node app/tools/asc-app.mjs inskick`.
- I samma inskick finns 5 köp:
  - Hela burken (`helaburken`, 249 kr / $19.99, ASC 6847491306)
  - Startburken (`startpaket`)
  - Glimmerburken (`glimmerburk`)
  - Formlyktan (`formlyktan`)
  - Andra ägget (`andraagget`)
- **TestFlight:** bygge 1 står som IN_BETA_TESTING i gruppen Intern. Carl stod som INVITED, så inbjudan skickades
  igen 15 dec, och Carl har fått veta att han ska öppna mejlet.
- Appen:
  - Apple ID 6847475800, bundle-id io.eightbitcat.jarling, App ID VKQ6GV6ACC.
  - Kompisservern: jarling.8bitcat.io (Cloudflare Worker).
  - GitHub Pages: 8bitcat/jarling-pocket-critter, grenen master (privacy, support och version.json svarar 200).
- fas = `inskickad` (`python fas.py`). Sessionen appstore-oversikt-4e har fått inskicks-id:t.

## Klart
- Spelet:
  - En burk med 24+8 former, mata, leka, städa och sova.
  - Formbok, möbler och teman, butik med 5 köp, kompisar med besök och presenter.
  - Guiden, «Fler spel», notiser och 15 språk.
- Bygget gjordes hemma (job bygg:87) och inskickskoll gav 0 fel och 0 varningar.
- APPLE-FEL.md och grundreglerna är avbockade.
- App Store-texter och 7+7 skärmbilder på alla 15 språk. App Privacy, åldersgräns och pris (gratis) är satta. 174 länder, utan Kina.
- **Inte släppt ännu: guiden enligt grundregel 1c** (commit 5916a4d). Ett tryck på den lysande knappen tar nästa steg,
  resten av skärmen tonas ned, och «Nästa» finns bara på steg som enbart förklarar. Det står i BESLUT.md.

## Väntar
1. **Apple:** granskningen av 1.0.0 (1). Tornet väcker sessionen när läget ändras.
2. **Grafikkortet:** AI-ljudjobbet job-000120 (gpu:46) körs fristående sedan 09:14, i node-processen med **PID 113188**.
   - Det startades med PowerShell Start-Process och har inget fönster.
   - Kommandot: `jobb.mjs kor job-000120 --utan-heavy --vakta ai-ljud/ut-jl --vakta ai-ljud/ut-jl-kedja.log -- "C:\Program Files\Git\bin\bash.exe" D:/GamesProjects/ai-ljud/jl_fristaende.sh`.
   - Skriptet kör `jl_kedja.sh` (3 låtar × 2 med ACE-Step, 24 ljud × 3 med Stable Audio) och sedan `jl_valj.py auto`.
   - Loggarna ligger i D:/GamesProjects/ai-ljud: `ut-jl-jobb.log` (köläget), `ut-jl-kedja.log` och `ut-jl-valj.log`.
   - Jobbet blir klart eller fel av sig självt, och tornet väcker sessionen.

## Nästa steg när du väcks
- **1.0.1 (ljudfix + guide 1c) är SLÄPPT som självuppdatering 16 dec (063fe31).** När Apple godkänner 1.0 är nästa släpp 1.0.2 med AI-ljuden. Den gamla planen nedan gäller för 1.0.2: 
  och de nya ljuden, om ljudjobbet är klart.
  1. Ljuden: lägg de valda filerna från `jl_valj.py` i spelets `audio/` och uppdatera `audio/KALLOR.md`.
     Är ljudjobbet inte klart, släpp 1.0.1 med bara guiden och ljuden i 1.0.2.
  2. Provkör `node tools/ljudprov.mjs` (status 0 som på iPhone), `node tools/rok.mjs sv`, `node tools/guideprov.mjs sv`, `node tools/utan-nat.mjs` och `node tools/kopprov.mjs`.
  3. Släpp: `node tools/slapp.mjs 1.0.1 "Ny guide och nya ljud"`. Det gör commit, tagg och push till Pages.
  4. Säg till appstore-oversikt-4e, skriv in släppet i BESLUT.md, lyssna på musik och effekter på telefonen och skicka klart-notisen (typ fix, ljudet).
- **Apple avslår:** läs mejlet eller ASC, rätta, lägg till en rad i D:/GamesProjects/APPLE-FEL.md, bygg om via byggkön
  (`ios-linux/bygg.sh jarling 1.0.0` med nytt byggnummer), kör `asc-app.mjs bygge` och sedan `skicka`.
- **Ljudjobbet slutar med fel:** läs `ut-jl-kedja.log` och starta om fristående på samma sätt (se ovan).

## Öppna frågor
- Inga som behöver Carl. Alla rekommenderade val står i BESLUT.md:
  - sällsynta former
  - Hela burken för 249 kr
  - Startburken under 72 timmar
  - bara iPhone
  - inget Game Center i 1.0
  - reservljuden i 1.0
  - guiden 1c i 1.0.1
- Städning som kan vänta: rotmappen `asc/` har kvar Pebblepond Curls verktyg. Kör dem inte. De kan tas bort.

## Bevis
- Bygget: `bygg-1.0.0.log` («KLART: Jarling 1.0.0 (1) är VALID i TestFlight», inskickskoll 0 fel).
- Prov, alla OK 15 dec:
  - `rok.mjs` (inga konsolfel)
  - `progprov.mjs` (9/9)
  - `kopprov.mjs` (5/5)
  - `guideprov.mjs` (14/14, sv och en)
  - `utan-nat.mjs` (start utan nät, 189 ms)
  - `prov-dela.mjs`
  - `i18n-koll.mjs` (0 fel, 15 språk)
- Skärmbilderna: `app/store/skarmbilder/<språk>/` (commit 734d798). Uppladdningen gav COMPLETE för alla.
- Commits: 734d798 (bilder), 5916a4d (guide 1c), 270a240 (överlämning) och fd35923.
