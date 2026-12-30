// What the town's size opens, and what one worksite upgrade costs. The one place for both: the build bar, its hints and command() all ask here.
import { place, type Cost, type Kind } from '../data/places.ts';
import { T } from '../data/tuning.ts';
import { building, holds, residents, type Building, type Town } from './state.ts';
import { strength } from './estates.ts';
import { blocks, foodShort, trouble } from './blocks.ts';
import { DIRT, far } from './ways.ts';

/** The town's sizes, smallest first. Each is also the key of its words: OPENS and REFUSED in words.ts */
export const SIZES = ['shopsAt', 'upgradesAt', 'churchAt'] as const;
export type Size = (typeof SIZES)[number];
/** What was opened stays open: only the most people the town ever had counts */
export const reached = (w: Town, s: Size) => w.most >= T[s];
export const nextSize = (w: Town) => SIZES.find((s) => !reached(w, s));
const wants = (what: Kind | 'upgrade'): Size | undefined => (what === 'upgrade' ? 'upgradesAt' : what === 'church' ? 'churchAt' : place(what).group === 'shop' ? 'shopsAt' : undefined);
/** Why the town can't build this yet (a key in REFUSED, words.ts), or '' when it can */
export function locked(w: Town, what: Kind | 'upgrade'): string { const s = wants(what); return s && !reached(w, s) ? s : ''; }

/** What an upgrade costs. The one place for its price: the smiths make it cheaper or dearer. */
export function upgradeCost(w: Town): Cost { const times = { 1: T.forgeCheap, 0: 1, '-1': T.forgeDear }[strength(w, 'forge')]!; return { tools: Math.ceil(T.upTools * times) }; }
export const upgradable = (b: Building) => place(b.kind).group === 'work' && !b.up;

/** What's holding the town's growth back right now, or '' while boats bring people. 'homes': only the lack of a new block */
export type Hold = '' | 'food' | 'water' | 'distance' | 'homes';
export function holding(w: Town): Hold {
  if (foodShort(w)) return longWalks(w) ? 'distance' : 'food';
  const all = blocks(w), room = all.filter((b) => residents(w, b).length < holds(b));
  if (room.some((b) => trouble(w, b) !== 'path')) return '';
  if (room.length) return 'distance';
  return all.some((b) => b.level < 3 && trouble(w, b) === 'water') ? 'water' : 'homes';
}
/** Do the people growing food spend longer walking than working? Paving, a store or homes nearby would bring more in. */
export function longWalks(w: Town) {
  const drops = w.buildings.filter((b) => b.kind === 'store' && !b.shut);
  let walk = 0, n = 0;
  for (const p of w.people) {
    const b = building(w, p.job), h = building(w, p.home);
    if (!b || !h || place(b.kind).makes !== 'food') continue;
    n++; walk += (2 * Math.min(...[h, ...drops].map((o) => far(w, b, o)))) / DIRT / T.walk;
  }
  return n > 0 && walk / n > T.workTime;
}
