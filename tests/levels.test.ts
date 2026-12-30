// What the town's size opens, the one upgrade each worksite has, and what holds growth back.
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { readFileSync } from 'node:fs';
import { SHOPS } from '../src/data/places.ts';
import { T } from '../src/data/tuning.ts';
import { blocks } from '../src/sim/blocks.ts';
import { findSite, findSpot } from '../src/sim/land.ts';
import { holding, locked, nextSize, upgradeCost } from '../src/sim/levels.ts';
import { read } from '../src/sim/save.ts';
import { hands, homes, residents } from '../src/sim/state.ts';
import { command, newTown, step } from '../src/sim/town.ts';
import { play } from '../tools/mayors.ts';
Object.assign(globalThis, { addEventListener() {} });

test('shops, upgrades and the church open with the town’s size, and stay open if it shrinks', () => {
  const w = newTown(2); Object.assign(w.goods, { wood: 5000, stone: 5000, tools: 500 });
  const by = homes(w)[0], shop = () => command(w, { do: 'place', kind: SHOPS[0], tile: findSpot(w, SHOPS[0], { by }) }), church = () => command(w, { do: 'place', kind: 'church', tile: findSite(w, 'church', by) });
  assert(command(w, { do: 'place', kind: 'farm', tile: findSite(w, 'farm', by) }).ok);
  const farm = w.buildings.find((b) => b.kind === 'farm')!, up = () => command(w, { do: 'upgrade', b: farm.id });
  assert.deepEqual([shop(), up(), church()].map((r) => 'why' in r && r.why), ['shopsAt', 'upgradesAt', 'churchAt']);
  w.most = T.shopsAt; assert(shop().ok); assert(!up().ok); assert.equal(nextSize(w), 'upgradesAt');
  w.most = T.upgradesAt; const had = w.goods.tools, room = hands(farm);
  assert(up().ok); assert.equal(w.goods.tools, had - upgradeCost(w).tools!); assert.equal(hands(farm), room + T.upHands);
  assert(!up().ok, 'one upgrade only'); assert(!command(w, { do: 'upgrade', b: by.id }).ok, 'homes improve themselves');
  w.most = T.churchAt; assert(church().ok); assert.equal(nextSize(w), undefined);
  for (let i = 0; i < 100; i++) step(w);
  assert(w.people.length < T.shopsAt); assert.equal(locked(w, 'store'), ''); assert(farm.up); assert(w.buildings.some((b) => b.kind === 'church'));
});
test('an upgraded worksite brings home bigger loads', () => {
  const made = (up: boolean) => { const w = play(3, 'steady', 8).town, farm = w.buildings.find((b) => b.kind === 'farm')!; if (up) farm.up = true; const from = farm.made; for (let i = 0; i < 3000; i++) step(w); return farm.made - from; };
  assert(made(true) > made(false) * 1.2, `${made(true)} against ${made(false)}`);
});
test('the screen always says what the next size opens and what holds growth back', async () => {
  const { heldBack, sidePanel, top } = await import('../src/ui/panels.ts'), w = play(1, 'steady', 6).town;
  assert.match(top(w, 1, false), /Shops at 30 people/);
  w.lean = true; assert(['food', 'distance'].includes(holding(w))); assert.match(heldBack(w), /^Growth is held back by (food|distance)\. ./);
  w.lean = false; for (const b of blocks(w)) for (const p of residents(w, b)) p.home = b.id;
  w.most = T.upgradesAt; assert.match(top(w, 1, false), /Church at 100 people/); assert.match(sidePanel(w, { k: 'building', id: w.buildings.find((b) => b.kind === 'farm')!.id }), /data-do="upgrade:\d+"/);
  w.most = T.churchAt; assert.doesNotMatch(top(w, 1, false), / at \d+ people/);
});
test('a build 18 town keeps everything open that it already had', () => {
  const r = read(readFileSync(new URL('./fixtures/build-18-town.json', import.meta.url), 'utf8')); assert('town' in r);
  assert(r.town.church > 0); assert.equal(locked(r.town, 'church'), ''); assert.equal(locked(r.town, 'store'), ''); assert.equal(r.town.lean, false);
});
for (const seed of [1, 4, 8]) test(`stock stays worth spending and lean times come and go, town ${seed}`, () => {
  let lean = 0, spells = 0, was = 0;
  play(seed, 'steady', 60, undefined, (w) => {
    if (w.t > 6000 && w.lean) { lean++; if (w.t - was > 10) spells++; was = w.t; }
    if (w.t % 12000 === 0) { assert(w.goods.food < w.people.length * T.bite * 4 * 10, `food ${w.goods.food} for ${w.people.length} at ${w.t / 600}`); assert(w.goods.wood < 1200 && w.goods.stone < 1200, JSON.stringify(w.goods)); }
  });
  assert(spells >= 1 && lean > 1200, `${spells} lean spells, ${lean} steps`);
});
