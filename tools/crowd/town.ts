// The crowd test's town: 1,000 people with somewhere to be. Plain data and rules, no drawing. A test, not the game.
import { Ways } from './ways.ts';

export const SIZE = 256, STREETS = 10_000, BUILDINGS = 400, KINDS = 40, FAMILIES = 12;
export const STEP = 0.1; // seconds
export const IDLE = 0, WALK = 1, CARRY = 2, WORK = 3, WAVE = 4;
const PACE = 2.6 * STEP, REBUILDS = 4;
const HOME = 0, JOB = 1, SHOP = 2;

export type Building = { x: number; z: number; kind: number; use: number; family: number; turn: number; near: number[] };

export function chance(seed: number) {
  return () => {
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export class Town {
  ways = new Ways(SIZE, STREETS + 2000);
  buildings: Building[] = [];
  n: number;
  steps = 0;
  /** where each person is now and was a step ago, for smooth drawing */
  x: Float32Array; z: Float32Array; px: Float32Array; pz: Float32Array;
  act: Uint8Array; family: Uint8Array; age: Uint8Array;
  /** seconds since they last got anywhere, for the test's own checks */
  stuck: Uint16Array;
  mood: Float32Array;
  plans = new Array<number>(FAMILIES).fill(0);
  private from: Int32Array; private to: Int32Array; private part: Float32Array;
  private goal: Int32Array; private rest: Int32Array; private stage: Uint8Array;
  private home: Int32Array; private job: Int32Array; private food: Float32Array;
  private rnd: () => number;

  constructor(people: number, seed = 1500) {
    const rnd = this.rnd = chance(seed), n = this.n = people;
    this.x = new Float32Array(n); this.z = new Float32Array(n); this.px = new Float32Array(n); this.pz = new Float32Array(n);
    this.act = new Uint8Array(n); this.family = new Uint8Array(n); this.age = new Uint8Array(n);
    this.stuck = new Uint16Array(n); this.mood = new Float32Array(n);
    this.from = new Int32Array(n); this.to = new Int32Array(n).fill(-1); this.part = new Float32Array(n);
    this.goal = new Int32Array(n); this.rest = new Int32Array(n); this.stage = new Uint8Array(n);
    this.home = new Int32Array(n); this.job = new Int32Array(n); this.food = new Float32Array(n);

    // streets every 13 tiles, then side lanes until there are 10,000 tiles
    const w = this.ways;
    let laid = 0;
    const lay = (x: number, z: number, paved: boolean) => { if (laid < STREETS && w.add(z * SIZE + x, paved)) laid++; };
    for (let a = 6; a < SIZE; a += 13) for (let b = 6; b <= 253; b++) { lay(a, b, a % 5 === 0); lay(b, a, a % 5 === 0); }
    while (laid < STREETS) {
      const a = 6 + 13 * Math.floor(rnd() * 19), b = 6 + 13 * Math.floor(rnd() * 19) + 6;
      for (let i = 0; i <= 13; i++) lay(a + i, b, false);
    }
    // buildings beside streets, on free ground
    const taken = new Set<number>();
    while (this.buildings.length < BUILDINGS) {
      const s = Math.floor(rnd() * w.used), tile = w.tile[s], side = Math.floor(rnd() * 4), dx = [2, 0, -2, 0][side], dz = [0, 2, 0, -2][side];
      const x = (tile % SIZE) + dx, z = Math.floor(tile / SIZE) + dz;
      if (x < 2 || z < 2 || x > SIZE - 3 || z > SIZE - 3) continue;
      const ground: number[] = [];
      for (let i = -1; i <= 1; i++) for (let j = -1; j <= 1; j++) ground.push((z + j) * SIZE + x + i);
      if (ground.some((t) => w.slot[t] >= 0 || taken.has(t))) continue;
      ground.forEach((t) => taken.add(t));
      w.destination(tile);
      const i = this.buildings.length, use = i % 8 < 5 ? HOME : i % 8 < 7 ? JOB : SHOP;
      this.buildings.push({ x, z, kind: i % KINDS, use, family: Math.floor(rnd() * FAMILIES), turn: side, near: [] });
    }
    for (const b of this.buildings) this.buildings.forEach((o, i) => { if (o !== b && Math.hypot(o.x - b.x, o.z - b.z) < 20) b.near.push(i); });
    const of = (use: number) => this.buildings.flatMap((b, i) => (b.use === use ? [i] : []));
    const homes = of(HOME), jobs = of(JOB);
    this.shops = of(SHOP);
    this.doors = [...w.goal];
    for (let i = 0; i < n; i++) {
      this.home[i] = homes[i % homes.length];
      this.job[i] = jobs[Math.floor(rnd() * jobs.length)];
      this.family[i] = this.buildings[this.home[i]].family;
      this.age[i] = Math.floor(rnd() * 4);
      this.food[i] = 20 + rnd() * 60;
      this.goal[i] = this.job[i];
      this.from[i] = w.slot[w.goal[rnd() < 0.5 ? this.home[i] : this.job[i]]];
      this.rest[i] = Math.floor(rnd() * 100);
      this.place(i);
      this.px[i] = this.x[i]; this.pz[i] = this.z[i];
    }
  }
  private shops: number[];
  private doors: number[];

  /** Work out where a person stands: between two street tiles, on their own right-hand side. */
  private place(i: number) {
    const w = this.ways, a = w.tile[this.from[i]], b = this.to[i] >= 0 ? w.tile[this.to[i]] : a, p = this.part[i];
    const ax = a % SIZE, az = Math.floor(a / SIZE), dx = (b % SIZE) - ax, dz = Math.floor(b / SIZE) - az, side = 0.16 + (i % 5) * 0.05;
    this.x[i] = ax + dx * p - dz * side;
    this.z[i] = az + dz * p + dx * side;
  }

  step() {
    const w = this.ways, now = ++this.steps, { n } = this;
    this.px.set(this.x); this.pz.set(this.z);
    for (let i = 0; i < n; i++) {
      if (i % 10 === now % 10) this.think(i);
      if (this.rest[i] > now) continue;
      if (this.to[i] < 0 && !this.choose(i)) continue;
      this.stuck[i] = 0;
      this.part[i] += w.paved[this.from[i]] ? PACE * 1.7 : PACE;
      if (this.part[i] >= 1) {
        this.from[i] = this.to[i];
        this.part[i] -= 1;
        this.to[i] = -1;
        if (!this.choose(i)) this.part[i] = 0;
      }
      this.place(i);
    }
    if (now % 50 === 0) for (let f = 0; f < FAMILIES; f++) this.plan(f);
    w.refresh(REBUILDS);
  }

  /** Pick the next street tile. False when they arrived, or have to wait for a new way to be found. */
  private choose(i: number) {
    const w = this.ways, goal = this.goal[i];
    if (w.maps[goal][this.from[i]] === 0) { this.arrive(i); return false; }
    const next = w.step(goal, this.from[i]);
    if (next < 0) { w.hurry(goal); this.act[i] = IDLE; this.stuck[i]++; return false; }
    this.to[i] = next;
    this.act[i] = this.stage[i] === 1 ? CARRY : WALK;
    return true;
  }

  private arrive(i: number) {
    const at = this.buildings[this.goal[i]].use;
    this.stuck[i] = 0;
    this.rest[i] = this.steps + 15 + Math.floor(this.rnd() * 40);
    this.act[i] = at === JOB ? WORK : IDLE;
    if (at === SHOP) this.food[i] = 80;
    // work, then carry something home or to a shop, then start again
    if (at === JOB) { this.stage[i] = 1; this.goal[i] = this.food[i] < 40 ? this.shops[i % this.shops.length] : this.home[i]; }
    else { this.stage[i] = 0; this.goal[i] = this.job[i]; }
  }

  /** Once a second: how hungry they are, and how they feel about where they live. */
  private think(i: number) {
    this.food[i] -= 0.6;
    const home = this.buildings[this.home[i]];
    let kin = 0, noise = 0;
    for (const o of home.near) {
      const b = this.buildings[o];
      if (b.family === home.family) kin++;
      if (b.use !== HOME) noise += 1 / (1 + Math.hypot(b.x - home.x, b.z - home.z));
    }
    const want = Math.max(0, Math.min(1, 0.5 + kin * 0.1 - noise + (this.food[i] > 20 ? 0.2 : -0.3)));
    this.mood[i] += (want - this.mood[i]) * 0.1;
    if (this.rest[i] > this.steps && this.mood[i] > 0.9 && this.act[i] === IDLE) this.act[i] = WAVE;
  }

  /** Every five seconds each family weighs every spot in town and picks one to want. */
  private plan(f: number) {
    let best = -1, top = -1;
    this.buildings.forEach((b, i) => {
      let score = b.use === SHOP ? 0.5 : 0;
      for (const o of b.near) if (this.buildings[o].family === f) score++;
      if (score > top) { top = score; best = i; }
    });
    this.plans[f] = best;
  }

  addStreet(tile: number) {
    if (!this.ways.add(tile)) return;
    this.doors.forEach((d, i) => { if (d === tile) this.ways.goal[i] = d; });
  }

  /** Pull a street tile up. Anyone on it, or about to step on it, moves to the nearest street that is left. Returns how many. */
  removeStreet(tile: number) {
    const w = this.ways, gone = w.slot[tile];
    if (!w.remove(tile)) return 0;
    let moved = 0;
    // a building whose doorstep is gone is reached from the nearest street instead, until it is laid again
    for (let i = 0; i < w.goal.length; i++) if (w.goal[i] === tile) w.goal[i] = w.tile[this.nearest(tile)];
    for (let i = 0; i < this.n; i++) {
      if (this.to[i] === gone) { this.to[i] = -1; this.part[i] = 0; moved++; }
      if (this.from[i] !== gone) continue;
      moved++;
      if (this.to[i] >= 0) { this.from[i] = this.to[i]; this.to[i] = -1; this.part[i] = 0; }
      else this.from[i] = this.nearest(tile);
    }
    return moved;
  }

  private nearest(tile: number) {
    const x = tile % SIZE, z = Math.floor(tile / SIZE);
    for (let r = 1; r < SIZE; r++) for (let i = -r; i <= r; i++) for (const [a, b] of [[i, r - Math.abs(i)], [i, Math.abs(i) - r]]) {
      const s = x + a < 0 || x + a >= SIZE || z + b < 0 || z + b >= SIZE ? -1 : this.ways.slot[(z + b) * SIZE + x + a];
      if (s >= 0) return s;
    }
    throw new Error('no streets left');
  }

  /** What must always hold: nobody stands on, or heads for, a street tile that isn't there. */
  lost() {
    let bad = 0;
    for (let i = 0; i < this.n; i++) if (this.ways.tile[this.from[i]] < 0 || (this.to[i] >= 0 && this.ways.tile[this.to[i]] < 0)) bad++;
    return bad;
  }
}

/** The two streets of the drag test, about 30 tiles each: a new one through the middle of town, and a busy one that is already there. */
const across = (z: number) => Array.from({ length: 30 }, (_, i) => z * SIZE + 112 + i);
export const DRAG = across(131).filter((t) => (t % SIZE) % 13 !== 6), BUSY = across(123); // the new one leaves the crossings alone
