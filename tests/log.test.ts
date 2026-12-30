import assert from 'node:assert/strict';
import { test } from 'node:test';
import { describe as words, did, logText } from '../src/log.ts';
import { read, write } from '../src/sim/save.ts';
import { command, newTown, step, type Command } from '../src/sim/town.ts';
import { rule } from '../tools/mayors.ts';

test('the game log tells what the player and the town did, in order, and survives a save', () => {
  let w = newTown(5);
  const act = (c: Command) => { const what = words(w, c), r = command(w, c); did(w, what, r); return r.ok; };
  for (let i = 0; i < 15000; i++) { step(w); w.played = i / 10; if (i % 60 === 0) rule(w, 'steady', act); if (i === 5000) { const r = read(write(w)); assert('town' in r); w = r.town; } }
  act({ do: 'place', kind: 'mine', tile: 0 });
  const text = logText(w, 'Build 1'), lines = text.split('\n').slice(4), seasons = lines.map((l) => Number(/^S(\d+) \| (town|\d+:\d\d) \| ./.exec(l)?.[1]));
  assert(!/undefined|NaN|\[object/.test(text), text);
  assert(seasons.every((n, i) => n >= (seasons[i - 1] ?? 1)), 'in order');
  for (const part of [/build a farm/, /draw a path \(\d+ tiles?\)/, /answer the \w+ about (?:the shop|water|work): “Yes, a /, /choose a plot for the Rosas/, /came ashore/, /tried to build a mine, but/]) assert.match(text, part);
  assert.equal(lines.filter((l) => /You said yes to/.test(l)).length, 0, 'answers are told once');
});
test('a town from before the log still gives its diary, answers included', () => {
  const w = newTown(5);
  for (let i = 0; i < 6000; i++) { step(w); if (i % 60 === 0) rule(w, 'steady'); }
  assert.match(logText(w, 'Build 1'), /You promised the Rosas/);
});
