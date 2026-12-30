import type { FamilyId, Want } from '../data/families.ts';
import { place, type Kind } from '../data/places.ts';
import { T } from '../data/tuning.ts';
import { roll } from './chance.ts';
import { apart, at, cache, footprint, homes, isShop, tx, tz, W, type Building, type Land, type Town } from './state.ts';
import { DIRT, far } from './ways.ts';

/** The village's bay: sea to the south, woods to the west, rock to the east, ore up north. The seed only moves the edges about. */
export function makeLand(luck: { seed: number }): Land {
  const w = 56, h = 46, a = roll(luck) * 6, b = roll(luck) * 6, rows: string[] = [];
  const blob = (x: number, z: number, cx: number, cz: number, rx: number, rz: number) => ((x - cx) / rx) ** 2 + ((z - cz) / rz) ** 2 + Math.sin(x * 1.3 + a) * 0.12 + Math.cos(z * 1.1 + b) * 0.12 < 1;
  for (let z = 0; z < h; z++) {
    let row = '';
    for (let x = 0; x < w; x++) {
      const shore = 35 + Math.sin(x / 7 + a) * 1.6 + ((x - 27) / 27) ** 2 * 4;
      const scrub = Math.sin(x * 2.1 + z * 3.7 + a) + Math.sin(x * 0.7 - z * 1.9 + b) > 1.72;
      row += z > shore + 1.5 ? '~' : z > shore ? '.' : blob(x, z, 6, 13, 7, 10) || blob(x, z, 46, 30, 5, 4) ? 'T' : blob(x, z, 50, 14, 5, 6) ? 'R' : blob(x, z, 28, 2, 5, 3) ? 'O' : scrub && Math.abs(x - 27) + Math.abs(z - 24) > 14 ? 'T' : ',';
    }
    rows.push(row);
  }
  return { x: 100, z: 105, w, h, rows };
}
export const ground = (w: Town, t: number) => w.land.rows[tz(t) - w.land.z]?.[tx(t) - w.land.x] ?? '';
export function allTiles(w: Town) {
  const { x, z, w: a, h } = w.land, out: number[] = [];
  for (let j = 0; j < h; j++) for (let i = 0; i < a; i++) out.push(at(x + i, z + j));
  return out;
}
export const around = (kind: Kind, tile: number, r: number) => {
  const [a, b] = place(kind).size, out: number[] = [];
  for (let z = -r; z < b + r; z++) for (let x = -r; x < a + r; x++) if (x < 0 || z < 0 || x >= a || z >= b) out.push(tile + z * W + x);
  return out;
};
const NEAR = { forest: 'T', rock: 'R', ore: 'O' };
/** Why a place can't stand here, or nothing if it can. Only the player may build over a garden. */
export function blocked(w: Town, kind: Kind, tile: number, overGarden = true, ignore = 0): '' | 'ground' | 'taken' | 'forest' | 'rock' | 'ore' | 'one' {
  const c = cache(w);
  for (const t of footprint(kind, tile)) {
    const g = ground(w, t);
    if (g !== ',' && g !== '.') return 'ground';
    if ((c.room[t] && c.room[t] !== ignore) || w.streets[t] || (c.garden[t] && c.garden[t] !== ignore && !overGarden)) return 'taken';
  }
  const near = place(kind).near;
  if (near && around(kind, tile, 2).filter((t) => ground(w, t) === NEAR[near]).length < 3) return near;
  if (kind === 'church' && w.buildings.some((b) => b.kind === 'church')) return 'one';
  return '';
}

/** Does this home give its family the thing they always care about? Used to judge a home they have and to pick a new one. */
export function meets(w: Town, fam: FamilyId, want: Want, home: { kind: Kind; tile: number; id?: number }): boolean {
  const within = (r: number, f: (b: Building) => boolean) => w.buildings.filter((b) => b.id !== home.id && f(b) && apart(b, home) <= r).length;
  switch (want) {
    case 'kin': { const own = homes(w, fam).filter((b) => b.id !== home.id); return !own.length || own.some((b) => apart(b, home) <= 7); }
    case 'quiet': return !within(6, (b) => isShop(b.kind) || place(b.kind).group === 'work');
    case 'address': return around('home', home.tile, 1).some((t) => w.streets[t] === 2) || within(8, (b) => b.kind === 'church' || b.kind === 'well') > 0;
    case 'sea': return around('home', home.tile, 6).some((t) => ground(w, t) === '~');
    case 'work': return w.buildings.some((b) => place(b.kind).group === 'work' && apart(b, home) <= 10);
    case 'busy': return within(9, (b) => (place(b.kind).group === 'home' && !b.shut) || isShop(b.kind)) >= 3;
  }
}
/** The best ground for a family's home or shop. They like a street, their want, and being near `by`. Never on a garden. */
export function findSpot(w: Town, kind: Kind, o: { fam?: FamilyId; want?: Want; by?: { kind: Kind; tile: number }; street?: boolean; not?: number; garden?: number }) {
  let best = 0, top = -Infinity;
  for (const t of allTiles(w)) {
    if (o.not !== undefined && Math.abs(tx(t) - tx(o.not)) < 4 && Math.abs(tz(t) - tz(o.not)) < 4) continue;
    if (blocked(w, kind, t, false)) continue;
    const onStreet = around(kind, t, 1).some((n) => w.streets[n] && beside(kind, t, n));
    if (o.street && !onStreet) continue;
    const here = { kind, tile: t };
    let s = (onStreet ? 8 : 0) - (o.by ? apart(here, o.by) * 0.5 : 0);
    if (o.garden && freeAround(w, t).length < o.garden) continue;
    if (s + 9 <= top) continue;
    if (o.fam && o.want && meets(w, o.fam, o.want, here)) s += 6;
    if (kind === 'home') s += Math.min(freeAround(w, t).length, 6) * 0.5;
    s += ((t * 7919) % 97) / 97; // so homes don't line up in reading order
    if (s > top) { top = s; best = t; }
  }
  return best;
}
export function beside(kind: Kind, tile: number, t: number) {
  const [a, b] = place(kind).size, x = tx(t) - tx(tile), z = tz(t) - tz(tile);
  return ((x === -1 || x === a) && z >= 0 && z < b) || ((z === -1 || z === b) && x >= 0 && x < a);
}
export const freeAround = (w: Town, tile: number, r = 1) => around('home', tile, r).filter((t) => ground(w, t) === ',' && !cache(w).room[t] && !w.streets[t] && !cache(w).garden[t]);
/** Where a workplace could go: near what it needs, close to `by`, touching a street if it can. */
export const findSite = (w: Town, kind: Kind, by: { kind: Kind; tile: number }) => findSpot(w, kind, { by });

export function hasWater(w: Town, home: Building) { return w.buildings.some((b) => b.kind === 'well' && far(w, home, b) <= T.water * DIRT); }
/** Is there an open shop of this kind near enough to help this building? */
export const helped = (w: Town, kind: Kind, b: { kind: Kind; tile: number }) => w.buildings.some((s) => s.kind === kind && !s.shut && apart(s, b) <= T.reach && w.people.some((p) => p.job === s.id));
