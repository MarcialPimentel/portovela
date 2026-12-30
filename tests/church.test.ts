import assert from 'node:assert/strict';
import { test } from 'node:test';
import { homes } from '../src/sim/state.ts';
import { play } from '../tools/mayors.ts';

for (let seed = 4; seed <= 24; seed++) test(`a steady mayor finishes the church within the hour, town ${seed}`, () => {
  const r = play(seed, 'steady', 60);
  assert(r.church > 0, `church work ${r.town.buildings.find((b) => b.kind === 'church')?.work}`);
});
test('a church some homes cannot walk to says so', async () => {
  Object.assign(globalThis, { addEventListener: () => {} });
  const { cutOff, sidePanel, stalled } = await import('../src/ui/panels.ts'), w = play(5, 'steady', 20).town, c = w.buildings.find((b) => b.kind === 'church')!;
  for (const f of w.families) f.side = 'with';
  assert.equal(cutOff(w, c).length, 0);
  const own = homes(w)[0]; own.tile = w.land.z * 256 + w.land.x; (await import('../src/sim/state.ts')).changed(w);
  assert.equal(cutOff(w, c).length, 1); assert.match(sidePanel(w, { k: 'building', id: c.id }), /1 of \d+ homes has no street to here/);
  w.goods.stone = 0; assert.match(stalled(w, c), /no stone left/); w.goods.stone = 50; w.goods.wood = 50; w.goods.tools = 5; w.goods.food = 1; assert.match(stalled(w, c), /food is short/);
});
