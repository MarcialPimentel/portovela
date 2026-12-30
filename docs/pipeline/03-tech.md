# Portovela: tech and hosting review (stage 3b)

_2026-12-29. A review of the plan: there's no game code yet and nothing was run. Judged against the [full game](../full-game-plan.md), not the first playable. **[Known]** has a source or was read in the studio's own code. **[Guess]** is reasoning that the crowd test or the first build must check._

## The short version

- **Can web tech do it? Very likely, but it isn't proven.** Drawing 1,000 people is a solved problem. The doubts are the town's thinking, streets changing while 1,000 people walk on them, and slower computers.
- **Test the crowd first.** Section 2 has the exact test, with pass and fail numbers. It waits until the PC is quiet. _Changed 2026-12-30: it no longer comes before the first playable or holds back going live. Its result is for Marz, about the full-size game._
- **All five districts always run for real.** Off-screen streets aren't drawn, but life there carries on by the same rules. So the diary never has to make things up.
- **Steam:** pack it with Electron, copying Papercut's setup. That setup covers achievements, cloud saves and the Steam overlay, but has never been installed from Steam or, on record, run on a Steam Deck.
- **Saves:** one file per city, saved every season, on leaving, or whenever the player likes. A big city with four generations comes to about 1.5 MB.
- **Hosting:** the game needs none. At production, the feedback button needs a small shared service that doesn't exist yet.
- **Reuse:** Guildie's buildings and characters as models, Handyland's way of building the rules. Guildie's code for drawing people must not be reused: it's made for a few dozen.

## 1. A thousand people on one growing map

### Verdict

No evidence says web tech can't do this, so Marz's choice stands. It's a yes on condition that the crowd test passes.

| Evidence | What it tells us |
|---|---|
| Handyland: 210 to 215 guests at 59 to 60 frames a second on Marz's PC ([its tech notes](https://github.com/MarcialPimentel/handyland/blob/main/docs/pipeline/03-tech.md)) | **[Known]** The studio's approach works at a fifth of our size. 60 looks like the screen's limit, so it doesn't say how much room was left |
| [NVIDIA, GPU Gems 3](https://developer.nvidia.com/gpugems/GPUGems3/gpugems3_ch02.html): 9,547 animated characters at about 34 frames a second on a 2006-era graphics card | **[Known]** Drawing animated crowds in batches is old, proven technique. It wasn't a web game |
| [three.js forum](https://discourse.threejs.org/t/one-draw-call-massive-crowd-performance-engineering-in-three-js/89928): one developer reports up to 100,000 simple people in one batch | **[Known claim]** The author's own figure, on an unnamed PC |
| [three.js forum](https://discourse.threejs.org/t/optimization-of-large-amounts-100-1000-of-skinned-meshes-cpu-bottlenecks/58196): 100 to 1,000 characters with ordinary skeletons were held back by the processor | **[Known claim]** One skeleton per person is the wrong way |

### The approach

| Part | Pick | Why |
|---|---|---|
| Drawing people | Instancing: one merged body per level of detail, drawn in one batch each | Handyland uses seven body parts per guest, each placed by the processor every frame. That's fine for 215 and wasteful for 1,000 |
| Animation | Done on the graphics card from a few numbers per person (place, facing, step, action). Walk, carry, wave, work, idle | No skeletons. Guildie's body already marks which points belong to each foot, which is what this needs |
| Level of detail | Near: up to 1,500 triangles. Middle: 400. Far: 80 | From a high camera most people are a few dozen pixels tall |
| The few who matter | People waving, or the one you clicked, can use Guildie's full character | At most about five at once, so the cost is small |
| Clicking a person | Pick the nearest person on screen from the rules' own positions | Cheaper and more forgiving than testing 1,000 shapes |
| Buildings | One `BatchedMesh` for the solid parts and one for glass. It [skips buildings out of view](https://github.com/mrdoob/three.js/blob/dev/src/objects/BatchedMesh.js) | Homes grow all the time. Guildie merges its whole town into one shape, and redoing that for every new house would cause stutters |
| Shadows | Buildings: redrawn only when the town changes or the camera moves far. People: a soft disc | Guildie already does this |
| Finding the way | One "distance map" per destination, shared by everyone going there, covering street tiles only | Handyland's method, with two changes: paved tiles are faster, and changing a street doesn't throw every map away at once |
| Street changes | Rebuild only maps in use, a few per step. Anyone whose next tile vanished re-plans at once | Handyland clears every map on any change. With about 400 destinations that could stutter while drawing a path, the thing players do most |
| Bumping into each other | Not simulated. Each person keeps to their own side of the street | Real crowd avoidance costs a lot and adds nothing at this camera height |
| Thinking | People move 10 times a second, but decide about once a second, in turns. Families decide every few seconds | Spreads the work out |
| Off-screen districts | Same rules, not drawn | A cheaper "pretend" version would give two sets of rules, and reasons that aren't true (pillar 3) |

**If the town's thinking is too slow:** move the rules to a second processor thread (a Web Worker). Section 4 keeps that possible. Don't build it until a test says it's needed.

### Budgets (all guesses until the crowd test)

| | Desktop, 1920x1080, 60 frames a second | Steam Deck, 1280x800, 30 frames a second |
|---|---|---|
| Time per frame | 16.7 ms | 33.3 ms |
| Rules, average per step (10 steps a second, 30 at top speed) | 1 ms or less | 4 ms or less |
| Placing people and drawing, processor | 6 ms or less | 14 ms or less |
| Graphics card | 8 ms or less | 25 ms or less |
| Triangles in view | 1.2 million | 800,000, using far bodies sooner |
| Batches (draw calls) | 150 | 150 |

- **People:** 100 near, 400 middle and 500 far is about 350,000 triangles. Guildie's body alone is 1,322 triangles **[Known]**, before clothes, so 1,000 of them at full detail would use the whole budget.
- **Buildings:** Guildie's four homes are 613 to 1,453 triangles **[Known]**. About 400 buildings is roughly 400,000.
- **Way-finding memory:** 400 destinations over 10,000 street tiles is about 8 MB.
- **A second reason to keep the rules fast:** ten hours of play is 360,000 steps. At 1 ms each, one simulated full game takes six minutes. Aim for 0.5 ms, because the balance tool needs many of them.

## 2. The crowd test

**Not run.** Wait until `GameDev\_rules\is-gaming.ps1` says `FREE` and no other heavy session is working. It was planned to come before all other code. Since 2026-12-30 the first playable, a village, is built alongside it, and the result informs the full-size game.

**What to build:** a small separate page plus a no-screen runner, in `tools/crowd/`. Plain shapes, but with the real triangle counts above. It's a test, not the start of the game, though the crowd drawing and way-finding move into the game if they pass.

**The scene, the same every time (fixed seed):**
- 256 x 256 tiles, 10,000 street tiles (one in five paved), 400 buildings of 40 kinds, 12 family colours.
- 1,000 people going home, to work and to shops, carrying goods. Each checks needs and mood once a second. 12 families pick something to do every five seconds.
- Speed 3, the game's fastest, unless a line says otherwise.
- Three camera views: whole city, one district, street level. 60 seconds each, after a 10-second warm-up.

**How to measure:** hidden browser, sound off, real graphics card (`--use-angle=d3d11`), following `_rules/running-games.md`. Run once with the frame-rate limit off to see the real cost, and once with it on to see smoothness. Three runs; the middle one counts. Record the PC's parts and the commit.

| # | Test | Pass | Fail |
|---|---|---|---|
| 1 | Rules only, no screen, 1,000 people, 10,000 steps | Average 0.5 ms or less a step, 99 in 100 under 3 ms, none over 8 ms | Average over 2 ms, or any over 16 ms |
| 2 | Everything, 1920x1080, all three views | Processor 6 ms or less and graphics card 6 ms or less in the middle frame; with the limit on, 58 frames a second or more and none over 50 ms | Under 45 frames a second in any view, or any frame over 100 ms |
| 3 | Drag a 30-tile street through the centre, then pull it up, ten times | No frame over 33 ms; nobody walks on a missing tile; everyone re-planned within 5 seconds | Any frame over 100 ms, or anyone stuck |
| 4 | Room to grow: 1,500 people | 45 frames a second or more in every view | Under 30 |
| 5 | Slow-computer stand-in: 1280x800, processor slowed four times, 1,000 people | 30 frames a second or more | Under 20 |
| 6 | Left alone for 30 minutes | Memory grows by less than 50 MB; last minute as fast as the first | Grows by over 200 MB |
| 7 | Test 2 again inside Electron, with the Steam overlay settings on | Within 15% of test 2 | Under 45 frames a second |

Test 1's average is stricter than the budget because the test's rules are simpler than the real game's. Also record 2,000 people, with no pass mark.

**Reading the result**
- **All pass:** web tech is settled for the full-size game.
- **In between:** fix in this order and run again: simpler far bodies, fewer updates for distant people, fewer maps rebuilt per step, then the second thread.
- **Any fail after one round of fixes:** stop. Take the numbers to Marz with two choices: Godot, or a smaller crowd on screen. Don't quietly shrink the city.

**What it can't show:** test 5 slows the processor, not the graphics card. Only a real Steam Deck or an ordinary laptop can settle that.

## 3. Packaging for Steam

**Pick: Electron**, starting from Papercut's `desktop/` folder.

| | Electron | Tauri |
|---|---|---|
| Browser engine | Ships its own Chromium, the same everywhere | Uses the computer's: [Edge's on Windows, WebKit on Linux](https://v2.tauri.app/reference/webview-versions/). Tauri's own docs warn that 3D [can silently run slowly on Linux](https://v2.tauri.app/develop/debug/linux-graphics/) |
| Steam overlay | Works with special settings, which Papercut uses | Reported [not to work](https://github.com/MicrosoftEdge/WebView2Feedback/discussions/4019) on Windows |
| Size | Large | Very small |
| In the studio | Papercut and Speedrail | Never used |

Size is the only thing Tauri wins, and it matters least for a $20 desktop game.

| Topic | Plan | State |
|---|---|---|
| **Overlay** | Steam's overlay [needs a game that redraws constantly](https://partner.steamgames.com/doc/features/overlay), and Valve warns browsers don't. `steamworks.js` switches on two Chromium settings (`in-process-gpu`, `disable-direct-composition`) and forces redraws | Coded in Papercut. There are [reports of it failing](https://github.com/ceifa/steamworks.js/issues) on some setups, and Electron's docs don't list either setting. Test early |
| **Achievements** | Unlocked by the game, no server. [Steam keeps them offline and sends them later](https://partner.steamgames.com/doc/features/achievements). New games are limited to 100 | Papercut's code can be copied |
| **Cloud saves** | [Auto-Cloud](https://partner.steamgames.com/doc/features/cloud): Steam copies the `saves` folder before and after play, with no code. Screen and graphics settings live in another folder, as Valve advises | Differs from Papercut, whose one tiny file is merged by code. Two cities can't be merged |
| **Steam Deck** | Aim for "runs well, playable". Valve's Verified badge needs [every action on the controller, 30 frames a second at 800p, and letters at least 9 pixels tall](https://partner.steamgames.com/doc/steamdeck/compat) | The planned controls are mouse and keyboard, so Verified means designing a full controller scheme. Use big text from the start |
| **Linux** | Build it, since Papercut's recipe makes both. On the Deck, compare it with the Windows version run through Proton and ship the better one. [Valve has no strong preference](https://partner.steamgames.com/doc/steamdeck/faq) | Not tried by the studio |
| **Install size** | Papercut's download is 268 MB on Windows and 233 MB on Linux, nearly all Electron. Expect 300 to 400 MB **[Guess]** | Papercut's size measured on its latest build |

**Packaging risks**
1. **`steamworks.js` looks quiet:** npm shows version 0.4.0 and no change since August 2024. Keep it in one file (`desktop/steam.cjs`), so it can be swapped. Without it the game must still run, as Papercut does.
2. **Electron moves fast.** Only [the latest three versions get fixes](https://www.electronjs.org/docs/latest/tutorial/electron-timelines), and a new one comes about every eight weeks. Update at milestones, then freeze before release.
3. **Never proven end to end.** Papercut's status says it hasn't been installed from Steam. Whichever game gets there first should write down what broke.

## 4. How the code is laid out

**Tools:** the versions Handyland uses (TypeScript, Vite, three.js 0.186), plus Preact for panels, as in Guildie. Portovela has more panels than Handyland: asks, reasons, family trees, the diary. One package, no server.

```
src/sim/      the whole town as plain data and rules. No drawing, no browser, no clock
  world.ts      the town's state and the one step() function
  land.ts, paths.ts, ways.ts       ground, streets, finding the way
  people.ts, families.ts, lives.ts walking and work; feelings, ties; birth to death
  asks.ts, shops.ts, goods.ts, landmarks.ts, diary.ts
  save.ts       write, read, upgrade old saves
src/data/     every number and every word: tuning.ts, places.ts, families.ts, setups.ts
              (as in the test bed plan), then goods, asks, districts, maps, text/en.json
src/dev/      the test town's panel; left out of release builds
src/view/     the 3D: town, crowd, camera, picking
src/ui/       panels, crests, diary
src/theme.ts  every colour and font
src/main.ts   start-up only
tools/        sim.ts (pretend players), crowd/ (the test above), walk.ts (hidden-browser playthrough)
tests/        rules, named situations, old saves
desktop/      Electron and Steam, copied from Papercut when packaging starts
```

**Rules that keep it healthy**
1. **`src/sim/` never touches drawing or the browser.** Check it by compiling that folder without browser types, so a mistake fails the build.
2. **One way in, one way out.** The screen sends commands (draw path, answer ask) and reads the state plus a list of events. That's what lets a simulator play without a screen, and lets the rules move to a second thread later.
3. **Fixed steps of 0.1 second.** Speed 3 runs more steps, never longer ones. If the computer can't keep up, time slows down; the game never freezes trying to catch up.
4. **Chance is part of the saved state,** so the same seed and the same choices give the same town.
5. **Feelings change in one place only,** and that function demands a reason and what caused it. "You can always see why" is then built in, not added later.
6. **Every number and word is in `src/data/`,** ready for the tuning panel, the balance loop and other languages.
7. **Plan the ground for the full game now.** Give every tile a height, even though the village is flat, because the cliff needs it. Number tiles so land can be added in any direction without renumbering. Handyland had to work around this when it added land.
8. **Split files early.** Handyland's `main.ts` is already 72 KB and `park.ts` 47 KB, for a much smaller game.

### Families over four generations

- **Living people** have a full record. **The dead** keep a short one: name, family, parents, partner, born, died. Family trees never break.
- **The diary stores facts, not sentences:** when, what happened, who, where, and why. Sentences are written from `text/en.json` when shown. So wording can improve, translation works, and the ending can pick the best moments.
- **A building's history** is the diary lines that mention it, looked up when needed and never stored twice.
- **Set a limit.** Small entries fade after some seasons. Weddings, deaths, promises, feuds and landmarks stay for good. Without this, the endless coast grows the file forever.

### Saves

- **Format:** one JSON file per city, with a header (save version, game version, city name, date, play time) for the load screen.
- **Size:** about 1.45 MB, or 0.35 MB zipped. Measured on made-up records: 1,500 people, 4,000 dead, 10,000 diary entries, 600 buildings, 10,000 street tiles. Real records will differ.
- **Any moment:** the game saves between two steps, so nothing is ever half done. Half-finished walks, waiting asks, open promises and building work are all state.
- **The test that proves it:** run a town, save, load, then run both copies 1,000 steps further. They must match exactly. Do it at random moments, in every named situation.
- **When:** every season, on leaving, before the computer sleeps, and by hand. Keep the last three automatic saves.
- **Safe writing:** write a new file, then swap it in, as Papercut does. On quitting, wait for the write to finish. If a save is damaged, offer the one before it.
- **Versions:** raise the number on every change of shape, with one small upgrade step per version. Keep a real save from each playtest build in `tests/saves/`, and load them all on every PR. Handyland kept version 1 and patched old saves with a growing list of special cases; don't copy that part. A save from a newer game gets a clear message and is never overwritten.
- **Generated coast:** save the land itself, not just the seed it came from, or a later change to the generator would alter old cities.

## 5. What to reuse

Copy; never edit those folders. Portovela's `CLAUDE.md` rules out the toys' code, and this plan doesn't need it.

| From | Take | Leave |
|---|---|---|
| **Guildie** | `town_kit.glb`: four homes and all five landmarks, 21,024 triangles in total, and its loader `townKit.ts` | Its habit of copying the whole shape for every building placed |
| | `blob_body.glb`: the body, with feet already marked | `blobs.ts` for crowds: three batches, a skeleton and spring motion for each person. Keep it for close-ups only |
| | `palette.ts`, and the shape helpers in `kit.ts` | `bake()` for the living town; fine for scenery that never changes |
| | From `engine.ts`: shadows drawn only when needed, sharpness that adapts to the computer | The rest of the engine, the server, accounts and economy |
| **Handyland** | The split between rules and drawing, 0.1-second steps, saved chance, `tools/sim.ts` and its pretend players, `tools/walk.ts`, the CI setup | Its save upgrades (section 4) |
| | The way-finding idea in `park.ts` | Clearing every map on each street change |
| | Ideas from `guests.ts`: batches, feelings shown by posture | Seven separately placed parts per person |
| **Papercut** | `desktop/`: window, safe file writing, Steam, build recipe | Its online parts, and its merging of cloud files |

Guildie uses three.js 0.160 and Handyland 0.186. The models carry over; copied code needs a check. Guildie's kit lacks tents, workplaces, shops and growth stages, which art direction covers.

## 6. Hosting

- **The game needs no server,** so it doesn't go on the hub. No server was touched for this review.
- **Feedback button, at production only.** Studio standard 3 sends offline games' notes to one shared service on the hub. The hub's master copy has per-game inboxes but no shared one, so the first game that needs it builds it, as its own PR in the hub repo. It must accept notes from the desktop app, and the game must hold a note until there's a connection.
- **Playtest link, optional.** The first playable is plain files, so it could sit on an unlisted page like Handyland's. That needs Marz's yes.
- **The repo is public,** by Marz's choice on 2026-12-30: "Go ahead and make the github repo public, it's fine". This review had advised keeping it private because the game is for sale. Never put keys, passwords, the server's address or private details in it, including in PR text and logs.

## 7. Top risks

| # | Risk | What we do |
|---|---|---|
| 1 | **The town's thinking, not the drawing, is too slow.** Every real rule (moods, ties, asks) adds to it, and top speed triples it | The crowd test, then the same speed check on every PR once the rules exist |
| 2 | **Slower computers and the Steam Deck are unknown.** Everything so far was measured on Marz's PC | Test 5, then a real Deck or laptop before the look is final |
| 3 | **The Steam layer is unproven:** overlay settings, a quiet add-on, never installed from Steam | Test 7, then a packaged build as soon as the first playable works |
| 4 | **Saves break as the game grows** for a year or more | The save test and old saves from the first week |
| 5 | **The real look is heavier than the test's plain shapes** | Give art direction the triangle limits in section 1, and rerun test 2 with real models |
| 6 | **Districts in any order** multiply what must be tested | Districts are data plus shared rules; pretend players run all six orders |

## 8. First build, in order

Plain shapes throughout. Each step ends with something that runs.

1. **Crowd test** (section 2), alongside the steps below. It holds none of them back.
2. **Project setup:** folders, type checks, tests on every PR, the no-drawing check on `src/sim/`.
3. **The town's state, the step, saved chance, saving and loading,** with the save test. The no-screen runner starts here.
4. **Land, streets and finding the way,** then a plain view with camera, drawing and picking.
5. **People and goods:** arrive, build a home, work, carry, eat. Five goods, five workplaces, water. Includes the gather-by-hand rule, so spending all the wood can't end a town.
6. **Families and lives:** trade, want, ties, feelings with reasons; children, marriage, old age, handing over.
7. **Asks, promises and the four shops,** and what families do after a "no". Includes families leaving and the two spare ones.
8. **The diary and "look closer",** built on the facts recorded since step 5.
9. **The church,** pause, speeds, automatic saves, and the first 60 seconds.
10. **Pretend players and the small test town** from the test bed plan: its ten setups, which double as automatic tests, and time controls. Start both at step 3 and grow them with each step; finish them here.
11. **A packaged Electron build** with Steam's test app, to find overlay problems early. Then Marz plays.

Art, sound, other districts and the feedback button aren't in this list. The test bed plan (stage 3c, `docs/test-bed.md`, on its own branch for now) fits this layout: same rules on screen and off, repeatable towns, and districts off screen that turn out the same as if you'd watched. Its ×30 speed is for the village; a full city may not keep up.

## Not verified

- Nothing was run: no crowd, 3D or speed test. Every budget in section 1 is a guess.
- The map size, 400 buildings and 10,000 street tiles are estimates. The design doesn't give them.
- The Steam overlay wasn't seen working in Papercut. Its code and instructions were read.
- What Steam does when two computers hold different saves; Valve's page doesn't say.
- The full triangle count of a dressed Guildie character.
- The Tauri overlay problem comes from developers' reports, not from Valve or Tauri.
