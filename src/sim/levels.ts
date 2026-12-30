// What the town has to be before something opens. The one place for that rule: the build bar, its hints and command() all ask here.
import type { Kind } from '../data/places.ts';
import type { Town } from './state.ts';

/** Why the town can't build this yet (a key in REFUSED, words.ts), or '' when it can. Everything is open for now; shops from 30 people and the rest of docs/next-build.md's town levels go here. */
export const locked = (_w: Town, _kind: Kind): string => '';
