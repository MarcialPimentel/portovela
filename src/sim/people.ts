// Walking, working, carrying, eating. Nobody is ever stuck: anyone without a street or a job gathers by hand.
import { place, type Good } from '../data/places.ts';
import { STOCK, T } from '../data/tuning.ts';
import { roll } from './chance.ts';
import { favour, helpFrom, strength, tradeFor } from './estates.ts';
import { side } from './feelings.ts';
import { allTiles, ground, helped } from './land.ts';
import { afford, building, cache, centre, family, hands, secs, spend, stage, tell, tx, tz, type Building, type Person, type Town } from './state.ts';
import { DIRT, far, leaveBy, onward, wayTo } from './ways.ts';

/** How much the town wants more of something. It falls as stock grows and never reaches nothing, so nobody stops because there's "enough". */
export const need = (w: Town, g: Good) => {
  const share = w.goods[g] / (STOCK[g][0] + STOCK[g][1] * w.people.length);
  return (share < 1 ? 1.5 - share : 0.5 / share) * (g === 'food' && w.goods.food < w.people.length * 1.5 ? 3 : 1);
};
export const workers = (w: Town, b: Building) => w.people.filter((p) => p.job === b.id).length;
const fishes = (w: Town, p: Person) => !!p.fam && family(w, p.fam)?.want === 'sea';
const tradeOf = (w: Town, p: Person, b: Building) => { const f = p.fam && family(w, p.fam); return !!f && tradeFor(f).includes(b.kind); };
const carries = (w: Town, p: Person, b: Building, help = helpFrom(w, b)) => place(b.kind).load! + (tradeOf(w, p, b) ? 1 : 0) + (b.up ? T.upLoad : 0) + help;

/** What should this person do next? They like their family's trade, a short walk, and whatever the town is short of. */
export function pickJob(w: Town, p: Person): number {
  const home = building(w, p.home);
  if (!home || stage(w, p) === 'child') return 0;
  let best = 0, top = fishes(w, p) ? need(w, 'food') * 0.24 : 0;
  for (const b of w.buildings) {
    const spec = place(b.kind);
    if (!spec.hands || b.shut) continue;
    const others = w.people.filter((q) => q.job === b.id && q !== p);
    if (others.length >= hands(b)) continue;
    const d = far(w, home, b);
    if (d === Infinity) continue;
    let s = 0;
    if (spec.group === 'shop') s = !b.fam || b.fam === p.fam ? 3 : 0; // the player's shops take anyone
    else if (spec.group === 'church') s = raising(w, b) && afford(w, PIECE) && (!p.fam || (side(w, p.fam) === 'with' && others.filter((q) => q.fam === p.fam).length < 2)) && w.goods.food > w.people.length ? 2 : 0;
    else if (spec.makes) {
      if (spec.uses && !afford(w, spec.uses)) continue;
      s = (need(w, spec.makes) * carries(w, p, b)) / (T.workTime + (2 * d) / DIRT / T.walk);
      if (!others.length && w.goods[spec.makes] < 1 && w.goods.food > w.people.length) s *= T.firstHand; // or farms, with their bigger loads, would always win and the church would wait on tools
    }
    if (p.job === b.id) s *= 1.2;
    if (s > top) { top = s; best = b.id; }
  }
  return best;
}
/** What one piece of the church takes. Without it builders go back to other work, or nobody would be left to make the tools */
const PIECE = { stone: T.churchStone, wood: T.churchWood, tools: T.churchTools };
/** The church goes up once enough families are with you */
export const raising = (w: Town, b: Building) => b.kind === 'church' && !w.church && w.families.filter((f) => f.gone === undefined && f.side === 'with').length >= T.churchFamilies;

const pace = (w: Town, p: Person) => T.walk * 0.1 * { child: 0.8, young: 1, grown: 1, elder: 0.75 }[stage(w, p)];
function toward(p: Person, x: number, z: number, by: number) {
  const dx = x - p.x, dz = z - p.z, d = Math.hypot(dx, dz);
  if (d <= by) { p.x = x; p.z = z; return true; }
  p.x += (dx / d) * by; p.z += (dz / d) * by;
  return false;
}
export function goIn(w: Town, p: Person, b: Building | undefined, rest = 1 + roll(w.luck) * 3) {
  p.doing = 'in'; p.inside = b?.id ?? 0; p.goal = 0; p.then = ''; p.next = -1; p.until = w.t + secs(rest);
  if (b) Object.assign(p, centre(b));
}
/** Straight across open ground, for what needs no street: coming ashore, gathering, waving, playing */
export function stroll(p: Person, tile: number, then: Person['then']) { p.doing = 'stroll'; p.next = tile; p.then = then; p.inside = 0; p.goal = 0; }
export function goHome(w: Town, p: Person) {
  const h = building(w, p.home);
  if (h) stroll(p, h.tile, 'home'); else goIn(w, p, undefined);
}
function walkTo(w: Town, p: Person, from: Building, b: Building) {
  const door = leaveBy(w, from, b);
  if (door < 0) return false;
  p.doing = 'walk'; p.goal = b.id; p.next = door; p.inside = 0;
  return true;
}
/** Where a load goes: home, or a store if that's a shorter walk */
function drop(w: Town, p: Person, from: Building) {
  const home = building(w, p.home), all = w.buildings.filter((b) => b.kind === 'store' && !b.shut);
  if (home) all.push(home);
  return all.map((b) => ({ b, d: far(w, from, b) })).filter((o) => o.d < Infinity).sort((a, b) => a.d - b.d || a.b.id - b.b.id)[0]?.b;
}
function gather(w: Town, p: Person) {
  const fish = fishes(w, p), low = w.goods.food < w.people.length * 3 || (fish && need(w, 'food') > 0.3);
  const food = p.hunger > 1 || (low && !(w.goods.wood < T.handWood && roll(w.luck) < 0.5)); // or a town with no wood could never build its first farm
  if (!food && roll(w.luck) < T.rest) return idle(w, p);
  const want = food ? (fish ? '.' : 'T.') : 'T', near = allTiles(w).filter((t) => want.includes(ground(w, t)) && Math.hypot(tx(t) - p.x, tz(t) - p.z) < 26);
  if (!near.length) return goIn(w, p, building(w, p.home), 5);
  near.sort((a, b) => Math.hypot(tx(a) - p.x, tz(a) - p.z) - Math.hypot(tx(b) - p.x, tz(b) - p.z) || a - b);
  p.load = food ? (fish ? T.handFish : T.handFood) : 1; p.carry = '';
  stroll(p, near[Math.floor(roll(w.luck) * Math.min(near.length, 14))], 'gather');
}
/** Nothing needs doing: a walk, a chat at the tavern or by the church */
function idle(w: Town, p: Person) {
  const home = building(w, p.home)!, near = w.buildings.filter((b) => b.kind === 'tavern' || b.kind === 'well' || b.kind === 'church' || b === home), c = centre(near[Math.floor(roll(w.luck) * near.length)]);
  const t = Math.round(c.z + (roll(w.luck) - 0.5) * 8) * 256 + Math.round(c.x + (roll(w.luck) - 0.5) * 8);
  if (',.'.includes(ground(w, t) || '~') && !cache(w).room[t]) stroll(p, t, 'play'); else goIn(w, p, home, 4);
}
function decide(w: Town, p: Person) {
  const home = building(w, p.home), b = building(w, p.inside);
  if (!home) return goIn(w, p, undefined, 3);
  if (p.carry && (b === home || b?.kind === 'store')) { w.goods[p.carry] += p.load; tell(w, { k: 'load', b: b.id }); p.carry = ''; p.load = 0; }
  if (stage(w, p) === 'child') {
    if (roll(w.luck) < 0.5) return goIn(w, p, home, 6);
    return idle(w, p);
  }
  if (p.hunger >= 3 && !p.carry) return gather(w, p);
  if (!b) return goHome(w, p);
  if (b === home || b.kind === 'store') p.job = pickJob(w, p);
  const job = building(w, p.job);
  if (!job) { p.job = 0; return b === home ? gather(w, p) : goHome(w, p); }
  if (b === job) return walkTo(w, p, b, drop(w, p, b) ?? home) ? undefined : goHome(w, p);
  if (!walkTo(w, p, b, job)) { p.job = 0; goHome(w, p); }
}
/** Tools wear out faster while the smiths are against you */
const wear = (w: Town) => T.wear * (strength(w, 'forge') < 0 ? 2 : 1);
function finishWork(w: Town, p: Person) {
  const b = building(w, p.inside), spec = b && place(b.kind);
  if (!b || !spec) return;
  if (b.kind === 'church') {
    if (raising(w, b) && afford(w, PIECE)) { spend(w, PIECE); b.work++; tell(w, { k: 'piece', b: b.id }); }
  } else if (spec.makes) {
    if (spec.uses) { if (!afford(w, spec.uses)) return; spend(w, spec.uses); }
    p.carry = spec.makes; p.load = carries(w, p, b);
    if (spec.makes !== 'tools' && w.goods.tools >= wear(w)) { w.goods.tools -= wear(w); p.load++; } // tools do more work, and wear out
    b.made += p.load;
  }
}
function arrive(w: Town, p: Person, b: Building) {
  if (b.id === p.job) {
    const long = place(b.kind).group === 'shop' ? 25 : b.kind === 'church' ? T.workTime * 1.5 : b.kind === 'smithy' && favour(w, 'hush') ? T.workTime * T.hush : T.workTime;
    goIn(w, p, b, long * (0.85 + roll(w.luck) * 0.3)); p.doing = 'work';
  } else goIn(w, p, b);
}
/** With plenty in store people live better: bigger meals, warmer homes. How many times more they use, up to `T.feast` */
export const lavish = (w: Town, g: 'food' | 'wood' | 'stone') => Math.max(1, Math.min(T.feast, w.goods[g] / (g === 'food' ? w.people.length * T.plenty : (STOCK[g][0] + STOCK[g][1] * w.people.length) * 1.5)));
/** Good news travels: the better people eat, the fuller the boats (blocks.ts) */
export const feast = (w: Town) => lavish(w, 'food');
/** What one person eats at a meal. In lean times everyone eats plainly, so a town can always climb out. */
export const meal = (w: Town, home?: Building) => T.bite * (home && helped(w, 'bakery', home) ? T.baker : 1) * (w.lean ? 1 : (1 + T.table * (home?.level ?? 0)) * feast(w));
export function stepPerson(w: Town, p: Person) {
  if (w.t >= p.meal) {
    const home = building(w, p.home), bite = meal(w, home);
    p.meal = w.t + secs(T.meal);
    if (home?.level) for (const [g, n] of [['wood', T.fire], ['stone', T.mend]] as const) if (w.goods[g] >= T.spare + n * home.level * lavish(w, g)) w.goods[g] -= n * home.level * lavish(w, g); // better homes take more keeping. With none left they only wait longer to improve
    if (w.goods.food >= bite) { w.goods.food -= bite; p.hunger = Math.max(0, p.hunger - 2); } else p.hunger++;
  }
  if (p.doing === 'wave') return;
  if (p.doing === 'in') { if (w.t >= p.until) decide(w, p); return; }
  if (p.doing === 'work') { if (w.t >= p.until) { finishWork(w, p); p.doing = 'in'; decide(w, p); } return; }
  if (p.doing === 'gather') {
    if (w.t < p.until) return;
    if (p.then !== 'play') { p.carry = p.load > 1 ? 'food' : 'wood'; if (p.carry === 'food' && p.hunger > 0) { p.hunger = 0; p.load--; } }
    return goHome(w, p);
  }
  if (p.doing === 'stroll') {
    if (p.then === 'home' && !building(w, p.home)) return goIn(w, p, undefined);
    if (!toward(p, tx(p.next), tz(p.next), pace(w, p) * 0.8)) return;
    if (p.then === 'home') return goIn(w, p, building(w, p.home));
    if (p.then === 'wave') { p.doing = 'wave'; return; }
    p.doing = 'gather'; p.until = w.t + secs(T.gatherTime * (0.7 + roll(w.luck) * 0.6));
    return;
  }
  const goal = building(w, p.goal);
  if (!goal || !w.streets[p.next]) return goHome(w, p); // the street or the place is gone
  if (!toward(p, tx(p.next), tz(p.next), pace(w, p) * (w.streets[p.next] === 2 ? T.paved : 1))) return;
  if (wayTo(w, goal).get(p.next) === 0) return arrive(w, p, goal);
  const on = onward(w, p.next, goal);
  if (on < 0) goHome(w, p); else p.next = on;
}
