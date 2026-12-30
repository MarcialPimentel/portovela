// Bundles the mock-up into one page: node docs/art/mockup/build.mjs [out.html]
// Borrows three and esbuild from the Guildie checkout next door (set LIBS to use another node_modules).
import { createRequire } from 'module'
import { readFileSync, writeFileSync } from 'fs'
import { dirname, join } from 'path'
import { fileURLToPath } from 'url'
const here = dirname(fileURLToPath(import.meta.url))
const libs = process.env.LIBS ?? 'C:/Users/marci/Documents/GameDev/guildie/client/node_modules'
const esbuild = createRequire(join(libs, 'x.js'))('esbuild')
const r = await esbuild.build({ entryPoints: [join(here, 'main.js')], bundle: true, minify: true, format: 'esm', write: false, nodePaths: [libs], loader: { '.glb': 'binary' }, logLevel: 'error' })
const js = r.outputFiles[0].text.replaceAll('</script', '<\\/script')
const out = process.argv[2] ?? join(here, '../portovela-mockup.html')
writeFileSync(out, readFileSync(join(here, 'page.html'), 'utf8').replace('{{SCRIPT}}', () => `<script type="module">${js}</script>`))
console.log(out, Math.round(js.length / 1024) + ' KB')
