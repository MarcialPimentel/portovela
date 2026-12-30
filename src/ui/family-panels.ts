// The major families on screen: the row of plates, an ask and its answers, and a family's own page.
import { FAMILIES, type FamilyId } from '../data/families.ts';
import { askWords, choiceWords, reason, SIDE, WANT } from '../data/family-words.ts';
import { choices } from '../sim/asks.ts';
import { side, standing, weight, type Reason } from '../sim/feelings.ts';
import { family, here, members, seasons, stage, type Town } from '../sim/state.ts';
import { CLOSE as x, esc, lines, price } from './bits.ts';
import { plate } from './signs.ts';

export function families(w: Town) {
  return here(w).map((f) => { const a = w.asks.find((o) => o.fam === f.id && !o.promised), name = FAMILIES[f.id].name; return `<button class="${a ? 'asks' : ''}" data-do="crest:${f.id}" aria-label="${name}: ${SIDE[f.side]}${a ? ', waiting to talk' : ''}">${plate(f.id, f.side)}<span>${name}</span></button>`; }).join('');
}
const reasonLine = (r: Reason & { ask?: string }) => `<li class="${r.n > 0 ? 'up' : 'down'}">${r.n > 0 ? '▲' : '▼'} ${esc(reason(r.why, r.ask, r.other))}</li>`;
export function askPanel(w: Town, id: number): string {
  const a = w.asks.find((o) => o.id === id), who = a && w.people.find((p) => p.id === a.who);
  if (!a) return '';
  const t = askWords(w, a), left = Math.max(0, seasons(a.until - w.t)), short = left < 0.35;
  return `${x}<div class="head">${plate(a.fam, side(w, a.fam), 62)}<div><h2>${esc(who?.name ?? FAMILIES[a.fam].name)}</h2>${FAMILIES[a.fam].name} family</div></div><p class="says">“${esc(t.says)}”</p><p class="muted">${esc(t.why)}</p><p class="${short ? 'down' : 'muted'}">${a.promised ? `You promised. ${short ? 'Time is nearly up.' : `About ${left < 1 ? 'half a season' : `${Math.round(left)} season${Math.round(left) === 1 ? '' : 's'}`} left.`}` : short ? 'They won’t wait much longer.' : 'They’ll wait about a season.'}</p>
    <div class="answers">${choices(w, a).map((c) => `<button data-do="answer:${a.id}:${c.id}" ${c.ok ? '' : 'disabled'}>${esc(choiceWords(c.id, a))}<small>${c.why === 'ground' ? 'No room by a street' : price(w, c.cost)}</small></button>`).join('')}</div>`;
}
export function familyPanel(w: Town, id: FamilyId): string {
  const f = family(w, id);
  if (!f) return '';
  const own = members(w, f.id).sort((a, b) => a.born - b.born), a = w.asks.find((o) => o.fam === f.id), now = standing(w, f.id), old = f.memory.filter((m) => weight(w, m)).reverse(), wish = now.find((r) => r.n < 0);
  if (f.gone !== undefined) return `${x}<div class="head">${plate(f.id, 'against', 62)}<h2>${FAMILIES[f.id].name}</h2></div><p>They sailed away for good.</p>`;
  return `${x}<div class="head">${plate(f.id, f.side, 72)}<div><h2>${FAMILIES[f.id].name}</h2><b class="${f.side === 'with' ? 'up' : f.side === 'against' ? 'down' : 'muted'}">${SIDE[f.side]}</b></div></div>
    ${a ? `<p><button data-do="ask:${a.id}">${a.promised ? 'See your promise' : 'Talk to them'}</button></p>` : ''}<p>They care most about ${esc(WANT[f.want])}.</p>
    <h3>Why they feel this way</h3><ul>${[...now, ...old].map(reasonLine).join('') || '<li class="muted">They don’t know you yet.</li>'}</ul>${f.side !== 'with' ? `<p class="muted">To win them over: ${wish ? `fix what’s wrong (${esc(reason(wish.why, undefined, wish.other).toLowerCase())}), ` : ''}say yes when they ask, and keep your promises.</p>` : ''}
    <h3>People</h3><ul>${own.map((p) => `<li><button data-do="person:${p.id}">${esc(p.name)}</button> ${{ child: 'child', young: 'young', grown: 'grown', elder: 'elder' }[stage(w, p)]}${p.id === f.head ? ', head of the family' : ''}</li>`).join('')}</ul>
    <h3>What they remember</h3>${lines(w.diary.filter((n) => (n.fam === f.id || n.other === f.id) && n.k !== 'ask').reverse().slice(0, 14))}`;
}
