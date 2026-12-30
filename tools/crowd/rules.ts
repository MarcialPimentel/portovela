// Crowd test 1: the rules alone, no screen. npm run crowd:rules
import assert from 'node:assert/strict';
import { BUSY, DRAG, Town } from './town.ts';

const at = (list: number[], share: number) => list[Math.min(list.length - 1, Math.floor(list.length * share))];
function run(people: number, steps: number, drag = false) {
  const town = new Town(people), times: number[] = [];
  for (let i = 0; i < 300; i++) town.step(); // ten seconds at top speed to warm up
  for (let i = 0; i < steps; i++) {
    const t = performance.now(), k = i % 1000;
    if (drag && k < 30) { if (k < DRAG.length) town.addStreet(DRAG[k]); town.removeStreet(BUSY[k]); }
    if (drag && k >= 500 && k < 530) { if (k - 500 < DRAG.length) town.removeStreet(DRAG[k - 500]); town.addStreet(BUSY[k - 500]); }
    if (drag && k === 499) assert(town.ways.fresh(), 'every way is found again well before the street comes back');
    town.step();
    times.push(performance.now() - t);
    if (drag) { assert.equal(town.lost(), 0, 'somebody is on a street that is gone'); assert(town.stuck.every((s) => s < 150), 'somebody is stuck'); }
  }
  times.sort((a, b) => a - b);
  const out = { people, drag, average: times.reduce((a, b) => a + b, 0) / steps, p99: at(times, 0.99), worst: times.at(-1)! };
  console.log(JSON.stringify(out, (_, v) => (typeof v === 'number' ? Math.round(v * 1000) / 1000 : v)));
  return { ...out, town };
}

const a = new Town(200), b = new Town(200);
for (let i = 0; i < 500; i++) { a.step(); b.step(); }
assert.deepEqual(a.x, b.x, 'the same seed gives the same town');
const arrived = new Set<number>(), t = new Town(1000);
for (let i = 0; i < 5000; i++) { t.step(); t.act.forEach((v, p) => { if (v === 3) arrived.add(p); }); }
assert(arrived.size > 990, `only ${arrived.size} of 1,000 ever got to work`);

const runs = [1, 2, 3].map(() => run(1000, 10_000)).sort((x, y) => x.average - y.average), mid = runs[1];
run(1000, 10_000, true);
run(1500, 10_000);
run(2000, 10_000);
const pass = mid.average <= 0.5 && mid.p99 < 3 && mid.worst <= 8, fail = mid.average > 2 || mid.worst > 16;
console.log(`Test 1: ${pass ? 'PASS' : fail ? 'FAIL' : 'in between'}`);
