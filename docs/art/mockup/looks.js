// The families, and the three looks put to Marz. A look only changes paint, light and paper: the town is the same.
export const FAMILIES = [
  { id: 'rosa', name: 'Rosa', trade: 'Farmers, then bakers', c: '#C23B4E', split: 0 },
  { id: 'bellini', name: 'Bellini', trade: 'Lumber', c: '#2F6B3C', split: 0 },
  { id: 'conti', name: 'Conti', trade: 'Quarry', c: '#6B4596', split: 0 },
  { id: 'marino', name: 'Marino', trade: 'Boats and fishing', c: '#1F5FA8', split: 0 },
  { id: 'ferro', name: 'Ferro', trade: 'Mine and smithy', c: '#33343C', split: 0 },
  { id: 'vitale', name: 'Vitale', trade: 'Shopkeepers', c: '#E0A21B', split: 0 },
]
const base = { plaster: ['#E9B872', '#E39B6B', '#EAA796', '#F1DCB0', '#F3CF78', '#D98C5F', '#F2C29A', '#E2B9A1'], sat: 1, lift: 0, line: 0, grain: 0, wash: 0, vig: 0 }
export const LOOKS = {
  fresco: { ...base, name: 'Morning fresco',
    plaster: ['#F2E6CF', '#EFDDC4', '#F0D9CC', '#F6EFDF', '#EEE3C2', '#EAD3BE', '#F4E9DA', '#E8DCCB'], sat: .78, lift: .1,
    grass: '#B9C795', grass2: '#A3B67F', field: ['#D9CC8E', '#C5CC93', '#CDB98A'], dirt: '#E3D3B0', pave: '#EDE4D2', rock: '#D8CDB8', sand: '#EFE3C6', tree: '#7E9B6B',
    shallow: '#BFE0D2', deep: '#6FAFAE', foam: '#F7FBF6', sky: '#E4EFE8', sun: '#FFF1D8', sunI: 2.9, amb: '#D3E4EE', ground: '#D8C4A4', ambI: 1.6, dir: [-70, 78, 50], shadow: .55, line: .4, grain: .05, wash: .2, ink: '#7A5B4A' },
  golden: { ...base, name: 'Golden hour',
    sat: 1.08, lift: 0, grass: '#9BAA4E', grass2: '#7F9443', field: ['#DDB64E', '#B9B34A', '#C78F45'], dirt: '#D9B27A', pave: '#E6CFA2', rock: '#C79F70', sand: '#F0D49A', tree: '#5E7F36',
    shallow: '#7CCBB4', deep: '#1D6F86', foam: '#FFF3DA', sky: '#F7DDB4', sun: '#FFC77A', sunI: 4.6, amb: '#C3CDE8', ground: '#E0A878', ambI: 1.9, dir: [-80, 48, 62], shadow: 1, vig: .2, ink: '#5A2E1C' },
  majolica: { ...base, name: 'Painted majolica',
    plaster: ['#FBF6E8', '#FBF6E8', '#F7E2A0', '#FBF6E8', '#F6D9B4', '#FBF6E8', '#F3E7C9', '#FBF6E8'], sat: 1.05, lift: .05, grass: '#DDE3B4', grass2: '#C6D394', field: ['#F4D67A', '#E6DDA0', '#BFD08A'], dirt: '#F6EDD6', pave: '#FDFAF0', rock: '#EFE2C4', sand: '#FAF0D4', tree: '#6FA05A',
    shallow: '#9CC7E6', deep: '#2F62B4', foam: '#FFFFFF', sky: '#F6F1E2', sun: '#FFF9EA', sunI: 1.5, amb: '#FFFFFF', ground: '#EFE4CC', ambI: 2.5, dir: [-50, 90, 50], shadow: .35, line: 1, grain: .03, ink: '#1F3F86' },
}
