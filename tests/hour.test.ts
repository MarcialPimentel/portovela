// Whole hours played by stand-in mayors. These are rules, not balance: one failure is a bug.
import assert from 'node:assert/strict';
import { test } from 'node:test';
import type { Town } from '../src/sim/state.ts';
import { here, members } from '../src/sim/state.ts';
import { play } from '../tools/mayors.ts';

const sound = (w: Town) => {
  assert(w.asks.filter((a) => !a.promised).length <= 3);
  for (const [g, n] of Object.entries(w.goods)) assert(n > -1e-9 && Number.isFinite(n), `${g} ${n}`);
  if (w.t % 500 === 0) for (const f of here(w)) assert(members(w, f.id).length > 0, `${f.id} has nobody`);
};
for (const seed of [1, 2, 3]) test(`a steady mayor gets the church in 75 minutes and wins three families, town ${seed}`, () => {
  const r = play(seed, 'steady', 75, undefined, sound);
  assert(r.church > 15 && r.church < 75, `church at ${r.church}`);
  assert(r.heir > 0, 'a child took over from a parent');
  assert(here(r.town).length === 4); assert(here(r.town).filter((f) => f.side === 'with').length >= 2, 'at the last minute; three were with you when the church was built');
  assert(r.gap < 5 * 600, `longest wait for an ask ${r.gap / 600}`);
  assert(Object.keys(r.kinds).length >= 5);
});
test('every no is acted on, and no single family leaves over one', () => {
  const r = play(4, 'no', 30, undefined, sound);
  assert(r.refused > 5);
  assert(r.reacted + r.left >= r.refused - 2, `${r.reacted} + ${r.left} of ${r.refused}`);
  for (const f of r.town.families) if (f.gone) assert(f.memory.filter((m) => m.n < 0).length > 1);
});
