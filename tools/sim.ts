// npm run sim [-- mayor minutes towns]: plays towns with no screen and prints what happened, one line each
import { mood } from '../src/sim/feelings.ts';
import { blocks } from '../src/sim/blocks.ts';
import { here } from '../src/sim/state.ts';
import { play, type Mayor } from './mayors.ts';
const [m = 'steady', minutes = '70', towns = '6', from = '1'] = process.argv.slice(2);
for (let s = Number(from); s < Number(from) + Number(towns); s++) {
  const size: number[] = [], at = performance.now(), r = play(s, m as Mayor, Number(minutes), undefined, (t) => { if (t.t % 12000 === 0) size.push(t.people.length); }), w = r.town;
  console.log(`${m} ${s}: church ${r.church.toFixed(0) || '-'} min, heir ${r.heir.toFixed(0)}, people every 20 min ${size.join(' ')}, asks ${r.asks} (longest gap ${(r.gap / 600).toFixed(1)} min, most ${r.most}) ${JSON.stringify(r.kinds)}, refused ${r.refused}, families gone ${r.gone}, people left ${r.left}, no food ${((r.hungry / w.t) * 100).toFixed(0)}%`);
  console.log(`   goods ${Object.entries(w.goods).map(([k, v]) => `${k} ${Math.floor(v)}`).join(', ')}; homes ${w.buildings.filter((b) => b.kind === 'home').map((b) => b.level).join('')}; blocks ${blocks(w).map((b) => b.level).join('')}; townsfolk ${w.people.filter((p) => !p.fam).length}; church work ${w.buildings.find((b) => b.kind === 'church')?.work ?? 'none'}; moods ${here(w).map((f) => `${f.id} ${mood(w, f.id)}`).join(', ')}; ${((performance.now() - at) / w.t).toFixed(3)} ms a step`);
}
