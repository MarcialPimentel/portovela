import assert from 'node:assert/strict';
import { test } from 'node:test';
import { homes } from '../src/sim/state.ts';
import { far } from '../src/sim/ways.ts';
import { newTown, step } from '../src/sim/town.ts';
import { rule } from '../tools/mayors.ts';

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
