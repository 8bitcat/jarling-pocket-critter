# Jarling: Pocket Critter – servern

`https://jarling.8bitcat.io` · Cloudflare Worker `jarling` + en SQLite-Durable Object (`Hub`) med eget alarm (ingen cron).
Gratisnivån, ingen kostnad. Koden: [src/index.js](src/index.js). Klienten: [../js/vanner.js](../js/vanner.js).

Servern gör fyra saker: kompisar via sexsiffrig kod, burkbilder (så att kompisar kan hälsa på i varandras burkar),
presenter till kompisar (eldfluga, ljusbär eller lite glimmer, med push) och kom tillbaka-push. Inget konto, ingen
inloggning, inga namn som spelaren skriver själv.

## Kontraktet

JSON in och ut. CORS släpper in `capacitor://localhost`, `https://jarling.8bitcat.io` och `http://localhost[:port]`
(utveckling). Fel svarar `{ ok:false, fel:'…' }`. Klienten ska tåla att servern inte svarar.

| Väg | In | Ut |
|---|---|---|
| `POST /reg` | `{ id, namn, sprak, tz, token?, rang?, streak?, burk? }` | `{ kod }` |
| `POST /van` | `{ id, kod }` | `{ ok:true, vanner:[…] }` eller `{ ok:false, fel }` |
| `POST /van/bort` | `{ id, kod }` | `{ ok }` |
| `GET /vanner?id=&dag=` | | `{ kod, vanner:[{ kod, namn, rang, streak, idag, inne, burk, gav }] }` |
| `POST /present` | `{ id, kod, sak, dag }` | `{ ok:true }` eller `{ ok:false, fel:'id'\|'kod'\|'van'\|'idag'\|'sak' }` |
| `GET /presenter?id=` | | `{ presenter:[{ fran, sak, t }] }` – markeras levererade |
| `POST /dag` | `{ id, dag, stjarnor, tips, ledtradar, streak, rang }` | `{ ok }` (finns kvar, används inte i 1.0) |
| `POST /bort` | `{ id }` | `{ ok }` – tar bort allt om installationen, också presenter till och från den |
| `GET /v/<kod>` | | landningssida med «Open Jarling» → `jarling://v/<kod>` + App Store-länk |
| `GET /` | | 200, en rad text |

- **`id`** är installationens slumpade uuid (16–64 tecken, `0-9A-Za-z-`). Den som har id:t är spelaren, så det
  visas aldrig för någon annan. Trasigt id → 400 `fel:'id'`.
- **`/reg`** ger en sexsiffrig kod som är unik och stabil per id, och noterar «senast sedd». Alla fält utom `id`
  får utelämnas vid senare anrop (då står det gamla kvar).
  - `namn`: smeknamnet. Servern släpper bara igenom bokstäver, siffror, mellanslag, `'`, `.`, `-`
    och högst 24 tecken. Saknas det blir det «Friend».
  - `sprak`: en sv de fr es it pt nl nb da fi pl tr id cs (allt annat blir `en`). Styr pushtexternas språk.
  - `tz`: IANA-namn («Europe/Stockholm») eller `getTimezoneOffset()` i minuter.
  - `token`: APNs-enhetskoden (hex). Utelämnad = oförändrad, `null`/`''` = notiserna avstängda. En pushkod hör till
    en installation åt gången. Trasig kod → 400 `fel:'token'`.
  - `rang`: tal eller kort text. `streak`: heltal.
  - `burk`: bilden av spelarens burk, `{ form, tema, mobler:[…], namn, dag, humor }`. Den senaste gäller; ett anrop
    utan giltig `burk` (utelämnad, `null`, inte ett objekt) lämnar den förra kvar. Tvättas strikt: `form`, `tema` och
    varje möbel-id görs till gemener och bara `[a-z0-9_-]` blir kvar, högst 16 tecken; högst 12 möbler (tomma tas
    bort); `namn` (Jarlingens namn) som smeknamnet men högst 16 tecken; `dag` heltal 0–9999; `humor` heltal 0–5.
    Andra fält kastas.
- **`/van`** gör relationen ömsesidig. `fel:'kod'` = koden finns inte, `'egen'` = din egen kod, `'full'` = någon av
  er har redan 30 kompisar, `'id'` = du har inte anropat `/reg` än.
- **`/vanner`** – varje kompis: `{ kod, namn, rang, streak, idag, inne, burk, gav }`.
  - `burk` = kompisens senaste burkbild (som ovan) eller `null`.
  - `gav` = `true` om du redan lämnat en present till kompisen för dagen `dag`.
  - `idag` = `{ stjarnor, tips, ledtradar, t }` om kompisen skickat `/dag` för dagen `dag`, annars `null` (arv från
    Kitebell, ofarligt).
  - Utelämnas `dag` (eller är den inte serverns UTC-datum ± 1) används dagens datum i din tidszon.
  - `inne` = hördes av de senaste 5 minuterna.
  - Okänt id → `{ ok:false, fel:'id', kod:null, vanner:[] }`.
- **`/present`** – `sak` är `eldfluga`, `bar` eller `glimmer`, annars `fel:'sak'`. `kod` är kompisens kod (`fel:'kod'`
  om den inte finns), och den måste vara din kompis (`fel:'van'`). Högst en present per (från, till, dag), annars
  `fel:'idag'`. `dag` är din kalenderdag `YYYY-MM-DD` (serverns UTC-datum ± 1; annars används ditt datum enligt `tz`).
  Presenten sparas hos mottagaren, och mottagaren får en push om den har pushkod (se nedan).
- **`/presenter`** – presenterna som väntar på dig: `fran` = avsändarens smeknamn, `sak`, `t` = när den lämnades (ms).
  De 20 nyaste från de senaste 14 dagarna, äldst först. Alla väntande markeras levererade, så nästa anrop är tomt
  tills någon lämnar en ny. Okänt id → `{ ok:false, fel:'id', presenter:[] }`.
- **`/dag`** – `dag` måste vara serverns UTC-datum ± 1, annars `fel:'dag'`. Första resultatet per dag gäller.

## Push

Titel «Jarling». Språk efter mottagaren. Pushens data: `{ djup, typ }`.

- **Present** (vid `/present`): `{ djup:'presenter', typ:'present' }`.
  «{namn} visited your Jarling and left a firefly 🪲 / a light-berry 🫐 / a little glimmer ✨» ·
  «{namn} hälsade på din Jarling och lämnade en eldfluga 🪲 / ett ljusbär 🫐 / lite glimmer ✨» – alla 15 språk.
  Högst 3 per mottagare och dag (mottagarens datum), aldrig 22–08 i mottagarens tid. Presenten sparas ändå och syns
  i `/presenter`.
- **Kom tillbaka** (hubbens alarm var 20:e minut): en gång efter 3 dagar utan besök och en gång efter 7, sedan tyst
  tills spelaren öppnar spelet igen. 17–20 i mottagarens tid, högst 40 per varv. `{ djup:'burk', typ:'tillbaka' }`.
  - 3 dagar: «Your Jarling misses you – it has a new wish today.» / «Din Jarling saknar dig – den har en ny önskan i dag.»
  - 7 dagar: «Your Jarling is pressing its nose to the glass. Come and say hello?» / «Din Jarling trycker nosen mot glaset. Kom och säg hej?»
- **Kompispush** (vid `/dag`, används inte i 1.0): «{n} cared for their Jarling today – how is yours?». Högst en per
  mottagare och dag, aldrig 22–08. `{ djup:'burk', typ:'van' }`.
- Svarar Apple 410, `BadDeviceToken` eller `Unregistered` tas pushkoden bort.

## Vad som lagras

En rad per installation: id, kod, smeknamn, språk, tidszon, pushkod, rang, streak, burkbilden (form, tema, möbler,
Jarlingens namn, dag, humör), senaste `/dag`-resultatet, när appen senast hördes av och bokföring för pushen. Plus
kompisparen (två koder) och presenterna (från-kod, till-kod, dag, sak, tid, levererad) i högst 14 dagar. Inget annat:
ingen e-post, inget riktigt namn, ingen IP-adress, ingen plats.

En installation som varit tyst i 180 dagar tas bort helt. `POST /bort { id }` tar bort den direkt, med kompisparen och
presenterna till och från den.

**App Privacy** (deklareras av huvudsessionen): Identifiers → User ID (installations-id och kompiskod) och Device ID
(pushkoden), Gameplay Content (burkbilden, presenterna, rang, streak) och smeknamnet + Jarlingens namn under Other User
Content. Syfte App Functionality, kopplat till användarens id men inte till identiteten, ingen spårning. Samma sak på
`privacy.html`.

## Driftsätta

I Git Bash, från projektmappen. Nycklarna läses av skriptet och skrivs aldrig ut.

```bash
bash tools/server-deploy.sh            # ny kod
bash tools/server-deploy.sh --secrets  # första gången: APNS_KEY (teamnyckeln) och TEST_NYCKEL
```

Appen behöver också `aps-environment = production` i `App.entitlements`, push på App ID:t och
`@capacitor/push-notifications`, och URL-schemat `jarling` för landningssidans knapp.

## Testa

```bash
node server/test.mjs                                    # mot https://jarling.8bitcat.io
QM_SERVER=http://127.0.0.1:18651 QM_TEST_NYCKEL=… QM_APPLE=0 node server/test.mjs   # mot `npx wrangler dev --port 18651 --var TEST_NYCKEL:…`
```

Testet skapar låtsasinstallationer, provar alla vägar och städar bort dem med `/bort`. Pushen torrkörs med testnyckeln
(`C:\Users\palss\.secrets\jarling-test.txt`): `POST /present` och `POST /dag` med `{ nyckel, torr:true }` svarar med
vem som skulle fått push och texten, och `POST /test/tillbaka { nyckel, nu, koder:[…] }` kör alarmets plan vid tiden
`nu` för de uppräknade koderna. `POST /test/skicka { nyckel, token }` skickar en riktig push; med en påhittad kod ska
Apple svara `BadDeviceToken`, vilket visar att nyckeln och JWT:n godtas. Lokalt: wrangler dev skriver om en `Origin`
som pekar på routens domän, så CORS-raden för `https://jarling.8bitcat.io` blir bara grön mot den riktiga servern.
