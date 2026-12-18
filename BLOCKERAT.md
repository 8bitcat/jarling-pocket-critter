# Blockerat: inskicket av Jarling 1.1 (18 dec 2026) – LÖST samma kväll

**Löst 18 dec:** motorn är omskriven (`46bdfeb`) och likhetskollen ger 19 % mot Kitebell Tower och ≤ 14 % mot de andra 72 spelen. Bygge 3 och inskick följer (se BESLUT.md).

## Vad jag försökte
- Version 1.1 är klar i App Store Connect: nytt namn, texter och nya bilder på 15 språk. Bygget 1.1.0 (2) är VALID och kopplat. Carl har det i TestFlight.
- Före inskicket körde jag `python D:/GamesProjects/mobilfabriken/ios-linux/likhetskoll.py jarling-pocket-critter <10 liknande spel>`.
- Resultatet är **34 % mot Kitebell Tower** (gränsen är 30 %). Mot de andra nio spelen blev det 0–22 %.
- Filerna som nästan är lika är motorn från förlagan (BESLUT 15 dec: «Förlaga för appskalet: Kitebell Tower 1.1»):
  - js/gfx.js 96 % (278 rader)
  - js/i18n.js 96 % (45 rader)
  - js/ui.js 89 % (129 rader)
  - js/sound.js 88 % (144 rader)

## Vad jag behöver
- Att Jarling kommer under 30 % mot Kitebell Tower. Annars skickas 1.1 inte in (APPLE-FEL 4.3(a), regeln före varje inskick).

## Vad jag föreslår
1. Skriv om de fyra motorfilerna så att de blir Jarlings egna på riktigt, ½–1 dag:
   - **gfx.js:** ritfunktionerna efter Jarlings behov (burken, glaset och rummet), med Jarlings egna namn och struktur.
   - **ui.js:** knappar och rutor i Jarlings form (rundade glasknappar), med egen trycklogik.
   - **sound.js:** en ljudmotor med Jarlings ljudlista och speldosans syntljud.
   - **i18n.js:** språkvalet direkt i state.js.
2. Kör hela provserien igen: rok, guideprov, utan-nät, progprov, köpprov, ljudprov och i18n-koll.
3. Kör likhetskollen igen. Under 30 % (väntat ca 15–20 %) betyder att jag gör ett nytt bygge 1.1.0 (3), kopplar det och skickar in med AFTER_APPROVAL.
- Allt annat i 1.1 är redan på plats: texterna, bilderna och händelsen. Händelsen Winter Week ligger redan hos App Review för sig.
- Spelarna har redan allt nytt spelinnehåll via självuppdateringen 1.0.2. Det enda 1.1 tillför är namnbytet och de nya bilderna i App Store.
