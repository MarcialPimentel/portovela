// node --experimental-strip-types tools/families.ts [from] [to] [minutes] [mayor]: how the four families feel over time, how often the mayor said no, and when the church was done.
import { FAMILIES } from '../src/data/families.ts';
import { T } from '../src/data/tuning.ts';
import { favourOf } from '../src/sim/estates.ts';
import { standing } from '../src/sim/feelings.ts';
import { here } from '../src/sim/state.ts';
import { play, type Mayor } from './mayors.ts';

for (const o of (process.env.TRY ?? '').split(',').filter(Boolean)) { const [k, v] = o.split('='); if (!(k in T)) throw new Error(k); (T as Record<string, number>)[k] = Number(v); }
const [from, to, minutes] = [1, 8, 60].map((d, i) => Number(process.argv[2 + i] ?? d)), mayor = (process.argv[5] ?? 'steady') as Mayor;
for (let seed = from; seed <= to; seed++) {
  const at: string[] = [], share = [0, 0, 0, 0, 0]; let all = 0, four = 0, no = 0;
  const r = play(seed, mayor, minutes, undefined, (w) => {
    const n = here(w).filter((f) => f.side === 'with').length;
    if (here(w).length >= 4) { all++; share[n]++; if (n >= 4) four++; }
    if (w.t % 12000 === 0) at.push(`${n} of ${here(w).length}`);
  });
  no = r.refused;
  console.log(`${seed}: ${r.town.people.length} people, church ${r.church ? r.church.toFixed(0) : 'no'} | with you at 20, 40...: ${at.join(', ')} | all four with you ${Math.round((four / Math.max(1, all)) * 100)}% of the time, three or more ${Math.round(((share[3] + four) / Math.max(1, all)) * 100)}% | said no ${no}, asks ${r.asks} ${Object.entries(r.kinds).map(([k, n]) => `${k} ${n}`).join(' ')} | gone ${r.gone}`);
  if (process.env.WHY) for (const f of here(r.town)) console.log(`   ${FAMILIES[f.id].name} ${f.side}: ${standing(r.town, f.id).map((s) => `${s.why} ${s.n}`).join(', ')}; remembers ${f.memory.slice(-5).map((m) => `${m.why}${m.ask ? `/${m.ask}` : ''} ${m.n}`).join(', ')}${favourOf(r.town, f.id) ? '; has its favour' : ''}`);
}
