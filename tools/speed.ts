// How long one step of the rules takes at 100, 200 and 400 people: node --experimental-strip-types tools/speed.ts
// The game runs 10 steps a second at normal speed and 30 at the fastest, inside a frame of about 16 ms.
import { step } from '../src/sim/town.ts';
import { newTown } from '../src/sim/town.ts';
import { rule } from './mayors.ts';
const w = newTown(1);
for (const goal of [40, 100, 200, 400]) {
  while (w.people.length < goal && w.t < 200000) { w.nextBoat = Math.min(w.nextBoat, w.t + 20); for (const g of ['food', 'wood', 'stone', 'metal', 'tools'] as const) w.goods[g] = 5000; step(w); if (w.t % 20 === 0) rule(w, 'steady'); }
  const all: number[] = [];
  for (let i = 0; i < 1500; i++) { const at = performance.now(); step(w); all.push(performance.now() - at); }
  all.sort((a, b) => a - b);
  console.log(`${w.people.length} people, ${w.buildings.length} buildings: ${(all.reduce((a, b) => a + b) / all.length).toFixed(3)} ms a step, slowest ${all.at(-1)!.toFixed(1)} ms, 1 in 100 over ${all[1485].toFixed(1)} ms`);
}
