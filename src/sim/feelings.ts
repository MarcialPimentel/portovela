// How families feel about you. Memories change in remember() only, and it always wants a reason (pillar 3).
import type { FamilyId } from '../data/families.ts';
import { T } from '../data/tuning.ts';
import { favourOf, rival } from './estates.ts';
import { hasWater, lacks } from './land.ts';
import { family, homes, isShop, members, seasons, write, type AskKind, type Side, type Town } from './state.ts';

export function remember(w: Town, id: FamilyId, n: number, why: string, more: { ask?: AskKind; other?: FamilyId } = {}) {
  const f = family(w, id);
  if (!f || !n) return;
  f.memory.push({ t: w.t, n, why, ...more });
  if (f.memory.length > 24) f.memory.shift();
}
/** What an old memory still counts for: it loses a step every few seasons, but the diary keeps it */
export const weight = (w: Town, m: { t: number; n: number }) => Math.sign(m.n) * Math.max(0, Math.abs(m.n) - Math.floor(seasons(w.t - m.t) / T.fade));
export type Reason = { why: string; n: number; other?: FamilyId };
/** How things stand right now, whatever you did before. The fairness rule: a bad one is only allowed here if the player can end it by building, moving or answering (tests/fair.test.ts) */
export function standing(w: Town, id: FamilyId): Reason[] {
  const f = family(w, id), own = homes(w, id), home = own[0], out: Reason[] = [];
  if (!f || !home) return out;
  const lack = lacks(w, f.want, home), other = rival(w, f);
  if (home.level > 0 && (!lack || seasons(w.t - f.came) > T.settling)) out.push(lack ? { why: `miss-${lack}`, n: -f.care } : { why: `want-${f.want}`, n: f.care });
  if (favourOf(w, id)) out.push({ why: 'favour', n: T.favour });
  if (other && favourOf(w, other.id)) out.push({ why: `slight-${favourOf(w, other.id)!.kind}`, n: -T.slight, other: other.id });
  if (members(w, id).some((p) => p.hunger >= 4)) out.push({ why: 'hungry', n: -2 });
  if (own.some((b) => b.level > 0)) { if (own.some((b) => hasWater(w, b))) out.push({ why: 'water', n: 1 }); else if (seasons(w.t - f.came) > 3) out.push({ why: 'dry', n: -1 }); }
  if (own.some((b) => b.level > 1)) out.push({ why: 'house', n: 1 });
  if (w.buildings.some((b) => b.fam === id && isShop(b.kind))) out.push({ why: 'shop', n: 1 });
  for (const e of w.feuds) if (e.a === id || e.b === id) out.push({ why: 'feud', n: -1, other: e.a === id ? e.b : e.a });
  return out;
}
export function mood(w: Town, id: FamilyId) {
  const f = family(w, id);
  if (!f) return 0;
  const old = Math.max(-6, Math.min(6, f.memory.reduce((s, m) => s + weight(w, m), 0)));
  return old + standing(w, id).reduce((s, r) => s + r.n, 0);
}
export const side = (w: Town, id: FamilyId): Side => family(w, id)?.side ?? 'undecided';
/** Families change sides one step past the line and change back one step inside it, so they don't flicker */
export function takeSides(w: Town) {
  for (const f of w.families) {
    if (f.gone !== undefined) continue;
    const m = mood(w, f.id), was = f.side, r = rival(w, f), slighted = !!r && !!favourOf(w, r.id); // nobody is with you while its rival has a favour from you, however kind you've been
    f.side = !slighted && (m >= T.side || (was === 'with' && m >= T.side - 1)) ? 'with' : m <= -T.side || (was === 'against' && m <= 1 - T.side) ? 'against' : 'undecided';
    if (f.side !== was) write(w, { k: `side-${f.side}`, fam: f.id, why: lastReason(w, f.id, f.side === 'against' || (f.side === 'undecided' && was === 'with') ? -1 : 1), big: true });
    if (f.side !== 'against') f.warned = false;
  }
}
function lastReason(w: Town, id: FamilyId, sign: number) {
  const f = family(w, id)!, all = [...[...f.memory].reverse().map((m) => ({ why: m.why, n: weight(w, m) })), ...standing(w, id)].filter((r) => Math.sign(r.n) === sign);
  return all.sort((a, b) => Math.abs(b.n) - Math.abs(a.n))[0]?.why ?? ''; // the strongest, and the newest of those
}
