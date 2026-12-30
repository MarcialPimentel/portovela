// Menus as plain HTML. Each piece is written again only when its text changes, so buttons keep their focus.
import { FAMILIES, type FamilyId } from '../data/families.ts';
import { BUILD, HOLDS, place, type Cost, type Good, type Kind } from '../data/places.ts';
import { T, seasonSteps } from '../data/tuning.ts';
import { choices } from '../sim/asks.ts';
import { side, standing, weight, type Reason } from '../sim/feelings.ts';
import { hasWater } from '../sim/land.ts';
import { growCost, SPARE } from '../sim/lives.ts';
import { plenty, raising, workers } from '../sim/people.ts';
import { building, family, here, homes, isShop, members, residents, seasons, stage, type Building, type Note, type Town } from '../sim/state.ts';
import { far } from '../sim/ways.ts';
import { askWords, choiceWords, doing, line, nameOf, PLACE, reason, SIDE, The, WANT } from '../data/words.ts';
import { icon, plate } from './signs.ts';

export type Open = { k: 'ask'; id: number } | { k: 'family'; id: FamilyId } | { k: 'person'; id: number } | { k: 'building'; id: number } | { k: 'diary' } | null;
export const esc = (s: string) => s.replace(/[&<>"]/g, (c) => `&#${c.charCodeAt(0)};`);
const was = new WeakMap<Element, string>();
let held = false; // a button redrawn between press and release would swallow the click
addEventListener('pointerdown', (e) => { held = !!(e.target as Element).closest?.('button, input'); }, true);
addEventListener('click', () => { held = false; }, true);
for (const k of ['pointerup', 'pointercancel', 'blur']) addEventListener(k, () => setTimeout(() => { held = false; }), true);
export function html(el: Element, text: string) {
  if (was.get(el) === text || held) return;
  const at = el.contains(document.activeElement) ? (document.activeElement as HTMLElement).dataset.do : undefined;
  was.set(el, text); el.innerHTML = text;
  if (at) el.querySelector<HTMLElement>(`[data-do="${CSS.escape(at)}"]`)?.focus({ preventScroll: true });
}
export const price = (w: Town, c: Cost) => (Object.entries(c) as [Good, number][]).filter(([, n]) => n > 0).map(([g, n]) => `<span class="${w.goods[g] < n ? 'short' : ''}" title="${g}">${icon(g, 17)}${n}</span>`).join(' ');
const cap = (s: string) => s[0].toUpperCase() + s.slice(1);
/** What a home or a building is still waiting for, by name: "15 stone (you have 4)" */
export const missing = (w: Town, c: Cost, spare = 0) => (Object.entries(c) as [Good, number][]).filter(([g, n]) => w.goods[g] < n + spare).map(([g, n]) => `${n + spare} ${g} (you have ${Math.floor(w.goods[g])})`).join(' and ');
const season = (t: number) => Math.floor(t / seasonSteps()) + 1;
const when = (n: { t: number }) => `Season ${season(n.t)}`;
const lines = (list: Note[]) => `<ul class="lines">${list.map((n) => `<li><small>${when(n)}</small><span>${esc(line(n))}</span></li>`).join('')}</ul>`;

export function top(w: Town, speed: number, muted: boolean) {
  const part = Math.round(((w.t % seasonSteps()) / seasonSteps()) * 20) * 5, n = w.people.length;
  return `<div class="season">Season ${season(w.t)}<i style="--part:${part}%"></i></div>${(['food', 'wood', 'stone', 'metal', 'tools'] as Good[]).map((g) => `<div class="good${g === 'food' && w.goods.food < n ? ' low' : ''}" title="${cap(g)}. People stop making more at ${plenty(w, g)}.">${icon(g, 28)}<span>${Math.floor(w.goods[g])}<small>${cap(g)}</small></span></div>`).join('')}<div class="good" title="People">${icon('people', 28)}<span>${n}<small>People</small></span></div>
  <div class="speed">${[['Pause (Space)', '❚❚'], ['Normal speed (1)', '▶'], ['Faster (2)', '▶▶'], ['Fastest (3)', '▶▶▶']].map(([t, s], i) => `<button data-do="speed:${i}" aria-pressed="${speed === i}" title="${t}" aria-label="${t}">${s}</button>`).join('')}</div><button data-do="mute" aria-pressed="${muted}" title="${muted ? 'Sound on' : 'Mute'} (M)" aria-label="Mute">${muted ? '<s>♪</s>' : '♪'}</button><button data-do="diary" title="Diary (J)" aria-label="Diary">${icon('diary', 24)}</button><button data-do="menu" title="Menu" aria-label="Menu">${icon('menu', 24)}</button>`;
}
export function tools(w: Town, tool: string) {
  const b = (id: string, name: string, cost: string, tip: string) => `<button data-do="tool:${id}" aria-pressed="${tool === id}" title="${esc(tip)}">${icon(id, 34)}${name}<small>${cost}</small></button>`;
  return b('path', 'Path', `${icon('wood', 17)}1 a tile`, 'Drag to draw a dirt path. Drag along it again to pave it, for 1 stone a tile.') + b('pave', 'Pave', `${icon('stone', 17)}1 a tile`, 'Drag along a dirt path to pave it. People walk faster on paving.') + BUILD.filter((k) => k !== 'church' || !w.buildings.some((x) => x.kind === 'church')).map((k) => b(k, k === 'lumber' ? 'Lumber' : PLACE[k][0], price(w, place(k).cost) || 'free', first(k))).join('') + b('pull', 'Pull up', 'free', 'Drag over paths, workplaces or empty homes to pull them up.');
}
export function families(w: Town) {
  return here(w).map((f) => { const a = w.asks.find((o) => o.fam === f.id && !o.promised), name = FAMILIES[f.id].name; return `<button class="${a ? 'asks' : ''}" data-do="crest:${f.id}" aria-label="${name}: ${SIDE[f.side]}${a ? ', waiting to talk' : ''}">${plate(f.id, f.side)}<span>${name}</span></button>`; }).join('');
}
/** What to do next, for someone who has never played */
export function goal(w: Town, open: Open): [string, string] | null {
  const has = (k: Kind) => w.buildings.find((b) => b.kind === k), home = homes(w)[0], farm = has('farm'), first = w.asks.find((a) => a.kind === 'farm' && !a.promised);
  if (!home) return null;
  const reached = (k: Kind) => w.buildings.some((b) => b.kind === k && homes(w).some((h) => far(w, h, b) < Infinity));
  if (w.t < 75 && !farm) return ['A family is coming ashore.', 'Give them a moment.'];
  if (first && open?.k !== 'ask') return ['Someone wants to talk to you.', 'Click the person waving, or their plate on the left.'];
  if (first) return ['Answer them.', 'Every answer is remembered.'];
  if (!farm) return ['Build a farm.', 'Choose Farm below, then click some open grass near their tent.'];
  if (!reached('farm')) return ['Join the tent to the farm.', 'Choose Path, then drag from beside the tent to the edge of the farm.'];
  if (!has('lumber')) return ['Build a lumber camp by the woods.', 'Then draw a path to it. Homes, paths and workplaces all need wood.'];
  const loose = w.buildings.find((b) => place(b.kind).group !== 'home' && b.kind !== 'church' && !reached(b.kind));
  if (loose) return [`Nobody can reach the ${PLACE[loose.kind][0].toLowerCase()}.`, 'Join it to the homes with a path.'];
  const away = homes(w).find((b) => w.buildings.every((o) => o.kind !== 'farm' || far(w, b, o) === Infinity));
  if (away) return [`${The(away.fam)} have no path.`, 'Join their home to the rest so they can work.'];
  // some homes can walk there and others can't: work a town needs, and the church
  const part = w.church ? undefined : (['church', 'smithy', 'mine', 'quarry', 'lumber'] as Kind[]).map((k) => ({ k, n: homes(w).filter((h) => !w.buildings.some((b) => b.kind === k && far(w, h, b) < Infinity)).length })).find((o) => o.n && has(o.k));
  if (part) return [`${part.n} of ${homes(w).length} homes ${part.n === 1 ? 'has' : 'have'} no street to the ${PLACE[part.k][0].toLowerCase()}.`, 'Click it and they light up. Two streets that touch the same building aren’t joined.'];
  if (w.asks.some((a) => !a.promised) && w.t < seasonSteps() * 5) return ['Someone wants to talk to you.', 'Click the person waving, or their plate on the left.'];
  if (!has('quarry')) return ['Build a quarry by the pale rocks, to the east.', 'Stone paves streets, digs wells and builds the church.'];
  if (homes(w).some((b) => b.level && !hasWater(w, b)) && !has('well')) return ['Dig a well beside a street.', 'Cottages need water before they can grow.'];
  if (!has('mine')) return ['Build a mine by the blue rocks, up north.', 'Metal is for tools.'];
  if (!has('smithy')) return ['Build a smithy.', 'It turns metal and wood into tools, and the church needs some.'];
  const church = has('church');
  if (!church) return ['Choose ground for the church.', 'It goes up once four families are with you.'];
  if (!w.church) { const n = here(w).filter((f) => f.side === 'with').length; return raising(w, church) ? [`The church is going up: ${Math.floor((church.work / T.churchWork) * 100)}%`, stalled(w, church) || 'Click the church to see how it’s going.'] : [`Families with you: ${n} of ${T.churchFamilies}`, 'Click a plate to see what would bring a family round.']; }
  return null;
}
const first = (k: Kind) => `${PLACE[k][1]}${place(k).makes ? ` Room for ${place(k).hands} workers.` : ''}`;
/** What another one would do for the town, so nobody has to guess (pillar 3) */
export function adds(w: Town, k: Kind) {
  const spec = place(k), g = spec.makes, all = w.buildings.filter((b) => b.kind === k), name = PLACE[k][0].toLowerCase();
  if (!g || !all.length) return first(k);
  const room = all.length * spec.hands!, on = all.reduce((n, b) => n + workers(w, b), 0), another = `Another ${name} won’t make more`;
  if (w.goods[g] >= plenty(w, g)) return `The town has enough ${g} (people stop at ${plenty(w, g)}). ${another} for now.`;
  if (spec.uses && missing(w, spec.uses)) return `There’s no ${(Object.keys(spec.uses) as Good[]).filter((u) => w.goods[u] < spec.uses![u]!).join(' or ')} to work with. ${another} until there is.`;
  if (on < room) return `${on} of ${room} ${name} places are taken${all.some((b) => cutOff(w, b).length) ? ', and some homes have no street to them' : ''}. ${another} until those are filled.`;
  return `All ${room} ${name} places are taken. Another ${name} has room for ${spec.hands} more people, so more ${g}.`;
}
/** Homes that can't walk to a building */
export const cutOff = (w: Town, b: Building) => (b.kind === 'home' ? [] : homes(w).filter((h) => far(w, h, b) === Infinity));
/** Why nobody is building the church, or '' when all is well */
export function stalled(w: Town, b: Building) {
  const on = here(w).filter((f) => f.side === 'with').map((f) => f.id), cut = cutOff(w, b);
  if (!raising(w, b)) return `It needs ${T.churchFamilies} families with you, and has ${on.length}.`;
  if (homes(w).filter((h) => on.includes(h.fam!)).every((h) => cut.includes(h))) return 'None of the families with you have a street to here.';
  const none = ([['stone', T.churchStone], ['wood', T.churchWood], ['tools', T.churchTools]] as [Good, number][]).filter(([g, n]) => w.goods[g] < n).map(([g]) => g);
  if (none.length) {
    const maker = w.buildings.filter((o) => place(o.kind).makes === none[0]).sort((p, q) => cutOff(w, p).length - cutOff(w, q).length)[0], n = maker ? cutOff(w, maker).length : 0;
    return `It has stopped: no ${none.join(' or ')} left.${maker ? (n ? ` ${n} of ${homes(w).length} homes have no street to the ${PLACE[maker.kind][0].toLowerCase()}.` : '') : ` Nothing here makes ${none[0]}.`}`;
  }
  if (w.goods.food <= w.people.length) return `It has stopped: food is short. Builders come once there’s more than ${w.people.length} in store.`;
  if (w.people.some((p) => p.job === b.id)) return '';
  return cut.length ? `Nobody is free to build. ${cut.length} of ${homes(w).length} homes have no street to here.` : 'Nobody is free to build just now.';
}
const reasonLine = (r: Reason & { ask?: string }) => `<li class="${r.n > 0 ? 'up' : 'down'}">${r.n > 0 ? '▲' : '▼'} ${esc(reason(r.why, r.ask, r.other))}</li>`;
const cutLine = (w: Town, b: Building) => { const n = cutOff(w, b).length, all = homes(w).length; return n ? `<p class="down">${n === all ? 'No home has' : `${n} of ${all} homes ${n === 1 ? 'has' : 'have'} no`} ${n === all ? 'a street to here' : 'street to here'}. They’re lit up: choose Path and join them. Nobody can walk through a building.</p>` : ''; };
export function sidePanel(w: Town, open: Open): string {
  const x = '<button class="x" data-do="close" aria-label="Close">✕</button>';
  if (!open) return '';
  if (open.k === 'diary') return `${x}<h2>Diary</h2>${lines([...w.diary].filter((n) => n.k !== 'ask' && n.k !== 'placed').reverse().slice(0, 80)) || '<p>Nothing yet.</p>'}`;
  if (open.k === 'ask') {
    const a = w.asks.find((o) => o.id === open.id), who = a && w.people.find((p) => p.id === a.who);
    if (!a) return '';
    const t = askWords(w, a), left = Math.max(0, seasons(a.until - w.t)), short = left < 0.35;
    return `${x}<div class="head">${plate(a.fam, side(w, a.fam), 62)}<div><h2>${esc(who?.name ?? FAMILIES[a.fam].name)}</h2>${FAMILIES[a.fam].name} family</div></div><p class="says">“${esc(t.says)}”</p><p class="muted">${esc(t.why)}</p><p class="${short ? 'down' : 'muted'}">${a.promised ? `You promised. ${short ? 'Time is nearly up.' : `About ${left < 1 ? 'half a season' : `${Math.round(left)} season${Math.round(left) === 1 ? '' : 's'}`} left.`}` : short ? 'They won’t wait much longer.' : 'They’ll wait about a season.'}</p>
      <div class="answers">${choices(w, a).map((c) => `<button data-do="answer:${a.id}:${c.id}" ${c.ok ? '' : 'disabled'}>${esc(choiceWords(c.id, a))}<small>${c.why === 'ground' ? 'No room by a street' : price(w, c.cost)}</small></button>`).join('')}</div>`;
  }
  if (open.k === 'family') {
    const f = family(w, open.id);
    if (!f) return '';
    const own = members(w, f.id).sort((a, b) => a.born - b.born), a = w.asks.find((o) => o.fam === f.id), now = standing(w, f.id), old = f.memory.filter((m) => weight(w, m)).reverse(), wish = now.find((r) => r.n < 0);
    if (f.gone !== undefined) return `${x}<div class="head">${plate(f.id, 'against', 62)}<h2>${FAMILIES[f.id].name}</h2></div><p>They sailed away for good.</p>`;
    return `${x}<div class="head">${plate(f.id, f.side, 72)}<div><h2>${FAMILIES[f.id].name}</h2><b class="${f.side === 'with' ? 'up' : f.side === 'against' ? 'down' : 'muted'}">${SIDE[f.side]}</b></div></div>
      ${a ? `<p><button data-do="ask:${a.id}">${a.promised ? 'See your promise' : 'Talk to them'}</button></p>` : ''}<p>They care most about ${esc(WANT[f.want])}.</p>
      <h3>Why they feel this way</h3><ul>${[...now, ...old].map(reasonLine).join('') || '<li class="muted">They don’t know you yet.</li>'}</ul>${f.side !== 'with' ? `<p class="muted">To win them over: ${wish ? `fix what’s wrong (${esc(reason(wish.why, undefined, wish.other).toLowerCase())}), ` : ''}say yes when they ask, and keep your promises.</p>` : ''}
      <h3>People</h3><ul>${own.map((p) => `<li><button data-do="person:${p.id}">${esc(p.name)}</button> ${{ child: 'child', young: 'young', grown: 'grown', elder: 'elder' }[stage(w, p)]}${p.id === f.head ? ', head of the family' : ''}</li>`).join('')}</ul>
      <h3>What they remember</h3>${lines(w.diary.filter((n) => (n.fam === f.id || n.other === f.id) && n.k !== 'ask').reverse().slice(0, 14))}`;
  }
  if (open.k === 'person') {
    const p = w.people.find((o) => o.id === open.id);
    if (!p) return '';
    const kin = (id: number) => { const o = w.people.find((q) => q.id === id), d = o ?? w.dead.find((q) => q.id === id); return d ? (o ? `<button data-do="person:${id}">${esc(d.name)}</button>` : `${esc(d.name)} (died)`) : ''; }, kids = w.people.filter((o) => o.parents.includes(p.id)), a = w.asks.find((o) => o.who === p.id && !o.promised), job = building(w, p.job);
    return `${x}<div class="head">${plate(p.fam, side(w, p.fam), 62)}<div><h2>${esc(p.name)}</h2><button data-do="family:${p.fam}">${FAMILIES[p.fam].name} family</button></div></div>${a ? `<p><button data-do="ask:${a.id}">Talk to ${esc(p.name)}</button></p>` : ''}
      <p>${esc(doing(w, p))}.</p><ul><li>${{ child: 'A child', young: 'Young', grown: 'Grown', elder: 'An elder' }[stage(w, p)]}${job ? `, works at the ${PLACE[job.kind][0].toLowerCase()}` : stage(w, p) === 'child' ? '' : ', no fixed work'}</li>${p.partner ? `<li>Married to ${kin(p.partner)}</li>` : ''}${p.parents.length ? `<li>Child of ${p.parents.map(kin).filter(Boolean).join(' and ')}</li>` : ''}${kids.length ? `<li>Children: ${kids.map((k) => kin(k.id)).join(' ')}</li>` : ''}${p.hunger >= 3 ? '<li class="down">Hungry</li>' : ''}</ul>`;
  }
  const b = building(w, open.id);
  if (!b) return '';
  const spec = place(b.kind), story = w.diary.filter((n) => n.b === b.id && n.k !== 'ask').reverse().slice(0, 14);
  let body = '';
  if (b.kind === 'home') {
    const all = residents(w, b), next = b.level < 3 && !b.shut ? (b.garden.length < T.garden * (b.level + 1) ? `It can’t grow: it needs ${T.garden * (b.level + 1)} tiles of garden and has ${b.garden.length}.` : b.level === 1 && !hasWater(w, b) ? 'It can’t grow without water. Dig a well near this street.' : b.level === 0 && far(w, b, w.buildings.find((o) => o.kind === 'farm') ?? b) === Infinity ? 'It needs a path.' : missing(w, growCost(w, b), SPARE) ? `To grow, it’s waiting for ${missing(w, growCost(w, b), SPARE)}.` : 'It has all it needs, and will grow soon.') : '';
    body = b.shut ? '<p>The shutters are closed. You can pull it up.</p>' : `<p>${all.length} of ${HOLDS[b.level]} people. ${esc(next)}</p><ul>${all.map((p) => `<li><button data-do="person:${p.id}">${esc(p.name)}</button></li>`).join('')}</ul>`;
  } else if (b.kind === 'church') {
    body = w.church ? '<p>Its bell rings at the end of every season.</p>' : `<p>${Math.floor((b.work / T.churchWork) * 100)}% built. ${stalled(w, b) || 'Builders are at work.'}</p>${cutLine(w, b)}<ul>${here(w).map((f) => `<li>${plate(f.id, f.side, 30)} <button data-do="family:${f.id}">${FAMILIES[f.id].name}</button> ${SIDE[f.side]}</li>`).join('')}</ul>`;
  } else {
    const hands = w.people.filter((p) => p.job === b.id);
    body = `<p>${esc(PLACE[b.kind][1])}</p>${spec.hands ? `<p>${workers(w, b)} of ${spec.hands} at work${b.made ? `. ${b.made} ${spec.makes} made so far${b.last === undefined ? '' : `, ${b.last} last season`}` : ''}.</p>` : ''}${spec.makes ? `<p class="muted">${adds(w, b.kind)}</p>` : ''}${cutLine(w, b)}${cutOff(w, b).length === homes(w).length ? '' : isShop(b.kind) && !hands.length ? `<p class="muted">Nobody works here now. Its family has no hands to spare.</p>` : ''}<ul>${hands.map((p) => `<li><button data-do="person:${p.id}">${esc(p.name)}</button></li>`).join('')}</ul>`;
  }
  return `${x}<div class="head">${b.fam ? plate(b.fam, b.shut ? 'against' : side(w, b.fam), 62) : icon(b.kind, 54)}<div><h2>${esc(nameOf(b))}</h2>${b.fam && !b.shut ? `<button data-do="family:${b.fam}">${FAMILIES[b.fam].name} family</button>` : ''}</div></div>${body}${story.length ? `<h3>Its story</h3>${lines(story)}` : ''}`;
}
