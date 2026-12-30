// The land, the five districts and the stand-ins for what Guildie's kit lacks.
import * as THREE from 'three'
import { A, B, P, bx, cy, cone, ball, roof, gable, at, merge, many, rng, col } from './kit.js'
import { FAMILIES } from './looks.js'

const ss = (a, b, v) => { v = Math.min(1, Math.max(0, (v - a) / (b - a))); return v * v * (3 - 2 * v) }
const inBox = (x, z, x0, x1, z0, z1, e) => ss(x0 - e, x0, x) * (1 - ss(x1, x1 + e, x)) * ss(z0 - e, z0, z) * (1 - ss(z1, z1 + e, z))
export const coast = (x) => 27 - 9 * Math.exp(-(((x + 62) / 17) ** 2)) + (x < -20 ? 1.5 * Math.sin(x * .22) : 0) - 26 * ss(86, 118, x) - 22 * ss(-92, -122, x)
/** Height of the ground. Flat steps for the districts, hills behind. */
export function height(x, z) {
  const c = coast(x), d = c - z, quay = ss(-8, -2, x) * (1 - ss(84, 90, x))
  let h = quay > .5 ? (d > 0 ? 1.6 : -4) : d > 0 ? Math.min(1.4, d * .17) : d * .22
  if (d > 0) {
    const lerp = (to, k) => { h += (to - h) * k }
    lerp(4, inBox(x, z, 34, 100, -60, -9, 5)); lerp(5, inBox(x, z, -26, 32, -60, -11, 4)); lerp(8.5, inBox(x, z, -18, 24, -70, -39, 3))
    lerp(8, inBox(x, z, -100, -34, -60, -21, 3)); lerp(15, inBox(x, z, -104, -38, -75, -37, 3)); lerp(22, inBox(x, z, -110, -44, -90, -53, 3))
    const back = ss(-58, -100, z), n = Math.sin(x * .06 + 1) * 5 + Math.sin(x * .13 + z * .05) * 2.5
    h += back * (15 + n) * (1 - .5 * inBox(x, z, -110, -44, -90, -53, 6)); h += ss(96, 118, x) * d * .12
  }
  return Math.max(-9, h)
}

export const DISTRICTS = [
  { id: 'village', name: 'Fishing village', x: -58, z: 10, dist: 62 }, { id: 'cliff', name: 'Cliff', x: -66, z: -36, dist: 74 },
  { id: 'port', name: 'Trade port', x: 52, z: 18, dist: 66 }, { id: 'guild', name: 'Guild quarter', x: 62, z: -28, dist: 64 }, { id: 'great', name: 'Great city', x: 4, z: -30, dist: 72 },
]
// streets: [points, width, paved, district, house types, gap between houses]
const STREETS = [
  [[[-88, 8], [-74, 6], [-60, 4], [-44, 7], [-30, 12], [-12, 14]], 3.4, 0, 'village', ['cottage', 'cottage2', 'house_a'], 1.5],
  [[[-82, -7], [-66, -9], [-48, -8], [-32, -4], [-20, 4]], 2.8, 0, 'village', ['cottage', 'cottage2', 'cottage', 'tent'], 2.6],
  [[[-60, 4], [-60, -9], [-52, -16]], 2.6, 0, null], [[[-44, 7], [-40, -8]], 2.6, 0, null],
  [[[-92, -28], [-74, -29], [-56, -28], [-40, -27]], 3, 1, 'cliff', ['house_b', 'house_b', 'house_a'], .3],
  [[[-94, -44], [-76, -45], [-58, -44], [-44, -44]], 3, 1, 'cliff', ['house_b', 'house_a', 'house_b'], .3],
  [[[-96, -61], [-80, -62], [-64, -61], [-50, -62]], 3, 1, 'cliff', ['house_b', 'house_b', 'tower'], 1],
  [[[-12, 14], [8, 16], [34, 17], [60, 17], [84, 17]], 5, 1, 'port', ['house_d', 'house_c', 'house_a', 'house_d'], .3, 'back'],
  [[[8, 16], [6, 2], [4, -12]], 4, 1, 'port', ['house_d', 'house_a'], .4], [[[44, 17], [43, 4], [43, -14]], 3.4, 1, 'port', ['house_c', 'house_d'], .4],
  [[[34, -17], [52, -16], [72, -17], [92, -15]], 3, 1, 'guild', ['forge', 'house_a', 'shop', 'house_b', 'shop'], .5],
  [[[36, -32], [54, -33], [74, -32], [94, -33]], 3, 1, 'guild', ['shop', 'house_b', 'forge', 'house_a'], .5],
  [[[43, -14], [43, -33], [46, -48]], 3, 1, null], [[[73, -17], [74, -32], [70, -50]], 3, 1, null],
  [[[-24, -17], [4, -18], [32, -17]], 4, 1, 'great', ['house_d', 'house_c', 'house_c', 'house_d'], .2], [[[32, -17], [34, -17]], 4, 1, null],
  [[[-22, -34], [-6, -34], [16, -34], [30, -34]], 3.6, 1, 'great', ['house_c', 'house_d', 'house_c'], .2], [[[4, -12], [4, -50]], 5, 1, null],
]
const FIELDS = [[-86, 19, 9, 6, 0], [-97, 2, 8, 10, 1], [-30, -14, 9, 8, 2], [-80, -17, 12, 5, 0], [-18, -3, 9, 7, 1], [22, 4, 9, 9, 2], [-96, -76, 10, 8, 0], [-78, -76, 11, 8, 1]]
const SW = 260, SD = 170, X0 = -130, Z0 = -118   // the painted area

function ground(look) {
  const W = 2080, H = 1360, k = W / SW, cv = document.createElement('canvas'); cv.width = W; cv.height = H
  const g = cv.getContext('2d'), sw = W / 4, sh = H / 4, im = new ImageData(sw, sh), c = {}
  for (const n of ['grass', 'grass2', 'rock', 'sand']) c[n] = new THREE.Color(look[n]).convertLinearToSRGB()
  const t = new THREE.Color(), r = rng(5)
  for (let j = 0; j < sh; j++) for (let i = 0; i < sw; i++) {
    const x = X0 + (i * 4) / k, z = Z0 + (j * 4) / k, h = height(x, z), s = Math.hypot(height(x + .6, z) - h, height(x, z + .6) - h) / .6
    const m = .5 + .5 * Math.sin(x * .11 + Math.sin(z * .09) * 2) * Math.sin(z * .13 + x * .03)
    t.copy(c.grass).lerp(c.grass2, m * .8); t.lerp(c.sand, x < -4 || x > 88 ? 1 - ss(.35, 1.1, h) : 0); t.lerp(c.rock, ss(.42, .8, s))
    const o = (j * sw + i) * 4, w = 1 + (r() - .5) * .05; im.data[o] = t.r * 255 * w; im.data[o + 1] = t.g * 255 * w; im.data[o + 2] = t.b * 255 * w; im.data[o + 3] = 255
  }
  const small = document.createElement('canvas'); small.width = sw; small.height = sh; small.getContext('2d').putImageData(im, 0, 0)
  g.imageSmoothingEnabled = true; g.imageSmoothingQuality = 'high'; g.drawImage(small, 0, 0, W, H)
  g.setTransform(k, 0, 0, k, -X0 * k, -Z0 * k); g.lineCap = g.lineJoin = 'round'
  // paved ground: the quay, the piazzas, the guild yards
  g.fillStyle = look.pave; g.fillRect(-6, 10.5, 92, 17); g.beginPath(); g.roundRect(-14, -31, 36, 12, 1); g.roundRect(-14, -52, 36, 15, 1); g.fill()
  g.fillStyle = look.yard; g.beginPath(); g.roundRect(35, -30, 60, 13, 1); g.roundRect(35, -47, 60, 14, 1); g.roundRect(35, -21, 60, 9, 1); g.fill()
  for (const [x, z, w, d, n] of FIELDS) {
    g.fillStyle = look.field[n]; g.beginPath(); g.roundRect(x - w / 2, z - d / 2, w, d, .6); g.fill(); g.strokeStyle = look.tree; g.globalAlpha = .45; g.lineWidth = .28
    for (let i = .8; i < w; i += 1.15) { g.beginPath(); g.moveTo(x - w / 2 + i, z - d / 2 + .5); g.lineTo(x - w / 2 + i, z + d / 2 - .5); g.stroke() } g.globalAlpha = 1
  }
  for (const pass of [0, 1]) for (const [pts, w, paved, id] of STREETS) {
    g.strokeStyle = pass ? (id === 'guild' || (paved && pts[0][0] > 40 && pts[0][1] < 0) ? look.cobble : paved ? look.pave : look.dirt) : look.rock; g.lineWidth = pass ? w : w + .7; g.beginPath(); g.moveTo(...pts[0])
    for (let i = 1; i < pts.length - 1; i++) g.quadraticCurveTo(...pts[i], (pts[i][0] + pts[i + 1][0]) / 2, (pts[i][1] + pts[i + 1][1]) / 2); g.lineTo(...pts.at(-1)); g.stroke()
  }
  // the great city's piazzas are floors of painted tiles; the quay is long stone slabs
  const tiles = (x0, z0, nx, nz) => { for (let i = 0; i < nx; i++) for (let j = 0; j < nz; j++) { const x = x0 + i * 2, z = z0 + j * 2; g.fillStyle = (i + j) % 2 ? '#FDFAF0' : '#A9CBE8'; g.fillRect(x, z, 2, 2); g.fillStyle = (i + j) % 2 ? '#5E8FCB' : '#FDFAF0'; g.beginPath(); g.moveTo(x + 1, z + .35); g.lineTo(x + 1.65, z + 1); g.lineTo(x + 1, z + 1.65); g.lineTo(x + .35, z + 1); g.fill() } g.strokeStyle = '#1F3F86'; g.lineWidth = .4; g.strokeRect(x0, z0, nx * 2, nz * 2) }
  tiles(-13, -31, 17, 6); tiles(-13, -52, 17, 7)
  g.strokeStyle = look.rock; g.lineWidth = .16; for (let x = -6; x < 86; x += 4) { g.beginPath(); g.moveTo(x, 20); g.lineTo(x, 27); g.stroke() } g.beginPath(); g.moveTo(-6, 23.5); g.lineTo(86, 23.5); g.stroke()
  const tx = new THREE.CanvasTexture(cv); tx.colorSpace = THREE.SRGBColorSpace; tx.anisotropy = 8; tx.flipY = false; return tx
}
function land(scene, look) {
  const g = new THREE.PlaneGeometry(SW, SD, 325, 212); g.rotateX(-Math.PI / 2); g.translate(X0 + SW / 2, 0, Z0 + SD / 2)
  const p = g.attributes.position, uv = g.attributes.uv
  for (let i = 0; i < p.count; i++) { p.setY(i, height(p.getX(i), p.getZ(i))); uv.setXY(i, (p.getX(i) - X0) / SW, (p.getZ(i) - Z0) / SD) }
  g.computeVertexNormals(); const lm = new THREE.MeshLambertMaterial({ map: ground(look) })
  lm.onBeforeCompile = (s) => { // cliffs are painted: rows of cobalt brush strokes on anything steep
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vW; varying float vS;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvW = position; vS = normal.y;')
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vW; varying float vS;').replace('#include <map_fragment>', '#include <map_fragment>\n float rw = vW.y * .95 + sin(vW.x * .5 + vW.z * .4) * .1; float bk = fract((vW.x + vW.z) * .21 + floor(rw) * .5); float br = max(1. - smoothstep(.0, .1, abs(fract(rw) - .5)), (1. - smoothstep(.0, .035, abs(bk - .5))) * .9); diffuseColor.rgb = mix(diffuseColor.rgb, vec3(.12, .25, .58), br * .32 * (1. - smoothstep(.55, .72, vS)));')
  }
  const m = new THREE.Mesh(g, lm); m.receiveShadow = true; m.castShadow = true; scene.add(m)
}
function sea(scene, look) {
  const W = 700, D = 420, n = 512, cv = document.createElement('canvas'); cv.width = cv.height = n
  const x0 = -350, z0 = -160, im = new ImageData(n, n), a = new THREE.Color(look.shallow).convertLinearToSRGB(), b = new THREE.Color(look.deep).convertLinearToSRGB(), f = new THREE.Color(look.foam).convertLinearToSRGB(), t = new THREE.Color()
  for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) {
    const x = x0 + (i / n) * W, z = z0 + (j / n) * D, d = z - coast(x) + Math.sin(x * .12) * 1.4 + Math.sin(x * .05 + z * .07) * 3
    t.copy(a).lerp(b, ss(2, 46, d)); if (look.line > .5 ? d > 2 && d < 40 && Math.abs((d % 6) - 3) < .8 : 0) t.lerp(f, .45 * (1 - d / 40)); t.lerp(f, .7 * (1 - ss(0, 2.4, Math.abs(d - 1))))
    im.data.set([t.r * 255, t.g * 255, t.b * 255, 255], (j * n + i) * 4)
  }
  cv.getContext('2d').putImageData(im, 0, 0); const tx = new THREE.CanvasTexture(cv); tx.colorSpace = THREE.SRGBColorSpace; tx.flipY = false
  const g = new THREE.PlaneGeometry(W, D, 140, 84); g.rotateX(-Math.PI / 2); g.translate(x0 + W / 2, 0, z0 + D / 2); const p = g.attributes.position, uv = g.attributes.uv
  for (let i = 0; i < p.count; i++) uv.setXY(i, (p.getX(i) - x0) / W, (p.getZ(i) - z0) / D)
  const m = new THREE.Mesh(g, new THREE.MeshLambertMaterial({ map: tx, flatShading: true })); m.receiveShadow = true; scene.add(m); return m
}

// ---------- stand-ins: what the kit doesn't have yet ----------
const R = '#C4623A', RD = '#A9492A', WD = '#A9784A', WK = '#6E4A2C', ST = '#E6D5B3', STD = '#CDB68D', CR = '#F4EBD8', IR = '#4B5257', BR = '#B86A4B'
const pane = (x, y, z) => ({ ...bx(.62, .82, .1, A, x, y, z), glass: true })
const win = (x, y, z) => [pane(x, y, z), bx(.3, .9, .12, B, x - .5, y, z + .03), bx(.3, .9, .12, B, x + .5, y, z + .03)]
const awning = (w, x, y, z) => Array.from({ length: 6 }, (_, i) => bx(w / 6, .08, 1.3, i % 2 ? CR : B, x - w / 2 + (i + .5) * w / 6, y, z, { rx: .42 }))
const sail = (w, h, c, x, y, z) => { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute([0, 0, 0, w, 0, .3, 0, h, 0, 0, 0, 0, 0, h, 0, w, 0, .3], 3)); return P(g, c, x, y, z) }
const boat = (s, c) => [P(new THREE.CylinderGeometry(.9 * s, .6 * s, .8 * s, 6), WD, 0, .1 * s, 0, { sx: 2.2 }), P(new THREE.CylinderGeometry(.92 * s, .9 * s, .2 * s, 6), c, 0, .5 * s, 0, { sx: 2.2 }), P(new THREE.CylinderGeometry(.75 * s, .75 * s, .1, 6), WK, 0, .6 * s, 0, { sx: 2.1 })]
const arch = (n, span, h) => { const o = []; for (let i = 0; i <= n; i++) o.push(bx(1, h, 1.4, ST, i * span, 0, 0)); for (let i = 0; i < n; i++) o.push(P(new THREE.TorusGeometry(span / 2 - .5, .5, 4, 10, Math.PI), STD, (i + .5) * span, h - 1.2, 0, { sz: 1.6 })); o.push(bx(n * span + 1, .8, 1.7, ST, n * span / 2, h + span / 2 - 1.4, 0)); for (let i = 0; i < n; i++) o.push(bx(.8, span / 2 - .9, 1.3, ST, i * span + .55, h - .3, 0)); return o }
const SHAPES = {
  tent: [P(new THREE.ConeGeometry(1.9, 2.4, 5), CR, 0, 1.2, 0), P(new THREE.ConeGeometry(1.95, .5, 5, 1, true), B, 0, .3, 0), cy(.05, .05, 3, WK, 0, 0, 0, 4), bx(.6, 1.1, .1, '#33302C', 0, 0, 1.42, { rx: -.5 })],
  cottage: [bx(4, 2.6, 3.4, A, 0, 0, 0), bx(4.15, .5, 3.55, STD, 0, 0, 0), gable(4.6, 4.2, 1.6, R, 0, 2.6, 0), bx(.9, 1.7, .12, B, -.9, 0, 1.72), ...win(.85, 1, 1.72), bx(.6, 1.5, .6, ST, 1.4, 3, -.6)],
  cottage2: [bx(3.4, 4.2, 3.4, A, 0, 0, 0), bx(3.55, .5, 3.55, STD, 0, 0, 0), roof(4.3, 4.3, 1.5, R, 0, 4.2, 0), bx(1, 1.8, .12, B, .7, 0, 1.72), ...win(-.8, 1, 1.72), ...win(-.8, 2.9, 1.72), ...win(.8, 2.9, 1.72), bx(2.2, 2, 2.6, A, -2.6, 0, -.2), gable(2.6, 3, 1, RD, -2.6, 2, -.2)],
  tower: [bx(3, 9, 3, A, 0, 0, 0), bx(3.3, .4, 3.3, ST, 0, 6, 0), roof(3.9, 3.9, 1.6, R, 0, 9, 0), ...win(0, 7, 1.52), ...win(0, 4, 1.52), bx(1, 1.9, .12, B, 0, 0, 1.52)],
  shop: [bx(4.4, 5.4, 4, BR, 0, 0, 0), bx(4.6, .35, 4.2, ST, 0, 2.7, 0), roof(5.3, 4.9, 1.5, RD, 0, 5.4, 0), bx(3.2, 1.9, .12, '#3A2C24', 0, 0, 2.02), ...awning(3.9, 0, 2.3, 2.6), ...win(-1.1, 3.6, 2.02), ...win(1.1, 3.6, 2.02), bx(1.4, .9, .1, B, 0, 6, 2.2)],
  forge: [bx(4.4, 3.4, 4, BR, 0, 0, 0), gable(5, 4.8, 1.8, RD, 0, 3.4, 0), bx(1.3, 7.4, 1.3, '#8E5038', 1.3, 0, -1.2), bx(1.6, .5, 1.6, '#4A3A34', 1.3, 7.2, -1.2), bx(2.2, 2.1, .12, '#2E2420', -.7, 0, 2.02), bx(1.4, .8, .14, '#FF9A3C', -.7, .2, 2.04), bx(.3, 1.8, .14, B, 1.2, .8, 2.03)],
  farm: [bx(6, 3, 4, A, 0, 0, 0), gable(6.6, 4.8, 1.9, R, 0, 3, 0), bx(1.8, 2.3, .12, B, -1, 0, 2.03), ball(.9, '#E5C25A', 4, .7, 1, { sx: 1.3 }), ball(.7, '#E5C25A', 5, .5, 2), bx(.2, 1, .2, WK, 3, 0, 3), bx(5, .12, .12, WK, 5.3, .7, 3)],
  lumber: [bx(4, .3, 3, WD, 0, 0, 0), ...[[-1.8, -1.3], [1.8, -1.3], [-1.8, 1.3], [1.8, 1.3]].map(([x, z]) => cy(.14, .14, 2.6, WK, x, 0, z, 5)), gable(5, 4, 1.3, WD, 0, 2.6, 0), ...[0, 1, 2, .5, 1.5].map((i, k) => P(new THREE.CylinderGeometry(.35, .35, 3.4, 7), '#9A6A3E', 3.6 + i * .72, .35 + (k > 2 ? .62 : 0), .2, { rx: Math.PI / 2 })), bx(1.2, .8, .1, B, 0, 2, 1.6)],
  quarry: [ball(2.6, STD, -1, .4, -1, { sy: .7 }), bx(1.5, 1.1, 1.3, ST, 2, 0, 1), bx(1.4, 1, 1.4, CR, 2.2, 1.1, 1), bx(1.4, 1.1, 1.2, ST, 3.7, 0, .6), cy(.12, .12, 5, WK, .6, 0, 1, 5), bx(.16, .16, 4, WK, .6, 4.8, 2, { rx: -.35 }), bx(1.1, .7, .1, B, .6, 4, 1.1)],
  mine: [ball(3.2, '#C9AE86', 0, .3, -1.6, { sy: .95 }), bx(2.4, 2.4, .7, WK, 0, 0, 1), bx(1.7, 1.9, .8, '#231D1A', 0, 0, 1.02), bx(1.3, .7, 1, IR, 0, .2, 3), bx(.16, .1, 5, IR, -.4, 0, 3), bx(.16, .1, 5, IR, .4, 0, 3), bx(1.6, .6, .1, B, 0, 2.5, 1.4)],
  mill: [cy(1.4, 2, 6, A, 0, 0, 0, 10), cone(1.9, 1.7, RD, 0, 6, 0, 10), ...[0, 1, 2, 3].map((i) => bx(.9, 3.6, .08, CR, 0, 0, 1.9, { rz: i * Math.PI / 2 + .4, x: Math.sin(-(i * Math.PI / 2 + .4)) * 2, y: 5.4 + Math.cos(i * Math.PI / 2 + .4) * 2 }))],
  well: [cy(1, 1, .9, ST, 0, 0, 0, 10), cy(.75, .75, .95, '#5FA8B5', 0, 0, 0, 10), bx(.15, 2, .15, WK, -.9, 0, 0), bx(.15, 2, .15, WK, .9, 0, 0), roof(2.4, 1.8, .8, R, 0, 2, 0)],
  fountain: [cy(2.6, 2.8, .7, ST, 0, 0, 0, 8), cy(2.3, 2.3, .75, '#7CC7CC', 0, 0, 0, 8), cy(.3, .45, 1.8, CR, 0, 0, 0, 8), cy(1.1, .3, .4, ST, 0, 1.8, 0, 8), cy(.9, .9, .42, '#7CC7CC', 0, 1.8, 0, 8), ball(.35, '#D9A84A', 0, 2.6, 0)],
  cistern: [cy(2.4, 2.4, 4, ST, 0, 0, 0, 10), P(new THREE.SphereGeometry(2.6, 10, 5, 0, 7, 0, Math.PI / 2), R, 0, 4, 0, { sy: .6 }), bx(1, 1.6, .2, '#33302C', 0, 0, 2.35)],
  aqueduct: arch(5, 5, 6), crane: [bx(2.4, 1, 2.4, ST, 0, 0, 0), bx(1.6, 3.2, 1.6, WK, 0, 1, 0), bx(.4, .4, 7, WD, 0, 5.4, 1.6, { rx: -.5 }), bx(.06, 3, .06, IR, 0, 3.4, 4.6), bx(.9, .8, .9, WD, 0, 2.8, 4.6), roof(2.2, 2.2, .9, RD, 0, 4.2, -.4)],
  warehouse: [bx(8, 5, 6, A, 0, 0, 0), bx(8.2, .5, 6.2, STD, 0, 0, 0), gable(8.8, 7, 2.4, RD, 0, 5, 0), ...[-2.5, 0, 2.5].map((x) => bx(1.7, 2.8, .12, WK, x, 0, 3.03)), ...[-2.5, 0, 2.5].map((x) => bx(.8, .7, .12, B, x, 3.5, 3.03))],
  crates: [bx(1, .9, 1, WD, 0, 0, 0), bx(.9, .8, .9, '#C99A5B', 1.1, 0, .2), bx(.8, .8, .8, WD, .4, .9, .1), cy(.45, .45, 1, '#8F5A35', -1.1, 0, .2, 8), ball(.5, '#D9C39A', 2, .35, .4)],
  vats: [['#C2487C', 0], ['#3E6FB0', 2.6], ['#E0B52E', 5.2]].flatMap(([c, x]) => [cy(1.1, 1, .9, WK, x, 0, 0, 10), cy(.95, .95, .95, c, x, 0, 0, 10)]).concat([0, 1, 2].flatMap((i) => [bx(.12, 3, .12, WK, i * 2.6, 0, 2.4), bx(2, 1.5, .06, ['#C2487C', '#3E6FB0', '#E0B52E'][i], i * 2.6 + 1.2, 1.3, 2.4)])),
  wheel: [P(new THREE.TorusGeometry(2.2, .28, 4, 14), WK, 0, 2, 0), ...[0, 1, 2, 3].map((i) => bx(.2, 4.4, .25, WD, 0, -.2, 0, { rz: i * Math.PI / 4 })), bx(2, 3, 1.6, BR, 0, 0, -1.6)],
  stall: [bx(2.6, 1, 1.2, WD, 0, 0, 0), ...awning(2.8, 0, 2.1, .2), bx(.1, 2.2, .1, WK, -1.3, 0, -.5), bx(.1, 2.2, .1, WK, 1.3, 0, -.5), ball(.25, '#D9592B', -.6, 1.1, .1, {}, 0), ball(.25, '#F2C53D', 0, 1.1, .1, {}, 0), ball(.25, '#6E9B48', .6, 1.1, .1, {}, 0)],
  pier: [bx(2.4, .25, 13, WD, 0, 1, 0), ...[-5, -1, 3, 6].flatMap((z) => [cy(.16, .16, 4, WK, -1.2, -2, z, 5), cy(.16, .16, 4, WK, 1.2, -2, z, 5)])],
  boat: [...boat(1, B), cy(.07, .07, 3.4, WK, .1, .4, 0, 4), sail(1.7, 2.6, CR, .15, 1, 0)],
  ship: [...boat(3.2, B), bx(3, 1.8, 3.6, WD, -4.6, 1.8, 0), cy(.2, .26, 13, WK, 1.6, 1, 0, 6), cy(.16, .2, 9, WK, -3.4, 2, 0, 6), sail(5.2, 8.6, CR, 1.8, 3.6, .1), sail(-3.8, 7, CR, 1.4, 3.6, .1), sail(-3, 5.4, B, -3.6, 4.4, .1), bx(1.6, .7, .06, B, 2.4, 13.2, 0)],
  bridge: [P(new THREE.TorusGeometry(3.2, .7, 4, 12, Math.PI), ST, 0, -1.4, 0, { sz: 3 }), bx(8, .5, 3.6, ST, 0, 1.7, 0)],
  cypress: [cy(.12, .16, .8, WK, 0, 0, 0, 5), cone(.8, 5, A, 0, .6, 0, 7)], olive: [cy(.16, .24, 1.2, WK, 0, 0, 0, 5), ball(1.15, A, 0, 1.9, 0, { sy: .8 }), ball(.75, A, .7, 1.6, .3)],
  pine: [cy(.18, .28, 4.2, '#8A5A3A', 0, 0, 0, 5), P(new THREE.SphereGeometry(2.3, 9, 4, 0, 7, 0, Math.PI / 2), A, 0, 4, 0, { sy: .55 })],
  lemon: [cy(.12, .16, .8, WK, 0, 0, 0, 5), ball(.85, A, 0, 1.4, 0), ...[[.6, 1.6, .4], [-.5, 1.3, .6], [.1, 2, .6], [-.2, 1, .8]].map((p) => ball(.17, '#F2C53D', ...p, {}, 0))],
  hedge: [bx(5, .8, .8, A, 0, 0, 0), ball(.7, A, -2.3, 1, 0), ball(.7, A, 2.3, 1, 0)],
  net: [bx(.12, 1.7, .12, WK, -1.6, 0, 0), bx(.12, 1.7, .12, WK, 1.6, 0, 0), ...[0, 1, 2, 3].map((i) => bx(3.2, .05, .05, '#5E8FCB', 0, .5 + i * .33, 0)), ...[-1.2, -.6, 0, .6, 1.2].map((x) => bx(.05, 1.2, .05, '#5E8FCB', x, .4, 0)), ball(.16, '#E06A34', -.9, 1.5, 0), ball(.16, '#E06A34', .3, 1.5, 0)],
  hull: [P(new THREE.CylinderGeometry(.9, .6, .8, 6), B, 0, .4, 0, { sx: 2.2, rx: Math.PI }), bx(3.2, .12, .2, CR, 0, .8, 0)],
  line: [bx(.12, 3.4, .12, WK, -3, 0, 0), bx(.12, 3.4, .12, WK, 3, 0, 0), bx(6, .05, .05, WK, 0, 3.2, 0), ...['#C2487C', '#3E6FB0', '#F0B51F', '#C2487C', '#23723A'].map((c, i) => bx(1, 1.5, .06, c, -2.3 + i * 1.15, 1.7, 0))],
  statue: [bx(1.5, 1.5, 1.5, CR, 0, 0, 0), bx(1.8, .25, 1.8, ST, 0, 1.4, 0), cy(.35, .55, 1.6, '#E3B54A', 0, 1.6, 0, 8), ball(.35, '#E3B54A', 0, 3.5, 0), bx(1.1, .2, .2, '#E3B54A', .4, 2.8, 0, { rz: .7 })],
  flags: [bx(.14, 5, .14, WK, 0, 0, 0), ...[0, 1, 2].map((i) => P(new THREE.ConeGeometry(.42, 1.5, 3), i % 2 ? CR : B, .75, 4.6 - i * .95, 0, { rz: -Math.PI / 2, sz: .15 }))],
  smoke: [ball(.8, '#EFE9DC', 0, 0, 0)],
  pole: [cy(.07, .07, 4.6, WK, 0, 0, 0, 5)],
}
/** Radius each building needs, so streets don't crash into each other. */
const FOOT = { tent: 2, cottage: 2.6, cottage2: 3, house_a: 2.3, house_b: 2, house_c: 3, house_d: 2.6, tower: 2, shop: 2.7, forge: 2.7 }

export function buildWorld(scene, look, kit, mat, glassMat) {
  land(scene, look); const water = sea(scene, look), r = rng(11), pick = (a) => a[Math.floor(r() * a.length)]
  const spots = {}, houses = [], taken = [], add = (id, x, z, o = {}) => { const t = { x, z, y: o.y ?? height(x, z), ry: 0, a: pick(look.plaster), b: FAMILIES[0].c, ...o }; (spots[id] ??= []).push(t); return t }
  const block = (x, z, rad) => taken.push([x, z, rad]); const free = (x, z, rad) => taken.every(([a, b, c]) => Math.hypot(a - x, b - z) > rad + c)
  const fam = (i) => FAMILIES[i % FAMILIES.length], big = (id, x, z, rad, o) => { block(x, z, rad); return add(id, x, z, o) }
  // landmarks from the kit, one per district
  big('chiesa', -25, 4, 6, { ry: .15 }); big('campanile', -62, -51, 4, { y: 15, s: .8 }); big('dogana', 26, 8.5, 7); big('guildhall', 58, -24.5, 5.5); big('palazzo', 4, -46, 14, { s: 1 }); big('fountain', 4, -25, 3.4); big('campanile', 19, -46, 4, { s: .7 })
  // work and water
  big('farm', -92, 13, 5, { b: '#C23B4E', ry: .3 }); big('mill', -97, -8, 3); big('lumber', -101, -20, 5, { b: '#2F6B3C' }); big('quarry', -30, -22, 5, { b: '#6B4596' }); big('mine', -36, -37, 5, { b: '#33343C', y: 9 }); big('well', -53, -2, 2)
  big('cistern', -90, -52, 4); big('aqueduct', -88, -36.3, 1, { y: 8, sy: 1.1 }); for (const x of [-82, -74, -66]) block(x, -36.5, 3)
  big('warehouse', 64, 7.5, 6, { b: '#E0A21B' }); big('warehouse', 75, 7.5, 6, { b: '#1F5FA8' }); big('crane', 38, 23, 1); big('crane', 68, 23, 1); big('vats', 80, -25, 5); big('vats', 50, -42, 5); big('wheel', 95, -24, 4); big('bridge', 60, 6, .1, { s: .01 })
  for (const [x, z] of [[12, 22], [20, 23], [31, 22], [47, 23], [57, 22], [63, 24], [77, 22]]) add('crates', x, z, { ry: r() * 6 })
  for (let i = 0; i < 7; i++) add('stall', -10 + i * 4.6, -21.5 + (i % 2) * .4, { b: fam(i).c }); for (let i = 0; i < 4; i++) add('stall', -56 + i * 4, 9.5, { b: fam(i + 1).c, ry: .05 })
  add('pier', -66, 22, { y: 0 }); add('pier', -56, 22, { y: 0 }); add('pier', 14, 33, { y: .6 }); add('pier', 50, 33, { y: .6 })
  const boats = [[-70, 24, .4], [-62, 27, 1.2], [-52, 25, 2.6], [-76, 33, .2], [-46, 36, 2.9], [-30, 40, .5], [0, 34, .1]].map(([x, z, ry], i) => add('boat', x, z, { y: 0, ry, b: fam(i + 3).c, s: 1.15 }))
  boats.push(add('ship', 32, 33, { y: 0, ry: 0, b: '#E0A21B', s: .85 }), add('ship', 66, 34, { y: 0, ry: Math.PI, b: '#C23B4E', s: .95 }), add('ship', 92, 56, { y: 0, ry: .5, b: '#1F5FA8', s: .9 }))
  for (const [x, z] of [[-79, 12.5], [-48, 14], [-37, 16], [-73, 14]]) add('net', x, z, { ry: r() - .5 }); for (const [x, z, f] of [[-61.5, 15.5, 3], [-43, 17.5, 9], [-84, 17, 0]]) add('hull', x, z, { ry: r() * 3, b: fam(f).c })
  for (const [x, z] of [[88, -27], [40, -27], [66, -42], [84, -42]]) big('line', x, z, 2.2, { ry: .1 }); for (const x of [-10, 18]) add('statue', x, -21); for (let i = 0; i < 8; i++) add('flags', -2 + i * 12, 25.6, { b: fam(i * 5 + 1).c, y: 1.6 })
  for (let i = 0; i < 15; i++) for (const [x, z] of [[-95 + i * 3.8, -39.2], [-95 + i * 3.8, -56.4]]) if (free(x, z, .8)) { taken.push([x, z, .8]); add('lemon', x, z, { a: look.tree, s: .9 }) }
  // houses along the streets; neighbours on a stretch tend to share a family, so streets read as someone's
  const lines = []
  STREETS.forEach(([pts, w, , id, types, gap, side], si) => {
    const curve = new THREE.CatmullRomCurve3(pts.map(([x, z]) => new THREE.Vector3(x, 0, z)), false, 'catmullrom', .3), len = curve.getLength(); lines.push({ curve, len, id, w })
    if (!types) return
    for (const s of side ? [-1] : [-1, 1]) {
      let d = 2, k = 0, f = Math.floor(r() * 12), run = 2 + Math.floor(r() * 3)
      while (d < len - 2) {
        const type = pick(types), rad = FOOT[type], p = curve.getPointAt(Math.min(1, (d + rad) / len)), t = curve.getTangentAt(Math.min(1, (d + rad) / len)), off = w / 2 + (type === 'tent' ? 2.4 : 2.9)
        const nx = -t.z * s, nz = t.x * s, x = p.x + nx * off, z = p.z + nz * off, ry = Math.atan2(-nx, -nz) + (nz > .25 ? Math.PI : 0), y = height(x, z)  // shortcut: fronts always face the camera, until the kit has backs

        const flat = Math.abs(height(x + 1.8, z) - y) + Math.abs(height(x, z + 1.8) - y) + Math.abs(height(x, z - 1.8) - y) < 1.3
        const clear = lines.every((l) => l.curve === curve || l.pts?.every?.((q) => Math.hypot(q.x - x, q.z - z) > rad + l.w / 2 + .2) !== false)
        if (flat && clear && free(x, z, rad * .86)) {
          block(x, z, rad * .86); const h = add(type, x, z, { ry, y, b: fam(f).c, s: .94 + r() * .1, sy: .92 + r() * .16 }); Object.assign(h, { type, fam: f, district: id }); houses.push(h)
          if (++k >= run) { k = 0; f = Math.floor(r() * 12); run = 2 + Math.floor(r() * 3) }
        }
        d += rad * 2 + gap * (.6 + r() * .8)
      }
    }
  })
  // green: the cliff's lemon terraces, cypresses up the hill, pines over the port
  const tree = (id, x, z, s = 1) => { if (free(x, z, 1) && lines.every((l) => l.pts2.every((q) => Math.hypot(q.x - x, q.z - z) > l.w / 2 + 1))) add(id, x, z, { a: '#' + col(look.tree).multiplyScalar(.85 + r() * .3).getHexString(), ry: r() * 6, s: s * (.8 + r() * .5) }) }
  lines.forEach((l) => { l.pts2 = l.curve.getSpacedPoints(24) })
  for (let i = 0; i < 26; i++) tree('lemon', -98 + r() * 58, -38.6 + r() * 2.4 - (r() < .5 ? 13 : 0)); for (let i = 0; i < 30; i++) tree('cypress', -105 + r() * 205, -64 - r() * 26); for (let i = 0; i < 90; i++) tree(r() < .5 ? 'olive' : 'pine', -122 + r() * 240, -60 - r() * 45, 1.1)
  for (let i = 0; i < 60; i++) tree('olive', -110 + r() * 95, -20 + r() * 38); for (let i = 0; i < 14; i++) tree('pine', 30 + r() * 62, -52 - r() * 8); for (let i = 0; i < 26; i++) tree('olive', 100 + r() * 14, -60 + r() * 60)
  for (const x of [-15, 23]) for (let i = 0; i < 5; i++) tree('cypress', x, -52 + i * 3, .8); for (let i = 0; i < 6; i++) add('hedge', -9 + (i % 3) * 12.5, i < 3 ? -38 : -57, { a: look.tree }); for (let i = 0; i < 16; i++) tree('lemon', 11 + r() * 24, -2 + r() * 12)
  // draw it all
  const grade = (c) => { const h = {}; c.getHSL(h); return c.setHSL(h.h, Math.min(1, h.s * look.sat), Math.min(1, h.l + (1 - h.l) * look.lift)) }
  const paint = (geo) => { const g = geo.clone(), a = g.attributes.color, m = g.attributes.aMark, c = new THREE.Color(); for (let i = 0; i < a.count; i++) if (!m.getX(i) && !m.getY(i)) { grade(c.setRGB(a.getX(i), a.getY(i), a.getZ(i))); a.setXYZ(i, c.r, c.g, c.b) } return g }
  const mesh = {}; for (const [id, list] of Object.entries(spots)) { mesh[id] = many(scene, paint(kit[id] ?? merge(SHAPES[id].filter((p) => !p.glass))), mat, list); const gp = SHAPES[id]?.filter((p) => p.glass), gl = kit[id + '_glass'] ?? (gp?.length ? merge(gp) : null); if (gl) mesh[id + '_glass'] = many(scene, gl, glassMat, list.map((t) => ({ ...t, a: '#33403F' })), false) }
  const smoke = spots.forge.map((h) => many(scene, merge(SHAPES.smoke), mat, [0, 1, 2, 3].map((k) => ({ x: h.x, y: h.y + 8, z: h.z, s: .1, k, h })), false))
  houses.forEach((h) => { h.i = spots[h.type].indexOf(h) })
  return { smoke, water, houses, lines, mesh, spots, boats, paint, SHAPES }
}
