# Jarling: Pocket Critter – överlämning (15 dec 2026)

## Läge
- **1.0.0 bygge 1 inskickad till App Review 15 dec 09:11** (AFTER_APPROVAL). Inskicks-id
  `14e0c1f9-3691-41c2-a851-3eb0fdf6e567`, WAITING_FOR_REVIEW. Status: `node app/tools/asc-app.mjs inskick`.
- Med i samma inskick: 5 köp – Hela burken (249 kr / $19.99), Startburken, Glimmerburken, Formlyktan, Andra ägget.
- TestFlight: bygge 1 IN_BETA_TESTING i gruppen Intern. Carl stod som INVITED, inbjudan skickad igen
  (`node app/tools/asc-testflight.mjs --bundle io.eightbitcat.jarling`).
- Apple ID 6847475800, bundle io.eightbitcat.jarling, kompisservern jarling.8bitcat.io, Pages 8bitcat/jarling-pocket-critter (master).

## Nästa steg (när 1.0 är godkänd)
1. **Självuppdatering 1.0.1** (redan committad, inte släppt): guiden enligt grundregel 1c (5916a4d) – trycket på den
   lysande knappen tar nästa steg, resten tonas ned. Prov: `node tools/guideprov.mjs sv` (ALLA OK).
2. **AI-ljud**: jobbet job-000120 (gpu:46) väntade på grafikkortet 09:13. Kedjan: `D:/GamesProjects/ai-ljud/jl_kedja.sh`,
   sedan `venv-ace/Scripts/python.exe jl_valj.py auto` (logg ut-jl-kedja.log / ut-jl-valj.log). Dör sessionen innan:
   kör om med `node D:/GamesProjects/kontrolltorn/app/jobb/jobb.mjs kor gpu:46 --utan-heavy -- bash /d/GamesProjects/ai-ljud/jl_kedja.sh`.
   Uppdatera audio/KALLOR.md.
3. Provkör `node tools/rok.mjs sv`, `node tools/guideprov.mjs sv`, `node tools/utan-nat.mjs`, och släpp:
   `node tools/slapp.mjs 1.0.1 "Ny guide och nya ljud"`.

## Prov som finns
rok.mjs (alla rutor), progprov.mjs (9 prov), kopprov.mjs (5 köp), guideprov.mjs, utan-nat.mjs, prov-dela.mjs,
i18n-koll.mjs (0 fel, 15 språk), appbilder.mjs (App Store-bilder).

## Beslut
Alla rekommenderade val står i BESLUT.md.
