// One way in and one way out: a new town, one step of time, and the player's commands.
import type { FamilyId } from '../data/families.ts';
import { place, START, type Kind } from '../data/places.ts';
import { seasonSteps, T } from '../data/tuning.ts';
import { answer, mind, quarrels, raise, takeBack, think } from './asks.ts';
import { boats, growBlocks, taste, pairUp } from './blocks.ts';
import { pick } from './chance.ts';
import { remember, takeSides } from './feelings.ts';
import { seat } from './estates.ts';
import { blocked, ground, makeLand } from './land.ts';
import { arrive, births, deaths, goodbyes, growHomes, matches, newcomers, put, resettle } from './lives.ts';
import { locked, nextSize, reached, upgradable, upgradeCost } from './levels.ts';
import { raising, stepPerson } from './people.ts';
import { afford, building, cache, changed, footprint, homes, residents, secs, spend, tell, write, type Building, type Town } from './state.ts';

export const VERSION = 4;
export function newTown(seed: number, name = 'Portovela'): Town {
  const luck = { seed: seed | 0 }, land = makeLand(luck), order: FamilyId[] = ['conti', 'marino', 'ferro'], spare: FamilyId[] = ['galli', 'serra'], mixed: FamilyId[] = [];
  while (order.length) mixed.push(order.splice(order.indexOf(pick(luck, order)), 1)[0]);
  const w: Town = {
    version: VERSION, name, luck, t: 0, ids: 0, land, streets: {}, buildings: [], goods: { ...START }, people: [], dead: [], families: [], waiting: [...mixed, ...spare], nextFamily: 0, nextBoat: 0, most: 0, lean: false,
    landed: { id: 'rosa', want: 'fields' }, favours: [], asks: [], nextAsk: secs(100), reactions: [], feuds: [], ties: [], diary: [], church: 0,
  };
  return w;
}
export function step(w: Town) {
  w.t++;
  for (const p of [...w.people]) stepPerson(w, p);
  if (w.families.length === 1 && w.t === w.families[0].came + secs(7) && !w.buildings.some((b) => b.kind === 'farm')) raise(w, w.families[0].id, { kind: 'farm', tile: homes(w)[0].tile + 256 * 2, b: homes(w)[0].id, what: ['farm'], n: 0, weight: 1 }, 3);
  const next = nextSize(w);
  w.most = Math.max(w.most, w.people.length);
  if (next && reached(w, next)) write(w, { k: 'size', what: next, big: true });
  if (w.t % 10 === 0) { taste(w); mind(w); think(w); deaths(w); boats(w); newcomers(w); takeSides(w); churchWork(w); }
  if (w.t % 50 === 0) { growHomes(w); growBlocks(w); }
  if (w.t % seasonSteps() === 0) { births(w); matches(w); pairUp(w); quarrels(w); goodbyes(w); for (const b of w.buildings) { b.last = b.made - (b.from ?? 0); b.from = b.made; } tell(w, { k: 'season' }); }
}
function churchWork(w: Town) {
  const b = w.buildings.find((o) => o.kind === 'church');
  if (!b || w.church) return;
  const on = raising(w, b);
  if (on && !b.level) { b.level = 1; write(w, { k: 'church-start', b: b.id, big: true }); }
  if (b.work >= T.churchWork) { w.church = w.t; b.level = 2; write(w, { k: 'church', b: b.id, big: true }); }
}

export type Command = { do: 'path'; tiles: number[] } | { do: 'place'; kind: Kind; tile: number } | { do: 'pull'; tiles: number[] } | { do: 'upgrade'; b: number } | { do: 'answer'; ask: number; choice: string } | { do: 'plot'; fam: FamilyId; tile: number } | { do: 'undo'; fam: FamilyId };
export type Result = { ok: true; n?: number } | { ok: false; why: string };
const canPath = (w: Town, t: number) => ',.T'.includes(ground(w, t) || '~') && !cache(w).room[t];
/** A drag lays dirt where there's none. A drag that stays on dirt paves it. */
export function plan(w: Town, tiles: number[]) {
  const ok = [...new Set(tiles)].filter((t) => canPath(w, t)), fresh = ok.filter((t) => !w.streets[t]);
  return fresh.length ? { good: 'wood' as const, tiles: fresh } : { good: 'stone' as const, tiles: ok.filter((t) => w.streets[t] === 1) };
}
export function command(w: Town, c: Command): Result {
  if (c.do === 'answer') return answer(w, c.ask, c.choice) ? { ok: true } : { ok: false, why: 'answer' };
  if (c.do === 'undo') return takeBack(w, c.fam) ? { ok: true } : { ok: false, why: 'nothing' };
  if (c.do === 'plot') {
    const home = seat(w, c.fam), new_ = w.landed?.id === c.fam, why = blocked(w, 'home', c.tile, false, home?.id);
    if (!new_ && (!home || home.tile === c.tile)) return { ok: false, why: 'nothing' };
    if (why) return { ok: false, why };
    if (new_) { arrive(w, c.tile); return { ok: true }; }
    if (!afford(w, { wood: T.moveWood })) return { ok: false, why: 'goods' };
    spend(w, { wood: T.moveWood }); resettle(w, home!, c.tile);
    return { ok: true };
  }
  if (c.do === 'upgrade') {
    const b = building(w, c.b), shut = locked(w, 'upgrade');
    if (!b || !upgradable(b) || shut) return { ok: false, why: shut || 'nothing' };
    if (!afford(w, upgradeCost(w))) return { ok: false, why: 'goods' };
    spend(w, upgradeCost(w)); b.up = true;
    write(w, { k: 'upgraded', what: b.kind, b: b.id });
    return { ok: true };
  }
  if (c.do === 'path') {
    const p = plan(w, c.tiles), n = Math.min(p.tiles.length, Math.floor(w.goods[p.good]));
    if (!n) return { ok: false, why: p.tiles.length ? p.good : 'nothing' };
    const cut = new Set<Building>();
    for (const t of p.tiles.slice(0, n)) {
      const b = building(w, cache(w).garden[t]);
      if (b) { b.garden = b.garden.filter((g) => g !== t); b.lost.push(t); cut.add(b); }
      w.streets[t] = p.good === 'wood' ? 1 : 2;
    }
    w.goods[p.good] -= n; changed(w);
    hurt(w, cut);
    tell(w, { k: 'path' });
    return { ok: true, n };
  }
  if (c.do === 'place') {
    const why = blocked(w, c.kind, c.tile), spec = place(c.kind);
    if (why || c.kind === 'home') return { ok: false, why: why || 'ground' };
    const shut = locked(w, c.kind);
    if (shut) return { ok: false, why: shut };
    if (!afford(w, spec.cost)) return { ok: false, why: 'goods' };
    spend(w, spec.cost);
    const cut = new Set<Building>();
    for (const t of footprint(c.kind, c.tile)) { const b = building(w, cache(w).garden[t]); if (b) { b.garden = b.garden.filter((g) => g !== t); cut.add(b); } }
    const b = put(w, c.kind, c.tile);
    hurt(w, cut);
    write(w, { k: 'placed', what: c.kind, b: b.id });
    return { ok: true };
  }
  let n = 0;
  const gone = new Set<Building>();
  for (const t of c.tiles) {
    if (w.streets[t]) {
      delete w.streets[t]; n++;
      const b = w.buildings.find((o) => o.lost.includes(t)); // a garden comes back when the path over it goes
      if (b) { b.lost = b.lost.filter((g) => g !== t); b.garden.push(t); }
    }
    const b = building(w, cache(w).room[t]);
    if (b) gone.add(b);
  }
  for (const b of gone) {
    if ((b.kind === 'home' && !b.shut) || (b.kind === 'block' && residents(w, b).length) || (b.kind === 'church' && w.church)) { if (!n && c.tiles.length === 1) return { ok: false, why: b.kind === 'church' ? 'church' : 'home' }; continue; }
    w.buildings.splice(w.buildings.indexOf(b), 1); n++;
    if (b.fam && !b.shut) remember(w, b.fam, -T.broken, 'pulled');
    for (const p of w.people) if (p.job === b.id) p.job = 0;
    write(w, { k: 'pulled', what: b.kind, fam: b.fam, tile: b.tile, big: b.fam ? true : undefined });
  }
  changed(w);
  for (const f of [...w.favours]) if (f.kind === 'smithy' && !building(w, f.b)) takeBack(w, f.fam);
  return n ? { ok: true, n } : { ok: false, why: 'nothing' };
}
function hurt(w: Town, cut: Set<Building>) {
  for (const b of cut) if (b.fam) { remember(w, b.fam, -T.no, 'garden'); write(w, { k: 'garden-cut', fam: b.fam, b: b.id, big: true }); }
}
export const news = (w: Town) => cache(w).news.splice(0);
