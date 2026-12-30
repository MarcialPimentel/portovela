import assert from 'node:assert/strict';
import { test } from 'node:test';
import { hands, homes } from '../src/sim/state.ts';
import { far } from '../src/sim/ways.ts';
import { newTown, step } from '../src/sim/town.ts';
import { play, rule } from '../tools/mayors.ts';
import { T } from '../src/data/tuning.ts';
import { workers } from '../src/sim/people.ts';

test('the line at the top never says something is cut off when a home can reach it, and leads to the church', async () => {
  Object.assign(globalThis, { addEventListener: () => {} }); // the menus listen for the mouse; there isn't one here
  const { goal } = await import('../src/ui/panels.ts'), w = newTown(3), seen = new Set<string>();
  for (let i = 0; i < 36000 && !w.church; i++) {
    step(w);
    if (i % 60) continue;
    const g = goal(w, null)?.[0] ?? ''; seen.add(g.replace(/[\d%]+/g, '#'));
    const kind = /^Nobody can reach the (\w+)/.exec(g)?.[1];
    if (kind) assert.ok(w.buildings.filter((b) => b.kind === kind).every((b) => homes(w).every((h) => far(w, h, b) === Infinity)), g);
    rule(w, 'steady');
  }
  assert.ok(w.church, [...seen].join(' | ')); assert.ok(seen.has('The church is going up: #'), [...seen].join(' | '));
});
test('while food holds the town back and the farms are full, the line at the top says to build or upgrade a farm', async () => {
  const { goal, heldBack } = await import('../src/ui/panels.ts'), w = play(1, 'steady', 9).town, farms = w.buildings.filter((b) => b.kind === 'farm');
  w.asks = []; w.goods.food = w.people.length + 5; w.goods.tools = 0; w.lean = true; for (const b of farms) delete b.up;
  const spare = w.people.filter((p) => !farms.some((b) => b.id === p.job)); for (const b of farms) while (workers(w, b) < hands(b)) spare.pop()!.job = b.id;
  assert.match(heldBack(w), /held back by food/); assert.equal(goal(w, null)![0], 'Build another farm.');
  w.most = T.upgradesAt; w.goods.tools = 500; assert.equal(goal(w, null)![0], 'Upgrade a farm.');
  w.goods.tools = 0; for (const p of w.people) if (p.job === farms[0].id) p.job = 0; assert.doesNotMatch(goal(w, null)![0], / farm\.$/); // another farm wouldn't help
  w.lean = false; assert.doesNotMatch(goal(w, null)![0], / farm\.$/);
});
