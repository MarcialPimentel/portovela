// The 3D village. It reads the town and never changes it.
import * as THREE from 'three';
import { FAMILIES, type FamilyId } from '../data/families.ts';
import { estateOf } from '../sim/estates.ts';
import { side } from '../sim/feelings.ts';
import { at, cache, centre, tx, tz, W, type Building, type Person, type Town } from '../sim/state.ts';
import { doors } from '../sim/ways.ts';
import { PAINT as P } from '../theme.ts';
import { SIGNS } from '../ui/signs.ts';
import { shape } from './buildings.ts';
import { Crowd } from './crowd.ts';
import { ball, merge, tube } from './shapes.ts';

const EDGE = 26, DOT = 14; // tiles painted past the village's land, and dots for each tile
const noise = (x: number, z: number) => { const s = Math.sin(x * 127.1 + z * 311.7) * 43758.5; return s - Math.floor(s); };
export type Hint = { tiles: number[]; colour: string }[];

export class Scene {
  readonly renderer = new THREE.WebGLRenderer({ antialias: false, powerPreference: 'high-performance' });
  readonly cam = new THREE.PerspectiveCamera(36, 1, 1, 400);
  readonly look = { x: 127, z: 134, dist: 26, yaw: 0.35, pitch: 0.85 };
  readonly goal = { ...this.look };
  readonly crowd = new Crowd();
  private town!: Town;
  private scene = new THREE.Scene();
  private sun = new THREE.DirectionalLight('#fff9ea', 2.1);
  private paper = document.createElement('canvas');
  private land?: THREE.Mesh<THREE.PlaneGeometry, THREE.MeshLambertMaterial>;
  private trees?: THREE.InstancedMesh; private rocks?: THREE.InstancedMesh;
  private solid = new THREE.MeshLambertMaterial({ vertexColors: true });
  private lit = new THREE.MeshBasicMaterial({ color: P.dark }); private unlit = new THREE.MeshBasicMaterial({ color: P.dark });
  private built = new Map<number, { key: string; group: THREE.Group; sign?: THREE.Sprite; born: number }>();
  private signs = new Map<string, THREE.Texture>();
  private hints = new THREE.InstancedMesh(new THREE.PlaneGeometry(0.92, 0.92).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ transparent: true, opacity: 0.75, depthWrite: false }), 1200);
  private ring = new THREE.Mesh(new THREE.RingGeometry(0.42, 0.55, 28).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: P.lemon, transparent: true, depthWrite: false }));
  private boats: { mesh: THREE.Group; t: number; out: boolean }[] = [];
  private puffs: { mesh: THREE.Mesh; t: number }[] = [];
  private water = new THREE.ShaderMaterial({
    uniforms: { t: { value: 0 }, a: { value: new THREE.Color(P.shallow) }, b: { value: new THREE.Color(P.deep) }, shore: { value: 141 } },
    vertexShader: 'varying vec2 u; void main(){ vec4 p = modelMatrix*vec4(position,1.); u = p.xz; gl_Position = projectionMatrix*viewMatrix*p; }',
    fragmentShader: `varying vec2 u; uniform float t, shore; uniform vec3 a, b;
      float h(vec2 p){ return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5); }
      void main(){ float d = smoothstep(0.,26.,u.y-shore); vec3 c = mix(a,b,d);
        vec2 q = vec2(u.x*.22+t*.05, u.y*.9); vec2 i = floor(q); float k = h(i); vec2 f = fract(q);
        float line = smoothstep(.12,.0,abs(f.y-.5+sin(f.x*6.28+k*6.)*.13))*step(.5,k)*smoothstep(0.,.25,f.x)*smoothstep(1.,.6,f.x);
        gl_FragColor = vec4(mix(c, k>.76?vec3(1.):b*.7, line*.55),1.); #include <colorspace_fragment>
      }`.replace('#include', '\n#include'),
  });
  private colour = new THREE.WebGLRenderTarget(4, 4, { samples: 4, type: THREE.HalfFloatType });
  private normals = new THREE.WebGLRenderTarget(4, 4, { type: THREE.HalfFloatType });
  private plain = new THREE.MeshNormalMaterial();
  private post = new THREE.ShaderMaterial({
    depthTest: false, uniforms: { c: { value: null }, n: { value: null }, d: { value: null }, px: { value: new THREE.Vector2() }, dusk: { value: 0 } },
    vertexShader: 'varying vec2 u; void main(){ u = uv; gl_Position = vec4(position.xy, 0., 1.); }',
    fragmentShader: `varying vec2 u; uniform sampler2D c,n,d; uniform vec2 px; uniform float dusk;
      float z(vec2 p){ float v = texture2D(d,p).r; return 400./(400. - v*399.); }
      void main(){ vec2 a=vec2(px.x,0.), b=vec2(0.,px.y); float z0=z(u), dz=(abs(z(u+a)+z(u-a)-2.*z0)+abs(z(u+b)+z(u-b)-2.*z0))/z0*40.;
        vec3 n0=texture2D(n,u).xyz; float dn=length(texture2D(n,u+a).xyz-n0)+length(texture2D(n,u+b).xyz-n0);
        float e=max(smoothstep(.35,1.2,dz),smoothstep(.35,.9,dn)*.7)*(1.-smoothstep(70.,170.,z0)*.8);
        vec3 k = texture2D(c,u).rgb; k = mix(k, vec3(.014,.05,.24), e*.75); k = mix(k, k*vec3(.34,.42,.86), dusk);
        gl_FragColor=vec4(k,1.); #include <colorspace_fragment>
      }`.replace('#include', '\n#include'),
  });
  private sheet = new THREE.Scene();
  private dirtyLand = true; private shade = new THREE.Vector3(1e9, 0, 0); private clock = 0; private painted = '';

  constructor(holder: HTMLElement) {
    holder.append(this.renderer.domElement);
    this.renderer.shadowMap.enabled = true; this.renderer.shadowMap.autoUpdate = false;
    this.scene.background = new THREE.Color(P.sky);
    this.scene.fog = new THREE.Fog(P.sky, 90, 190);
    this.normals.depthTexture = new THREE.DepthTexture(4, 4);
    Object.assign(this.sun.shadow.camera, { left: -46, right: 46, top: 46, bottom: -46, near: 1, far: 200 });
    this.sun.castShadow = true; this.sun.shadow.mapSize.set(2048, 2048); this.sun.shadow.normalBias = 0.12;
    const sky = new THREE.HemisphereLight('#f4f8ff', '#ebdcbe', 1.9);
    this.sun.layers.enableAll(); sky.layers.enableAll();
    const sea = new THREE.Mesh(new THREE.PlaneGeometry(420, 260).rotateX(-Math.PI / 2), this.water);
    sea.position.set(128, -0.12, 190);
    this.crowd.mesh.layers.set(1); this.crowd.discs.layers.set(2); this.hints.layers.set(2); this.ring.layers.set(2);
    this.hints.frustumCulled = false; this.hints.count = 0; this.ring.visible = false;
    this.scene.add(this.sun, this.sun.target, sky, sea, this.crowd.mesh, this.crowd.discs, this.hints, this.ring);
    const quad = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), this.post); quad.frustumCulled = false; this.sheet.add(quad);
    const u = this.post.uniforms; u.c.value = this.colour.texture; u.n.value = this.normals.texture; u.d.value = this.normals.depthTexture;
    addEventListener('resize', () => this.resize()); this.resize();
  }
  resize() {
    const r = Math.min(devicePixelRatio || 1, 1.5), w = Math.max(1, Math.round(innerWidth * r)), h = Math.max(1, Math.round(innerHeight * r));
    this.renderer.setPixelRatio(r); this.renderer.setSize(innerWidth, innerHeight);
    this.colour.setSize(w, h); this.normals.setSize(w, h); this.post.uniforms.px.value.set(r / w, r / h);
    this.cam.aspect = innerWidth / innerHeight; this.cam.updateProjectionMatrix();
  }
  show(w: Town) {
    this.town = w; this.painted = '';
    for (const b of this.built.values()) this.scene.remove(b.group);
    this.built.clear();
    if (this.land) this.scene.remove(this.land);
    const { x, z, w: a, h } = w.land;
    this.paper.width = (a + EDGE * 2) * DOT; this.paper.height = (h + EDGE) * DOT;
    const map = new THREE.CanvasTexture(this.paper); map.colorSpace = THREE.SRGBColorSpace; map.anisotropy = 4;
    this.land = new THREE.Mesh(new THREE.PlaneGeometry(a + EDGE * 2, h + EDGE).rotateX(-Math.PI / 2), new THREE.MeshLambertMaterial({ map, alphaTest: 0.5 }));
    this.land.position.set(x + a / 2 - 0.5, 0, z + (h - EDGE) / 2 - 0.5); this.land.receiveShadow = true;
    this.scene.add(this.land);
    this.dirtyLand = true;
  }
  /** What the ground is, carried on past the village's own land */
  private kind(x: number, z: number) {
    const l = this.town.land, i = x - l.x, j = z - l.z;
    if (i >= 0 && i < l.w && j >= 0 && j < l.h) return l.rows[j][i];
    const g = l.rows[Math.max(0, Math.min(l.h - 1, j))][Math.max(0, Math.min(l.w - 1, i))];
    if (g === '~' || g === '.') return g;
    return noise(x, z) > 0.62 - Math.min(0.25, Math.max(-i, i - l.w, -j) * 0.02) ? 'T' : ',';
  }
  private paintLand() {
    const w = this.town, g = this.paper.getContext('2d')!, l = w.land, x0 = l.x - EDGE, z0 = l.z - EDGE, nx = l.w + EDGE * 2, nz = l.h + EDGE;
    g.setTransform(DOT, 0, 0, DOT, 0, 0); g.clearRect(0, 0, nx, nz);
    const blob = (x: number, z: number, r: number, c: string) => { g.fillStyle = c; g.beginPath(); g.arc(x, z, r, 0, 7); g.fill(); };
    for (let j = 0; j < nz; j++) for (let i = 0; i < nx; i++) if (this.kind(x0 + i, z0 + j) !== '~') blob(i + 0.5, j + 0.5, 0.95, P.sand);
    for (let j = 0; j < nz; j++) for (let i = 0; i < nx; i++) { const k = this.kind(x0 + i, z0 + j); if (k !== '~' && k !== '.') blob(i + 0.5, j + 0.5, 0.92, P.grass); }
    for (let j = 0; j < nz; j++) for (let i = 0; i < nx; i++) {
      const k = this.kind(x0 + i, z0 + j), r = noise(x0 + i, z0 + j);
      if (k === 'T') blob(i + 0.5, j + 0.5, 0.75, P.grass2);
      else if (k === 'R' || k === 'O') blob(i + 0.5, j + 0.5, 0.8, k === 'R' ? '#efe2c2' : '#d3dae0');
      else if (k === ',' && r > 0.6) { g.strokeStyle = P.grass2; g.lineWidth = 0.09; g.beginPath(); g.arc(i + r, j + 0.5, 0.35, 3.6, 5.6); g.stroke(); }
    }
    for (const b of w.buildings) {
      if (b.kind === 'home') { const c = centre(b); blob(c.x - x0 + 0.5, c.z - z0 + 0.5, 1.25, P.yard); }
      if (b.kind === 'block') { const x = tx(b.tile) - x0, z = tz(b.tile) - z0; g.fillStyle = P.yard; g.fillRect(x, z, 5, 5); g.fillStyle = P.garden; g.fillRect(x + 2.1, z, 0.8, 5); g.fillRect(x, z + 2.1, 5, 0.8); } // blocks side by side share the green
      for (const t of b.garden) { const x = tx(t) - x0, z = tz(t) - z0; g.fillStyle = P.garden; g.fillRect(x + 0.06, z + 0.06, 0.88, 0.88); g.fillStyle = '#6f9a50'; for (let k = 0; k < 3; k++) g.fillRect(x + 0.14, z + 0.18 + k * 0.27, 0.72, 0.1); g.fillStyle = noise(tx(t), tz(t)) > 0.5 ? P.lemon : '#d9584a'; g.fillRect(x + 0.3, z + 0.17, 0.12, 0.12); g.fillRect(x + 0.62, z + 0.44, 0.12, 0.12); }
    }
    // streets: round joints and links between neighbours, edge first so it reads as one drawn line
    const tiles = Object.keys(w.streets).map(Number);
    for (const [wide, dirt, paved] of [[1.02, P.dirtEdge, P.pavedEdge], [0.86, P.dirt, P.paved]] as const) for (const t of tiles.sort((a, b) => w.streets[a] - w.streets[b])) {
      const x = tx(t) - x0 + 0.5, z = tz(t) - z0 + 0.5; g.strokeStyle = g.fillStyle = w.streets[t] === 2 ? paved : dirt; g.lineWidth = wide; g.lineCap = 'round';
      g.beginPath(); g.arc(x, z, wide / 2, 0, 7); g.fill();
      for (const [n, dx, dz] of [[1, 0.5, 0], [-1, -0.5, 0], [W, 0, 0.5], [-W, 0, -0.5]]) if (w.streets[t + n]) { g.lineCap = 'butt'; g.beginPath(); g.moveTo(x, z); g.lineTo(x + dx, z + dz); g.stroke(); }
    }
    for (const t of tiles) if (w.streets[t] === 2) { const x = tx(t) - x0, z = tz(t) - z0; g.strokeStyle = P.pavedEdge; g.lineWidth = 0.05; g.beginPath(); g.moveTo(x + 0.5, z + 0.12); g.lineTo(x + 0.88, z + 0.5); g.lineTo(x + 0.5, z + 0.88); g.lineTo(x + 0.12, z + 0.5); g.closePath(); g.stroke(); }
    this.land!.material.map!.needsUpdate = true;
    this.plant(x0, z0, nx, nz);
  }
  private plant(x0: number, z0: number, nx: number, nz: number) {
    const w = this.town, c = cache(w), woods: number[][] = [], stones: number[][] = [];
    for (let z = z0; z < z0 + nz; z++) for (let x = x0; x < x0 + nx; x++) {
      const k = this.kind(x, z), t = at(x, z), r = noise(x, z);
      if (w.streets[t] || c.room[t]) continue;
      if (k === 'T') woods.push([x + (r - 0.5) * 0.5, z + (noise(z, x) - 0.5) * 0.5, 0.8 + r * 0.45]);
      if ((k === 'R' || k === 'O') && r > 0.35) stones.push([x, z, 0.5 + r * 0.7, k === 'O' ? 1 : 0]);
    }
    for (const m of [this.trees, this.rocks]) if (m) { this.scene.remove(m); m.dispose(); }
    const place = new THREE.Matrix4(), turn = new THREE.Quaternion(), up = new THREE.Vector3(0, 1, 0);
    const many = (g: THREE.BufferGeometry, list: number[][]) => {
      const m = new THREE.InstancedMesh(g, this.solid, Math.max(1, list.length)); m.count = list.length;
      list.forEach(([x, z, s], i) => m.setMatrixAt(i, place.compose(new THREE.Vector3(x, 0, z), turn.setFromAxisAngle(up, x * 3 + z), new THREE.Vector3(s, s, s))));
      m.castShadow = true; m.receiveShadow = true; m.frustumCulled = false; this.scene.add(m); return m;
    };
    this.trees = many(TREE, woods); this.rocks = many(ROCK, stones);
    stones.forEach((s, i) => this.rocks!.setColorAt(i, new THREE.Color(s[3] ? P.ore : P.rock)));
  }
  private signFor(b: Building, fam: FamilyId) {
    const s = side(this.town, fam), key = b.shut ? 'shut' : `${fam}-${s}`;
    let map = this.signs.get(key);
    if (!map) {
      const cv = document.createElement('canvas'); cv.width = cv.height = 128; const g = cv.getContext('2d')!, f = FAMILIES[fam];
      const disc = (r: number, c: string) => { g.fillStyle = c; g.beginPath(); g.arc(64, 64, r, 0, 7); g.fill(); };
      disc(62, P.ink);
      if (s === 'against' || b.shut) { disc(57, P.clay); disc(33, '#a96f49'); disc(27, P.clay); }
      else { disc(57, s === 'with' ? '#f0b51f' : P.glaze); disc(46, f.colour); if (f.white) disc(40, P.glaze); g.translate(28, 28); g.scale(0.72, 0.72); g.fillStyle = f.white ? f.colour : P.glaze; g.fill(new Path2D(SIGNS[f.sign]), 'evenodd'); }
      map = new THREE.CanvasTexture(cv); map.colorSpace = THREE.SRGBColorSpace; this.signs.set(key, map);
    }
    return map;
  }
  private syncBuildings() {
    const seen = new Set<number>();
    let moved = false;
    for (const b of this.town.buildings) {
      seen.add(b.id);
      const of = b.kind === 'block' ? estateOf(this.town, b) : undefined, plate = b.fam ?? of, s = b.fam ? side(this.town, b.fam) : 'undecided', door = doors(this.town, b)[0], c = centre(b);
      const turn = door === undefined ? 0 : Math.abs(tx(door) - c.x) > Math.abs(tz(door) - c.z) ? (tx(door) > c.x ? Math.PI / 2 : -Math.PI / 2) : tz(door) > c.z ? 0 : Math.PI;
      const key = [b.tile, b.level, s, b.shut ? 1 : 0, b.kind === 'church' ? Math.floor(b.work / 12) : 0, turn, b.up ? 'up' : '', of ? of + side(this.town, of) : ''].join(), had = this.built.get(b.id);
      if (had?.key === key) continue;
      moved = true;
      if (had) { this.scene.remove(had.group); had.group.traverse((o) => { if (o instanceof THREE.Mesh) o.geometry.dispose(); }); }
      const group = new THREE.Group(), made = shape(b, of && side(this.town, of) === 'against' ? 'against' : s, of), body = new THREE.Mesh(made.solid, this.solid);
      body.castShadow = body.receiveShadow = true; body.userData.id = b.id; group.add(body);
      if (made.lit) group.add(new THREE.Mesh(made.lit, s === 'with' || (!b.fam && b.kind !== 'church') || (b.kind === 'church' && b.level > 1) ? this.lit : this.unlit));
      if (b.kind !== 'church') body.rotation.y = turn, group.children[1] && (group.children[1].rotation.y = turn);
      group.position.set(c.x, 0, c.z);
      let sign: THREE.Sprite | undefined;
      if (plate) { sign = new THREE.Sprite(new THREE.SpriteMaterial({ map: this.signFor(b, plate), depthWrite: false })); sign.scale.setScalar(b.fam ? 0.66 : 0.5); sign.position.y = b.kind === 'home' || of ? 1.65 + b.level * 0.72 : 2.9; sign.layers.set(2); group.add(sign); }
      this.scene.add(group);
      this.built.set(b.id, { key, group, sign, born: had && had.key.split(',')[1] === String(b.level) ? -9 : this.clock });
      if (!had || had.key.split(',')[1] !== String(b.level)) this.puff(c.x, c.z);
    }
    for (const [id, b] of this.built) if (!seen.has(id)) { this.scene.remove(b.group); this.puff(b.group.position.x, b.group.position.z); this.built.delete(id); moved = true; }
    if (moved) this.renderer.shadowMap.needsUpdate = true;
  }
  puff(x: number, z: number) {
    if (this.puffs.length > 40 || this.clock < 1) return;
    for (let i = 0; i < 5; i++) { const m = new THREE.Mesh(PUFF, new THREE.MeshBasicMaterial({ color: P.sand, transparent: true })); m.layers.set(2); m.position.set(x + Math.cos(i * 1.3) * 0.9, 0.2, z + Math.sin(i * 1.3) * 0.9); this.scene.add(m); this.puffs.push({ mesh: m, t: 0 }); }
  }
  boat(tile: number, out: boolean) {
    const mesh = new THREE.Group(), hull = new THREE.Mesh(BOAT, this.solid); mesh.add(hull); mesh.position.set(tx(tile), 0, tz(tile) + 5); this.scene.add(mesh);
    this.boats.push({ mesh, t: 0, out });
  }
  hint(list: Hint) {
    const m = new THREE.Matrix4(), c = new THREE.Color(); let n = 0;
    for (const { tiles, colour } of list) for (const t of tiles) if (n < 1200) { this.hints.setMatrixAt(n, m.makeTranslation(tx(t), 0.06, tz(t))); this.hints.setColorAt(n++, c.set(colour)); }
    this.hints.count = n; this.hints.instanceMatrix.needsUpdate = true; if (this.hints.instanceColor) this.hints.instanceColor.needsUpdate = true;
  }
  select(at?: { x: number; z: number; r: number }) { this.ring.visible = !!at; if (at) { this.ring.position.set(at.x, 0.08, at.z); this.ring.scale.setScalar(at.r); } }
  /** The tile under a point on the screen */
  tileAt(px: number, py: number) {
    const ray = new THREE.Raycaster(); ray.setFromCamera(new THREE.Vector2((px / innerWidth) * 2 - 1, 1 - (py / innerHeight) * 2), this.cam);
    const p = ray.ray.intersectPlane(new THREE.Plane(new THREE.Vector3(0, 1, 0), 0), new THREE.Vector3());
    if (!p) return -1;
    const x = Math.round(p.x), z = Math.round(p.z);
    return x < 0 || z < 0 || x >= W || z >= W ? -1 : at(x, z);
  }
  onScreen(x: number, y: number, z: number) { const p = new THREE.Vector3(x, y, z).project(this.cam); return { x: ((p.x + 1) / 2) * innerWidth, y: ((1 - p.y) / 2) * innerHeight, ahead: p.z < 1 }; }
  pick(px: number, py: number): { person?: Person; building?: Building } {
    let best: Person | undefined, low = 24;
    for (const p of this.town.people) { const s = this.crowd.seen(p); if (!s) continue; const o = this.onScreen(s.x, 0.5, s.z), d = Math.hypot(o.x - px, o.y - py); if (d < low) { low = d; best = p; } }
    if (best) return { person: best };
    const ray = new THREE.Raycaster(); ray.setFromCamera(new THREE.Vector2((px / innerWidth) * 2 - 1, 1 - (py / innerHeight) * 2), this.cam);
    const hit = ray.intersectObjects([...this.built.values()].map((b) => b.group.children[0]), false)[0], t = this.tileAt(px, py);
    const id = (hit?.object.userData.id as number | undefined) ?? (t >= 0 ? cache(this.town).room[t] : 0);
    return { building: this.town.buildings.find((b) => b.id === id) };
  }
  go(x: number, z: number, dist = Math.min(this.goal.dist, 22)) { Object.assign(this.goal, { x, z, dist }); }
  /** One picture. `dusk` runs from 0 by day to 1 in the evening. */
  draw(dt: number, speed: number, dusk: number) {
    this.clock += dt;
    const g = this.goal, l = this.look, land = this.town.land;
    g.x = Math.max(land.x, Math.min(land.x + land.w, g.x)); g.z = Math.max(land.z, Math.min(land.z + land.h, g.z));
    g.dist = Math.max(9, Math.min(72, g.dist)); g.pitch = Math.max(0.45, Math.min(1.35, g.pitch));
    const k = 1 - Math.exp(-dt * 9); for (const key of ['x', 'z', 'dist', 'yaw', 'pitch'] as const) l[key] += (g[key] - l[key]) * k;
    this.cam.position.set(l.x + Math.sin(l.yaw) * Math.cos(l.pitch) * l.dist, Math.sin(l.pitch) * l.dist, l.z + Math.cos(l.yaw) * Math.cos(l.pitch) * l.dist);
    this.cam.lookAt(l.x, 0, l.z); this.cam.updateMatrixWorld();
    const w = this.town, now = `${Object.keys(w.streets).length}|${Object.values(w.streets).reduce((s: number, v) => s + v, 0)}|${w.buildings.map((b) => `${b.id}.${b.tile}.${b.garden.length}`).join()}`;
    if (now !== this.painted || this.dirtyLand) { this.painted = now; this.dirtyLand = false; this.paintLand(); this.renderer.shadowMap.needsUpdate = true; }
    this.syncBuildings();
    if (Math.hypot(l.x - this.shade.x, l.z - this.shade.z) > 8) { this.shade.set(l.x, 0, l.z); this.sun.target.position.copy(this.shade); this.sun.position.set(l.x - 38, 70, l.z + 34); this.renderer.shadowMap.needsUpdate = true; }
    for (const b of this.built.values()) { const a = this.clock - b.born; b.group.scale.y = a < 0.5 ? 0.3 + 0.7 * (1 + 2.2 * (a * 2 - 1) ** 3 + 1.2 * (a * 2 - 1) ** 2) : 1; } // a quick stretch as it lands
    this.puffs = this.puffs.filter((p) => { p.t += dt; p.mesh.scale.setScalar(0.5 + p.t * 2.2); p.mesh.position.y = 0.2 + p.t * 0.7; (p.mesh.material as THREE.MeshBasicMaterial).opacity = Math.max(0, 0.8 - p.t * 1.3); if (p.t < 0.65) return true; this.scene.remove(p.mesh); (p.mesh.material as THREE.Material).dispose(); return false; });
    this.boats = this.boats.filter((b) => { b.t += dt * Math.max(speed, 0.3); const s = b.out ? b.t / 9 : 1 - Math.min(1, b.t / 5); b.mesh.position.z = 143.5 + Math.max(0, s) * 34; b.mesh.position.y = Math.sin(this.clock * 2) * 0.05; b.mesh.rotation.y = b.out ? 0 : Math.PI; if (b.t < (b.out ? 9 : 16)) return true; this.scene.remove(b.mesh); return false; });
    this.crowd.draw(w, dt, speed);
    this.water.uniforms.t.value = this.clock; this.post.uniforms.dusk.value = dusk;
    this.lit.color.set(P.dark).lerp(LIT, dusk);
    const r = this.renderer, cam = this.cam;
    r.setRenderTarget(this.normals); cam.layers.set(0); this.scene.overrideMaterial = this.plain; r.render(this.scene, cam);
    this.scene.overrideMaterial = null; r.autoClear = false; cam.layers.set(1); this.crowd.mesh.material = this.crowd.ink;
    const back = this.scene.background; this.scene.background = null; r.render(this.scene, cam); this.scene.background = back;
    r.autoClear = true; this.crowd.mesh.material = this.crowd.paper; cam.layers.enableAll();
    r.setRenderTarget(this.colour); r.render(this.scene, cam);
    r.setRenderTarget(null); r.render(this.sheet, cam);
  }
}
const LIT = new THREE.Color(P.lit).multiplyScalar(3.2);
const TREE = merge([tube(0.09, 0.6, 0, 0.3, 0, P.darkWood, 0.07, 6), ball(0.52, 0, 0.95, 0, P.tree), ball(0.36, 0.22, 1.25, 0.1, P.tree2)]);
const ROCK = merge([ball(0.5, 0, 0.2, 0, '#ffffff', 0.8), ball(0.3, 0.4, 0.1, 0.2, '#f2ead8', 0.8)]);
const PUFF = new THREE.IcosahedronGeometry(0.22, 1);
const BOAT = merge([ball(0.9, 0, 0.1, 0, P.wood, 0.45).scale(0.6, 1, 1.4), tube(0.04, 1.9, 0, 1.1, 0, P.darkWood), (() => { const s = tube(0.8, 1.5, 0, 1.25, 0, P.glaze, 0.02, 3); return s.scale(0.12, 1, 1); })()]);
