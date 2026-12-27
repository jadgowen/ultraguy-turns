// Getting the timing right. Pure: how far off you were (in ms: minus is early) goes in, and how good that was comes out.
// `k` stretches everything, for easier timing and for thumbs. Nothing here's ever needed: miss, and you get an ordinary go.
import type { HeroId, Look } from './data';

/** What you did about something coming at you. `push`: you PUSHED IN, so it misses. Every blow of it, and you hit back, and it's your go next. */
export type Guard = 'dodge' | 'push';
/** `well`: how well an attack was timed, nought to three. `guard`: what you did about theirs, blow by blow (or one for all of them). */
export interface Timing { well?: number; guard?: Guard | null | readonly (Guard | null)[] }

const PUSH = 75, EARLY = 280, LATE = 110;
/** How long after it lands you've still got. Never stretched much, or it'd feel late. */
export const grace = (k: number): number => LATE * Math.min(k, 1.25);
export const guarded = (off: number, k = 1): Guard | null => (Math.abs(off) <= Math.min(PUSH * k, off > 0 ? grace(k) : Infinity) ? 'push' : off < 0 && off >= -EARLY * k ? 'dodge' : off > 0 && off <= grace(k) ? 'dodge' : null);

/** When each blow lands, after the first: `gaps` are between them. */
export const landings = (first: number, gaps: readonly number[] = []): number[] => gaps.reduce((t, g) => [...t, t[t.length - 1] + g], [first]);
/** Several blows, a press each. Which one a press at `t` was for, out of the ones not `got` yet, and how it did. Nobody's: a second tap at the last one. */
export function answer(t: number, lands: readonly number[], got: readonly unknown[], k = 1): { i: number; guard: Guard | null } | null {
  const i = got.length;
  if (i >= lands.length) return null;
  const off = t - lands[i], gap = i ? lands[i] - lands[i - 1] : Infinity;
  return off < -gap * 0.6 ? null : { i, guard: guarded(off, k) };
}

/** ULTRAGUY: hold it, and let go at the top. */
export const HOLD = 800;
export const held = (off: number, k = 1): number => { const d = Math.abs(off) / k; return d <= 70 ? 3 : d <= 150 ? 2 : d <= 270 ? 1 : 0; };
/** RIVET: three with the hammer, each sooner than the last. When they land, from the start. */
export const BLOWS = [650, 1110, 1430] as const;
export const struck = (off: number, k = 1): boolean => Math.abs(off) <= Math.min(140, 95 * k);
/** PIP: says it, then you say it back. The gaps between three bwees. */
export const TUNES = [[230, 230], [230, 460], [460, 230], [460, 460]] as const;
export const echoed = (off: number, k = 1): boolean => Math.abs(off) <= 105 * k;

/** CULL: a frame that swings across and back, quicker each time. When it's dead on, from the start. */
export const PASSES = [820, 1520, 2100] as const;
/** Where the frame is, from -1 to 1: nought's dead on. */
export function swing(t: number): number {
  const i = Math.max(1, PASSES.findIndex((p) => t < p) < 0 ? PASSES.length - 1 : PASSES.findIndex((p) => t < p)), a = PASSES[i - 1], b = PASSES[i];
  return Math.sin(((t - a) / (b - a) + i - 1) * Math.PI);
}
export const lined = (t: number, k = 1): number => { const d = Math.min(...PASSES.map((p) => Math.abs(t - p))) / k; return d <= 60 ? 3 : d <= 115 ? 2 : d <= 200 ? 1 : 0; };
/** TOCK: the ring's late. It comes so far, hangs on for one of these, and then it comes the rest of the way. */
export const HANGS = [380, 620, 900] as const, COMES = 420, REST = 520;

/** DASH: as much as you can get through the letterbox before the flap comes down. How many for one, two and three; and how long you've got. */
export const FLAP = 1500, POSTED = [3, 5, 8] as const;
export const posted = (n: number, k = 1): number => POSTED.filter((want) => n >= Math.max(1, Math.round(want / k))).length;

/** STILE: five of them, one after the other. Let the ones with a ticket through, and leave the ones without. Who's got one, and when they get to the gate. */
export const LINES = [[1, 1, 0, 1, 1], [1, 0, 1, 1, 0], [1, 1, 0, 0, 1], [1, 0, 1, 0, 1], [1, 1, 1, 0, 1]] as const, COMING = [1000, 1480, 1920, 2360, 2760] as const;
/** Which of them that press was for, if it was anybody. (Never so wide that it could've been two) */
export const atGate = (t: number, k = 1): number => { const i = COMING.reduce((b, c, i) => (Math.abs(t - c) < Math.abs(t - COMING[b]) ? i : b), 0); return Math.abs(t - COMING[i]) <= Math.min(195, 135 * k) ? i : -1; };
/** Nobody who should've been kept out, and nobody who shouldn't. */
export const admitted = (wrong: number): number => Math.max(0, 3 - wrong);

/** TWO OF YOU: one for you, one for them, and one for the both of you. When, from the start. It's never quite the same twice. */
export const PAIRS = [[720, 1240, 1980], [720, 1460, 1980], [720, 1140, 1820]] as const;

/** Whose attacks have a knack to them. */
export const KNACK: readonly HeroId[] = ['ultraguy', 'pip', 'rivet', 'cull', 'tock', 'dash', 'stile'];
/** How much harder it hits. RIVET's is mostly in the GRIP: all three, and one more of it goes. */
export const harder = (who: string, well = 0): number => 1 + well * (who === 'rivet' ? 0.08 : 0.15);

/** From a foe setting off to it landing, by how it's acted out (src/battleScene.ts). */
export const LEAD: Partial<Record<Look, number>> = { spores: 500, dust: 500, ticket: 180, parcel: 240, revolve: 600, cord: 110, ring: 110, cold: 780, wave: 300, scribble: 150, ink: 80, copy: 460, quake: 440 };
