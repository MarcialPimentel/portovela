import assert from 'node:assert/strict';
import { test } from 'node:test';
import { pickJob, plenty } from '../src/sim/people.ts';
import { newTown, step } from '../src/sim/town.ts';
import { play, rule } from '../tools/mayors.ts';
Object.assign(globalThis, { addEventListener() {} }); // the panels listen for clicks when they load

test('a worksite says truly whether another one would make more', async () => {
  const { adds } = await import('../src/ui/panels.ts');
  const w = play(3, 'steady', 20).town, all = w.buildings.filter((b) => b.kind === 'quarry');
  assert.match(adds(newTown(1), 'quarry'), /Room for 3 workers/);
  const crew = w.people.filter((p) => w.buildings.find((b) => b.id === p.home)).slice(0, all.length * 3);
  for (const p of w.people) if (all.some((b) => b.id === p.job)) p.job = 0;
  w.goods.stone = 0;
  assert.match(adds(w, 'quarry'), /won’t make more until/);
  crew.forEach((p, i) => { p.job = all[Math.floor(i / 3)].id; });
  assert.match(adds(w, 'quarry'), /room for 3 more people, so more stone/);
  w.goods.stone = plenty(w, 'stone');
  assert.match(adds(w, 'quarry'), /enough stone/);
  for (const p of w.people) assert(!all.some((b) => b.id === pickJob(w, p)), 'and nobody goes to cut more');
});
test('each season counts what a place made', () => {
  const w = newTown(3);
  for (let i = 0; i < 4500; i++) { step(w); if (i % 20 === 0) rule(w, 'steady'); }
  const farm = w.buildings.find((b) => b.kind === 'farm')!;
  assert(farm.last! > 0 && farm.last! <= farm.made && farm.from! <= farm.made);
});
