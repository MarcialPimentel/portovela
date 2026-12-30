// Clicks through the mock-up like a player and times it: node check.mjs <page.html>
import { createRequire } from 'module'
import { join, resolve } from 'path'
import { pathToFileURL } from 'url'
import assert from 'assert'
const libs = process.env.LIBS ?? 'C:/Users/marci/Documents/GameDev/guildie/client/node_modules', { chromium } = createRequire(join(libs, 'x.js'))('playwright')
const b = await chromium.launch({ executablePath: process.env.CHROME, args: ['--use-angle=d3d11', '--mute-audio', '--disable-gpu-vsync', '--disable-frame-rate-limit'] }), url = pathToFileURL(resolve(process.argv[2])).href
try {
  const p = await b.newPage({ viewport: { width: 1600, height: 900 } }), bad = []; await p.addInitScript(() => { Element.prototype.requestPointerLock = () => Promise.resolve() }); p.on('pageerror', (e) => bad.push(e.message)); p.on('console', (m) => m.type() === 'error' && bad.push(m.text()))
  await p.goto(url); await p.waitForFunction(() => window.ready > 5, null, { timeout: 30000 })
  await p.click('text=Continue'); await p.waitForTimeout(1800)
  await p.click('#fams .ask >> nth=0', { force: true }); await p.waitForSelector('#ask:not([hidden])'); await p.waitForTimeout(900); await p.click('[data-yes]'); await p.waitForSelector('#say:not([hidden])')
  assert.equal(await p.locator('#fams .ask').count(), 2, 'one fewer family waiting')
  await p.click('#fams .ask >> nth=0', { force: true }); await p.waitForTimeout(700); await p.click('#ask [data-a=no]'); assert.equal(await p.locator('#fams .ask').count(), 1)
  await p.click('#fams button >> nth=0'); await p.click('#family [data-m=against]'); assert.match(await p.locator('#family').innerText(), /Against you/)
  await p.click('#bd'); assert.match(await p.locator('#book').innerText(), /Marinos/i); await p.keyboard.press('Escape'); assert(await p.locator('#book').isHidden())
  for (const t of ['Cliff', 'Great city', 'Evening', 'Day']) await p.click(`#mock >> text="${t}"`)
  await p.click('#bm'); await p.waitForTimeout(900); await p.click('text=New city'); await p.waitForTimeout(1500); assert.deepEqual(bad, [], 'no errors'); await p.close(); console.log('clicks: all fine')
  for (const n of [1000, 2000]) { const p = await b.newPage({ viewport: { width: 1920, height: 1080 } }); await p.goto(url + '?play&n=' + n); await p.waitForFunction(() => window.ready > 200, null, { timeout: 40000 }); const s = await p.evaluate(() => window.stats()); console.log(n, 'people:', s.ms.toFixed(1), 'ms a frame'); await p.close() }
} finally { await b.close() }
