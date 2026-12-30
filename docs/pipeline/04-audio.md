# Portovela: audio hand-over (stage 4)

_2026-12-29. Marz: "sure lets make some simple audio". Marz on the 12 sounds and the village loop (2026-12-30): "Keep them all". Parts marked (draft) are Claude's proposals. Picks are in the [GDD's Decision Log](../GDD.md#decision-log)._

**Listen:** open [listen.html](../audio/listen.html) with a double-click. It works offline. **Files:** [samples](../audio/samples).

**Claude can't hear these.** They were measured and looked at as pictures. Marz's ears decide, and Marz kept them all.

## The idea in one line (draft)

**Clay, wood and a lute.** Things you touch sound like what the town is made of: glazed clay, wooden shutters, earth. Things people feel are played on period instruments: a recorder calls you, a lute answers. The bell is the town's own voice.

| Pillar | How sound serves it |
|---|---|
| 1. You know these people | Each family calls you with its own two or three notes on a recorder, so you can learn who is waiting without looking |
| 2. The town is alive | Shutters, hammers and bells come from things families do, not from your clicks. The village never goes silent |
| 3. You can always see why | Every sound goes with something on screen. Nothing is told by sound alone, so the game can be played muted |
| 4. They ask, you answer | Yes, not yet and no each sound like what they mean: finished, unfinished, falling |
| 5. A town, not a spreadsheet | No beeps, buzzers or alarms, even when things go badly |

**Rules (draft):**
- **The more often you hear it, the quieter and shorter it is.** Paths and menu clicks are quietest; a family changing its mind is loudest.
- **Everything with a pitch is in D major,** so sounds that overlap, the loop and later the music never clash.
- **Anything that repeats has three or four versions,** played in random order at slightly different pitches.
- No voice acting. The recorder stands in for a voice.

## Sounds for the first playable

"Code" means made by [make.py](../audio/make.py): ours, no licence needed. Recordings are all **CC0** (free to sell with, no credit needed), from the studio's shared library: **Kenney** is [kenney.nl](https://kenney.nl), **Chequered Ink** is their [400 Sounds Pack](https://ci.itch.io/400-sounds-pack) and the 96 extras that come with it.

| # | What happens | Files | What you hear | Made from | Licence |
|---|---|---|---|---|---|
| 1 | Always, in the village | `village-loop` | Waves, gulls, a distant bell; 48 seconds, loops | Code | Ours |
| 2 | Someone starts waving | `someone-waves-rosa`, `-marino`, `-ferro` | Two or three recorder notes, a different tune for each family | Code | Ours |
| 3 | You say yes | `answer-yes` | A warm lute strum | Code | Ours |
| 4 | You say not yet | `answer-not-yet` | Three lute notes that don't finish | Code | Ours |
| 5 | You say no | `answer-no` | Two low lute notes, falling | Code | Ours |
| 6 | A family comes over to you | `family-with-you` | Shutters open, the lute climbs, one small bell | Code; Kenney Impact Sounds `impactWood_light` 000, 002 | Ours; CC0 |
| 7 | A family turns against you | `family-against-you` | Shutters bang closed, the plate is turned round | Code; Kenney RPG Audio `doorClose_4`, Impact Sounds `impactWood_heavy_000`, `impactWood_light_003`; Chequered Ink `ceramic_jar_open` | Ours; CC0 |
| 8 | Drawing a path | `draw-path-1` to `-4` | Soft patter of earth, one for each step of path | Kenney Impact Sounds `impactSoft_medium` 001–004, `footstep_grass` 001–004; Chequered Ink `land_in_sand`, `land_in_dirt` | CC0 |
| 9 | Placing a workplace | `place-building` | A thump and a puff of dust | Kenney Impact Sounds `impactSoft_heavy_001`, `impactPlank_medium_002`; Chequered Ink `land_in_dirt` | CC0 |
| 10 | A home goes up | `home-goes-up` | Hammer taps, two roof tiles, a short pluck | Code; Kenney Impact Sounds `impactWood_medium` 000–003 | Ours; CC0 |
| 11 | A birth in the diary | `diary-birth` | A page turns, two small bells | Code; Chequered Ink `page_turn` (400 Sounds Pack) | Ours; CC0 |
| 12 | The season ends | `season-ends` | The evening bell and a slow lute | Code | Ours |
| 13 | Menu click | `menu-click-1` to `-3` | A clink of glazed clay | Code; Kenney Impact Sounds `impactGlass_light` 000, 002, 004 | Ours; CC0 |

**Not made yet, and the first playable will need them:** tunes for the other three families and the two spare ones, a wedding, a death (the same page, then one low bell, never the birth sound), paving, raising the church, and pulling something up.

## Music (draft)

- **First playable: none.** The GDD leaves music out. The village loop and the season's end carry it.
- **After that, short pieces with long quiet between them,** not a loop. One piece of a minute or two as a season starts, then only the town.
- **Few instruments:** lute, recorder, viol, hand drum, small bells. In D, calm, a little funny.
- **One main tune,** heard on the title and again as the ending plays the diary back. Each district adds an instrument to it.
- **Family tunes from sound 2** can turn up inside the music later, at weddings for example.

A prompt to paste into Suno if Marz ever wants to try it. Nothing has been generated and no credits were spent:

> Instrumental. Renaissance Italian harbour village, solo lute with soft recorder answering, light hand drum, quiet viol underneath. D major, 84 bpm, sunny, neighbourly, gently playful, small room, close and dry. No vocals, no choir, no orchestra, no epic build.

## What to listen for in the game

Marz kept every sound as it is. These are still worth a second listen once they play in the real game.

1. **The gulls (1)** are the biggest risk: they're made in code, because the library has no free gulls. If they or the waves sound fake, the library has real sea recordings by FilmCow. Their licence allows use in a sold game but isn't CC0, so that needs Marz's yes. Real gulls would need a free download.
2. **Drawing a path (8):** you'll hear it most. Is it still pleasant after a minute?
3. **A tune for each family (2):** worth it, or one call for everyone?
4. **No (5) and turning against you (7):** a little sad, not like an error.
5. **The village loop:** can you hear where it starts again?

## Checks

`python docs/audio/make.py` rebuilds everything. It stops if a file is close to clipping, answers a click late, ends abruptly, or if the loop has a join. `node docs/audio/check.mjs` presses every button on the page, hidden, muted and offline.

- **Loudness:** no peak is above -4 dB. Loudest tenth of a second runs from about -27 dB (paths, clicks) to -19 dB (families changing their minds).
- **Loop:** the step from the last sample to the first is smaller than ordinary steps inside it, and both ends are equally loud to within 1 dB.
- **Not checked:** how any of it sounds, other speakers and headphones, and many sounds at once in a real game.

No conflicts with the design or art documents.
