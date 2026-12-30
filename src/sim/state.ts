// The whole town as plain data. Everything here is saved; anything worked out from it lives in cache() and never is.
import type { FamilyId, Want } from '../data/families.ts';
import { HOLDS, place, type Cost, type Good, type Kind, type Shop } from '../data/places.ts';
import { STEP, T, seasonSteps } from '../data/tuning.ts';

export const W = 256; // tile = z * W + x. The village sits in the middle, so land can be added on any side later
export const tx = (t: number) => t % W, tz = (t: number) => Math.floor(t / W), at = (x: number, z: number) => z * W + x;
export type Land = { x: number; z: number; w: number; h: number; rows: string[] }; // ~ sea . sand , grass T forest R rock O ore
export type Building = { id: number; kind: Kind; tile: number; fam?: FamilyId; level: number; garden: number[]; lost: number[]; grew: number; shut?: true; up?: true; work: number; made: number; from?: number; last?: number }; // from: made when the season began. last: made in the season before. up: upgraded
export type Person = {
  id: number; name: string; fam?: FamilyId; born: number; dies: number; parents: number[]; partner: number; home: number; job: number;
  x: number; z: number; doing: 'in' | 'walk' | 'stroll' | 'work' | 'gather' | 'wave'; inside: number; goal: number; next: number; then: 'gather' | 'home' | 'wave' | 'play' | '';
  until: number; carry: Good | ''; load: number; meal: number; hunger: number;
};
export type Dead = { id: number; name: string; fam: FamilyId; parents: number[]; partner: number; born: number; died: number };
export type Memory = { t: number; n: number; why: string; ask?: AskKind; other?: FamilyId };
export type Family = { id: FamilyId; want: Want; care: number; came: number; head: number; memory: Memory[]; side: Side; bad: number; warned: boolean; gone?: number; lastAsk: number; asked: number }; // care: how much its want counts. An heir may care more or less
export type Side = 'with' | 'undecided' | 'against';
export type AskKind = 'farm' | 'shop' | 'room' | 'water' | 'pave' | 'garden' | 'wedding' | 'feud' | 'work' | Favour['kind'];
export type Favour = { kind: 'field' | 'beach' | 'smithy' | 'hush'; fam: FamilyId; b: number; tiles: number[] }; // b: the smithy built. tiles: ground kept clear
export type Ask = { id: number; kind: AskKind; fam: FamilyId; who: number; tile: number; b: number; what: string[]; other?: FamilyId; otherWho?: number; n: number; from: number; until: number; promised?: true };
export type Reaction = { fam: FamilyId; ask: AskKind; what: string[]; at: number; b: number; who: number; other?: FamilyId; otherWho?: number; silent?: true };
export type Note = { t: number; k: string; fam?: FamilyId; other?: FamilyId; who?: string; also?: string; what?: string; why?: string; b?: number; tile?: number; big?: true };
export type Feud = { a: FamilyId; b: FamilyId; since: number; why: string };
export type Town = {
  version: number; name: string; luck: { seed: number }; t: number; ids: number; land: Land;
  streets: Record<number, 1 | 2>; buildings: Building[]; goods: Record<Good, number>;
  people: Person[]; dead: Dead[]; families: Family[]; waiting: FamilyId[]; nextFamily: number; nextBoat: number; most: number; lean: boolean; // lean: food is short, until the store has filled again. most: the most people it ever had, which is what opens things
  landed: { id: FamilyId; want: Want } | null; favours: Favour[]; // landed: a family whose boat waits for you to choose its plot
  asks: Ask[]; nextAsk: number; reactions: Reaction[]; feuds: Feud[]; ties: [FamilyId, FamilyId][]; diary: Note[]; church: number;
  played?: number; log?: [t: number, played: number, text: string][]; // for the copied game log only: the rules never read these
};
export type News = { k: string; fam?: FamilyId; tile?: number; b?: number };

type Cache = { room: Int32Array; garden: Int32Array; ways: Map<number, Map<number, number>>; doors: Map<number, number[]>; at: Map<number, Building>; news: News[] };
const caches = new WeakMap<Town, Cache>();
export function cache(w: Town) {
  let c = caches.get(w);
  if (!c) { c = { room: new Int32Array(W * W), garden: new Int32Array(W * W), ways: new Map(), doors: new Map(), at: new Map(), news: [] }; caches.set(w, c); refill(w, c); }
  return c;
}
function refill(w: Town, c: Cache) {
  c.room.fill(0); c.garden.fill(0); c.at.clear(); c.ways.clear(); c.doors.clear();
  for (const b of w.buildings) { c.at.set(b.id, b); for (const t of footprint(b.kind, b.tile)) c.room[t] = b.id; for (const t of b.garden) c.garden[t] = b.id; }
}
/** Call after any change to streets, buildings or gardens. shortcut: forgets every way at once, fine for a village; use the crowd test's Ways for a city. */
export const changed = (w: Town) => refill(w, cache(w));
export const building = (w: Town, id: number) => cache(w).at.get(id);
export const tell = (w: Town, n: News) => { const l = cache(w).news; l.push(n); if (l.length > 200) l.shift(); };

export function footprint(kind: Kind, tile: number) {
  const [a, b] = place(kind).size, out: number[] = [];
  for (let z = 0; z < b; z++) for (let x = 0; x < a; x++) out.push(tile + z * W + x);
  return out;
}
export const centre = (b: { kind: Kind; tile: number }) => { const [a, d] = place(b.kind).size; return { x: tx(b.tile) + (a - 1) / 2, z: tz(b.tile) + (d - 1) / 2 }; };
export const apart = (a: { kind: Kind; tile: number }, b: { kind: Kind; tile: number }) => { const p = centre(a), q = centre(b); return Math.hypot(p.x - q.x, p.z - q.z); };

export const newId = (w: Town) => ++w.ids;
export const seasons = (steps: number) => steps / seasonSteps();
export const inSeasons = (w: Town, n: number) => w.t + Math.round(n * seasonSteps());
export const secs = (s: number) => Math.round(s / STEP);
export const lived = (w: Town, p: { born: number }) => seasons(w.t - p.born) / T.life;
export type Stage = 'child' | 'young' | 'grown' | 'elder';
export const stage = (w: Town, p: Person): Stage => { const l = lived(w, p); return l < T.young ? 'child' : l < T.grown ? 'young' : l < T.elder ? 'grown' : 'elder'; };
export const family = (w: Town, id: FamilyId) => w.families.find((f) => f.id === id);
export const here = (w: Town) => w.families.filter((f) => f.gone === undefined);
export const members = (w: Town, id: FamilyId) => w.people.filter((p) => p.fam === id);
/** Homes of the major families */
export const homes = (w: Town, id?: FamilyId) => w.buildings.filter((b) => b.kind === 'home' && !b.shut && (!id || b.fam === id));
/** Everywhere people live: the families' homes and the townsfolk's blocks */
export const dwellings = (w: Town) => w.buildings.filter((b) => place(b.kind).group === 'home' && !b.shut);
/** Front doors, for counting: a block is several homes */
export const doorsteps = (list: Building[]) => list.reduce((n, b) => n + (b.kind === 'block' ? T.blockHomes : 1), 0);
/** How many people a home or a block has room for */
export const holds = (b: Building) => HOLDS[b.level] * (b.kind === 'block' ? T.blockHomes : 1);
/** Places for workers */
export const hands = (b: Building) => (place(b.kind).hands ?? 0) + (b.up ? T.upHands : 0);
export const residents = (w: Town, b: Building) => w.people.filter((p) => p.home === b.id);
export const afford = (w: Town, c: Cost, spare = 0) => (Object.keys(c) as Good[]).every((g) => w.goods[g] >= c[g]! + spare);
export const spend = (w: Town, c: Cost) => { for (const g of Object.keys(c) as Good[]) w.goods[g] -= c[g]!; };
export const isShop = (k: Kind): k is Shop => place(k).group === 'shop';

/** The one way anything gets into the diary: facts, never sentences. Small lines fade, big ones stay. */
export function write(w: Town, n: Omit<Note, 't'>) {
  w.diary.push({ t: w.t, ...n });
  const small = w.diary.filter((d) => !d.big);
  if (small.length > 250) w.diary.splice(w.diary.indexOf(small[0]), 1);
  tell(w, { k: n.k, fam: n.fam, tile: n.tile, b: n.b });
}
