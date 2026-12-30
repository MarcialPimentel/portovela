// They ask, you answer. A family picks who, where and when; you pick what, or say not yet, or no. Then they act on it.
import { leads, type FamilyId } from '../data/families.ts';
import { place, SHOPS, type Cost, type Kind } from '../data/places.ts';
import { T } from '../data/tuning.ts';
import { pick, roll } from './chance.ts';
import { favourOf, rival, seat, tradeFor } from './estates.ts';
import { mood, remember } from './feelings.ts';
import { allTiles, findSite, findSpot, freeAround, ground, hasWater, helped, upsets } from './land.ts';
import { locked } from './levels.ts';
import { marry, put, sail, single } from './lives.ts';
import { goHome, stroll, workers } from './people.ts';
import { afford, apart, building, cache, changed, doorsteps, dwellings, family, footprint, hands, here, homes, inSeasons, isShop, lived, members, newId, seasons, secs, spend, stage, W, write, type Ask, type Building, type Favour, type Person, type Reaction, type Town } from './state.ts';
import { dirtOn, doors, far } from './ways.ts';

type Draft = Pick<Ask, 'kind' | 'tile' | 'b' | 'what' | 'n'> & { who?: number; other?: FamilyId; otherWho?: number; weight: number };
const FOOD_FOR_A_FEAST = 8;
const adults = (w: Town, id: FamilyId) => members(w, id).filter((p) => stage(w, p) !== 'child');
const tied = (w: Town, a: FamilyId, b: FamilyId) => w.ties.some(([x, y]) => (x === a && y === b) || (x === b && y === a));
const feuding = (w: Town, a: FamilyId, b: FamilyId) => w.feuds.some((f) => (f.a === a && f.b === b) || (f.a === b && f.b === a));

/** The unpaved tiles from a home to a member's work */
function dirtWay(w: Town, home: Building) {
  const works = family(w, home.fam!)?.want === 'forge' ? w.buildings.filter((b) => b.kind === 'mine') : members(w, home.fam!).map((p) => building(w, p.job)), job = works.find((b) => b && b.id !== home.id && far(w, home, b) < Infinity);
  return job ? dirtOn(w, home, job).slice(0, works[0]?.kind === 'mine' ? 40 : 10) : [];
}
/** Lost garden tiles whose street can go without cutting anyone off: without them, one piece of street must still serve every building the whole did */
function mendable(w: Town, b: Building) {
  const back = b.lost.filter((t) => w.streets[t]), room = cache(w).room, sides = [-W, -1, 1, W];
  const piece = (from: number, without: number[]) => { const out = new Set([from]); for (const t of out) for (const s of sides) if (w.streets[t + s] && !without.includes(t + s)) out.add(t + s); return out; };
  const served = (tiles: Set<number>) => { const out = new Set<number>(); for (const t of tiles) for (const s of sides) if (room[t + s]) out.add(room[t + s]); return out; };
  for (const t of back) {
    const whole = piece(t, []), all = [...served(whole)], seen = new Set(back);
    let same = !all.length;
    for (const o of whole) if (!same && !seen.has(o)) { const p = piece(o, back), s = served(p); for (const q of p) seen.add(q); same = all.every((id) => s.has(id)); }
    if (!same) return [];
  }
  return back;
}
function drafts(w: Town, id: FamilyId): Draft[] {
  const home = seat(w, id), f = family(w, id)!, out: Draft[] = [], shopsHere = w.buildings.filter((b) => isShop(b.kind) && !b.shut);
  if (!home) return out;
  const grownUps = adults(w, id), trade = tradeFor(f);
  if (!locked(w, 'store') && grownUps.length >= 3 && home.level > 0 && here(w).length > 1 && !shopsHere.some((b) => b.fam === id)) {
    const lacking = SHOPS.filter((s) => !shopsHere.some((b) => b.kind === s && apart(b, home) <= T.reach));
    const first = lacking.filter((s) => trade.includes(s)), rest = lacking.filter((s) => !first.includes(s)).sort((a, b) => shopsHere.filter((x) => x.kind === a).length - shopsHere.filter((x) => x.kind === b).length);
    const what = [...first, ...rest].slice(0, 2), tile = what.length > 1 ? findSpot(w, 'store', { by: home, street: true }) : 0;
    if (tile) out.push({ kind: 'shop', tile, b: home.id, what, n: doorsteps(dwellings(w).filter((b) => apart(b, { kind: 'store', tile }) <= T.reach)), weight: 3 });
  }
  const small = homes(w, id).find((b) => b.level > 0 && b.level < 3 && b.garden.length < T.garden * (b.level + 1)), land = small ? freeAround(w, small.tile, 3).length : 0;
  if (small && land >= 2) out.push({ kind: 'room', tile: freeAround(w, small.tile, 3)[0], b: small.id, what: [], n: small.garden.length, weight: 1.4 });
  if (home.level > 0 && !hasWater(w, home) && (w.buildings.some((b) => b.kind === 'quarry') || afford(w, place('well').cost))) { const tile = findSpot(w, 'well', { by: home, street: true }); if (tile) out.push({ kind: 'water', tile, b: home.id, what: [], n: doorsteps(dwellings(w).filter((b) => !hasWater(w, b))), weight: 3.5 }); }
  const dirt = w.goods.stone > 0 ? dirtWay(w, home) : [];
  if (dirt.length >= 5) out.push({ kind: 'pave', tile: dirt[0], b: home.id, what: [], n: dirt.length, weight: f.want === 'forge' ? 2.5 : 1.2 });
  for (const b of homes(w, id)) { const back = mendable(w, b); if (back.length) { out.push({ kind: 'garden', tile: back[0], b: b.id, what: [], n: back.length, weight: 3 }); break; } }
  const free = members(w, id).filter((p) => single(w, p));
  for (const p of free) {
    const match = w.people.filter((q) => q.fam && q.fam !== id && single(w, q) && !feuding(w, id, q.fam) && Math.abs(lived(w, p) - lived(w, q)) < 0.3 && members(w, q.fam!).length + members(w, id).length > 4 && here(w).some((f) => f.id === q.fam));
    if (!match.length) continue;
    const q = pick(w.luck, match), met = helped(w, 'tavern', home) ? 2 : 1;
    out.push({ kind: 'wedding', tile: home.tile, b: home.id, who: p.id, other: q.fam, otherWho: q.id, what: [], n: 0, weight: 1.6 * met });
    break;
  }
  const feud = w.feuds.find((f) => f.a === id || f.b === id);
  if (feud) out.push({ kind: 'feud', tile: home.tile, b: home.id, other: feud.a === id ? feud.b : feud.a, what: [], n: Math.round(seasons(w.t - feud.since)), weight: 3 });
  const idle = grownUps.find((p) => !p.job && p.doing !== 'wave'), wish = workWanted(w, id, !!idle);
  if (wish) { const tile = findSite(w, wish, home); if (tile) out.push({ kind: 'work', tile, b: home.id, who: (idle ?? grownUps[grownUps.length - 1])?.id, what: [wish], n: 0, weight: idle ? 2.5 : 1.8 }); }
  const big = favourWanted(w, id); if (big) out.push(big);
  return out;
}
/** The workplace a family would like: their own trade first, then whatever the town hasn't got */
function workWanted(w: Town, id: FamilyId, idle: boolean): Kind | undefined {
  const trade = tradeFor(family(w, id)!), has = (k: Kind) => w.buildings.some((b) => b.kind === k), full = (k: Kind) => w.buildings.filter((b) => b.kind === k).every((b) => workers(w, b) >= hands(b));
  const order: Kind[] = ['farm', 'jetty', 'lumber', 'quarry', 'mine', 'smithy'], ok = (k: Kind) => (k !== 'mine' || has('quarry')) && (k !== 'smithy' || has('mine'));
  const own = trade.find((k) => order.includes(k) && ok(k) && !has(k));
  if (own) return own;
  return idle ? order.find((k) => ok(k) && !has(k)) ?? order.find((k) => ok(k) && full(k) && w.buildings.filter((b) => b.kind === k).length < 3) : undefined;
}

const FAVOUR = { fields: 'field', sea: 'beach', forge: 'smithy', quiet: 'hush' } as const;
const FIELD = 6;
const square = (t: number) => Array.from({ length: FIELD * FIELD }, (_, i) => t + (i % FIELD) + Math.floor(i / FIELD) * W);
/** The lasting thing each of the four asks for. Its rival pays, so it's only asked when the rival lives here too. */
function favourWanted(w: Town, id: FamilyId): Draft | undefined {
  const f = family(w, id)!, home = seat(w, id), other = rival(w, f), has = (k: Kind) => w.buildings.some((b) => b.kind === k);
  if (!leads(f.want) || !home || !home.level || !other || favourOf(w, id) || favourOf(w, other.id) || [f, other].some((o) => seasons(w.t - o.came) < 2)) return;
  const kind = FAVOUR[f.want], last = w.diary.filter((n) => n.k === 'ask' && n.fam === id && n.what === kind).at(-1);
  if (last && seasons(w.t - last.t) < T.favourEvery) return;
  const d = { kind, b: home.id, what: [], other: other.id, weight: 5 }, tile = favourTile(w, kind, home);
  if (!tile || (kind === 'smithy' || kind === 'hush') && !has('smithy')) return;
  return { ...d, tile, n: kind === 'field' ? FIELD * FIELD : 0 };
}
function favourTile(w: Town, kind: Ask['kind'], home: Building) {
  if (kind === 'smithy') return findSite(w, 'smithy', home);
  if (kind === 'beach') return w.buildings.find((b) => b.kind === 'jetty' && apart(b, home) <= T.shore)?.tile ?? 0;
  if (kind === 'hush') return home.tile + 2 * W;
  const c = cache(w), free = (t: number) => ground(w, t) === ',' && !c.room[t] && !w.streets[t] && !c.garden[t], from = (t: number) => Math.abs((t % W) + 2 - (home.tile % W)) + Math.abs(Math.floor(t / W) + 2 - Math.floor(home.tile / W));
  return allTiles(w).filter((t) => from(t) < 13 && square(t).every(free)).sort((a, b) => from(a) - from(b))[0] ?? 0;
}
/** The beach round a jetty, and what stands on it that would have to go */
function beach(w: Town, jetty: number) {
  const tiles = allTiles(w).filter((t) => ground(w, t) === '.' && Math.abs((t % W) - (jetty % W)) <= 14), on = new Set(tiles);
  return { tiles, going: w.buildings.filter((b) => ['shop', 'water', 'work'].includes(place(b.kind).group) && b.kind !== 'jetty' && footprint(b.kind, b.tile).some((t) => on.has(t))) };
}
/** The ground an ask is about, to light up while you think it over */
export function askGround(w: Town, a: Ask): number[] {
  const home = building(w, a.b);
  if (a.kind === 'field') return square(a.tile);
  if (a.kind === 'beach') return beach(w, a.tile).tiles;
  if (a.kind === 'smithy') { const t = home ? favourTile(w, 'smithy', home) : 0; return t ? footprint('smithy', t) : []; }
  return [];
}
/** Takes a favour back. The rival stops minding at once; the family that had it won't forget it soon. */
export function takeBack(w: Town, id: FamilyId) {
  const f = w.favours.find((o) => o.fam === id);
  if (!f) return false;
  w.favours = w.favours.filter((o) => o !== f);
  const b = f.b ? building(w, f.b) : undefined;
  if (b) { w.buildings.splice(w.buildings.indexOf(b), 1); for (const p of w.people) if (p.job === b.id) p.job = 0; changed(w); }
  remember(w, id, -T.takenBack, 'takenback', { ask: f.kind });
  write(w, { k: 'takenback', fam: id, what: f.kind, big: true });
  return true;
}
export type Stake = { who: FamilyId | 'town'; up: boolean; key: string; n?: number; other?: FamilyId; what?: string };
/** Who gains by a yes and who pays, shown before you answer. With no line for who pays, it costs only what's on the button. */
export function stakes(w: Town, a: Ask): Stake[] {
  const up = (who: Stake['who'], key: string, more: object = {}): Stake => ({ who, up: true, key, ...more }), down = (who: Stake['who'], key: string, more: object = {}): Stake => ({ who, up: false, key, ...more });
  const f = family(w, a.fam), other = f && rival(w, f)?.id, noisy = (kind: Kind) => { const t = siteFor(w, a, kind); return t ? upsets(w, kind, t, a.fam).map((id) => down(id, 'want', { other: a.fam })) : []; };
  switch (a.kind) {
    case 'farm': return [up(a.fam, 'farm'), up('town', 'food')];
    case 'shop': { // when only one of the shops on offer would bother someone, it says which
      const sore = a.what.flatMap((what) => noisy(what as Kind).map((s) => ({ ...s, what }))), all = (s: Stake) => sore.filter((o) => o.who === s.who);
      return [up(a.fam, 'shop'), up('town', 'near', { n: a.n }), ...sore.filter((s) => all(s)[0] === s).map((s) => (all(s).length < a.what.length ? s : { ...s, what: undefined }))];
    }
    case 'room': return [up(a.fam, 'room'), down('town', 'ground')];
    case 'water': return [up(a.fam, 'water'), up('town', 'water', { n: a.n })];
    case 'pave': return [up(a.fam, 'pave'), up('town', 'pave')];
    case 'garden': return [up(a.fam, 'garden'), down('town', 'path')];
    case 'wedding': return [up(a.fam, 'wedding'), up(a.other!, 'wedding'), down('town', 'feast')];
    case 'feud': return [up(a.fam, 'sided'), down(a.other!, 'sided', { other: a.fam }), up(a.other!, 'sided'), down(a.fam, 'sided', { other: a.other })];
    case 'work': return [up(a.fam, 'work'), up('town', 'work'), ...noisy(a.what[0] as Kind)];
    default: return [up(a.fam, a.kind), up('town', a.kind), ...(other ? [down(other, a.kind)] : []), ...(a.kind === 'field' ? [down('town', 'field', { n: a.n })] : []), ...(a.kind === 'hush' ? [down('town', 'hush')] : []), ...(a.kind === 'beach' ? beach(w, a.tile).going.map((b) => down(b.fam ?? 'town', `lose-${b.kind}`)) : [])];
  }
}

export function raise(w: Town, fam: FamilyId, d: Draft, wait = T.askWaits) {
  const f = family(w, fam)!, who = w.people.find((p) => p.id === d.who) ?? adults(w, fam).filter((p) => p.doing !== 'wave').sort((a, b) => +!!a.job - +!!b.job || a.id - b.id)[0];
  if (!who) return;
  const a: Ask = { id: newId(w), kind: d.kind, fam, who: who.id, tile: d.tile, b: d.b, what: d.what, n: d.n, from: w.t, until: inSeasons(w, wait) };
  if (d.other) a.other = d.other;
  if (d.otherWho) a.otherWho = d.otherWho;
  w.asks.push(a);
  f.lastAsk = w.t; f.asked++;
  stroll(who, d.tile, 'wave');
  write(w, { k: 'ask', fam, other: d.other, who: who.name, what: d.kind, b: d.b, tile: d.tile });
}
export function think(w: Town) {
  const open = w.asks.filter((a) => !a.promised);
  if (w.t < w.nextAsk || open.length >= T.askMost || !here(w).length) return;
  const recent = w.diary.filter((n) => n.k === 'ask').slice(-3).map((n) => n.what);
  let best: { fam: FamilyId; d: Draft } | undefined, top = 0;
  for (const f of here(w)) {
    if (w.asks.some((a) => a.fam === f.id || a.other === f.id) || seasons(w.t - f.came) < 0.5) continue;
    for (const d of drafts(w, f.id)) {
      const s = d.weight * (1 + seasons(w.t - f.lastAsk)) * (recent.includes(d.kind) ? 0.35 : 1) * (0.5 + roll(w.luck));
      if (s > top) { top = s; best = { fam: f.id, d }; }
    }
  }
  if (best) raise(w, best.fam, best.d);
  w.nextAsk = w.t + secs(best ? T.askEvery * (0.8 + roll(w.luck) * 0.4) : 10);
}

export type Choice = { id: string; cost: Cost; ok: boolean; why?: 'goods' | 'ground' };
/** What you can answer, and whether you can pay for it now. A promise can be kept at any time by saying yes. */
export function choices(w: Town, a: Ask): Choice[] {
  const yes = (id: string, cost: Cost, ground = true): Choice => ({ id, cost, ok: ground && afford(w, cost), ...(!ground ? { why: 'ground' as const } : !afford(w, cost) ? { why: 'goods' as const } : {}) });
  const home = building(w, a.b), out: Choice[] = [];
  if (a.kind === 'shop') for (const s of a.what) out.push(yes(`yes:${s}`, place(s as Kind).cost, !!siteFor(w, a, s as Kind)));
  else if (a.kind === 'farm') { if (!a.promised) out.push(yes('yes', {})); }
  else if (a.kind === 'room') out.push(yes('yes', { wood: 6 }, !!home && freeAround(w, home.tile, 3).length > 0));
  else if (a.kind === 'water') out.push(yes('yes', place('well').cost, !!siteFor(w, a, 'well')));
  else if (a.kind === 'pave') out.push(yes('yes', { stone: home ? dirtWay(w, home).length : 0 }));
  else if (a.kind === 'garden') out.push(yes('yes', {}, !!home && mendable(w, home).length > 0));
  else if (a.kind === 'wedding') out.push(yes('yes', { food: FOOD_FOR_A_FEAST }));
  else if (a.kind === 'feud') out.push(yes(`yes:${a.fam}`, {}), yes(`yes:${a.other}`, {}));
  else if (a.kind === 'smithy') out.push(yes('yes', place('smithy').cost, !!home && !!favourTile(w, 'smithy', home)));
  else if (a.kind === 'field' || a.kind === 'beach' || a.kind === 'hush') out.push(yes('yes', {}, !!home && !!favourTile(w, a.kind, home)));
  else out.push(yes('yes', place(a.what[0] as Kind).cost, !!siteFor(w, a, a.what[0] as Kind)));
  if (!a.promised && a.kind !== 'farm') out.push({ id: 'later', cost: {}, ok: true });
  out.push({ id: 'no', cost: {}, ok: true });
  return out;
}
function siteFor(w: Town, a: Ask, kind: Kind) {
  const home = building(w, a.b), c = cache(w);
  if (footprint(kind, a.tile).every((t) => !c.room[t] && !w.streets[t] && !c.garden[t]) && (isShop(kind) || kind === 'well')) return a.tile;
  if (!home) return 0;
  if (place(kind).group === 'work') return findSite(w, kind, home);
  const by = { by: home, street: true };
  return findSpot(w, kind, { ...by, ok: (t) => !upsets(w, kind, t, a.fam).length }) || findSpot(w, kind, by); // where it bothers nobody, if there is such a place
}
const KEEPS = { field: 1, beach: 1, smithy: 1, hush: 1 };
const close = (w: Town, a: Ask) => { w.asks = w.asks.filter((o) => o !== a); const p = w.people.find((o) => o.id === a.who); if (p && (p.doing === 'wave' || p.then === 'wave')) goHome(w, p); };

export function answer(w: Town, askId: number, choice: string): boolean {
  const a = w.asks.find((o) => o.id === askId), c = a && choices(w, a).find((o) => o.id === choice);
  if (!a || !c?.ok) return false;
  const home = building(w, a.b), who = w.people.find((p) => p.id === a.who), [verb, what] = choice.split(':');
  if (verb === 'later' || (a.kind === 'farm' && verb === 'yes')) {
    a.promised = true; a.until = inSeasons(w, T.promise);
    if (who) goHome(w, who);
    write(w, { k: 'promise', fam: a.fam, other: a.other, who: who?.name, what: a.kind, why: a.what[0], b: a.b, tile: a.tile, big: true });
    return true;
  }
  if (verb === 'no') { refuse(w, a, a.promised ? 'broken' : 'no'); return true; }
  // everything that can fail is worked out before anything is spent
  let site = 0, tiles: number[] = [];
  if (a.kind === 'shop' || a.kind === 'water' || a.kind === 'work') { site = siteFor(w, a, (what ?? (a.kind === 'water' ? 'well' : a.what[0])) as Kind); if (!site) return false; }
  if (a.kind in KEEPS && home) { site = favourTile(w, a.kind, home); if (!site) return false; }
  if (a.kind === 'pave' && home) tiles = dirtWay(w, home);
  if (a.kind === 'garden' && home) tiles = mendable(w, home);
  spend(w, c.cost);
  let b = home;
  if (a.kind === 'shop') b = put(w, what as Kind, site, a.fam);
  else if (a.kind === 'water') b = put(w, 'well', site);
  else if (a.kind === 'work') b = put(w, a.what[0] as Kind, site);
  else if (a.kind === 'room' && home) { home.garden.push(...freeAround(w, home.tile, 3).slice(0, Math.max(2, T.garden * (home.level + 1) - home.garden.length))); changed(w); }
  else if (a.kind === 'pave') { for (const t of tiles) w.streets[t] = 2; changed(w); }
  else if (a.kind === 'garden' && home) { for (const t of tiles) delete w.streets[t]; home.garden.push(...tiles); home.lost = home.lost.filter((t) => !tiles.includes(t)); changed(w); }
  else if (a.kind in KEEPS) {
    const made: Favour = { kind: a.kind as Favour['kind'], fam: a.fam, b: 0, tiles: a.kind === 'field' ? square(site) : a.kind === 'beach' ? beach(w, site).tiles : [] };
    if (a.kind === 'smithy') { b = put(w, 'smithy', site); made.b = b.id; }
    if (a.kind === 'beach') for (const o of beach(w, site).going) { w.buildings.splice(w.buildings.indexOf(o), 1); if (o.fam) remember(w, o.fam, -T.no, 'pulled'); for (const p of w.people) if (p.job === o.id) p.job = 0; write(w, { k: 'pulled', what: o.kind, fam: o.fam, tile: o.tile, big: true }); }
    w.favours.push(made); changed(w);
  }
  else if (a.kind === 'wedding') { close(w, a); const p = who, q = w.people.find((o) => o.id === a.otherWho); if (p && q) wed(w, p, q, 'blessed'); if (a.other) remember(w, a.other, T.yes, 'yes', { ask: 'wedding', other: a.fam }); }
  else if (a.kind === 'feud') {
    w.feuds = w.feuds.filter((f) => !((f.a === a.fam && f.b === a.other) || (f.b === a.fam && f.a === a.other)));
    const wins = what as FamilyId, loses = wins === a.fam ? a.other! : a.fam;
    remember(w, wins, T.yes, 'sided', { ask: 'feud', other: loses }); remember(w, loses, -T.no, 'against', { ask: 'feud', other: wins });
    if (a.promised) remember(w, a.fam, T.kept, 'kept', { ask: 'feud' });
    write(w, { k: 'feud-settled', fam: wins, other: loses, b: a.b, big: true });
    close(w, a);
    return true;
  }
  settle(w, a, b, what);
  return true;
}
/** Which of the two moves in with the other: the one whose family can spare them */
function wed(w: Town, p: Person, q: Person, how: 'blessed' | 'eloped' | 'joined') {
  const np = members(w, p.fam!).length, nq = members(w, q.fam!).length;
  if (np > nq) marry(w, q, p, how); else marry(w, p, q, how);
}
function settle(w: Town, a: Ask, b?: Building, what?: string) {
  remember(w, a.fam, a.promised ? T.kept : T.yes, a.promised ? 'kept' : 'yes', { ask: a.kind, other: a.other });
  write(w, { k: a.promised ? 'kept' : 'yes', fam: a.fam, other: a.other, who: w.people.find((p) => p.id === a.who)?.name, what: a.kind, why: what ?? a.what[0], b: b?.id, tile: a.tile, big: true });
  close(w, a);
}
function refuse(w: Town, a: Ask, how: 'no' | 'broken' | 'silent') {
  remember(w, a.fam, -(how === 'broken' ? T.broken : a.kind in KEEPS ? T.denied : T.no), how, { ask: a.kind, other: a.other });
  if (a.kind === 'wedding' && a.other) remember(w, a.other, -T.no, how, { ask: a.kind, other: a.fam });
  write(w, { k: how, fam: a.fam, other: a.other, who: w.people.find((p) => p.id === a.who)?.name, what: a.kind, why: a.what[0], b: a.b, tile: a.tile, big: true });
  close(w, a);
  w.reactions.push({ fam: a.fam, ask: a.kind, what: a.what, at: inSeasons(w, 0.15 + roll(w.luck) * 0.5), b: a.b, who: a.who, ...(a.other ? { other: a.other } : {}), ...(a.otherWho ? { otherWho: a.otherWho } : {}), ...(how === 'silent' ? { silent: true as const } : {}) });
}
/** Has the thing they asked for happened, whoever did it? */
function met(w: Town, a: Ask) {
  const home = building(w, a.b);
  if (!home) return false;
  if (a.kind === 'farm' || a.kind === 'work') { const k = (a.what[0] ?? 'farm') as Kind; return w.buildings.some((b) => b.kind === k && far(w, home, b) < Infinity && workers(w, b) < hands(b)); }
  if (a.kind === 'water') return hasWater(w, home);
  if (a.kind === 'shop') return w.buildings.some((b) => a.what.includes(b.kind) && b.grew >= a.from && apart(b, home) <= T.reach); // the player built it themselves
  if (a.kind === 'room') return home.garden.length >= T.garden * (home.level + 1);
  if (a.kind === 'pave') return a.n > 0 && doors(w, home).some((t) => w.streets[t] === 2) && !dirtWay(w, home).length;
  return false;
}
export function mind(w: Town) {
  for (const a of [...w.asks]) {
    const who = w.people.find((p) => p.id === a.who), q = a.otherWho ? w.people.find((p) => p.id === a.otherWho) : undefined;
    const void_ = !building(w, a.b) || !family(w, a.fam) || (a.kind === 'wedding' && (!who || !q || !!who.partner || !!q.partner)) || (a.kind === 'feud' && !feuding(w, a.fam, a.other!)) || (a.kind === 'garden' && !building(w, a.b)!.lost.some((t) => w.streets[t])) || (a.kind in KEEPS && (!family(w, a.fam)?.want || !here(w).some((f) => f.id === a.other) || !!favourOf(w, a.fam)));
    if (void_) close(w, a);
    else if (met(w, a)) settle(w, a, building(w, a.b));
    else if (w.t >= a.until) refuse(w, a, a.promised ? 'broken' : 'silent');
    else if (!who && !a.promised) { const next = adults(w, a.fam)[0]; if (next) { a.who = next.id; stroll(next, a.tile, 'wave'); } }
  }
  for (const r of [...w.reactions]) if (w.t >= r.at) { w.reactions.splice(w.reactions.indexOf(r), 1); react(w, r); }
}
/** What a family does about a no: open elsewhere, marry into a family you helped, or lose someone to the next town. Never the end of a family. */
export function react(w: Town, r: Reaction) {
  const f = family(w, r.fam), home = building(w, r.b) ?? seat(w, r.fam);
  if (!f || f.gone !== undefined || !home) return;
  const note = (k: string, more: object = {}) => write(w, { k, fam: r.fam, what: r.ask, why: r.silent ? 'silent' : 'no', b: home.id, big: true, ...more });
  if (r.ask === 'wedding') {
    const p = w.people.find((o) => o.id === r.who), q = w.people.find((o) => o.id === r.otherWho);
    if (p && q && !p.partner && !q.partner) return wed(w, p, q, 'eloped');
  }
  const moves: (() => boolean)[] = [
    () => { // they do it their own way, somewhere else
      const kind = (r.ask === 'shop' ? r.what[Math.floor(roll(w.luck) * r.what.length)] : r.ask === 'water' ? 'well' : r.ask === 'work' ? r.what[0] : r.ask === 'farm' ? 'farm' : '') as Kind | '';
      if (kind) {
        const tile = place(kind).group === 'work' ? findSite(w, kind, home) : findSpot(w, kind, { by: home, street: true, not: isShop(kind) ? home.tile : undefined, ok: (t) => !upsets(w, kind, t, r.fam).length });
        if (!tile || w.goods.wood < 6) return false;
        w.goods.wood -= 6;
        const b = put(w, kind, tile, isShop(kind) ? r.fam : undefined);
        note('elsewhere', { why: kind, b: b.id, tile });
        return true;
      }
      return false; // they stay on the plot you chose
    },
    () => { // someone marries into a family you've done right by
      const p = members(w, r.fam).find((o) => single(w, o) && o.doing !== 'wave');
      if (!p || adults(w, r.fam).length < 3) return false;
      const others = here(w).filter((o) => o.id !== r.fam && mood(w, o.id) > 0 && !feuding(w, r.fam, o.id)).sort((a, b) => mood(w, b.id) - mood(w, a.id));
      for (const o of others) { const q = members(w, o.id).find((x) => single(w, x)); if (q) { marry(w, q, p, 'joined'); return true; } }
      return false;
    },
    () => { // someone tries their luck in the next town
      const p = members(w, r.fam).filter((o) => single(w, o) && o.doing !== 'wave').sort((a, b) => b.born - a.born)[0];
      if (!p || adults(w, r.fam).length < 3) return false;
      sail(w, p, r.silent ? 'silent' : 'no', r.ask);
      return true;
    },
  ];
  const first = r.ask === 'feud' ? 1 : roll(w.luck) < 0.6 ? 0 : 1;
  for (let i = 0; i < moves.length; i++) if (moves[(first + i) % moves.length]()) return;
  note('grumble');
}
export function quarrels(w: Town) {
  for (const f of [...w.feuds]) {
    const inn = homes(w).some((h) => (h.fam === f.a || h.fam === f.b) && helped(w, 'tavern', h));
    if (seasons(w.t - f.since) >= (inn ? 1.5 : 5) && !w.asks.some((a) => a.kind === 'feud' && (a.fam === f.a || a.fam === f.b))) { w.feuds.splice(w.feuds.indexOf(f), 1); write(w, { k: inn ? 'feud-tavern' : 'feud-faded', fam: f.a, other: f.b, big: true }); }
  }
  if (locked(w, 'tavern') /* a tavern mends any feud, so none starts before you can build one */ || here(w).length < 3 || w.feuds.length > 1 || roll(w.luck) > 0.22) return;
  const pairs: [Building, Building][] = [];
  for (const a of homes(w)) for (const b of homes(w)) if (a.id < b.id && a.level && b.level && a.fam !== b.fam && (apart(a, b) < 12 || rival(w, family(w, a.fam!)!)?.id === b.fam) && !tied(w, a.fam!, b.fam!) && !feuding(w, a.fam!, b.fam!)) pairs.push([a, b]);
  if (!pairs.length) return;
  const [a, b] = pick(w.luck, pairs), why = pick(w.luck, ['goat', 'smoke', 'wall', 'song', 'boundary']);
  w.feuds.push({ a: a.fam!, b: b.fam!, since: w.t, why });
  write(w, { k: 'feud', fam: a.fam, other: b.fam, why, b: a.id, big: true });
}
