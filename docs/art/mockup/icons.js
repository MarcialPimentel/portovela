// Icons, 64 x 64: outline in the ink colour, 3 wide, two flat tones per material, one white glint, seen a little from above.
const s = `stroke="currentColor" stroke-width="3" stroke-linejoin="round" stroke-linecap="round"`, w = (d, f = 'none') => `<path d="${d}" fill="${f}" ${s}/>`, gl = (d) => `<path d="${d}" fill="none" stroke="#fff" stroke-width="3" stroke-linecap="round"/>`
export const ICONS = {
  food: w('M8 38C8 24 20 16 34 16S58 24 57 36C56 46 48 50 32 50S8 48 8 38Z', '#E9A94E') + w('M20 24l5 10M32 20l5 11M44 22l4 10') + gl('M14 34c1-5 4-8 7-10'),
  wood: w('M8 40L40 24L54 30L56 40L24 56L10 50Z', '#C98A4A') + w('M24 56C16 56 8 48 8 42S14 34 20 40S30 54 24 56Z', '#F2D19A') + w('M16 45l3 4') + gl('M28 38l12-6'),
  stone: w('M8 34L30 24L56 32V46L34 58L8 48Z', '#E8DCC0') + w('M8 34L34 43L56 32M34 43V58') + w('M22 27L26 12L46 14L44 28', '#FDFAF0') + gl('M14 41v4'),
  metal: w('M6 44L14 28H50L58 44L50 52H14Z', '#8FA3BF') + w('M14 28L20 36H46L50 28M20 36L14 52M46 36L50 52') + gl('M24 31h14'),
  tools: w('M36 26L14 52L8 46L31 21Z', '#C98A4A') + w('M26 14L38 8L56 24L48 34L40 28L34 30L28 24Z', '#8FA3BF') + gl('M38 14l8 7'),
  leather: w('M20 8L32 14L44 8L48 22L58 26L52 40L54 54L40 50L32 57L24 50L10 54L12 40L6 26L16 22Z', '#C77B47') + w('M22 30h20M24 38h16') + gl('M20 18l-1 6'),
  medicine: w('M24 8H40V16L38 22C52 26 54 42 48 54H16C10 42 12 26 26 22L24 16Z', '#FDFAF0') + w('M32 28C40 32 40 42 32 48C24 42 24 32 32 28ZM32 34V52', '#7DB865') + w('M22 8h20') + gl('M20 32c-2 4-2 8-1 12'),
  finery: w('M10 24C10 50 54 50 54 24', 'none') + w('M32 38L42 46L32 60L22 46Z', '#C2283C') + ['12 30', '20 38', '44 38', '52 30'].map((p) => `<circle cx="${p.split(' ')[0]}" cy="${p.split(' ')[1]}" r="5" fill="#F0B51F" ${s}/>`).join('') + gl('M29 46l3-3'),
  path: w('M24 58C20 44 46 38 38 26C34 18 28 14 34 6H44C40 14 50 18 52 28C54 42 36 44 42 58Z', '#E8CFA0') + w('M12 20v8M10 44v6M56 48v6', 'none'),
  paving: w('M6 36L32 18L58 36L32 54Z', '#FDFAF0') + w('M19 27L45 45M45 27L19 45') + `<path d="M32 18L45 27L32 36L19 27Z" fill="#9CC7E6" ${s}/>`,
  work: w('M8 32L32 12L56 32', 'none') + w('M14 28V54H50V28L32 13Z', '#FDFAF0') + w('M6 33L32 11L58 33L52 38L32 21L12 38Z', '#E06A34') + w('M26 54V40H38V54', '#C98A4A'),
  water: w('M32 6C42 20 52 28 52 40A20 18 0 0 1 12 40C12 28 22 20 32 6Z', '#5C9FDD') + gl('M20 40c0 6 4 10 8 11'),
  landmark: w('M22 58V24H42V58Z', '#F6E3BE') + w('M18 24L32 6L46 24Z', '#E06A34') + w('M28 40V34A4 4 0 0 1 36 34V40Z', '#1F3F86') + w('M14 58H50'),
  undo: w('M14 14L50 50M50 14L14 50', 'none') + w('M10 18L18 10L54 46L46 54Z', '#C98A4A') + w('M46 10L54 18L18 54L10 46Z', '#E06A34'),
  diary: w('M8 14C16 10 26 10 32 16C38 10 48 10 56 14V50C48 46 38 46 32 52C26 46 16 46 8 50Z', '#FDFAF0') + w('M32 16V52M15 22c4-1 8-1 11 1M15 30c4-1 8-1 11 1M38 23c3-2 7-2 11-1M38 31c3-2 7-2 11-1'),
  menu: w('M12 18H52M12 32H52M12 46H52'),
}
export const icon = (id, size = 32) => `<svg viewBox="0 0 64 64" width="${size}" height="${size}" aria-hidden="true">${ICONS[id]}</svg>`
