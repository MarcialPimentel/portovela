// The whole crowd test, tests 2 to 7 of docs/pipeline/03-tech.md. npm run crowd [-- quick]
// Writes tools/crowd/result.json after every test, so a stopped run still leaves what it measured.
// Test 7 opens Electron in a window off the edge of the screen that can't take the keyboard or mouse.
import { mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { cpus, tmpdir } from 'node:os';
import { join } from 'node:path';
import { execSync } from 'node:child_process';
import { _electron, type Page } from 'playwright-core';
import { createServer } from 'vite';
import { hidden, noMouseLock } from '../browser.ts';
import type { View } from './view.ts';

const quick = process.argv.includes('quick'), S = quick ? 6 : 60, WARM = quick ? 3 : 10, RUNS = quick ? 1 : 3, LEFT = quick ? 60 : 1800;
const FREE = ['--disable-gpu-vsync', '--disable-frame-rate-limit'], VIEWS: View[] = ['city', 'district', 'street', 'crowded'];
type Result = Awaited<ReturnType<Window['crowdTest']['measure']>>;
const server = await createServer({ root: 'tools/crowd', server: { port: 5411, strictPort: true }, logLevel: 'error' });
await server.listen();
const url = 'http://localhost:5411/';
const out: Record<string, unknown> = { commit: execSync('git rev-parse --short HEAD').toString().trim(), processor: cpus()[0].model, quick }, verdicts: string[] = [];
const save = () => writeFileSync('tools/crowd/result.json', JSON.stringify({ ...out, verdicts }, (_, v) => (typeof v === 'number' ? Math.round(v * 100) / 100 : v), 1) + '\n');
const say = (test: number, pass: boolean, fail: boolean, text: string) => { verdicts.push(`Test ${test}: ${pass ? 'PASS' : fail ? 'FAIL' : 'in between'}. ${text}`); console.log(verdicts.at(-1)); save(); };
const middle = (list: Result[], by: (r: Result) => number) => [...list].sort((a, b) => by(a) - by(b))[Math.floor(list.length / 2)];

async function withPage<T>(o: { args?: string[]; people?: number; width?: number; height?: number }, job: (p: Page) => Promise<T>) {
  const b = await hidden(o.args);
  try {
    const c = await b.newContext({ viewport: { width: o.width ?? 1920, height: o.height ?? 1080 } });
    await noMouseLock(c);
    const p = await c.newPage(), errors: string[] = [];
    p.on('pageerror', (e) => errors.push(e.message));
    await p.goto(`${url}?people=${o.people ?? 1000}`);
    await p.waitForFunction(() => window.crowdTest, null, { polling: 100 });
    out.card = await p.evaluate(() => window.crowdTest.card);
    const r = await job(p);
    if (errors.length) throw new Error(errors.join('\n'));
    return r;
  } finally { await b.close(); }
}
const look = (p: Page, v: View, warm = WARM, s = S) => p.evaluate(([v, w, s]) => window.crowdTest.measure(v, w, s), [v, warm, s] as const);
async function views(o: Parameters<typeof withPage>[0], runs = RUNS) {
  const all: Record<string, Result> = {};
  for (const v of VIEWS) {
    const list: Result[] = [];
    for (let i = 0; i < runs; i++) list.push(await withPage(o, (p) => look(p, v)));
    all[v] = middle(list, (r) => r.fps);
  }
  return all;
}
const worst = (a: Record<string, Result>, f: (r: Result) => number | null) => Math.max(...Object.values(a).map((r) => f(r) ?? Infinity));
const slowest = (a: Record<string, Result>) => Math.min(...Object.values(a).map((r) => r.fps));
const f = (n: number) => n.toFixed(1);

// 2: everything, first as fast as it can go, then held to the screen's own rate
const fast = (out.test2_unlimited = await views({ args: FREE })) as Record<string, Result>;
const held = (out.test2_limited = await views({})) as Record<string, Result>;
say(2, worst(fast, (r) => r.cpu) <= 6 && worst(fast, (r) => r.gpu) <= 6 && slowest(held) >= 58 && worst(held, (r) => r.worst) <= 50,
  slowest(held) < 45 || worst(held, (r) => r.worst) > 100,
  `Slowest view: processor ${f(worst(fast, (r) => r.cpu))} ms, graphics ${f(worst(fast, (r) => r.gpu))} ms, ${f(slowest(held))} frames a second, longest frame ${f(worst(held, (r) => r.worst))} ms`);

// 3: draw and pull up a street
const drag = (out.test3 = await withPage({}, (p) => p.evaluate(() => window.crowdTest.drag()))) as Result & { lost: number; moved: number; replanned: number; stuckSeconds: number };
say(3, drag.worst! <= 33.4 && drag.lost === 0 && drag.replanned <= 5 && drag.stuckSeconds < 5, drag.worst! > 100 || drag.stuckSeconds >= 5,
  `Longest frame ${f(drag.worst!)} ms, ${drag.moved} people had their street pulled up, ${drag.lost} left on missing tiles, all re-planned in ${f(drag.replanned)} s, longest wait ${f(drag.stuckSeconds)} s`);

// 4: room to grow, and 2,000 people with no pass mark
const more = (out.test4 = await views({ people: 1500 }, 1)) as Record<string, Result>;
say(4, slowest(more) >= 45, slowest(more) < 30, `1,500 people: ${f(slowest(more))} frames a second in the slowest view`);
out.people2000 = await views({ people: 2000 }, 1);

// 5: a slow processor
const slow = (out.test5 = {} as Record<string, Result>) as Record<string, Result>;
for (const v of VIEWS) slow[v] = await withPage({ width: 1280, height: 800 }, async (p) => { await (await p.context().newCDPSession(p)).send('Emulation.setCPUThrottlingRate', { rate: 4 }); return look(p, v); });
say(5, slowest(slow) >= 30, slowest(slow) < 20, `Processor slowed four times: ${f(slowest(slow))} frames a second in the slowest view`);

// 7: inside Electron
{
  const data = mkdtempSync(join(tmpdir(), 'portovela-electron-')), app = await _electron.launch({ args: ['tools/crowd/electron.cjs'], env: { ...process.env, CROWD_URL: url, CROWD_DATA: data } as Record<string, string> });
  try {
    const p = await app.firstWindow();
    await p.waitForFunction(() => window.crowdTest, null, { polling: 100 });
    const e: Record<string, Result> = {};
    for (const v of VIEWS) e[v] = await look(p, v);
    out.test7 = { size: await p.evaluate(() => [innerWidth, innerHeight]), ...e };
    say(7, slowest(e) >= slowest(held) * 0.85, slowest(e) < 45, `Electron: ${f(slowest(e))} frames a second against ${f(slowest(held))} in the browser; processor ${f(worst(e, (r) => r.cpu))} ms, longest frame ${f(worst(e, (r) => r.worst))} ms`);
  } finally { await app.close(); rmSync(data, { recursive: true, force: true, maxRetries: 5, retryDelay: 300 }); }
}

// 6: left alone, last because it takes half an hour
await withPage({}, async (p) => {
  const cdp = await p.context().newCDPSession(p);
  const heap = async () => { await cdp.send('HeapProfiler.collectGarbage'); return (await cdp.send('Runtime.getHeapUsage')).usedSize / 1e6; };
  const first = await look(p, 'district', WARM, Math.min(60, S)), before = await heap();
  await p.waitForTimeout(LEFT * 1000);
  const after = await heap(), last = await look(p, 'district', 1, Math.min(60, S));
  out.test6 = { minutes: LEFT / 60, before, after, first, last };
  say(6, after - before < 50 && last.fps >= first.fps * 0.98 && last.cpu! <= first.cpu! * 1.2 + 0.1, after - before > 200, `After ${LEFT / 60} minutes: memory ${f(before)} to ${f(after)} MB, ${f(first.fps)} then ${f(last.fps)} frames a second, processor ${f(first.cpu!)} then ${f(last.cpu!)} ms`);
});
await server.close();
