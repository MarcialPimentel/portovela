import assert from 'node:assert/strict';
import { test } from 'node:test';
import { NOTES } from '../src/data/tuning.ts';
import { choices } from '../src/sim/asks.ts';
import { allTiles, blocked } from '../src/sim/land.ts';
import { read, write } from '../src/sim/save.ts';
import { building, cache, homes, members, W, type Town } from '../src/sim/state.ts';
import { command, newTown, step } from '../src/sim/town.ts';
import { join, play, rule } from '../tools/mayors.ts';

const run = (w: Town, steps: number, each?: () => void) => { for (let i = 0; i < steps; i++) { step(w); each?.(); } };
const load = (text: string) => { const r = read(text); assert('town' in r); return r.town; };

test('every number sits inside its own range', () => { for (const [k, [v, low, high]] of Object.entries(NOTES)) assert(v >= low && v <= high, k); });

test('a saved town carries on exactly as the one that never stopped', () => {
  const w = newTown(11);
  for (let i = 0; i < 9; i++) {
    run(w, 1700 + i * 613, () => { if (w.t % 20 === 0) rule(w, i % 3 ? 'steady' : 'no'); });
    const text = write(w), a = load(text), b = load(text);
    assert.equal(write(a), text);
    for (let k = 0; k < 1000; k++) { step(a); if (k === 300 && a.asks[0]) command(a, { do: 'answer', ask: a.asks[0].id, choice: 'no' }); }
    for (let k = 0; k < 1000; k++) { step(b); if (k === 300 && b.asks[0]) command(b, { do: 'answer', ask: b.asks[0].id, choice: 'no' }); }
    assert.equal(write(a), write(b));
    const c = load(text); run(c, 200); run(w, 200); assert.equal(write(c), write(w), 'loading changes nothing');
  }
});
test('a save from a newer build or a broken one is refused, not guessed at', () => {
  const text = write(newTown(1));
  assert.deepEqual(read(text.replace(/"version":\d+/, '"version":99')), { why: 'newer' });
  for (const bad of ['', '{}', 'null', text.slice(0, 900), text.replace('"people"', '"poeple"')]) assert.deepEqual(read(bad), { why: 'damaged' });
});
test('the first minute: a family lands, asks for a farm, gets one and eats from it', () => {
  const w = newTown(5);
  assert.equal(blocked(w, 'farm', homes(w)[0].tile), 'taken');
  run(w, 120);
  const ask = w.asks[0];
  assert.equal(ask.kind, 'farm');
  assert.deepEqual(choices(w, ask).map((c) => c.id), ['yes', 'no']);
  assert(command(w, { do: 'answer', ask: ask.id, choice: 'yes' }).ok);
  assert(w.asks[0].promised);
  const home = homes(w)[0], site = allTiles(w).find((t) => !blocked(w, 'farm', t, false) && Math.abs((t % W) - (home.tile % W)) < 8 && t < home.tile - W * 4)!;
  assert(command(w, { do: 'place', kind: 'farm', tile: site }).ok);
  run(w, 100);
  assert(w.asks[0].promised, 'a farm nobody can reach keeps no promise');
  const wood = w.goods.wood, tiles = join(w, home, w.buildings.find((b) => b.kind === 'farm')!);
  assert(command(w, { do: 'path', tiles }).ok);
  assert.equal(w.goods.wood, wood - tiles.length);
  run(w, 600);
  assert.equal(w.asks.length, 0);
  assert(w.diary.some((n) => n.k === 'kept' && n.fam === 'rosa'));
  assert(w.buildings.find((b) => b.kind === 'farm')!.made > 0);
});
test('nobody walks on a street that is gone, and everyone finds a way again', () => {
  const w = play(3, 'steady', 14).town, streets = Object.keys(w.streets).map(Number);
  run(w, 3000, () => {
    for (const p of w.people) if (p.doing === 'walk') assert(w.streets[p.next], 'walking on a street that is gone');
    if (w.t % 40 === 0) command(w, { do: 'pull', tiles: [streets[(w.t / 40) % streets.length]] });
    if (w.t % 200 === 0) command(w, { do: 'path', tiles: streets });
  });
  command(w, { do: 'pull', tiles: streets });
  run(w, 5);
  assert.equal(w.people.filter((p) => p.doing === 'walk' && !w.streets[p.next]).length, 0);
  assert.equal(Object.keys(w.streets).length, 0);
});
test('a path through a garden is remembered, and pulling it up gives the garden back', () => {
  const w = newTown(2), home = homes(w)[0], t = home.garden[0], n = home.garden.length;
  assert(command(w, { do: 'path', tiles: [t] }).ok);
  assert.equal(home.garden.length, n - 1);
  assert.equal(w.families[0].memory.at(-1)?.why, 'garden');
  assert(command(w, { do: 'pull', tiles: [t] }).ok);
  assert.equal(home.garden.length, n);
  assert.equal(cache(w).garden[t], home.id);
});
test('a promise kept warms them more than a yes, and a broken one hurts more than a no', () => {
  const mood = (choice: string, wait: number) => {
    const w = newTown(4); run(w, 120);
    command(w, { do: 'answer', ask: w.asks[0].id, choice }); run(w, wait);
    return w.families[0].memory.map((m) => m.n);
  };
  assert.deepEqual(mood('no', 10), [-1]);
  assert.deepEqual(mood('yes', 3100), [-3]);
});
test('a family whose last grown-up dies goes on: a relative comes by boat', () => {
  const w = newTown(6); run(w, 200);
  for (const p of members(w, 'rosa')) if (p.parents.length) w.people.splice(w.people.indexOf(p), 1); else p.dies = w.t;
  w.asks = []; for (const p of w.people) if (p.doing === 'wave') p.doing = 'in';
  run(w, 20);
  const left = members(w, 'rosa');
  assert.equal(left.length, 1);
  assert(w.diary.some((n) => n.k === 'relative' && n.who === left[0].name));
  assert.equal(w.families[0].gone, undefined);
  assert(building(w, left[0].home));
});
