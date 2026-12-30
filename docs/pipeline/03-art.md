# Portovela: art hand-over (stage 3a)

_2026-12-29. For the tech, audio and build stages. Marz's picks are in the [GDD's Decision Log](../GDD.md#decision-log); (draft) marks Claude's proposals that Marz hasn't picked one by one._

**Play it:** open [portovela-mockup.html](../art/portovela-mockup.html) on a computer. **Pictures:** [title](../art/03-title.jpg), [families](../art/02-families.jpg), [districts and evening](../art/04-districts.jpg). Buildings beyond Guildie's kit, numbers and most words in it are rough stand-ins.

## Mood

**Direction, picked by Marz on 2026-12-29: "C. Painted majolica".** The city looks like a scene painted on an Italian majolica plate: white-glazed walls, a cobalt sea drawn in brush strokes, orange roofs, and thin blue ink lines around everything. Picture: [the three looks](../art/01-three-looks.jpg) (C is the bottom row).

**Mood words:** bright, hand-painted, sunny, neighbourly, a little funny, proud of its families. Clean and crisp, not misty. Lively, not busy. Never grand for its own sake, never sad for long.

**Setting:** a harbour town in Renaissance Italy, around 1500, in Guildie's world. It grows from one tent on an empty bay to a great city over about four generations. It is always recognisably Italian: round arches, terracotta roofs, brick bell towers, lemon trees. White walls and blue sea can slip into looking Greek, so flat white roofs and blue domes are out.

**Palette in words:** tin-glaze white, cobalt blue, lemon yellow, roof orange, leaf green, with a touch of plum. Light and warm. No dark theme.

| Colour | Hex | Where |
|---|---|---|
| Glaze white | `#FBF6E8` | Walls, paper |
| Cobalt ink | `#1F3F86` | Outlines, text |
| Sea | `#9CC7E6` to `#2F62B4` | Water |
| Roof orange | `#C4623A` | Roofs |
| Lemon | `#F4D67A` | Fields, lemons, light |
| Leaf | `#6FA05A` | Trees |

**References (for the feel, never to copy):** painted majolica from Faenza, Deruta and Vietri, especially plates that tell a story in pictures; the painted tiles on Italian street corners and church floors; Guildie's Portovela for the buildings and people.

**What the world is made of, for sound:**
- **Glazed clay:** plates, cups, tiles, jars. Small bright clinks. This is the material of the menus as well as the look, so it suits the interface.
- **Also:** wooden shutters opening and closing (how a family shows whether it is with you), leather and wood footsteps on dirt then on stone, canvas sails, rope, oars, church bells, hammers in the guild quarter, running water, gulls, swifts, cicadas.
- **People:** round, soft, friendly. Murmurs and little exclamations fit them; there is no voice acting in this game.
- **The five districts:** village (waves, nets, hens), cliff (wind, water, one bell), port (rope, crates, creaking hulls), guild quarter (hammers, bellows, water wheels), great city (fountains, many bells, crowds).
- **Period instruments that fit:** lute, recorder, hand drum, viol, small bells.

## The idea in one line

**The town is painted on a plate, and every family has its own.** One idea runs through the city, the menus and the title, and it puts the first pillar, "You know these people", in charge of the look.

## Families: how you know them

| What you need to see | How it shows |
|---|---|
| Which family | A painted plate with a sign: wheat for Rosa, pine for Bellini, tower for Conti, fish for Marino, hammer for Ferro, jug for Vitale (signs are draft) |
| On people | Clothes and hats in the family's colour. White-plate families wear white with coloured hats and hems |
| On buildings | Doors, shutters and awnings in the family's colour, and the plate over their homes |
| Who is with you | Gold rim on the plate, lit windows, flower boxes |
| Who is undecided | Plain rim, dark windows, shutters open |
| Who is against you | Shutters closed, and the plate turned round to its bare clay back |
| Who wants to ask you something | They stop, hop and wave in a yellow ring, with their plate overhead in a yellow pin that stays the same size however far you zoom out. Their plate rocks in the row at the screen edge |
| Age | Child: small, bare head, a tuft of hair. Grown-ups: hat or headscarf. Elder: white hair, beard, a stick |

**Twelve at once:** six colours (red, green, plum, blue, black, gold), each used twice, once as a coloured plate and once as a white one. A city never draws two families with the same colour and plate. **The sign alone is always enough**, so nobody has to tell colours apart. About 20 families need about 20 signs; 12 are drawn.

**Rules:** the brightest colours belong to families and to yellow "someone needs you", so walls, ground and roofs stay quieter. Never a number for how a family feels.

## Five districts, one city

Everywhere: white and cream walls, orange roofs, cobalt ink lines, painted sea.

| District | Ground | What makes it itself | New pieces it needs |
|---|---|---|---|
| Fishing village | Sand, grass, dirt paths | Low cottages, boats pulled up, nets, vegetable rows | Tent, wooden hut, two cottages, farm and field, lumber camp, quarry, mine, smithy, well, water tower, fishing boats, pier, nets, footbridge |
| Cliff | Stone terraces with brushed blue strokes | Tall thin houses, rows of lemon trees, water arches | Terrace walls and steps, two tall houses, pump house, cistern, arches for water |
| Trade port | Long pale slabs | Ships, cranes, striped awnings, flags | Two ships, crane, warehouse, quay edge, market stall, cargo for each good |
| Guild quarter | Warm cobbles | Brick, smoking chimneys, dyed cloth | Smith, tanner and alchemist workshops, two brick houses, dye vats, drying lines, water wheel |
| Great city | Floors of painted blue and white tiles | Palazzi, fountains, clipped gardens | Fountain, statue, garden pieces, a grand home, drains and a waste cart |

**Everywhere:** 12 shop fronts that fit onto homes instead of 12 separate buildings, trees, fences, trade tools for people to carry, and building stages for the five landmarks.

**Already in Guildie's kit:** four houses, church, bell tower, customs house, guildhall, palazzo, and the body used for people.

### What comes first

0. **Fix Guildie's four houses:** they are blank at the back and mostly at the sides, and this camera turns. Also split out windows and shutters so they can light up, close and take a family's colour. The mock-up hides this by turning every house to face you.
1. **The village** (step 2 of the full game plan, after the plain-shapes test passes): homes as they grow, the six workplaces, water, four shop fronts, boats, people of each age, church building stages. **Stop here for Marz to judge the look.**
2. **One middle district**, whichever is built first, then the others, then the great city.

Nothing here is needed for the first playable, which stays in plain shapes. Two things are worth borrowing for it even so, because they are what it tests (draft): the plates and family colours, and the wave with its yellow pin.

## Palette, type and icons

- **The theme file is [theme.css](../art/theme.css):** every menu colour and both fonts, for day and evening. The mock-up runs on it. All text passes 4.5:1 contrast (checked by [contrast.py](../art/mockup/contrast.py)); yellow and gold are fills, never text.
- **World colours** are in [looks.js](../art/mockup/looks.js) under `majolica`, and the family colours beside them.
- **Type:** Merienda for names and headings (brush lettering), Alegreya Sans for everything else. Both are free to sell with (OFL), sit in [docs/art/fonts](../art/fonts), and aren't used by any other game of Marz's we checked. Before choosing languages, check which alphabets each covers; Chinese, Japanese and Korean will need another font.
- **Icons:** 64 x 64, ink outline 3 wide, two flat tones per material, one white glint, seen a little from above. The eight goods, six tools, diary and menu are drawn in [icons.js](../art/mockup/icons.js).

## Title, menus and screens

| Screen | What it is in the world |
|---|---|
| Title | A tiled wall with a big plate on it. Your own town lives inside the plate and its families' signs go round the rim. Continue takes you through the plate into town. Before a first save, it shows an empty bay with one boat (draft) |
| Playing | Tiles at the edges only. Families down the left, goods along the top, building tools along the bottom, diary and menu top right |
| An ask | A small tile beside the person who is waving. The town keeps moving, and the homes it would help turn yellow |
| Family | Their plate, how they feel in words, and the reasons as up and down lines |
| Diary | An open book, each line beside the plate of the family it is about. The ending plays back from it |
| Settings, load a city | The same tiles (not drawn) |

**Evening:** a short one as each season ends, about 20 seconds (to tune). The town goes blue, like the dark blue glazed ware made beside the white, and windows light up for families who are with you. The menus change to their evening colours with it (draft).

## Its own game beside the others

| Game | Its look | How Portovela differs |
|---|---|---|
| Guildie | Same buildings and people. Teal, coloured plaster, Fraunces and Nunito, one harbour front | White walls, cobalt, ink lines, families' colours, a whole city from high up. Sharing the world is Marz's choice and the stated reason under studio standard 2 |
| Handyland | 1960s postcard: turquoise, coral, round people | Closest risk, because the people are round there too. Keep turquoise and coral out, and keep the hats, robes and ink lines |
| Eruption Day | Woodcut on cream paper | Thin blue lines on clean white glaze, no black, no rough paper |
| Oh Dish | Purple and pink space diner | Nothing shared |
| Packet Patch, Ape Shift | Rhubarb pink seed packets; mango and plum ruins | Nothing shared |

**Too Greek?** White and blue can slip that way, and Guildie's playtest complained of it. So: orange roofs always, round arches, brick towers, some cream and yellow walls, no blue domes, no flat roofs.

## Tech pick, from the art side

Three.js, as Marz chose and the tech review keeps. The look needs:
- **One extra pass for the ink lines** (the mock-up draws the scene once more to find edges).
- **People and buildings drawn as copies of a few shapes,** each copy with its own two colours. That is how one house serves every family.
- **Simpler shapes far away,** to the [tech review's](03-tech.md) limits: people up to 1,500 triangles near, 400 in the middle, 80 far; homes about 600 to 1,500. The far person must keep the hat, the clothes colour and the size of each age.
- **Batches:** four ages, two kinds of clothes (coloured or white) and three distances make up to 24 batches of people, out of the tech review's 150 draw calls. The family's colour is a tint on each copy, never its own model. Only about five people at once, waving or clicked, get the full Guildie character.
- **Shadows:** buildings cast real ones; people get a soft disc. The mock-up gives people real shadows, so expect that small change.
- **For tech to check:** drawing the scene twice for the ink lines also doubles the triangles, against the tech review's limit of 1.2 million. If a Steam Deck can't take it, draw the lines from depth alone, or skip people and far houses in that pass. Rerun the crowd test with the lines on.
- **Speed so far:** on Marz's PC at 1920 x 1080 the mock-up took about 1.2 ms a frame with 1,000 people and 1.5 ms with 2,000. This only shows the drawing isn't the problem. These people don't think, and it isn't the tech review's crowd test, which still has to pass.

From the studio's reference library: **Architecture Effects** (MIT, not opened yet), buildings that assemble piece by piece, for raising landmarks. Nothing else fits.

## How models get made

Marz picked **Blender plus Meshy for a few stars**.

1. **Blender, by script, is the normal way**, like Guildie's `tools/art/town_kit.py`: each piece is a script in this repo, exported to `.glb` with colours painted on, no textures. Walls and family parts are marked so the game can recolour them. Free, and follows `_rules/blender.md`.
2. **Meshy for about five showpieces**, such as the big ships. It costs credits, so **ask Marz before each one**, and check its terms for selling. Each must match the flat colours and clean edges, or the Blender version stays.
3. **Every batch** goes to Marz as pictures in the majolica look, from the game's own camera, before it goes in.

**To rebuild the mock-up:** `node docs/art/mockup/build.mjs`. Its code is for looking at, not for the game.

## Decisions

| Decision | Who |
|---|---|
| Painted majolica, over morning fresco (recommended) and golden hour | Marz |
| Every family has a painted plate, always on show in the streets | Marz |
| Title inside a plate, tile menus, Merienda lettering | Marz |
| A short evening each season | Marz |
| Blender plus Meshy for a few stars, over Blender alone (recommended) | Marz |
| Six colours twice; signs; ages; ground of each district; order of pieces | Claude, shown in the mock-up (draft) |

## Still open

- **The finished look:** the mock-up uses rough stand-ins, so Marz judges it for real on the finished village (step 2 of the full game plan).
- **Signs and names** for the other 14 or so families: a design job.
- **Not checked:** a real Steam Deck (the menus fit at its 1280 x 800, but it has no mouse, and letters must be at least 9 pixels tall), a weak laptop, and real colour-blind players.

No conflicts with the design documents. The GDD's Look section now points here.
