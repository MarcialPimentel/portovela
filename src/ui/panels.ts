// Menus as plain HTML. Each piece is written again only when its text changes, so buttons keep their focus.
import { FAMILIES, type FamilyId } from '../data/families.ts';
import { SIDE, the, The, WANT } from '../data/family-words.ts';
import { BUILD, place, type Good, type Kind } from '../data/places.ts';
import { T, seasonSteps } from '../data/tuning.ts';
import { enoughFood, blockCost, blocks, neighbourhood, trouble } from '../sim/blocks.ts';
import { estateOf, highest, stoppedBy } from '../sim/estates.ts';
import { side } from '../sim/feelings.ts';
import { hasWater } from '../sim/land.ts';
import { holding, locked, nextSize, reached, upgradable, upgradeCost } from '../sim/levels.ts';
import { growCost, leaves } from '../sim/lives.ts';
import { meal, raising, workers } from '../sim/people.ts';
import { building, doorsteps, dwellings, family, hands, here, holds, homes, isShop, residents, stage, type Building, type Town } from '../sim/state.ts';
import { far } from '../sim/ways.ts';
import { count, doing, HOLD, HOME, nameOf, OPENS, PLACE, REFUSED } from '../data/words.ts';
import { cap, CLOSE as x, esc, lines, missing, price, season } from './bits.ts';
import { askPanel, familyPanel, landedPanel } from './family-panels.ts';
import { icon, plate } from './signs.ts';

export type Open = { k: 'ask'; id: number } | { k: 'family'; id: FamilyId } | { k: 'person'; id: number } | { k: 'building'; id: number } | { k: 'diary' } | { k: 'landed' } | null;

export function top(w: Town, speed: number, muted: boolean) {
  const part = Math.round(((w.t % seasonSteps()) / seasonSteps()) * 20) * 5, n = w.people.length;
  return `<div class="season">Season ${season(w.t)}<i style="--part:${part}%"></i></div>${(['food', 'wood', 'stone', 'metal', 'tools'] as Good[]).map((g) => `<div class="good${g === 'food' && w.lean ? ' low' : ''}" title="${cap(g)}${g === 'food' ? `. The town eats about ${Math.round((w.people.reduce((sum, p) => sum + meal(w, building(w, p.home)), 0) * T.season) / T.meal)} a season` : ''}">${icon(g, 28)}<span>${Math.floor(w.goods[g])}<small>${cap(g)}</small></span></div>`).join('')}<div class="good" title="People">${icon('people', 28)}<span>${n}<small>People</small></span></div>${size(w)}
  <div class="speed">${[['Pause (Space)', '❚❚'], ['Normal speed (1)', '▶'], ['Faster (2)', '▶▶'], ['Fastest (3)', '▶▶▶']].map(([t, s], i) => `<button data-do="speed:${i}" aria-pressed="${speed === i}" title="${t}" aria-label="${t}">${s}</button>`).join('')}</div><button data-do="mute" aria-pressed="${muted}" title="${muted ? 'Sound on' : 'Mute'} (M)" aria-label="Mute">${muted ? '<s>♪</s>' : '♪'}</button><button data-do="diary" title="Diary (J)" aria-label="Diary">${icon('diary', 24)}</button><button data-do="menu" title="Menu" aria-label="Menu">${icon('menu', 24)}</button>`;
}
/** The next town size: what it opens, and how far off it is */
function size(w: Town) {
  const s = nextSize(w), n = w.people.length;
  return s ? `<div class="season next" title="${T[s] - n} more people">${cap(OPENS[s].replace('the ', ''))} at ${T[s]} people<i style="--part:${Math.min(100, Math.round((n / T[s]) * 20) * 5)}%"></i></div>` : '';
}
/** What's slowing the town down, in a line that stays on screen for as long as it's true */
export function heldBack(w: Town, said = '') {
  const h = w.t < seasonSteps() || !blocks(w).length || said === 'Food is short.' ? '' : holding(w);
  return h ? `Growth is held back by ${HOLD[h][0]}. ${HOLD[h][1].replace('more in store', `${enoughFood(w)} in store`)}` : '';
}
export function tools(w: Town, tool: string) {
  const b = (id: string, name: string, cost: string, tip: string, shut = false) => `<button class="${shut ? 'shut' : ''}" data-do="tool:${id}" aria-pressed="${tool === id}" title="${esc(tip)}">${icon(id, 34)}${name}<small>${cost}</small></button>`;
  return b('path', 'Path', `${icon('wood', 17)}1 a tile`, 'Drag to draw a dirt path. Drag along it again to pave it, for 1 stone a tile.') + b('pave', 'Pave', `${icon('stone', 17)}1 a tile`, 'Drag along a dirt path to pave it. People walk faster on paving.') + BUILD.filter((k) => k !== 'church' || !w.buildings.some((x) => x.kind === 'church')).map((k) => b(k, k === 'lumber' ? 'Lumber' : k === 'block' ? 'Homes' : PLACE[k][0], REFUSED[locked(w, k)] ? `${T[locked(w, k) as 'shopsAt']} people` : price(w, place(k).cost) || 'by the piece', REFUSED[locked(w, k)] ? `${REFUSED[locked(w, k)]}. ${first(k)}` : first(k), !!locked(w, k))).join('') + b('pull', 'Pull up', 'free', 'Drag over paths, workplaces or empty homes to pull them up.');
}
/** What to do next, for someone who has never played */
export function goal(w: Town, open: Open): [string, string] | null {
  const has = (k: Kind) => w.buildings.find((b) => b.kind === k), home = homes(w)[0], farm = has('farm'), first = w.asks.find((a) => a.kind === 'farm' && !a.promised);
  if (w.landed && open?.k !== 'landed' && (!home || w.t < seasonSteps() * 6)) return [`${The(w.landed.id)} have landed.`, 'Click their plate on the left to see what they want, then choose their plot.'];
  if (!home) return w.landed ? ['Choose their plot.', `They want ${WANT[w.landed.want]}.`] : null;
  const reached = (k: Kind) => w.buildings.some((b) => b.kind === k && dwellings(w).some((h) => far(w, h, b) < Infinity));
  if (w.families.length === 1 && w.t < w.families[0].came + 75 && !farm) return ['A family is coming ashore.', 'Give them a moment.'];
  if (first && open?.k !== 'ask') return ['Someone wants to talk to you.', 'Click the person waving, or their plate on the left.'];
  if (first) return ['Answer them.', 'Every answer is remembered.'];
  if (!farm) return ['Build a farm.', 'Choose Farm below, then click some open grass near their tent.'];
  if (!reached('farm')) return ['Join the tent to the farm.', 'Choose Path, then drag from beside the tent to the edge of the farm.'];
  if (!has('lumber')) return ['Build a lumber camp by the woods.', 'Then draw a path to it. Homes, paths and workplaces all need wood.'];
  if (!has('block')) return ['Build homes for more people.', 'Choose Homes, then click open grass beside a path. Townsfolk come by boat while there’s food.'];
  const loose = w.buildings.find((b) => place(b.kind).group !== 'home' && b.kind !== 'church' && !reached(b.kind));
  if (loose) return [`Nobody can reach the ${PLACE[loose.kind][0].toLowerCase()}.`, 'Join it to the homes with a path.'];
  const away = dwellings(w).find((b) => w.buildings.every((o) => o.kind !== 'farm' || far(w, b, o) === Infinity));
  if (away) return [away.fam ? `${The(away.fam)} have no path.` : 'A block of homes has no path.', 'Join their home to the rest so they can work.'];
  const thin = blocks(w).filter((b) => trouble(w, b) === 'food').length;
  if (thin && w.goods.food < w.people.length) return ['Food is short.', `Nobody new comes, and hungry townsfolk leave. ${adds(w, 'farm')}`];
  // before anything that needs more people: the line under this one says nobody new comes until there's more food
  const farms = w.buildings.filter((b) => b.kind === 'farm');
  if (heldBack(w) && holding(w) === 'food') {
    if (!locked(w, 'upgrade') && !missing(w, upgradeCost(w)) && farms.some((b) => upgradable(b) && workers(w, b))) return ['Upgrade a farm.', `Click one. It takes ${upgradeCost(w).tools} tools, and gives more places and bigger loads.`];
    if (farms.every((b) => workers(w, b) >= hands(b))) return ['Build another farm.', adds(w, 'farm')]; // with places empty, one more wouldn't help
  }
  // some homes can walk there and others can't: work a town needs, and the church
  const part = w.church ? undefined : (['church', 'smithy', 'mine', 'quarry', 'lumber'] as Kind[]).map((k) => ({ k, n: doorsteps(dwellings(w).filter((h) => !w.buildings.some((b) => b.kind === k && far(w, h, b) < Infinity))) })).find((o) => o.n && has(o.k));
  if (part) return [`${part.n} of ${doorsteps(dwellings(w))} homes ${part.n === 1 ? 'has' : 'have'} no street to the ${PLACE[part.k][0].toLowerCase()}.`, 'Click it and they light up. Two streets that touch the same building aren’t joined.'];
  if (w.asks.some((a) => !a.promised) && w.t < seasonSteps() * 5) return ['Someone wants to talk to you.', 'Click the person waving, or their plate on the left.'];
  if (!has('quarry')) return ['Build a quarry by the pale rocks, to the east.', 'Stone paves streets, digs wells and builds the church.'];
  if (dwellings(w).some((b) => (b.level || b.kind === 'block') && !hasWater(w, b)) && !has('well')) return ['Dig a well beside a street.', 'Homes need water before they can improve.'];
  const next = nextSize(w), grow = (opens: string): [string, string] => [`Grow to ${T[next!]} people.`, `That opens ${opens}. ${T[next!] - w.people.length} to go: build homes, and keep food and water ahead of them.`];
  if (next === 'shopsAt') return grow('the first shops');
  if (!w.buildings.some((b) => isShop(b.kind))) return ['Open a shop.', 'Beside homes, a bakery makes food go further. A store by far-off work saves long walks.'];
  if (!has('mine')) return ['Build a mine by the blue rocks, up north.', 'Metal is for tools.'];
  if (!has('smithy')) return ['Build a smithy.', 'It turns metal and wood into tools, for upgrades and the church.'];
  if (next === 'upgradesAt') return grow('worksite upgrades');
  if (!w.church && !w.buildings.some((b) => b.up)) return ['Upgrade a worksite.', `Click a farm or a quarry. It takes ${upgradeCost(w).tools} tools, and gives more places and bigger loads.`];
  if (next === 'churchAt') return grow('the church');
  const church = has('church');
  if (!church) return ['Choose ground for the church.', `It goes up once ${count(T.churchFamilies)} families are with you.`];
  if (!w.church) { const n = here(w).filter((f) => f.side === 'with').length; return raising(w, church) ? [`The church is going up: ${Math.floor((church.work / T.churchWork) * 100)}%`, stalled(w, church) || 'Click the church to see how it’s going.'] : [`Families with you: ${n} of ${T.churchFamilies}`, 'Click a plate to see what would bring a family round.']; }
  return null;
}
const first = (k: Kind) => `${PLACE[k][1]}${place(k).makes ? ` Room for ${place(k).hands} workers.` : ''}`;
/** What another one would do for the town, so nobody has to guess (pillar 3) */
export function adds(w: Town, k: Kind) {
  const spec = place(k), g = spec.makes, all = w.buildings.filter((b) => b.kind === k), name = PLACE[k][0].toLowerCase();
  if (!g || !all.length) return first(k);
  const room = all.reduce((n, b) => n + hands(b), 0), on = all.reduce((n, b) => n + workers(w, b), 0), another = `Another ${name} won’t make more`;
  if (spec.uses && missing(w, spec.uses)) return `There’s no ${(Object.keys(spec.uses) as Good[]).filter((u) => w.goods[u] < spec.uses![u]!).join(' or ')} to work with. ${another} until there is.`;
  if (on < room) return `${on} of ${room} ${name} places are taken${all.some((b) => cutOff(w, b).length) ? ', and some homes have no street to them' : ''}. ${another} until those are filled.`;
  return `All ${room} ${name} places are taken. Another ${name} has room for ${spec.hands} more people, so more ${g}.`;
}
/** Homes that can't walk to a building */
export const cutOff = (w: Town, b: Building) => (place(b.kind).group === 'home' ? [] : dwellings(w).filter((h) => far(w, h, b) === Infinity));
/** Why nobody is building the church, or '' when all is well */
export function stalled(w: Town, b: Building) {
  const on = here(w).filter((f) => f.side === 'with').map((f) => f.id), cut = cutOff(w, b);
  if (!raising(w, b)) return `It needs ${T.churchFamilies} families with you, and has ${on.length}.`;
  if (dwellings(w).filter((h) => !h.fam || on.includes(h.fam)).every((h) => cut.includes(h))) return 'Nobody who would build it has a street to here.';
  const none = ([['stone', T.churchStone], ['wood', T.churchWood], ['tools', T.churchTools]] as [Good, number][]).filter(([g, n]) => w.goods[g] < n).map(([g]) => g);
  if (none.length) {
    const maker = w.buildings.filter((o) => place(o.kind).makes === none[0]).sort((p, q) => cutOff(w, p).length - cutOff(w, q).length)[0], n = maker ? doorsteps(cutOff(w, maker)) : 0;
    return `It has stopped: no ${none.join(' or ')} left.${maker ? (n ? ` ${n} of ${doorsteps(dwellings(w))} homes have no street to the ${PLACE[maker.kind][0].toLowerCase()}.` : '') : ` Nothing here makes ${none[0]}.`}`;
  }
  if (w.goods.food <= w.people.length) return `It has stopped: food is short. Builders come once there’s more than ${w.people.length} in store.`;
  if (w.people.some((p) => p.job === b.id)) return '';
  return cut.length ? `Nobody is free to build. ${doorsteps(cut)} of ${doorsteps(dwellings(w))} homes have no street to here.` : 'Nobody is free to build just now.';
}
const cutLine = (w: Town, b: Building) => { const n = doorsteps(cutOff(w, b)), all = doorsteps(dwellings(w)); return n ? `<p class="down">${n === all ? 'No home has' : `${n} of ${all} homes ${n === 1 ? 'has' : 'have'} no`} ${n === all ? 'a street to here' : 'street to here'}. They’re lit up: choose Path and join them. Nobody can walk through a building.</p>` : ''; };
/** Its one upgrade: done, for sale, or when it opens */
function upgrade(w: Town, b: Building) {
  const gives = `${count(T.upHands)} more places, and ${T.upLoad} more in every load`;
  if (b.up) return `<p class="up">Upgraded: ${gives}.</p>`;
  if (!upgradable(b)) return '';
  if (!reached(w, 'upgradesAt')) return `<p class="muted">${REFUSED.upgradesAt}.</p>`;
  return `<p><button data-do="upgrade:${b.id}">Upgrade ${price(w, upgradeCost(w))}</button></p><p class="muted">${gives[0].toUpperCase()}${gives.slice(1)}.${missing(w, upgradeCost(w)) ? ` It takes ${missing(w, upgradeCost(w))}.` : ''}</p>`;
}
/** What a block is waiting for */
function blockWords(w: Town, b: Building, n: number) {
  const why = trouble(w, b), next = b.level < 3 ? `${HOME[b.level + 1]}s` : '', lack = next && missing(w, blockCost(w, b), leaves(b));
  const id = stoppedBy(w, b);
  if (why === 'path') return 'No street joins it to any work, so nobody moves in. Choose Path and join it to the rest.';
  if (why === 'food') return residents(w, b).some((p) => p.hunger >= 3) ? 'People here are going hungry. If it goes on, some will leave. The town needs more food.' : `Food is short, so nobody new comes. The town has ${Math.floor(w.goods.food)} and wants ${enoughFood(w)} in store.`;
  if (why === 'water') return `No water, so it can’t improve. Dig a well by a street near here.`;
  if (id) return family(w, id)!.side === 'against' ? `It won’t improve while ${the(id)} are against you.` : `Nobody builds higher than a house until ${the(id)} are with you.`;
  if (b.level === 2 && highest(w) < 3) return 'Nobody here knows how to build higher yet. A family that does will come.';
  if (n < holds(b) * 0.75) return 'More townsfolk are on their way by boat.';
  return !next ? 'It’s as good as homes get.' : lack ? `To become ${next}, it’s waiting for ${lack}.` : `It has all it needs, and will become ${next} soon.`;
}
export function sidePanel(w: Town, open: Open): string {
  if (!open) return '';
  if (open.k === 'diary') return `${x}<h2>Diary</h2>${lines([...w.diary].filter((n) => n.k !== 'ask' && n.k !== 'placed').reverse().slice(0, 80)) || '<p>Nothing yet.</p>'}`;
  if (open.k === 'ask') return askPanel(w, open.id);
  if (open.k === 'landed') return landedPanel(w);
  if (open.k === 'family') return familyPanel(w, open.id);
  if (open.k === 'person') {
    const p = w.people.find((o) => o.id === open.id);
    if (!p) return '';
    const home = building(w, p.home), kin = (id: number) => { const o = w.people.find((q) => q.id === id), d = o ?? w.dead.find((q) => q.id === id); return d ? (o ? `<button data-do="person:${id}">${esc(d.name)}</button>` : `${esc(d.name)} (died)`) : ''; }, kids = w.people.filter((o) => o.parents.includes(p.id)), a = w.asks.find((o) => o.who === p.id && !o.promised), job = building(w, p.job);
    return `${x}<div class="head">${p.fam ? plate(p.fam, side(w, p.fam), 62) : icon('people', 54)}<div><h2>${esc(p.name)}</h2>${p.fam ? `<button data-do="family:${p.fam}">${FAMILIES[p.fam].name} family</button>` : 'One of the townsfolk'}</div></div>${a ? `<p><button data-do="ask:${a.id}">Talk to ${esc(p.name)}</button></p>` : ''}
      <p>${esc(doing(w, p))}.</p><ul><li>${{ child: 'A child', young: 'Young', grown: 'Grown', elder: 'An elder' }[stage(w, p)]}${job ? `, works at the <button data-do="building:${job.id}">${PLACE[job.kind][0].toLowerCase()}</button>` : stage(w, p) === 'child' ? '' : ', no fixed work'}</li>${home ? `<li>Lives in a <button data-do="building:${home.id}">${HOME[home.level]}</button></li>` : ''}${p.partner ? `<li>Married to ${kin(p.partner)}</li>` : ''}${p.parents.some(kin) ? `<li>Child of ${p.parents.map(kin).filter(Boolean).join(' and ')}</li>` : ''}${kids.length ? `<li>Children: ${kids.map((k) => kin(k.id)).join(' ')}</li>` : ''}${p.hunger >= 3 ? '<li class="down">Hungry</li>' : ''}</ul>`;
  }
  const b = building(w, open.id);
  if (!b) return '';
  const spec = place(b.kind), story = w.diary.filter((n) => n.b === b.id && n.k !== 'ask').reverse().slice(0, 14);
  let body = '';
  if (b.kind === 'home') {
    const all = residents(w, b), next = b.level < 3 && !b.shut ? (b.garden.length < T.garden * (b.level + 1) ? `It can’t grow: it needs ${T.garden * (b.level + 1)} tiles of garden and has ${b.garden.length}.` : b.level === 1 && !hasWater(w, b) ? 'It can’t grow without water. Dig a well near this street.' : b.level === 0 && far(w, b, w.buildings.find((o) => o.kind === 'farm') ?? b) === Infinity ? 'It needs a path.' : missing(w, growCost(w, b), leaves(b)) ? `To grow, it’s waiting for ${missing(w, growCost(w, b), leaves(b))}.` : 'It has all it needs, and will grow soon.') : '';
    body = b.shut ? '<p>The shutters are closed. You can pull it up.</p>' : `<p>${all.length} of ${holds(b)} people. ${esc(next)}</p><ul>${all.map((p) => `<li><button data-do="person:${p.id}">${esc(p.name)}</button></li>`).join('')}</ul>`;
  } else if (b.kind === 'block') {
    const all = residents(w, b), near = neighbourhood(w, b);
    body = `<p>${all.length} of ${holds(b)} people, in ${T.blockHomes} homes.${near.length > 1 ? ` It’s one neighbourhood with the ${near.length === 2 ? 'block' : `${near.length - 1} blocks`} beside it: ${near.reduce((n, o) => n + residents(w, o).length, 0)} people in all.` : ''}${estateOf(w, b) ? ` It’s part of <button data-do="family:${estateOf(w, b)}">${esc(the(estateOf(w, b)))}’ estate</button>.` : ''}</p><p class="${trouble(w, b) ? 'down' : 'muted'}">${esc(blockWords(w, b, all.length))}</p><ul class="names">${all.map((p) => `<li><button data-do="person:${p.id}">${esc(p.name)}</button></li>`).join('')}</ul>`;
  } else if (b.kind === 'church') {
    body = w.church ? '<p>Its bell rings at the end of every season.</p>' : `<p>${Math.floor((b.work / T.churchWork) * 100)}% built. ${stalled(w, b) || 'Builders are at work.'}</p>${cutLine(w, b)}<ul>${here(w).map((f) => `<li>${plate(f.id, f.side, 30)} <button data-do="family:${f.id}">${FAMILIES[f.id].name}</button> ${SIDE[f.side]}</li>`).join('')}</ul>`;
  } else {
    const crew = w.people.filter((p) => p.job === b.id);
    body = `<p>${esc(PLACE[b.kind][1])}</p>${spec.hands ? `<p>${workers(w, b)} of ${hands(b)} at work${b.made ? `. ${b.made} ${spec.makes} made so far${b.last === undefined ? '' : `, ${b.last} last season`}` : ''}.</p>` : ''}${spec.makes ? `<p class="muted">${adds(w, b.kind)}</p>` : ''}${cutLine(w, b)}${cutOff(w, b).length === dwellings(w).length ? '' : isShop(b.kind) && !crew.length ? `<p class="muted">Nobody works here now. ${b.fam ? 'Its family has no hands to spare' : 'Nobody is free'}.</p>` : ''}${upgrade(w, b)}<ul>${crew.map((p) => `<li><button data-do="person:${p.id}">${esc(p.name)}</button></li>`).join('')}</ul>`;
  }
  return `${x}<div class="head">${b.fam ? plate(b.fam, b.shut ? 'against' : side(w, b.fam), 62) : icon(b.kind, 54)}<div><h2>${esc(nameOf(b))}</h2>${b.fam && !b.shut ? `<button data-do="family:${b.fam}">${FAMILIES[b.fam].name} family</button>` : ''}</div></div>${body}${story.length ? `<h3>Its story</h3>${lines(story)}` : ''}`;
}
