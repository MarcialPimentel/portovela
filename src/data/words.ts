// Every sentence in the game. The town stores facts; this turns them into words.
import type { Ask, Building, Note, Person, Town } from '../sim/state.ts';
import { FAMILIES, type FamilyId, type Want } from './families.ts';
import type { Kind } from './places.ts';

export const the = (f?: FamilyId) => (f ? `the ${FAMILIES[f].name}s` : 'someone');
export const The = (f?: FamilyId) => (f ? `The ${FAMILIES[f].name}s` : 'Someone');
export const PLACE: Record<Kind, [name: string, about: string]> = {
  farm: ['Farm', 'Grows food.'], lumber: ['Lumber camp', 'Brings in wood. Must stand by the woods.'], quarry: ['Quarry', 'Cuts stone. Must stand by the pale rocks, to the east.'],
  mine: ['Mine', 'Digs metal. Must stand by the blue rocks, up north.'], smithy: ['Smithy', 'Turns metal and wood into tools. Tools help everyone bring home more.'], well: ['Well', 'Water for homes joined to it by a street. Cottages need it to grow.'],
  church: ['Church', 'The village landmark. It goes up once four families are with you.'], bakery: ['Bakery', 'Homes nearby eat less.'], tavern: ['Tavern', 'Feuds nearby heal sooner, and people meet and marry.'],
  carpenter: ['Carpenter', 'Homes nearby grow faster, for less.'], store: ['Store', 'A nearer place to drop off food, wood, stone, metal and tools.'], home: ['Home', ''],
};
export const HOME = ['tent', 'cottage', 'house', 'tall house'];
export const GOOD = { food: 'food', wood: 'wood', stone: 'stone', metal: 'metal', tools: 'tools' };
export const WANT: Record<Want, string> = { kin: 'living near their own', quiet: 'quiet next door', address: 'a good address: a paved street, a well or the church', sea: 'being near the sea', work: 'being close to work', busy: 'a busy street with plenty of neighbours' };
export const SIDE = { with: 'With you', undecided: 'Undecided', against: 'Against you' };
export const REASON: Record<string, string> = {
  'want-kin': 'They live near their own', 'want-quiet': 'Their street is quiet', 'want-address': 'They have a good address', 'want-sea': 'They live by the sea', 'want-work': 'They live close to work', 'want-busy': 'They have plenty of neighbours',
  'miss-kin': 'Their homes are too far apart', 'miss-quiet': 'It’s noisy next door', 'miss-address': 'They want a better address', 'miss-sea': 'They miss the sea', 'miss-work': 'Work is too far away', 'miss-busy': 'Their street is too empty',
  hungry: 'They’ve gone hungry', dry: 'They have no water', water: 'They have water', crowded: 'Their home is too full', house: 'They have a fine house', shop: 'They have a shop of their own', feud: 'They’re in a feud',
  yes: 'You said yes', kept: 'You kept a promise', no: 'You said no', broken: 'You broke a promise', silent: 'You never answered', garden: 'A path went through their garden', pulled: 'You pulled down their shop', sided: 'You took their side', against: 'You took the other side', unhappy: 'They were unhappy for too long',
};
export const ABOUT: Record<string, string> = { farm: 'the farm', shop: 'the shop', room: 'more ground', water: 'water', pave: 'paving their way to work', garden: 'their garden', wedding: 'the wedding', feud: 'the feud', work: 'work' };
export const FEUD: Record<string, string> = { goat: 'a goat in the wrong garden', smoke: 'smoke on washing day', wall: 'a wall', song: 'a rude song', boundary: 'where one garden ends' };
export const reason = (why: string, ask?: string, other?: FamilyId) => (REASON[why] ?? why) + (why === 'feud' && other ? ` with ${the(other)}` : ask && ABOUT[ask] && why !== 'garden' ? `: ${ABOUT[ask]}` : '');
const shop = (k?: string) => (k && k in PLACE ? PLACE[k as Kind][0].toLowerCase() : 'place of their own');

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
    case 'work': return { says: `There’s no work for me. Could we have a ${shop(a.what[0])}?`, why: `${The(a.fam)} would take the work${a.what[0] && (FAMILIES[a.fam].trade as string[]).includes(a.what[0]) ? ': it’s their trade' : ''}.` };
  }
}
export function choiceWords(id: string, a: Ask): string {
  const [verb, what] = id.split(':');
  if (verb === 'later') return a.kind === 'wedding' ? 'Not yet, but you will' : 'Not yet, I promise';
  if (verb === 'no') return a.promised ? 'Break the promise' : 'No';
  if (a.kind === 'shop') return `Yes, a ${shop(what)}`;
  if (a.kind === 'feud') return `Side with ${the(what as FamilyId)}`;
  if (a.kind === 'farm') return 'Yes, I’ll find you land';
  return { room: 'Yes, take some', water: 'Yes, dig a well', pave: 'Yes, pave it', garden: 'Yes, take it back', wedding: 'Yes, with a feast', work: `Yes, a ${shop(a.what[0])}` }[a.kind];
}
/** One line of the diary */
export function line(n: Note): string {
  const F = The(n.fam), f = the(n.fam), O = the(n.other), who = n.who ?? 'Someone', also = n.also ?? 'someone', about = ABOUT[n.what ?? ''] ?? '';
  switch (n.k) {
    case 'arrive': return `${F} came ashore: ${who}, ${also} and their children.`;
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
    case 'new-want': return `${who} isn’t like their parent. ${F} now care most about ${WANT[n.what as Want]}.`;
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
    case 'placed': return `A ${shop(n.what)} was started.`;
    case 'pulled': return `The ${shop(n.what)} was pulled down.`;
    case 'church-start': return 'Four families are with you. Work on the church began.';
    case 'church': return 'The church is finished, and its bell rang for the first time.';
    default: return n.k;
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
export const nameOf = (b: Building) => (b.kind === 'home' ? `${b.shut ? 'Empty' : `${FAMILIES[b.fam!].name}`} ${HOME[b.level]}` : b.fam ? `${FAMILIES[b.fam].name} ${PLACE[b.kind][0].toLowerCase()}` : PLACE[b.kind][0]);
