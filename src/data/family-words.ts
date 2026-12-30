// Every sentence about the major families: who they are, what they ask, what you can answer, and their lines in the diary.
import type { Stake } from '../sim/asks.ts';
import { tradeFor } from '../sim/estates.ts';
import { family, type Ask, type Note, type Town } from '../sim/state.ts';
import { FAMILIES, type FamilyId, type Lead, type Want } from './families.ts';
import type { Kind } from './places.ts';
import { T } from './tuning.ts';
import { shop } from './words.ts';

export const the = (f?: FamilyId) => (f ? `the ${FAMILIES[f].name}s` : 'someone');
export const The = (f?: FamilyId) => (f ? `The ${FAMILIES[f].name}s` : 'Someone');
export const WANT: Record<Want, string> = { fields: 'a farm close by and open ground around their plot', sea: 'a jetty near their plot, with the shore beside it kept clear', forge: 'a smithy next door and a paved way to a mine', quiet: 'a paved street with no noisy work nearby', busy: 'a busy street with plenty of neighbours' };
/** What each of the four does for the town while it's with you, and to it while it's against you */
export const GIVES: Record<Lead, [short: string, with_: string, against: string]> = {
  fields: ['good for farms', 'Farms on their estate bring in more.', 'Farms on their estate bring in less.'],
  sea: ['good for fish and newcomers', 'Jetties bring in more food, and boats bring more people.', 'Boats bring fewer people.'],
  forge: ['good for tools and upgrades', 'Upgrades cost fewer tools.', 'Upgrades cost more, and tools wear out faster.'],
  quiet: ['good for tall houses', 'Blocks can become tall houses, which hold more people.', 'No block grows higher than a cottage.'],
};
/** Why a plot would never suit them, in the hint while you choose */
export const PLOT: Record<string, string> = { open: 'Too built up for the open ground they want', shore: 'Too far from the shore for the jetty they want', noise: 'Too near noisy work for the quiet they want' };
export const SIDE = { with: 'With you', undecided: 'Undecided', against: 'Against you' };
export const REASON: Record<string, string> = {
  'want-fields': 'They have a farm and open ground', 'want-sea': 'They have their jetty and a clear shore', 'want-forge': 'They have a smithy next door and a paved way to the mine', 'want-quiet': 'Their street is paved and quiet', 'want-busy': 'They have plenty of neighbours',
  'miss-farm': 'There’s no farm near their plot', 'miss-open': 'They’re hemmed in by buildings', 'miss-jetty': 'There’s no jetty near their plot', 'miss-shore': 'Other buildings crowd their jetty', 'miss-smithy': 'There’s no smithy next door', 'miss-mine': 'No path joins them to a mine', 'miss-mineway': 'The way to the mine isn’t paved', 'miss-noise': 'There’s noisy work near their home', 'miss-paving': 'Their street isn’t paved', 'miss-company': 'Their street is too empty',
  favour: 'You granted what they asked', takenback: 'You took back what you’d granted', 'slight-field': 'You kept a field open', 'slight-beach': 'You gave away the beach', 'slight-smithy': 'You let a second smithy in', 'slight-hush': 'You hushed the smithies',
  hungry: 'They’ve gone hungry', dry: 'They have no water', water: 'They have water', house: 'They have a fine house', shop: 'They have a shop of their own', feud: 'They’re in a feud',
  yes: 'You said yes', kept: 'You kept a promise', no: 'You said no', broken: 'You broke a promise', silent: 'You never answered', garden: 'A path went through their garden', pulled: 'You pulled down their shop', sided: 'You took their side', against: 'You took the other side', unhappy: 'They were unhappy for too long',
};
export const ABOUT: Record<string, string> = { farm: 'the farm', shop: 'the shop', room: 'more ground', water: 'water', pave: 'paving their way to work', garden: 'their garden', wedding: 'the wedding', feud: 'the feud', work: 'work', field: 'keeping a field open', beach: 'the whole beach', smithy: 'a second smithy', hush: 'quiet hours' };
export const FEUD: Record<string, string> = { goat: 'a goat in the wrong garden', smoke: 'smoke on washing day', wall: 'a wall', song: 'a rude song', boundary: 'where one garden ends' };
export const reason = (why: string, ask?: string, other?: FamilyId) => (REASON[why] ?? why) + (why === 'feud' && other ? ` with ${the(other)}` : why.startsWith('slight-') && other ? ` for ${the(other)}` : ask && ABOUT[ask] && why !== 'garden' ? `: ${ABOUT[ask]}` : '');
/** What the person says, and why it came up */
export function askWords(w: Town, a: Ask): { says: string; why: string } {
  const who = w.people.find((p) => p.id === a.who), other = a.otherWho ? w.people.find((p) => p.id === a.otherWho) : undefined, feud = w.feuds.find((f) => (f.a === a.fam && f.b === a.other) || (f.b === a.fam && f.a === a.other));
  switch (a.kind) {
    case 'farm': return { says: 'We’re hungry, and we know how to farm. Will you give us land for one?', why: 'They brought a little food with them, and it’s running down.' };
    case 'shop': return { says: 'We’d like to open a shop, right here. What does the street need?', why: `${The(a.fam)} have hands to spare, and ${a.n} home${a.n === 1 ? ' is' : 's are'} close enough to use it.` };
    case 'room': return { says: 'We’d build higher, but we’ve no ground to grow into. Could we have more?', why: `Each stage of a home needs two tiles of garden. Theirs has ${a.n}.` };
    case 'water': return { says: 'We carry every bucket from the stream. Could our street have a well?', why: `${a.n} home${a.n === 1 ? ' has' : 's have'} no water. Without it, cottages stop growing.` };
    case 'pave': return { says: 'It’s mud all the way to work. Will you pave it?', why: `They walk ${a.n} tiles of dirt each way. Paving makes them faster.` };
    case 'garden': return { says: 'That path goes right through our garden. Can we have it back?', why: 'Nobody would be cut off without it.' };
    case 'wedding': return { says: `${other?.name ?? 'Someone'} and I want to marry. Will you give us your blessing?`, why: `${who?.name ?? 'Someone'} is a ${FAMILIES[a.fam].name} and ${other?.name ?? 'the other'} is a ${a.other ? FAMILIES[a.other].name : ''}. A wedding ties the two families together, and a feast costs food.` };
    case 'feud': return { says: `It’s ${the(a.other)}. Tell them they’re wrong!`, why: `They fell out over ${FEUD[feud?.why ?? ''] ?? 'something small'}. Take a side and it ends, but the other family will remember.` };
    case 'work': return { says: `There’s no work for me. Could we have a ${shop(a.what[0])}?`, why: `${The(a.fam)} would take the work${a.what[0] && tradeFor(family(w, a.fam)!).includes(a.what[0] as Kind) ? ': it’s their trade' : ''}.` };
    case 'field': return { says: 'This ground should stay open, for good. Will you promise us that nobody builds on it?', why: `It’s ${a.n} tiles, marked on the ground. You can take it back later, but they won’t forget it.` };
    case 'beach': return { says: 'Give us the whole beach, and nobody else on it. We’ll fill the town with fish.', why: 'Shops and workplaces on the sand by their jetty would be pulled down. You can take it back later, but they won’t forget it.' };
    case 'smithy': return { says: 'One forge isn’t enough. Let us have a second smithy by our estate.', why: 'It would stand on the marked ground. You can pull it down later, but they won’t forget it.' };
    case 'hush': return { says: 'The hammering never stops. Make the smithies keep quiet hours.', why: 'You can end it later, but they won’t forget it.' };
  }
}
export function choiceWords(id: string, a: Ask): string {
  const [verb, what] = id.split(':');
  if (verb === 'later') return a.kind === 'wedding' ? 'Not yet, but you will' : 'Not yet, I promise';
  if (verb === 'no') return a.promised ? 'Break the promise' : 'No';
  if (a.kind === 'shop') return `Yes, a ${shop(what)}`;
  if (a.kind === 'feud') return `Side with ${the(what as FamilyId)}`;
  if (a.kind === 'farm') return 'Yes, I’ll find you land';
  return { room: 'Yes, take some', water: 'Yes, dig a well', pave: 'Yes, pave it', garden: 'Yes, take it back', wedding: 'Yes, with a feast', work: `Yes, a ${shop(a.what[0])}`, field: 'Yes, keep it open', beach: 'Yes, it’s yours', smithy: 'Yes, a second smithy', hush: 'Yes, quiet hours' }[a.kind];
}
const GAINS: Record<string, string> = {
  farm: 'somewhere to work', food: 'food', shop: 'a shop of their own', room: 'ground to build higher', water: 'water', pave: 'a quicker walk', garden: 'their garden', wedding: 'a wedding with your blessing', sided: 'if you side with them', work: 'work', near: 'homes near enough to use it',
  field: 'open ground for good', beach: 'the whole shore', smithy: 'a second forge', hush: 'peace on their street',
};
const part = (n: number) => `${Math.round(n * 100)}%`;
export const TOWN: Record<string, string> = { food: 'more food', pave: 'everyone walks faster there', work: 'another place to work', field: `every farm in town brings in ${T.fieldLoad} more in every load`, beach: `about ${part(T.beachBoats)} more people on every boat, and jetties bring in ${T.beachLoad} more in every load`, smithy: 'another smithy, so more tools', hush: `making blocks of homes better costs ${part(1 - T.hushCheap)} less` };
const PAYS: Record<string, string> = {
  want: 'it takes away what they care most about', sided: 'if you side against them', field: 'they can’t be with you while it lasts, so no help with fish or boats', beach: 'they can’t be with you while it lasts, so no help with farms', smithy: 'they can’t be with you while it lasts, so no new tall houses', hush: 'they can’t be with you while it lasts, so no cheaper upgrades',
};
const COSTS: Record<string, string> = { ground: 'that ground becomes their garden', path: 'the path goes', feast: 'the food for the feast', hush: `smithies take ${part(T.hush - 1)} longer over every tool` };
/** One line of who gains or who pays */
export function stakeWords(s: Stake): string {
  if (s.who !== 'town') return `${The(s.who)}: ${s.key.startsWith('lose-') ? `their ${shop(s.key.slice(5))} is pulled down` : s.up ? GAINS[s.key] : `${s.what ? `if it’s a ${shop(s.what)}, ` : ''}${PAYS[s.key]}`}`;
  if (s.key.startsWith('lose-')) return `The town: a ${shop(s.key.slice(5))} is pulled down`;
  if (s.up) return `The town: ${s.key === 'near' ? `${s.n} home${s.n === 1 ? '' : 's'} near enough to use it` : s.key === 'water' ? `water for ${s.n} home${s.n === 1 ? '' : 's'}` : TOWN[s.key]}`;
  return `The town: ${s.key === 'field' ? `${s.n} tiles nobody can build on` : COSTS[s.key]}`;
}
/** One line of the diary about a major family, or '' when it's about the town */
export function familyLine(n: Note): string {
  const F = The(n.fam), f = the(n.fam), O = the(n.other), who = n.who ?? 'Someone', also = n.also ?? 'someone', about = ABOUT[n.what ?? ''] ?? '';
  switch (n.k) {
    case 'arrive': return `${F} came ashore: ${who}, ${also} and their children.`;
    case 'landed': return `${F} are waiting in their boat for you to choose a plot.`;
    case 'resettled': return `${F} moved to another plot, and you paid for it.`;
    case 'cares-more': return `${who} cares more than most about ${WANT[n.what as Want]}. It counts for more with ${f} now.`;
    case 'cares-less': return `${who} is easier to please. ${WANT[n.what as Want][0].toUpperCase()}${WANT[n.what as Want].slice(1)} counts for less with ${f} now.`;
    case 'cares': return `${who} cares about ${WANT[n.what as Want]}, as much as ${f} always did.`;
    case 'takenback': return `You took back what you’d granted ${f}: ${about}.`;
    case 'home-1': return `${F} swapped their tent for a cottage.`;
    case 'home-2': return `${F} added a floor to their home.`;
    case 'home-3': return `${F} have the tall house they wanted.`;
    case 'own-home': return `${who} and ${also} set up a home of their own.`;
    case 'wed-blessed': return `${who} and ${also} married with your blessing. ${also} joins ${f}.`;
    case 'wed-eloped': return `${who} and ${also} married without your blessing. ${also} joins ${f}.`;
    case 'wed-joined': return `Turned down, ${also} left ${O} and married ${who}, one of ${f}, whom you’d helped.`;
    case 'wed-met': return `${who} and ${also} fell in love and married. ${also} joins ${f}.`;
    case 'wed-away': return `${who} married ${also}, from down the coast, who joins ${f}.`;
    case 'birth': return `${who} was born to ${also} and ${n.what}, of ${f}.`;
    case 'death': return `${who}, one of ${f}, died of old age.`;
    case 'heir': return `${who} took over from ${n.also ?? 'their parent'} as head of ${f}.`;
    case 'head': return `${who} now speaks for ${f}.`;
    case 'new-want': return `${who} isn’t like their parent, and wanted something else for ${f}.`;
    case 'relative': return `With nobody left to lead ${f}, a relative, ${who}, came by boat to keep the name.`;
    case 'sail': return n.why === 'hungry' ? `${who}, one of ${f}, sailed away hungry.` : `${who}, one of ${f}, left for the next town because you ${n.why === 'silent' ? 'never answered' : 'said no'} about ${about}.`;
    case 'warning': return `${F} have had enough. If nothing changes, they’ll leave within a season.`;
    case 'family-gone': return `${F} sailed away for good. ${REASON[n.why ?? ''] ?? 'They were unhappy'}. Their shutters are closed.`;
    case 'ask': return `${who}, one of ${f}, asked about ${about}.`;
    case 'promise': return `You promised ${f}: ${about}.`;
    case 'yes': return `You said yes to ${f} about ${about}.`;
    case 'kept': return `You kept your promise to ${f} about ${about}.`;
    case 'no': return `You said no to ${f} about ${about}.`;
    case 'broken': return `You broke your promise to ${f} about ${about}.`;
    case 'silent': return `${F} waited a season to talk about ${about}. You never came.`;
    case 'elsewhere': return `${F} didn’t wait for you. They built a ${shop(n.why)} their own way.`;
    case 'moved': return `${F} packed up and moved, because you ${n.why === 'silent' ? 'never answered' : 'said no'} about ${about}.`;
    case 'grumble': return `${F} are telling everyone how you ${n.why === 'silent' ? 'never answered' : 'turned them down'} about ${about}.`;
    case 'feud': return `${F} and ${O} fell out over ${FEUD[n.why ?? ''] ?? 'something small'}.`;
    case 'feud-settled': return `You took ${f}’ side against ${O}. The feud is over.`;
    case 'feud-tavern': return `${F} and ${O} made up over a jug at the tavern.`;
    case 'feud-faded': return `${F} and ${O} forgot what they were fighting about.`;
    case 'garden-cut': return `You ran a path or a building through ${f}’ garden.`;
    case 'side-with': return `${F} are with you now.${n.why ? ` ${REASON[n.why] ?? ''}.` : ''}`;
    case 'side-undecided': return `${F} aren’t sure about you any more.${n.why ? ` ${REASON[n.why] ?? ''}.` : ''}`;
    case 'side-against': return `${F} have turned against you.${n.why ? ` ${REASON[n.why] ?? ''}.` : ''}`;
    default: return '';
  }
}
