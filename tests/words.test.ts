import assert from 'node:assert/strict';
import { test } from 'node:test';
import { askWords, choiceWords, reason, REASON } from '../src/data/family-words.ts';
import { line } from '../src/data/words.ts';
import { choices } from '../src/sim/asks.ts';
import { standing } from '../src/sim/feelings.ts';
import { here } from '../src/sim/state.ts';
import { newTown, step } from '../src/sim/town.ts';
import { rule, type Mayor } from '../tools/mayors.ts';

for (const mayor of ['steady', 'no', 'nobody', 'sorry'] as Mayor[]) test(`everything said in the ${mayor} mayor's town is a finished sentence`, () => {
  const w = newTown(5), bad = /undefined|null|NaN|\[object|Someone|someone|  |’’/;
  const ok = (s: string, from: unknown) => assert.ok(s.length > 1 && !bad.test(s), `${s} <- ${JSON.stringify(from)}`);
  for (let i = 0; i < 18000; i++) {
    step(w);
    if (i % 60) continue;
    for (const a of w.asks) { const t = askWords(w, a); ok(t.says, a); ok(t.why, a); for (const c of choices(w, a)) ok(choiceWords(c.id, a), c); }
    for (const f of here(w)) for (const r of standing(w, f.id)) { assert.ok(REASON[r.why], `no words for the reason ${r.why}`); ok(reason(r.why, undefined, r.other), r); }
    rule(w, mayor);
  }
  for (const n of w.diary) { ok(line(n), n); assert.notEqual(line(n), n.k, `no words for ${n.k}`); }
  for (const f of w.families) for (const m of f.memory) assert.ok(REASON[m.why], `no words for the memory ${m.why}`);
});
