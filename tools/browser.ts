// One hidden, muted browser for every tool. It can never lock Marz's mouse (studio rule: _rules/running-games.md).
import { existsSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import { chromium, type BrowserContext } from 'playwright-core';

function installed() {
  if (process.env.BROWSER_EXE) return process.env.BROWSER_EXE;
  const root = join(process.env.LOCALAPPDATA ?? '', 'ms-playwright');
  for (const d of existsSync(root) ? readdirSync(root).filter((d) => d.startsWith('chromium_headless_shell')).sort().reverse() : []) {
    const exe = join(root, d, 'chrome-headless-shell-win64', 'chrome-headless-shell.exe');
    if (existsSync(exe)) return exe;
  }
  return undefined; // let Playwright look for its own
}
export const hidden = (args: string[] = []) => chromium.launch({ executablePath: installed(), headless: true, args: ['--mute-audio', '--use-angle=d3d11', ...args] });
export const noMouseLock = (c: BrowserContext) => c.addInitScript(() => { Element.prototype.requestPointerLock = () => Promise.resolve(); });
