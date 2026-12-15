# Ljudets källor (Jarling: Pocket Critter)

Allt ljud här är gjort av vår egen AI, lokalt på Carls grafikkort. Inget är köpt, inspelat eller molngenererat.

- **Musik:** ACE-Step v1 3.5B (Apache 2.0).
- **Effekter och slingor:** Stable Audio Open 1.0 (`stabilityai/stable-audio-open-1.0`, Stability AI Community
  License: fritt kommersiellt bruk under 1 MUSD i årsintäkter, ljuden är våra).

## Läget 2026-12-15: reservljud

Filerna nedan är lånade från våra andra 8bitcat-spel, så att bygge 1 har AI-gjort ljud. De valdes på filnamn, på
prompten i genereringsskriptet (`D:\GamesProjects\ai-ljud\gen_<spel>_*.py`) och på längd, utan lyssning. Bara spel där
det går att visa att ljudet är AI-gjort används: `ai-ljud\ut-<spel>\val.json` eller spelets egen `audio/README.md`.
Drömgårdens effekter är syntade i kod och används därför inte. Dess musik och miljöslingor är AI-gjorda.

Jarlings egna ljud görs av `ai-ljud\jl_kedja.sh` (jobbet job-000120 i grafikkortets kö). Därefter skriver
`jl_valj.py auto` över filerna här med samma namn, och tabellen ska uppdateras.

### Musik (`music/`, stereo AAC)

| Fil | Källa | Modell | Prompten i korthet |
|---|---|---|---|
| `meny` | School Tycoon `audio/music/meny.m4a` (`gen_st_musik.py` meny, tagning 1) | ACE-Step | calm friendly title music, gentle music box and glockenspiel melody over warm soft piano chords, light pizzicato, F major, 84 bpm |
| `natt` | Drömgården `src/audio/musik/natt.m4a` (`gen_dg_musik.py` natt) | ACE-Step | quiet night, sleepy lullaby, soft felt piano and harp, gentle warm pads, no drums, 66 bpm, stars and fireflies |
| `lek` | Kitebell Tower `audio/music/urverk.m4a` (`gen_kb_musik.py` urverk, tagning 2) | ACE-Step | playful clockwork music, pizzicato strings, ticking woodblock, flute, music box and glockenspiel, light bouncy, 118 bpm |

### Effekter och slingor (`sfx/`, mono AAC 44,1 kHz)

| Fil | Källa (spel, fil) | Modell | Prompten i korthet |
|---|---|---|---|
| `klick` | Eat a Brainrot `click` | Stable Audio | single short soft bubbly pop, tiny bubble popping, button tap |
| `oppna` | Kitebell Tower `oppna` | Stable Audio | small wooden shutter flipped open, soft woody clack |
| `stang` | Kitebell Tower `stang` | Stable Audio | small wooden shutter closed softly, short muffled wooden thud |
| `fel` | Greenhouse Grid Logic `fel` | Stable Audio | soft muted low wooden bonk, a single dull friendly knock |
| `kop` | Kitebell Tower `kop` | Stable Audio | small brass shop bell ringing twice and a few coins dropped into a wooden bowl |
| `gava` | School Tycoon `gava` | Stable Audio | magical reward sparkle chime, twinkling ascending celesta and glockenspiel |
| `streak` | Kitebell Tower `streak` | Stable Audio | three small bells ringing in a rising pattern, light and happy |
| `mumsa` | Eat a Brainrot `chomp` | Stable Audio | cartoon creature taking one crunchy bite, funny chomp |
| `pip` | Puttering Pines `mossa_glad` | Stable Audio | one tiny cartoon forest creature making a cheerful short squeaky chirp |
| `kurr` | Cafe Tycoon `hej` | Stable Audio | cute friendly two-note chirp, warm ocarina tone, like a little hmm-hm |
| `glas` | Beacon Beat `slag2` | Stable Audio | single short bright glass and brass chime ping |
| `fanga` | Kitebell Tower `fjader` | Stable Audio | tiny bright magical pling, single high glockenspiel note with a soft sparkle |
| `guldfluga` | Beacon Beat `perfekt` | Stable Audio | short magical sparkle shimmer rising, bright twinkle |
| `glitter` | Santa Surfer `sparkle` | Stable Audio | soft magical glitter shimmer, gentle twinkling of tiny bells and sparkles |
| `forvandling` | Kitebell Tower `vakna` | Stable Audio | magical awakening shimmer, rising harp gliss and wind chimes blooming into a warm major chord (2,2 s) |
| `klacka` | Santa Surfer `crumble` | Stable Audio | crunchy cookie snapping and crumbling (närmaste träff för ett ägg som knäcks) |
| `mobel` | School Tycoon `stall` | Stable Audio | wooden chair or small piece of furniture set down on a wooden floor, soft thud |
| `present` | Eat a Brainrot `gift` | Stable Audio | magical cartoon poof with twinkling sparkles, a present appearing, soft pop |
| `vakna` | School Tycoon `botad` | Stable Audio | positive healing chime, warm rising glockenspiel and soft harp sparkle |
| `amb_natt` | Drömgården `src/audio/miljo/natt.m4a` (`gen_dg_sfx.py` natt) | Stable Audio | calm summer night, crickets chirping steadily, very quiet (20 s slinga) |
| `amb_dag` | Greenhouse Grid Logic `vaxthus` | Stable Audio | calm ambience inside a quiet glass greenhouse, distant songbirds, single water drips (20 s slinga) |

**Saknas med flit:** `gaspa` (gäsp), `snark` och `stad` (torka glaset). Inget färdigt AI-ljud passade, så spelet syntar
dem tills Jarlings egna är klara.

Storlek: 3,2 MB totalt (musiken ungefär 2,7 MB).
