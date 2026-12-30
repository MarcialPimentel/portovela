import assert from 'node:assert/strict';
import { test } from 'node:test';
import { T } from '../src/data/tuning.ts';
import { homes } from '../src/sim/state.ts';
import { play } from '../tools/mayors.ts';

for (let seed = 4; seed <= 24; seed++) test(`a steady mayor can build the church in 70 minutes, town ${seed}`, () => {
  const need = T.churchFamilies; T.churchFamilies = 0; // materials and hands only: winning the families over is hour.test.ts
  const r = play(seed, 'steady', 70); T.churchFamilies = need;
  assert(r.church > 0, `church work ${r.town.buildings.find((b) => b.kind === 'church')?.work}`);
});
test('a church some homes cannot walk to says so', async () => {
  Object.assign(globalThis, { addEventListener: () => {} });
  const { cutOff, sidePanel, stalled } = await import('../src/ui/panels.ts'), w = play(5, 'steady', 40).town, c = w.buildings.find((b) => b.kind === 'church')!;
  for (const f of w.families) f.side = 'with';
  assert.equal(cutOff(w, c).length, 0);
  const { goal } = await import('../src/ui/panels.ts');
  const own = homes(w)[0]; own.tile = w.land.z * 256 + w.land.x; (await import('../src/sim/state.ts')).changed(w);
  assert.equal(cutOff(w, c).length, 1); assert.match(sidePanel(w, { k: 'building', id: c.id }), /1 of \d+ homes has no street to here/);
  const cheat = w.buildings.find((b) => b.kind === 'farm')!, was = own.tile; // still beside a farm, so it isn't simply cut off
  cheat.tile = own.tile + 2; w.streets[own.tile + 512] = 1; w.streets[own.tile + 513] = 1; w.streets[own.tile + 514] = 1; (await import('../src/sim/state.ts')).changed(w); assert.equal(own.tile, was);
  w.goods.food = 5000; assert.match(goal(w, null)![0], /^1 of \d+ homes has no street to the church/);
  w.goods.stone = 0; assert.match(stalled(w, c), /no stone left/); w.goods.stone = 50; w.goods.wood = 50; w.goods.tools = 5; w.goods.food = 1; assert.match(stalled(w, c), /food is short/);
});
