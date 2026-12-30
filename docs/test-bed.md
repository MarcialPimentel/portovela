# Portovela: test bed plan (stage 3c)

_2026-12-29. A plan: nothing here is built yet. The [GDD](GDD.md) is the source of truth; the tuning list and situations come from the [design hand-over](pipeline/02-design.md). Everything marked (proposed) is Claude's and waits for Marz._

## In short

The test bed is a set of tools for trying things without playing a whole hour each time. It has three parts you'd notice:

- **The test town.** The real game, with a list of ready-made situations to jump into ("all the wood is gone", "a father is about to die"), sliders for the numbers, and time controls that can run through four generations in minutes.
- **The simulator.** Stand-in mayors play hundreds of towns with no screen, then write a short report: how long the church took, how often families asked, whether anyone got stuck.
- **The balance loop (later).** It nudges numbers toward targets you've agreed, then proposes changes. It never changes the game itself.

There's no online test server, because the game is solo and offline.

**What none of this can tell us is whether you care about the Rosas.** That's the main question of the first playable, and only people playing it can answer it. So your first play should be a normal one, with the test tools closed.

## Which layers, and when

| Layer | Needed? | When |
|---|---|---|
| 1. Every number in data files | Yes | Day one. Pulling numbers out of code later is slow and risky |
| 2. Test town | Yes | A small version on day one, the full one at production |
| 3. Simulator | Yes | Day one for getting stuck and pacing; the rest after your first play |
| 3b. Balance loop | Yes (studio standard 1) | After your first play, once you've agreed the targets |
| 4. Fast online test server | No | Never: no accounts, server or shared world. Speeding up time happens inside the test town |

The studio standards don't ask for a test scene before production. The small day-one version is here because a 45-minute life and the two rules against dead ends can't sensibly be checked by hand.

### Day one, for the first playable

1. **Numbers in data files**, each with a name, unit and range.
2. **Repeatable towns.** Same setup, same seed (the number that sets a town's luck) and same choices give the same town. The town's rules run separately from the drawing, so the simulator plays the real game.
3. **Time controls:** pause, step, speeds up to ×30, "skip to", and going back to the start of a season.
4. **The ten first-playable setups**, as a plain list of buttons. The automatic checks need the same setups, so each is written once.
5. **The simulator's dead-end and pacing checks** (questions 1 to 9 below).
6. **A plain list of sliders** with "Copy changes". Nice to have: if the build runs long, this is the first thing to drop.
7. **A record of the session** (what each family did, what you answered, the speed you played at), so your answers afterwards can be checked against what happened.

### What can wait

| Thing | Until |
|---|---|
| Building your own setup by hand, saved setups, live graphs | Production |
| Animation viewer (required by studio standard 1) | Production, when there are real animations; plain shapes have none |
| Shop, stock and paving questions in the simulator | After the first play |
| Balance loop | After the first play, and after you agree the targets |
| District order, the full-size life, "a big city left alone" | The second district |

## Opening it

_These steps work once the first playable exists. The tech review may change the address or the folder names._

**Easiest:** in a Claude session in the Portovela folder, say "open the test town".

**Yourself:**

1. Open a terminal in the `portovela` folder (in the Claude desktop app: the Terminal panel).
2. Type `npm run dev` and press Enter. Wait for a line with an address such as `http://localhost:5173/`.
3. In Chrome, open that address with `?test` on the end: `http://localhost:5173/?test`.
4. Press the **`** key (left of 1) to hide or show the panel.
5. When you're done, close the tab and press **Ctrl+C** in the terminal.

Without `?test` you get the normal game. Test towns save separately, so they can't touch a real one. The tools are left out of release builds, and an automatic check proves it.

**Sending numbers back:** press **Copy changes** and paste into any Claude session with "keep these". Claude puts them in the game through a PR with before and after values, runs the simulator, and records your reason in the Decision Log.

## The tuning data

Four files, so nothing is written down twice. The game, the sliders and the simulator all read them. (Folder names are a proposal; the tech review settles them.)

| File | Holds |
|---|---|
| `src/data/tuning.ts` | The numbers below, in the same groups as the sliders |
| `src/data/places.ts` | Workplaces, shops, homes, water and the church: what each costs, makes, and how far it reaches |
| `src/data/families.ts` | The eight families (six plus two spares): name, crest, trade, lasting want |
| `src/data/setups.ts` | The ready-made situations |

Each number carries: label, value, lowest, highest, step, unit, one plain line on what it does, and **when a change applies** (straight away, next season, or new town). An automatic check fails if a value is outside its range.

### The numbers you'll want to move

Starting values marked GDD or toy come from there. **Guess** means Claude picked it so there's something to try. The toy's numbers were tuned for a 6 to 10 minute game, so expect them to be wrong for an hour.

| Group | Number | Start | Range | From |
|---|---|---|---|---|
| **Time** | Length of a season | 2.5 min | 1 to 5 min | GDD |
| | Length of a life | 18 seasons (45 min) | 6 to 72 seasons | GDD. The full game's two to three hours is 48 to 72 |
| | When a child is young, grown, an elder | 15%, 35%, 80% of a life | 5 to 95% | Guess |
| | Age of the grown-ups who arrive | 40% of a life | 35 to 70% | Guess. Decides when the first parent dies |
| **Asks** | Time between asks | 2.5 min | 0.5 to 10 min | GDD: two or three minutes |
| | Most waiting at once | 3 | 1 to 5 | GDD |
| | How long an ask waits | 1 season | 0.5 to 4 seasons | GDD |
| **Feelings** | How much a yes, a kept promise and a met want warm a family | 1, 2, 1 steps | 0 to 5 | Guess |
| | How much a no, a broken promise and an unmet need cool it | 1, 3, 1 steps | 0 to 5 | Guess |
| | Steps from undecided to "with you" or "against you" | 3 | 1 to 10 | Guess |
| | Seasons against you before the warning, then before leaving | 3, then 1 | 1 to 10 | Guess for the GDD's "several seasons" |
| | Seasons until a new family arrives | 2 | 0 to 8 | GDD |
| **Church** | Families needed | 4 of 6 | 1 to 6 | GDD (full game: 8 of 12) |
| | Goods needed, food builders eat, building time | To set in the build | | |
| **Streets** | Dirt path, per tile | 1 wood | 0 to 5 | Guess |
| | Paving, per tile | 1 stone | 0 to 5 | Guess (the toy used 1 metal) |
| | Walking speed; faster on paving | 2.6 tiles a second; ×1.7 | 1 to 6; ×1 to ×3 | Toy |
| | Open ground a home needs for each stage of growth | 2 tiles | 0 to 8 | Guess |
| **Reach** | Each shop (four numbers) | 3 tiles | 1 to 12 | Toy |
| | Water | 10 street tiles | 3 to 30 | Toy |
| **Goods** | Time between meals, per person | 7 seconds | 3 to 60 seconds | Toy |
| | Brought back per trip: food, wood, metal, tools | 3, 2, 2, 2 | 1 to 10 | Toy. Stone is new: guess 2 |
| | Wood gathered by hand, per person | 6 a season | 0 to 30 | Guess |
| | Food gathered by hand, per person | 24 a season | 0 to 60 | Guess: just above what one person eats |

"How a family feels" stays hidden from players, who see crests and shutters. Steps show only in the test panel.

**Later, with the second district:** workplace upgrade costs, and how much more a district asks for when it's opened later.

## The test town

### Time controls

A four-generation story is long at normal speed. Counting lives end to end, it's about **3 hours** in the first playable and **8 to 12 hours** in the full game.

| Control | What it does |
|---|---|
| Pause, Step | Freeze, or move on by one tick |
| ×0.25, ×1, ×2, ×3 | Slow motion, then the player's own speeds |
| ×10, ×30 | Watch the town change. Four short lives take about 18 minutes at ×10 and 6 at ×30, if the PC keeps up |
| Skip to: next ask, next season, next death, next generation, four generations | Runs the town without drawing it, then shows you the result. How fast isn't known until it's built |
| Stop when... | Stops a skip when a chosen family does something, an ask waits, someone leaves, or the town gets stuck |
| Back to a season | Returns to the start of any earlier season. The game saves each season anyway |
| Replay | Same setup, same seed, same choices |

**Who answers while you skip?** An unanswered ask counts as an answer after a season, so a skip needs a stand-in mayor. Pick one: Steady, Always yes, Always no, or Nobody (they're described under the simulator).

After a skip, the panel shows a **family line**: who was born, married, took over, left and died, with the reasons. Click a line to go back to that season.

Use fast speeds to see whether the story makes sense, never to judge how it feels.

### Setup and panel

- **Day one:** choose a setup, a seed, and who answers. Buttons: Start, Replay, New seed.
- **Production:** also set by hand the season, goods, families present, how each feels, feuds, ages, open promises and what's built. Save your own setups.
- **Make it happen:** make a chosen family ask a chosen thing, end the season, or, for a refused family, choose which reaction comes next. Otherwise you could wait a long time to see all three.
- **Sliders:** grouped as in the table, changed ones highlighted, "back to normal" on each.
- **Readouts:** the season; asks waiting and time since the last one; each family's feeling with its reasons; how many are with you; each good, with gains and losses per season; and a warning if the town looks stuck.

### Starter setups

Every situation in the design hand-over is covered. The first ten are for day one.

| # | Setup | How it starts | What should happen |
|---|---|---|---|
| 1 | **New town** | Empty bay, one tent | The first hour as a player gets it |
| 2 | **Refused** | The Rosas ask for a bakery; say no | With "make it happen": 2a they open elsewhere, 2b they marry into another family, 2c they leave. Each has a reason you can find on screen |
| 3 | **Promises** | Two "not yet" answers fall due this season | 3a: keep it, the marker goes and they warm to you. 3b: break it, they cool more than for a plain no |
| 4 | **Nobody answered** | An ask with 20 seconds left | They decide for themselves, and remember that as your answer |
| 5 | **Through the garden** | A home with a full garden, on the shortest route | The garden lights up while you draw. Pave it and the home can't grow, and they remember |
| 6 | **Feud** | Two families feuding: 6a no tavern, 6b the same street with one | 6a carries on, 6b heals over time |
| 7 | **The father's last season** | An elder about to die; the grown child wants another trade | A quiet death, the home and shop pass on, and the child asks for something different |
| 8 | **One short for the church** | Goods ready, three families with you, one that can be won back | You can see why they're out and what would bring them round |
| 9 | **Goodbye and hello** | A warned family, with one season left | They sail away, shutters close, and about two seasons later a new family lands, undecided |
| 10 | **Dead ends** | 10a: no wood, no food store, all spent on paths, no lumber camp in reach. 10b: all six families against you | 10a: the town gathers by hand and recovers. 10b: four families can still be won for the church |
| 11 | **District order** (later) | The village done, middle districts opened in each of the six possible orders | Every order works, and later ones ask for more |
| 12 | **Left alone** (later) | A big, stable city; nobody answers for ten minutes | Things you didn't order still happen, and can be explained |

## The simulator

`npm run sim` plays towns with the real rules and no screen, then writes `docs/balance/report.md` in plain words. `--quick` gives a fast answer, and it can try numbers you've copied from the panel.

### Stand-in mayors

| Mayor | Plays like | Used for |
|---|---|---|
| **Steady** | Feeds the town, connects work, mostly says yes, keeps promises | Is the hour the right length? |
| **Always yes** | Agrees to everything | Is "no" ever worth thinking about? |
| **Always no** | Refuses everything | Do families act on it? |
| **Nobody** | Builds the basics, never answers | Asks left alone |
| **Spendthrift** | Puts every plank into paths | The wood dead end |
| **Sorry mayor** | Makes everyone angry, then does everything right | The families dead end |

They're simple programs, not people. If Steady can't finish, something is wrong. If Steady can, that doesn't mean a new player will.

### Questions for day one

1. **Wood.** With no wood and no lumber camp in reach, does every town get back to a working one? How long does it take? Also try it with no food, and with everyone already assigned to work they can't reach.
2. **Families.** With all six against you, can the Sorry mayor always reach four of six? Also try it with both spare families used up, and two leaving close together.
3. **Any other dead end.** Take the worst moment of each run, hand the town to the Sorry mayor, and see whether the church still gets built.
4. **Can a family run out of people?** See "Gaps" below.
5. How long does the church take, and is it goods or families that hold it up?
6. Does at least one child take over from a parent within the hour?
7. How far apart are the asks, are there ever more than three, and does any family or kind of ask take over?
8. Does every refusal lead to something visible, with a reason recorded? Can one "no" ever ruin a town?
9. Do the same seed and choices always give the same town, including after saving and loading?

### Questions for later

10. Is one shop always the best choice, or one always a waste?
11. Do goods pile up? (The toy ended with 12,600 food.)
12. Is paving worth it, and does it ever pay to pave everything?
13. Does an hour with Always yes go as well as one with Steady? If so, "no" isn't a real choice.
14. Is there a long stretch when nothing happens?
15. Do all six district orders work, and does a big city left alone stay alive?

The tech review's crowd test, not this simulator, answers whether 1,000 people can walk around on screen.

### Gaps this plan found in the rules

Reading the rules as a simulator would turned up four things to settle:

- **A family can die out.** The rule against losing too many families covers families that leave. It doesn't cover one whose last grown-up dies without a child, or whose members leave one by one from hunger. **Decided for a death (Marz, 2026-12-30), draft for leaving:** a relative arrives by boat and takes over the house, so the name lives on and no spare family is used up.
- **"Anyone without work" may be nobody.** If everyone has a job at a workplace with no path to it, no one gathers wood. **Proposed:** it means anyone without work *they can reach*.
- **"A little food" has to be enough to live on.** At the toy's rate, one person eats about 21 food a season. If hand gathering brings less, people leave before the wood recovers.
- **Speeding up shortens your time to answer.** An ask waits one season: 2.5 minutes at normal speed, but 50 seconds at ×3. Watch for this when you play. If it annoys you, the game could drop to normal speed when someone waves.

## Target bands (proposed)

**These are design decisions, so they're yours.** They're starting guesses until you've played. They only matter once the balance loop runs, and are never loosened just to get a pass.

**Rules, not bands.** These must hold in every town the simulator plays, and a single failure is a bug to fix:

- A town with no wood recovers by itself, and four of six families can always be won back.
- Never more than three asks waiting.
- Every reaction has a reason the player can find.
- One "no" never makes a family leave.

Passing hundreds of towns is strong evidence, not proof that no dead end exists.

| What | Mayor | Proposed band | Why |
|---|---|---|---|
| Church finished | Steady | 45 to 70 minutes | "About an hour" |
| Towns where a child takes over within the hour | Steady | 90% or more | First playable scope |
| Usual time between asks, once three families are in | Steady | 2 to 3 minutes | GDD |
| Asks from each family that has been there 30 minutes | Steady | 2 or more | Pillar 1: nobody is a stranger |
| Share of asks that are the most common kind | Steady | 35% or less | Asks shouldn't feel like pop-ups |
| Longest stretch with no ask and no diary line | Steady | 4 minutes or less | Pillar 2 |
| Refusals followed by a visible reaction within two seasons | Always no | 90% or more | "They act on it" |
| Extra time to the church compared with Steady | Always yes | 15% or more | A "no" should be worth thinking about |
| Time to get a lumber camp working again, from no wood | Spendthrift | 1 to 2 seasons | It costs time, never the town |
| Time to win back four families, from all against you | Sorry mayor | 3 to 8 seasons | Possible, but it should cost something |
| Biggest pile of any good when the church is done | Steady | Twice what the church needed, or less | The toy's pile-up |
| Share of good spots where the same shop is best | Steady | 40% or less | Four shops, each with its own job |

### The balance loop, later

`npm run balance` tries small changes, keeps what moves the simulator toward the agreed bands, checks them on towns it hasn't seen, and writes `docs/balance/loop.md`. A change reaches the game only through a PR.

- **It may move (proposed):** what things cost and make, food eaten, hand gathering, and how strong each shop is.
- **It may not move:** season and life length, time between asks, families needed for the church, or how fast families warm and cool. Those set how the game feels, so you set them by playing.

## The question a simulator can't answer

**Do players care which family is which?** The simulator can show that a family asked four times, was refused twice and lost a father. It can't show that anyone noticed, remembered the name, felt bad about the "no", or saw an ask as a person rather than a pop-up. A perfect report could describe a game nobody cares about.

It can only show whether the game gives you a fair chance to care. One number stands out already: with an ask every 2.5 minutes shared by six families, **each family asks only about three or four times in the hour**, and late arrivals fewer. If names don't stick, look at that first.

**How to test it with people:**

1. **Play a normal town first.** No test panel, no skipping, about an hour. Knowing what the setups contain spoils it.
2. **Straight afterwards, without looking,** answer in chat: Which families can you name? What did each one do? Was there a "no" you had to think about? Did you want to keep going after the church? Did asks ever feel like something to click away?
3. **Claude checks your answers against the session record.** The pass marks are the GDD's: two families named with something each did, one "no" you stopped to think about, and wanting to carry on.
4. **Then use the test town** to work out why.

You already know the Rosas and the Bellinis from the design, so your memory of the names isn't a fair test by itself. One or two people who have never heard of the game would tell us more.

The record can also show hints, such as whether you clicked on people who weren't asking for anything. Those are hints, not a score, and shouldn't become targets.

## Not known yet

- How fast skipping and the simulator run. Nothing is built, so no speeds here are measured.
- Whether ×30 stays smooth with a big town.
- What happens to districts off screen (tech review). Whatever is chosen, a town must turn out the same whether you're looking at it or not, or the simulator stops matching the game.
