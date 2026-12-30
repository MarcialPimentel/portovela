// Arriving, building homes, marrying, being born, growing old, handing over, leaving.
import { FAMILIES, FIRST_NAMES, LEADS, leads, type FamilyId, type Lead, type Want } from '../data/families.ts';
import { GROW, type Cost, type Kind } from '../data/places.ts';
import { seasonSteps, T } from '../data/tuning.ts';
import { pick, roll } from './chance.ts';
import { leader } from './estates.ts';
import { findSpot, freeAround, hasWater, helped, plotLacks, upsets } from './land.ts';
import { goHome, goIn } from './people.ts';
import { afford, apart, at, building, centre, changed, family, here, holds, homes, inSeasons, lived, members, newId, residents, seasons, secs, spend, stage, tell, write, type Building, type Person, type Town } from './state.ts';

export const landing = (w: Town) => { const { x, z, rows } = w.land, i = 27; return at(x + i, z + rows.findIndex((r) => r[i] === '.')); };
export function newPerson(w: Town, fam: FamilyId | undefined, home: number, age: number, parents: number[] = []): Person {
  const used = new Set(w.people.map((p) => p.name)), free = FIRST_NAMES.filter((n) => !used.has(n)), born = w.t - Math.round(age * T.life * seasonSteps());
  const p: Person = {
    id: newId(w), name: pick(w.luck, free.length ? free : FIRST_NAMES), ...(fam ? { fam } : {}), born, dies: born + Math.round(T.life * seasonSteps() * (0.92 + roll(w.luck) * 0.2)), parents, partner: 0, home, job: 0,
    x: 0, z: 0, doing: 'in', inside: home, goal: 0, next: -1, then: '', until: w.t + secs(2), carry: '', load: 0, meal: w.t + secs(T.meal * (0.5 + roll(w.luck))), hunger: 0,
  };
  goIn(w, p, building(w, home));
  w.people.push(p);
  return p;
}
export function put(w: Town, kind: Kind, tile: number, fam?: FamilyId): Building {
  const b: Building = { id: newId(w), kind, tile, level: 0, garden: [], lost: [], grew: w.t, work: 0, made: 0 };
  if (fam) b.fam = fam;
  w.buildings.push(b);
  changed(w);
  if (kind === 'home') { b.garden = freeAround(w, tile).filter((_, i) => i % 2 === 0 || i > 8).slice(0, 6); changed(w); }
  return b;
}
const pitch = (w: Town, home: Building, tile: number) => { home.tile = tile; home.garden = []; home.lost = []; changed(w); home.garden = freeAround(w, tile).filter((_, i) => i % 2 === 0 || i > 8).slice(0, 6); changed(w); };
/** The family whose boat is waiting comes ashore and pitches its tent where you chose */
export function arrive(w: Town, tile: number) {
  const { id, want } = w.landed!, shore = landing(w), home = put(w, 'home', tile, id), lives = here(w).length;
  w.landed = null;
  const a = newPerson(w, id, home.id, T.arriveAge + roll(w.luck) * 0.08), b = newPerson(w, id, home.id, T.arriveAge + roll(w.luck) * 0.12);
  a.partner = b.id; b.partner = a.id;
  const kids = [newPerson(w, id, home.id, 0.09 + roll(w.luck) * 0.1, [a.id, b.id])];
  if (lives) kids.push(newPerson(w, id, home.id, 0.2 + roll(w.luck) * 0.08, [a.id, b.id]));
  for (const p of [a, b, ...kids]) { p.x = shore % 256 + roll(w.luck) * 2; p.z = Math.floor(shore / 256) + 1; goHome(w, p); }
  if (!w.families.length) w.nextAsk = w.t + secs(100);
  w.families.push({ id, want, care: 2, came: w.t, head: a.id, memory: [], side: 'undecided', bad: 0, warned: false, lastAsk: w.t, asked: 0 });
  w.nextFamily = inSeasons(w, w.families.length === 1 ? 1 : T.arriveEvery);
  write(w, { k: 'arrive', fam: id, who: a.name, also: b.name, b: home.id, tile: shore, big: true });
}
/** The first family's home and garden move to another plot. Whatever a place can't give, another can. */
export function resettle(w: Town, home: Building, tile: number) {
  pitch(w, home, tile);
  for (const p of residents(w, home)) if (p.inside === home.id) Object.assign(p, centre(home));
  write(w, { k: 'resettled', fam: home.fam, b: home.id, big: true });
}
/** Good ground for a family: what it wants can be had there, near the village but not on top of anybody. For stand-in mayors and the title picture. */
export function goodPlot(w: Town, want: Want, moving?: Building) {
  const others = homes(w).filter((b) => b !== moving), by = { kind: 'home' as const, tile: landing(w) - 256 * (want === 'sea' ? 4 : 8) + (want === 'quiet' ? 6 : want === 'fields' ? -5 : 0) };
  return findSpot(w, 'home', { by, garden: 5, ok: (t) => !plotLacks(w, want, t) && others.every((b) => apart(b, { kind: 'home', tile: t }) > 5) });
}

/** What a home leaves in the stores when it grows: enough for you to build with. A tent may take nearly all of it. */
export const leaves = (b: Building) => (b.level ? T.spare : 5);
/** What a home's next stage costs. A carpenter nearby halves it */
export const growCost = (w: Town, b: Building): Cost => Object.fromEntries(Object.entries(GROW[b.level]).map(([g, n]) => [g, Math.ceil(n * (helped(w, 'carpenter', b) ? 0.5 : 1))]));
/** Homes go up by themselves. A tent becomes a cottage on the best ground by a street; later stages need open ground, wood and water. */
export function growHomes(w: Town) {
  for (const b of homes(w)) {
    const all = residents(w, b), quick = helped(w, 'carpenter', b) ? 0.5 : 1;
    if (!all.length || all.some((p) => p.hunger > 2)) continue;
    split(w, b, all);
    if (b.level >= 3 || seasons(w.t - b.grew) < (b.level ? T.growEvery : 0.25) * quick) continue;
    const cost = growCost(w, b);
    if (!afford(w, cost, leaves(b))) continue;
    if (b.level === 0) {
      if (!touches(w, b)) continue; // it stands on the plot you chose, and waits there for a path
    } else if (b.garden.length < T.garden * (b.level + 1) || (b.level === 1 && !hasWater(w, b))) continue;
    spend(w, cost); b.level++; b.grew = w.t;
    write(w, { k: `home-${b.level}`, fam: b.fam, b: b.id, big: b.level === 1 || b.level === 3 ? true : undefined });
  }
}
const touches = (w: Town, b: Building) => { const [x, z] = [b.tile % 256, Math.floor(b.tile / 256)]; for (let i = 0; i < 2; i++) if (w.streets[at(x + i, z - 1)] || w.streets[at(x + i, z + 2)] || w.streets[at(x - 1, z + i)] || w.streets[at(x + 2, z + i)]) return true; return false; };
/** A young couple in a full house, or in someone else's, puts up a tent of their own */
function split(w: Town, b: Building, all: Person[]) {
  const pairs = all.filter((p) => p.partner && p.id < p.partner && all.some((q) => q.id === p.partner));
  if (pairs.length < 2 && !(all.length > holds(b) && b.level > 1 && pairs.length)) return;
  if (pairs.length < 2 || w.goods.wood < 8) return;
  const p = pairs.sort((x, y) => y.born - x.born)[0], fam = p.fam!, spot = findSpot(w, 'home', { by: b, street: true, ok: (t) => !upsets(w, 'home', t).length });
  if (!spot) return;
  w.goods.wood -= 8;
  const home = put(w, 'home', spot, fam), q = w.people.find((o) => o.id === p.partner)!;
  for (const m of all) if (m === p || m === q || (m.parents.includes(p.id) && stage(w, m) === 'child')) m.home = home.id;
  write(w, { k: 'own-home', fam, who: p.name, also: q.name, b: home.id, big: true });
}

/** `who` joins the other's family and house */
export function marry(w: Town, stays: Person, goes: Person, how: 'blessed' | 'eloped' | 'joined' | 'met') {
  const from = goes.fam!, to = stays.fam!;
  stays.partner = goes.id; goes.partner = stays.id;
  goes.fam = to; goes.home = stays.home; goes.job = 0;
  if (goes.doing !== 'wave') goHome(w, goes);
  if (!w.ties.some(([a, b]) => (a === from && b === to) || (a === to && b === from))) w.ties.push([from, to]);
  w.feuds = w.feuds.filter((f) => !((f.a === from && f.b === to) || (f.a === to && f.b === from)));
  write(w, { k: `wed-${how}`, fam: to, other: from, who: stays.name, also: goes.name, b: stays.home, big: true });
  headless(w, from);
}
export const single = (w: Town, p: Person) => !p.partner && (stage(w, p) === 'grown' || (stage(w, p) === 'young' && lived(w, p) > 0.24));
/** People meet by themselves too, sooner near a tavern. If nobody here suits, someone arrives from down the coast. */
export function matches(w: Town) {
  for (const p of [...w.people]) {
    const home = building(w, p.home);
    if (!p.fam || !home || !single(w, p) || lived(w, p) < 0.28 || lived(w, p) > 0.6 || p.doing === 'wave' || w.asks.some((a) => a.who === p.id || a.otherWho === p.id)) continue;
    if (roll(w.luck) > T.match * (helped(w, 'tavern', home) ? 2 : 1)) continue;
    const q = w.people.find((o) => o.fam && o.fam !== p.fam && single(w, o) && o.doing !== 'wave' && Math.abs(lived(w, o) - lived(w, p)) < 0.25 && !w.feuds.some((f) => (f.a === p.fam && f.b === o.fam) || (f.b === p.fam && f.a === o.fam)) && !w.asks.some((a) => a.who === o.id || a.otherWho === o.id));
    if (q) { if (members(w, p.fam).length > members(w, q.fam!).length) marry(w, q, p, 'met'); else marry(w, p, q, 'met'); continue; }
    const c = newPerson(w, p.fam, p.home, Math.max(0.24, lived(w, p) - 0.03)), shore = landing(w);
    c.partner = p.id; p.partner = c.id; c.x = shore % 256; c.z = Math.floor(shore / 256) + 1; goHome(w, c);
    write(w, { k: 'wed-away', fam: p.fam, who: p.name, also: c.name, b: p.home, tile: shore, big: true });
  }
}
export function births(w: Town) {
  for (const p of [...w.people]) {
    const q = w.people.find((o) => o.id === p.partner), home = building(w, p.home);
    if (!q || q.id < p.id || !home || q.home !== p.home || lived(w, p) > 0.66 || lived(w, q) > 0.66) continue;
    if (residents(w, home).length >= holds(home) || w.goods.food < w.people.length * 2) continue;
    if (roll(w.luck) > T.birth) continue;
    const c = newPerson(w, p.fam, p.home, 0, [p.id, q.id]);
    if (p.fam) write(w, { k: 'birth', fam: p.fam, who: c.name, also: p.name, what: q.name, b: home.id, big: true });
  }
}
export function remove(w: Town, p: Person) {
  w.people.splice(w.people.indexOf(p), 1);
  if (p.fam) w.dead.push({ id: p.id, name: p.name, fam: p.fam, parents: p.parents, partner: p.partner, born: p.born, died: w.t });
  const q = w.people.find((o) => o.id === p.partner);
  if (q) q.partner = 0;
}
export function deaths(w: Town) {
  for (const p of [...w.people]) {
    if (w.t < p.dies || p.doing === 'wave') continue;
    remove(w, p);
    if (!p.fam) continue;
    const led = family(w, p.fam)?.head === p.id;
    write(w, { k: 'death', fam: p.fam, who: p.name, b: p.home, big: true });
    headless(w, p.fam, led ? p : undefined);
  }
}
/** Someone must lead every family. A child takes over and may care about something else; with nobody left, a relative comes by boat. */
export function headless(w: Town, id: FamilyId, after?: Person) {
  const f = family(w, id);
  if (!f || f.gone !== undefined || w.people.some((p) => p.id === f.head && p.fam === id)) return;
  const able = members(w, id).filter((p) => stage(w, p) !== 'child').sort((a, b) => a.born - b.born), heir = (after && able.find((p) => p.parents.includes(after.id))) ?? able[0];
  if (heir) {
    f.head = heir.id;
    const child = !!after && heir.parents.includes(after.id);
    write(w, { k: child ? 'heir' : 'head', fam: id, who: heir.name, also: after?.name, b: heir.home, big: child || undefined });
    if (child && roll(w.luck) < 0.5) { f.care = pick(w.luck, [1, 2, 3].filter((n) => n !== f.care)); write(w, { k: f.care > 2 ? 'cares-more' : f.care < 2 ? 'cares-less' : 'cares', fam: id, who: heir.name, what: f.want, b: heir.home, big: true }); } // more or less, but never something else
    return;
  }
  const home = homes(w, id)[0] ?? w.buildings.find((b) => b.kind === 'home' && b.fam === id);
  if (!home) return;
  const r = newPerson(w, id, home.id, T.arriveAge), shore = landing(w);
  r.x = shore % 256; r.z = Math.floor(shore / 256) + 1; goHome(w, r);
  f.head = r.id;
  for (const p of members(w, id)) if (!building(w, p.home)) p.home = home.id;
  write(w, { k: 'relative', fam: id, who: r.name, also: after?.name, b: home.id, tile: shore, big: true });
}
export function sail(w: Town, p: Person, why: string, ask?: string) {
  const id = p.fam!;
  remove(w, p);
  write(w, { k: 'sail', fam: id, who: p.name, why, what: ask, tile: landing(w), big: true });
  headless(w, id);
}
/** A family against you for several seasons warns you, then leaves for good, but only when another is waiting to come */
export function goodbyes(w: Town) {
  for (const f of here(w)) {
    if (f.side !== 'against') { f.bad = 0; continue; }
    f.bad++;
    if (f.bad >= T.warn + T.leave && f.warned && w.waiting.length) {
      const own = members(w, f.id);
      write(w, { k: 'family-gone', fam: f.id, why: [...f.memory].reverse().find((m) => m.n < 0)?.why ?? 'unhappy', tile: landing(w), big: true });
      for (const p of own) remove(w, p);
      for (const b of w.buildings) if (b.fam === f.id) b.shut = true;
      w.asks = w.asks.filter((a) => a.fam !== f.id && a.other !== f.id);
      w.feuds = w.feuds.filter((e) => e.a !== f.id && e.b !== f.id);
      w.reactions = w.reactions.filter((r) => r.fam !== f.id);
      w.favours = w.favours.filter((o) => o.fam !== f.id);
      f.gone = w.t; w.nextFamily = Math.max(w.t, inSeasons(w, T.newFamily));
      changed(w); tell(w, { k: 'shutters', fam: f.id });
    } else if (f.bad >= T.warn && !f.warned) { f.warned = true; write(w, { k: 'warning', fam: f.id, b: homes(w, f.id)[0]?.id, big: true }); }
  }
}
/** A family's boat comes in and waits, for as long as you like, until you choose its plot */
export function newcomers(w: Town) {
  if (w.landed || w.t < w.nextFamily || !w.waiting.length || here(w).filter((f) => leads(f.want)).length >= T.families) return;
  const id = w.waiting.shift()!, want = FAMILIES[id].want ?? (Object.keys(LEADS) as Lead[]).find((l) => !leader(w, l) && !w.waiting.includes(LEADS[l])) ?? 'busy'; // a spare family takes up what's missing
  w.landed = { id, want };
  write(w, { k: 'landed', fam: id, tile: landing(w) });
}
