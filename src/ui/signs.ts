// Family plates and icons as SVG, from the art direction's mock-up (docs/art/mockup).
import { FAMILIES, type FamilyId } from '../data/families.ts';
import type { Side } from '../sim/state.ts';
const el = (x: number, y: number, a: number, b: number, r = 0) => { const c = Math.cos((r * Math.PI) / 180) * a, s = Math.sin((r * Math.PI) / 180) * a; return `M${(x - c).toFixed(1)} ${(y - s).toFixed(1)}A${a} ${b} ${r} 1 0 ${(x + c).toFixed(1)} ${(y + s).toFixed(1)}A${a} ${b} ${r} 1 0 ${(x - c).toFixed(1)} ${(y - s).toFixed(1)}Z`; };
const rays = Array.from({ length: 18 }, (_, i) => { const a = (i * Math.PI) / 9 - Math.PI / 2, q = i % 2 ? 25 : 42; return `${i ? 'L' : 'M'}${(50 + Math.cos(a) * q).toFixed(1)} ${(50 + Math.sin(a) * q).toFixed(1)}`; }).join('') + 'Z';
export const SIGNS: Record<string, string> = {
  wheat: el(50, 20, 12, 7, 90) + [34, 50, 66].map((y) => el(36, y, 12, 6.5, 50) + el(64, y, 12, 6.5, -50)).join('') + 'M47 34H53V92H47Z',
  pine: 'M50 8L74 42H62L82 70H55V92H45V70H18L38 42H26Z',
  tower: 'M29 90V42H22V16H34V26H43V16H57V26H66V16H78V42H71V90H59V72A9 9 0 0 0 41 72V90Z',
  fish: 'M10 50C26 22 56 24 70 45L90 28V72L70 55C56 76 26 78 10 50Z' + el(29, 45, 5, 5),
  hammer: 'M24 14H70L84 28L70 42H58V92H42V42H24Z',
  jug: 'M38 10H62V18L57 29C78 38 80 64 63 90H37C20 64 22 38 43 29L38 18Z M69 35C92 34 92 60 74 68L72 60C82 55 80 43 71 44Z',
  sun: rays,
  key: el(50, 27, 19, 19) + el(50, 27, 9, 9) + 'M45 45H55V92H45Z M55 66H71V75H55Z M55 82H67V90H55Z',
};
export function plate(id: FamilyId, side: Side = 'undecided', size = 56) {
  const f = FAMILIES[id], ink = '#1f3f86', glaze = '#fdfaf0';
  const face = side === 'against'
    ? `<circle cx="60" cy="60" r="55" fill="#d9a47c" stroke="${ink}" stroke-width="4"/><circle cx="60" cy="60" r="30" fill="none" stroke="#a96f49" stroke-width="6"/><circle cx="60" cy="60" r="14" fill="none" stroke="#a96f49" stroke-width="2.5"/>`
    : `<circle cx="60" cy="60" r="55" fill="${glaze}" stroke="${ink}" stroke-width="4"/>${side === 'with' ? '<circle cx="60" cy="60" r="49" fill="none" stroke="#f0b51f" stroke-width="8"/>' : ''}<circle cx="60" cy="60" r="43" fill="${f.white ? glaze : f.colour}" stroke="${f.colour}" stroke-width="5"/><path transform="translate(26 26) scale(.68)" d="${SIGNS[f.sign]}" fill="${f.white ? f.colour : glaze}" fill-rule="evenodd"/>`;
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 120" width="${size}" height="${size}" aria-hidden="true">${face}</svg>`;
}
const s = 'stroke="currentColor" stroke-width="3" stroke-linejoin="round" stroke-linecap="round"', w = (d: string, f = 'none') => `<path d="${d}" fill="${f}" ${s}/>`;
const house = (roof: string) => w('M14 28V54H50V28L32 13Z', '#fdfaf0') + w('M6 33L32 11L58 33L52 38L32 21L12 38Z', roof);
const ICONS: Record<string, string> = {
  food: w('M8 38C8 24 20 16 34 16S58 24 57 36C56 46 48 50 32 50S8 48 8 38Z', '#e9a94e') + w('M20 24l5 10M32 20l5 11M44 22l4 10'),
  wood: w('M8 40L40 24L54 30L56 40L24 56L10 50Z', '#c98a4a') + w('M24 56C16 56 8 48 8 42S14 34 20 40S30 54 24 56Z', '#f2d19a'),
  stone: w('M8 34L30 24L56 32V46L34 58L8 48Z', '#e8dcc0') + w('M8 34L34 43L56 32M34 43V58') + w('M22 27L26 12L46 14L44 28', '#fdfaf0'),
  metal: w('M6 44L14 28H50L58 44L50 52H14Z', '#8fa3bf') + w('M14 28L20 36H46L50 28M20 36L14 52M46 36L50 52'),
  tools: w('M36 26L14 52L8 46L31 21Z', '#c98a4a') + w('M26 14L38 8L56 24L48 34L40 28L34 30L28 24Z', '#8fa3bf'),
  people: w('M32 8A10 10 0 1 1 31.9 8Z', '#e8b48c') + w('M14 56C14 40 22 32 32 32S50 40 50 56Z', '#fdfaf0'),
  path: w('M24 58C20 44 46 38 38 26C34 18 28 14 34 6H44C40 14 50 18 52 28C54 42 36 44 42 58Z', '#e8cfa0') + w('M12 20v8M10 44v6M56 48v6'),
  pave: w('M6 32L32 14L58 32L32 50Z', '#fdfaf0') + w('M19 23L32 32L19 41L6 32ZM45 23L58 32L45 41L32 32Z', '#5c9fdd'),
  block: w('M6 30L18 20L30 30V44H6Z', '#fdfaf0') + w('M34 30L46 20L58 30V44H34Z', '#fdfaf0') + w('M6 30L18 20L30 30ZM34 30L46 20L58 30Z', '#e06a34') + w('M6 52H58', '#7db865'),
  farm: w('M8 54C14 34 14 24 12 12M22 54C24 36 24 26 22 14M40 54C38 36 40 26 42 14M54 54C50 34 50 24 52 12') + w('M6 54H58') + w('M8 12L12 4L16 12L12 20ZM18 14L22 6L26 14L22 22ZM38 14L42 6L46 14L42 22ZM48 12L52 4L56 12L52 20Z', '#f4d67a'),
  jetty: w('M6 26H58V36H6Z', '#c98a4a') + w('M14 36V54M32 36V54M50 36V54M20 26V36M34 26V36M48 26V36') + w('M4 56C12 50 20 62 30 56S50 50 60 56', 'none'),
  lumber: w('M32 6L48 28H40L54 46H36V58H28V46H10L24 28H16Z', '#7db865'),
  quarry: w('M8 50L16 26L30 14L46 20L56 40V50Z', '#e8dcc0') + w('M16 26L28 34L46 20M28 34L26 50'),
  mine: w('M6 54L18 20L34 8L50 22L58 54Z', '#b9c4d6') + w('M22 54V38A10 10 0 0 1 42 38V54Z', '#2e2f38'),
  smithy: w('M8 22H44C50 22 56 18 58 16C58 28 50 34 42 36V44H50V54H18V44H26V36C16 36 10 30 8 22Z', '#8fa3bf'),
  well: w('M32 6C42 20 52 28 52 40A20 18 0 0 1 12 40C12 28 22 20 32 6Z', '#5c9fdd'),
  church: w('M22 58V24H42V58Z', '#f6e3be') + w('M18 24L32 6L46 24Z', '#e06a34') + w('M28 40V34A4 4 0 0 1 36 34V40Z', '#1f3f86') + w('M14 58H50'),
  bakery: house('#e9a94e') + w('M22 44C22 36 42 36 42 44Z', '#e9a94e'), tavern: house('#c2283c') + w('M26 36H38V50H26Z', '#ffd23a'), carpenter: house('#23723a') + w('M22 48L42 36', '#c98a4a'), store: house('#1e5fbf') + w('M24 36H40V50H24Z', '#d9a47c'),
  pull: w('M14 14L50 50M50 14L14 50') + w('M10 18L18 10L54 46L46 54Z', '#c98a4a') + w('M46 10L54 18L18 54L10 46Z', '#e06a34'),
  diary: w('M8 14C16 10 26 10 32 16C38 10 48 10 56 14V50C48 46 38 46 32 52C26 46 16 46 8 50Z', '#fdfaf0') + w('M32 16V52M15 22c4-1 8-1 11 1M15 30c4-1 8-1 11 1M38 23c3-2 7-2 11-1M38 31c3-2 7-2 11-1'),
  menu: w('M12 18H52M12 32H52M12 46H52'),
};
export const icon = (id: string, size = 30) => `<svg viewBox="0 0 64 64" width="${size}" height="${size}" aria-hidden="true">${ICONS[id] ?? ''}</svg>`;
