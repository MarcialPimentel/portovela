# The Portovela city builder: from toy to full game

_2026-12-29, updated after the design session, and on 2026-12-30 after Marz's first playtest ([what changed and why](next-build.md)). Sections 3 to 5 follow the [GDD's Decision Log](GDD.md#decision-log), which says who decided what and wins if they differ. The price and the release date are Marz's calls. How we got here: [brainstorm notes](brainstorm.md)._

Marz: "the toy version should be thought of as a 5% or less version of what the final game wil be. the idea should be "what would we need to do to be a $x amount game on steam in this genre" and how do we take my suggestions and intial design and blwo it up into it's own game."

## 1. What each price buys in this genre

US full prices and store descriptions of 19 city builders, read from Steam on 2026-12-29. Steam refused review counts, so this shows what is sold at each price, **not what sells well**.

| Price | Games checked | What buyers are promised |
|---|---|---|
| $6 to $10 | Townscaper, ISLANDERS: New Shores | One lovely idea, little or no economy. ISLANDERS lists 50 levels, 44 building types and 6 biomes |
| $14 to $15 | Dorfromantik, Tiny Glade | One idea polished until it shines |
| **$19 to $21** | Urbek, Kingdoms and Castles, Banished, Settlement Survival, Before We Leave, Fabledom | A whole town economy, a world with its own character, and something that threatens or judges you |
| $25 | SteamWorld Build, Laysara: Summit Kingdom | The above, plus a campaign of several towns or a second kind of play |
| $30 | Against the Storm, Going Medieval | Deep systems and endless replay |
| $35 to $40 | Timberborn, Foundation, Farthest Frontier, Pioneers of Pagonia, Manor Lords | Huge scope. Farthest Frontier lists over 190 buildings; Pagonia over 60 building types and 100 goods |

**Recommendation: aim for a $19.99 game.** It is the most crowded shelf here, but it is the lowest one where people expect a real city builder, which is what Marz enjoyed. Above it, games win on sheer amount, which a tiny studio can't match and Marz doesn't want ("waaaaay too much").

## 2. The nearest neighbour: Urbek City Builder ($18.99)

_Background only. Marz: "dont weight the consideration against urbek too much or we'll start making anti-patterns just to go against it." The pillars decide what goes in, not this section._

Its store page promises organic growth, buildings that appear because of what is around them, and neighbourhoods shaped by what you place. That is close to our neighbour rules. **"The city grows by itself" is not enough to stand out.**

**What we'd do that its page doesn't mention: people.** In the toy, homes have family names, moods with reasons, and a diary. Blown up, that becomes the game:

> **You build the city. A few major families push back, and the town remembers.**

- A family arrives in a tent and can end up in a palazzo, or leave.
- Around them live ordinary townsfolk, who fill the homes you place and make the city big. Each neighbourhood near a major family belongs to its part of town.
- Major families ask for things that cost somebody else. You say yes, no or not yet, and it changes what they do next. You build the shops yourself, which answers Marz's control worry about the bakery and the tavern.
- Years later you can click a building and read how it got there.

## 3. Marz's ideas, blown up

| Marz's idea | In the toy | In the full game |
|---|---|---|
| "food -> shelter -> tools -> improvements -> expansion" | Five steps, once | The village's arc; each new district then leans on what came before |
| "build 1 getting tiers of upgrades to make things that other builds or systems will need" | One upgrade | Workplace upgrades paid for with goods from another part of the city. Eight goods in the whole game |
| "i dont mind some intricacy" | None | Goods depend on each other more with each district; the guild quarter is the most tangled |
| Homes "popping up by themselves and im just doing the higher level things" | Tents to big homes | You place blocks of homes; townsfolk move in and improve them. About 12 major families marry, have children, grow old and hold grudges |
| "lack of control of a bakery vs tavern" | Six shops, all the same effect | About 12 shops, each helping the streets around it. You build any of them, anywhere |
| "having to get water to far away places" | Pump and tower | Water uphill to the cliff, over real hills. Waste comes in the great city |
| "feeding them more and better then protecting them" | Not in the toy | Food also feeds landmark builders. Storms are left out for now |
| Professions as "districits as one major city" | Four trades | The guild quarter: smiths, tanners and alchemists |
| "make better things to eventually sell to support the city" | Goods pile up | Any good can be sold at the port |
| "expanidng and repeat" | One bridge | Five districts of one growing city, then more coast |

## 4. The shape of the full game

**One city that keeps growing, on one map, with the same families throughout.** Raising a landmark takes goods, most of your major families and a town of a certain size, and opens the next district. Each district needs one clear thing from the city you already have.

| District | Landmark (already modelled) | New problem | Needs from the old city |
|---|---|---|---|
| Fishing village (always first) | Church | The basics, and the first four major families. **This is the demo** | Nothing |
| Cliff (you choose when) | Bell tower | Water has to go uphill | Water |
| Trade port (you choose when) | Customs house | Ships want your best goods | Goods |
| Guild quarter (you choose when) | Guildhall | Guilds that need each other but compete | Workers |
| Great city (always last) | Palazzo | Crowding and waste | A bit of everything |

**The ending:** the city turns out for the palazzo and the game plays its story back from the diary. Then it keeps growing on stretches of coast made by the game. A new city draws a different 12 families from about 20.

| | Toy today | Full game target |
|---|---|---|
| Play time | 6 to 10 minutes | About 10 hours to the fifth landmark, then on |
| Land | 1 small map | 1 large map in 5 districts, plus generated coast |
| Generations | None | About 4 |
| Major families | A name on each home | About 20 made by hand, 12 in a city, four of them in the village |
| Things you place | 8 | About 40 |
| Goods | 4 | 8 |
| Shops | 6, same effect | About 12, each different |
| Kinds of family ask | 0 | About 10, varied by family and place |
| People in a city | 230 was Marz's highest | 1,000 or more, mostly townsfolk, all on one map |

By play time the toy is under 2% of this, which fits "5% or less".

Also expected on Steam: saves, difficulty settings, a photo mode, achievements (most of these games have 20 to 100), several languages, music and sound.

**Won't do:** armies, a research tree, dozens of foods, multiplayer, voice acting. **Left out for now:** sea storms, the first thing to add if the game feels too safe.

## 5. Build order, with places to stop

_The [roadmap](roadmap.md) (draft) turns these steps into chunks with one playtest each._

| Step | What | Stop or change course if |
|---|---|---|
| 1 | **Prove the hook, in plain shapes.** The village, about an hour. **Tried once, 2026-12-30: the families felt the same, so it's being built again** as [version 2](next-build.md), with four major families and townsfolk | Marz can't say what each family is good for, or never means a no |
| 2 | **The look**, on the village only, with Guildie's models | Marz doesn't like how it looks, or can't tell the families apart in the streets |
| 3 | **The village finished**, with saves and sound. This is the demo | Strangers don't finish it or wishlist it |
| 4 | **One middle district** | Going back to rework the village feels like a chore |
| 5 | **The other two middle districts**, openable in any order | They feel the same as each other |
| 6 | **The great city and the ending, polish** | |
| 7 | **Generated coast**, last | The ending stands without it |

**If it has to shrink:** the village, one or two middle districts and the ending is closer to a $10 to $15 game. Decide after step 3, not before.

## 6. Biggest risks

1. **Size.** This is the most the studio has planned. Each district must reuse the same systems.
2. **Players don't care which family is which.** Step 1 tests it.
3. **A big, stable city gets boring**, and the early game happens only once. New districts are the answer; step 4 tests it.
4. **Any order for the middle districts** means each must work second, third or fourth. More to test and balance.
5. **Speed.** One map holds the whole city. The toy was only tested by machine with 130 people. The tech review must prove 1,000 before the engine is chosen.

## 7. How pre-production must use this

The standard run plans a first playable and never asks what the finished game needs. For this game:
- **Design** starts from sections 2 to 4: agree the full game first, then cut the first playable out of it.
- **Art** designs for five districts of one city and says what each needs beyond Guildie's kit.
- **Tech** is judged against the full game's numbers, not the toy's.
- **Wrap-up** checks the result against the pillars. Section 1's price is background, not a pass mark (Marz, 2026-12-29: "we can weigh the $20 request less").
