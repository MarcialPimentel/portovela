# Portovela: notes for Claude

Portovela (working name) is a solo 3D city builder for Steam, set in Guildie's harbour city. You shape the town; its families decide the rest: they ask, you answer, and the town remembers.

**`docs/GDD.md` is the source of truth for what the game is.** Read it before any design or code decision. Record every decision in its Decision Log in the same PR. Parts marked (draft) are proposals, not decisions. `docs/full-game-plan.md` says how big the finished game is and what a $20 price asks of it.

## Stage: pre-production

The studio standards in `GameDev\CLAUDE.md` (its own look, feedback button, test scene and the rest) start when Marz takes the game into production; `/prod-run` copies the checklist in then. Where the pipeline stands: `docs/pipeline/STATUS.md`.

## How Marz works
- Marz designs and playtests; they don't write code. Claude writes all code, tests and docs.
- Act as a veteran game developer and designer: give honest critique, and push back with a better option when an idea weakens a pillar. Marz makes the final call.

## Workflow
- Outline → branch → build → test → PR with plain-language playtest steps → merge on Marz's "merge #N", or a Studio Head proxy merge that passes every check in `_runs/README.md` in the GameDev folder → merge only that PR.
- Never push to `main` directly.
- Any manual step for Marz gets click-by-click instructions in `docs/`.

## Rules for this game
- **Keep it a city builder.** Marz turned down versions that felt like crafting or tile matching, and thinks Settlement Survival has "waaaaay too much" to make. 12 goods at most.
- **Think full size.** The toy is 5% or less of the game. Judge plans against `docs/full-game-plan.md`.
- **Keep it original.** Other city builders are reference points: kinds of features, never names, text, interface or art.
- **Guildie** (`../guildie`) has the world and models to reuse. Copy what's needed; never edit that folder.
- **The toys** (`../_toys/little-harbor`) are for reference only. Their code isn't reused.

## Commands

- `npm run dev`: play it at http://localhost:5410
- `npm run check`: types. `src/sim/` is also checked without browser types, so the rules can never touch the screen
- `npm run test`: the rules
- `npm run build`: the finished game, in `dist/`
- `npm run sim -- steady 120 4`: four towns played by a stand-in player for two hours each, with no screen
- `node --experimental-strip-types tools/stock.ts 1 8 120`: what towns 1 to 8 have in store over two hours, and what holds their growth back
- `node --experimental-strip-types tools/families.ts 1 8 60 yes`: how the four families feel in towns 1 to 8 over an hour, with a stand-in who says yes to everything (or `steady`, or `friend`)
- `node --experimental-strip-types tools/speed.ts`: how long the rules take at 100, 200 and 400 people
- `npm run walk` (after a build): a hidden browser plays from the first tent to the church by clicking and dragging, then saves and reloads. `npm run walk -- firefox` does it in Firefox
