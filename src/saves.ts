// Towns kept in this browser: three automatic saves that take turns, one by hand, and the last town you left for a new one.
import { read, write, type Read } from './sim/save.ts';
import type { Town } from './sim/state.ts';
const KEY = 'portovela:', AUTO = ['auto-0', 'auto-1', 'auto-2'];
export type Slot = { id: string; at: number; read: Read };
const raw = (id: string) => { try { return localStorage.getItem(KEY + id); } catch { return null; } };
function open(id: string): Slot | undefined {
  const text = raw(id);
  if (!text) return;
  try { const o = JSON.parse(text); return { id, at: Number(o.at) || 0, read: read(o.town) }; } catch { return { id, at: 0, read: { why: 'damaged' } }; }
}
const kept = () => { try { return Object.keys(localStorage).filter((k) => k.startsWith(`${KEY}kept-`)).map((k) => k.slice(KEY.length)); } catch { return []; } };
/** Newest first, damaged and newer ones included so the player is told about them */
export const slots = () => [...AUTO, 'hand', 'before', ...kept()].map(open).filter((s) => !!s).sort((a, b) => b.at - a.at);
function put(id: string, w: Town) {
  try {
    const old = open(id);
    if (old && ('why' in old.read || old.read.old)) localStorage.setItem(`${KEY}kept-${id}-${Date.now()}`, raw(id)!); // one we can't read, or from an older version, is moved aside and never written over
    localStorage.setItem(KEY + id, JSON.stringify({ at: Date.now(), town: write(w) }));
    return true;
  } catch { return false; }
}
export const saveByHand = (w: Town) => put('hand', w);
/** Takes an empty place or the oldest one, and leaves unreadable ones until last */
export function saveAuto(w: Town) {
  const age = (id: string) => { const s = open(id); return !s ? -1 : 'why' in s.read ? Infinity : s.at; };
  return put(AUTO.map((id) => ({ id, n: age(id) })).sort((a, b) => (a.n === b.n ? 0 : a.n - b.n))[0].id, w);
}
export const keepBefore = (w: Town) => put('before', w);
