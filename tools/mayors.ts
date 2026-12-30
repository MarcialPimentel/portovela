// Stand-in mayors: simple programs that play a town with no screen (docs/test-bed.md). They're not people.
import { place, type Kind } from '../src/data/places.ts';
import { seasonSteps } from '../src/data/tuning.ts';
import { choices } from '../src/sim/asks.ts';
import { around, beside, blocked, findSite, findSpot, ground, hasWater } from '../src/sim/land.ts';
import { blocks, foodShort, trouble } from '../src/sim/blocks.ts';
import { afford, apart, cache, dwellings, hands, holds, homes, residents, stage, W, type Building, type Town } from '../src/sim/state.ts';
import { locked, upgradable, upgradeCost } from '../src/sim/levels.ts';
import { need, workers } from '../src/sim/people.ts';
import { command, newTown, step, type Command } from '../src/sim/town.ts';
import { far } from '../src/sim/ways.ts';

export type Mayor = 'steady' | 'yes' | 'no' | 'nobody' | 'spender' | 'sorry' | 'famine'; // famine: steady for 40 minutes, then loses all its farms but one and never builds another
const open = (w: Town, t: number) => ',.T'.includes(ground(w, t) || '~') && !cache(w).room[t];
/** The cheapest new path between two buildings: uses streets already there, goes round gardens if it can */
export function join(w: Town, a: Building, b: Building) {
  const cost = new Map<number, number>(), from = new Map<number, number>(), rounds: number[][] = [], goal = new Set(around(b.kind, b.tile, 1).filter((t) => beside(b.kind, b.tile, t)));
  const reach = (t: number, d: number, f: number) => { if (open(w, t) && (cost.get(t) ?? Infinity) > d) { cost.set(t, d); from.set(t, f); (rounds[d] ??= []).push(t); } };
  const price = (t: number) => (w.streets[t] ? 1 : cache(w).garden[t] ? 60 : 8);
  for (const t of around(a.kind, a.tile, 1)) if (beside(a.kind, a.tile, t)) reach(t, price(t), -1);
  for (let d = 0; d < rounds.length; d++) for (const t of rounds[d] ?? []) if (cost.get(t) === d) {
    if (goal.has(t)) { const out: number[] = []; for (let k = t; k >= 0; k = from.get(k)!) if (!w.streets[k]) out.push(k); return out; }
    for (const s of [-W, -1, 1, W]) reach(t + s, d + price(t + s), t);
  }
  return [];
}
const has = (w: Town, k: Kind) => w.buildings.filter((b) => b.kind === k).length;
type Act = (c: Command) => boolean;
function build(w: Town, kind: Kind, by: Building, act: Act) {
  if (!afford(w, place(kind).cost, 14)) return false; // leaves wood for the path to it
  const tile = place(kind).group === 'work' || kind === 'church' || kind === 'block' ? findSite(w, kind, by) : findSpot(w, kind, { by, street: true });
  return !!tile && !blocked(w, kind, tile) && act({ do: 'place', kind, tile });
}
/** One look round the town. `act` lets the hidden playthrough do the same things with a mouse. */
export function rule(w: Town, mayor: Mayor, act: Act = (c) => command(w, c).ok) {
  const home = homes(w)[0];
  if (!home) return;
  const angry = mayor === 'sorry' && w.t < seasonSteps() * 9;
  for (const a of [...w.asks]) {
    if (mayor === 'nobody') break;
    if (w.t - a.from < 80) continue;
    const c = choices(w, a), yes = c.find((o) => o.id.startsWith('yes') && o.ok);
    if (mayor === 'no' || angry) act({ do: 'answer', ask: a.id, choice: 'no' });
    else if (yes) act({ do: 'answer', ask: a.id, choice: yes.id });
    else if (!a.promised && c.some((o) => o.id === 'later')) act({ do: 'answer', ask: a.id, choice: 'later' });
  }
  if (mayor === 'spender' && w.t < seasonSteps() * 2) { // every plank into paths that lead nowhere
    const row = Array.from({ length: 40 }, (_, i) => home.tile - 6 * W - 20 + i).filter((t) => !w.streets[t]);
    if (row.length) act({ do: 'path', tiles: row });
    return;
  }
  const people = w.people.length, room = blocks(w).reduce((n, b) => n + holds(b) - residents(w, b).length, 0);
  // when people have no work: another place that makes what the town is shortest of
  const full = (k: Kind) => w.buildings.filter((b) => b.kind === k).every((b) => workers(w, b) >= hands(b)), idle = w.people.filter((p) => !p.job && stage(w, p) !== 'child').length;
  const more = foodShort(w) && people > 9 && full('farm') ? 'farm' : idle > 2 ? (['farm', 'lumber', 'quarry', 'mine', 'smithy'] as Kind[]).filter((k) => has(w, k) && full(k)).sort((a, b) => need(w, place(b).makes!) - need(w, place(a).makes!))[0] : undefined;
  const wanted: [Kind, number][] = [['farm', 1], ['lumber', 1], ['farm', people > 9 ? 2 : 1], ['quarry', people > 5 ? 1 : 0], ['block', room < 4 && !foodShort(w) ? blocks(w).length + 1 : 0], ['mine', people > 10 ? 1 : 0], ['smithy', people > 10 ? 1 : 0], ['church', locked(w, 'church') ? 0 : 1], ...(more ? [[more, has(w, more) + 1] as [Kind, number]] : []), ...(locked(w, 'store') ? [] : ([['bakery', Math.floor(people / 30)], ['store', Math.floor(people / 40)], ['carpenter', Math.floor(people / 60)], ['tavern', Math.floor(people / 60)]] as [Kind, number][]))];
  if (mayor === 'famine' && w.t > 24000) { const farms = w.buildings.filter((b) => b.kind === 'farm').slice(1); if (farms.length) act({ do: 'pull', tiles: farms.map((b) => b.tile) }); for (const o of wanted) if (o[0] === 'farm') o[1] = 0; }
  const dry = [...homes(w).filter((h) => h.level > 0 && !hasWater(w, h)), ...blocks(w).filter((b) => trouble(w, b) === 'water')][0];
  // join every home to every place it can't walk to. Two streets that touch the same building aren't joined: nobody walks through it
  const hub = w.buildings.find((b) => b.kind === 'farm') ?? home, pairs = [...w.buildings.filter((b) => b !== hub && !b.shut).map((b) => [b, hub]), ...dwellings(w).flatMap((h) => w.buildings.filter((b) => b.kind !== 'home').map((b) => [h, b]))];
  const cut = pairs.filter(([a, b]) => far(w, a, b) === Infinity); // the first, and one more in turn in case the first can't be joined
  for (const [a, b] of cut.length ? [cut[0], cut[(w.t / 20) % cut.length | 0]] : []) { const t = join(w, a, b); if (t.length) { if (w.goods.wood >= t.length) act({ do: 'path', tiles: t }); break; } }
  // what it can't pay for, or has no ground for, waits while the next thing is tried
  for (const [k, n] of wanted) if (has(w, k) < n && (build(w, k, home, act) || !afford(w, place(k).cost, 14))) break;
  const best = locked(w, 'upgrade') || !afford(w, upgradeCost(w)) ? undefined : w.buildings.filter((b) => upgradable(b) && workers(w, b) >= hands(b)).sort((a, b) => need(w, place(b.kind).makes!) - need(w, place(a.kind).makes!))[0];
  if (best) act({ do: 'upgrade', b: best.id });
  if (dry && w.buildings.every((b) => b.kind !== 'well' || apart(b, dry) > 4)) build(w, 'well', dry, act);
}
export type Report = { town: Town; church: number; heir: number; asks: number; gap: number; most: number; kinds: Record<string, number>; reacted: number; refused: number; gone: number; left: number; hungry: number };
/** Plays a town for so many minutes at normal speed */
export function play(seed: number, mayor: Mayor, minutes: number, w = newTown(seed), each?: (w: Town) => void): Report {
  const end = w.t + minutes * 600, r = { town: w, church: 0, heir: 0, asks: 0, gap: 0, most: 0, kinds: {} as Record<string, number>, reacted: 0, refused: 0, gone: 0, left: 0, hungry: 0 };
  let last = w.t;
  while (w.t < end) {
    step(w);
    if (w.t % 20 === 0) rule(w, mayor);
    r.most = Math.max(r.most, w.asks.filter((a) => !a.promised).length);
    if (w.goods.food < 1) r.hungry++;
    for (const n of cache(w).news.splice(0)) {
      if (n.k === 'ask') { r.asks++; r.gap = Math.max(r.gap, w.t - last); last = w.t; const k = w.asks[w.asks.length - 1]?.kind ?? '?'; r.kinds[k] = (r.kinds[k] ?? 0) + 1; }
      if (['no', 'broken', 'silent'].includes(n.k)) r.refused++;
      if (['elsewhere', 'moved', 'wed-joined', 'wed-eloped', 'grumble'].includes(n.k)) r.reacted++;
      if (n.k === 'sail') r.left++;
      if (n.k === 'heir' && !r.heir) r.heir = w.t / 600;
      if (n.k === 'family-gone') r.gone++;
      if (n.k === 'church') r.church = w.t / 600;
    }
    each?.(w);
  }
  return r;
}
