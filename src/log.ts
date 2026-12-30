// The game log a player can copy and paste into a chat: what they did, beside what the town did. It's kept inside the saved town.
import { ABOUT, choiceWords, the } from './data/family-words.ts';
import { line, PLACE, REFUSED } from './data/words.ts';
import { building, cache, here, seasons, type Town } from './sim/state.ts';
import { plan, type Command, type Result } from './sim/town.ts';

const MOST = 800; // lines kept, oldest dropped first
export function say(w: Town, text: string) {
  const log = (w.log ??= []);
  log.push([w.t, Math.floor(w.played ?? 0), text]);
  if (log.length > MOST) log.shift();
}
/** What a command is, in words. Ask before it runs: afterwards the ask, or the building, is gone. */
export function describe(w: Town, c: Command): string {
  if (c.do === 'place') return `build a ${PLACE[c.kind][0].toLowerCase()}`;
  if (c.do === 'upgrade') return `upgrade a ${PLACE[building(w, c.b)?.kind ?? 'farm'][0].toLowerCase()}`;
  if (c.do === 'path') return plan(w, c.tiles).good === 'stone' ? 'pave a path' : 'draw a path';
  if (c.do === 'pull') { const kinds = [...new Set(c.tiles.map((t) => building(w, cache(w).room[t])).filter((b) => !!b))].map((b) => PLACE[b.kind][0].toLowerCase()); return `pull up ${kinds.join(', ') || 'a path'}`; }
  if (c.do === 'plot') return w.landed?.id === c.fam ? `choose a plot for ${the(c.fam)}` : `move ${the(c.fam)} to another plot`;
  if (c.do === 'undo') return `take back a favour to ${the(c.fam)}`;
  const a = w.asks.find((o) => o.id === c.ask);
  return a ? `answer ${the(a.fam)} about ${ABOUT[a.kind]}: “${choiceWords(c.choice, a)}”` : 'answer';
}
export const did = (w: Town, what: string, r: Result) => say(w, r.ok ? `${what}${r.n ? ` (${r.n} tile${r.n === 1 ? '' : 's'})` : ''}` : `tried to ${what}, but: ${REFUSED[r.why] ?? r.why}`);
export const stock = (w: Town) => `${Object.entries(w.goods).map(([g, n]) => `${g} ${Math.floor(n)}`).join(', ')}, people ${w.people.length} (${w.people.filter((p) => !p.fam).length} townsfolk), with you ${here(w).filter((f) => f.side === 'with').length} of ${here(w).length} families`;

// your own answers and buildings are already in the log, in your words
const YOURS = new Set(['yes', 'no', 'promise', 'feud-settled', 'placed', 'pulled', 'takenback', 'resettled']);
const clock = (s: number) => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, '0')}`;
export function logText(w: Town, build: string) {
  const log = w.log ?? [], from = log[0]?.[0] ?? Infinity, season = (t: number) => `S${Math.floor(seasons(t)) + 1}`;
  const all = [
    ...w.diary.filter((n) => n.t < from || !YOURS.has(n.k)).map((n) => ({ t: n.t, text: `${season(n.t)} | town | ${line(n)}` })),
    ...log.map(([t, played, text]) => ({ t, text: `${season(t)} | ${clock(played)} | ${text}` })),
  ].sort((a, b) => a.t - b.t);
  return [`Portovela game log. ${build}. Played ${clock(w.played ?? 0)}, season ${Math.floor(seasons(w.t)) + 1}, church ${w.church ? `finished in season ${Math.floor(seasons(w.church)) + 1}` : 'not finished'}.`, `Now: ${stock(w)}.`, 'Lines with a time are yours; “town” lines are what the town did.', '', ...all.map((o) => o.text)].join('\n');
}
