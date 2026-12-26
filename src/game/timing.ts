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

/** Whose attacks have a knack to them, so far. (CULL and TOCK's come with their chapters.) */
export const KNACK: readonly HeroId[] = ['ultraguy', 'pip', 'rivet'];
/** How much harder it hits. RIVET's is mostly in the GRIP: all three, and one more of it goes. */
export const harder = (who: string, well = 0): number => 1 + well * (who === 'rivet' ? 0.08 : 0.15);

/** From a foe setting off to it landing, by how it's acted out (src/battleScene.ts). */
export const LEAD: Partial<Record<Look, number>> = { spores: 500, dust: 500, ticket: 180, revolve: 600 };
