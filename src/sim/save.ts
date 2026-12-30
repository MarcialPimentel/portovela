// Writing and reading a town. A town from an older build is upgraded a step at a time; one from a newer build is never touched.
import { T } from '../data/tuning.ts';
import { FAMILIES, LEADS, type FamilyId, type Lead } from '../data/families.ts';
import { VERSION } from './town.ts';
import type { Town } from './state.ts';
export const write = (w: Town) => JSON.stringify(w);
/** One entry per version: turns version n into n + 1 */
export const UPGRADES: Record<number, (old: any) => any> = {
  1: (w) => ({ ...w, nextBoat: w.t }), // build 18, before townsfolk. Everything else in it still means the same
  2: (w) => ({ ...w, most: Math.max(w.people.length, w.buildings.some((b: any) => b.kind === 'church') ? T.churchAt : 0), lean: false }), // before town sizes. A town with a church has everything open
  3: four,
};
/** Before the four families. The Bellinis and Vitales stay if they already live here; they lead nothing until their districts come. */
function four(w: any) {
  const guests = ['bellini', 'vitale'], waiting = w.waiting.filter((id: string) => !guests.includes(id)), lead = Object.keys(LEADS) as Lead[];
  const left = lead.filter((l) => w.families.some((f: any) => f.id === LEADS[l] && f.gone !== undefined));
  const families = w.families.map((f: any) => ({ ...f, care: 2, want: FAMILIES[f.id as FamilyId].want ?? (f.gone === undefined ? left.shift() : undefined) ?? 'busy' }));
  return { ...w, families, waiting, landed: null, favours: [] };
}
/** `old`: it was written by an older version, and that writing must be kept as it is */
export type Read = { town: Town; old?: true } | { why: 'newer' | 'damaged' };
export function read(text: string): Read {
  try {
    let w = JSON.parse(text);
    if (typeof w?.version !== 'number') return { why: 'damaged' };
    if (w.version > VERSION) return { why: 'newer' };
    const old = w.version < VERSION;
    while (w.version < VERSION) { const from = w.version; w = UPGRADES[from](w); w.version = from + 1; }
    const lists = ['buildings', 'people', 'dead', 'families', 'waiting', 'asks', 'reactions', 'favours', 'feuds', 'ties', 'diary'];
    if (!w.land?.rows?.length || !w.goods || !w.streets || !Number.isFinite(w.t) || lists.some((k) => !Array.isArray(w[k]))) return { why: 'damaged' };
    return { town: w, ...(old ? { old: true as const } : {}) };
  } catch { return { why: 'damaged' }; }
}
