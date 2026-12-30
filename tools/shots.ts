// The same views each time, for docs/progress. Hidden and muted; build first: node --experimental-strip-types tools/shots.ts <folder>
import { preview } from 'vite';
import { hidden, noMouseLock } from './browser.ts';
import { play } from './mayors.ts';
import { write } from '../src/sim/save.ts';
const out = process.argv[2], server = await preview({ preview: { port: 0 }, logLevel: 'error' }), b = await hidden();
const c = await b.newContext({ viewport: { width: 1920, height: 1080 } }); await noMouseLock(c);
const p = await c.newPage(); p.setDefaultTimeout(8000); p.on('pageerror', (e) => console.log('ERROR', e.message)); p.on('console', (m) => m.type() === 'error' && console.log('ERROR', m.text()));
const shot = (n: string) => p.screenshot({ path: `${out}/${n}.jpg`, type: 'jpeg', quality: 82 });
const save = JSON.stringify({ at: Date.now(), town: write(play(3, 'steady', 42).town) });
await p.goto(server.resolvedUrls!.local[0]); await p.waitForSelector('html[data-ready=yes]'); await p.waitForTimeout(1500); await shot('1-title');
await p.click('[data-do=new]'); await p.waitForTimeout(9500); await shot('2-landing');
await p.evaluate((s) => localStorage.setItem('portovela:hand', s), save);
await p.reload(); await p.waitForSelector('html[data-ready=yes]');
await p.click('[data-do=saves]'); await p.click('[data-do="load:hand"]'); await p.evaluate(() => Object.assign(window.portovela.scene.goal, { x: 127, z: 127, dist: 40 })); await p.waitForTimeout(2500); await shot('3-town');
await p.evaluate(() => { window.portovela.scene.goal.dist = 12; }); await p.click('#families button'); await p.waitForTimeout(2500); await shot('4-close');
await p.evaluate(() => { const w = window.portovela.town; window.portovela.step(1500 - (w.t % 1500) - 100); window.portovela.scene.goal.dist = 40; }); await p.waitForTimeout(1200); await shot('5-evening');
await b.close(); await server.close();
