// The town's luck. The state is one number, saved with the town, so the same seed and choices give the same town.
export function roll(luck: { seed: number }) {
  let t = (luck.seed = (luck.seed + 0x6d2b79f5) | 0);
  t = Math.imul(t ^ (t >>> 15), 1 | t);
  t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
}
export const pick = <T>(luck: { seed: number }, list: readonly T[]) => list[Math.floor(roll(luck) * list.length)];
