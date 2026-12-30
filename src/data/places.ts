// What can stand in the village: size in tiles, cost, hands, what it makes and what it must stand next to.
export const GOODS = ['food', 'wood', 'stone', 'metal', 'tools'] as const;
export type Good = (typeof GOODS)[number];
export type Cost = Partial<Record<Good, number>>;
export type Place = { size: [number, number]; cost: Cost; group: 'work' | 'shop' | 'water' | 'home' | 'church'; hands?: number; makes?: Good; load?: number; uses?: Cost; near?: 'forest' | 'rock' | 'ore' | 'sea' };
export const PLACES = {
  farm: { size: [3, 3], cost: { wood: 10 }, group: 'work', hands: 4, makes: 'food', load: 3 },
  jetty: { size: [2, 2], cost: { wood: 20 }, group: 'work', hands: 3, makes: 'food', load: 2, near: 'sea' },
  lumber: { size: [2, 2], cost: { wood: 8 }, group: 'work', hands: 3, makes: 'wood', load: 2, near: 'forest' },
  quarry: { size: [2, 2], cost: { wood: 15 }, group: 'work', hands: 3, makes: 'stone', load: 2, near: 'rock' },
  mine: { size: [2, 2], cost: { wood: 15, stone: 10 }, group: 'work', hands: 3, makes: 'metal', load: 2, near: 'ore' },
  smithy: { size: [2, 2], cost: { wood: 15, stone: 15 }, group: 'work', hands: 2, makes: 'tools', load: 1, uses: { metal: 1, wood: 1 } },
  well: { size: [1, 1], cost: { stone: 8 }, group: 'water' },
  bakery: { size: [2, 2], cost: { wood: 60, stone: 40 }, group: 'shop', hands: 1 },
  tavern: { size: [2, 2], cost: { wood: 60, stone: 40 }, group: 'shop', hands: 1 },
  carpenter: { size: [2, 2], cost: { wood: 60, stone: 40 }, group: 'shop', hands: 1 },
  store: { size: [2, 2], cost: { wood: 60, stone: 40 }, group: 'shop', hands: 1 },
  home: { size: [2, 2], cost: {}, group: 'home' },
  block: { size: [5, 5], cost: { wood: 20 }, group: 'home' },
  church: { size: [4, 4], cost: {}, group: 'church', hands: 8 },
} satisfies Record<string, Place>;
export type Kind = keyof typeof PLACES;
export const place = (k: Kind): Place => PLACES[k];
export const SHOPS = ['bakery', 'tavern', 'carpenter', 'store'] as const;
export type Shop = (typeof SHOPS)[number];
/** What the player can put down, in the order of the build bar */
export const BUILD = ['block', 'farm', 'jetty', 'lumber', 'quarry', 'mine', 'smithy', 'well', ...SHOPS, 'church'] as const;
/** People a home holds, and what the next stage costs: tent, cottage, house, tall house */
export const HOLDS = [3, 5, 7, 9];
export const GROW: Cost[] = [{ wood: 10 }, { wood: 18, stone: 8 }, { wood: 25, stone: 18, tools: 3 }];
export const START: Record<Good, number> = { food: 45, wood: 60, stone: 0, metal: 0, tools: 0 };
