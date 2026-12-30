// The four families: what they want, what they're good for, and the rule that they're only ever upset about something you can fix.
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { readFileSync } from 'node:fs';
import { REASON, TOWN } from '../src/data/family-words.ts';
import { LEADS, leads, RIVAL, type FamilyId, type Lead } from '../src/data/families.ts';
import { T } from '../src/data/tuning.ts';
import { stakes, takeBack } from '../src/sim/asks.ts';
import { blockCost, blocks } from '../src/sim/blocks.ts';
import { boatShare, estateOf, favourOf, helpFrom, highest, leader, seat, stoppedBy } from '../src/sim/estates.ts';
import { standing } from '../src/sim/feelings.ts';
import { lacks } from '../src/sim/land.ts';
import { upgradeCost } from '../src/sim/levels.ts';
import { headless } from '../src/sim/lives.ts';
import { read } from '../src/sim/save.ts';
import { family, here, type Ask, type Town } from '../src/sim/state.ts';
import { command, step } from '../src/sim/town.ts';
import { play, rule, type Mayor } from '../tools/mayors.ts';

/** Every reason a family can be upset for as things stand, and what the player does about it. A new one has to be added here with its answer. */
const FIX: Record<string, string> = {
  'miss-farm': 'build a farm', 'miss-open': 'pull something down, or move them', 'miss-jetty': 'build a jetty', 'miss-shore': 'build another jetty, or pull something down', 'miss-smithy': 'build a smithy', 'miss-mine': 'build a mine and a path to it', 'miss-mineway': 'pave the way', 'miss-noise': 'pull it down, or move them', 'miss-paving': 'pave their street', 'miss-company': 'build homes or shops nearby',
  'slight-field': 'take the favour back', 'slight-beach': 'take the favour back', 'slight-smithy': 'take the favour back, or pull the smithy down', 'slight-hush': 'take the favour back',
  hungry: 'build farms and jetties', dry: 'build a well', feud: 'build a tavern near them, or answer the feud',
};
const old = () => { const r = read(readFileSync(new URL('./fixtures/build-18-town.json', import.meta.url), 'utf8')); assert('town' in r); return r.town; };

for (const mayor of ['steady', 'yes', 'no', 'nobody'] as Mayor[]) test(`fair: whatever upsets a family is something you can fix, ${mayor} mayor`, () => {
  play(6, mayor, 40, undefined, (w) => { if (w.t % 50 === 0) for (const f of here(w)) for (const r of standing(w, f.id)) if (r.n < 0) assert(FIX[r.why] && REASON[r.why], `${f.id}: ${r.why} has no answer`); });
});
for (const [name, make] of [['a town left alone', () => play(3, 'nobody', 25).town], ['a town that said no to everything', () => play(4, 'no', 40).town], ['a town from build 18', old]] as [string, () => Town][]) test(`fair: every family can be given what it wants in ${name}, heirs included`, () => {
  const w = make(), had = new Set<FamilyId>(), all = here(w).map((f) => f.id);
  for (const f of here(w)) f.care = 3; // the hardest heirs to please
  for (let i = 0; i < 18000 && had.size < all.length; i++) {
    Object.assign(w.goods, { wood: 500, stone: 500, tools: 100, food: 5000 }); step(w);
    if (w.t % 20 === 0) rule(w, 'steady');
    for (const f of here(w)) { const s = seat(w, f.id); if (s && s.level && !lacks(w, f.want, s)) had.add(f.id); }
  }
  assert.deepEqual(all.filter((id) => !had.has(id) && family(w, id)?.gone === undefined), []);
});
test('an heir cares more or less, and never wants something else', () => {
  const w = play(4, 'steady', 30).town, seen = new Set<number>();
  for (let i = 0; i < 60; i++) for (const f of here(w)) {
    const want = f.want, kid = w.people.find((p) => p.fam === f.id && p.parents.length), parent = kid && w.people.find((p) => p.id === kid.parents[0]);
    if (!kid || !parent) continue;
    kid.born = parent.born; f.head = -1; headless(w, f.id, parent); assert.equal(f.want, want); seen.add(f.care);
  }
  assert.deepEqual([...seen].sort(), [1, 2, 3]);
});
test('each family is good for something with you, and costs you something against you', () => {
  const w = play(7, 'steady', 45).town, set = (want: Lead, side: 'with' | 'against' | 'undecided') => { leader(w, want)!.side = side; };
  w.favours = []; for (const l of Object.keys(LEADS) as Lead[]) { assert.equal(leader(w, l)?.id, LEADS[l]); set(l, 'undecided'); }
  const farm = w.buildings.find((b) => b.kind === 'farm' && estateOf(w, b) === 'rosa')!, jetty = w.buildings.find((b) => b.kind === 'jetty')!, tools = () => upgradeCost(w).tools!, try3 = <N>(want: Lead, get: () => N) => (['with', 'undecided', 'against'] as const).map((s) => { set(want, s); const n = get(); set(want, 'undecided'); return n; });
  assert.deepEqual(try3('fields', () => helpFrom(w, farm)), [1, 0, -1]);
  assert.deepEqual(try3('sea', () => helpFrom(w, jetty)), [T.seaLoad, 0, 0]);
  const [more, usual, fewer] = try3('sea', () => boatShare(w)); assert(more > usual && usual > fewer);
  const [cheap, price, dear] = try3('forge', tools); assert(cheap < price && price < dear);
  assert.deepEqual(try3('quiet', () => highest(w)), [3, 2, 1]);
});
test('three favours help the whole town, and the ask says so in the numbers the rules use', () => {
  const w = play(7, 'steady', 45).town, off = { kind: 'farm' as const, tile: 0 }, grant = (kind: 'field' | 'beach' | 'hush') => { w.favours = [{ fam: leader(w, { field: 'fields', beach: 'sea', hush: 'quiet' }[kind] as Lead)!.id, kind, tiles: [], b: 0 }]; };
  const farm = { ...w.buildings.find((b) => b.kind === 'farm')!, ...off }, block = blocks(w).find((b) => b.level < 3)!; w.favours = [];
  assert.notEqual(estateOf(w, farm), leader(w, 'fields')!.id); const load = helpFrom(w, farm), boats = boatShare(w), cost = blockCost(w, block);
  grant('field'); assert.equal(helpFrom(w, farm), load + T.fieldLoad);
  grant('beach'); assert.equal(boatShare(w), boats + T.beachBoats);
  grant('hush'); for (const [g, n] of Object.entries(blockCost(w, block))) assert(n <= Math.ceil(cost[g as 'wood']! * T.hushCheap) && n < cost[g as 'wood']!, g);
  assert.match(TOWN.field, /every farm in town brings in 1 more/); assert.match(TOWN.beach, /60% more people/); assert.match(TOWN.hush, /50% less/);
});
test('a block on an estate stops improving while its family is against you, and goes on after', () => {
  const w = play(7, 'steady', 45).town; for (const f of here(w)) f.side = 'with';
  const b = blocks(w).find((o) => estateOf(w, o) && leader(w, 'quiet')!.id !== estateOf(w, o))!, f = family(w, estateOf(w, b)!)!;
  assert.equal(stoppedBy(w, b), undefined); f.side = 'against'; assert.equal(stoppedBy(w, b), f.id); f.side = 'with'; assert.equal(stoppedBy(w, b), undefined);
});
test('a favour shows who pays before you answer; nobody is with you while a rival has one, and you can take it back', () => {
  let asked = 0;
  const w = play(7, 'steady', 45, undefined, (t) => { for (const a of t.asks) if (['field', 'beach', 'smithy', 'hush'].includes(a.kind) && a.from === t.t - 1) { asked++; const f = family(t, a.fam)!, other = leader(t, RIVAL[f.want as Lead])!; assert(stakes(t, a).some((s) => !s.up && s.who === other.id), a.kind); assert(stakes(t, a).some((s) => s.up && s.who === a.fam)); } }).town;
  assert(asked > 2, `${asked} asked`);
  w.favours = []; const ferro = leader(w, 'forge')!, conti = leader(w, 'quiet')!, ask: Ask = { id: ++w.ids, fam: ferro.id, kind: 'smithy', who: 0, tile: 0, b: seat(w, ferro.id)!.id, what: [], n: 0, from: w.t, until: w.t + 3000, other: conti.id }, n = w.buildings.length;
  conti.side = 'with'; w.asks = [ask]; Object.assign(w.goods, { wood: 500, stone: 500, metal: 100 });
  assert(command(w, { do: 'answer', ask: ask.id, choice: 'yes' }).ok); assert(favourOf(w, ferro.id)); assert.equal(w.buildings.length, n + 1);
  for (let i = 0; i < 20; i++) step(w);
  assert.notEqual(conti.side, 'with'); assert(standing(w, conti.id).some((r) => r.why === 'slight-smithy'));
  assert(takeBack(w, ferro.id)); assert.equal(w.buildings.length, n); assert(!standing(w, conti.id).some((r) => r.why.startsWith('slight')));
});
test('saying yes to everything never keeps all four; a careful mayor has three', () => {
  const share = (mayor: Mayor, want: number) => { let on = 0, all = 0; play(8, mayor, 60, undefined, (w) => { if (w.t < 18000) return; all++; if (here(w).filter((f) => leads(f.want) && f.side === 'with').length >= want) on++; }); return on / all; };
  assert.equal(share('yes', 4), 0); assert(share('steady', 3) > 0.6); assert(share('friend', 3) > 0.6);
});
