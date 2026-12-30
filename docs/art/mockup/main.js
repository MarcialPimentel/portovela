import * as THREE from 'three'
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js'
import townBin from '../models/town_kit.glb'
import blobBin from '../models/blob_body.glb'
import { markKit, material, many, put, tint, merge, rng, P } from './kit.js'
import { FAMILIES, LOOKS } from './looks.js'
import { buildWorld, height, DISTRICTS } from './world.js'
import { peopleShapes, SKIN, AGE } from './people.js'

const q = new URLSearchParams(location.search), look = LOOKS[q.get('look')] ?? LOOKS.fresco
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
const far = peopleShapes(null), near = peopleShapes(body), r = rng(3), walkers = {}, all = [], N = +(q.get('n') ?? 1000), PS = 1.25
for (let i = 0; i < N; i++) {
  const age = r() < .24 ? 'child' : r() < .2 ? 'elder' : r() < .5 ? 'man' : 'woman', l = W.lines[Math.floor(r() * W.lines.length)]
  const w = { age, l, d: r() * l.len, v: (r() < .5 ? -1 : 1) * (age === 'elder' ? .7 : 1.3) * (.8 + r() * .5), off: (r() - .5) * (l.w - .6), fam: Math.floor(r() * 6), s: AGE[age] * PS, x: 0, y: 0, z: 0, ph: r() * 6 }
  w.a = SKIN[Math.floor(r() * SKIN.length)]; w.b = FAMILIES[w.fam].c; (walkers[age] ??= []).push(w); all.push(w)
}
const pmat = material(), crowd = Object.entries(walkers).map(([age, list]) => many(scene, W.paint(far[age]), pmat, list))
const p = new THREE.Vector3(), t = new THREE.Vector3()
function walk(dt, time) {
  for (const m of crowd) { m.items.forEach((w, i) => { w.d += w.v * dt; if (w.d < 0 || w.d > w.l.len) { w.v *= -1; w.d = Math.max(0, Math.min(w.l.len, w.d)) } const u = w.d / w.l.len; w.l.curve.getPointAt(u, p); w.l.curve.getTangentAt(u, t); w.x = p.x - t.z * w.off; w.z = p.z + t.x * w.off; w.y = height(w.x, w.z) + Math.abs(Math.sin(time * 5 + w.ph)) * .12; w.ry = Math.atan2(t.x * w.v, t.z * w.v); put(m, i, w) }); m.instanceMatrix.needsUpdate = true }
}
walk(0, 0)

// ink lines, paper grain and edge wash, drawn over the picture
const rt = new THREE.WebGLRenderTarget(4, 4, { samples: 4, type: THREE.HalfFloatType }), nt = new THREE.WebGLRenderTarget(4, 4, { samples: 0, type: THREE.HalfFloatType }); nt.depthTexture = new THREE.DepthTexture(4, 4); const nm = new THREE.MeshNormalMaterial()
const post = new THREE.ShaderMaterial({ uniforms: { c: { value: rt.texture }, n: { value: nt.texture }, d: { value: nt.depthTexture }, px: { value: new THREE.Vector2() }, ink: { value: new THREE.Color(look.ink) }, sky: { value: new THREE.Color(look.sky) }, k: { value: new THREE.Vector4(look.line, look.grain, look.wash, look.vig) } },
  vertexShader: 'varying vec2 u; void main(){u=uv; gl_Position=vec4(position.xy,0.,1.);}',
  fragmentShader: `varying vec2 u; uniform sampler2D c,n,d; uniform vec2 px; uniform vec3 ink,sky; uniform vec4 k;
  float z(vec2 p){float v=texture2D(d,p).x; return 5.*900./(900.-v*895.);} float h(vec2 p){return fract(sin(dot(floor(p),vec2(12.99,78.23)))*43758.5);}
  void main(){ vec3 col=texture2D(c,u).rgb; float z0=z(u); vec2 a=vec2(px.x,0.),b=vec2(0.,px.y);
   float dz=abs(z(u+a)+z(u-a)-2.*z0)+abs(z(u+b)+z(u-b)-2.*z0); vec3 n0=texture2D(n,u).xyz; float dn=length(texture2D(n,u+a).xyz-n0)+length(texture2D(n,u+b).xyz-n0);
   float e=max(smoothstep(.35,1.2,dz),smoothstep(.35,.9,dn)*.7)*(1.-smoothstep(170.,330.,z0)*.8); col=mix(col,ink,e*k.x*.75);
   float g=h(gl_FragCoord.xy)*.5+h(gl_FragCoord.xy/3.)*.3+h(gl_FragCoord.xy/9.)*.2-.5; col*=1.+g*k.y*2.; vec2 v=u-.5; float r2=dot(v,v);
   col=mix(col,sky,k.z*smoothstep(.22,.55,r2)); col*=1.-k.w*smoothstep(.12,.6,r2); gl_FragColor=vec4(col,1.);
   #include <colorspace_fragment>
  }`, depthTest: false })
const quad = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), post); quad.frustumCulled = false; const qs = new THREE.Scene(); qs.add(quad)
function draw() {
  if (look.line) { scene.overrideMaterial = nm; renderer.shadowMap.autoUpdate = false; renderer.setRenderTarget(nt); renderer.render(scene, cam); scene.overrideMaterial = null; renderer.shadowMap.autoUpdate = true }
  renderer.setRenderTarget(rt); renderer.render(scene, cam); renderer.setRenderTarget(null); renderer.render(qs, cam)
}
const view = { x: 0, z: -14, dist: 215, yaw: 0, pitch: .72 }
const D = DISTRICTS.find((d) => d.id === q.get('view')); if (D) Object.assign(view, { x: D.x, z: D.z, dist: D.dist * 1.35, pitch: .66 })
for (const k of Object.keys(view)) if (q.has(k)) view[k] = +q.get(k)
function place() { const y = Math.max(0, height(view.x, view.z)); cam.position.set(view.x + Math.sin(view.yaw) * Math.cos(view.pitch) * view.dist, y + Math.sin(view.pitch) * view.dist, view.z + Math.cos(view.yaw) * Math.cos(view.pitch) * view.dist); cam.lookAt(view.x, y, view.z) }
function size() { const w = innerWidth, h = innerHeight, k = renderer.getPixelRatio(); renderer.setSize(w, h, false); cam.aspect = w / h; cam.updateProjectionMatrix(); rt.setSize(w * k, h * k); nt.setSize(w * k, h * k); post.uniforms.px.value.set(1 / (w * k), 1 / (h * k)) }
addEventListener('resize', size); size()
let last = 0; function frame(ms) { const time = ms / 1000, dt = Math.min(.05, time - last); last = time; walk(dt, time); place(); draw(); window.ready = (window.ready ?? 0) + 1; if (!q.has('shot') || window.ready < 3) requestAnimationFrame(frame) }
requestAnimationFrame(frame)
