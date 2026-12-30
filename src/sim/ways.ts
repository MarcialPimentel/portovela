// Finding the way: one map per destination over the street tiles, worked out the first time someone goes there.
import { cache, footprint, W, type Building, type Town } from './state.ts';

export const DIRT = 17, PAVED = 10;
const SIDES = [-W, -1, 1, W];
/** The street tiles a building's people step out onto */
export function doors(w: Town, b: Building) {
  const known = cache(w).doors, had = known.get(b.id);
  if (had) return had;
  const own = new Set(footprint(b.kind, b.tile)), out: number[] = [];
  for (const t of own) for (const s of SIDES) if (!own.has(t + s) && w.streets[t + s] && !out.includes(t + s)) out.push(t + s);
  known.set(b.id, out.sort((p, q) => p - q));
  return out;
}
export function wayTo(w: Town, b: Building) {
  const ways = cache(w).ways, had = ways.get(b.id);
  if (had) return had;
  const far = new Map<number, number>(), rounds: number[][] = [];
  const reach = (t: number, d: number) => { if ((far.get(t) ?? Infinity) > d) { far.set(t, d); (rounds[d] ??= []).push(t); } };
  for (const d of doors(w, b)) reach(d, 0);
  for (let d = 0; d < rounds.length; d++) for (const t of rounds[d] ?? []) if (far.get(t) === d) for (const s of SIDES) if (w.streets[t + s]) reach(t + s, d + (w.streets[t] === 2 ? PAVED : DIRT));
  ways.set(b.id, far);
  return far;
}
/** The door to leave `from` by, or -1 when no street joins the two */
export function leaveBy(w: Town, from: Building, to: Building) {
  const m = wayTo(w, to);
  let best = -1, low = Infinity;
  for (const d of doors(w, from)) { const f = m.get(d); if (f !== undefined && f < low) { low = f; best = d; } }
  return best;
}
export function far(w: Town, from: Building, to: Building) { const d = leaveBy(w, from, to); return d < 0 ? Infinity : wayTo(w, to).get(d)!; }
/** The dirt still on the way between two buildings, or nothing when no street joins them */
export function dirtOn(w: Town, from: Building, to: Building) {
  const out: number[] = [];
  for (let t = leaveBy(w, from, to); t >= 0; t = onward(w, t, to)) if (w.streets[t] === 1) out.push(t);
  return out;
}
/** The next street tile towards a destination, or -1 when there is none */
export function onward(w: Town, tile: number, to: Building) {
  const m = wayTo(w, to);
  let best = -1, low = m.get(tile) ?? Infinity;
  for (const s of SIDES) { const f = m.get(tile + s); if (f !== undefined && f < low) { low = f; best = tile + s; } }
  return best;
}
