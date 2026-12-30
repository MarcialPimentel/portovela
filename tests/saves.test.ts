import assert from 'node:assert/strict';
import { test } from 'node:test';
import { newTown, step } from '../src/sim/town.ts';
import { newcomers } from '../src/sim/lives.ts';

test('saves take turns, and one that cannot be read is moved aside, never lost', async () => {
  const store: Record<string, string> = {};
  Object.defineProperty(store, 'getItem', { value: (k: string) => store[k] ?? null }); Object.defineProperty(store, 'setItem', { value: (k: string, v: string) => { store[k] = v; } });
  Object.defineProperty(globalThis, 'localStorage', { value: store, configurable: true });
  const { saveAuto, saveByHand, slots } = await import('../src/saves.ts'), w = newTown(1), newer = JSON.stringify({ at: 9, town: JSON.stringify({ ...w, version: 99 }) });
  store['portovela:auto-1'] = '{broken'; store['portovela:hand'] = newer;
  assert.deepEqual(slots().map((s) => 'why' in s.read && s.read.why).sort(), ['damaged', 'newer']);
  assert(saveAuto(w)); assert(saveAuto(w)); assert.equal(store['portovela:auto-1'], '{broken');
  assert(saveByHand(w));
  assert(Object.entries(store).some(([k, v]) => k.startsWith('portovela:kept-hand') && v === newer));
  assert.equal(slots().filter((s) => 'town' in s.read).length, 3);
  for (const id of ['auto-0', 'auto-1', 'auto-2']) store[`portovela:${id}`] = '{broken';
  assert(saveAuto(w)); assert.equal(Object.values(store).filter((v) => v === '{broken').length, 3);
});
test('a family with no room to land waits its turn instead of being lost', () => {
  const w = newTown(1); for (let i = 0; i < 50; i++) step(w);
  const before = [...w.waiting], land = w.land.rows; w.nextFamily = 0;
  w.land.rows = land.map((r) => r.replace(/./g, '~')); newcomers(w);
  assert.deepEqual(w.waiting, before); assert(w.nextFamily > w.t);
  w.land.rows = land; w.nextFamily = 0; newcomers(w);
  assert.equal(w.waiting.length, before.length - 1);
});
