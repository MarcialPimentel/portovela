// Everyone on the streets, in one batch: the graphics card moves arms and legs from a few numbers per person.
// Kept in one file so it can be swapped for the crowd test's bigger version when the town becomes a city.
import * as THREE from 'three';
import { FAMILIES } from '../data/families.ts';
import { CLOTH, PAINT } from '../theme.ts';
import { building, centre, stage, type Person, type Town } from '../sim/state.ts';
import { ball, box, merge, paint, tube } from './shapes.ts';

const MOST = 1200; // shortcut: people past this aren't drawn; a village has 100 to 400
const limb = (r: number, l: number, x: number, y: number, c: string, part: number) => paint(new THREE.CapsuleGeometry(r, l, 3, 7).translate(x, y, 0), c, part);
const body = merge([
  paint(new THREE.SphereGeometry(0.2, 14, 10).scale(1, 1.25, 1).translate(0, 0.42, 0), '#ffffff'), paint(new THREE.SphereGeometry(0.13, 12, 8).translate(0, 0.78, 0), PAINT.skin),
  tube(0.19, 0.03, 0, 0.86, 0, '#f3e9d2', 0.19, 14), ball(0.1, 0, 0.9, 0, '#f3e9d2', 0.7),
  limb(0.05, 0.16, -0.08, 0.13, '#6b4a34', 1), limb(0.05, 0.16, 0.08, 0.13, '#6b4a34', 2), limb(0.04, 0.2, -0.24, 0.45, PAINT.skin, 3), limb(0.04, 0.2, 0.24, 0.45, PAINT.skin, 4),
  (() => { const g = box(0.24, 0.18, 0.18, 0, 0.5, 0.28, PAINT.clay); (g.attributes.part.array as Float32Array).fill(5); return g; })(),
]);
const code = `
attribute vec4 who; attribute vec3 how; attribute float part; attribute vec3 family;
vec3 bend(vec3 p) {
  float act = how.x, s = sin(who.w), hip = .24;
  if (part > 4.5) p *= act == 2. ? 1. : 0.;
  float a = 0.; vec2 at = vec2(hip, 0.);
  if (part > .5 && part < 2.5) a = act == 3. || act == 4. ? 0. : (part < 1.5 ? s : -s) * .7;
  if (part > 2.5 && part < 4.5) { at.x = .58; a = act == 2. ? -1.3 : (part < 3.5 ? -s : s) * (act == 3. ? 1.4 : .6); if (act == 4.) a = part > 3.5 ? 2.8 + s * .35 : 0.; }
  float c = cos(a), n = sin(a); vec2 q = p.yz - at; if (a != 0.) p.yz = at + vec2(q.x * c - q.y * n, q.x * n + q.y * c);
  p.y += abs(s) * (act == 4. ? .16 : .03); p *= how.z;
  float fc = cos(who.z), fs = sin(who.z); p.xz = vec2(p.x * fc + p.z * fs, -p.x * fs + p.z * fc);
  return p;
}`;
function moved<M extends THREE.Material>(m: M) {
  m.onBeforeCompile = (s) => {
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>' + code)
      .replace('#include <beginnormal_vertex>', 'vec3 objectNormal = bend(normal + vec3(0., .5, 0.)) - bend(vec3(0., .5, 0.));')
      .replace('#include <begin_vertex>', 'vec3 transformed = bend(position) + vec3(who.x, 0., who.y);')
      .replace('#include <color_vertex>', '#include <color_vertex>\n#ifdef USE_COLOR\nif (color.r > .99 && color.g > .99 && color.b > .99) vColor.rgb = mix(vec3(.96,.93,.84), family, how.y);\n#endif');
  };
  return m;
}
export class Crowd {
  readonly paper = moved(new THREE.MeshLambertMaterial({ vertexColors: true }));
  readonly ink = moved(new THREE.MeshNormalMaterial());
  readonly mesh: THREE.Mesh;
  readonly discs: THREE.InstancedMesh;
  private g = new THREE.InstancedBufferGeometry();
  private at = new Map<number, { x: number; z: number; face: number; stride: number }>();
  private attr = (k: number) => { const a = new THREE.InstancedBufferAttribute(new Float32Array(MOST * k), k).setUsage(THREE.DynamicDrawUsage); return a; };
  private who = this.attr(4); private how = this.attr(3); private family = this.attr(3);
  private spot = new THREE.Matrix4(); private colour = new THREE.Color();
  constructor() {
    for (const [k, a] of Object.entries(body.attributes)) this.g.setAttribute(k, a);
    this.g.setAttribute('who', this.who).setAttribute('how', this.how).setAttribute('family', this.family);
    this.mesh = new THREE.Mesh(this.g, this.paper); this.mesh.frustumCulled = false; this.mesh.receiveShadow = true;
    this.discs = new THREE.InstancedMesh(new THREE.CircleGeometry(0.24, 12).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: PAINT.ink, transparent: true, opacity: 0.22, depthWrite: false }), MOST);
    this.discs.frustumCulled = false;
  }
  /** Where a person is seen, or nothing while they're indoors */
  seen = (p: Person) => this.at.get(p.id);
  draw(w: Town, dt: number, speed: number) {
    let n = 0;
    const alive = new Set<number>();
    for (const p of w.people) {
      let x = p.x, z = p.z, act = p.carry ? 2 : 1;
      if (p.doing === 'in' || p.doing === 'work') {
        const b = p.doing === 'work' ? building(w, p.inside) : undefined;
        if (!b || !['farm', 'quarry', 'lumber', 'mine', 'church'].includes(b.kind)) continue;
        const c = centre(b), r = b.kind === 'church' ? 2.3 : 0.75, a = p.id * 2.4;
        x = c.x + Math.cos(a) * r + (b.kind === 'farm' ? 0.4 : 0); z = c.z + Math.sin(a) * r; act = 3;
      } else if (p.doing === 'gather') act = p.then === 'play' ? 0 : 3;
      else if (p.doing === 'wave') act = 4;
      if (n >= MOST) break;
      alive.add(p.id);
      let s = this.at.get(p.id);
      if (!s) this.at.set(p.id, (s = { x, z, face: 0, stride: p.id }));
      const dx = x - s.x, dz = z - s.z, d = Math.hypot(dx, dz);
      if (d > 3) { s.x = x; s.z = z; } else { const k = Math.min(1, dt * 9 * Math.max(1, speed)); s.x += dx * k; s.z += dz * k; }
      if (d > 0.02) { const want = Math.atan2(dx, dz); s.face += Math.atan2(Math.sin(want - s.face), Math.cos(want - s.face)) * Math.min(1, dt * 10); }
      if (act === 4) s.face = 0.5;
      const still = act === 0 || (act < 3 && d < 0.02);
      if (!still) s.stride += dt * (act === 4 ? 9 : 9 * Math.max(speed, 0.001));
      const off = p.doing === 'walk' ? 0.16 : 0; // everyone keeps to their own side of the street
      const px = s.x - Math.cos(s.face) * off, pz = s.z + Math.sin(s.face) * off;
      this.who.array.set([px, pz, s.face, still ? 0 : s.stride], n * 4);
      this.how.array.set([still ? 0 : act, p.fam && FAMILIES[p.fam].white ? 0.25 : 1, { child: 0.62, young: 0.9, grown: 1, elder: 0.92 }[stage(w, p)]], n * 3);
      this.colour.set(p.fam ? FAMILIES[p.fam].colour : CLOTH[p.id % CLOTH.length]).toArray(this.family.array as Float32Array, n * 3);
      this.discs.setMatrixAt(n, this.spot.makeTranslation(px, 0.04, pz));
      n++;
    }
    for (const id of this.at.keys()) if (!alive.has(id)) this.at.delete(id);
    this.g.instanceCount = n; this.discs.count = n;
    for (const a of [this.who, this.how, this.family, this.discs.instanceMatrix]) a.needsUpdate = true;
  }
}
