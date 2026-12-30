import assert from 'node:assert/strict';
import { test } from 'node:test';
import { pick, roll } from '../src/sim/chance.ts';

test('the same seed gives the same luck, spread evenly', () => {
  const a = { seed: 7 }, b = { seed: 7 };
  const list = Array.from({ length: 2000 }, () => roll(a));
  assert.deepEqual(list, list.map(() => roll(b)));
  assert(list.every((v) => v >= 0 && v < 1));
  assert(Math.abs(list.reduce((s, v) => s + v, 0) / list.length - 0.5) < 0.03);
  assert.equal(new Set(Array.from({ length: 100 }, () => pick(a, ['x', 'y', 'z']))).size, 3);
});
