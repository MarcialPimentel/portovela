# City builder brainstorm

_Started 2026-12-28. **Status: idea chosen (2026-12-29).** A living city builder set in Guildie's Portovela, using Guildie's models. Three rounds of the Little Harbor toy were fun, and Marz wants to build on it through a pre-production run. Start at "Brief for pre-production" below._

Marz, 2026-12-28: "I wnat to start a brainstorming session for a city builder, opus 5.6"

## The five lines (the chosen idea)

1. I do: draw streets, place workplaces, bring water, and bridge to new land. Families build their own homes.
2. It pushes back: people get hungry, cold or lonely, and leave. Water only runs so far, and moods spread from home to home.
3. It ends when: the town has grown through food, shelter, tools, improvements and expansion. Then you can keep building.
4. It should feel like: a small harbour town coming alive because of how you shaped it.
5. We're testing: does the town surprise you, and can you tell why things happened? Marz: "all in all though very fun".

## Brief for pre-production

**Read [the full game plan](full-game-plan.md) first.** Marz: "the toy version should be thought of as a 5% or less version of what the final game wil be." Design the full game, then cut the first playable out of it.

**Pitch:** a city builder in Guildie's Portovela. You shape the streets, work and water; the families decide the rest.

**What Marz found fun:** homes popping up by themselves while they do "the higher level things"; carrying on past the win to 230 people "for fun".

**Proven in the toy:** drawing streets, homes that build themselves, people carrying goods, the five steps, moods with reasons, water by pump and tower, a town diary.

**Must be solved in the design session**
- **Control.** Marz: "i know i just said i liked emergent things but the lack of control of a bakery vs tavern vs whatever randomly popped up made me feel a little like i wasnt in control. not a bad thing just someting that i would like to see how it fits into the larger scheme of everything."
  Claude's proposal: the town asks, you answer. A family asks to open a shop on a corner, and you pick from two kinds that suit that spot, or say not now. The town decides who, where and when; you decide what.
- **Shops need a purpose.** In the toy every kind does the same thing. Each should help the town in its own way, so the choice matters.
- **Late game.** Food, wood and metal pile up into the thousands. Something has to be worth spending on.
- **Too much street.** Streets are free, so the middle of town can turn into one slab.
- **More land.** Marz filled the whole map.
- **Not a crafting game, not tile matching.** Marz turned both down.

**World and models (checked in Guildie's repo, 2026-12-29)**
- `guildie/client/src/world/models/town_kit.glb`: four houses, a guildhall, a customs house, a church, a bell tower and a palazzo, about 600 to 6,500 triangles each. Made by the repo's own Blender script, `guildie/tools/art/town_kit.py`.
- `blob_body.glb`: the blob townsfolk. Their hats and clothes are drawn in code.
- Not in the kit: farm, lumber camp, mine, smithy, market, pump, water tower, shops, tents, a bridge, or bigger versions of homes.
- Guildie uses Three.js 0.160 in the browser. Professions there: alchemists, smiths and tanners.
- Sharing Guildie's look is Marz's own choice, which is the stated reason studio standard 2 asks for.
- Copy the models into the new game. Don't change Guildie.

**The toy's code is thrown away.** Its numbers are in the block at the top of `_toys/little-harbor/index.html`.

## First pitches (Claude's, 2026-12-28)

Working names only.

1. **Timber!** (Claude's pick) The city is full, so the only way to grow is to knock something down. Choose a building and which way it falls. Whatever it hits comes down too, and you rebuild bigger on the cleared land. Pushes back: people and buildings you need are in the way, and taller buildings fall further.
2. **Rush Hour.** A city on a plate balanced on a point. People weigh something: homes fill at night, workplaces by day, so the city tips twice a day. Pushes back: the commute. Closest existing game: BalanCity (Steam 462680), which already does the balancing city. The daily commute would have to be the twist.
3. **Poach.** Two towns, one valley, a five-minute match. Residents walk to whichever town suits them better. Pushes back: a rival mayor. Closest found: Concrete Jungle (competitive city-planning cards).
4. **Footpaths.** You never draw a road. Place one building, people wear paths in the grass, and houses grow along the paths. Pushes back: people take the shortest way, not the way you want.
5. **City Hall.** Two to four friends run one city, each with one job (power, water, roads, fire), and can't do each other's. Pushes back: problems that need two jobs at once. Claude's worry: closest to SCRAM and Sunk Cost.

From the library: Architecture Effects (buildings that assemble and come apart) for Timber!; loops: management as the small loop, tycoon growth as the big one.

Checked: two quick web searches on 2026-12-28. No match turned up for the demolition idea, but that is not a proper check.

## Round 2: spin-offs from our own worlds (Claude's, 2026-12-28)

Asked for by Marz: "what about trying to take the game worlds that we currently have and seeing if we can spin something off from them?"

1. **Urban Renewal** (Kaiju Season + Timber!; Claude's pick) The city is full, and a monster walks through every day. You don't stop it. You lure it with hot dog stands so it flattens the blocks you want gone, then rebuild bigger. Pushes back: it eats what it likes on the way, and every building it eats makes it grow. Kaiju Season is only a written design (co-op defence); this flips it from keeping the monster out to using it.
2. **Pop-Up Town** (Papercut) Build a town inside a pop-up book, then shut the book. Anything that bumps into something on the facing page gets crushed. Pushes back: every page must hold more than the last. Worry: shares Papercut's look on purpose, which needs a stated reason under studio standard 2.
3. **Mousehole** (Skitter) A mouse town inside the walls of the house, built from things stolen at night: a teacup is a house, a matchbox is a bunk. Pushes back: bigger loot makes more noise, and the cat is asleep nearby. Worry: stealing may be more fun than building.
4. **Portovela** (Guildie) Stack a harbour town up a cliff; every new house can block another's sea view or path to the quay. Worry: prettiest, but the calmest and closest to existing cosy builders.

Left out: Hormigas (already a colony builder), Speedrail (a park builder is a crowded genre), Sunk Cost, SCRAM and Oh Ship (their fun is the panic, not the place), Last Hand (too grim).

## Marz's reactions

- To the first five pitches: no comment on any single one; asked for spin-offs from our own worlds instead (words above).
- On Kaiju Season, as an aside: "i never made or worked on kaiju season outside of unity spark, I will probably take it out and see if we want to contiue with it". So its future is open, and any work on it is in Unity Spark (the folder here holds only the prompt document). Urban Renewal must stand on its own and not depend on it. This is not a pick or a rejection of Urban Renewal.

- On the next step: "let's dive more into the gameplay loops (we have doucmentation) and exploring the common things players are fighting against in the city builder genre."

## Round 3: what players fight against, and loops (Claude's research, 2026-12-28)

Evidence is light: a few articles, interviews and forum threads, not a survey. Entries marked (K) are from Claude's general knowledge, not looked up.

| Players fight | Examples | Where it goes wrong |
|---|---|---|
| Running short (food, wood, warmth) | Banished (K), Frostpunk | Once supply is steady, the threat is gone |
| Running out of room | Islanders (K), Dorfromantik's limited tiles | Can feel like a puzzle, not a city |
| Their own growth (traffic, jams) | Cities: Skylines, Mini Motorways | Fixing the same jam over and over |
| Their own people (anger, hope, demands) | Frostpunk, Against the Storm's Queen | Two bars going up and down |
| Disasters and attackers | SimCity, Kaiju Wars | Random damage you can't avoid feels unfair |
| A solved city | Farthest Frontier, Cities: Skylines late game | Nothing left to do: the genre's big one |

- Against the Storm's designer: stability is the goal, and reaching it is what bores people. They keep disturbing it, and end the run while the player is still winning. https://www.gamedeveloper.com/road-to-igf-2023/how-against-the-storm-managed-to-mix-city-building-and-roguelite-play
- Buildings that barely affect each other make a game shallow; knock-on effects fix it. https://www.gamedeveloper.com/design/what-should-we-do-with-mediocre-gameplay-depth-in-management-games-
- Players once stable: https://forums.crateentertainment.com/t/end-game-and-expansion-ideas/121985
- Frostpunk's hope and discontent: https://www.pcgamer.com/frostpunk-developers-on-hope-misery-and-the-ultimately-terrifying-book-of-laws

**Three rules proposed from this (Claude's, not decided):** success feeds the thing you fight; nothing hits you that you couldn't see coming; stop while it's still exciting.

**Loops, using `_references/gameplay-loops.md`:**

| Idea | Small loop | What passes between them | Big loop | Fights against |
|---|---|---|---|---|
| Urban Renewal | Strategy (6): place bait, survive the walk, rebuild | Rubble, used to build | Tycoon (2): bigger city | Room, attacker, and own growth (bigger buildings feed a bigger monster) |
| Pop-Up Town | Skill challenge (8): build, shut, learn, retry | Pages that shut cleanly | Weak: just more pages | Room only |
| Mousehole | Extraction (7): sneak, grab, get home | Stolen objects | Tycoon (2): bigger mouse town | Attacker (the cat), greed |
| Portovela | Management (4), slow | Coins | Tycoon (2) | Room, people |

Similar games found for Urban Renewal: Kaiju Wars (turn-based; you distract a kaiju with sacrificial bases, but as defence) and Buildzilla (a small 2024 jam game where a giant lizard helps rebuild a city; its page doesn't explain the rules). No exact match in one search.

## Round 4: Guildie's world as a city builder (2026-12-28)

Marz: "I like the idea of using guildie, especially because i couldn't make it work as a social mmo-esque game. What if we ripped the systems in it (the different professions) and made the game about trying to expand and grow the different districits as one major city?"

Marz's idea: Guildie's professions become the districts of one city. The rest here is Claude's proposal.

- **Why it fits:** Guildie's three guilds already need each other (GDD 5.5). Smiths need flux from alchemists and leather from tanners; alchemists need brass from smiths; tanners need tanning solution from alchemists and brass from smiths. Guildie needed other players to fill those roles; here one player runs them all, so there is no empty server.
- **The warning from Guildie:** its 0.3.0 playtest found "a working machine with no tension", everything done in 20 minutes. That is the solved-city problem from round 3. Supply chains alone won't be enough, hence the takeover rule.
- **The tension:** guilds grow when bunched together, but need each other close by.
- **Loops:** small = Strategy (6), place and adapt before the next ship. Ducats pass between them. Big = Tycoon (2), new stretches of coast and new guilds (Guildie already planned a Glassblower).
- **Keep:** the guilds and who needs whom, Portovela, the look and possibly the models. **Leave behind:** waiting timers, skill 1-100, the auction house, minigames, accounts, other players.
- **Risks:** without the takeover rule it is close to Anno (production chains) and Islanders (placement); from general knowledge, not checked. Sharing Guildie's look needs a stated reason under studio standard 2.
- Guildie itself is live and untouched. What happens to it is a separate call for Marz.
- Next step proposed: a grey toy with `/toy`. Marz said on 12-28 (via Studio Head) that toys skip the first-build standards.

## Round 5: a city builder version of Stardew (2026-12-28)

Marz: "I tink i see it more like a city buidler version of stardew. the idea could be to make better things to  eventually sell to support the city and build it up more. but im not sure how deep and or wide we can make that fit in a city builder. Where is the tension and antagnoist"

Marz's idea: make better things, sell them, build up the city. The rest is Claude's proposal.

- **Tension:** every good has one fate. Sell it for ducats (money now) or use it in the city (growth later): lanterns light a street, a forge gets better tools. A few goods a day, never enough for both.
- **Antagonist:** a rival port across the water that copies your best seller. Success feeds it, you see it coming (its ship loads your goods), and it answers the solved-city problem because one formula stops paying. A rival, not a villain: Stardew's creator regrets making Joja versus the community center so black and white. https://www.gamesradar.com/games/simulation/if-i-made-stardew-valley-again-i-would-try-to-be-a-little-more-nuanced-eric-barone-says-the-community-center-versus-jojamart-battle-was-too-black-and-white
- **Deep, not wide:** three guilds, about four goods each (12), the better ones needing parts from the other guilds. Guildie already has 60 items and 60 recipes to choose from. Width comes later, one new guild per new district.
- **Don't take from Stardew:** a big cast of villagers with stories, farming, years of content. That is what makes it huge.
- **Loops:** small = Management (4), make and send out the day's goods. Ducats and used goods pass between. Big = Tycoon (2), the city.
- **Overlaps:** "one fate per good" is close to Packet Patch (sell, save or press each plant). Nearby games from one search: Littlewood, My Time at Sandrock, Luma Island, Cozy Caravan. In those you are a character walking around; none was checked in depth.
- **Open:** looking down on the city, or walking around in it? Claude recommends looking down.

## Round 6: putting the city back in (2026-12-28)

Marz: "but where are the city buidling aspects? so far we've decsribed more of a craftin ggame than acity builder"

Fair. Claude's answer: **the city is the recipe.** The player never crafts or opens a recipe list, only builds.

- **Neighbours decide the goods.** A forge alone makes nails; beside a tannery, swords; beside a glassblower, lanterns. (Examples, not a list.)
- **City parts, each with a job:** homes give workers; streets carry goods to the docks, and long trips mean fewer goods; a cluster of one guild becomes a named district with a bonus; landmarks are built from your best goods.
- **Pushback from the city itself:** the cliff has little room, and tanneries smell and forges are loud, so nobody wants to live beside them, but workers need homes close by.
- **The rival's job:** copying the best seller forces the player to rebuild part of the city, so the layout is never finished.
- **"Sell it or use it"** shrinks to one use: finished goods are what upgrades and landmarks are built from.
- **Risk:** knocking down a city you love could feel bad. Moving a building should be cheap. Also nearest to Anno (chains) and Islanders (neighbours), from general knowledge.

## Round 7: areas that feed the city (2026-12-28)

Marz: "maybe we think of areas that feed into the materials that the production will need so it's a matter of how the player wants to prgoress? and or what thye need to gather and get and create to progress?"

Marz's idea: areas supply materials, and which ones you go for is how you progress. The rest is Claude's proposal.

- **Areas round the city.** Three exist in Guildie: the Mine (metal), the Herb Garden (herbs), the Trapper's Lodge (hides). New: a forest (wood) and a sand cove (glass).
- **Each area is a material, a guild and a district.** Its road enters the city on its own side, so the order you open them shapes the city.
- **Opening the next one costs goods, not only money.** Examples: the deep mine needs lanterns; the sand cove needs a boat, from wood and metal fittings.
- **Loop:** gather, make, open, new material, better goods. Goods are what passes between the small loop (laying out the city) and the big one (opening areas).
- **Depth and width** (Marz asked in round 5): width = areas, depth = combining their materials. Four areas, one good each plus one per pair, is 10 goods.
- **Rival, changed:** it races for the same areas, and you see its road being built. If it gets there first you must buy that material from it. Clearer than copying your best seller, and close to expanding in an RTS (StarCraft is Marz's favourite). Copying can come back later if cities get solved.
- **Open:** one city opens every area, or only some? Claude recommends only some, so runs differ.

## Round 8: scorecard against popular city builders (2026-12-28)

Marz: "think of the top 10 - 20 city builder on steam and broadly generalize their gamep[lay mechanics, and score this current idea 1 to 5 based on how poorly 1 or great 5 the idea hits these areas"

**The list is not a measured ranking.** Steam refused the review-count lookup (27 games, all failed). The 18 below come from "best of" lists (PCGamesN, search summaries of GameGeeker and GamesRadar) plus Claude's general knowledge. The mechanics are from general knowledge too. Scores are Claude's judgement of an idea nobody has played.

Games: Cities: Skylines, Cities: Skylines II, Frostpunk, Frostpunk 2, Anno 1800, Manor Lords, Timberborn, Against the Storm, Banished, Farthest Frontier, Tropico 6, Workers & Resources, Foundation, Kingdoms and Castles, The Wandering Village, Town to City, Islanders, Mini Motorways.

| Mechanic | Strong examples | Score | Why |
|---|---|---|---|
| Growing outward and unlocking | Anno 1800, Manor Lords | 5 | Areas are the heart of it |
| Where you put things matters | Islanders, Cities: Skylines | 4 | Neighbours decide goods; unproven |
| Turning materials into goods | Anno 1800, Timberborn | 4 | Combining areas; must stay readable |
| Every run is different | Against the Storm, Islanders | 4 | Only if one city can't open every area |
| Money and trade | Anno 1800, Tropico 6 | 3 | Ships buy; few choices about it yet |
| A threat or rival | Kingdoms and Castles, Manor Lords | 3 | The race is clear, but only about areas |
| Making it beautiful and yours | Town to City, Foundation | 3 | Lovely setting; no decorating freedom yet |
| Easy to pick up | Islanders, Mini Motorways | 3 | The idea has gained a lot of parts |
| People with needs | Banished, Frostpunk, Tropico 6 | 2 | Homes only supply workers; nobody wants anything |
| Fear of running short | Frostpunk, Banished | 2 | Nothing goes wrong if you're slow |
| Moving things around | Cities: Skylines, Workers & Resources | 2 | Distance to the docks only |

Total 35 of 55.

**Proposed fix:** one rule lifts the two weakest that matter. Each district wants something another district makes (smiths want boots, tanners want medicine). Go without too long and shutters close and workers leave. That uses the guilds' need for each other from Guildie. Leave "moving things around" low on purpose.

## Round 9: people are the main pressure (2026-12-28)

Asked "Should keeping each district's people happy be the main pressure?", Marz: "Yes, add that"

- **The rule:** each district wants one thing another district makes. Smiths want boots, tanners want medicine, alchemists want tools. (Examples to test.)
- **It grows with you:** a bigger district wants more, and later wants better goods. That is what stops the city being solved.
- **You can see it:** lit windows, then dim, then closed shutters. No happiness number.
- **It can be undone:** bring the goods and the shutters open again.
- **The rival port is parked** (Claude's proposal, Marz can veto): two pressures at once hurts "easy to pick up". Bring it back if people alone aren't enough.
- **Assumed until Marz says otherwise:** one city opens only some areas; the player looks down on the city.
- **Scores, Claude's guess:** people 2 to 4, running short 2 to 3, threat or rival 3 to 2 while parked. Total 35 to 37 of 55.
- **Suggested toy:** three districts, their three materials, one choice between two new areas, about ten days. No rival, money, art or Regatta.

## Round 10: the toy (2026-12-28)

Marz: "before we get further let's run the toy skill and see if we have someting here"

Built: `_toys/cliff-city/index.html`. One building a day for 20 days. Smiths want boots, tanners want medicine, alchemists want tools. Fed buildings beside their own guild grow, make more and want more. One of two areas can be opened (forest or sand cove), never both. Score is goods shipped.

- Left out: homes (families live above the workshops), the rival, money, Regatta, season's look, "neighbours decide what gets made".
- Pretend players: building one guild only always loses by about day 8; random play loses most seasons; planning five days ahead ships about 350 to 500 and sometimes still loses; doing nothing is safe but ships only 60.
- **Marz's verdict:** "not sure how i feel about it, just feels like a tile and mathcing game"

**What went wrong (Claude's reading):** second time the city went missing (round 6 was the first). The toy tested the supply puzzle, not a city. Shapes on a grid, one tile per turn, a forecast to optimise; no streets, no people, nothing moving or growing unless you click.

**Second try, proposed:** time runs by itself. The player draws streets and marks out districts; families move in and build on their own; people walk the streets carrying goods, so a short supply shows as empty hands and dark windows. The need between districts stays, but is watched, not matched. Different action from the first toy, so it tests a different thing.

## Round 11: second toy, a simple living town (2026-12-28)

Marz: "Let's make a toy version of a simplem city builder with simple resources and a small slant for what we're trying to do"

Built: `_toys/little-harbor/index.html`. Runs in real time. Three resources (food, wood, metal) from three areas (fields, forest, hills).

- **The slant:** people live near their work, so three districts form by themselves. Everyone eats; farmers and carpenters also want metal, smiths want wood. With it, homes grow taller and hold more people.
- Every trip is a person walking the streets with a box, so long streets mean a slower town.
- Left out: goods made from combined materials, opening areas, the rival, money, the Regatta, any way to lose for good.
- Three soft colours, one per resource, instead of the usual single accent.
- One pretend player, building evenly with ready-made streets, reached 60 people in about 3:40. With no farms, everyone leaves. A town that empties can recover.
- **Marz's verdict:** "See tihs was a lot closer and more city builkder to me"

**What that tells us (Claude's reading):** streets, people walking and homes that build themselves are the base to keep. Turn-by-turn tiles are out.

**Next change, proposed:** one workshop that turns wood and metal into tools, and tools open a new area across the water. That brings back two of Marz's own ideas, making better things (round 5) and choosing which area to open (round 7), without adding the rival or money.

## Round 12: which systems, and upgrade tiers (2026-12-28)

Marz, on https://settlementsurvival.fandom.com/wiki/ : "One thing that i like is the idea of build 1 getting tiers of upgrades to make things that other builds or systems will need. Now this game does that waaaaay too much in my opinion, but i havent really played other city builders. I tink the main things to tihnk about are what systems do we want in the city builder that the players ave to influence or wor around. Common ones are like population and fereding the population, thne feeding them more and better then protecting them then goriwng it and expanidng and repeat."

**From the wiki** (front page, building lists, Food, Kiln Factory; it is out of date in places):
- 53 production buildings are listed, 14 of them for food. The wiki has 618 pages. Over 30 raw foods, most with nearly the same numbers.
- Upgrades are paid for in other industries' goods. Mine: timber, stone, iron ore. Senior Mine: planks, steel, lamp oil. Deep Mine: building kits, steel, lanterns.
- Homes too. House: timber, stone, iron ore. Luxury House: building kits, bricks, glass. Garden Villa: building kits, luxury furniture, silver cutlery, luxury bedding.
- **Claude's reading:** the good part is that one building's upgrade needs another building's work. The "too much" is that nearly every step adds a new item and a new workshop to make it.

**Rules proposed (Claude's, not decided):** three tiers at most; a tier upgrades the building you have, never adds a new kind; each tier asks for at most two goods; every good has at least two uses; nine goods in the whole game.

| Building | Tier 1 | Tier 2 | Tier 3 |
|---|---|---|---|
| Mine | Metal | costs wood, makes tools | costs planks and bread, makes lanterns |
| Lumber camp | Wood | costs tools, makes planks | costs lanterns, makes furniture |
| Farm | Food | costs tools, makes bread (feeds more) | costs lanterns, makes feasts |
| Home | eats food | costs planks, holds more | costs furniture, wants bread |

The order never locks up: wood, tools, planks and bread, lanterns, then the rest. The two-uses rule still needs checking for furniture and feasts.

**Marz's loop as systems:** people, food, better food and goods, protection, expansion.
- **You influence:** streets, what you build, what you upgrade, where you expand.
- **You work around:** where the forest, hills and fields are; how far people walk; what is coming to hit the town.
- **Left out on purpose:** research trees, sickness, crime, schooling, trade prices, dozens of foods.

**Protection:** Claude recommends sea storms (Guildie already has one, the Libeccio): you see it coming, you build a sea wall with the same tiers, and each storm is bigger. Attackers would need combat.

**Changes the last proposal:** tools come from upgrading the mine, not from a separate toolmaker. New areas come after tiers and storms.

## Round 13: progression follows the town's needs (2026-12-29)

Marz: "im just not conviced the buildings we've laid out are the standard progresison for a city buidler. i guess we're making our own but still. I kinda see it as "food -> shelter -> tools -> improvements -> expansion" or similar"

**This replaces round 12's building table and its nine goods.** That table was a crafting chain, the same drift Marz flagged earlier.

Wiki support: houses, gatherers, hunters, fields, a wood chopper and a smithy are all listed with no research needed, so food, shelter and tools are that game's opening too.

Proposed detail (Claude's, not decided):

| Step | The town's problem | You add | What changes |
|---|---|---|---|
| 1. Food | People are hungry | Farms | Families come, and sleep in tents |
| 2. Shelter | Tents hold few people | Lumber camp | Families turn tents into houses using wood |
| 3. Tools | Too much work, too few hands | Mine and smithy | Workers with tools make more |
| 4. Improvements | The town is crowded and slow | Upgrades to what is already there | Bigger homes, better farms, paved streets |
| 5. Expansion | Out of room | A bridge to new land | A new district starts again at food, helped by the old town |

- Four goods: food, wood, metal, tools. One upgrade level per building to start.
- Steps open when the town reaches the need, not through a research tree. Earlier needs never go away.
- The slant stays: farms, camps and mines form districts, and tools tie them together.
- Protection is parked. If it returns, it fits under improvements (a sea wall).

**Built 2026-12-29** (Marz: "Yes, rebuild it"). Same file, `_toys/little-harbor/index.html`; the version Marz liked is kept as `first-version.html`.

- Steps open at: 6 people, 4 houses, 10 workers with tools, 3 upgraded workplaces, then 12 people on the new land.
- Four pretend players finished in about 4 to 6 minutes. One with no lumber camp and one with no tools got stuck, as intended.
- Homes no longer want metal or wood by district. Tools tie the districts together instead.
- Left out: protection, goods beyond the four, a second upgrade level, losing for good.

## Round 14: a town that lives by itself (2026-12-29)

Marz: "you know, one game concept that i always loved was conways game of life, another thing i was learning about was how simcity 2000 has emergent gameplay/narrative from the simulated people just doing things and or stuff happening becasue of how things were built. That's ismilar to this toy where the houses they make are popping up by themselves and im just doing the higher level things."

**Claude's reading:** this could be the slant. You shape the town and the town answers. The five steps stay as the frame.

**Proposed, not decided:** three neighbour rules, in the spirit of Life.
1. Company: homes with a few lively neighbours grow; lonely ones empty; packed ones get restless.
2. Mixing: where different districts meet, a family opens something by itself (farmers beside smiths, a tavern).
3. Spreading: a lively street spreads, and so does a run-down one.

Every surprise needs a reason you can see: click a home and it says why. A short town diary tells the story ("The Rosa family opened a tavern where the farms meet the smithy").

**Guard against:** the tile-matching feel Marz disliked in Cliff City. The player never places homes or shops and sees no neighbour scores.

**Marz on the five-step toy (2026-12-29):** "that was pretty darn fun". Finished in 7:02 with 107 people.

What the finished town shows (Claude's reading of the screenshot):
- Clear districts formed by themselves: farmers west and south-east, smiths in a row, miners by the hills.
- The middle of the town is one big slab of street. Streets are free, so nothing discourages it. Neighbour rules or a street cost could.
- 788 spare food at the end, so food stops being a worry late on.
- The new land was all tents at the finish, so the game ends just as the new district starts.

## Round 15: neighbour rules and water (2026-12-29)

Marz: "let's start the neighbor ruels and let's add anothe elemtn of a city builder, something like sewage or waste or something. or maybe having to get water to far away places?"

**Testing:** does the town surprise you, and can you tell why things happened?

Built in `_toys/little-harbor/index.html`; the previous version is kept as `five-steps.html`.
- **Neighbours:** each home has a mood from company, a mix of districts, shops nearby, too much street, and the mood next door. Lively homes glow, gloomy ones board up and empty.
- **Shops:** where contented homes from two districts meet, a family opens something. The kind depends on the pair (farmers and smiths open a tavern).
- **Water, picked over waste:** getting it to far places is a layout problem, not one more item to make. A pump by the sea sends water 10 street tiles, and each tower sends it 10 more. Homes need water and a good mood to grow big.
- **Town diary** and a note on every home saying why it feels that way.
- Step 4 now asks for 5 big homes, and step 5 for 3 houses on the new land.
- Pretend players finished in about 6 to 7.5 minutes. One with no pump got stuck at step 4, as intended.
- Left out: sewage, waste, spare food piling up late on.

**Marz kept playing the five-step version (2026-12-29):** "for fun i kept building also i didnt rezlie i could pave over farms and that was how i couldve gotten more into the farms."

- Kept building after winning, to 230 people, with no goal left. The strongest sign yet that shaping the town is fun by itself. The real game needs open-ended play and more land.
- Streets through fields was never taught. The living-town version now says so when you pick Farm and run out of room.
- Marz: "i also odnt understand how their homes were being built? just by being near a job?" The rule was never shown. Pointing at a home now says which job brought the family and how its house is coming along.
- Stock at the end: 12,600 food, 4,536 wood, 5,991 metal, but 13 tools. Everything except tools stopped mattering, so a bigger town needs something worth spending on.

## Runners-up and why they lost

**Crafting-led version** (Claude's second draft, round 5). Lost because Marz saw it was a crafting game, not a city builder. It was:

1. I do: each day, choose where my few finished goods go: sell them on the ship, or use them to build up my own city.
2. It pushes back: a rival port copies whatever I sell most, so its price drops and I have to make something better.
3. It ends when: the season ends with the Regatta, where my best work goes up against the rival's.
4. It should feel like: Stardew's "just one more day", for a whole city.
5. We're testing: is "sell it or use it" a hard, fun choice when a rival is catching up?

**Merging and takeover on a small cliff** (Claude's first Portovela draft, round 4). Set aside when Marz described it as closer to Stardew. Could return as how districts spread. It was:

1. I do: place one workshop at a time on a small cliff: smith, alchemist or tanner.
2. It pushes back: three of the same guild side by side merge into a bigger workshop. Bigger ones need goods from both other guilds next door, and they take over small neighbours of another guild.
3. It ends when: a trade ship leaves without the goods it came for from all three guilds. Ships ask for more each time.
4. It should feel like: keeping three proud, greedy families happy on one small cliff.
5. We're testing: is it fun when growing one district puts the other two at risk?

**Cliff City** (the first toy, round 10). One building a day on a grid for 20 days. Lost because, in Marz's words, it "just feels like a tile and mathcing game".

**The first five pitches and the other world spin-offs** (Timber!, Rush Hour, Poach, Footpaths, City Hall, Urban Renewal, Pop-Up Town, Mousehole). Marz picked Guildie's world instead. The others weren't tried or turned down one by one, so they're free to use later.
