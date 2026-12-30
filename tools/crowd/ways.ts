// Streets and finding the way. One "distance map" per destination, shared by everyone going there, over street tiles only.
export const FAR = 65535;
const DIRT = 17, PAVED = 10; // time to cross a tile: paving is 1.7 times faster
const TURNS = DIRT + 1;

export class Ways {
  size: number;
  /** street slot on each ground tile, or -1 */
  slot: Int32Array;
  tile: Int32Array;
  paved: Uint8Array;
  /** the four neighbours of each slot, or -1 */
  next: Int32Array;
  used = 0;
  free: number[] = [];
  /** one map per destination, and the change it was last built for */
  maps: Uint16Array[] = [];
  goal: number[] = [];
  built: number[] = [];
  change = 1;
  urgent = new Set<number>();
  private turn = 0;
  private bucket: Int32Array[];
  private count = new Int32Array(TURNS);
  private cap: number;

  constructor(size: number, cap: number) {
    this.size = size;
    this.cap = cap;
    this.slot = new Int32Array(size * size).fill(-1);
    this.tile = new Int32Array(cap).fill(-1);
    this.paved = new Uint8Array(cap);
    this.next = new Int32Array(cap * 4).fill(-1);
    this.bucket = Array.from({ length: TURNS }, () => new Int32Array(cap * 4));
  }

  private around(tile: number, d: number) {
    const x = tile % this.size;
    if (d === 0) return x + 1 < this.size ? tile + 1 : -1;
    if (d === 1) return tile + this.size < this.slot.length ? tile + this.size : -1;
    if (d === 2) return x > 0 ? tile - 1 : -1;
    return tile - this.size;
  }

  add(tile: number, paved = false) {
    if (this.slot[tile] >= 0) return false;
    if (!this.free.length && this.used === this.cap) throw new Error('out of street tiles');
    const s = this.free.pop() ?? this.used++;
    this.slot[tile] = s;
    this.tile[s] = tile;
    this.paved[s] = paved ? 1 : 0;
    for (let d = 0; d < 4; d++) {
      const t = this.around(tile, d), n = t < 0 ? -1 : this.slot[t];
      this.next[s * 4 + d] = n;
      if (n >= 0) this.next[n * 4 + ((d + 2) & 3)] = s;
    }
    for (const m of this.maps) m[s] = FAR; // a reused slot must not keep its old distance
    this.change++;
    return true;
  }

  remove(tile: number) {
    const s = this.slot[tile];
    if (s < 0) return false;
    for (let d = 0; d < 4; d++) {
      const n = this.next[s * 4 + d];
      if (n >= 0) this.next[n * 4 + ((d + 2) & 3)] = -1;
      this.next[s * 4 + d] = -1;
    }
    this.slot[tile] = -1;
    this.tile[s] = -1;
    this.free.push(s);
    this.change++;
    return true;
  }

  /** A new destination, given its street tile. */
  destination(tile: number) {
    this.maps.push(new Uint16Array(this.cap));
    this.goal.push(tile);
    this.built.push(0);
    this.build(this.maps.length - 1);
    return this.maps.length - 1;
  }

  build(id: number) {
    const map = this.maps[id].fill(FAR), { bucket, count, next, paved } = this, start = this.slot[this.goal[id]];
    this.built[id] = this.change;
    this.urgent.delete(id);
    if (start < 0) return;
    count.fill(0);
    map[start] = 0;
    bucket[0][count[0]++] = start;
    let left = 1;
    for (let at = 0; left > 0; at++) {
      const b = at % TURNS, list = bucket[b];
      while (count[b] > 0) {
        const s = list[--count[b]];
        left--;
        if (map[s] !== at) continue; // a shorter way was found meanwhile
        const cost = at + (paved[s] ? PAVED : DIRT);
        for (let k = s * 4; k < s * 4 + 4; k++) {
          const n = next[k];
          if (n >= 0 && map[n] > cost) {
            map[n] = cost;
            const c = cost % TURNS;
            bucket[c][count[c]++] = n;
            left++;
          }
        }
      }
    }
  }

  /** Rebuild a few out-of-date maps: the ones somebody is stuck without first, then the rest in turn. */
  refresh(most: number) {
    for (const id of this.urgent) {
      if (most-- <= 0) return;
      this.build(id);
    }
    for (let i = 0; i < this.maps.length && most > 0; i++) {
      const id = this.turn = (this.turn + 1) % this.maps.length;
      if (this.built[id] !== this.change) { this.build(id); most--; }
    }
  }

  fresh() { return this.built.every((b) => b === this.change); }

  /** Somebody can't get on with this map. Rebuild it soon, unless it is already up to date: then there is no way at all. */
  hurry(id: number) {
    if (this.built[id] === this.change) return false;
    this.urgent.add(id);
    return true;
  }

  /** The neighbour that is closer to the destination, or -1 when this map no longer helps. */
  step(id: number, s: number) {
    const map = this.maps[id];
    let best = -1, d = map[s];
    for (let k = s * 4; k < s * 4 + 4; k++) {
      const n = this.next[k];
      if (n >= 0 && map[n] < d) { d = map[n]; best = n; }
    }
    return best;
  }
}
