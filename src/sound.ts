// The sounds Marz kept (docs/pipeline/04-audio.md). Nothing plays before the first click, and nothing is told by sound alone.
const files = import.meta.glob('./sounds/*.ogg', { eager: true, query: '?url', import: 'default' }) as Record<string, string>;
const url = (n: string) => files[`./sounds/${n}.ogg`];
let ctx: AudioContext | undefined, out: GainNode, volume = 0.7;
const ready = new Map<string, Promise<AudioBuffer | undefined>>();
try { volume = Number(localStorage.getItem('portovela:volume') ?? 0.7); } catch { /* private window */ }
const load = (n: string) => { let b = ready.get(n); if (!b) { b = fetch(url(n)).then((r) => r.arrayBuffer()).then((d) => ctx!.decodeAudioData(d)).catch(() => undefined); ready.set(n, b); } return b; };
export function wake() {
  if (ctx) { if (ctx.state === 'suspended') void ctx.resume(); return; }
  if (typeof AudioContext === 'undefined') return;
  ctx = new AudioContext(); out = ctx.createGain(); out.gain.value = volume; out.connect(ctx.destination);
  void load('village-loop').then((b) => { if (!b || !ctx) return; const s = ctx.createBufferSource(), g = ctx.createGain(); g.gain.value = 0.5; s.buffer = b; s.loop = true; s.connect(g).connect(out); s.start(); });
}
export const getVolume = () => volume;
export function setVolume(v: number) { volume = v; if (ctx) out.gain.setTargetAtTime(v, ctx.currentTime, 0.03); try { localStorage.setItem('portovela:volume', String(v)); } catch { /* private window */ } }
let loud = volume || 0.7;
export function mute() { if (volume) { loud = volume; setVolume(0); } else setVolume(loud); }
const last = new Map<string, number>();
export function play(n: string, level = 1, takes = 0) {
  if (!ctx || !volume) return;
  const now = ctx.currentTime;
  if (now - (last.get(n) ?? -1) < 0.05) return;
  last.set(n, now);
  void load(takes ? `${n}-${1 + Math.floor(Math.random() * takes)}` : n).then((b) => { if (!b || !ctx) return; const s = ctx.createBufferSource(), g = ctx.createGain(); g.gain.value = level; s.buffer = b; s.playbackRate.value = 0.96 + Math.random() * 0.08; s.connect(g).connect(out); s.start(); });
}
/** Three families have a recorded tune; the rest borrow one until theirs are made */
export const TUNE: Record<string, string> = { rosa: 'rosa', marino: 'marino', ferro: 'ferro', bellini: 'marino', conti: 'ferro', vitale: 'rosa', galli: 'rosa', serra: 'marino' };
