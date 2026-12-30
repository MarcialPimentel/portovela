// Writing and reading a town. A town from an older build is upgraded a step at a time; one from a newer build is never touched.
import { VERSION } from './town.ts';
import type { Town } from './state.ts';
export const write = (w: Town) => JSON.stringify(w);
/** One entry per version: turns version n into n + 1 */
export const UPGRADES: Record<number, (old: any) => any> = {
  1: (w) => ({ ...w, nextBoat: w.t }), // build 18, before townsfolk. Everything else in it still means the same
};
/** `old`: it was written by an older version, and that writing must be kept as it is */
export type Read = { town: Town; old?: true } | { why: 'newer' | 'damaged' };
export function read(text: string): Read {
  try {
    let w = JSON.parse(text);
    if (typeof w?.version !== 'number') return { why: 'damaged' };
    if (w.version > VERSION) return { why: 'newer' };
    const old = w.version < VERSION;
    while (w.version < VERSION) { const from = w.version; w = UPGRADES[from](w); w.version = from + 1; }
    const lists = ['buildings', 'people', 'dead', 'families', 'waiting', 'asks', 'reactions', 'feuds', 'ties', 'diary'];
    if (!w.land?.rows?.length || !w.goods || !w.streets || !Number.isFinite(w.t) || lists.some((k) => !Array.isArray(w[k]))) return { why: 'damaged' };
    return { town: w, ...(old ? { old: true as const } : {}) };
  } catch { return { why: 'damaged' }; }
}
