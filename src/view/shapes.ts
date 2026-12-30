import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
export type Part = THREE.BufferGeometry;
/** One flat colour on a shape, ready to merge. `part` says which limb it is, for people. */
export function paint(g: Part, hex: string, part = 0) {
  const out = g.index ? g.toNonIndexed() : g, n = out.attributes.position.count, c = new THREE.Color(hex), col = new Float32Array(n * 3);
  for (let i = 0; i < n; i++) c.toArray(col, i * 3);
  out.setAttribute('color', new THREE.BufferAttribute(col, 3));
  out.setAttribute('part', new THREE.BufferAttribute(new Float32Array(n).fill(part), 1));
  out.deleteAttribute('uv');
  return out;
}
export const box = (w: number, h: number, d: number, x: number, y: number, z: number, c: string) => paint(new THREE.BoxGeometry(w, h, d).translate(x, y, z), c);
export const tube = (r: number, h: number, x: number, y: number, z: number, c: string, top = r, sides = 10) => paint(new THREE.CylinderGeometry(top, r, h, sides).translate(x, y, z), c);
export const ball = (r: number, x: number, y: number, z: number, c: string, flat = 1) => paint(new THREE.IcosahedronGeometry(r, 1).scale(1, flat, 1).translate(x, y, z), c);
/** A hipped roof over a w by d wall top */
export const roof = (w: number, h: number, d: number, x: number, y: number, z: number, c: string) => paint(new THREE.ConeGeometry(Math.SQRT1_2, 1, 4).rotateY(Math.PI / 4).scale(w, h, d).translate(x, y + h / 2, z), c);
export const merge = (parts: Part[]) => mergeGeometries(parts);
