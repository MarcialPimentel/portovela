// The two rules against dead ends: spending every plank, and losing everyone's trust, cost time but never the town.
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { play } from '../tools/mayors.ts';

for (const seed of [1, 2]) test(`all the wood spent on paths: the town gathers by hand and recovers, town ${seed}`, () => {
  let broke = false;
  const r = play(seed, 'spender', 35, undefined, (w) => { if (w.t < 3000 && w.goods.wood < 1) broke = true; });
  assert(broke);
  assert(r.town.buildings.some((b) => b.kind === 'lumber' && b.made > 0), 'a lumber camp is working again');
  assert(r.town.buildings.some((b) => b.kind === 'farm' && b.made > 0));
});
for (const seed of [1, 2]) test(`everyone turned against you can still be won back for the church, town ${seed}`, () => {
  const r = play(seed, 'sorry', 95);
  assert(r.church > 0);
});
