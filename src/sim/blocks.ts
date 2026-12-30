// Townsfolk and their blocks of homes. They belong to no major family: they come while there's food, water and room, and go when there isn't.
import { GROW, place, type Cost } from '../data/places.ts';
import { T } from '../data/tuning.ts';
import { roll } from './chance.ts';
import { boatShare, favour, stoppedBy } from './estates.ts';
import { hasWater, helped } from './land.ts';
import { landing, newPerson, remove, sail, leaves } from './lives.ts';
import { feast, goHome } from './people.ts';
import { afford, holds, lived, residents, seasons, secs, spend, stage, tell, tx, tz, write, type Building, type Person, type Town } from './state.ts';
import { doors, far } from './ways.ts';

export const blocks = (w: Town) => w.buildings.filter((b) => b.kind === 'block');
/** Blocks side by side are one neighbourhood */
export function neighbourhood(w: Town, b: Building) {
  const all = blocks(w), out = [b], [size] = place('block').size;
  for (const a of out) for (const o of all) if (!out.includes(o)) { const x = Math.abs(tx(o.tile) - tx(a.tile)), z = Math.abs(tz(o.tile) - tz(a.tile)); if ((x === size && z < size) || (z === size && x < size)) out.push(o); }
  return out;
}
/** Too little in store for the town to take more people */
export const foodShort = (w: Town) => w.lean;
/** Lean times start when the store runs low and end only once it has filled again, so they don't come and go every moment */
export function taste(w: Town) { w.lean = w.goods.food < inStore(w, w.lean ? T.easeFood : T.settleFood); }
/** What the town wants in store at so much a person. A small town lives closer to the edge, or its first minutes would be spent waiting. */
const inStore = (w: Town, each: number) => Math.ceil(w.people.length * each * Math.min(1, w.people.length / T.smallTown) ** T.smallEase);
/** The food in store that ends a lean time */
export const enoughFood = (w: Town) => inStore(w, T.easeFood);
export type Trouble = '' | 'path' | 'food' | 'water';
/** The one thing holding a block back, worst first. It shows over the block and in its panel. */
export function trouble(w: Town, b: Building): Trouble {
  if (!doors(w, b).length || !w.buildings.some((o) => place(o.kind).hands && far(w, b, o) < Infinity)) return 'path';
  const all = residents(w, b);
  if (all.some((p) => p.hunger >= 3) || (all.length < holds(b) && foodShort(w))) return 'food';
  return hasWater(w, b) ? '' : 'water';
}
export const blockCost = (w: Town, b: Building): Cost => Object.fromEntries(Object.entries(GROW[b.level]).map(([g, n]) => [g, Math.ceil(n * T.blockGrow * (favour(w, 'hush') ? T.hushCheap : 1) * (helped(w, 'carpenter', b) ? 0.5 : 1))]));
/** People improve their own block, a stage at a time, once it's nearly full. Without water it stays as tents. */
export function growBlocks(w: Town) {
  if (foodShort(w)) return; // better homes eat more, so nobody builds one the town can't feed
  for (const b of blocks(w)) {
    if (b.level >= 3 || stoppedBy(w, b) || seasons(w.t - b.grew) < T.growEvery * (helped(w, 'carpenter', b) ? 0.5 : 1) || !hasWater(w, b)) continue;
    const all = residents(w, b), cost = blockCost(w, b);
    if (all.length < holds(b) * 0.75 || all.some((p) => p.hunger > 2) || !afford(w, cost, leaves(b))) continue;
    spend(w, cost); b.level++; b.grew = w.t;
    tell(w, { k: 'home-block', b: b.id });
  }
}

/** One boat at a time: a hungry household leaves, or a new one comes ashore. So a town short of food thins out slowly and never empties. */
export function boats(w: Town) {
  if (w.t < w.nextBoat) return;
  w.nextBoat = w.t + secs(T.boatEvery);
  const had = (p: Person, meals: number) => p.hunger >= meals && stage(w, p) !== 'child' && p.doing !== 'wave', tired = w.people.find((p) => !p.fam && had(p, T.giveUp));
  if (tired) {
    w.nextBoat = w.t + secs(T.leaveEvery); // slower than they come, so there's time to put it right
    for (const p of [tired, ...w.people.filter((o) => o.id === tired.partner || (o.parents.includes(tired.id) && stage(w, o) === 'child'))]) remove(w, p);
    tell(w, { k: 'townsfolk-out', tile: landing(w) });
    if (!w.diary.some((n) => n.k === 'short' && seasons(w.t - n.t) < 1)) write(w, { k: 'short', big: true });
    return;
  }
  const kin = w.people.find((p) => p.fam && had(p, T.giveUp * 2)); // a major family holds out twice as long; its last grown-up is replaced by a relative
  if (kin) return sail(w, kin, 'hungry');
  if (foodShort(w)) return;
  let b: Building | undefined, room = 0;
  for (const o of blocks(w)) { const free = holds(o) - residents(w, o).length; if (free > room && trouble(w, o) !== 'path') { b = o; room = free; } }
  if (!b) return;
  const n = Math.min(room, Math.max(1, Math.floor((2 + roll(w.luck) * 3) * feast(w) * boatShare(w)))), shore = landing(w), grown: Person[] = [];
  for (let i = 0; i < n; i++) {
    const p = i < 2 ? newPerson(w, undefined, b.id, 0.25 + roll(w.luck) * 0.3) : newPerson(w, undefined, b.id, roll(w.luck) * 0.14, grown.map((o) => o.id));
    if (i < 2) grown.push(p);
    p.x = tx(shore) + roll(w.luck) * 2; p.z = tz(shore) + 1; goHome(w, p);
  }
  if (grown.length === 2) { grown[0].partner = grown[1].id; grown[1].partner = grown[0].id; }
  tell(w, { k: 'townsfolk-in', tile: shore });
}
/** Townsfolk marry each other, with nobody asked. One moves in with the other where there's room. */
export function pairUp(w: Town) {
  const free = w.people.filter((p) => !p.fam && !p.partner && lived(w, p) >= 0.28 && lived(w, p) < 0.6);
  while (free.length > 1) {
    const p = free.shift()!, i = free.findIndex((o) => Math.abs(lived(w, o) - lived(w, p)) < 0.25 && !(o.parents.length && o.parents[0] === p.parents[0]));
    if (i < 0 || roll(w.luck) > T.match * 2) continue;
    const q = free[i], at = (o: Person) => w.buildings.find((b) => b.id === o.home), roomy = [p, q].find((o) => { const b = at(o); return b && residents(w, b).length < holds(b); });
    if (p.home !== q.home && !roomy) continue;
    free.splice(i, 1); p.partner = q.id; q.partner = p.id;
    if (roomy && p.home !== q.home) { const goes = roomy === p ? q : p; goes.home = roomy.home; goes.job = 0; goHome(w, goes); }
  }
}
