// node --experimental-strip-types tools/stock.ts [from] [to] [minutes]: is what's in store worth spending, and does anything hold the town back? A steady mayor plays each town.
import { BUILD, place, type Good } from '../src/data/places.ts';
import { T } from '../src/data/tuning.ts';
import { blocks, foodShort } from '../src/sim/blocks.ts';
import { holding, locked, upgradable, upgradeCost } from '../src/sim/levels.ts';
import { meal } from '../src/sim/people.ts';
import { building, type Town } from '../src/sim/state.ts';
import { play } from './mayors.ts';

/** The most of a good that one thing on offer now would take. The church counts for what it still needs. */
export function dearest(w: Town, g: Good) {
  const open = BUILD.filter((k) => !locked(w, k)).map((k) => place(k).cost[g] ?? 0), site = w.buildings.find((b) => b.kind === 'church');
  if (!locked(w, 'upgrade') && w.buildings.some(upgradable)) open.push(upgradeCost(w)[g] ?? 0);
  if (!locked(w, 'church') && !w.church) open.push((T.churchWork - (site?.work ?? 0)) * ({ stone: T.churchStone, wood: T.churchWood, tools: T.churchTools } as Record<string, number>)[g] || 0);
  return Math.max(...open);
}
for (const o of (process.env.TRY ?? '').split(',').filter(Boolean)) { const [k, v] = o.split('='); if (!(k in T)) throw new Error(k); (T as Record<string, number>)[k] = Number(v); } // TRY=boatEvery=60,bite=2 tries other numbers without changing the game's
const [from, to, minutes] = process.argv.slice(2).map(Number);
for (let s = from || 1; s <= (to || 8); s++) {
  const at = [20, 40, 60, 120], rows: string[] = [], held: Record<string, number> = {}, spans: Record<string, number> = {}, early: Record<string, number> = {}, sizes: string[] = []; let at75 = 0, now = '', since = 0, ate = 0;
  const end = (w: Town) => { if (w.t - since >= 1200 && ['food', 'water', 'distance'].includes(now)) spans[now] = (spans[now] ?? 0) + 1; };
  const eats: number[] = [];
  const r = play(s, 'steady', minutes || 60, undefined, (w) => {
    for (const p of w.people) if (p.meal === w.t + Math.round(T.meal * 10) && p.hunger === 0) ate += meal(w, building(w, p.home));
    if (w.t % 600 === 0) { eats.push(ate); ate = 0; }
    for (const [n, k] of [[T.shopsAt, 'shops'], [T.upgradesAt, 'upgrades'], [T.churchAt, 'church']] as const) if (w.most >= n && !sizes.some((o) => o.startsWith(k))) sizes.push(`${k} ${(w.t / 600).toFixed(0)}`);
    if (w.t <= 6000 && w.t % 10 === 0) { const h = foodShort(w) ? 'food' : blocks(w).length ? holding(w) : ''; /* short of food counts before the first homes too: it's what puts them off */ if (h) early[h] = (early[h] ?? 0) + 1 / 60; }
    if (w.t === 4500) at75 = w.people.length;
    if (w.t >= 6000 && w.t <= 36000 && w.t % 10 === 0) { const h = holding(w); held[h || 'none'] = (held[h || 'none'] ?? 0) + 1 / 60; if (h !== now || w.t === 36000) { if (since) end(w); now = h; since = w.t; } }
    if (at.includes(w.t / 600)) { const g = w.goods, last = eats.slice(-5), rate = last.reduce((a, b) => a + b, 0) / last.length; rows.push(`   ${String(w.t / 600).padStart(3)} min: ${w.people.length} people, food ${Math.round(g.food)} = ${(g.food / rate).toFixed(1)} min of eating; wood ${Math.round(g.wood)} = ${(g.wood / dearest(w, 'wood')).toFixed(1)}x of ${Math.round(dearest(w, 'wood'))}; stone ${Math.round(g.stone)} = ${(g.stone / dearest(w, 'stone')).toFixed(1)}x of ${Math.round(dearest(w, 'stone'))}; metal ${Math.round(g.metal)}, tools ${Math.round(g.tools)}; upgraded ${w.buildings.filter((b) => b.up).length} of ${w.buildings.filter((b) => place(b.kind).group === 'work').length}`); }
  });
  const opening = `${at75} people at 7.5 min, held 0 to 10 min: ${Object.entries(early).map(([k, n]) => `${k} ${n.toFixed(1)}`).join(', ') || 'never'}`;
  if (process.env.SHORT) console.log(`${s}: ${opening} | ${sizes.map((o) => o.split(' ')[1]).join('/').padEnd(9)} built ${r.church.toFixed(0).padEnd(2)} | ${Object.entries(held).map(([k, n]) => `${k} ${n.toFixed(0)}`).join(' ')} | ${JSON.stringify(spans)} | ${rows.map((o) => /: (\d+) people, food \d+ = ([\d.]+).*?wood (\d+) = ([\d.]+)x.*?stone (\d+) = ([\d.]+)x/.exec(o)!.slice(1).join(' ')).join(' | ')}`);
  else console.log([`town ${s}: ${sizes.join(', ')}, built ${r.church.toFixed(0) || '-'} min. ${opening}. Held 10 to 60 min: ${Object.entries(held).map(([k, n]) => `${k} ${n.toFixed(0)}`).join(', ')}. Stretches of 2 min or more: ${JSON.stringify(spans)}`, ...rows].join('\n'));
}
