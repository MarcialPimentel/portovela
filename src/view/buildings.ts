// Plain shapes for everything that stands in the village. Front faces +z.
import { FAMILIES, type FamilyId } from '../data/families.ts';
import { T } from '../data/tuning.ts';
import { CLOTH, PAINT as P } from '../theme.ts';
import type { Building, Side } from '../sim/state.ts';
import { ball, box, merge, paint, roof, tube, type Part } from './shapes.ts';
import * as THREE from 'three';

/** Windows on the front and back; shutters in the family's colour, closed when the family has turned away */
function windows(out: Part[], lit: Part[], w: number, d: number, y: number, n: number, colour: string, side: Side, shut: boolean) {
  for (const f of [1, -1]) for (let i = 0; i < n; i++) {
    const x = (i - (n - 1) / 2) * (w / n), z = (d / 2 + 0.02) * f, closed = shut || side === 'against';
    if (!closed) lit.push(box(0.2, 0.3, 0.04, x, y, z, '#ffffff'));
    const s = closed ? 0.055 : 0.17;
    out.push(box(0.11, 0.34, 0.06, x - s, y, z, colour), box(0.11, 0.34, 0.06, x + s, y, z, colour));
    if (side === 'with' && f > 0) out.push(box(0.36, 0.08, 0.12, x, y - 0.22, z + 0.05, P.clay), ball(0.07, x - 0.1, y - 0.14, z + 0.07, '#c2283c'), ball(0.07, x + 0.08, y - 0.14, z + 0.07, P.lemon));
  }
}
function house(out: Part[], lit: Part[], floors: number, w: number, d: number, wall: string, colour: string, side: Side, shut: boolean, tiles: string = P.roof) {
  const h = floors * 0.72 + 0.12;
  out.push(box(w, h, d, 0, h / 2, 0, wall), roof(w + 0.36, 0.55, d + 0.36, 0, h, 0, shut ? P.clay : tiles), box(0.32, 0.5, 0.06, 0, 0.25, d / 2 + 0.02, colour), box(0.16, 0.4, 0.16, w * 0.28, h + 0.35, -d * 0.2, P.wall));
  for (let f = 0; f < floors; f++) if (f) windows(out, lit, w, d, f * 0.72 + 0.45, 3, colour, side, shut); else for (const x of [-0.5, 0.5]) { const a: Part[] = [], b: Part[] = []; windows(a, b, w, d, 0.42, 1, colour, side, shut); for (const g of a) out.push(g.translate(x, 0, 0)); for (const g of b) lit.push(g.translate(x, 0, 0)); }
  return h;
}
/** `of`: the family whose estate a block stands in */
export function shape(b: Building, side: Side, of?: FamilyId): { solid: Part; lit: Part | null } {
  const out: Part[] = [], lit: Part[] = [], colour = b.fam ? FAMILIES[b.fam].colour : P.dark, shut = !!b.shut;
  switch (b.kind) {
    case 'home':
      if (!b.level) { out.push(paint(new THREE.ConeGeometry(0.85, 1.25, 4).rotateY(Math.PI / 4).translate(0, 0.63, 0), P.glaze), paint(new THREE.ConeGeometry(0.4, 0.58, 4).rotateY(Math.PI / 4).translate(0, 0.98, 0), colour), box(0.3, 0.5, 0.05, 0, 0.25, 0.52, colour), tube(0.14, 0.16, 0.75, 0.08, 0.6, P.clay)); break; }
      house(out, lit, b.level, 1.5 + b.level * 0.08, 1.35 + b.level * 0.08, (b.id * 7) % 3 ? P.wall : P.wall2, colour, side, shut);
      if (b.level > 2) out.push(box(1.0, 0.05, 0.3, 0, 1.52, 0.92, P.paleStone), box(1.0, 0.18, 0.04, 0, 1.63, 1.05, P.ink));
      break;
    case 'block': // a stand-in: four homes in the corners, round a shared garden. Clay roofs, so the orange ones with a plate stand out as the major families', and shutters in the colour of the estate
      for (const [i, [x, z]] of [[-1.35, -1.35], [1.35, -1.35], [-1.35, 1.35], [1.35, 1.35]].entries()) {
        const a: Part[] = [], l: Part[] = [], cloth = CLOTH[(b.id + i) % CLOTH.length];
        if (b.level) house(a, l, b.level, 1.4 + b.level * 0.06, 1.25 + b.level * 0.06, (b.id + i) % 3 ? P.wall : P.wall2, of ? FAMILIES[of].colour : P.dark, side, shut, P.clay);
        else a.push(paint(new THREE.ConeGeometry(0.8, 1.1, 4).rotateY(Math.PI / 4).translate(0, 0.55, 0), i % 2 ? P.glaze : cloth), box(0.28, 0.45, 0.05, 0, 0.22, 0.5, P.dark));
        for (const g of a) out.push((z < 0 ? g.rotateY(Math.PI) : g).translate(x, 0, z));
        for (const g of l) lit.push((z < 0 ? g.rotateY(Math.PI) : g).translate(x, 0, z));
      }
      out.push(ball(0.34, 0, 0.75, 0, P.tree), tube(0.06, 0.6, 0, 0.3, 0, P.darkWood));
      break;
    case 'farm':
      for (let i = 0; i < 6; i++) out.push(box(1.7, 0.16 + (i % 2) * 0.05, 0.26, 0.45, 0.09, -1.2 + i * 0.48, i % 2 ? P.field : P.field2));
      out.push(box(0.8, 0.7, 1, -0.98, 0.35, -0.8, P.wall), roof(1.05, 0.45, 1.25, -0.98, 0.7, -0.8, P.roof), tube(0.22, 0.4, -1, 0.2, 0.4, P.field, 0.12), tube(0.22, 0.4, -0.7, 0.2, 0.85, P.field, 0.12));
      break;
    case 'jetty': // a stand-in: planks on posts, with a drying rack
      out.push(box(1.9, 0.12, 1.9, 0, 0.3, 0, P.wood), box(0.06, 0.8, 0.06, -0.6, 0.75, -0.4, P.darkWood), box(0.06, 0.8, 0.06, 0.6, 0.75, -0.4, P.darkWood), box(1.3, 0.06, 0.06, 0, 1.1, -0.4, P.darkWood), box(0.4, 0.3, 0.3, 0.5, 0.5, 0.5, P.clay));
      for (const [x, z] of [[-0.8, -0.8], [0.8, -0.8], [-0.8, 0.8], [0.8, 0.8]]) out.push(box(0.14, 0.5, 0.14, x, 0.2, z, P.darkWood));
      break;
    case 'lumber':
      out.push(box(1, 0.7, 0.8, -0.3, 0.35, -0.4, P.wood), roof(1.3, 0.4, 1.1, -0.3, 0.7, -0.4, P.tree2));
      for (const [x, y] of [[0.3, 0.12], [0.55, 0.12], [0.42, 0.33]]) out.push(paint(new THREE.CylinderGeometry(0.12, 0.12, 1.1, 8).rotateX(Math.PI / 2).translate(x, y, 0.35), P.wood));
      out.push(tube(0.2, 0.22, -0.55, 0.11, 0.6, P.darkWood));
      break;
    case 'quarry':
      out.push(box(1.8, 0.08, 1.8, 0, 0.04, 0, P.paleStone), box(0.6, 0.45, 0.5, -0.5, 0.28, -0.5, P.stone), box(0.5, 0.35, 0.5, 0.15, 0.23, -0.55, P.paleStone), box(0.45, 0.3, 0.45, -0.35, 0.2, 0.4, P.stone), box(0.08, 1.4, 0.08, 0.6, 0.7, 0.3, P.darkWood), box(1, 0.08, 0.08, 0.25, 1.38, 0.3, P.darkWood), box(0.03, 0.7, 0.03, -0.2, 1, 0.3, P.ink));
      break;
    case 'mine':
      out.push(ball(0.95, 0, 0.2, -0.3, P.ore, 0.9), box(0.6, 0.62, 0.3, 0, 0.31, 0.52, '#2e2f38'), box(0.1, 0.75, 0.36, -0.35, 0.37, 0.56, P.wood), box(0.1, 0.75, 0.36, 0.35, 0.37, 0.56, P.wood), box(0.86, 0.1, 0.4, 0, 0.78, 0.56, P.wood), box(0.3, 0.2, 0.25, 0.7, 0.12, 0.75, P.dark));
      break;
    case 'smithy':
      out.push(box(1.5, 0.85, 1.2, 0, 0.42, -0.2, P.stone), roof(1.8, 0.45, 1.5, 0, 0.85, -0.2, P.dark), box(0.34, 1.6, 0.34, 0.5, 0.8, -0.5, P.roofDark), box(0.5, 0.55, 0.05, -0.2, 0.28, 0.42, '#2e2f38'), box(0.36, 0.14, 0.18, 0.45, 0.35, 0.65, P.dark), box(0.14, 0.28, 0.14, 0.45, 0.14, 0.65, P.dark));
      lit.push(box(0.2, 0.2, 0.05, -0.2, 0.2, 0.45, '#ffffff'));
      break;
    case 'well':
      out.push(tube(0.4, 0.4, 0, 0.2, 0, P.paleStone, 0.4, 12), tube(0.3, 0.04, 0, 0.41, 0, P.deep, 0.3, 12), box(0.06, 0.8, 0.06, -0.34, 0.6, 0, P.wood), box(0.06, 0.8, 0.06, 0.34, 0.6, 0, P.wood), roof(1, 0.3, 0.7, 0, 1, 0, P.roof));
      break;
    case 'bakery': case 'tavern': case 'carpenter': case 'store': {
      const tone = { bakery: '#e9a94e', tavern: '#c2283c', carpenter: '#23723a', store: '#1e5fbf' }[b.kind];
      house(out, lit, 2, 1.6, 1.3, P.wall, colour, side, shut);
      for (let i = 0; i < 6; i++) out.push(paint(new THREE.BoxGeometry(0.26, 0.05, 0.5).rotateX(0.4).translate(-0.65 + i * 0.26, 0.74, 0.86), i % 2 ? P.glaze : tone));
      if (b.kind === 'bakery') out.push(box(0.7, 0.3, 0.3, 0, 0.15, 0.88, P.wood), ball(0.1, -0.2, 0.36, 0.88, '#e9a94e'), ball(0.1, 0.05, 0.36, 0.88, '#e9a94e'), ball(0.1, 0.25, 0.36, 0.88, '#e9a94e'));
      if (b.kind === 'tavern') out.push(tube(0.18, 0.4, 0.62, 0.2, 0.9, P.wood), tube(0.25, 0.05, -0.5, 0.36, 0.95, P.wood), tube(0.05, 0.34, -0.5, 0.17, 0.95, P.wood));
      if (b.kind === 'carpenter') out.push(box(0.9, 0.08, 0.3, 0.1, 0.34, 0.95, P.wood), box(0.08, 0.32, 0.2, -0.25, 0.16, 0.95, P.wood), box(0.08, 0.32, 0.2, 0.45, 0.16, 0.95, P.wood));
      if (b.kind === 'store') out.push(box(0.34, 0.34, 0.34, -0.5, 0.17, 0.9, P.clay), box(0.3, 0.3, 0.3, -0.1, 0.15, 0.95, P.wood), box(0.26, 0.26, 0.26, -0.4, 0.47, 0.9, P.wood));
      break;
    }
    case 'church': {
      const done = b.level > 1, part = Math.min(1, b.work / T.churchWork), h = done ? 2.2 : Math.max(0.12, 2.2 * Math.min(1, part * 1.3)), tower = done ? 4 : Math.max(0.12, 4 * part);
      out.push(box(3.8, 0.1, 3.8, 0, 0.05, 0, P.paleStone), box(2.2, h, 3, 0.35, h / 2, 0, P.wall), box(1, tower, 1, -1.25, tower / 2, 0.9, P.wall2));
      if (done) {
        out.push(paint(new THREE.CylinderGeometry(1.55, 1.55, 3.3, 3).rotateX(Math.PI / 2).rotateZ(Math.PI).scale(1, 0.5, 1).translate(0.35, 2.55, 0), P.roof), roof(1.35, 1.2, 1.35, -1.25, 4, 0.9, P.roof), ball(0.2, -1.25, 3.55, 1.42, P.lemon), box(0.5, 0.9, 0.05, 0.35, 0.5, 1.52, P.ink), box(0.05, 0.5, 0.05, -1.25, 5.4, 0.9, P.ink), box(0.28, 0.05, 0.05, -1.25, 5.45, 0.9, P.ink));
        for (const z of [-0.9, 0, 0.9]) for (const x of [-0.77, 1.47]) lit.push(box(0.05, 0.8, 0.3, x, 1.2, z, '#ffffff'));
        lit.push(box(0.4, 0.4, 0.05, 0.35, 1.7, 1.52, '#ffffff'));
      } else for (const [x, z] of [[-1.85, 1.5], [1.6, 1.6], [1.6, -1.6], [-0.9, -1.6]]) out.push(box(0.07, Math.max(1, tower) + 0.5, 0.07, x, (Math.max(1, tower) + 0.5) / 2, z, P.wood));
      break;
    }
  }
  if (b.up) out.push(box(0.05, 1.7, 0.05, 0.9, 0.85, 0.9, P.darkWood), box(0.42, 0.26, 0.04, 1.13, 1.55, 0.9, P.lemon)); // a stand-in: a yellow flag on an upgraded worksite
  return { solid: merge(out), lit: lit.length ? merge(lit) : null };
}
