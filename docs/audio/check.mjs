// Presses every button on the page, hidden and muted: node docs/audio/check.mjs [picture.png]
import { createRequire } from 'module'
import assert from 'assert'
const libs = process.env.LIBS ?? 'C:/Users/marci/Documents/GameDev/guildie/client/node_modules', { chromium } = createRequire(libs + '/x.js')('playwright')
const b = await chromium.launch({ executablePath: process.env.CHROME, args: ['--mute-audio'] })
try {
  const c = await b.newContext({ viewport: { width: 1000, height: 900 }, offline: true }), bad = [], asked = []
  await c.addInitScript(() => {
    Element.prototype.requestPointerLock = () => Promise.resolve()
    window.played = []
    const start = AudioBufferSourceNode.prototype.start
    AudioBufferSourceNode.prototype.start = function (...a) { played.push({ seconds: this.buffer.duration, loop: this.loop, loud: this.buffer.getChannelData(0).reduce((a, v) => Math.max(a, Math.abs(v)), 0) }); return start.apply(this, a) }
  })
  const p = await c.newPage(); p.on('pageerror', (e) => bad.push(e.message)); p.on('console', (m) => m.type() === 'error' && bad.push(m.text())); p.on('request', (r) => /^(data|blob):/.test(r.url()) || asked.push(r.url()))
  await p.goto(new URL('listen.html', import.meta.url).href); await p.evaluate(() => document.fonts.ready)
  assert.equal(asked.length, 1, 'the page needs nothing but itself')
  assert(await p.evaluate(() => [...document.fonts].filter((f) => f.status === 'loaded').length >= 3), 'fonts load')
  const all = p.locator('button'), n = await all.count()
  for (let i = 0; i < n; i++) {
    const before = await p.evaluate(() => played.length); await all.nth(i).click(); await p.waitForFunction((k) => played.length > k, before, { timeout: 8000, polling: 50 }).catch(() => assert.fail(`button ${i} plays nothing: ${bad}`))
    const s = await p.evaluate(() => played.at(-1)); assert(s.loud > .05 && s.seconds > .2, 'silent: ' + i)
    if (s.loop) { assert(Math.abs(s.seconds - 48) < .001, 'loop length ' + s.seconds); assert.equal(await all.nth(i).innerText(), 'Stop') }
  }
  if (process.argv[2]) await p.screenshot({ path: process.argv[2], fullPage: true })
  await all.nth(0).click(); assert.equal(await all.nth(0).innerText(), 'Play', 'the village stops')
  await p.setViewportSize({ width: 375, height: 800 }); assert(await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth), 'fits a phone')
  assert.deepEqual(bad, []); console.log(n, 'buttons, all play')
} finally { await b.close() }
