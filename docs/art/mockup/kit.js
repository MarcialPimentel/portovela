// Shapes, colours and the one shared material. A vertex can be plain (its own colour) or marked:
// mark 1 takes the instance's colour A (plaster, skin), mark 2 takes colour B (shutters, clothes: the family).
import * as THREE from 'three'
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js'

export const A = 'A', B = 'B'
const V = THREE.Vector3
export const col = (h) => new THREE.Color(h)

/** One part: geometry, colour (hex, or A / B for a mark), position, then rotation and scale options. */
export const P = (geo, c, x = 0, y = 0, z = 0, o = {}) => ({ geo, c, x, y, z, ...o })
export const bx = (w, h, d, c, x, y, z, o) => P(new THREE.BoxGeometry(w, h, d), c, x, y + h / 2, z, o)
export const cy = (rt, rb, h, c, x, y, z, s = 8, o) => P(new THREE.CylinderGeometry(rt, rb, h, s), c, x, y + h / 2, z, o)
export const cone = (r, h, c, x, y, z, s = 8, o) => P(new THREE.ConeGeometry(r, h, s), c, x, y + h / 2, z, o)
export const ball = (r, c, x, y, z, o, d = 1) => P(new THREE.IcosahedronGeometry(r, d), c, x, y, z, o)
export const roof = (w, d, h, c, x, y, z, o) => { const g = new THREE.ConeGeometry(Math.SQRT1_2, 1, 4); g.rotateY(Math.PI / 4); g.scale(w, h, d); return P(g, c, x, y + h / 2, z, o) }
/** A ridge roof running along x. */
export const gable = (w, d, h, c, x, y, z, o) => {
  const s = new THREE.Shape([new THREE.Vector2(-d / 2, 0), new THREE.Vector2(d / 2, 0), new THREE.Vector2(0, h)])
  const g = new THREE.ExtrudeGeometry(s, { depth: w, bevelEnabled: false }); g.translate(0, 0, -w / 2); g.rotateY(Math.PI / 2); return P(g, c, x, y, z, o)
}
export const at = (parts, x, y, z, ry = 0) => ({ group: parts, x, y, z, ry })

export function merge(parts, smooth = false) {
  const geos = []
  const walk = (list, M) => list.forEach((p) => {
    if (p.group) return walk(p.group, M.clone().multiply(new THREE.Matrix4().makeRotationY(p.ry).setPosition(p.x, p.y, p.z)))
    let g = p.geo.index ? p.geo.toNonIndexed() : p.geo.clone()
    const own = p.vc && g.attributes.color
    for (const k of Object.keys(g.attributes)) if (!['position', 'normal', 'color'].includes(k)) g.deleteAttribute(k)
    const q = new THREE.Quaternion().setFromEuler(new THREE.Euler(p.rx ?? 0, p.ry ?? 0, p.rz ?? 0))
    g.applyMatrix4(new THREE.Matrix4().compose(new V(p.x, p.y, p.z), q, new V(p.sx ?? 1, p.sy ?? 1, p.sz ?? 1))).applyMatrix4(M)
    const n = g.attributes.position.count, c = new Float32Array(n * 3), m = new Float32Array(n * 2)
    const base = p.c === A || p.c === B ? col('#fff') : col(p.c)
    for (let i = 0; i < n; i++) {
      let r = base.r, gg = base.g, b = base.b, mark = p.c === A ? 0 : p.c === B ? 1 : -1
      if (own) { r = own.getX(i); gg = own.getY(i); b = own.getZ(i); mark = -1; if (r > .99 && gg < .01 && b > .99) mark = 0 }
      c.set([r, gg, b], i * 3); if (mark >= 0) m[i * 2 + mark] = 1
    }
    g.setAttribute('color', new THREE.BufferAttribute(c, 3)); g.setAttribute('aMark', new THREE.BufferAttribute(m, 2))
    if (!g.attributes.normal || !smooth) g.computeVertexNormals()
    geos.push(g)
  })
  walk(parts, new THREE.Matrix4())
  return mergeGeometries(geos)
}

/** Kit models: mark the green shutters as the family's colour. */
const SHUTTER = col('#4F7A4A')
export function markKit(src) {
  const g = src.index ? src.toNonIndexed() : src.clone(), a = g.attributes.color, n = a.count
  const c = new Float32Array(n * 3), m = new Float32Array(n * 2)
  for (let i = 0; i < n; i++) {
    const r = a.getX(i), gg = a.getY(i), b = a.getZ(i)
    c.set([r, gg, b], i * 3)
    if (r > .99 && gg < .01 && b > .99) m[i * 2] = 1
    else if (Math.abs(r - SHUTTER.r) + Math.abs(gg - SHUTTER.g) + Math.abs(b - SHUTTER.b) < .03) m[i * 2 + 1] = 1
  }
  const out = new THREE.BufferGeometry()
  out.setAttribute('position', g.attributes.position); out.setAttribute('color', new THREE.BufferAttribute(c, 3)); out.setAttribute('aMark', new THREE.BufferAttribute(m, 2))
  out.computeVertexNormals(); return out
}

export function material(opts = {}, Mat = THREE.MeshLambertMaterial) {
  const m = new Mat({ vertexColors: true, ...opts })
  m.onBeforeCompile = (s) => {
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute vec2 aMark; attribute vec3 iA; attribute vec3 iB;')
      .replace('#include <color_vertex>', '#include <color_vertex>\n vColor = mix(vColor, iA, aMark.x); vColor = mix(vColor, iB, aMark.y);')
  }
  return m
}

/** Many copies of one shape. items: {x,y,z,ry,s,a,b}. */
export function many(parent, geo, mat, items, shadow = true) {
  if (!items.length) return null
  const n = items.length, g = geo.clone(), mesh = new THREE.InstancedMesh(g, mat, n)
  g.setAttribute('iA', new THREE.InstancedBufferAttribute(new Float32Array(n * 3), 3)); g.setAttribute('iB', new THREE.InstancedBufferAttribute(new Float32Array(n * 3), 3))
  items.forEach((t, i) => { put(mesh, i, t); tint(mesh, i, t.a ?? '#fff', t.b ?? '#fff') })
  mesh.castShadow = shadow; mesh.receiveShadow = true; mesh.frustumCulled = false; mesh.items = items; parent.add(mesh); return mesh
}
const M = new THREE.Matrix4(), Q = new THREE.Quaternion(), Y = new V(0, 1, 0), S = new V(), T = new V()
export function put(mesh, i, t) { const s = t.s ?? 1; mesh.setMatrixAt(i, M.compose(T.set(t.x, t.y, t.z), Q.setFromAxisAngle(Y, t.ry ?? 0), S.set(s, s * (t.sy ?? 1), s))) }
const C1 = new THREE.Color()
export function tint(mesh, i, a, b) { if (a) mesh.geometry.attributes.iA.setXYZ(i, ...C1.set(a).toArray()); if (b) mesh.geometry.attributes.iB.setXYZ(i, ...C1.set(b).toArray()) }

export function rng(s) { return () => { s = (s + 0x6d2b79f5) | 0; let t = Math.imul(s ^ (s >>> 15), 1 | s); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296 } }
