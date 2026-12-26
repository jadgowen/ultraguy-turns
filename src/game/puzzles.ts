// Things to pull, press and push that open the way on. Pure: what's on is in the game's flags (`on:<switch>`), and a puzzle that's
// been done is a flag with its own name. Whatever's in the way (`until` on the map) goes when it's set. What happens then's in the story.
import type { Game } from './party';

export interface Puzzle {
  id: string;
  map: string;
  /** `order`: one after the other, and the wrong one puts them all back. `lights`: each does itself and its neighbours, and they've all
   *  got to be on. `pads`: every plate's got to have something pushed onto it. */
  how: 'order' | 'lights' | 'pads';
  /** The switches, in order. (For `pads`, the plates.) */
  of: readonly string[];
  /** `lights`: what else each of them does. */
  also?: Record<string, readonly string[]>;
  /** Draws a line from each to the next, and all the way round once it's done. */
  line?: boolean;
  /** What it says when it's all gone back. */
  wrong?: string;
}
export const PUZZLES: readonly Puzzle[] = [
  // TWO
  { id: 'sluice', map: 'caves', how: 'order', of: ['sl_red', 'sl_blue', 'sl_green', 'sl_yellow'], wrong: 'Something gurgles, and all of them spring back up. That’s not the order it goes in.' },
  { id: 'relay', map: 'relay', how: 'lights', of: ['rl_a', 'rl_b', 'rl_c', 'rl_d', 'rl_e'], also: { rl_a: ['rl_b'], rl_b: ['rl_a', 'rl_c'], rl_c: ['rl_b', 'rl_d'], rl_d: ['rl_c', 'rl_e'], rl_e: ['rl_d'] } },
  // THREE
  { id: 'weights', map: 'weights', how: 'pads', of: ['wt_a', 'wt_b', 'wt_c'] },
  { id: 'quarters', map: 'theirs', how: 'order', of: ['qt_past', 'qt_half', 'qt_to', 'qt_hour'], wrong: 'It strikes a sort of a DONK, and all the numbers come back up. That’s not how it goes round.' },
  // FOUR
  { id: 'dots', map: 'dots', how: 'order', line: true, of: ['dot_1', 'dot_2', 'dot_3', 'dot_4', 'dot_5', 'dot_6'], wrong: 'The line goes all wobbly, and rubs itself out, back to the beginning.' },
  { id: 'inks', map: 'drafts', how: 'pads', of: ['ink_a', 'ink_b'] },
  // FIVE
  { id: 'lock', map: 'drawer', how: 'order', of: ['lk_ground', 'lk_sky', 'lk_hill', 'lk_river', 'lk_hat'], wrong: 'It all pings back out. That isn’t what they drew next.' },
  // SIX
  { id: 'parcels', map: 'sorting', how: 'pads', of: ['pc_a', 'pc_b', 'pc_c'] },
  { id: 'pigeon', map: 'sorting', how: 'lights', of: ['ph_a', 'ph_b', 'ph_c', 'ph_d', 'ph_e', 'ph_f'], also: { ph_a: ['ph_b', 'ph_d'], ph_b: ['ph_a', 'ph_c', 'ph_e'], ph_c: ['ph_b', 'ph_f'], ph_d: ['ph_a', 'ph_e'], ph_e: ['ph_d', 'ph_b', 'ph_f'], ph_f: ['ph_e', 'ph_c'] } },
];
type Flags = Record<string, boolean>;
export const puzzleOf = (sw: string): Puzzle | undefined => PUZZLES.find((p) => p.how !== 'pads' && p.of.includes(sw));
export const isOn = (f: Flags, sw: string): boolean => !!f[`on:${sw}`] || !!puzzleOf(sw)?.how && !!f[puzzleOf(sw)!.id];

/** Pulls one. What that did, and which of them moved. */
export function pull(g: Pick<Game, 'flags'>, sw: string): { how: 'on' | 'wrong' | 'done' | 'already'; moved: string[] } {
  const p = puzzleOf(sw)!, f = g.flags, was = p.of.filter((s) => f[`on:${s}`]);
  if (f[p.id]) return { how: 'already', moved: [] };
  if (p.how === 'order') {
    if (f[`on:${sw}`]) return { how: 'already', moved: [] };
    if (p.of[was.length] !== sw) { for (const s of was) f[`on:${s}`] = false; return { how: 'wrong', moved: was }; }
    f[`on:${sw}`] = true;
    if (was.length + 1 < p.of.length) return { how: 'on', moved: [sw] };
    f[p.id] = true;
    return { how: 'done', moved: [sw] };
  }
  const moved = [sw, ...(p.also?.[sw] ?? [])];
  for (const s of moved) f[`on:${s}`] = !f[`on:${s}`];
  if (!p.of.every((s) => f[`on:${s}`])) return { how: 'on', moved };
  f[p.id] = true;
  return { how: 'done', moved };
}
/** Whether every plate's got something on it. */
export const padded = (plates: readonly { x: number; z: number }[], blocks: readonly { x: number; z: number }[]): boolean => plates.every((p) => blocks.some((b) => b.x === p.x && b.z === p.z));
