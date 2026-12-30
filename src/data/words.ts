// Every sentence about the town. The town stores facts; this turns them into words. Sentences about the major families are in family-words.ts.
import type { Building, Note, Person, Town } from '../sim/state.ts';
import { FAMILIES } from './families.ts';
import { familyLine } from './family-words.ts';
import type { Kind } from './places.ts';

export const PLACE: Record<Kind, [name: string, about: string]> = {
  farm: ['Farm', 'Grows food.'], lumber: ['Lumber camp', 'Brings in wood. Must stand by the woods.'], quarry: ['Quarry', 'Cuts stone. Must stand by the pale rocks, to the east.'],
  mine: ['Mine', 'Digs metal. Must stand by the blue rocks, up north.'], smithy: ['Smithy', 'Turns metal and wood into tools. Tools help everyone bring home more.'], well: ['Well', 'Water for homes joined to it by a street. Homes need it to improve.'],
  church: ['Church', 'The village landmark. It goes up once four families are with you.'], bakery: ['Bakery', 'People living nearby eat less.'], tavern: ['Tavern', 'Feuds nearby heal sooner, and people meet and marry.'],
  carpenter: ['Carpenter', 'Homes nearby improve faster, for less.'], store: ['Store', 'A nearer place to drop off food, wood, stone, metal and tools.'], home: ['Home', ''],
  block: ['Block of homes', 'Four homes round a garden. Townsfolk move in while there’s food, and improve them once there’s a well.'],
};
export const HOME = ['tent', 'cottage', 'house', 'tall house'];
export const GOOD = { food: 'food', wood: 'wood', stone: 'stone', metal: 'metal', tools: 'tools' };
export const shop = (k?: string) => (k && k in PLACE ? PLACE[k as Kind][0].toLowerCase() : 'place of their own');

/** One line of the diary */
export function line(n: Note): string {
  switch (n.k) {
    case 'placed': return `A ${shop(n.what)} was started.`;
    case 'pulled': return `The ${shop(n.what)} was pulled down.`;
    case 'church-start': return 'Four families are with you. Work on the church began.';
    case 'church': return 'The church is finished, and its bell rang for the first time.';
    case 'short': return 'Food ran short, and some townsfolk sailed away.';
    default: return familyLine(n) || n.k;
  }
}
export const REFUSED: Record<string, string> = {
  ground: 'Needs flat, open ground', taken: 'Something’s already here', forest: 'Must stand by the woods', rock: 'Must stand by the pale rocks, to the east', ore: 'Must stand by the blue rocks, up north', one: 'One church is enough', goods: 'Not enough yet. What’s missing is in red below',
  wood: 'No wood left. People without work gather a little by hand', stone: 'Paving needs stone, from a quarry', nothing: 'Nothing to do here', home: 'People live here', pave: 'Drag along a dirt path to pave it', church: 'The church stays', answer: 'That can’t be done right now',
};
export function doing(w: Town, p: Person): string {
  const at = (id: number) => { const b = w.buildings.find((o) => o.id === id); return b ? (b.kind === 'home' ? 'home' : `the ${PLACE[b.kind][0].toLowerCase()}`) : 'home'; };
  if (p.doing === 'wave' || p.then === 'wave') return 'Waiting to talk to you';
  if (p.hunger >= 3) return 'Hungry, and looking for food';
  if (p.doing === 'work') return `Working at ${at(p.inside)}`;
  if (p.doing === 'gather') return p.then === 'play' ? 'Enjoying the air' : 'Gathering by hand';
  if (p.doing === 'walk') return p.carry ? `Carrying ${GOOD[p.carry]} to ${at(p.goal)}` : `Walking to ${at(p.goal)}`;
  if (p.doing === 'stroll') return p.then === 'gather' ? 'Off to gather by hand' : p.then === 'play' ? 'Out for a stroll' : 'Walking home';
  return 'At home';
}
export const nameOf = (b: Building) => (b.kind === 'block' ? `Block of ${HOME[b.level]}s` : b.kind === 'home' ? `${b.shut ? 'Empty' : `${FAMILIES[b.fam!].name}`} ${HOME[b.level]}` : b.fam ? `${FAMILIES[b.fam].name} ${PLACE[b.kind][0].toLowerCase()}` : PLACE[b.kind][0]);
