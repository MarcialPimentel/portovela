# Portovela: design hand-over (stage 2)

_2026-12-29. For the art, tech, test bed and audio stages. The [GDD](../GDD.md) is the source of truth and its Decision Log says who decided what; this is the short version. (draft) marks Claude's proposals that Marz hasn't picked one by one._

## Pitch

You are the mayor of a small harbour town. You shape its streets, work and water; its families decide the rest. They ask, you answer, and the town remembers.

## The full game in brief

- **One city that keeps growing, on one map.** Five districts: fishing village first, then cliff, trade port and guild quarter in the order the player picks, then the great city.
- **About 12 families** drawn from about 20 made by hand. They start in a tent, marry, have children, grow old and die over about four generations, and act on your answers.
- **Each district ends with a landmark**, raised with goods and most of your families. Each new district needs one clear thing from the old city, so finished streets get reworked.
- **The ending** plays the city's story back from its diary. Then the coast goes on, made by the game.
- **Size:** about 10 hours, 40 things to place, 8 goods, 12 shops, 10 kinds of ask.

**Why it could be worth $20:** a whole town economy plus people you follow for generations, ending in a story that is only yours. **Not proven.** The first playable and the art have to show it.

## Pillars, in order

1. You know these people. 2. The town is alive. 3. You can always see why. 4. They ask, you answer. 5. A town, not a spreadsheet.

Marz: "dont weight the consideration against urbek too much or we'll start making anti-patterns just to go against it." The pillars decide, not other games.

## Loops and hand-off

- **Micro** (Management): notice a need, answer or build, see the town react.
- **Macro** (Tycoon): win families over and stock goods, raise the landmark, open a district.
- **Hand-off:** families on your side (start at 8 of 12) plus goods. No extra currency.

## Failure and reset

No game over. A family you fail badly enough leaves for good, its houses stand shuttered, and later a new family moves in.

## First 60 seconds (draft)

A boat lands, one family puts up a tent, someone waves. They're hungry and want a farm. Place it, draw a path, and they come back with food. The diary writes its first line.

## First playable

The village, first tent to church, about an hour, in plain shapes. The full in and out lists are in the GDD. It worked if the player can name two families and something each did, stopped to think about at least one "no", and wanted to keep going after the church.

## Greenlight

Marz: "let's go." Every line passed except "worth $20", which stays open. Multiplayer doesn't apply. This is a yes to the design, not to production.

## Online

**No.** No accounts, server or shared world. Only the production feedback button will need a connection.

## Numbers Marz should expect to tune

Length of a season and of a life; time between asks and how many wait at once; how fast families warm or cool to you, and when they leave; families needed for a landmark; the cost of paths, paving and upgrades; garden room a home needs; how far each shop and water reach; walking speeds; food eaten; how much more a district asks for when opened later.

## Situations to test

- A refused family opens elsewhere, marries into another family, or leaves.
- A "not yet" kept, and one broken.
- An ask nobody answers for a season.
- A path drawn through a garden.
- Two families in a feud, before and after a tavern.
- A parent dies and the child wants something else.
- Too few families for the church, then winning one back.
- A family leaves and a new one moves in.
- All the wood spent on paths before a lumber camp is reachable: the town must recover by itself.
- Every family turned against you: four of six must still be reachable for the church.
- The middle districts opened in each order.
- A big, stable city left alone for ten minutes: does anything happen?

## The biggest city the tech must handle

1,000 or more people walking on **one map that keeps growing**, all five districts running at once, then generated coast beyond. Every person belongs to a family with a history going back four generations, and all of it is saved. Decide what happens to districts that are off screen. The toy was only tested by machine with 130 people, and Marz's highest was 230.

## Open questions

| Question | Who answers it |
|---|---|
| Do players care which family is which? | Marz, playing the first playable |
| Is it worth $20? | Marz, after the first playable and the look |
| Can web tech run 1,000 people on one map, and how is it packaged for Steam? | Tech review |
| Final name, price and release date | Marz |

## Art hints

- Guildie's Portovela and its models, by Marz's choice. The kit already has all five landmarks.
- Not in the kit: tents, farm, lumber camp, quarry, mine, smithy, shops, water, bridge, and homes at each stage of growth.
- Families must be told apart at a glance: a crest and a colour, on people and on doors. Show who is with you by crests and shutters, never a number.
- People wave when they ask, and must be easy to spot from a high camera. Children, grown-ups and elders should look different.
- Each district needs its own feel while still being one city.

## Audio hints

- A bell for weddings, deaths and landmarks. It is the town's voice.
- A soft call when someone is waiting, so it can be noticed without a pop-up.
- The town's sound grows with it: gulls and water at first, then hammers, market chatter and children.
- Laying a path should sound good, because it is what you do most.
