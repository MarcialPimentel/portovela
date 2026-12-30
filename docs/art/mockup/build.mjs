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
// the four font files in use, inlined (docs/art/fonts, free under the OFL)
const fonts = [['Merienda', 700, 'merienda-latin-700-normal'], ['Merienda', 800, 'merienda-latin-800-normal'], ['Alegreya Sans', 500, 'alegreya-sans-latin-500-normal'], ['Alegreya Sans', 800, 'alegreya-sans-latin-800-normal']]
  .map(([f, w, n]) => `@font-face{font-family:'${f}';font-weight:${w};src:url(data:font/woff2;base64,${readFileSync(join(here, '../fonts', n + '.woff2')).toString('base64')}) format('woff2')}`).join('\n')
const out = process.argv[2] ?? join(here, '../portovela-mockup.html')
writeFileSync(out, readFileSync(join(here, 'page.html'), 'utf8').replace('{{FONTS}}', () => fonts).replace('{{THEME}}', () => readFileSync(join(here, '../theme.css'), 'utf8')).replace('{{SCRIPT}}', () => `<script type="module">${js}</script>`))
console.log(out, Math.round(js.length / 1024) + ' KB')
