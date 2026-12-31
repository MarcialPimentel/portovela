# Portovela — Game Design Document

_Status: Pre-production. Design agreed by Marz 2026-12-29. Started 2026-12-29. Working name. Source of truth for what the game is. The size of the finished game is in [full-game-plan.md](full-game-plan.md); how we got here is in [brainstorm.md](brainstorm.md)._

> **Design the full game first, then cut the first playable out of it.** Marz: "the toy version should be thought of as a 5% or less version of what the final game wil be. the idea should be "what would we need to do to be a $x amount game on steam in this genre"".

## Pitch

- **One sentence:** You are the mayor of a small harbour town, who shapes its streets, work and water, in a world where a few major families push back: they ask, you answer, and the town remembers.
- **Feels like:** SimCity 2000 (stories that come out of how you built), Banished (keeping people fed and warm), Stardew Valley (knowing everyone by name). Reference points only.
- **The twist that makes it ours:** a few major families you can follow from a tent to a palazzo, each with its own part of town, pulling a growing city in different directions.

## Player fantasy

You set a town up well, step back, and it comes alive in ways you didn't plan but can explain. Marz: "the houses they make are popping up by themselves and im just doing the higher level things."

## Design pillars

Every feature serves at least one. When two clash, the lower number wins.

1. **You know these people.** About 12 major families with names, histories and memories, among ordinary townsfolk. _Test: can the player name a family after an hour, and say something about them?_
2. **The town is alive.** Families act for their own reasons. _Test: did something happen that the player didn't order?_
3. **You can always see why.** Every surprise has a reason you can find on screen. _Test: can a player explain it after one look?_
4. **You build the town, they push back.** You place the homes, shops and worksites; the major families ask, and a yes to one costs another. _Test: did the player say no and mean it?_
5. **A town, not a spreadsheet.** Eight goods, no recipe hunting, no crafting game. _Test: is the player looking at the streets, not the numbers?_

## Platform and session

- **Platform and tech:** desktop, sold on Steam at a target of $20. Web tech like Guildie's: TypeScript, Vite and Three.js. The tech review must prove 1,000 or more moving people and settle how it's packaged for Steam.
- **Session length:** about 30 to 60 minutes; about 10 hours to the fifth landmark, then the city keeps growing.
- **Players:** solo, offline. No accounts or server.

**Studio rules this bends, agreed by Marz:** short sessions (7): a city takes hours, so asks come every two or three minutes, you can save and leave at any moment, and the diary reminds you where you were. Players needing each other (10): it's solo, so the families need each other instead.

## Loops

| Loop | Type | What the player does |
|---|---|---|
| **Micro** (about 15 seconds) | Management / Logistics | Notice what a family or street needs → answer an ask, draw a street or build a workplace → see the town react |
| **Macro** (across sessions) | Tycoon | Win over enough families and stock enough goods → raise the landmark together → open the next district |
| **Endgame** | Tycoon | After the palazzo, new stretches of coast made by the game |

- **Hand-off:** families on your side, plus goods. Answering asks and running the town earns both; a landmark needs both, and a town of a certain size (start at 8 of 12 families, and three of four in the village).
- **Sinks:** feeding landmark builders, stone for landmarks, paving, workplace upgrades, and what each new district takes from the old city. The port buys any spare good. The toy had no sinks late on: Marz ended with 12,600 food.
- **The bottleneck (draft):** land and working hands. Streets, gardens and workplaces compete for the same ground, and a new district pulls workers out of the old one.
- **Known traps:** Management: too much to look after. One family waiting at a time, never more than three, and families run their own homes and shops. Tycoon: dead time waiting for stock. Time can be sped up (draft), and asks keep coming while stock builds.

## Core mechanics

Only what the first playable needs. Details marked (draft) are Claude's and can change.

1. **Shape the town.** Drag to draw a dirt path, drag over it again (or use Pave) to pave it, click to place a workplace or water, and pull anything up for free. Paths cost a little wood, paving costs stone, and gardens you are about to pave light up. Feel (draft): the path follows the cursor with a soft patter, a placed building lands with a thump and a puff of dust, and people start walking to it at once.
2. **Answer an ask.** Someone waves at a real spot. Click them, see why they ask, who gains and who pays, and pick: yes, not yet, or no. Feel (draft): they react straight away, walking off to start work or trudging home. "Not yet" leaves a marker at the spot until you keep the promise.
3. **Look closer.** Click any person or building for its family, its mood with the reasons, and its history in the diary.
4. **Grow the town.** Homes are in the build bar: place a block and townsfolk move in and improve it. Build any worksite or shop, anywhere, anytime. Choose the plot for each major family when its boat lands. Rules, families and numbers: [next-build.md](next-build.md).

**What people do by themselves:** townsfolk arrive while there's food and water, and improve the homes you placed. Major families grow from a tent on the plot you chose. Everyone walks to work, carries what they make, marries, has children, grows old and dies. Major families act on your answers.

**Six everyday kinds of ask, and four favours (below). Each shows who gains and who pays before you answer:** a shop near us; more room to grow; water for our street; change this path (too noisy, too far, through our garden); bless a marriage or settle a feud; work for a grown child.

**Four shops, each helping only the streets around it:** bakery (homes eat less), tavern (feuds heal, families meet and marry), carpenter (homes grow faster), store (people fetch goods from nearer by).

**The six families (draft; names, trades and wants are Claude's).** Rosa, Marino, Ferro and Conti are the village's four, with the strengths and wants in [next-build.md](next-build.md), which wins where this table differs. Bellini and Vitale arrive with later districts. A family can only be upset about something the player can fix.

| Family | Trade | Wants |
|---|---|---|
| Rosa | Farms, then bakeries | A farm close by, and open ground round their plot |
| Marino | Jetties | A jetty near their plot, with the shore beside it clear |
| Ferro | Mine and smithy | A smithy next door, and a paved way to a mine |
| Conti | Quarry | A paved street with no noisy work nearby |
| Bellini, Vitale (older towns only, for now) | Lumber; shops | A busy street with plenty of neighbours |

**Four favours (draft).** Each of the four asks for one lasting thing, and its rival pays for it for as long as it lasts. While you grant a family its favour, its rival can't be with you. You can take a favour back at any time.

| Favour | What the town gets | Who pays |
|---|---|---|
| Rosa: keep a field open | Every farm in town brings in 1 more in every load | Marino, and 36 tiles nobody can build on |
| Marino: the whole beach | About 60% more people on every boat, and jetties bring in 1 more in every load | Rosa, and any shop or workplace on the sand |
| Ferro: a second smithy | More tools | Conti |
| Conti: quiet hours for the smithies | Making blocks of homes better costs half as much | Ferro, and smithies take 40% longer |

**How a family feels about you (draft):** with you, undecided, or against you, shown by its crest and its shutters, never as a number. Click the crest for the reasons. Kept promises, good answers and a met want move it up; refusals, broken promises and unmet needs move it down. "With you" is what the church counts. A family that stays against you for several seasons warns you, then leaves.

**No dead ends (draft).** With no game over, the player must always have a way forward:

- **Wood:** anyone without work they can reach (a job with no path to it doesn't count) gathers a little driftwood and food by hand, slowly and without needing a path. The food is enough for them to live on (draft). Spending every last plank on paths costs time, never the town.
- **Families:** a new family arrives about two seasons after one leaves, undecided about you. A family only leaves when another is waiting to take its place; otherwise it stays, shutters closed, and can still be won back. So there are always enough families to reach three of four for the church, or eight of 12 in the full game. The village keeps two spare families beyond its four.

**Starting numbers (draft, all to tune):** a season is about 2.5 minutes; a life is about 45 minutes in the first playable and two to three hours in the full game; show stages of life (child, young, grown, elder), never years. Food, wood, metal, tools and walking speeds start from the toy's numbers block.

**Controls (draft):** left click to select or place, left drag to draw, right click or Escape to cancel, right drag to turn the camera, wheel to zoom, WASD or screen edge to move, Space to pause, 1 to 3 for speed.

**What the game keeps track of, and saves:** the date and speed; land, paths and paving; every building with its owner, level and history; goods in stock; every person with age, family, job, home and mood reasons; each family's trade, lasting want, ties and feuds with other families, and how it feels about you with reasons; waiting asks and open promises; the diary; and landmark progress. It saves by itself each season and on leaving, and you can save by hand (draft).

**Failure and reset:** there is no game over. Hungry or unhappy people leave, and a family you fail badly enough sails away for good. You lose their hands on the next landmark; you keep the city and their shuttered houses, and a new family moves in later. Play never stops.

**A family never dies out from old age or death.** When its last grown-up dies with no child to follow, a relative arrives by boat and takes over the house, so the name lives on. It doesn't use up a spare family. (draft) The same happens if the last ones leave one by one from hunger; only a family you fail badly enough sails away for good.

## The player's path

- **First 60 seconds (draft):** a small boat lands on an empty bay and one family puts up a tent. One of them waves. Click: they're hungry, and want a farm. Place it, draw a path to it, and they walk there and come back with food. The diary writes its first line, with their name in it.
- **Minutes 10 to 60 (draft):** more families arrive one at a time, up to four, and wait in their boat for a plot. Houses need wood, then tools need a mine and smithy. The first shop ask comes, then the first promise, the first feud or wedding, and a child taking over from a parent. The hour ends with three families raising the church.
- **Why come back:** tomorrow, because a promise is open and the church is half built. Next week, for a new district you choose. After the end, for a different mix of families.
- **What keeps it fresh:** about 20 families made by hand, about 10 kinds of ask, about 12 shops and five districts. Variety comes from mixing them, not from writing more.

Marz's order for a town: "food -> shelter -> tools -> improvements -> expansion".

## Playing alone

It's a solo, offline game.

## Look

3D, **painted majolica**: the city as a scene painted on an Italian plate, with white walls, a cobalt sea, orange roofs and thin blue ink lines. Every family has its own painted plate, which shows who they are and whether they are with you. Direction, mock-up and list of pieces: [pipeline/03-art.md](pipeline/03-art.md). Menu colours and fonts: [art/theme.css](art/theme.css).

It is set in Guildie's Portovela and built on its models, by Marz's choice: "this hsould be in the guildie universe and use their models". That is the stated reason for sharing a look (studio standard 2).

## Sound

Clay, wood and a lute: things you touch sound like glazed clay, shutters and earth; a recorder calls when a family wants you, a lute gives your answer, and the bell is the town's voice. Nothing is told by sound alone. No music in the first playable. Sound list, licences and music plan: [pipeline/04-audio.md](pipeline/04-audio.md). Listen: [audio/listen.html](audio/listen.html).

## Scope for version 2 of the village

The village again, changed after Marz's first playtest: [next-build.md](next-build.md) has what's in, what waits and how we'll know it worked. The first playable below was the starting point.

## Scope for a first playable

About an hour, in plain shapes: the village, from the first tent to the church.

- **In:** six families, four of them needed for the church; lives fast enough to see at least one child take over; dirt paths and paving; farm, lumber camp, quarry, mine and smithy; water; five goods (food, wood, stone, metal, tools); six kinds of ask; four shops; families acting on a refusal; the diary; reasons for every mood; pause, speed-up and saving.
- **Out, for now:** the other four districts, guilds, ships and selling, workplace upgrades, generated coasts, difficulty settings, storms, real art, music.
- **It worked if,** after playing and without looking, the player (1) can name two families and something each did, (2) stopped to think about at least one "no", and (3) wanted to keep going after the church. If the first one fails, the family idea changes before anything else is built.

## Risks and how we'll test them

- **Production type:** systems.
- **Top design risk:** players don't care which family is which, or asks feel like pop-ups to click away. Test: the first playable.
- **Second design risk:** a big city gets boring once it runs well. Test: the second district, before the other three are built.
- **Top technical risk:** 1,000 or more people walking around one growing city in web tech. Test: a crowd test, run alongside the first playable.

## Open questions

| Question | Who answers it | Needed by |
|---|---|---|
| Do players care which family is which? The first playable's answer was no (2026-12-30) | Marz, playing version 2 | Before the look or a second district |
| Can web tech run 1,000 or more people on one growing map, and how is it packaged for Steam? | Tech review, then the crowd test | Before building past the village |
| Everything marked (draft) in this file | Marz, by playing it | First playable |
| Final name, price and release date | Marz | Steam page |

## Greenlight check

Gone through with Marz on 2026-12-29. Marz: "let's go." This is a yes to the design, not to production.

- [x] The micro and macro loops are different, and a named hand-off connects them (or the exception is in the Decision Log).
- [x] Every mechanic in the first playable serves a pillar.
- [x] The first playable is small enough to test the top design risk first.
- [x] There's a clear reason to play again.
- If multiplayer, one player alone has something worth doing: doesn't apply, it's solo.
- [x] An agent could start building without guessing: the main game state, what gets saved, and the controls are written down.
- [x] The full game is written down.
- Worth $20 beside the games in the full game plan: background, not a pass mark (Marz, 2026-12-29).

## Decision Log

| Date | Decision | Who | Why |
|---|---|---|---|
| 2026-12-30 | Three favours help the whole town: an open field adds 1 to every farm's load, the whole beach puts about 60% more people on each boat, and quiet hours halve the price of better blocks. The second smithy is unchanged. The ask says the gain and what you lose with the rival, in numbers | Claude's draft, on the Studio Head's review of the families build | In six towns, three of the four favours grew the town no more than refusing them all, so there was never a reason to say yes. These numbers are judgement, not measured: Marz plays to find out |
| 2026-12-30 | A town of under 50 people needs less food in store before people come, steeply so when it's tiny. A new town starts with 75 wood instead of 60. From 50 people the rule is unchanged | Claude's draft, on the Studio Head's review of the levels build | A new player's first message was "no": food held the first ten minutes back for up to 9 of them |
| 2026-12-30 | While food holds the town back, the line at the top says to upgrade a farm if there are tools for it, or to build another if every farm is full | Claude's draft, on the same review | It said to build a quarry while the line under it said nobody would come |
| 2026-12-30 | An upgraded worksite flies a small yellow flag, as a plain stand-in | Claude's draft, for Marz to change | You can see what's done without clicking each one |
| 2026-12-30 | Look and sound wait until after version 2 of the village. Until then plain stand-ins, and only for what you must see to play | Marz | "we can deprioiritze looks and sounds since those can always be added later" |
| 2026-12-30 | Blocks of homes have pale clay roofs, and the major families' homes keep the orange ones. A block in an estate wears the family's plate and shutters, closed while that family is against you. A family's page lights up its estate, and any ground promised to it | Claude's draft, for Marz to change | You can tell whose streets they are at a glance |
| 2026-12-30 | Four major families in the village: Rosa, Marino, Ferro and Conti. Galli and Serra are the two spares: if one of the four leaves, a spare takes up its want and its strength | Claude's draft, for Marz to change | The brief for version 2, and the village can't lose a strength for good |
| 2026-12-30 | A family's boat waits until you choose its plot, for as long as you like. Its page says what it wants and what it's good for first. You can move a family later for 30 wood | Claude's draft, for Marz to change | Nothing pops up or stops the game, and a poor first choice can always be put right |
| 2026-12-30 | An estate reaches 10 tiles from a family's homes. Blocks in it stop improving while that family is against you | Claude's draft, for Marz to change | One simple rule, and look and sound can ask the same question |
| 2026-12-30 | **Four favours, each paid for by a rival:** Rosa's open field against Marino's whole beach, and Ferro's second smithy against Conti's quiet hours for the smithies. While you grant one, the rival can't be with you and stops asking for its own. You can take a favour back at any time, and that family remembers | Claude's draft, for Marz to change | The first playtest had "almost no reason to say no". Granting one favour still leaves three families, enough for the church; saying yes to both sides leaves two |
| 2026-12-30 | Refusing a favour cools a family by two steps, where another no costs one. It asks again after eight seasons | Claude's draft, for Marz to change | At one step, refusing them all kept everyone happy; at three, the church couldn't be finished |
| 2026-12-30 | Conti's favour (quiet hours) makes smithies 1.4 times slower and better homes a quarter cheaper | Claude's draft, for Marz to change | The plan gave the other three a favour, and Conti needed one too |
| 2026-12-30 | An heir cares more or less about the same want. It never changes to another. Replaces heirs wanting something new | Claude's draft, for Marz to change | Marz's fairness rule: a family can only be upset about something you can fix |
| 2026-12-30 | The Marinos have a jetty: a worksite by the sea that brings in food and needs no farmland. Replaces fishing without a workplace | Claude's draft, for Marz to change | They need something you can build for them |
| 2026-12-30 | Bellini and Vitale stay in towns that already have them. They want neighbours, lead nothing and ask for no favour | Claude's draft, for Marz to change | Old towns open and play on; their districts come later |
| 2026-12-30 | What a size opened stays open if the town shrinks. The bar at the top names the next size and how far off it is | Claude's draft, for Marz to change | Losing people is setback enough, and nothing you built should stop working |
| 2026-12-30 | A worksite's one upgrade costs 20 tools and gives two more places and 1 more in every load. No recipes | Claude's draft, for Marz to change | It gives tools a use before the church, and one step keeps it a city builder |
| 2026-12-30 | People live better when there's plenty: bigger meals (up to three times), and better homes use more food, wood and stone. When food falls below 8 a person times are lean: everyone eats plainly and nobody new comes, until there's 16 a person | Claude's draft, for Marz to change | Stock used to pile up with nothing to spend it on. This spends it with no caps and nobody told to stop work, and food holds growth back two or three times in the first hour |
| 2026-12-30 | Homes leave 35 of each good in store when they improve or need upkeep | Claude's draft, for Marz to change | They used to take the last of the wood, so the player couldn't afford the next block |
| 2026-12-30 | Shops cost 60 wood and 40 stone (were 15 and 5), a block costs nearly three times as much to improve, the church takes 420 wood and 600 stone (were 150 and 240), and tools wear out twice as fast | Claude's draft, for Marz to change | Things worth saving for. The church is now done at about 40 to 70 minutes instead of 29 to 45 |
| 2026-12-30 | Boats come every 50 seconds, fuller when people eat well. People still leave no faster than one household every 90 seconds | Claude's draft, for Marz to change | Food now holds growth back, so the good times need to be livelier. Bad times keep the old, slower pace |
| 2026-12-30 | A line under the goal says what holds growth back (food, water, distance or homes) for as long as it's true | Claude's draft, for Marz to change | You should never have to guess why the town stopped growing |
| 2026-12-30 | A block is four homes, costs 20 wood, and improves as one: tents, cottages, houses, tall houses. It holds 12 people at first and 36 at its best. Without water it stays as tents | Claude's draft, for Marz to change | One click for a dozen people, and a well is the first thing that makes a neighbourhood better |
| 2026-12-30 | Townsfolk come and go by one boat every 90 seconds. They come while the town has 3 food in store for each person, and a hungry household leaves on the next boat. A sign over a block shows what it lacks: food, water or a path | Claude's draft, for Marz to change | Food limits growth without ever emptying the town, and you see why on the street |
| 2026-12-30 | People eat about three-quarters more, a farm load is 3 food instead of 4, and food gathered by hand or fished comes in slightly bigger loads (3 and 5, up from 2 and 4) | Claude's draft, for Marz to change | With the old numbers food never ran short: a simulated town ended two hours with 140,000 of it, so nothing limited growth |
| 2026-12-30 | When the town has none of something, and food isn't desperate, somebody goes and makes it | Claude's draft, for Marz to change | Farms used to win every time, so a town could have metal and a smithy but no tools, and the church stood still for 25 minutes |
| 2026-12-30 | With wood nearly gone, half the people gathering by hand look for wood even when food is low | Claude's draft, for Marz to change | Otherwise a town that spent all its wood could never build its first farm |
| 2026-12-30 | Townsfolk marry, have children and grow old too, but none of it goes in the diary. Weddings between a major family and townsfolk don't happen yet | Claude's draft, for Marz to change | The diary stays about the families you know |
| 2026-12-30 | Towns from the first playable open and carry on under the new rules, and the save from the older build is kept beside them, untouched | Claude's draft, for Marz to change | Nothing is lost, and Marz can see how big their first town gets |
| 2026-12-30 | The number of major families stays a set number (six until the four with plots are built). Only people, children and stock have no limit | Claude's draft, for Marz to change | The village is meant to have a few families you know |
| 2026-12-30 | The improvements after version 2 follow a roadmap, with playtests at significant points instead of after every addition | Marz | "we need a roadmap for these improvements with playtests at significant intervals not just whenevber we add someting new". Building will probably pause for the game jam: "we probably wont stay building once its game jam time" |
| 2026-12-30 | The GitHub repo is public. Anyone can now see the code, the models, the sounds and the plans, and copy them to look at. There's no licence, so that doesn't give anyone permission to reuse or sell them. Replaces the tech review's advice to keep it private because the game is for sale | Marz (the explanation is Claude's) | "Go ahead and make the github repo public, it's fine" |
| 2026-12-30 | The game has a **Copy my game log** button, in the menu and on the ending: what the player did, beside what the town did | Marz | "Can we include a game log copy of player events, we did sometihng similar for my game Eruption Day". Notes: [first playtest](playtests/2026-12-30-first-playable.md) |
| 2026-12-30 | Church builders go back to other work when stone, wood or tools run out | Claude's draft, for Marz to change | They used to wait at the church, so nobody made the tools and it stopped for good |
| 2026-12-30 | A saved town that can't be opened is moved aside and kept, never written over | Claude's draft, for Marz to change | The player loses nothing, and saving still works |
| 2026-12-30 | The first playable has eight family names. Galli (a sun) and Serra (a key) are spares beside the six in this document | Claude's draft, for Marz to change | Weddings and families leaving need a few to spare |
| 2026-12-30 | The first family always asks for a farm first. It's a promise only: you choose the land | Claude's draft, for Marz to change | It teaches asking and answering in the first half minute, on something the town needs anyway |
| 2026-12-30 | Worksites say what another one would add, a missing resource is always called by its name (never "goods"), and paving has its own button | Claude's draft, for Marz to change | First playtest, Marz: "it's not clear what adding a new worksite does as far as making more of a resource or not"; "Goods" was "vague and confused me with the quarry resource"; and they missed that roads can be paved |
| 2026-12-30 | When a head of family dies, the heir may care about something else. When nobody in town is free to marry, a partner comes from down the coast | Claude's draft, for Marz to change | A town of 30 has too few matches, and without this it shrank to about six people in tests |
| 2026-12-30 | The Marinos fish from the shore without a workplace of their own | Claude's draft, for Marz to change | The first playable has no harbour yet |
| 2026-12-30 | **General population and major families.** Ordinary townsfolk fill the town; a few major families, four in the village and about 12 in the end, each have their own part of it and a strength no other has. Replaces six families in the village and every building belonging to a family | Marz (the four and their strengths are Claude's draft) | Marz's idea: "general population + major families". They saw no "real differnce in the families exept that they show up around the time i needed to progress in a resource". Agreed: "yes lets update and tell mayor vela to make the separate build sessions to get to the v2 of the game live" |
| 2026-12-30 | The player builds everything: homes from the build bar as a block that people move into, and any shop or worksite, anywhere, anytime. The player also chooses each major family's plot. Replaces shops coming only from a family's ask, and pillar 4's "the family picks who, where and when" | Marz (blocks and plots are Claude's picks, agreed) | "players should have control to build any of the things"; on homes, "selecting it as a city building option" |
| 2026-12-30 | No fixed caps on people, children or stock. Food, water and distance limit growth, and town sizes open new things. Replaces workers resting when the town has plenty | Marz (the three limits are Claude's picks, agreed) | "im not sur why we would put hard limits around numbers [...] part of the fun with the toy is that hte numbers would go uyp" |
| 2026-12-30 | The church needs a town of about 100 as well as materials and three of the four major families. Later landmarks need a town of a certain size too | Marz agreed; Claude's pick | Growing the town and winning over families lead to the same goal. The ending and the endless city after it stay as decided |
| 2026-12-30 | A family can only be upset about something the player can fix, and every ask shows who gains and who pays | Marz (the second half is Claude's pick, agreed) | Being upset about "something i can't change or control [...] seemed silly"; "almost no reason to say no to a family" |
| 2026-12-30 | One simple upgrade for each worksite comes into the village, earlier than planned. The look still comes next, once this version is fun | Marz agreed; Claude's pick | "Even the toy had improved roads, other buildings, upgrades to the resource production" |
| 2026-12-30 | Workers rest when the town has plenty of what they make | Claude's draft, for Marz to change | Without it, food piled up into the thousands |
| 2026-12-30 | A line at the top says what to do next until the church is up. It never stops you doing something else | Claude's draft, for Marz to change | It stands in for a proper introduction in this build |
| 2026-12-30 | Towns are kept in the browser: three automatic saves that take turns, one by hand, and the last town you left. A town from a newer build is never written over | Claude's draft, for Marz to change | The website version has no server |
| 2026-12-30 | Families without a recorded tune borrow one of the three that exist | Claude's draft, for Marz to change | Only Rosa, Marino and Ferro have tunes so far |
| 2026-12-30 | The build starts at once, and the 1,000-person crowd test holds nothing back, including going live. It runs when the PC is quiet, and Marz gets the result as information for the full-size game | Marz for starting now; Studio Head (proxy) for going live without it | Marz: "proceed, start work, also what is it that we are testing? why are we running testing if modern computers can run the number of crowds" and "keep working until it's live". The first playable is a village, and Handyland and Oh Dish went live without such a test |
| 2026-12-30 | The first playable goes online at portovela.marz.gg as a normal public page, as soon as it's ready: reviewed by the Studio Head and through a hidden playthrough. Search engines may list it. Still pre-production; nothing on Steam | Marz | "Yes, put it up", then "not unlisted just put it up and make it live whenever it's ready and ill play it first thing in thwomonring" |
| 2026-12-30 | When a family's last grown-up dies with no child, a relative arrives by boat and the family name lives on | Marz (treating people who leave one by one from hunger the same way is Claude's draft) | Picked "A relative arrives" (recommended) over the family being gone for good. The game is about knowing these families |
| 2026-12-30 | Build the first playable, with the Studio Head reviewing. The crowd test still comes before any game code. This is a go for the pre-production playable, not a move to production | Marz (the last two sentences are Claude's reading) | "proceed with the studio head and keep working until there's a palyable verison onut" |
| 2026-12-30 | The first 12 sounds and the village loop stay as they are, with a little recorder tune for each family | Marz | "Keep them all" |
| 2026-12-29 | Audio direction goes ahead, kept simple: a small set of real sounds to listen to. The sounds themselves are Claude's (draft) until Marz picks | Marz | "sure lets make some simple audio" |
| 2026-12-29 | The $20 question counts for less. $20 stays the rough aim for the game's size, but it is not a pass mark at any step. Work is judged by the pillars and by Marz playing it | Marz (what it changes is Claude's reading) | "we can weigh the $20 request less" |
| 2026-12-29 | Models are made in Blender by script, with Meshy tried for about five showpieces. Ask Marz before spending credits on each | Marz | Picked "Blender, plus Meshy for a few stars" over the recommended Blender alone |
| 2026-12-29 | A short evening as each season ends, about 20 seconds (to tune): windows light up for families who are with you | Marz | Picked "A short evening each season" (recommended) over big moments only or a setting |
| 2026-12-29 | The title is your living town inside a big painted plate, with its families' signs round the rim; you enter the town through it. Menus are painted tiles with brush lettering (Merienda, with Alegreya Sans for text) | Marz | "Yes, go with it" (recommended), after getting the playable mock-up |
| 2026-12-29 | Every family has its own painted plate: on their houses, over them when they wave, and in the row at the screen edge. Gold rim, lit windows and flowers when they are with you; closed shutters and the plate's bare clay back when against you | Marz | "Yes, painted plates" (recommended) over showing fewer, or cloth banners |
| 2026-12-29 | The look is **painted majolica**: the city as a scene painted on an Italian plate, with white walls, a cobalt sea, orange roofs and thin blue ink lines. It must stay Italian, never Greek: no flat white roofs, no blue domes | Marz | Picked "C. Painted majolica" over the recommended "Morning fresco" and "Golden hour", from pictures of the same town in all three. It is the one least like Guildie |
| 2026-12-29 | Two fixes to the wood rule (draft): "without work" means without work they can reach, and food gathered by hand is enough to live on | Claude, reviewed by the Studio Head, not yet seen by Marz | The test bed plan found that a town could still get stuck if everyone's job was out of reach, or if people went hungry while gathering |
| 2026-12-29 | Two rules against dead ends (draft): people without work gather a little wood and food by hand, and a family only leaves when another is waiting to take its place, about two seasons later | Claude, not yet seen by Marz | The Studio Head's review of PR 1 found that wood spent on paths, or too many families leaving, could leave a player stuck with no game over to end it |
| 2026-12-29 | The design is a go. The $20 question stays open. The Studio Head reviews this design PR and is in charge of merging it | Marz | "let's go. give it to the studio head who will review and then will be in charge of merging." |
| 2026-12-29 | Other city builders, Urbek included, are background, not a target. No feature is added, dropped or changed just to differ from one; the pillars decide | Marz | "dont weight the consideration against urbek too much or we'll start making anti-patterns just to go against it" |
| 2026-12-29 | The first playable starts with six kinds of ask (shop, room to grow, water, change a path, wedding or feud, work for a grown child) and four shops (bakery, tavern, carpenter, store) | Marz | "Yes, start with those" (recommended) |
| 2026-12-29 | The first playable is the whole village: about an hour, six families, first tent to church, in plain shapes. Scope and pass marks are in "Scope for a first playable" | Marz | Picked "The whole village" (recommended) over a 20-minute slice. Caring about a family takes time, so a short slice couldn't tell a bad idea from too little time |
| 2026-12-29 | Two studio rules are bent on purpose: short sessions (7) and players needing each other (10). It is a long solo game, played 30 to 60 minutes at a time | Marz | "Yes, that's right". Kept from 7: a new ask every two or three minutes, save and leave at any moment, the diary reminds you where you were. Kept from 10: the families need each other |
| 2026-12-29 | No online part: no accounts, no server, no shared world. The in-game feedback button (studio standard 3) comes at production and is the only thing that needs a connection | Marz | "Yes, that's right" |
| 2026-12-29 | Pillar order: "You know these people" is first, the other four keep their order. When two clash, the higher one wins | Marz | Picked "Make it first" (recommended). The town growing by itself is what Urbek already does; knowing the families is ours |
| 2026-12-29 | After the last landmark the city keeps growing on new stretches of coast made by the game, each mixing problems already met and asking for more. Built last; the ending stands without them | Marz | "Keep growing" (recommended) over the story ending there. Marz kept building the toy to 230 people "for fun" after winning |
| 2026-12-29 | The ending: the whole city turns out for the palazzo, then the game plays the city's story back from its diary | Claude, shown to Marz, no objection | The payoff for "the town remembers" |
| 2026-12-29 | Asks happen out in the streets: someone from the family stands at the spot and waves, you click and talk about it while looking at it. Nothing pops up or stops the game. They wait a season, then decide for themselves, and the family remembers that as your answer | Marz | Picked "Out in the streets" (recommended) over asks on screen. Tackles the top design risk, asks that feel like pop-ups |
| 2026-12-29 | A small row of family crests at the screen edge lights up when a family is waiting; click one and the camera goes there. Usually one family waiting, never more than three, a new ask about every two or three minutes (to tune) | Claude, shown to Marz, no objection | Stops you missing people in a big city |
| 2026-12-29 | The economy gets more intricate as the city grows. In the village only tools are made from other goods (metal and wood); each district adds a layer and the guild quarter is the most tangled. Draft links: finery from metal, leather and tools; leather from hides (farms), wood and tools; medicine from herbs (farms), wood and metal | Marz (the build-up); links are Claude's draft | Picked "Build up to it" (recommended) over intricate from the start. The first hour already teaches streets, families and asks |
| 2026-12-29 | Eight goods in the whole game: food (feeds people and landmark builders), wood (homes, dirt paths), stone (paving, landmarks), metal (tools, water pipes), tools (workers do more, workplace upgrades), and from the guilds leather (boots so people walk faster, top upgrades), medicine (older people live longer, calm in crowded streets), finery (grandest homes, best price at the port) | Marz | "everything else is good" |
| 2026-12-29 | Every good has at least two uses. Any good can be sold at the port. The player builds and upgrades workplaces, paid for with goods from another part of the city; families build and grow their own homes | Marz | "everything else is good" |
| 2026-12-29 | No cap on how many goods go into making another. Claude's rule "nothing is made from more than two goods" is dropped | Marz | "i dont particularly agree with #1, i dont mind some intricacy". It must still not become a crafting game |
| 2026-12-29 | No game over. The worst that can happen is losing a whole family: they sail away for good, their houses stand shuttered, and the diary says why. Later a family you have not met moves in | Marz | Picked "Only lose families" (recommended) over losing the city. Matches Marz's rule that mistakes cost something but don't end the run |
| 2026-12-29 | The player chooses the order of the middle three districts (cliff, trade port, guild quarter). The fishing village is always first and the great city always last. A district asks for more the later it opens | Marz | "I choose" (recommended) over a fixed order. Fits Marz's round 7 idea that the areas you go for are how you progress |
| 2026-12-29 | The five districts, each with a landmark, one new problem and one thing it needs from the old city: village (church; the basics; nothing), cliff (bell tower; water uphill; water), port (customs house; ships; goods), guild quarter (guildhall; guilds that compete; workers), great city (palazzo; crowding and waste; a bit of everything) | Claude, shown to Marz, no objection | The full game plan's five towns, turned into districts |
| 2026-12-29 | Each kind of shop has its own job and helps only the streets around it (a bakery: homes nearby eat less; a tavern: feuds nearby heal). The homes it would help light up while you choose | Marz | Picked "Streets around it" (recommended) over the whole city, where one best shop would win every time |
| 2026-12-29 | About 12 kinds of shop, not 18 | Claude, shown to Marz, no objection | Twelve that feel different beat 18 with filler |
| 2026-12-29 | Streets cost both land and goods. Land: a home needs open ground behind it to grow, so paving a garden keeps it small, and the family remembers. Gardens about to be paved light up while you draw | Marz | "let's do both" (land alone was recommended). In the toy, streets were free and the middle of town became one slab |
| 2026-12-29 | How the goods part works: a dirt path costs a little wood, paving it later costs more and makes trips faster. No upkeep. Pulling a street up costs nothing | Claude, to confirm with Marz | A high price early would stop new players drawing, which is the fun part |
| 2026-12-29 | People grow old and die, quietly and only of old age. Hungry or unhappy people leave instead. Homes and shops pass to a child, who may want something else. Start at about four generations in a full game, a life being two to three hours of play (a guess, to tune) | Marz | Picked "Grow old and die" (recommended) over grown-ups staying for good. It keeps old streets changing and gives "the town remembers" weight |
| 2026-12-29 | Each new city draws a different mix: about 20 families made by hand, 12 in any one city | Marz | Picked "A different mix" (recommended) over always the same 12. It is a reason to play again now that the campaign is one city |
| 2026-12-29 | Each family has a trade and one thing it always cares about. Asks come from that plus what is happening on their street: about 10 kinds of ask instead of 60 written ones | Claude, shown to Marz, no objection | Sixty written requests run dry in a few hours |
| 2026-12-29 | Raising a landmark needs both goods and most of your families (start at 8 of 12, to tune). Builders eat for as long as the work takes, which uses up spare stock. You can always see who is in, who is out and why, and a family that is out always has something they would come round for. This is the hand-off between the small loop and the big one | Marz | Picked "Families and goods" (recommended) over goods alone, which would let you ignore every family and still finish |
| 2026-12-29 | No sea storms for now. If the first playable feels too safe or flat, storms are the first thing to add (idea kept: one per district, each testing something different, prepared for and remembered through the families) | Marz | "why do we need a storm again", then picked "Leave them out" (recommended). Districts and families already give pressure; walls, damage and repairs cost a lot to build |
| 2026-12-29 | New districts keep a big city interesting: each one needs one clear thing from the city already built (water uphill, more goods, workers), so old streets get reworked | Claude proposed; Marz | Marz answered "What about both?" to districts or storms, then took storms out, which leaves districts |
| 2026-12-29 | The campaign is one city that keeps growing, on one map, with the same 12 or so families throughout. Replaces the plan of five separate towns. A family that gives up on you now leaves the city instead of moving to the next town | Marz | Picked "One growing city" over the recommended five towns founded by your own families. Close to Marz's earlier "one major city". Known costs to solve: the early game happens once, big stable cities get boring, and one large map is harder to run smoothly |
| 2026-12-29 | Families act when you turn them down: open elsewhere, marry into a family you helped, or leave for the next town. "Not yet" is a promise they hold you to. You see it coming and can win them back; one "no" never ruins a town. A reaction makes a new story or choice, never only a loss | Marz | Picked "They act on it" (recommended) over families just liking you less, which is a happiness bar players learn to ignore |
| 2026-12-29 | An ask points at a real spot and shows why it came up. The family picks who, where and when; you pick what (for a shop, one of two kinds), or say not yet or no | Claude, shown to Marz, no objection | Answers Marz on shops opening by themselves: "a little like i wasnt in control" |
| 2026-12-29 | About 12 big families in each town, not hundreds of small ones. Each starts in one tent and spreads as its children grow up, marry and open places of their own, so time must move fast enough to see that | Marz | Picked "About 12 big families" (recommended). A town of 1,000 people is about 250 households, too many names to care about |
| 2026-12-29 | Project started: desktop on Steam, web tech like Guildie | Marz | Picked "Web tech, like Guildie" over the recommended Godot 4 |
| 2026-12-29 | Aim for a $20 game, designed full size first | Marz | "Yes, aim for $20" |
| 2026-12-29 | Guildie's world and models | Marz | "this hsould be in the guildie universe and use their models that this would be a fun thing to build on" |
| 2026-12-29 | Working name Portovela | Marz | Picked from three |
| 2026-12-28 | People's needs are the main pressure | Marz | "Yes, add that" |
| 2026-12-28 | Not a crafting game and not tile matching. Corrected 2026-12-30: this doesn't rule out more goods | Claude's reading of Marz | "but where are the city buidling aspects? so far we've decsribed more of a craftin ggame than acity builder": the complaint was that the city was missing. On the first toy: "just feels like a tile and mathcing game" |
