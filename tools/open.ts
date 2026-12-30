// Opens the built game hidden and muted, in Chrome's engine, and fails on any error: node --experimental-strip-types tools/open.ts [picture.png]
import { preview } from 'vite';
import { hidden, noMouseLock } from './browser.ts';
const server = await preview({ preview: { port: 0 }, logLevel: 'error' }), b = await hidden(), bad: string[] = [];
try {
  const c = await b.newContext({ viewport: { width: 1280, height: 800 } });
  await noMouseLock(c);
  const p = await c.newPage();
  p.on('pageerror', (e) => bad.push(e.message));
  p.on('console', (m) => m.type() === 'error' && bad.push(m.text()));
  p.on('response', (r) => r.status() >= 400 && bad.push(`${r.status()} ${r.url()}`));
  await p.goto(server.resolvedUrls!.local[0]);
  await p.waitForSelector('html[data-ready=yes]', { timeout: 20_000 });
  if (process.argv[2]) await p.screenshot({ path: process.argv[2] });
} catch (e) { bad.push(String(e)); } finally { await b.close(); await server.close(); }
console.log(bad.length ? `FAIL\n${bad.join('\n')}` : 'opens cleanly');
process.exit(bad.length ? 1 : 0);
