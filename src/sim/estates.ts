// What the major families do to the town: their estates, what each is good for, and the favours you've granted them.
import { FAMILIES, LEADS, leads, RIVAL, type FamilyId, type Lead, type Want } from '../data/families.ts';
import type { Kind } from '../data/places.ts';
import { T } from '../data/tuning.ts';
import { apart, building, here, homes, type Building, type Family, type Favour, type Town } from './state.ts';

/** Which family's estate a building stands in: the nearest major home within reach, or none. The one place to ask. */
export function estateOf(w: Town, b: { kind: Kind; tile: number }): FamilyId | undefined {
  let best: FamilyId | undefined, near: number = T.estate;
  for (const h of homes(w)) { const d = apart(h, b); if (d < near || (d === near && !best)) { near = d; best = h.fam; } }
  return best;
}
/** The family's first home, on the plot you chose. Its want is judged from here. */
export const seat = (w: Town, id: FamilyId) => homes(w, id)[0] as Building | undefined;
/** The family that leads something now: one of the four, or the spare that took its place */
export const leader = (w: Town, want: Lead): Family | undefined => here(w).find((f) => f.want === want);
export const rival = (w: Town, f: Family) => (leads(f.want) ? leader(w, RIVAL[f.want]) : undefined);
/** 1 while that family is with you, -1 while it's against you, or 0 */
export const strength = (w: Town, want: Lead) => { const s = leader(w, want)?.side; return s === 'with' ? 1 : s === 'against' ? -1 : 0; };
export const tradeFor = (f: { id: FamilyId; want: Want }): Kind[] => FAMILIES[f.id].trade ?? (leads(f.want) ? FAMILIES[LEADS[f.want]].trade! : []);

/** A favour lasts until you take it back, or its smithy is pulled down. Its rival minds for just as long. */
export const favour = (w: Town, kind: Favour['kind']) => w.favours.find((o) => o.kind === kind && (kind !== 'smithy' || building(w, o.b)));
export const favourOf = (w: Town, id: FamilyId) => w.favours.find((o) => o.fam === id && favour(w, o.kind) === o);
/** Ground you promised to keep clear */
export const kept = (w: Town, t: number) => w.favours.some((o) => o.tiles.includes(t));

/** More, or less, in each load because of who leads that work and how they feel about you */
export function helpFrom(w: Town, b: Building) {
  if (b.kind === 'jetty') return (strength(w, 'sea') > 0 ? T.seaLoad : 0) + (favour(w, 'beach') ? T.beachLoad : 0);
  if (b.kind !== 'farm') return 0;
  const s = strength(w, 'fields');
  return (s && estateOf(w, b) === leader(w, 'fields')?.id ? s : 0) + (favour(w, 'field') ? T.fieldLoad : 0); // the favour is for the whole town, not only their estate
}
/** How many of the newcomers who'd like to come find a place on the boat */
export const boatShare = (w: Town) => 1 + strength(w, 'sea') * T.seaBoats + (favour(w, 'beach') ? T.beachBoats : 0);
/** How far homes in a block can go: tall houses need the builders' family with you */
export const highest = (w: Town) => 2 + strength(w, 'quiet');
/** The family stopping this block from improving, if any: its own estate's, or the one that leads building */
export function stoppedBy(w: Town, b: Building): FamilyId | undefined {
  const id = estateOf(w, b);
  if (id && here(w).some((f) => f.id === id && f.side === 'against')) return id;
  return b.level < 3 && b.level >= highest(w) ? leader(w, 'quiet')?.id : undefined;
}
