// Small pieces every panel uses.
import type { Cost, Good } from '../data/places.ts';
import { seasonSteps } from '../data/tuning.ts';
import { line } from '../data/words.ts';
import type { Note, Town } from '../sim/state.ts';
import { icon } from './signs.ts';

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
export const cap = (s: string) => s[0].toUpperCase() + s.slice(1);
/** What a home or a building is still waiting for, by name: "15 stone (you have 4)" */
export const missing = (w: Town, c: Cost, spare = 0) => (Object.entries(c) as [Good, number][]).filter(([g, n]) => w.goods[g] < n + spare).map(([g, n]) => `${n + spare} ${g} (you have ${Math.floor(w.goods[g])})`).join(' and ');
export const season = (t: number) => Math.floor(t / seasonSteps()) + 1;
const when = (n: { t: number }) => `Season ${season(n.t)}`;
export const lines = (list: Note[]) => `<ul class="lines">${list.map((n) => `<li><small>${when(n)}</small><span>${esc(line(n))}</span></li>`).join('')}</ul>`;
export const CLOSE = '<button class="x" data-do="close" aria-label="Close">✕</button>';
