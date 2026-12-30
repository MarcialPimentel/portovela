// The major families on screen: the row of plates, an ask and its answers, and a family's own page.
import { FAMILIES, leads, RIVAL, type FamilyId, type Want } from '../data/families.ts';
import { ABOUT, askWords, choiceWords, GIVES, reason, SIDE, stakeWords, the, TOWN, WANT } from '../data/family-words.ts';
import { T } from '../data/tuning.ts';
import { choices, stakes } from '../sim/asks.ts';
import { favourOf, leader } from '../sim/estates.ts';
import { side, standing, weight, type Reason } from '../sim/feelings.ts';
import { family, here, members, seasons, stage, type Ask, type Town } from '../sim/state.ts';
import { CLOSE as x, esc, lines, price } from './bits.ts';
import { plate } from './signs.ts';

export function families(w: Town) {
  return (w.landed ? `<button class="asks" data-do="landed" aria-label="${FAMILIES[w.landed.id].name}: waiting for a plot">${plate(w.landed.id)}<span>${FAMILIES[w.landed.id].name}</span></button>` : '') + here(w).map((f) => { const a = w.asks.find((o) => o.fam === f.id && !o.promised), name = FAMILIES[f.id].name; return `<button class="${a ? 'asks' : ''}" data-do="crest:${f.id}" aria-label="${name}: ${SIDE[f.side]}${a ? ', waiting to talk' : ''}">${plate(f.id, f.side)}<span>${name}</span></button>`; }).join('');
}
const reasonLine = (r: Reason & { ask?: string }) => `<li class="${r.n > 0 ? 'up' : 'down'}">${r.n > 0 ? '▲' : '▼'} ${esc(reason(r.why, r.ask, r.other))}</li>`;
export function askPanel(w: Town, id: number): string {
  const a = w.asks.find((o) => o.id === id), who = a && w.people.find((p) => p.id === a.who);
  if (!a) return '';
  const t = askWords(w, a), left = Math.max(0, seasons(a.until - w.t)), short = left < 0.35;
  return `${x}<div class="head">${plate(a.fam, side(w, a.fam), 62)}<div><h2>${esc(who?.name ?? FAMILIES[a.fam].name)}</h2><button data-do="family:${a.fam}">${FAMILIES[a.fam].name} family</button></div></div><p class="says">“${esc(t.says)}”</p><p class="muted">${esc(t.why)}</p><p class="${short ? 'down' : 'muted'}">${a.promised ? `You promised. ${short ? 'Time is nearly up.' : `About ${left < 1 ? 'half a season' : `${Math.round(left)} season${Math.round(left) === 1 ? '' : 's'}`} left.`}` : short ? 'They won’t wait much longer.' : 'They’ll wait about a season.'}</p>
    ${stakeLists(w, a)}<div class="answers">${choices(w, a).map((c) => `<button data-do="answer:${a.id}:${c.id}" ${c.ok ? '' : 'disabled'}>${esc(choiceWords(c.id, a))}<small>${c.why === 'ground' ? 'No room by a street' : price(w, c.cost)}</small></button>`).join('')}</div>`;
}
function stakeLists(w: Town, a: Ask) {
  const all = stakes(w, a), list = (up: boolean) => all.filter((s) => s.up === up).map((s) => `<li class="${up ? 'up' : 'down'}">${up ? '▲' : '▼'} ${esc(stakeWords(s))}</li>`).join('');
  return `<h3>${a.kind === 'feud' ? 'Who gains' : 'If you say yes, who gains'}</h3><ul class="gains">${list(true)}</ul><h3>Who pays</h3><ul class="pays">${list(false) || '<li class="muted">Nobody, beyond what’s on the button.</li>'}</ul>`;
}
const gives = (w: Town, want: Want) => (leads(want) ? `<h3>What they’re good for</h3><ul><li class="up">With you: ${esc(GIVES[want][1])}</li><li class="down">Against you: ${esc(GIVES[want][2])}</li></ul>${leader(w, RIVAL[want]) ? `<p class="muted">Their rivals are ${esc(the(leader(w, RIVAL[want])!.id))}.</p>` : ''}` : '<p class="muted">They lead nothing in the village.</p>');
/** A family waiting in its boat. Time goes on, and so does the wait: there's no hurry. */
export function landedPanel(w: Town): string {
  if (!w.landed) return '';
  const { id, want } = w.landed;
  return `${x}<div class="head">${plate(id, 'undecided', 62)}<div><h2>${FAMILIES[id].name}</h2>Waiting in their boat</div></div><p>They want ${esc(WANT[want])}.</p>${gives(w, want)}<p><button data-do="plot:${id}">Choose their plot</button></p><p class="muted">They’ll wait as long as you like. You can move them later, for wood.</p>`;
}
export function familyPanel(w: Town, id: FamilyId): string {
  const f = family(w, id);
  if (!f) return '';
  const own = members(w, f.id).sort((a, b) => a.born - b.born), a = w.asks.find((o) => o.fam === f.id), now = standing(w, f.id), old = f.memory.filter((m) => weight(w, m)).reverse(), wish = now.find((r) => r.n < 0);
  if (f.gone !== undefined) return `${x}<div class="head">${plate(f.id, 'against', 62)}<h2>${FAMILIES[f.id].name}</h2></div><p>They sailed away for good.</p>`;
  return `${x}<div class="head">${plate(f.id, f.side, 72)}<div><h2>${FAMILIES[f.id].name}</h2><b class="${f.side === 'with' ? 'up' : f.side === 'against' ? 'down' : 'muted'}">${SIDE[f.side]}</b></div></div>
    ${a ? `<p><button data-do="ask:${a.id}">${a.promised ? 'See your promise' : 'Talk to them'}</button></p>` : ''}<p>They want ${esc(WANT[f.want])}.${f.care > 2 ? ' It matters more than usual to them.' : f.care < 2 ? ' It matters less than usual to them.' : ''}</p>${gives(w, f.want)}${favourOf(w, f.id) ? `<p>You granted them ${esc(ABOUT[favourOf(w, f.id)!.kind])}: ${esc(TOWN[favourOf(w, f.id)!.kind])}. <button data-do="undo:${f.id}">Take it back</button></p>` : ''}
    <h3>Why they feel this way</h3><ul>${[...now, ...old].map(reasonLine).join('') || '<li class="muted">They don’t know you yet.</li>'}</ul>${f.side !== 'with' ? `<p class="muted">To win them over: ${wish ? `fix what’s wrong (${esc(reason(wish.why, undefined, wish.other).toLowerCase())}), ` : ''}say yes when they ask, and keep your promises.</p>` : ''}
    <p><button data-do="plot:${f.id}">Move them to another plot ${price(w, { wood: T.moveWood })}</button></p>
    <h3>People</h3><ul>${own.map((p) => `<li><button data-do="person:${p.id}">${esc(p.name)}</button> ${{ child: 'child', young: 'young', grown: 'grown', elder: 'elder' }[stage(w, p)]}${p.id === f.head ? ', head of the family' : ''}</li>`).join('')}</ul>
    <h3>What they remember</h3>${lines(w.diary.filter((n) => (n.fam === f.id || n.other === f.id) && n.k !== 'ask').reverse().slice(0, 14))}`;
}
