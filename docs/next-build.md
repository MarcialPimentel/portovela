# The next build: general population + major families

_Proposal, 2026-12-30. Marz's direction after the first playtest; the details are Claude's draft. Nothing here is decided until Marz says so, and until then the [GDD](GDD.md) stands._

Marz: "Maybe the concept of Major families and then there being others in the town that grow and behave like normal?" and "neighborhoods or houses that get bilt to support the population [...] kinda clashes with our thoughts with families unless we go a "general population + major families" route".

## In one line

You lay out a growing town for ordinary people, and a few major families, each with its own estate, pull it in different directions.

## How this fits the full game plan

The [full game plan](full-game-plan.md) stays the plan. Its build order starts with "prove the hook" in the village, and says to stop or change course if Marz can't name two families and something each did. The first playtest hit that, so **this is step 1 again**, not a new game. After it comes step 2, the look, as planned.

| The plan says | This build | Fits? |
|---|---|---|
| One growing city, five districts, five landmarks, then endless coast | The same | Yes |
| About 12 families in a city, from about 20 | The same 12, as the major families | Yes |
| 1,000 or more people on one map | Townsfolk make up the numbers. Twelve families alone could never be 1,000 people Marz would know | Yes, and it fills a gap |
| The village's arc: food, shelter, tools, improvements, expansion | "Improvements" was left out of the first playable. One simple worksite upgrade comes in now | Yes, but earlier: the [test bed plan](test-bed.md) had upgrades arriving with the second district |
| Eight goods, about 12 shops, storms left out | The same | Yes |
| "Every building belongs to a family" | Every neighbourhood belongs to one: blocks near a major family join its estate and wear its plate | **Loosened** |
| A family picks who, where and when for a shop; the player picks what | The player builds shops | **Changes the plan** |
| Homes pop up by themselves | The player places the block; people move in and improve it | **Changes the plan** |
| Landmarks need goods and most families (8 of 12) | They also need a town of a certain size | **Adds to the plan** |
| The village has six families | Four. The other two come with later districts | **Changes the plan** |

The last five rows change how the plan's pieces work. Its shape, size and order stay. If Marz agrees, the plan's sections 2, 3 and 4 are updated in this PR, so there is only ever one plan.

### Were Marz's concerns already covered later in the plan?

| Concern from the playtest | In the plan? | So this build |
|---|---|---|
| Not much progression or city builder substance | **Yes, later:** five districts, about 40 things to place | Brings a taste forward: town levels |
| Upgrades to production | **Yes, later:** with the second district | Brings one simple upgrade forward |
| What you're winning towards | **Yes:** five landmarks and an ending | Keeps it |
| What limits growth | **Partly, later:** water uphill, then crowding and waste | Food, water and distance do it from the start |
| The town should keep growing | **Partly:** it aims for 1,000 people, but never says how 12 families get there | Townsfolk |
| Families feel the same | **No:** the plan tests for it, with no fix if it fails | Four families, each good at something |
| No reason to say no | **No,** apart from guilds that compete, much later | Asks that cost somebody |
| Can't build what you want | **No:** families pick the shops | The player builds everything |
| Families upset over things you can't change | **No** | The fairness rule |

The top five were on their way. The bottom four would have followed the game into every district, so they're worth fixing in the village.

## Two kinds of people

| | Townsfolk (the general population) | Major families |
|---|---|---|
| How many | As many as the town can support | Four in the village, more with each new district, about 12 in the end |
| Where they live | In neighbourhoods you build | On a plot you choose, which grows into their estate |
| Homes | You place the block, they move in and improve it | Tent, house and garden, then an estate around it |
| What they need | Food, water, work close by | One big thing each, and you can always provide it |
| Do they ask? | Never. You see what's wrong by looking at their street | Yes, out in the streets, as now |
| What they give | Hands, and a bigger town | Something no other family can do |

You can still click any of the townsfolk to see a name, a home and a job. They have no crest of their own and no diary.

## What you do

1. **Build neighbourhoods.** Homes are in the build bar, beside Farm and Quarry. One click places a block: a few small homes round a shared garden, for some wood. Townsfolk move in while there's food and water, and improve their homes by themselves. Blocks side by side join into one neighbourhood, and the blocks near a major family join its estate: they wear its plate, and stop improving while it's against you. A block rather than single houses, so a town of 100 takes about five clicks, not twenty.
2. **Build any worksite or shop, anywhere, anytime.** No waiting for a family to ask.
3. **Give each major family its plot** when its boat lands. Where you put it matters, because they want different things and you can see what before you choose.
4. **Answer their asks,** where a yes now costs somebody something.

## The four families in the village

| Family | Leads | With you | Against you | Wants (you can always provide it) |
|---|---|---|---|---|
| Rosa | Farms | Farms by their estate grow more | Those farms slow down | Open fields kept beside their estate |
| Marino | Fishing | Food from the sea, needing no farmland, and more newcomers on each boat | Boats bring fewer people | A jetty, and the shore beside it kept clear |
| Ferro | Mine and smithy | Worksite upgrades cost fewer tools | Upgrades cost more, and tools wear out faster | A smithy next door and a paved way to the mine |
| Conti | Quarry | Tall houses, so a neighbourhood holds more people | Nobody builds higher | A quiet, paved street |

They clash by design. Ferro's smithy is noisy and Conti wants quiet. Rosa's fields and Marino's shore are ground your neighbourhoods could use. Bellini and Vitale arrive with later districts.

**The fairness rule:** a family can only be upset about something the player can fix by building, moving or answering. An heir may care more or less about something, but never wants a thing the player can't provide.

## A reason to say no

Every ask shows who gains and who pays, before you answer.

- **Ferro asks for a second smithy beside their estate.** Tools come faster, but the noise reaches Conti's street.
- **Rosa asks you to keep a field open.** Their farms grow more, but a full neighbourhood has nowhere to spread.
- **Marino asks for the whole beach.** More fish and more newcomers, but the shops there have to go.

You can't please all four all the time. Feuds stay, because siding in one was the only choice that upset anyone in the first playtest.

## What limits growth, and what growth gives

No fixed caps on people, children or stock, and nobody stops work because the town has "enough".

| What slows the town | What fixes it |
|---|---|
| Food: more people eat more | More farms, fishing, a bakery |
| Water: homes too far from a well stop improving | More wells |
| Distance: a long walk makes every load slower | Paving, a store, work built closer |

If food runs short, townsfolk stop arriving, then some leave. The town never collapses, and the cause shows on their street.

**Town levels.** Marz: "a lot of games will have a progression in the town, so like a new age or a new level of town based on a city hall, etc. not saying we need that but giving an example". The sizes below do that job, and the landmark is our city hall: finishing the church ends the village and opens the next district. So there's no separate city hall to upgrade.

| Town size (to tune) | Opens |
|---|---|
| 30 people | The first shops |
| 60 people | Worksite upgrades: one for each worksite, paid for with tools, for more places and bigger loads |
| 100 people | The church |

## Winning

As decided on 2026-12-29: five landmarks, an ending at the palazzo, then the city keeps growing. There's no game over.

**The church needs** a town of about 100, the materials, and three of the four major families with you. Three, not four, so you can afford to let one down.

## What gets built first

1. **This build:** neighbourhood blocks, townsfolk, building shops yourself, the four families with their plots and strengths, asks that cost somebody, one upgrade for each worksite, no fixed caps, and the church's new terms.
2. **Next, as the plan says:** the look, on the village only, with Guildie's models. Only once Marz finds this build fun.
3. **Not yet:** other districts, more families, selling.

**Risks:** a town of 100 or more has only been tried in the old toy, so speed gets checked early. And if townsfolk take all your attention, the families turn into background: the first question below tests that.

## It worked if

- Marz can say what each of the four families is good for, without looking.
- Marz said no at least twice and meant it.
- The town was still growing when Marz stopped, and they wanted it to.
- In simulated towns, always saying yes never keeps all four families, and the town doesn't shrink over two hours.

## What this replaces in the GDD

- **Pillar 4,** "the family picks who, where and when; you pick what". Proposed: "You build the town, they push back".
- Shops only come from a family's ask.
- Six families in the village, with four needed for the church.
- "About 12 big families, not hundreds of small ones" becomes 12 major families among ordinary townsfolk.
- People rest once the town has plenty. Marz's toy piled up 12,600 food that way, so the size steps, upgrades and landmarks have to be worth spending on.

## Marz decides

1. **What the church needs.** a) A big enough town and three of the four families (Claude's pick). b) A big enough town only.
2. **Homes.** a) Homes are a building option: you place a block, people move in and improve it (Claude's pick, after Marz: "i dont know if we want to mark out neighborshoods vs selecting it as a city building option"). b) You place every house one at a time. c) You drag to mark out an area and people build in it.
3. **Major families' plots.** a) You choose (Claude's pick). b) They choose, as now.
