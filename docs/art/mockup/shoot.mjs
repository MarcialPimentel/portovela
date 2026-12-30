// Pictures of the mock-up, hidden and muted: node shoot.mjs <page.html> <outDir> <name>="<query>" ...   (SIZE=1600x900)
import { createRequire } from 'module'
import { join, resolve } from 'path'
import { mkdirSync } from 'fs'
import { pathToFileURL } from 'url'
const libs = process.env.LIBS ?? 'C:/Users/marci/Documents/GameDev/guildie/client/node_modules'
const { chromium } = createRequire(join(libs, 'x.js'))('playwright')
const [page, out, ...shots] = process.argv.slice(2), [width, height] = (process.env.SIZE ?? '1600x900').split('x').map(Number); mkdirSync(out, { recursive: true })
const b = await chromium.launch({ executablePath: process.env.CHROME, args: ['--use-angle=d3d11', '--mute-audio'] })
try {
  for (const s of shots) {
    const [name, query] = [s.slice(0, s.indexOf('=')), s.slice(s.indexOf('=') + 1)], p = await b.newPage({ viewport: { width, height } })
    await p.addInitScript(() => { Element.prototype.requestPointerLock = () => Promise.resolve() })
    p.on('pageerror', (e) => console.log(name, 'ERROR', e.message)); p.on('console', (m) => m.type() === 'error' && console.log(name, m.text().slice(0, 600)))
    await p.goto(pathToFileURL(resolve(page)).href + '?shot&' + query); await p.waitForFunction(() => window.ready >= 3, null, { timeout: 40000 }).catch(() => console.log(name, 'never drew')); await p.waitForTimeout(300)
    await p.screenshot({ path: join(out, name + '.jpg'), type: 'jpeg', quality: 88 }); await p.close()
  }
} finally { await b.close() }
