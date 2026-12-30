// Towns kept in this browser: three automatic saves that take turns, one by hand, and the last town you left for a new one.
import { read, write, type Read } from './sim/save.ts';
import type { Town } from './sim/state.ts';
const KEY = 'portovela:', AUTO = ['auto-0', 'auto-1', 'auto-2'];
export type Slot = { id: string; at: number; read: Read };
function open(id: string): Slot | undefined {
  let raw: string | null = null;
  try { raw = localStorage.getItem(KEY + id); } catch { return; }
  if (!raw) return;
  try { const o = JSON.parse(raw); return { id, at: Number(o.at) || 0, read: read(o.town) }; } catch { return { id, at: 0, read: { why: 'damaged' } }; }
}
/** Newest first, damaged and newer ones included so the player is told about them */
export const slots = () => [...AUTO, 'hand', 'before'].map(open).filter((s) => !!s).sort((a, b) => b.at - a.at);
/** Never writes over a town made by a newer build */
function put(id: string, w: Town) {
  const old = open(id)?.read;
  if (old && 'why' in old && old.why === 'newer') return false;
  try { localStorage.setItem(KEY + id, JSON.stringify({ at: Date.now(), town: write(w) })); return true; } catch { return false; }
}
export const saveByHand = (w: Town) => put('hand', w);
/** Writes over the oldest automatic save that isn't from a newer build */
export function saveAuto(w: Town) {
  const old = AUTO.map((id) => ({ id, s: open(id) })).filter(({ s }) => !s || !('why' in s.read) || s.read.why !== 'newer').sort((a, b) => (a.s?.at ?? 0) - (b.s?.at ?? 0))[0];
  return !!old && put(old.id, w);
}
export const keepBefore = (w: Town) => put('before', w);
