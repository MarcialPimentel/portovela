// Plays the built game hidden and muted with a real mouse, from the first tent to the church, then saves, reloads and carries on.
// npm run walk [-- firefox] [-- <address>]. A stand-in mayor picks what to do; every choice is made by clicking and dragging.
import { mkdirSync, writeFileSync } from 'node:fs';
import { firefox, type Page } from 'playwright-core';
import { preview } from 'vite';
import { FAMILIES } from '../src/data/families.ts';
import { place, type Kind } from '../src/data/places.ts';
import { tx, tz, type Town } from '../src/sim/state.ts';
import { command, type Command } from '../src/sim/town.ts';
import { hidden, noMouseLock } from './browser.ts';
import { rule } from './mayors.ts';

const args = process.argv.slice(2), fox = args.includes('firefox'), given = args.find((a) => a.startsWith('http')), shots = args.find((a) => a.startsWith('shots='))?.slice(6), errors: string[] = [], began = Date.now();
const server = given ? undefined : await preview({ preview: { port: 0 }, logLevel: 'error' }), url = given ?? server!.resolvedUrls!.local[0];
const browser = fox ? await firefox.launch({ headless: true, channel: 'moz-firefox', firefoxUserPrefs: { 'media.volume_scale': '0.0' } }) : await hidden();
const context = await browser.newContext({ viewport: { width: Number(args.find((a) => a.startsWith('wide='))?.slice(5) ?? 1600), height: 900 } });
await noMouseLock(context);
const p = await context.newPage(); p.setDefaultTimeout(8000);
const seed = Number(args.find((o) => o.startsWith('town='))?.slice(5) ?? Math.floor(Math.random() * 1e6)); // printed, so a failure can be played again
await p.addInitScript((n) => { const old = Math.random; let first = true; document.addEventListener('click', (e) => { if (first && (e.target as Element).closest?.('[data-do=new]')) { first = false; Math.random = () => { Math.random = old; return n / 2 ** 31; }; } }, true); }, seed);
console.log(`town ${seed}`);
p.on('pageerror', (e) => errors.push(e.message)); p.on('console', (m) => m.type() === 'error' && errors.push(m.text()));
const fail = (why: string): never => { throw new Error(why); };
const town = (page: Page): Promise<Town> => page.evaluate(() => JSON.parse(JSON.stringify(window.portovela.town)));
/** Puts a tile in the middle of the picture at once and says where it is on the screen */
const see = (t: number, dist = 40) => p.evaluate(([x, z, d]) => { const s = window.portovela.scene; Object.assign(s.goal, { x, z, dist: d, yaw: 0, pitch: 1.2 }); Object.assign(s.look, s.goal); return new Promise<{ x: number; y: number }>((r) => requestAnimationFrame(() => requestAnimationFrame(() => r(s.onScreen(x, 0, z))))); }, [tx(t), tz(t), dist]);
const where = (t: number) => p.evaluate(([x, z]) => window.portovela.scene.onScreen(x, 0, z), [tx(t), tz(t)]);
const picture = async (name: string) => { if (shots) { mkdirSync(shots, { recursive: true }); await p.screenshot({ path: `${shots}/${name}.png` }); } };
let upgrades = 0, plots = 0, weighed = 0;
const held = () => p.evaluate(() => window.portovela.tool);
async function act(c: Command) {
  if (c.do === 'answer') {
    const el = p.locator(`#pins [data-do="ask:${c.ask}"]`);
    await el.evaluate((e: HTMLElement) => e.click()); // pins hop, so a mouse would chase them
    await p.locator(`#side [data-do^="answer:${c.ask}:"]`).first().waitFor();
    if (await p.locator('#side .pays .down').count() && !weighed++) await picture('who-pays');
    await p.locator(`#side [data-do="answer:${c.ask}:${c.choice}"]`).click({ timeout: 5000 });
  } else if (c.do === 'place') {
    const [a, b] = place(c.kind as Kind).size, t = c.tile + Math.floor((a - 1) / 2) + Math.floor((b - 1) / 2) * 256;
    await p.click(`#tools [data-do="tool:${c.kind}"]`);
    const s = await see(t); await p.mouse.move(s.x, s.y); await p.mouse.down(); await p.mouse.up();
    if (await held()) await p.keyboard.press('Escape');
  } else if (c.do === 'plot') {
    const boat = (await town(p)).landed?.id === c.fam;
    const name = FAMILIES[c.fam].name, link = p.locator(`#side [data-do="family:${c.fam}"]`);
    await p.locator(boat ? '#families [data-do=landed]' : `#families [aria-label^="${name}"]:not([data-do=landed])`).evaluate((e: HTMLElement) => e.click()); // a plate rocks while its family waits
    await p.locator(`#side [data-do="plot:${c.fam}"], #side [data-do="family:${c.fam}"]`).first().waitFor();
    if (!boat && await link.count()) await link.first().click(); // it had something to ask first
    const button = p.locator(`#side [data-do="plot:${c.fam}"]`); await button.waitFor();
    if (!/good for/.test(await p.textContent('#side') ?? '')) fail('a family does not say what it is good for');
    plots++; await picture(`family-${plots}`); await button.click();
    const s = await see(c.tile); await p.mouse.move(s.x, s.y); await p.waitForTimeout(80); await picture(`plot-${plots}`); await p.mouse.down(); await p.mouse.up();
    if (await held()) await p.keyboard.press('Escape');
  } else if (c.do === 'upgrade') {
    const b = (await town(p)).buildings.find((o) => o.id === c.b)!, [x, z] = place(b.kind).size;
    for (let i = 0; i < x * z; i++) { const s = await see(b.tile + (i % x) + Math.floor(i / x) * 256); await p.mouse.click(s.x, s.y); const link = p.locator(`#side [data-do="building:${c.b}"]`), up = p.locator(`#side [data-do="upgrade:${c.b}"]`); await p.waitForTimeout(120); if (!(await up.count()) && await link.count()) { await link.first().click(); await p.waitForTimeout(120); } /* a worker stood in front of it */ if (await up.count()) { if (!upgrades++) await picture('upgrade'); await up.click(); break; } }
    await p.keyboard.press('Escape');
  } else if (c.do === 'path') {
    const runs: number[][] = [];
    for (const t of c.tiles) { const r = runs.at(-1), e = r?.at(-1); if (r && e !== undefined && Math.abs(tx(e) - tx(t)) + Math.abs(tz(e) - tz(t)) === 1) r.push(t); else runs.push([t]); }
    if (await held() !== 'path') await p.click('#tools [data-do="tool:path"]');
    for (const r of runs) { const xs = r.map(tx), zs = r.map(tz), mid = (l: number[]) => Math.round((Math.min(...l) + Math.max(...l)) / 2); await see(mid(xs) + mid(zs) * 256, Math.max(55, r.length * 4)); // far enough out that no end hides under the build bar
      const a = await where(r[0]); await p.mouse.move(a.x, a.y); await p.mouse.down(); for (const t of r.slice(1)) { const o = await where(t); await p.mouse.move(o.x, o.y); } await p.mouse.up(); }
    await p.keyboard.press('Escape');
  }
}
try {
  await p.goto(url); await p.waitForSelector('html[data-ready=yes]', { timeout: 30_000 });
  await p.click('[data-do=new]'); await p.keyboard.press('Space');
  await p.locator('#top', { hasText: 'Shops at 30 people' }).waitFor(); // what the next size opens
  if (!/30 people/.test(await p.textContent('#tools [data-do="tool:store"]') ?? '')) fail('a shut shop does not say when it opens');
  let w = await town(p), clicks = 0, missed = 0; const slow = new Set<string>();
  while (!w.church) {
    if (w.t > 80 * 600) fail(`no church after 80 minutes, ${missed} of ${clicks} clicks missed, work ${w.buildings.find((b) => b.kind === 'church')?.work}, ${JSON.stringify(w.goods)}: ${JSON.stringify(w.families.map((f) => [f.id, f.side]))}`);
    if (Date.now() - began > 500_000) fail(`too slow: minute ${(w.t / 600).toFixed(0)}`);
    const todo: Command[] = []; rule(w, 'steady', (c) => { todo.push(c); return command(w, c).ok; });
    for (const c of todo) { const before = await town(p); await act(c); clicks++; const after = await town(p); if (JSON.stringify(before.streets) + before.buildings.length + before.asks.length + before.diary.length === JSON.stringify(after.streets) + after.buildings.length + after.asks.length + after.diary.length) { missed++; if (missed < 4) console.log('missed', JSON.stringify(c), await p.textContent('#tip'), await held(), await p.locator('#cover').isVisible()); } }
    await p.evaluate(() => window.portovela.step(60));
    w = await town(p);
    const said = /held back by (\w+)/.exec(await p.textContent('#goal') ?? '')?.[1]; if (said && !slow.has(said)) { slow.add(said); await picture(`held-${said}`); }
    if (w.t % 6000 < 60) await picture(`minute-${Math.round(w.t / 600)}`);
  }
  console.log(`church at minute ${(w.t / 600).toFixed(0)} of town time, ${clicks} things done by hand, ${missed} missed, ${w.people.length} people, ${w.buildings.length} buildings`);
  console.log(`${upgrades} upgrades bought by hand; the screen said growth was held back by: ${[...slow].join(', ')}`);
  console.log(`${plots} plots chosen or changed by hand, ${weighed} asks said who pays`); if (plots < 4 || !weighed) fail('not every family was given a plot, or no ask said who pays');
  if (!upgrades || !slow.size) fail('no upgrade was bought, or nothing ever held growth back');
  if (missed > clicks * 0.05) fail('too many clicks did nothing');
  if (!(await p.locator('#cover h2').textContent())?.includes('bell')) fail('no ending'); await picture('church');
  // a pretend clipboard, so this never touches the real one
  const copy = async () => { await p.click('#cover [data-do=log]'); return p.evaluate(() => (window as { copied?: string }).copied ?? ''); };
  await p.evaluate(() => Object.defineProperty(navigator, 'clipboard', { configurable: true, value: { writeText: async (t: string) => { (window as { copied?: string }).copied = t; } } }));
  const log = await copy();
  if (!/build a farm/.test(log) || !/new season: food/.test(log) || !/bell rang/.test(log)) fail(`the game log is missing things: ${log.slice(0, 400)}`);
  if (shots) writeFileSync(`${shots}/log.txt`, log);
  await p.evaluate(() => Object.defineProperty(navigator, 'clipboard', { configurable: true, value: undefined }));
  await p.click('#cover [data-do=log]');
  if (!(await p.locator('#log').inputValue()).includes('bell rang')) fail('no log to copy by hand');
  await picture('log-by-hand'); await p.click('#cover [data-do=menu]'); await picture('menu');
  await p.click('#cover [data-do=resume]');
  // the Pave button turns a dirt tile into paving
  const dirt = Number(Object.entries((await town(p)).streets).find(([, k]) => k === 1)?.[0]);
  if (dirt) { await p.evaluate(() => { window.portovela.town.goods.stone += 5; }); await p.click('#tools [data-do="tool:pave"]'); const s = await see(dirt); await p.mouse.move(s.x, s.y); await picture('pave'); await p.mouse.down(); await p.mouse.up(); if ((await town(p)).streets[dirt] !== 2) fail('Pave did not pave'); }
  await p.click('#tools [data-do="tool:quarry"]'); await p.mouse.move(700, 450); await p.waitForTimeout(150); await picture('quarry'); if (!/Another quarry/.test(await p.textContent('#tip') ?? '')) fail('picking a quarry does not say what another would add'); await p.keyboard.press('Escape');
  const q = (await town(p)).buildings.find((b) => b.kind === 'quarry');
  if (q) { for (const t of [0, 1, 256, 257]) { const s = await see(q.tile + t); await p.mouse.click(s.x, s.y); await p.waitForTimeout(250); if (/Quarry/.test(await p.textContent('#side h2') ?? '')) break; const by = p.locator('#side [data-do^="building:"]', { hasText: /^quarry$/ }); if (await by.count()) { await by.click(); await p.waitForTimeout(250); break; } } /* a worker may stand in front of it */ await picture('quarry-open'); if (!/Another quarry/.test(await p.textContent('#side') ?? '')) fail('the quarry does not say what another would add'); await p.keyboard.press('Escape'); }
  // a family's page lights up its estate
  for (const el of await p.locator('#families button[data-do^="crest:"]').all()) { await el.evaluate((e: HTMLElement) => e.click()); const link = p.locator('#side [data-do^="family:"]'); await p.locator('#side h2').first().waitFor(); if (await p.locator('#side .says').count()) await link.first().click(); await p.waitForTimeout(900); await picture(`estate-${await p.locator('#side h2').first().textContent()}`); await p.keyboard.press('Escape'); }
  // a block of homes, and one of the people in it
  const home = (await town(p)).buildings.find((b) => b.kind === 'block' && b.level) ?? fail('no block of homes');
  for (const t of [0, 4, 1024, 1028, 514]) { const s = await see(home.tile + t, 24); await p.mouse.click(s.x, s.y); await p.waitForTimeout(250); if (/Block of/.test(await p.textContent('#side h2') ?? '')) break; }
  await picture('block'); if (!/people, in 4 homes/.test(await p.textContent('#side') ?? '')) fail('a block does not say who lives there');
  await p.locator('#side [data-do^="person:"]').first().click(); await p.waitForTimeout(250); await picture('townsperson');
  if (!/One of the townsfolk.*Lives in a/s.test(await p.textContent('#side') ?? '')) fail('a townsperson does not say where they live'); await p.keyboard.press('Escape');
  // how smooth is it at the village's real size, running at top speed?
  await p.evaluate(() => { const s = window.portovela.scene; Object.assign(s.goal, { x: 127, z: 126, dist: 48, yaw: 0.35, pitch: 0.9 }); }); await p.keyboard.press('3');
  const smooth = await p.evaluate(() => new Promise<{ fps: number; worst: number }>((done) => { const gaps: number[] = []; let last = 0; const f = (n: number) => { if (last) gaps.push(n - last); last = n; if (gaps.length < 480) requestAnimationFrame(f); else done({ fps: 1000 / (gaps.reduce((a, b) => a + b) / gaps.length), worst: Math.max(...gaps) }); }; requestAnimationFrame(f); }));
  console.log(`${smooth.fps.toFixed(0)} frames a second at speed 3, longest frame ${smooth.worst.toFixed(0)} ms`);
  await p.keyboard.press('Space'); await picture('after');
  await p.click('#top [data-do=menu]'); await p.click('#cover [data-do=save]');
  const saved = JSON.stringify(await town(p));
  await p.reload(); await p.waitForSelector('html[data-ready=yes]', { timeout: 30_000 });
  await p.click('[data-do=saves]'); await p.click('[data-do="load:hand"]'); await p.keyboard.press('Space');
  const back = await town(p), old = JSON.parse(saved) as Town;
  await p.evaluate((n) => window.portovela.step(n), 3000);
  if (back.t - old.t > 60 || back.church !== old.church || back.diary.length < old.diary.length) fail(`the save came back different: ${old.t} ${back.t}`);
  console.log(`saved, reloaded and ran on for two more seasons`);
  await p.click('#top [data-do=menu]'); await p.click('#cover [data-do=new]'); // asks first
  if ((await town(p)).t < old.t) fail('a new town started without asking');
  await p.click('#cover [data-do="new:sure"]');
  if ((await town(p)).t > 600 || !(await p.evaluate(() => localStorage.getItem('portovela:before')))) fail('the town before the new one was not kept');
} catch (e) { errors.push(String(e)); if (shots) { mkdirSync(shots, { recursive: true }); writeFileSync(`${shots}/failed-town.json`, await p.evaluate(() => JSON.stringify(window.portovela.town)).catch(() => '')); } await picture('failed'); }
await browser.close(); await server?.close();
console.log(errors.length ? `FAIL\n${errors.join('\n')}` : `PASS in ${((Date.now() - began) / 1000).toFixed(0)} s`);
process.exit(errors.length ? 1 : 0);
