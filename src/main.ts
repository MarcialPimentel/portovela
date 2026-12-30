import './ui/style.css';
import { describe, did, logText, say, stock } from './log.ts';
import { FAMILIES, type FamilyId } from './data/families.ts';
import { place, type Kind } from './data/places.ts';
import { seasonSteps, STEP, T } from './data/tuning.ts';
import { askWords, PLOT, The, WANT } from './data/family-words.ts';
import { count, line, REFUSED } from './data/words.ts';
import * as saves from './saves.ts';
import { askGround } from './sim/asks.ts';
import { blocks, trouble } from './sim/blocks.ts';
import { estateOf, favourOf } from './sim/estates.ts';
import { around, blocked, ground, plotLacks, upsets } from './sim/land.ts';
import { locked } from './sim/levels.ts';
import { goodPlot, landing } from './sim/lives.ts';
import { at, building, cache, centre, family, footprint, homes, tx, tz, type Note, type Town } from './sim/state.ts';
import { command, newTown, news, plan, step, type Command } from './sim/town.ts';
import * as sound from './sound.ts';
import { PAINT } from './theme.ts';
import { esc, html, missing } from './ui/bits.ts';
import { families } from './ui/family-panels.ts';
import { adds, cutOff, goal, heldBack, sidePanel, tools, top, type Open } from './ui/panels.ts';
import { icon, plate } from './ui/signs.ts';
import { Scene } from './view/scene.ts';

const app = document.querySelector('#app')!;
app.innerHTML = `<div id="view"></div><div id="pins"></div><div id="ui"><div id="top" class="panel"></div><div id="goal" class="panel" aria-live="polite"></div><nav id="families" aria-label="Families"></nav><div id="tools" class="panel"></div><aside id="side" class="panel" hidden></aside><div id="news" aria-live="polite"></div></div><div id="tip" hidden></div><div id="cover"></div>`;
const $ = <E extends HTMLElement = HTMLElement>(s: string) => document.querySelector<E>(s)!;
const scene = new Scene($('#view'));
let town: Town = newTown(3), speed = 1, before = 1, tool = '', settling: FamilyId = 'rosa', open: Open = null, playing = false, covered = true, noSave = false;

// --- commands and what the town tells us
function send(c: Command) {
  const what = describe(town, c), r = command(town, c);
  did(town, what, r);
  if (!r.ok) flash(REFUSED[r.why] ?? 'That can’t be done');
  return r;
}
const BIG = new Set(['landed', 'resettled', 'cares-more', 'cares-less', 'cares', 'takenback', 'arrive', 'home-3', 'own-home', 'wed-blessed', 'wed-eloped', 'wed-joined', 'wed-met', 'wed-away', 'birth', 'death', 'heir', 'new-want', 'relative', 'sail', 'warning', 'family-gone', 'broken', 'silent', 'kept', 'elsewhere', 'moved', 'grumble', 'feud', 'feud-tavern', 'feud-faded', 'garden-cut', 'side-with', 'side-against', 'side-undecided', 'church-start', 'short', 'size']);
let told = 0;
function hear() {
  for (const n of news(town)) {
    if (!playing) continue;
    if (n.k === 'ask' && n.fam) sound.play(`someone-waves-${sound.TUNE[n.fam]}`, 0.9);
    else if (n.k === 'side-with') sound.play('family-with-you'); else if (n.k === 'side-against') sound.play('family-against-you');
    else if (n.k === 'birth') sound.play('diary-birth'); else if (/^home-|^own-home/.test(n.k)) sound.play('home-goes-up', 0.7);
    else if (n.k === 'season' || n.k === 'church') sound.play('season-ends');
    if (n.tile !== undefined && ['landed', 'relative', 'wed-away', 'townsfolk-in'].includes(n.k)) scene.boat(n.tile, false);
    if (n.tile !== undefined && ['sail', 'family-gone', 'townsfolk-out'].includes(n.k)) scene.boat(n.tile, true);
    if (n.k === 'season') { say(town, `new season: ${stock(town)}`); autosave(); }
    if (n.k === 'church') { autosave(); finale(); }
  }
  for (const n of town.diary.slice(-6)) if (n.t > told && BIG.has(n.k)) toast(n);
  told = town.diary.at(-1)?.t ?? told;
}
function where(n: Note) { const b = n.b ? building(town, n.b) : undefined; return b ? centre(b) : n.tile !== undefined ? { x: tx(n.tile), z: tz(n.tile) } : undefined; }
function toast(n: Note) {
  if (!playing) return;
  const el = document.createElement('button'); el.innerHTML = `${n.fam ? plate(n.fam, n.k === 'side-against' ? 'against' : n.k === 'side-with' ? 'with' : 'undecided', 34) : ''}<span>${esc(line(n))}</span>`;
  el.onclick = () => { const p = where(n); if (p) scene.go(p.x, p.z); el.remove(); };
  $('#news').append(el); while ($('#news').children.length > 3) $('#news').firstElementChild!.remove();
  setTimeout(() => el.remove(), 9000);
}
let flashing = 0;
function flash(text: string) { tip(text, true); flashing = performance.now() + 2200; }
function tip(text: string, bad = false) { const t = $('#tip'); t.hidden = !text; t.textContent = text; t.classList.toggle('bad', bad); t.style.left = `${Math.min(mouse.x, innerWidth - 300)}px`; t.style.top = `${Math.min(mouse.y, innerHeight - 70)}px`; }

// --- saving
function autosave() { if (playing && !noSave && !saves.saveAuto(town)) { noSave = true; flash('This browser won’t let the game save'); } }
addEventListener('pagehide', autosave); document.addEventListener('visibilitychange', () => { if (document.hidden) autosave(); });

function start(w: Town, fresh: boolean) {
  town = w; playing = true; covered = false; noSave = false; speed = logged = 1; open = null; tool = ''; told = w.t; news(w); lacks.clear();
  $('#cover').hidden = true; $('#ui').hidden = false; $('#news').innerHTML = '';
  scene.show(w);
  const h = homes(w)[0]; if (h) { const c = centre(h); Object.assign(scene.goal, { x: c.x, z: c.z + (fresh ? 2 : 0), dist: fresh ? 20 : 28, yaw: 0.35, pitch: 0.85 }); }
  say(w, fresh ? 'new town' : 'opened this town');
  if (fresh) { const s = landing(w); scene.boat(s, false); Object.assign(scene.goal, { x: tx(s), z: tz(s) - 8, dist: 26, yaw: 0.35, pitch: 0.85 }); }
}
const ago = (t: number) => { const m = Math.round((Date.now() - t) / 60000); return m < 1 ? 'just now' : m < 60 ? `${m} min ago` : m < 1440 ? `${Math.round(m / 60)} h ago` : new Date(t).toLocaleDateString(); };
function cover(inner: string, kind = 'card') { covered = true; const c = $('#cover'); c.hidden = false; html(c, `<div class="${kind}" role="dialog">${inner}</div>`); c.querySelector<HTMLElement>('button')?.focus({ preventScroll: true }); }
function title() {
  playing = false; $('#ui').hidden = true;
  const all = saves.slots(), good = all.find((s) => 'town' in s.read), bad = (why: string) => all.some((s) => 'why' in s.read && s.read.why === why);
  cover(`<h1>Portovela</h1><p>You shape the town. Its families decide the rest.</p><div class="buttons">${good ? `<button data-do="load:${good.id}">Continue (${ago(good.at)})</button>` : ''}<button data-do="new">New town</button>${all.length > (good ? 1 : 0) ? '<button data-do="saves">Saved towns</button>' : ''}</div>${bad('newer') ? '<p class="down">A town here was saved by a newer build. Refresh the page to open it.</p>' : ''}${bad('damaged') ? '<p class="down">A saved town is damaged and can’t be opened. It’s kept, and nothing else is affected.</p>' : ''}${matchMedia('(any-pointer: fine)').matches ? '' : '<p class="down">This one needs a computer with a mouse.</p>'}<p class="muted"><small>An early build, in plain shapes. Towns are kept in this browser.</small></p>`, 'plate');
}
function savesList() {
  cover(`<h2>Saved towns</h2><ul class="lines">${saves.slots().map((s) => `<li><small>${s.id === 'hand' ? 'By hand' : s.id === 'before' ? 'Last town' : s.id.startsWith('kept') ? 'Kept' : 'Automatic'}</small><span>${'town' in s.read ? `Season ${Math.floor(s.read.town.t / seasonSteps()) + 1}, ${s.read.town.people.length} people, ${ago(s.at)} <button data-do="load:${s.id}">Open</button>` : s.read.why === 'newer' ? 'Made by a newer build. Refresh the page to open it.' : 'This one is damaged and can’t be opened.'}</span></li>`).join('') || '<li>None yet.</li>'}</ul><div class="buttons"><button data-do="${playing ? 'menu' : 'title'}">Back</button></div>`);
}
function menu() {
  cover(`<h2>Paused</h2><div class="buttons" style="margin-top:12px"><button data-do="resume">Back to town</button><button data-do="save">Save now</button><button data-do="saves">Saved towns</button><button data-do="how">How to play</button><button data-do="log">Copy my game log</button><button data-do="new">New town</button><button data-do="title">Title</button></div><p><label>Sound <input type="range" id="volume" min="0" max="1" step="0.05" value="${sound.getVolume()}"></label></p>`);
}
const HOW = `<h2>How to play</h2><ul class="lines"><li>Draw paths with Path: drag from a home to a farm. Drag along a path again to pave it.</li><li>Homes, shops and workplaces are yours to build. Each one needs a path that joins it to the rest.</li><li>Townsfolk come by boat to live in the homes you build, while there’s enough food. With a well nearby they improve them. A sign over a block shows what it lacks: food, water or a path.</li><li>Four major families come by boat, and wait until you choose their plot. Each wants something different, and each is good for something while it’s with you. Homes near its plot join its estate.</li><li>When someone waves, click them. Yes, not yet or no: they act on your answer, and they remember it. “Not yet” is a promise. You always see who gains and who pays first. The Rosas and the Marinos are rivals, and so are the Ferros and the Contis, so you can’t please everyone.</li><li>Click any person, building or plate to see how they feel, and why.</li><li>As the town grows it opens more: shops at ${T.shopsAt} people, worksite upgrades at ${T.upgradesAt}, the church at ${T.churchAt}. What’s open stays open.</li><li>When there’s plenty people eat better, and better homes use more food, wood and stone. When food runs low, nobody new comes until the store fills again. The line under your goal says what holds the town back.</li><li>Win over ${count(T.churchFamilies)} families to raise the church.</li><li><b>Move</b> WASD, arrows, or drag the ground. <b>Turn</b> right drag. <b>Zoom</b> wheel. <b>Pause</b> Space. <b>Speed</b> 1, 2, 3. <b>Diary</b> J. <b>Mute</b> M. <b>Cancel</b> Escape or right click.</li></ul>`;
function finale() {
  const f = town.families.filter((o) => o.gone === undefined), best = town.diary.filter((n) => ['arrive', 'wed-blessed', 'wed-eloped', 'wed-joined', 'heir', 'relative', 'feud-settled', 'feud-tavern', 'family-gone', 'broken', 'kept', 'elsewhere', 'home-3', 'new-want'].includes(n.k)), few = best.filter((_, i) => i % Math.max(1, Math.ceil(best.length / 12)) === 0);
  cover(`<h2>The bell is ringing</h2><p>${f.filter((o) => o.side === 'with').map((o) => FAMILIES[o.id].name).join(', ')} raised the church together. This is how you all got here:</p><ul class="lines">${few.map((n) => `<li>${n.fam ? plate(n.fam, 'undecided', 28) : ''}<span>${esc(line(n))}</span></li>`).join('')}</ul><div class="buttons" style="margin-top:12px"><button data-do="resume">Keep the town going</button><button data-do="log">Copy my game log</button></div>`);
}

let build = 'Local build';
fetch('./build.txt').then((r) => r.text()).then((t) => { if (t.startsWith('Build ')) build = t.trim(); }).catch(() => { /* only the website has one */ });
async function copyLog(b: HTMLElement) {
  const text = logText(town, build);
  try { await navigator.clipboard.writeText(text); b.textContent = 'Copied. Paste it to Claude'; setTimeout(() => { b.textContent = 'Copy my game log'; }, 2500); }
  catch { cover(`<h2>Your game log</h2><p>Copy the text below.</p><textarea id="log" readonly aria-label="Your game log">${esc(text)}</textarea><div class="buttons"><button data-do="menu">Back</button></div>`); const area = $<HTMLTextAreaElement>('#log'); area.focus(); area.select(); }
}

// --- buttons
function openAsk(id: number) { const a = town.asks.find((o) => o.id === id); if (!a) return; open = { k: 'ask', id }; tool = ''; scene.go(tx(a.tile), tz(a.tile) + 1); }
document.addEventListener('click', (e) => {
  const b = (e.target as Element).closest<HTMLElement>('[data-do]');
  if (!b) return;
  sound.wake();
  const [what, a = '', ...rest] = b.dataset.do!.split(':');
  if (what !== 'answer' && what !== 'tool') sound.play('menu-click', 0.5, 3);
  if (what === 'speed') speed = Number(a);
  else if (what === 'mute') sound.mute();
  else if (what === 'tool') { fixing = a === 'path' && open?.k === 'building' ? open.id : 0; tool = tool === a ? '' : a; open = null; sound.play('menu-click', 0.5, 3); }
  else if (what === 'close') open = null;
  else if (what === 'landed') { open = { k: 'landed' }; const s = landing(town); scene.go(tx(s), tz(s) - 6); }
  else if (what === 'plot') { tool = 'plot'; settling = a as FamilyId; open = null; }
  else if (what === 'undo') send({ do: 'undo', fam: a as FamilyId });
  else if (what === 'diary') open = open?.k === 'diary' ? null : { k: 'diary' };
  else if (what === 'crest') { const ask = town.asks.find((o) => o.fam === a && !o.promised); if (ask) openAsk(ask.id); else { open = { k: 'family', id: a as FamilyId }; const h = homes(town, a as FamilyId)[0]; if (h) { const c = centre(h); scene.go(c.x, c.z); } } }
  else if (what === 'building') { open = { k: 'building', id: Number(a) }; const at = building(town, open.id); if (at) { const c = centre(at); scene.go(c.x, c.z); } }
  else if (what === 'family') open = { k: 'family', id: a as FamilyId };
  else if (what === 'person') { open = { k: 'person', id: Number(a) }; const p = town.people.find((o) => o.id === Number(a)); if (p) scene.go(p.x, p.z); }
  else if (what === 'ask') openAsk(Number(a));
  else if (what === 'answer') { const id = rest.join(':'); if (send({ do: 'answer', ask: Number(a), choice: id }).ok) { sound.play(id.startsWith('yes') ? 'answer-yes' : id === 'later' ? 'answer-not-yet' : 'answer-no'); open = null; } }
  else if (what === 'upgrade') { if (send({ do: 'upgrade', b: Number(a) }).ok) sound.play('place-building'); }
  else if (what === 'menu') menu();
  else if (what === 'how') cover(`${HOW}<div class="buttons" style="margin-top:12px"><button data-do="menu">Back</button></div>`);
  else if (what === 'log') copyLog(b);
  else if (what === 'resume') { covered = false; $('#cover').hidden = true; }
  else if (what === 'save') { const ok = saves.saveByHand(town); covered = false; $('#cover').hidden = true; flash(ok ? 'Saved' : 'This browser won’t let the game save'); if (ok) $('#tip').classList.remove('bad'); }
  else if (what === 'saves') savesList();
  else if (what === 'title') { autosave(); title(); }
  else if (what === 'new' && a !== 'sure' && (playing || saves.slots().some((s) => 'town' in s.read))) {
    const old = saves.slots().find((s) => s.id === 'before' && 'town' in s.read), n = old && 'town' in old.read ? Math.floor(old.read.town.t / seasonSteps()) + 1 : 0;
    cover(`<h2>Start a new town?</h2><p>${playing ? 'This town' : 'Your latest town'} is kept under Saved towns, as “Last town”.${n ? ` It takes the place of the one there now, from season ${n}.` : ''} Automatic saves will slowly make room for the new one.</p><div class="buttons" style="margin-top:12px"><button data-do="${playing ? 'menu' : 'title'}">Go back</button><button data-do="new:sure">Start a new town</button></div>`);
  }
  else if (what === 'new') { if (playing) saves.keepBefore(town); else { const s = saves.slots().find((o) => 'town' in o.read); if (s && 'town' in s.read) saves.keepBefore(s.read.town); } start(newTown(Math.floor(Math.random() * 2 ** 31)), true); }
  else if (what === 'load') { const s = saves.slots().find((o) => o.id === a); if (s && 'town' in s.read) { if (playing) autosave(); start(s.read.town, false); } }
});
document.addEventListener('input', (e) => { const v = e.target as HTMLInputElement; if (v.id === 'volume') { sound.wake(); sound.setVolume(Number(v.value)); } });

// --- mouse and keys
const mouse = { x: innerWidth / 2, y: innerHeight / 2 }, keys = new Set<string>();
let drag: null | { b: number; x: number; y: number; far: number; from: number; tiles: number[] } = null;
const canvas = scene.renderer.domElement;
/** Every tile between two, side by side, so a fast drag leaves no gaps */
function between(a: number, b: number) {
  const out: number[] = []; let x = tx(a), z = tz(a); const ex = tx(b), ez = tz(b), dx = Math.abs(ex - x), dz = Math.abs(ez - z);
  let i = 0, j = 0;
  while (x !== ex || z !== ez) { if (z === ez || (x !== ex && (i + 0.5) / dx < (j + 0.5) / dz)) { x += Math.sign(ex - x); i++; } else { z += Math.sign(ez - z); j++; } out.push(at(x, z)); }
  return out;
}
const spot = (kind: Kind, t: number) => { const [a, b] = place(kind).size; return t - Math.floor((a - 1) / 2) - Math.floor((b - 1) / 2) * 256; };
canvas.addEventListener('contextmenu', (e) => e.preventDefault());
canvas.addEventListener('pointerdown', (e) => {
  if (covered) return;
  sound.wake(); mouse.x = e.clientX; mouse.y = e.clientY; canvas.setPointerCapture(e.pointerId);
  const t = scene.tileAt(e.clientX, e.clientY);
  drag = { b: e.button, x: e.clientX, y: e.clientY, far: 0, from: t, tiles: t >= 0 ? [t] : [] };
});
canvas.addEventListener('pointermove', (e) => {
  const dx = e.clientX - mouse.x, dy = e.clientY - mouse.y; mouse.x = e.clientX; mouse.y = e.clientY;
  if (!drag || covered) return;
  drag.far += Math.hypot(dx, dy);
  if (drag.b === 2) { scene.goal.yaw -= dx * 0.006; scene.goal.pitch += dy * 0.004; return; }
  if (drag.b === 1 || !tool) { if (drag.far < 5) return; const k = scene.look.dist / innerHeight / 1.25, s = Math.sin(scene.look.yaw), c = Math.cos(scene.look.yaw); scene.goal.x -= (dx * c + dy * s) * k; scene.goal.z -= (-dx * s + dy * c) * k; return; }
  if (tool === 'path' || tool === 'pave' || tool === 'pull') {
    const t = scene.tileAt(e.clientX, e.clientY), end = drag.tiles.at(-1);
    if (t >= 0 && end !== undefined && t !== end) { const back = drag.tiles.indexOf(t); if (back >= 0) drag.tiles.length = back + 1; else { drag.tiles.push(...between(end, t)); if (tool !== 'pull') sound.play('draw-path', 0.6, 4); } }
  }
});
canvas.addEventListener('pointerup', (e) => {
  const d = drag; drag = null;
  if (!d || covered) return;
  if (d.b === 2) { if (d.far < 6) { tool = ''; open = null; } return; }
  if (d.b !== 0) return;
  const t = scene.tileAt(e.clientX, e.clientY);
  if (tool === 'path') { if (d.tiles.length) send({ do: 'path', tiles: d.tiles }); }
  else if (tool === 'pave') { const dirt = unpaved(d.tiles); if (dirt.length) send({ do: 'path', tiles: dirt }); else flash(REFUSED.pave); }
  else if (tool === 'pull') { if (d.tiles.length) send({ do: 'pull', tiles: d.tiles }); }
  else if (tool === 'plot') { if (t >= 0 && send({ do: 'plot', fam: settling, tile: spot('home', t) }).ok) { sound.play('place-building'); tool = ''; } }
  else if (tool) { if (t >= 0 && send({ do: 'place', kind: tool as Kind, tile: spot(tool as Kind, t) }).ok) { sound.play('place-building'); tool = tool === 'well' || tool === 'block' ? tool : ''; } }
  else if (d.far < 6) {
    const hit = scene.pick(e.clientX, e.clientY);
    if (hit.person) { const a = town.asks.find((o) => o.who === hit.person!.id && !o.promised); if (a) openAsk(a.id); else open = { k: 'person', id: hit.person.id }; }
    else open = hit.building ? { k: 'building', id: hit.building.id } : null;
  }
});
canvas.addEventListener('pointercancel', () => { drag = null; });
canvas.addEventListener('wheel', (e) => { e.preventDefault(); scene.goal.dist *= 1 + Math.max(-1, Math.min(1, e.deltaY / 100)) * 0.12; }, { passive: false });
addEventListener('keydown', (e) => {
  if (e.target instanceof HTMLInputElement || (e.target instanceof HTMLTextAreaElement && e.key !== 'Escape') || e.ctrlKey || e.metaKey || e.altKey) return;
  if (e.key === 'Escape') { if (covered && playing) { covered = false; $('#cover').hidden = true; } else if (drag) drag = null; else if (tool || open) { tool = ''; open = null; } else if (playing) menu(); return; }
  if (covered) return;
  if (e.code === 'Space') { e.preventDefault(); if (speed) { before = speed; speed = 0; } else speed = before; }
  else if ('123'.includes(e.key)) speed = Number(e.key);
  else if (e.key.toLowerCase() === 'm') { sound.wake(); sound.mute(); }
  else if (e.key.toLowerCase() === 'j') open = open?.k === 'diary' ? null : { k: 'diary' };
  else keys.add(e.code);
});
addEventListener('keyup', (e) => keys.delete(e.code)); addEventListener('blur', () => { keys.clear(); drag = null; });

// --- each frame
function lit() {
  const a = open?.k === 'ask' ? town.asks.find((o) => o.id === (open as { id: number }).id) : undefined, ground = a ? askGround(town, a) : [];
  if (ground.length) return [{ tiles: ground, colour: PAINT.lemon }];
  if (open?.k === 'family') { const id = open.id; return [{ tiles: town.buildings.filter((o) => (o.kind === 'block' || o.kind === 'farm') && estateOf(town, o) === id).flatMap((o) => around(o.kind, o.tile, 1)), colour: FAMILIES[id].colour }, { tiles: favourOf(town, id)?.tiles ?? [], colour: PAINT.lemon }]; } // its estate, and ground you promised it
  const b = building(town, open?.k === 'building' ? open.id : tool === 'path' ? fixing : 0);
  return b ? [{ tiles: cutOff(town, b).flatMap((h) => around(h.kind, h.tile, 1)), colour: PAINT.lemon }] : [];
}
const unpaved = (tiles: number[]) => tiles.filter((t) => town.streets[t] === 1);
function preview() {
  const t = scene.tileAt(mouse.x, mouse.y), over = document.elementFromPoint(mouse.x, mouse.y) === canvas;
  if (performance.now() < flashing) { scene.hint([]); return; }
  if (!tool || covered || t < 0 || (!over && !drag)) { scene.hint(lit()); tip(''); return; }
  if (tool === 'path' || tool === 'pave') {
    const tiles = drag?.tiles ?? [t], p = plan(town, tool === 'pave' ? unpaved(tiles) : tiles), n = p.tiles.length, enough = Math.floor(town.goods[p.good]), c = cache(town), gardens = p.tiles.filter((o) => c.garden[o]);
    scene.hint([...lit(), { tiles: tiles.filter((o) => !p.tiles.includes(o) && !town.streets[o]), colour: PAINT.bad }, { tiles: p.tiles.slice(0, enough).filter((o) => !c.garden[o]), colour: p.good === 'wood' ? PAINT.dirt : PAINT.glaze }, { tiles: gardens, colour: PAINT.lemon }, { tiles: p.tiles.slice(enough), colour: PAINT.bad }]);
    const owner = gardens.length ? building(town, c.garden[gardens[0]])?.fam : undefined;
    tip(owner ? `Through the ${FAMILIES[owner].name} garden! ${n} ${p.good}` : n ? `${p.good === 'stone' ? 'Pave: ' : ''}${n} ${p.good}${n > enough ? `, you have ${enough}` : ''}` : tool === 'pave' ? REFUSED.pave : drag ? '' : 'Drag to draw', n > enough || !!owner);
  } else if (tool === 'pull') { scene.hint([{ tiles: (drag?.tiles ?? [t]).filter((o) => town.streets[o] || cache(town).room[o]), colour: PAINT.bad }]); tip('Pull up'); }
  else if (tool === 'plot') {
    const o = spot('home', t), want = town.landed?.id === settling ? town.landed.want : family(town, settling)?.want, why = blocked(town, 'home', o, false, homes(town, settling)[0]?.id), lack = want && !why ? plotLacks(town, want, o) : '', ring = around('home', o, 1).filter((q) => !why && ground(town, q) === ',');
    scene.hint([{ tiles: footprint('home', o), colour: why ? PAINT.bad : lack ? PAINT.lemon : PAINT.good }, { tiles: ring, colour: PAINT.glaze }]);
    tip(why ? REFUSED[why] : lack ? `${PLOT[lack]}. They’d still come` : want ? `Good ground for ${WANT[want]}` : '', !!why || !!lack);
  }
  else {
    const kind = tool as Kind, o = spot(kind, t), why = locked(town, kind) || blocked(town, kind, o), sore = why ? [] : upsets(town, kind, o), gardens = footprint(kind, o).filter((q) => cache(town).garden[q]), lack = missing(town, place(kind).cost);
    scene.hint([{ tiles: footprint(kind, o), colour: why || lack ? PAINT.bad : gardens.length || sore.length ? PAINT.lemon : PAINT.good }]);
    const another = adds(town, kind), known = town.buildings.some((b) => b.kind === kind); // the first one's own words already say where it must stand
    tip([why ? REFUSED[why] : gardens.length ? 'Over someone’s garden!' : lack ? `Needs ${lack}` : '', sore.length ? `${sore.map(The).join(' and ')} would mind: too close to them` : '', known || !why ? another : ''].filter(Boolean).join('\n'), !!why || !!lack || gardens.length > 0 || sore.length > 0);
  }
}
const BOAT = -1e9; // its place among the pins
const pins = new Map<number, HTMLButtonElement>(), lacks = new Map<number, ReturnType<typeof trouble>>();
function pin() {
  const live = new Set<number>();
  $('#pins').classList.toggle('tool', !!tool); // a promise's marker mustn't block the ground under it
  if (playing) for (const a of town.asks) {
    live.add(a.id);
    let el = pins.get(a.id);
    if (!el) { el = document.createElement('button'); el.dataset.do = `ask:${a.id}`; $('#pins').append(el); pins.set(a.id, el); el.innerHTML = plate(a.fam); el.title = askWords(town, a).says; el.setAttribute('aria-label', `Talk to the ${FAMILIES[a.fam].name} family`); }
    el.classList.toggle('kept', !!a.promised);
    const who = town.people.find((p) => p.id === a.who), s = !a.promised && who ? scene.crowd.seen(who) : undefined, p = scene.onScreen(s?.x ?? tx(a.tile), s ? 1.1 : 0.4, s?.z ?? tz(a.tile));
    el.hidden = !p.ahead || covered; el.style.left = `${p.x}px`; el.style.top = `${p.y}px`;
  }
  if (playing && town.landed) { // a boat waiting for you to choose a plot
    live.add(BOAT);
    let el = pins.get(BOAT); const { id } = town.landed, s = landing(town);
    if (!el) { el = document.createElement('button'); el.dataset.do = 'landed'; $('#pins').append(el); pins.set(BOAT, el); }
    if (el.dataset.fam !== id) { el.dataset.fam = id; el.innerHTML = plate(id); el.title = 'Waiting for a plot'; el.setAttribute('aria-label', `The ${FAMILIES[id].name} family is waiting for a plot`); }
    const p = scene.onScreen(tx(s), 0.6, tz(s) + 1); el.hidden = !p.ahead || covered || tool === 'plot'; /* or it catches the click on the ground behind it */ el.style.left = `${p.x}px`; el.style.top = `${p.y}px`;
  }
  if (playing) for (const b of blocks(town)) { // what a block lacks, over its own street
    if (frames % 30 === 0 || !lacks.has(b.id)) lacks.set(b.id, trouble(town, b));
    const lack = lacks.get(b.id), id = -b.id;
    if (!lack) continue;
    live.add(id);
    let el = pins.get(id);
    if (!el) { el = document.createElement('button'); el.className = 'lack'; el.dataset.do = `building:${b.id}`; $('#pins').append(el); pins.set(id, el); }
    if (el.dataset.lack !== lack) { el.dataset.lack = lack; el.innerHTML = icon(lack === 'water' ? 'well' : lack); el.title = { food: 'Short of food', water: 'No water', path: 'No street to work' }[lack]; el.setAttribute('aria-label', `These homes: ${el.title.toLowerCase()}`); }
    const c = centre(b), p = scene.onScreen(c.x, 1.2, c.z);
    el.hidden = !p.ahead || covered; el.style.left = `${p.x}px`; el.style.top = `${p.y}px`;
  }
  for (const [id, el] of pins) if (!live.has(id)) { el.remove(); pins.delete(id); }
}
function mark() {
  if (open?.k === 'person') { const p = town.people.find((o) => o.id === (open as { id: number }).id), s = p && scene.crowd.seen(p); scene.select(s && { x: s.x, z: s.z, r: 1 }); }
  else if (open?.k === 'building') { const b = building(town, open.id); scene.select(b && { ...centre(b), r: place(b.kind).size[0] * 1.5 }); }
  else if (open?.k === 'ask') { const a = town.asks.find((o) => o.id === (open as { id: number }).id); const p = a && !a.promised && town.people.find((o) => o.id === a.who), s = p && scene.crowd.seen(p); scene.select(s ? { x: s.x, z: s.z, r: 1 } : a && { x: tx(a.tile), z: tz(a.tile), r: 1.6 }); } else scene.select();
}
let fixing = 0; // the building whose cut-off homes stay lit while you draw them a path
let last = 0, owed = 0, frames = 0, logged = 1;
function frame(now: number) {
  requestAnimationFrame(frame);
  const dt = Math.min(0.1, last ? (now - last) / 1000 : 0.016); last = now;
  const run = covered ? (playing ? 0 : 1) : speed;
  owed = Math.min(owed + dt * run, 0.8); // if the computer can't keep up, town time slows down
  while (owed >= STEP) { step(town); owed -= STEP; }
  hear();
  if (!covered) {
    town.played = (town.played ?? 0) + dt;
    if (speed !== logged) { say(town, speed ? `speed ${speed}` : 'paused'); logged = speed; }
    const s = Math.sin(scene.look.yaw), c = Math.cos(scene.look.yaw), k = scene.look.dist * dt * 0.8, on = (...l: string[]) => (l.some((o) => keys.has(o)) ? 1 : 0);
    const dx = on('KeyD', 'ArrowRight') - on('KeyA', 'ArrowLeft'), dz = on('KeyS', 'ArrowDown') - on('KeyW', 'ArrowUp');
    scene.goal.x += (dx * c + dz * s) * k; scene.goal.z += (-dx * s + dz * c) * k; scene.goal.yaw += (on('KeyQ') - on('KeyE')) * dt * 1.5;
  } else if (!playing) scene.goal.yaw += dt * 0.03;
  const left = (seasonSteps() - (town.t % seasonSteps())) * STEP, dusk = playing ? Math.max(0, Math.min(1, (22 - left) / 6, left / 3)) : 0; // a short evening ends each season
  preview(); mark();
  scene.draw(dt, run, dusk);
  pin();
  if (playing && frames % 6 === 0) {
    html($('#top'), top(town, speed, !sound.getVolume())); html($('#tools'), tools(town, tool)); html($('#families'), families(town));
    const g = goal(town, open), slow = heldBack(town, g?.[0]); $('#goal').hidden = !g && !slow; html($('#goal'), `${g ? `${esc(g[0])}<small>${esc(g[1])}</small>` : ''}${slow ? `<small class="down">${esc(slow)}</small>` : ''}`);
    const s = sidePanel(town, open); if (!s) open = null; $('#side').hidden = !s; html($('#side'), s);
  }
  if (++frames === 2) document.documentElement.dataset.ready = 'yes'; // the website check waits for this
}
command(town, { do: 'plot', fam: 'rosa', tile: goodPlot(town, 'fields') }); for (let i = 0; i < 60; i++) step(town);
scene.show(town); title();
requestAnimationFrame(frame);
/** For the hidden playthrough (tools/walk.ts) */
const portovela = { get town() { return town; }, get tool() { return tool; }, scene, step: (n: number) => { for (let i = 0; i < n; i++) { step(town); hear(); } } };
declare global { interface Window { portovela: typeof portovela } }
window.portovela = portovela;
