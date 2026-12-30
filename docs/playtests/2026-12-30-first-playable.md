# Playtest: first playable, 2026-12-30

Player: Marz. Build 18 (`774b5c1`), live at https://portovela.marz.gg.

## Notes, in Marz's words

Sent after one full playthrough, with a screenshot of the ending screen ("The bell is ringing"): season 11, 33 people, 255 food, 115 wood, 95 stone, 26 metal, 21 tools, six families, five of them with the player (Rosa, Ferro, Marino, Conti, Bellini).

> just finished a playthrough, my thoughts:
>
> * almost no reason to say no to a family
> * the siding with a feud was the only time in really upset a family
> * it's not clear what adding a new worksite does as far as making more of a resource or not
> * the decision between what to build next is kinda interesting, but players should have control to build any of the things
> * Leaving the city buidling to the NPCs took away a lot of my control. "Goods" was also vague and confused me with the quarry resource.
> * I also finished this in 30 - 40~ minutes. Can we include a game log copy  of player events, we did sometihng similar for my game Eruption Day.
>
>
> Overall this felt like a intro to the concept of families to contend with, but lacks a lot of the substance of a city builder. Even the toy had improved roads, other buildings, upgrades to the resource production. For what we have now it doesnt seem like there's a lot of progression, and the family mechanic doesnt have enough reason to not want ot appease everybody.

## What the notes come to

| Marz's note | Kind | What was found | What happens |
|---|---|---|---|
| Almost no reason to say no | Balance, design | True. In three simulated towns, always saying yes reached the church in 30 to 34 minutes with nobody unhappy. Every ask costs a few goods and pleases a family; only a feud makes you choose between two | Marz's call |
| A feud was the only time a family got upset | Balance, design | True. Refusing all 15 to 19 asks in the same three towns never lost a family, though in two of them the church wasn't reached in 40 minutes | Marz's call, with the one above |
| Not clear what a new worksite adds | Confusing | True, and it often adds nothing. A worksite adds places to work, not people, and workers rest once the town has "enough" (about 135 wood or 105 stone). Nothing on screen says so. Marz's town ended near those limits | PR: worksites say what they add |
| What to build next is kinda interesting | Liked | | Kept |
| Players should be able to build any of the things | Design | Shops can only come from a family's ask; the game refuses to let the player place one | Marz's call: it changes pillar 4 |
| Leaving building to the NPCs took away control | Design | Same as above, plus homes, which go up by themselves | Marz's call, with the one above |
| "Goods" was vague, mixed up with the quarry | Confusing | "Not enough goods", "when the town has goods to spare" and "drop off goods" never say which | PR: the resource is named |
| Finished in 30 to 40 minutes | Balance | The GDD aims for about an hour. The simulated towns also take 30 to 34 minutes | Belongs with progression, below |
| Copy a game log of player events | New idea | Eruption Day has one | PR: Copy my game log |
| The toy had improved roads | Confusing | Paving is in this build, but only by dragging over a path a second time, so it's easy to miss | PR: a Pave button |
| The toy had other buildings, and upgrades to production | Design | Left out of the first playable on purpose; workplace upgrades are in the full game | Marz's call |
| Not much progression, little city builder substance | Design | Workers stop at "enough", and after the church nothing asks for more | Marz's call |
| An intro to the idea of families | Overall | | Kept as the measure for the next build |

## Marz's answers after the playtest

Asked which families they remember, whether they wanted to keep going after the church, and whether they ever got stuck:

> that's another thing, im not sure theres a real differnce in the families exept that they show up around the time i needed to progress in a resource.
>
> I did want to go after the church but just to see how big it would get. seems like we are capepd at around 30 or so people and theyh wont keep growing.
>
> Maybe the concept of Major families and then there being others in the town that grow and behave like normal? where the families tent and then house and garden eventuall become districts as the game progresses? and the rest of the bots are just mindellsly growing and needing resources, but not necssarily impacting the map.

## What the answers come to

- **The first pass mark wasn't met.** The GDD asks that the player can name two families and something each did, and says that if they can't, "the family idea changes before anything else is built". Marz didn't feel a real difference between the families.
- **Why they feel the same.** A family's trade adds one to each load its people carry from that kind of workplace, which nothing on screen says. Its want moves its mood by one step. When a head dies, the heir often wants something else. The order families arrive in is luck, so turning up when a resource was needed was chance.
- **The town stops growing, then shrinks.** Six families at most, three children at most for each couple, and nobody else ever arrives. Three simulated towns, played on past the church:

| Town | 40 min | 80 min | 120 min |
|---|---|---|---|
| 1 | 31 people | 28 | 18 |
| 2 | 37 people | 24 | 32 |
| 3 | 40 people | 27 | 16 |

## The idea on the table: major families and townsfolk (Marz's idea; the details are Claude's draft, not decided)

- **Major families** are few and clearly different. Each leads a trade and starts as one tent, then a house and garden, and its part of town grows into its own quarter. ("Quarter", because "district" already means the five big areas of the map.)
- **Townsfolk** are everyone else. They have no crest and never ask for anything. They arrive while there's food, water and room, fill the quarters, work, and use up resources. Growth is limited by how well the town runs, not by a fixed number.
- **What a family does has to be felt.** When it's with you its quarter does something no other can; when it's against you, that stops and townsfolk avoid its quarter.
- **Reasons to say no** come from quarters wanting things that clash, such as a smithy beside a family that wants quiet.
- **Control:** the player builds workplaces and shops, wherever they like. Families and townsfolk build their own homes.
- **What it changes in the GDD:** pillar 4 (the family picks where), "about 12 big families, not hundreds of small ones" (the 12 stay, with ordinary people around them), and the village's six families.
- **Still to settle in the design:** how many major families the village starts with, what each one's quarter does, and whether townsfolk choose their own quarter.

## More from Marz, on the idea above

> also the families being ujpset about something i can't change or control "wanting to be near the sea" for example seemed silly. Yea im not sur why we would put hard limits around numbers. for example part of the fun with the toy is that hte numbers would go uyp as population increased and more houses and things would be built. but i guess that begs the question: what should lmimit population/sprawl and or what do we gain from it. and ultimately what is the win condition, if any.

**Checked:** true about the sea. Families pick their own plot, the player can't move a home, and an heir can start wanting something the house was never built for. Nearly all the limits are fixed numbers: six families, three children a couple, and work stopping at 135 wood or 105 stone however big the town is.

**Claude's proposed answers (draft, not decided):**

- **Wants:** a family may only be upset about something the player can fix by building, moving or answering. "Near the sea" becomes something like a jetty the player can build. Other wants get the same test.
- **What limits growth:** no fixed caps. Food, water that reaches the homes, and the walk to work. Each one is fixed by building more, or better, so a limit is always the next thing to do.
- **What growth gives:** more hands, and sizes of town that open new buildings, upgrades and shops. Stock keeps piling up, so there must be bigger things to spend it on (in the toy Marz ended with 12,600 food and nothing to use it for).
- **Winning:** as already decided on 2026-12-29, five landmarks, an ending at the palazzo, then the city keeps growing, with no game over. New: a landmark would also need a town of a certain size.

## Marz on neighbourhoods

> also other games have the concept of neighborhoods or houses that get bilt to support the population, but that kinda clashes with our thoughts with families unless we go a "general population + major families" route

Written up for Marz to read as a proposal, `docs/next-build.md`, in its own PR.

## Marz on town levels

> yea a lot of games will have a progression in the town, so like a new age or a new level of town based on a city hall, etc. not saying we need that but giving an example

## Marz on how homes get built

> i dont know if we want to mark out neighborshoods vs selecting it as a city building option.

## Marz on the plan

> you proposed a lot of changes and made a PR24, but there was alrady a planned gameplan for the next steps of the game. I agree that changing direction to make sure this is fun before ocntinuing is necssary, but did you consider the plan first?

It hadn't been compared with the plan. `docs/next-build.md` now has that comparison, line by line.

> im not saying drfiting is bad i just want to make sure we arent straying super far away or that my concerns arent addressed in future plans

Checked each concern against the plan; the table is in `docs/next-build.md`.
