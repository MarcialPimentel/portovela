// Every number that shapes how the town feels. All are drafts to tune (docs/test-bed.md).
export const STEP = 0.1; // seconds of town time in one step
const make = <T extends Record<string, [value: number, low: number, high: number, about: string]>>(t: T) => t;
/** value, lowest, highest, what it does */
export const NOTES = make({
  season: [150, 60, 300, 'Seconds in a season'],
  life: [18, 6, 72, 'Seasons in a life'],
  young: [0.15, 0.05, 0.95, 'Share of a life when a child can work'],
  grown: [0.35, 0.05, 0.95, 'Share of a life when someone can marry'],
  elder: [0.8, 0.05, 0.95, 'Share of a life when someone is an elder'],
  arriveAge: [0.4, 0.35, 0.7, 'Share of a life the grown-ups who arrive have lived'],
  askEvery: [125, 30, 600, 'Seconds between asks'],
  askMost: [3, 1, 5, 'Most asks waiting at once'],
  askWaits: [1, 0.5, 4, 'Seasons an ask waits'],
  promise: [2, 0.5, 4, 'Seasons to keep a promise'],
  yes: [1, 0, 5, 'How much a yes warms a family'],
  kept: [2, 0, 5, 'How much a kept promise warms a family'],
  no: [1, 0, 5, 'How much a no cools a family'],
  broken: [3, 0, 5, 'How much a broken promise cools a family'],
  side: [3, 1, 10, 'Steps from undecided to with you, or against you'],
  fade: [4, 1, 12, 'Seasons until an old feeling fades by one step'],
  warn: [3, 1, 10, 'Seasons against you before the warning'],
  leave: [1, 1, 10, 'Seasons from the warning to leaving'],
  newFamily: [2, 0, 8, 'Seasons until a new family replaces one that left'],
  families: [6, 1, 6, 'Families the village has room for'],
  arriveEvery: [1.7, 0.5, 6, 'Seasons between the first families'],
  churchFamilies: [4, 1, 6, 'Families needed for the church'],
  churchWork: [300, 20, 600, 'Pieces of work in the church'],
  churchStone: [0.8, 0, 3, 'Stone in each piece'],
  churchWood: [0.5, 0, 3, 'Wood in each piece'],
  churchTools: [0.08, 0, 1, 'Tools in each piece'],
  walk: [2.6, 1, 6, 'Tiles a second on foot'],
  paved: [1.7, 1, 3, 'How much faster paving is'],
  meal: [15, 3, 60, 'Seconds between meals, each person'],
  workTime: [8, 2, 30, 'Seconds of work before carrying a load home'],
  gatherTime: [7, 2, 30, 'Seconds of gathering by hand'],
  reach: [7, 1, 14, 'How far a shop helps, in tiles'],
  water: [14, 3, 30, 'How far water reaches, in street tiles'],
  garden: [2, 0, 4, 'Garden tiles a home needs for each stage'],
  growEvery: [1.2, 0.2, 6, 'Seasons between stages of a home'],
  birth: [0.45, 0, 1, 'Chance of a child each season, each couple'],
  children: [3, 0, 6, 'Most children a couple has'],
  match: [0.25, 0, 1, 'Chance a single person marries each season'],
});
export type Tuning = { [K in keyof typeof NOTES]: number };
export const T = Object.fromEntries(Object.entries(NOTES).map(([k, v]) => [k, v[0]])) as Tuning;
export const seasonSteps = () => Math.round(T.season / STEP);
