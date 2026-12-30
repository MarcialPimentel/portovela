// Family plates: a sign on a painted plate. Six colours, each used twice: white sign on a coloured plate,
// or coloured sign on a white plate. The sign alone is enough, so nobody has to tell colours apart.
import * as THREE from 'three'
const el = (x, y, a, b, r = 0) => { const c = Math.cos(r * Math.PI / 180) * a, s = Math.sin(r * Math.PI / 180) * a; return `M${(x - c).toFixed(1)} ${(y - s).toFixed(1)}A${a} ${b} ${r} 1 0 ${(x + c).toFixed(1)} ${(y + s).toFixed(1)}A${a} ${b} ${r} 1 0 ${(x - c).toFixed(1)} ${(y - s).toFixed(1)}Z` }
const rays = (n, R, r) => Array.from({ length: n * 2 }, (_, i) => { const a = i * Math.PI / n - Math.PI / 2, q = i % 2 ? r : R; return `${i ? 'L' : 'M'}${(50 + Math.cos(a) * q).toFixed(1)} ${(50 + Math.sin(a) * q).toFixed(1)}` }).join('') + 'Z'
export const SIGNS = {
  wheat: el(50, 20, 12, 7, 90) + [34, 50, 66].map((y) => el(36, y, 12, 6.5, 50) + el(64, y, 12, 6.5, -50)).join('') + 'M47 34H53V92H47Z',
  pine: 'M50 8L74 42H62L82 70H55V92H45V70H18L38 42H26Z',
  tower: 'M29 90V42H22V16H34V26H43V16H57V26H66V16H78V42H71V90H59V72A9 9 0 0 0 41 72V90Z',
  fish: 'M10 50C26 22 56 24 70 45L90 28V72L70 55C56 76 26 78 10 50Z' + el(29, 45, 5, 5),
  hammer: 'M24 14H70L84 28L70 42H58V92H42V42H24Z',
  jug: 'M38 10H62V18L57 29C78 38 80 64 63 90H37C20 64 22 38 43 29L38 18Z M69 35C92 34 92 60 74 68L72 60C82 55 80 43 71 44Z',
  sun: rays(9, 42, 25), bell: 'M50 9C33 12 32 34 30 54L20 72H80L70 54C68 34 67 12 50 9Z' + el(50, 83, 9, 8),
  key: el(50, 27, 19, 19) + el(50, 27, 9, 9) + 'M45 45H55V92H45Z M55 66H71V75H55Z M55 82H67V90H55Z', grapes: [[32, 40], [50, 40], [68, 40], [41, 56], [59, 56], [50, 72]].map(([x, y]) => el(x, y, 10, 10)).join('') + 'M50 30C50 14 62 8 76 10C74 24 64 30 50 30Z',
  boat: 'M53 10V62H86C64 56 58 34 53 10Z M46 24V62H18C36 56 42 42 46 24Z M12 68H88L74 88H26Z', lemon: 'M20 58C20 34 46 24 66 34L80 26L78 44C86 66 62 88 42 84C28 82 20 72 20 58Z M44 24C44 10 56 6 68 8C66 20 56 26 44 24Z',
}
export const INK = '#1F3F86', GLAZE = '#FDFAF0'
/** The plate as SVG, for menus. mood: with | unsure | against (turned to its bare clay back). */
export function plateSVG(f, mood = 'unsure', size = 56) {
  const face = mood === 'against'
    ? `<circle cx="60" cy="60" r="55" fill="#D9A47C" stroke="${INK}" stroke-width="4"/><circle cx="60" cy="60" r="30" fill="none" stroke="#A96F49" stroke-width="6"/><circle cx="60" cy="60" r="14" fill="none" stroke="#A96F49" stroke-width="2.5"/>`
    : `<circle cx="60" cy="60" r="55" fill="${GLAZE}" stroke="${INK}" stroke-width="4"/>${mood === 'with' ? `<circle cx="60" cy="60" r="49" fill="none" stroke="#F0B51F" stroke-width="8"/>` : ''}<circle cx="60" cy="60" r="43" fill="${f.white ? GLAZE : f.c}" stroke="${f.c}" stroke-width="5"/><path transform="translate(26 26) scale(.68)" d="${SIGNS[f.sign]}" fill="${f.white ? f.c : GLAZE}" fill-rule="evenodd"/>`
  return `<svg viewBox="0 0 120 120" width="${size}" height="${size}" aria-hidden="true">${face}</svg>`
}
/** All plates in one texture: a column per family, rows with / unsure / against. */
export function plateAtlas(families) {
  const n = 256, cv = document.createElement('canvas'); cv.width = n * families.length; cv.height = n * 3; const g = cv.getContext('2d')
  const disc = (r, c) => { g.fillStyle = c; g.beginPath(); g.arc(60, 60, r, 0, 7); g.fill() }
  families.forEach((f, i) => ['with', 'unsure', 'against'].forEach((mood, j) => {
    g.setTransform(n / 120, 0, 0, n / 120, i * n, j * n); disc(59, INK)
    if (mood === 'against') { disc(54, '#D9A47C'); disc(33, '#A96F49'); disc(27, '#D9A47C'); return }
    disc(54, mood === 'with' ? '#F0B51F' : GLAZE); disc(mood === 'with' ? 45 : 47, f.c); if (f.white) disc(40, GLAZE)
    g.translate(26, 26); g.scale(.68, .68); g.fillStyle = f.white ? f.c : GLAZE; g.fill(new Path2D(SIGNS[f.sign]), 'evenodd')
  }))
  const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t
}
/** The plate a waving person holds over their head: same size on screen at any zoom, with a tail pointing at them. */
export function askPin(atlas, i, n) {
  const g = new THREE.Group(), sh = new THREE.Shape(); sh.absarc(0, 0, 1.22, -1.25, Math.PI + 1.25); sh.lineTo(0, -2.1); sh.closePath()
  const back = (k, c, z) => { const m = new THREE.Mesh(new THREE.ShapeGeometry(sh, 24), new THREE.MeshBasicMaterial({ color: c, depthTest: false, transparent: true })); m.scale.setScalar(k); m.renderOrder = 8 + z; g.add(m) }
  back(1.12, INK, 0); back(1, '#FFD23A', 1); const p = plateMesh(atlas, i, 'unsure', n, .98); p.material = p.material.clone(); p.material.depthTest = false; p.material.transparent = true; p.renderOrder = 10; g.add(p); return g
}
const cache = new Map()
export function plateMesh(atlas, i, mood, n, r = 1) {
  const j = ['with', 'unsure', 'against'].indexOf(mood), key = i + mood + r; let g = cache.get(key)
  if (!g) { g = new THREE.CircleGeometry(r, 28); const uv = g.attributes.uv; for (let k = 0; k < uv.count; k++) uv.setXY(k, (i + uv.getX(k)) / n, 1 - (j + 1 - uv.getY(k)) / 3); cache.set(key, g) }
  return new THREE.Mesh(g, atlas.mat ??= new THREE.MeshBasicMaterial({ map: atlas, side: THREE.DoubleSide }))
}
