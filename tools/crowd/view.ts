// The crowd test's picture: plain shapes at the real triangle counts, with the art direction's ink lines on.
import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { BUILDINGS, BUSY, chance, DRAG, KINDS, SIZE, STEP, Town } from './town.ts';

const ask = new URLSearchParams(location.search), people = Number(ask.get('people') ?? 1000), speed = Number(ask.get('speed') ?? 3);
const town = new Town(people), rnd = chance(7);
const renderer = new THREE.WebGLRenderer({ antialias: false, powerPreference: 'high-performance' });
renderer.setPixelRatio(1); renderer.setSize(innerWidth, innerHeight); document.body.append(renderer.domElement);
renderer.info.autoReset = false;
renderer.shadowMap.enabled = true; renderer.shadowMap.autoUpdate = false;
const scene = new THREE.Scene(), cam = new THREE.PerspectiveCamera(38, innerWidth / innerHeight, 1, 900);
scene.background = new THREE.Color('#cfe3f3');
const sun = new THREE.DirectionalLight('#fff4dc', 2.4); sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048); sun.shadow.normalBias = 0.2;
Object.assign(sun.shadow.camera, { left: -90, right: 90, top: 90, bottom: -90, near: 1, far: 300 });
scene.add(sun, sun.target, new THREE.HemisphereLight('#dcecff', '#b9a37c', 1.6));

const paint = (g: THREE.BufferGeometry, hex: string, family = 0) => {
  const out = g.index ? g.toNonIndexed() : g, n = out.attributes.position.count, c = new THREE.Color(hex), col = new Float32Array(n * 3);
  for (let i = 0; i < n; i++) c.toArray(col, i * 3);
  out.setAttribute('color', new THREE.BufferAttribute(col, 3));
  out.setAttribute('part', new THREE.BufferAttribute(new Float32Array(n).fill(family), 1));
  out.deleteAttribute('uv');
  return out;
};
const box = (w: number, h: number, d: number, x: number, y: number, z: number) => new THREE.BoxGeometry(w, h, d).translate(x, y, z);

// ground: streets are one texture, so drawing a path changes a few pixels and builds no shapes
const dots = new Uint8Array(SIZE * SIZE * 4), map = new THREE.DataTexture(dots, SIZE, SIZE);
map.colorSpace = THREE.SRGBColorSpace; map.magFilter = THREE.NearestFilter;
const GRASS = [168, 190, 120, 255], DIRT = [205, 176, 130, 255], STONE = [226, 218, 200, 255];
function paintGround(t: number) { const s = town.ways.slot[t]; dots.set(s < 0 ? GRASS : town.ways.paved[s] ? STONE : DIRT, t * 4); map.needsUpdate = true; }
for (let t = 0; t < SIZE * SIZE; t++) paintGround(t);
const flat = new THREE.PlaneGeometry(SIZE, SIZE).rotateX(-Math.PI / 2), corner = flat.attributes.uv as THREE.BufferAttribute;
for (let i = 0; i < 4; i++) corner.setY(i, 1 - corner.getY(i)); // so row 0 of the texture is z = 0
const ground = new THREE.Mesh(flat, new THREE.MeshLambertMaterial({ map }));
ground.position.set(SIZE / 2 - 0.5, 0, SIZE / 2 - 0.5); ground.receiveShadow = true; scene.add(ground);

// buildings: 40 kinds of about 1,000 triangles, solid parts in one batch and glass in another
const solid = new THREE.BatchedMesh(BUILDINGS, 2_000_000, 0, new THREE.MeshLambertMaterial({ vertexColors: true }));
const glass = new THREE.BatchedMesh(BUILDINGS, 400_000, 0, new THREE.MeshLambertMaterial({ vertexColors: true, emissive: '#223' }));
solid.castShadow = solid.receiveShadow = true;
const kinds = Array.from({ length: KINDS }, (_, k) => {
  const h = 1.6 + (k % 5) * 0.7, walls = [paint(box(2.4, h, 2.4, 0, h / 2, 0), k % 3 ? '#fbf6e8' : '#f1dfb4')], panes: THREE.BufferGeometry[] = [];
  walls.push(paint(new THREE.ConeGeometry(2, 1, 4).rotateY(Math.PI / 4).translate(0, h + 0.5, 0), '#c4623a'));
  for (let side = 0; side < 4; side++) for (let i = 0; i < 6; i++) {
    const turn = (g: THREE.BufferGeometry) => g.rotateY((side * Math.PI) / 2), x = -0.8 + (i % 3) * 0.8, y = 0.6 + Math.floor(i / 3) * (h / 2);
    walls.push(paint(turn(box(0.12, 0.5, 0.06, x - 0.2, y, 1.23)), '#1e5fbf'), paint(turn(box(0.12, 0.5, 0.06, x + 0.2, y, 1.23)), '#1e5fbf'), paint(turn(box(0.4, 0.05, 0.1, x, y - 0.28, 1.24)), '#d9a47c'));
    panes.push(paint(turn(box(0.26, 0.46, 0.04, x, y, 1.21)), '#4a5d92'));
  }
  return [solid.addGeometry(mergeGeometries(walls)), glass.addGeometry(mergeGeometries(panes))];
});
const place = new THREE.Matrix4();
for (const b of town.buildings) {
  place.makeRotationY((-b.turn * Math.PI) / 2).setPosition(b.x, 0, b.z);
  solid.setMatrixAt(solid.addInstance(kinds[b.kind][0]), place);
  glass.setMatrixAt(glass.addInstance(kinds[b.kind][1]), place);
}
scene.add(solid, glass);
const tree = new THREE.InstancedMesh(mergeGeometries([paint(new THREE.CylinderGeometry(0.1, 0.14, 0.8, 6).translate(0, 0.4, 0), '#8a6a44'), paint(new THREE.IcosahedronGeometry(0.7, 1).translate(0, 1.3, 0), '#6fa05a')]), new THREE.MeshLambertMaterial({ vertexColors: true }), 800);
for (let i = 0; i < 800; i++) {
  let x = 0, z = 0;
  do { x = Math.floor(rnd() * SIZE); z = Math.floor(rnd() * SIZE); } while (town.ways.slot[z * SIZE + x] >= 0);
  tree.setMatrixAt(i, place.makeScale(1, 0.8 + rnd() * 0.5, 1).setPosition(x, 0, z));
}
tree.castShadow = true; scene.add(tree);

// people: three bodies, one batch each. The graphics card moves arms and legs from a few numbers per person.
const FAMILY = ['#c2283c', '#23723a', '#74409c', '#1e5fbf', '#2e2f38', '#de9a0b'].map((c) => new THREE.Color(c));
function body(round: number, limbs: number) {
  const parts = [
    paint(new THREE.SphereGeometry(0.2, round, Math.ceil(round * 0.7)).scale(1, 1.25, 1).translate(0, 0.42, 0), '#ffffff'),
    paint(new THREE.SphereGeometry(0.13, round, Math.ceil(round * 0.6)).translate(0, 0.78, 0), '#e8b48c'),
  ];
  if (limbs) parts.push(
    paint(new THREE.CylinderGeometry(0.17, 0.17, 0.03, round).translate(0, 0.86, 0), '#f3e9d2'), paint(new THREE.SphereGeometry(0.09, round, Math.ceil(round / 3)).translate(0, 0.9, 0), '#f3e9d2'),
    paint(new THREE.CapsuleGeometry(0.05, 0.16, 2, limbs).translate(-0.08, 0.13, 0), '#6b4a34', 1), paint(new THREE.CapsuleGeometry(0.05, 0.16, 2, limbs).translate(0.08, 0.13, 0), '#6b4a34', 2),
    paint(new THREE.CapsuleGeometry(0.04, 0.2, 2, limbs).translate(-0.24, 0.45, 0), '#e8b48c', 3), paint(new THREE.CapsuleGeometry(0.04, 0.2, 2, limbs).translate(0.24, 0.45, 0), '#e8b48c', 4),
    paint(box(0.2, 0.16, 0.16, 0, 0.5, 0.27), '#d9a47c', 5));
  return mergeGeometries(parts);
}
const crowdCode = `
attribute vec4 who; attribute vec4 how; attribute float part;
vec3 bend(vec3 p) {
  float size = how.z, act = how.x, s = sin(who.w), hip = 0.24;
  if (part > 4.5) p *= act == 2. ? 1. : 0.;
  float a = 0.; vec2 at = vec2(hip, 0.);
  if (part > .5 && part < 2.5) a = (part < 1.5 ? s : -s) * .7;
  if (part > 2.5 && part < 4.5) { at.x = .58; a = act == 2. ? -1.3 : (part < 3.5 ? -s : s) * (act == 3. ? 1.4 : .6); if (act == 4. && part > 3.5) a = 2.8 + s * .3; }
  float c = cos(a), n = sin(a); vec2 q = p.yz - at; if (a != 0.) p.yz = at + vec2(q.x * c - q.y * n, q.x * n + q.y * c);
  p.y += abs(s) * .03; p *= size;
  float fc = cos(who.z), fs = sin(who.z); p.xz = vec2(p.x * fc + p.z * fs, -p.x * fs + p.z * fc);
  return p;
}`;
function forCrowd<M extends THREE.Material>(m: M) {
  m.onBeforeCompile = (s) => {
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>' + crowdCode)
      .replace('#include <beginnormal_vertex>', 'vec3 objectNormal = bend(normal + vec3(0., .5, 0.)) - bend(vec3(0., .5, 0.));')
      .replace('#include <begin_vertex>', 'vec3 transformed = bend(position) + vec3(who.x, 0., who.y);')
      .replace('#include <color_vertex>', '#include <color_vertex>\n#ifdef USE_COLOR\nif (color.r > .99 && color.g > .99 && color.b > .99) vColor.rgb = mix(vec3(.96,.93,.84), family, how.y);\n#endif');
    s.vertexShader = s.vertexShader.replace('#include <common>', 'attribute vec3 family;\n#include <common>');
  };
  return m;
}
const paper = forCrowd(new THREE.MeshLambertMaterial({ vertexColors: true })), inkPaper = forCrowd(new THREE.MeshNormalMaterial());
const levels = [body(22, 8), body(12, 5), body(6, 0)].map((shape) => {
  const g = new THREE.InstancedBufferGeometry().copy(shape as THREE.InstancedBufferGeometry), attr = (k: number) => new THREE.InstancedBufferAttribute(new Float32Array(people * k), k).setUsage(THREE.DynamicDrawUsage);
  const who = attr(4), how = attr(4), family = attr(3);
  g.setAttribute('who', who).setAttribute('how', how).setAttribute('family', family);
  const mesh = new THREE.Mesh(g, paper); mesh.frustumCulled = false; mesh.receiveShadow = true; scene.add(mesh);
  return { g, who, how, family, n: 0, triangles: shape.attributes.position.count / 3 };
});
const discs = new THREE.InstancedMesh(new THREE.CircleGeometry(0.24, 10).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: '#1f3f86', transparent: true, opacity: 0.22, depthWrite: false }), people);
discs.frustumCulled = false; scene.add(discs);
const discAt = discs.instanceMatrix.array as Float32Array;
for (let i = 0; i < people; i++) { discAt[i * 16] = discAt[i * 16 + 5] = discAt[i * 16 + 10] = discAt[i * 16 + 15] = 1; discAt[i * 16 + 13] = 0.03; }

let look: View = 'city';
// 'crowded' always draws everyone, 100 near and 400 middle, however far away they are: heavier than a real view
const NEAR = 26, MIDDLE = 75, view = new THREE.Frustum(), eye = new THREE.Matrix4(), ball = new THREE.Sphere(new THREE.Vector3(), 0.7);
const facing = new Float32Array(people), stride = new Float32Array(people);
function drawPeople(part: number, dt: number) {
  view.setFromProjectionMatrix(eye.multiplyMatrices(cam.projectionMatrix, cam.matrixWorldInverse));
  for (const l of levels) l.n = 0;
  let shown = 0;
  for (let i = 0; i < people; i++) {
    const dx = town.x[i] - town.px[i], dz = town.z[i] - town.pz[i], x = town.px[i] + dx * part, z = town.pz[i] + dz * part, act = town.act[i];
    if (dx || dz) facing[i] = Math.atan2(dx, dz);
    stride[i] += dt * (act === 0 ? 0 : 9 * speed);
    ball.center.set(x, 0.4, z);
    if (look !== 'crowded' && !view.intersectsSphere(ball)) continue;
    const far = look === 'crowded' ? 0 : cam.position.distanceTo(ball.center), l = levels[far < NEAR && levels[0].n < 100 ? 0 : far < MIDDLE && levels[1].n < 400 ? 1 : 2], k = l.n++;
    l.who.array[k * 4] = x; l.who.array[k * 4 + 1] = z; l.who.array[k * 4 + 2] = facing[i]; l.who.array[k * 4 + 3] = stride[i];
    l.how.array[k * 4] = act; l.how.array[k * 4 + 1] = town.family[i] < 6 ? 1 : 0; l.how.array[k * 4 + 2] = [0.65, 1, 1, 0.9][town.age[i]];
    FAMILY[town.family[i] % 6].toArray(l.family.array, k * 3);
    discAt[shown * 16 + 12] = x; discAt[shown++ * 16 + 14] = z;
  }
  for (const l of levels) {
    l.g.instanceCount = l.n;
    for (const [a, k] of [[l.who, 4], [l.how, 4], [l.family, 3]] as const) { a.clearUpdateRanges(); a.addUpdateRange(0, l.n * k); a.needsUpdate = true; }
  }
  discs.count = shown; discs.instanceMatrix.clearUpdateRanges(); discs.instanceMatrix.addUpdateRange(0, shown * 16); discs.instanceMatrix.needsUpdate = true;
}

// ink lines: the town is drawn a second time as directions and depth, and lines go where those jump
const colour = new THREE.WebGLRenderTarget(4, 4, { samples: 4, type: THREE.HalfFloatType }), shape = new THREE.WebGLRenderTarget(4, 4, { type: THREE.HalfFloatType });
shape.depthTexture = new THREE.DepthTexture(4, 4);
const inkPlain = new THREE.MeshNormalMaterial(), inked = scene.children.filter((o): o is THREE.Mesh => o instanceof THREE.Mesh && o !== discs).map((mesh) => ({ mesh, was: mesh.material, ink: mesh.material === paper ? inkPaper : inkPlain.clone() }));
const post = new THREE.ShaderMaterial({
  uniforms: { c: { value: colour.texture }, n: { value: shape.texture }, d: { value: shape.depthTexture }, px: { value: new THREE.Vector2() } }, depthTest: false,
  vertexShader: 'varying vec2 u; void main(){ u = uv; gl_Position = vec4(position.xy, 0., 1.); }',
  fragmentShader: `varying vec2 u; uniform sampler2D c,n,d; uniform vec2 px;
  float z(vec2 p){ float v = texture2D(d,p).r; return 900./(900. - v*899.); }
  void main(){ vec2 a=vec2(px.x,0.), b=vec2(0.,px.y); float z0=z(u), dz=(abs(z(u+a)+z(u-a)-2.*z0)+abs(z(u+b)+z(u-b)-2.*z0))/z0*40.;
  vec3 n0=texture2D(n,u).xyz; float dn=length(texture2D(n,u+a).xyz-n0)+length(texture2D(n,u+b).xyz-n0);
  float e=max(smoothstep(.35,1.2,dz),smoothstep(.35,.9,dn)*.7)*(1.-smoothstep(170.,330.,z0)*.8);
  gl_FragColor=vec4(mix(texture2D(c,u).rgb,vec3(.014,.05,.24),e*.75),1.); #include <colorspace_fragment>
  }`.replace(' #include', '\n#include'),
});
const sheet = new THREE.Scene(); { const m = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), post); m.frustumCulled = false; sheet.add(m); }
function resize() {
  renderer.setSize(innerWidth, innerHeight); cam.aspect = innerWidth / innerHeight; cam.updateProjectionMatrix();
  colour.setSize(innerWidth, innerHeight); shape.setSize(innerWidth, innerHeight); post.uniforms.px.value.set(1 / innerWidth, 1 / innerHeight);
}
addEventListener('resize', resize); resize();
function draw() {
  renderer.info.reset();
  discs.visible = false;
  for (const o of inked) o.mesh.material = o.ink;
  renderer.setRenderTarget(shape); renderer.render(scene, cam);
  for (const o of inked) o.mesh.material = o.was;
  discs.visible = true;
  renderer.setRenderTarget(colour); renderer.render(scene, cam);
  renderer.setRenderTarget(null); renderer.render(sheet, cam);
}

// the three views, each moving slowly the way a player looks around
const VIEWS = { city: [285, 0.02], district: [75, 0.05], street: [20, 0.08], crowded: [75, 0.05] } as const;
export type View = keyof typeof VIEWS;
let swing = 0;
const shadeAt = new THREE.Vector3(1e9, 0, 0), centre = new THREE.Vector3();
function moveCamera(dt: number) {
  const [far, pace] = VIEWS[look]; swing += dt * pace;
  const roam = look === 'city' ? 0 : look === 'street' ? 45 : 30;
  centre.set(128 + Math.sin(swing) * roam, 0, 128 + Math.cos(swing * 0.7) * roam);
  cam.position.set(centre.x + Math.sin(swing) * far * 0.7, far * 0.72, centre.z + Math.cos(swing) * far * 0.7);
  cam.lookAt(centre); cam.updateMatrixWorld();
  if (centre.distanceTo(shadeAt) > 20) {
    shadeAt.copy(centre); sun.target.position.copy(centre); sun.position.copy(centre).add(new THREE.Vector3(60, 110, 40)); renderer.shadowMap.needsUpdate = true;
  }
}

// graphics card time, where the browser can tell us
const gl = renderer.getContext() as WebGL2RenderingContext, timer = gl.getExtension('EXT_disjoint_timer_query_webgl2'), waiting: WebGLQuery[] = [];
let lastCpu = 0;
let note: null | { slow: { frame: number; gap: number; before: number; heap: number }[]; cpu: number[]; gpu: number[]; gap: number[]; draws: number; triangles: number } = null, last = 0, owed = 0, each: null | (() => void) = null;
function frame(now: number) {
  requestAnimationFrame(frame);
  const gap = last ? now - last : 16, start = performance.now(); last = now;
  const dt = Math.min(gap / 1000, 0.1);
  each?.();
  owed = Math.min(owed + dt * speed, 0.6); // if the computer can't keep up, town time slows down
  while (owed >= STEP) { town.step(); owed -= STEP; }
  moveCamera(dt); drawPeople(owed / STEP, dt);
  const query = timer && waiting.length < 8 ? gl.createQuery() : null;
  if (query) gl.beginQuery(timer.TIME_ELAPSED_EXT, query);
  draw();
  if (query) { gl.endQuery(timer.TIME_ELAPSED_EXT); waiting.push(query); }
  const cpu = performance.now() - start;
  while (waiting.length && gl.getQueryParameter(waiting[0], gl.QUERY_RESULT_AVAILABLE)) {
    const q = waiting.shift()!; if (!gl.getParameter(timer.GPU_DISJOINT_EXT)) note?.gpu.push(gl.getQueryParameter(q, gl.QUERY_RESULT) / 1e6); gl.deleteQuery(q);
  }
  if (note) { if (gap > 34) note.slow.push({ frame: note.gap.length, gap, before: lastCpu, heap: (performance as unknown as { memory?: { usedJSHeapSize: number } }).memory?.usedJSHeapSize ?? 0 }); note.cpu.push(cpu); note.gap.push(gap); note.draws = Math.max(note.draws, renderer.info.render.calls); note.triangles = Math.max(note.triangles, renderer.info.render.triangles); }
  lastCpu = cpu;
}
requestAnimationFrame(frame);

const wait = (s: number) => new Promise((r) => setTimeout(r, s * 1000));
const at = (l: number[], share: number) => { const s = [...l].sort((a, b) => a - b); return s.length ? s[Math.min(s.length - 1, Math.floor(s.length * share))] : null; };
function begin() { note = { slow: [], cpu: [], gpu: [], gap: [], draws: 0, triangles: 0 }; }
function end() {
  const n = note!; note = null;
  const time = n.gap.reduce((a, b) => a + b, 0);
  return { fps: (n.gap.length / time) * 1000, cpu: at(n.cpu, 0.5), cpu99: at(n.cpu, 0.99), gpu: at(n.gpu, 0.5), gpu99: at(n.gpu, 0.99), worst: at(n.gap, 1), over50: n.gap.filter((g) => g > 50).length, frames: n.gap.length, draws: n.draws, triangles: n.triangles, shown: levels.map((l) => l.n), lost: town.lost(), slow: n.slow.slice(0, 20) };
}
async function measure(which: View, warm: number, seconds: number) { look = which; await wait(warm); begin(); await wait(seconds); return end(); }

/** Test 3: draw a 30-tile street through the centre and pull it up, ten times. Then pull up a busy street and lay it again, ten times. */
async function drag() {
  look = 'district'; await wait(3); begin();
  let lost = 0, slowest = 0, longest = 0, moved = 0;
  for (let i = 0; i < 40; i++) {
    const street = i < 20 ? DRAG : BUSY, lay = i < 20 ? i % 2 === 0 : i % 2 === 1;
    await new Promise<void>((done) => {
      let k = 0, laid = 0;
      each = () => {
        if (k < street.length) { if (lay) town.addStreet(street[k]); else moved += town.removeStreet(street[k]); paintGround(street[k]); k++; if (k === street.length) laid = performance.now(); }
        else if (town.ways.fresh()) { slowest = Math.max(slowest, performance.now() - laid); each = null; done(); }
        lost = Math.max(lost, town.lost()); for (let p = 0; p < people; p++) if (town.stuck[p] > longest) longest = town.stuck[p];
      };
    });
  }
  return { ...end(), lost, moved, replanned: slowest / 1000, stuckSeconds: (longest * STEP) / speed };
}
const crowdTest = { measure, drag, triangles: levels.map((l) => l.triangles), timer: !!timer, card: (() => { const e = gl.getExtension('WEBGL_debug_renderer_info'); return e ? gl.getParameter(e.UNMASKED_RENDERER_WEBGL) : '' })() };
declare global { interface Window { crowdTest: typeof crowdTest } }
window.crowdTest = crowdTest;
