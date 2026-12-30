// Pictures of the crowd test, to see that it draws what it claims: node --experimental-strip-types tools/crowd/peek.ts <folder>
import { createServer } from 'vite';
import { hidden, noMouseLock } from '../browser.ts';
const out = process.argv[2], server = await createServer({ root: 'tools/crowd', server: { port: 5411 }, logLevel: 'error' }); await server.listen();
const b = await hidden();
const c = await b.newContext({ viewport: { width: 1920, height: 1080 } }); await noMouseLock(c); const p = await c.newPage();
p.on('pageerror', (e) => console.log('ERR', e.message)); p.on('console', (m) => ['error', 'warning'].includes(m.type()) && console.log(m.text().slice(0, 900)));
await p.goto('http://localhost:5411/'); await p.waitForFunction(() => window.crowdTest, null, { polling: 100 });
console.log('drag', JSON.stringify(await p.evaluate(() => window.crowdTest.drag())));
console.log(await p.evaluate(() => [window.crowdTest.card, window.crowdTest.timer, window.crowdTest.triangles]));
for (const v of ['city', 'district', 'street', 'crowded'] as const) { console.log(v, JSON.stringify(await p.evaluate((v) => window.crowdTest.measure(v, 2, 3), v))); await p.screenshot({ path: `${out}/${v}.png` }); }
await b.close(); await server.close();
