import * as THREE from 'three'
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js'
import townBin from '../models/town_kit.glb'
import blobBin from '../models/blob_body.glb'
import { markKit, material, many, put, tint, merge, rng, P, bx, ball } from './kit.js'
import { FAMILIES, LOOKS } from './looks.js'
import { buildWorld, height, DISTRICTS } from './world.js'
import { plateAtlas, plateMesh, askPin } from './crests.js'
import { startUI } from './ui.js'
import { peopleShapes, SKIN, AGE } from './people.js'

const q = new URLSearchParams(location.search), look = LOOKS[q.get('look')] ?? LOOKS.majolica
const canvas = document.getElementById('c'), renderer = new THREE.WebGLRenderer({ canvas, antialias: true, preserveDrawingBuffer: q.has('shot') })
renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap; renderer.setPixelRatio(Math.min(devicePixelRatio, 2))
const scene = new THREE.Scene(), cam = new THREE.PerspectiveCamera(26, 1, 5, 900); scene.background = new THREE.Color(look.sky); scene.fog = new THREE.Fog(look.sky, 260, 620)
scene.add(new THREE.HemisphereLight(look.amb, look.ground, look.ambI)); const sun = new THREE.DirectionalLight(look.sun, look.sunI); sun.position.set(...look.dir).multiplyScalar(1.6); sun.castShadow = true
sun.shadow.mapSize.set(4096, 4096); Object.assign(sun.shadow.camera, { left: -125, right: 125, top: 95, bottom: -95, near: 10, far: 420 }); sun.shadow.bias = -.0006; sun.shadow.normalBias = .25; scene.add(sun)

const load = (b) => new Promise((ok, no) => new GLTFLoader().parse(b.buffer.slice(b.byteOffset, b.byteOffset + b.byteLength), '', ok, no))
const kit = {}; let body
;(await load(townBin)).scene.traverse((o) => { if (o.isMesh) { kit[o.name] = o.name.endsWith('_glass') ? merge([P(o.geometry, 'A')]) : markKit(o.geometry) } })
;(await load(blobBin)).scene.traverse((o) => { if (o.isMesh) body = o.geometry })
const mat = material(), glassMat = material({}, THREE.MeshBasicMaterial), W = buildWorld(scene, look, kit, mat, glassMat)

// people: walkers on the streets, each in their family's colour
const NF = +(q.get('fam') ?? 12), set = (b) => { const o = peopleShapes(b), w = peopleShapes(b, true); for (const k in w) o[k + 'W'] = w[k]; return o }
const atlas = plateAtlas(FAMILIES), plate = (i, mood, r) => plateMesh(atlas, i, mood, FAMILIES.length, r)
const far = set(null), near = set(body), r = rng(3), walkers = {}, all = [], N = +(q.get('n') ?? 1000), PS = 1.25
for (let i = 0; i < N; i++) {
  const age = r() < .24 ? 'child' : r() < .2 ? 'elder' : r() < .5 ? 'man' : 'woman', l = W.lines[Math.floor(r() * W.lines.length)]
  const w = { age, l, d: r() * l.len, v: (r() < .5 ? -1 : 1) * (age === 'elder' ? .7 : 1.3) * (.8 + r() * .5), off: (r() - .5) * (l.w - .6), fam: Math.floor(r() * NF), s: AGE[age] * PS, x: 0, y: 0, z: 0, ph: r() * 6 }
  w.a = SKIN[Math.floor(r() * SKIN.length)]; w.b = FAMILIES[w.fam].c; (walkers[age + (FAMILIES[w.fam].white ? 'W' : '')] ??= []).push(w); all.push(w)
}
const pmat = material(), crowd = Object.entries(walkers).map(([age, list]) => many(scene, W.paint(far[age]), pmat, list))
W.lines.forEach((l) => { l.path = l.curve.getSpacedPoints(240) })
const p = new THREE.Vector3(), t = new THREE.Vector3()
function walk(dt, time) {
  for (const m of crowd) { m.items.forEach((w, i) => { w.d += w.v * dt; if (w.d < 0 || w.d > w.l.len) { w.v *= -1; w.d = Math.max(0, Math.min(w.l.len, w.d)) } const u = w.d / w.l.len; const k = u * 240, k0 = Math.min(239, k | 0), a = w.l.path[k0], b = w.l.path[k0 + 1]; p.lerpVectors(a, b, k - k0); t.subVectors(b, a).normalize(); w.x = p.x - t.z * w.off; w.z = p.z + t.x * w.off; w.y = height(w.x, w.z) + Math.abs(Math.sin(time * 5 + w.ph)) * .12; w.ry = Math.atan2(t.x * w.v, t.z * w.v); put(m, i, w) }); m.instanceMatrix.needsUpdate = true }
}
walk(0, 0)

// every family's first house flies its plate
const plates = [], stage = q.get('stage')
FAMILIES.slice(0, NF).forEach((f, i) => W.houses.filter((h) => h.fam === i).slice(0, 3).forEach((h) => { const m = plate(i, 'with', 1.5); m.fam = i; m.home = h; const top = ({ cottage: 4.8, cottage2: 6.3, tent: 3.3, house_a: 7.6, house_b: 9.4, house_c: 10.2, house_d: 8.2, tower: 11, shop: 7.2, forge: 5.6 })[h.type]; m.position.set(h.x, h.y + top + 1.2, h.z); scene.add(m); plates.push(m) }))
// people with something to ask: they stop, hop and wave, with their plate overhead
const ASKS = [[-66.5, 11.5, 3, 'man'], [-9, -26, 9, 'woman'], [33, 21, 5, 'elder']].map(([x, z, fam, age]) => {
  const w = FAMILIES[fam].white ? 'W' : '', y = height(x, z), it = { x, y, z, ry: .1, s: AGE[age] * PS * 1.25, a: SKIN[fam % 6], b: FAMILIES[fam].c }, mesh = many(scene, W.paint(near[age + 'Wave' + w]), pmat, [it]), pin = askPin(atlas, fam, FAMILIES.length)
  const ring = new THREE.Mesh(new THREE.RingGeometry(1.5, 1.95, 36), new THREE.MeshBasicMaterial({ color: '#FFD23A', transparent: true, depthWrite: false })); ring.rotation.x = -Math.PI / 2; ring.position.set(x, y + .15, z); scene.add(pin, ring)
  return { x, y, z, fam, age, it, mesh, pin, ring }
})
function hop(time) { for (const a of ASKS) { const k = Math.abs(Math.sin(time * 3 + a.fam)); a.it.y = a.y + k * .7; put(a.mesh, 0, a.it); a.mesh.instanceMatrix.needsUpdate = true; const d = cam.position.distanceTo(a.pin.position); const s = Math.max(1.05, d * .0135); a.pin.scale.setScalar(s); a.pin.position.set(a.x, a.y + 3.4 + s * 2.1 + k * .4, a.z); a.pin.quaternion.copy(cam.quaternion); a.ring.scale.setScalar(1 + (time * .8 % 1) * .7); a.ring.material.opacity = .9 - (time * .8 % 1) * .8 } }
// a sheet of the families on a plain table: ages in front, then how a house shows its mood
if (stage) {
  while (scene.children.length > 3) scene.remove(scene.children.at(-1))
  for (const o of [...scene.children]) if (o.isMesh) scene.remove(o)
  scene.children.filter((o) => !o.isLight).forEach((o) => scene.remove(o)); plates.length = 0; crowd.length = 0
  const fl = new THREE.Mesh(new THREE.PlaneGeometry(400, 400), new THREE.MeshLambertMaterial({ color: look.pave })); fl.rotation.x = -Math.PI / 2; fl.receiveShadow = true; scene.add(fl)
  const one = (id, x, z, fam, ry = 0, s = 1) => many(scene, W.paint(near[id + (FAMILIES[fam].white ? 'W' : '')]), pmat, [{ x, y: 0, z, ry, s, a: SKIN[(fam * 5 + id.length) % 6], b: FAMILIES[fam].c }])
  const table = (x, z, i, mood, r, y) => { const m = plate(i, mood, r); m.position.set(x, y, z); scene.add(m) }
  if (stage === 'people') { ['child', 'man', 'woman', 'elder', 'womanWave'].forEach((a, i) => one(a, -4.6 + i * 1.9 + (i > 3 ? 1.1 : 0), 0, 0, .15 - i * .07, AGE[a.replace('Wave', '')])) }
  if (stage === 'twelve') FAMILIES.forEach((f, i) => { const x = (i % 6 - 2.5) * 3.1, z = i < 6 ? -3.4 : 2; one(['man', 'woman', 'elder'][i % 3], x, z, i, 0, 1); table(x + 1.35, z - .5, i, 'unsure', .62, 1.9) })
  if (stage === 'moods') ['with', 'unsure', 'against'].forEach((mood, i) => {
    const x = (i - 1) * 9, f = FAMILIES[3], geo = kit.house_d
    many(scene, W.paint(geo), mat, [{ x, y: 0, z: 0, a: look.plaster[0], b: f.c }]); many(scene, kit.house_d_glass, glassMat, [{ x, y: 0, z: 0, a: mood === 'with' ? '#FFD45E' : '#33403F' }], false)
    if (mood === 'against') for (const wx of [-1.13, 0, 1.13]) many(scene, merge([bx(.36, 1.05, .1, 'B', -.19, 0, 0), bx(.36, 1.05, .1, 'B', .19, 0, 0)]), mat, [{ x: x + wx, y: 2.75, z: 2.12, b: f.c }])
    if (mood === 'with') for (const wx of [-1.13, 0, 1.13]) many(scene, merge([bx(.8, .22, .3, '#A9492A', 0, 0, 0), ball(.16, '#E8463A', -.24, .3, .05), ball(.16, '#F4C430', 0, .32, .05), ball(.16, '#E8463A', .24, .3, .05), ball(.2, '#6FA05A', 0, .18, -.04, { sx: 2 })]), mat, [{ x: x + wx, y: 2.45, z: 2.25 }])
    table(x, 2.9, 3, mood, 1, 6.4)
    one(mood === 'with' ? 'manWave' : 'man', x + 3.4, 2.6, 3, mood === 'against' ? 2.5 : -.1)
  })
}

// ink lines, paper grain and edge wash, drawn over the picture
const rt = new THREE.WebGLRenderTarget(4, 4, { samples: 4, type: THREE.HalfFloatType }), nt = new THREE.WebGLRenderTarget(4, 4, { samples: 0, type: THREE.HalfFloatType }); nt.depthTexture = new THREE.DepthTexture(4, 4); const nm = new THREE.MeshNormalMaterial()
const post = new THREE.ShaderMaterial({ uniforms: { c: { value: rt.texture }, n: { value: nt.texture }, d: { value: nt.depthTexture }, px: { value: new THREE.Vector2() }, ink: { value: new THREE.Color(look.ink) }, eve: { value: 0 }, sky: { value: new THREE.Color(look.sky) }, k: { value: new THREE.Vector4(look.line, look.grain, look.wash, look.vig) } },
  vertexShader: 'varying vec2 u; void main(){u=uv; gl_Position=vec4(position.xy,0.,1.);}',
  fragmentShader: `varying vec2 u; uniform sampler2D c,n,d; uniform vec2 px; uniform vec3 ink,sky; uniform vec4 k; uniform float eve;
  float z(vec2 p){float v=texture2D(d,p).x; return 5.*900./(900.-v*895.);} float h(vec2 p){return fract(sin(dot(floor(p),vec2(12.99,78.23)))*43758.5);}
  void main(){ vec3 col=texture2D(c,u).rgb; float z0=z(u); vec2 a=vec2(px.x,0.),b=vec2(0.,px.y);
   float dz=abs(z(u+a)+z(u-a)-2.*z0)+abs(z(u+b)+z(u-b)-2.*z0); vec3 n0=texture2D(n,u).xyz; float dn=length(texture2D(n,u+a).xyz-n0)+length(texture2D(n,u+b).xyz-n0);
   float e=max(smoothstep(.35,1.2,dz),smoothstep(.35,.9,dn)*.7)*(1.-smoothstep(170.,330.,z0)*.8); col=mix(col,mix(ink,vec3(.03,.06,.2),eve),e*k.x*.75);
   float g=h(gl_FragCoord.xy)*.5+h(gl_FragCoord.xy/3.)*.3+h(gl_FragCoord.xy/9.)*.2-.5; col*=1.+g*k.y*2.; vec2 v=u-.5; float r2=dot(v,v);
   col=mix(col,sky,k.z*smoothstep(.22,.55,r2)); col*=1.-k.w*smoothstep(.12,.6,r2); gl_FragColor=vec4(col,1.);
   #include <colorspace_fragment>
  }`, depthTest: false })
const quad = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), post); quad.frustumCulled = false; const qs = new THREE.Scene(); qs.add(quad)
function draw() {
  if (look.line) { scene.overrideMaterial = nm; renderer.shadowMap.autoUpdate = false; renderer.setRenderTarget(nt); renderer.render(scene, cam); scene.overrideMaterial = null; renderer.shadowMap.autoUpdate = true }
  renderer.setRenderTarget(rt); renderer.render(scene, cam); renderer.setRenderTarget(null); renderer.render(qs, cam)
}
const view = { x: 0, z: -14, dist: 215, yaw: 0, pitch: .72, up: 0 }
const D = DISTRICTS.find((d) => d.id === q.get('view')); if (D) Object.assign(view, { x: D.x, z: D.z, dist: D.dist * 1.35, pitch: .66 })
for (const k of Object.keys(view)) if (q.has(k)) view[k] = +q.get(k)
function place() { const y = stage ? 0 : Math.max(0, height(view.x, view.z)); cam.position.set(view.x + Math.sin(view.yaw) * Math.cos(view.pitch) * view.dist, y + Math.sin(view.pitch) * view.dist, view.z + Math.cos(view.yaw) * Math.cos(view.pitch) * view.dist); cam.lookAt(view.x, y + view.up, view.z); plates.forEach((m) => { m.quaternion.copy(cam.quaternion); m.scale.setScalar(Math.min(.95, cam.position.distanceTo(m.position) * .0072)) }) }
function size() { const w = innerWidth, h = innerHeight, k = renderer.getPixelRatio(); renderer.setSize(w, h, false); cam.aspect = w / h; cam.updateProjectionMatrix(); rt.setSize(w * k, h * k); nt.setSize(w * k, h * k); post.uniforms.px.value.set(1 / (w * k), 1 / (h * k)) }
addEventListener('resize', size); size()

// what the menus can ask of the town
const DAY = { sky: new THREE.Color(look.sky), sun: new THREE.Color(look.sun), amb: new THREE.Color(look.amb), gr: new THREE.Color(look.ground) }, NIGHT = { sky: new THREE.Color('#14265C'), sun: new THREE.Color('#8FA8F0'), amb: new THREE.Color('#7E98E6'), gr: new THREE.Color('#4B4F8C') }
const goal = { ...view }, home = { x: -14, z: -1, dist: 225, yaw: -.1, pitch: .56 }, off = { x: 0, y: 0, tx: 0, ty: 0, v: 0 }, moods = {}; let eve = 0, eveGoal = 0, started = false
const GLASS = { house_a: 1, house_b: 1, house_c: 1, house_d: 1, cottage: 1, cottage2: 1, tower: 1, shop: 1 }
function glass() { for (const h of W.houses) if (GLASS[h.type]) { const m = moods[h.fam]; tint(W.mesh[h.type + '_glass'], h.i, m === 'against' ? new THREE.Color(FAMILIES[h.fam].c).multiplyScalar(eveGoal ? .35 : .9) : m === 'with' ? '#FFD45E' : eveGoal ? '#B98E3E' : '#33403F') } for (const k in GLASS) if (W.mesh[k + '_glass']) W.mesh[k + '_glass'].geometry.attributes.iA.needsUpdate = true }
const town = {
  asks: ASKS, districts: DISTRICTS, speed: 1,
  go(x, z, dist) { if (!q.has('dist')) Object.assign(goal, { x, z, dist, yaw: 0, pitch: dist < 90 ? .55 : .6 }); if (q.has('shot')) Object.assign(view, goal) }, home() { Object.assign(goal, home) },
  offset(x, y, s) { off.tx = x; off.ty = y; off.v = s ? 3 / s : 0; if (!s) { off.x = x; off.y = y } if (!started) { started = true; if (!q.has('dist')) { Object.assign(view, home); Object.assign(goal, home) } } },
  project(a) { const v = a.pin.position.clone().project(cam); return { x: (v.x + 1) / 2 * innerWidth, y: (1 - v.y) / 2 * innerHeight } },
  near(a, on) { for (const h of W.houses) if (Math.hypot(h.x - a.x, h.z - a.z) < 17) { tint(W.mesh[h.type], h.i, on ? '#FFD23A' : h.a); W.mesh[h.type].geometry.attributes.iA.needsUpdate = true } },
  mood(i, m) { moods[i] = m; for (const p of plates) if (p.fam === i) p.geometry = plate(i, m, 1.5).geometry; glass() }, homeOf: (i) => W.houses.find((h) => h.fam === i),
  evening(on) { eveGoal = on ? 1 : 0; if (q.has('shot')) eve = eveGoal; glass() }, done(a) { a.pin.visible = a.ring.visible = a.mesh.visible = false; ASKS.splice(ASKS.indexOf(a), 1) },
}
if (stage) document.getElementById('title').remove(); else startUI(town, q)
// drag to move, right drag to turn, wheel to zoom, WASD
let drag = null; const keys = new Set()
canvas.onpointerdown = (e) => { drag = { x: e.clientX, y: e.clientY, sx: e.clientX, sy: e.clientY, turn: e.button === 2 }; canvas.setPointerCapture(e.pointerId) }; canvas.oncontextmenu = (e) => e.preventDefault()
canvas.onpointermove = (e) => { if (!drag) return; const dx = e.clientX - drag.x, dy = e.clientY - drag.y, k = goal.dist * .0011; drag.x = e.clientX; drag.y = e.clientY; if (drag.turn) { goal.yaw = Math.max(-.9, Math.min(.9, goal.yaw - dx * .004)); goal.pitch = Math.max(.3, Math.min(1.2, goal.pitch + dy * .003)) } else { goal.x -= (dx * Math.cos(goal.yaw) + dy * Math.sin(goal.yaw)) * k; goal.z -= (dy * Math.cos(goal.yaw) - dx * Math.sin(goal.yaw)) * k * 1.4 } }
canvas.onpointerup = (e) => { if (drag && Math.hypot(e.clientX - drag.sx, e.clientY - drag.sy) < 6) { const a = ASKS.find((a) => { const s = town.project(a); return Math.hypot(s.x - e.clientX, s.y - e.clientY) < 46 || Math.hypot(s.x - e.clientX, s.y + 60 - e.clientY) < 34 }); if (a) town.onAsk(a) } drag = null }
canvas.addEventListener('wheel', (e) => { goal.dist = Math.max(38, Math.min(240, goal.dist * (1 + Math.sign(e.deltaY) * .09))); e.preventDefault() }, { passive: false }); addEventListener('keydown', (e) => keys.add(e.key.toLowerCase())); addEventListener('keyup', (e) => keys.delete(e.key.toLowerCase()))
const hemi = scene.children.find((o) => o.isHemisphereLight), puff = new THREE.Vector3()
let last = 0, clock = 0; const times = []; window.stats = () => ({ ms: times.reduce((a, b) => a + b, 0) / times.length, calls: renderer.info.render.calls, tris: renderer.info.render.triangles })
function frame(ms) {
  const time = ms / 1000, raw = time - last, dt = Math.min(.05, raw); last = time; clock += dt * town.speed; times.push(raw * 1000); if (times.length > 120) times.shift()
  const mv = goal.dist * dt * .55; if (keys.has('a')) goal.x -= mv; if (keys.has('d')) goal.x += mv; if (keys.has('w')) goal.z -= mv; if (keys.has('s')) goal.z += mv; goal.x = Math.max(-105, Math.min(100, goal.x)); goal.z = Math.max(-75, Math.min(30, goal.z))
  if (!stage) { for (const k of ['x', 'z', 'dist', 'yaw', 'pitch']) view[k] += (goal[k] - view[k]) * (1 - Math.exp(-dt * 3.2)); const o = off.v ? 1 - Math.exp(-dt * off.v * 1.4) : 1; off.x += (off.tx - off.x) * o; off.y += (off.ty - off.y) * o; if (Math.abs(off.x) > 1 || off.tx) cam.setViewOffset(innerWidth, innerHeight, -off.x, -off.y, innerWidth, innerHeight); else cam.clearViewOffset() }
  eve += (eveGoal - eve) * (1 - Math.exp(-dt * 2.5)); scene.background.copy(DAY.sky).lerp(NIGHT.sky, eve); scene.fog.color.copy(scene.background); sun.color.copy(DAY.sun).lerp(NIGHT.sun, eve); hemi.color.copy(DAY.amb).lerp(NIGHT.amb, eve); hemi.groundColor.copy(DAY.gr).lerp(NIGHT.gr, eve); sun.intensity = look.sunI * (1 - eve * .55); hemi.intensity = look.ambI * (1 - eve * .45); post.uniforms.eve.value = eve; post.uniforms.sky.value.copy(scene.background)
  walk(dt * town.speed, clock); if (!stage) { hop(clock); for (const m of W.smoke) { m.items.forEach((t, i) => { const u = (clock * .16 + t.k / 4 + t.h.x * .1) % 1; const c = Math.cos(t.h.ry), s = Math.sin(t.h.ry); t.x = t.h.x + 1.3 * c - 1.2 * s + u * 3; t.z = t.h.z - 1.3 * s - 1.2 * c; t.y = t.h.y + 7.6 + u * 6; t.s = .5 + Math.sin(u * 3.1) * 1.1; put(m, i, t) }); m.instanceMatrix.needsUpdate = true } W.boats.forEach((b, i) => { b.y = Math.sin(clock * .9 + i) * .12; const m = W.mesh[W.spots.ship.includes(b) ? 'ship' : 'boat']; put(m, m.items.indexOf(b), b); m.instanceMatrix.needsUpdate = true }) }
  place(); draw(); window.ready = (window.ready ?? 0) + 1; if (!q.has('shot') || window.ready < 4) requestAnimationFrame(frame)
}
requestAnimationFrame(frame)
