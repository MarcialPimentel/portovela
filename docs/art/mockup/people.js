// The people: Guildie's blob, cut to three ages. Clothes and hats carry the family's colour.
import * as THREE from 'three'
import { A, B, P, bx, cy, cone, ball, merge } from './kit.js'
const INK = '#2B2A33'
const robe = (c, top, h, flare = .58) => P(new THREE.CylinderGeometry(.51, flare, h, 14, 1, true), c, 0, top - h / 2, 0)
const dome = (r, c, y, sy = .8, z = -.03) => P(new THREE.SphereGeometry(r, 14, 6, 0, Math.PI * 2, 0, Math.PI / 2), c, 0, y, z, { sy })
const hands = [ball(.16, A, -.6, .62, .08), ball(.16, A, .6, .62, .08)]
const wave = [ball(.17, A, -.6, .62, .08), ball(.17, A, .56, 1.34, .1)]
const cheap = (o) => [P(new THREE.CapsuleGeometry(.5, .42, 3, 10), A, 0, .72, 0), ball(.075, INK, -.17, 1.06, .44, {}, 0), ball(.075, INK, .17, 1.06, .44, {}, 0)]
/** body: Guildie's modelled body for close-ups, or null for the cheap crowd body. */
export function peopleShapes(body, white = false) {
  const C = white ? '#FDFAF0' : B, TRIM = white ? B : '#FDFAF0'   // white-plate families wear white with coloured hats and hems
  const hem = (y, r) => P(new THREE.CylinderGeometry(r, r + .01, .13, 14, 1, true), TRIM, 0, y, 0)
  const b = () => (body ? [P(body, A, 0, 0, 0, { vc: true })] : cheap())
  const dress = {
    child: () => [robe(C, .72, .5, .56), hem(.32, .565), P(new THREE.SphereGeometry(.52, 12, 6, 0, Math.PI * 2, 0, Math.PI / 2), '#6B4326', 0, 1.02, -.07, { sy: 1 }), ball(.13, '#6B4326', 0, 1.56, -.05)],
    man: () => [robe(C, .82, .7), hem(.24, .59), dome(.45, B, 1.25, .62), cy(.46, .46, .06, '#F6EEDC', 0, 1.23, -.03, 14)],
    woman: () => [robe(C, .82, .82, .74), bx(.52, .55, .06, TRIM, 0, .15, .6, { rx: -.12 }), P(new THREE.SphereGeometry(.54, 14, 8, 0, Math.PI * 2, 0, Math.PI / 2), B, 0, 1.0, -.1, { sy: 1 }), ball(.16, B, 0, .98, -.58)],
    elder: () => [robe(C, .82, .88, .7), hem(.1, .7), P(new THREE.SphereGeometry(.34, 10, 6, 0, Math.PI * 2, Math.PI / 2, Math.PI / 2), '#F7F4EC', 0, .98, .27, { sz: .75, sy: 1.15 }), P(new THREE.SphereGeometry(.53, 12, 6, 0, Math.PI * 2, 0, Math.PI / 2), '#F7F4EC', 0, 1.0, -.08, { sy: .93 }), cy(.035, .035, 1.25, '#6E4A2C', .72, 0, .22, 5)],
  }
  const smooth = !!body, out = {}
  for (const [k, f] of Object.entries(dress)) { out[k] = merge([...b(), ...f(), ...hands], smooth); out[k + 'Wave'] = merge([...b(), ...f(), ...wave], smooth) }
  return out
}
export const SKIN = ['#F2B98B', '#E0A071', '#B97A50', '#8A5638', '#F6C9A2', '#C98A5E']
export const AGE = { child: .62, man: 1, woman: .97, elder: .9 }
