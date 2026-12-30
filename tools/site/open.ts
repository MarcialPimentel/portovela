// Opens a site in hidden Chrome and passes once the game says it's ready, with no errors.
// The game sets data-ready on <html> after its first frame is drawn.
// Usage: node --experimental-strip-types tools/site/open.ts <address> ["rehearsal"]. BROWSER_EXE picks another browser.
import { chromium } from 'playwright-core';

const [url = '', mode] = process.argv.slice(2),
  exe = process.env.BROWSER_EXE,
  args = ['--mute-audio', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'],
  errors: string[] = [];
if (mode === 'rehearsal') args.push(`--host-resolver-rules=MAP ${new URL(url).hostname} 127.0.0.1`);
const browser = await chromium.launch({ ...(exe ? { executablePath: exe } : { channel: 'chrome' }), args });
const page = await browser.newPage({ ignoreHTTPSErrors: mode === 'rehearsal', viewport: { width: 1280, height: 720 } });
page.on('pageerror', (e) => errors.push(e.message));
page.on('console', (m) => {
  if (m.type() === 'error') errors.push(m.text());
});
try {
  await page.goto(url, { timeout: 60000 });
  await page.waitForSelector('html[data-ready]', { timeout: 45000 });
  await page.waitForTimeout(3000); // long enough for a first-frame error to show up
} catch (e) {
  errors.push(String(e));
}
await browser.close();
for (const e of errors) console.log('ERROR', e);
if (!errors.length) console.log('The game is up, with no errors');
process.exit(errors.length ? 1 : 0);
