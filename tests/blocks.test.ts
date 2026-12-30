// Townsfolk and their blocks of homes: who comes, what stops them, and whether the town keeps growing.
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { SHOPS } from '../src/data/places.ts';
import { T } from '../src/data/tuning.ts';
import { blocks, neighbourhood, trouble } from '../src/sim/blocks.ts';
import { allTiles, blocked, findSpot } from '../src/sim/land.ts';
import { pickJob } from '../src/sim/people.ts';
import { building, holds, homes, residents, type Town } from '../src/sim/state.ts';
import { holding } from '../src/sim/levels.ts';
import { command, step } from '../src/sim/town.ts';
import { begin, join, play, rule } from '../tools/mayors.ts';

const run = (w: Town, n: number, each?: () => void) => { for (let i = 0; i < n; i++) { step(w); each?.(); } };
const folk = (w: Town) => w.people.filter((p) => !p.fam);
function village() {
  const w = play(5, 'steady', 6).town; w.goods.wood = 300; w.goods.food = 2000;
  for (const b of blocks(w)) { for (const p of residents(w, b)) w.people.splice(w.people.indexOf(p), 1); assert(command(w, { do: 'pull', tiles: [b.tile] }).ok); }
  const tile = allTiles(w).find((t) => !blocked(w, 'block', t, false) && !blocked(w, 'block', t + 5, false))!;
  assert(command(w, { do: 'place', kind: 'block', tile }).ok);
  return { w, b: blocks(w)[0], tile };
}
test('one click places a block, and townsfolk come once a street joins it to work', () => {
  const { w, b } = village();
  run(w, 2000); assert.equal(folk(w).length, 0, 'nobody comes to a block with no street'); assert.equal(trouble(w, b), 'path');
  for (const kind of ['farm', 'lumber']) { const tiles = join(w, b, w.buildings.find((o) => o.kind === kind)!); assert(!tiles.length || command(w, { do: 'path', tiles }).ok); } // this town has two streets that don't meet
  let worked = false; run(w, 3000, () => { w.goods.food = 2000; worked ||= folk(w).some((p) => p.job); assert(residents(w, b).length <= holds(b)); });
  assert(folk(w).length >= 6); assert(worked, 'and they work');
  for (const p of folk(w)) { assert(building(w, p.home)); assert(!w.asks.some((a) => a.who === p.id || a.otherWho === p.id)); assert(!w.diary.some((n) => n.who === p.name && !n.fam)); }
  assert.equal(command(w, { do: 'pull', tiles: [b.tile] }).ok, false, 'people live there');
});
test('blocks side by side are one neighbourhood', () => {
  const { w, b, tile } = village();
  assert.equal(neighbourhood(w, b).length, 1);
  assert(command(w, { do: 'place', kind: 'block', tile: tile + 5 }).ok);
  assert.equal(neighbourhood(w, b).length, 2);
});
test('the player can build any shop once the town has the people, before any family asks', () => {
  const w = begin(2); w.goods.wood = w.goods.stone = 500; w.most = T.shopsAt;
  for (const kind of SHOPS) assert(command(w, { do: 'place', kind, tile: findSpot(w, kind, { by: homes(w)[0] }) }).ok, kind);
});
test('without water a block stays as it is, and says so', () => {
  const w = play(3, 'steady', 40).town; for (const g of ['wood', 'stone', 'tools', 'food'] as const) w.goods[g] = 5000;
  const dry = () => { for (const b of w.buildings.filter((o) => o.kind === 'well')) command(w, { do: 'pull', tiles: [b.tile] }); }; // a family you turn down digs its own
  dry(); const before = blocks(w).map((b) => b.level); run(w, 4000, () => { dry(); w.goods.food = 5000; });
  assert.deepEqual(blocks(w).map((b) => b.level), before); assert(blocks(w).some((b) => trouble(w, b) === 'water'));
});
for (const seed of [1, 2]) test(`short of food: nobody comes, some leave, the town lives on and grows again, town ${seed}`, () => {
  const w = play(seed, 'steady', 40).town, full = w.people.length;
  let worst = full, came = 0, hungry = false, why = '';
  play(seed, 'famine', 30, w, () => { worst = Math.min(worst, w.people.length); if (w.goods.food < 1) { hungry = true; } if (hungry && w.lean && blocks(w).some((b) => trouble(w, b) === 'food')) { came++; why = holding(w); } });
  assert(came > 0, 'it shows on a street'); assert(worst > full * 0.4, `${full} fell to ${worst} in 30 minutes without farms`);
  assert(['food', 'distance'].includes(why), 'and the top of the screen says why');
  for (let i = 0; i < 24000; i++) { step(w); if (i % 20 === 0) rule(w, 'steady'); }
  assert(w.people.length > worst, `${worst} and then ${w.people.length}`);
});
for (const seed of [1, 2, 3]) test(`a town grows past 100 people and doesn't shrink away over two hours, town ${seed}`, () => {
  const size: number[] = [], w = play(seed, 'steady', 120, undefined, (t) => { if (t.t % 12000 === 0) size.push(t.people.length); }).town;
  assert(size[2] >= 100, `after an hour: ${size}`); assert(size[5] >= size[2], `it shrank: ${size}`);
  assert(w.people.length >= Math.max(...size) * 0.85, `${size}`);
});

test('with metal but no tools someone makes tools, even when food is a worry', () => {
  const w = play(1, 'steady', 25).town, made = (b: number) => building(w, b)?.kind;
  for (const p of w.people) p.job = 0; for (const b of w.buildings) if (SHOPS.includes(b.kind as never)) b.shut = true;
  Object.assign(w.goods, { tools: 0, metal: 50, wood: 200, stone: 200, food: w.people.length * 2 });
  const picks = (pull: number) => { const was = T.firstHand; T.firstHand = pull; const n = w.people.filter((p) => made(pickJob(w, p)) === 'smithy').length; T.firstHand = was; return n; };
  assert.ok(picks(T.firstHand) > picks(1)); // farms carry three to a load and tools one, so without the pull nobody would
});
