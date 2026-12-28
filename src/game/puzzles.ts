// Things to pull, press and push that open the way on. Pure: what's on is in the game's flags (`on:<switch>`), and a puzzle that's
// been done is a flag with its own name. Whatever's in the way (`until` on the map) goes when it's set. What happens then's in the story.
import type { Game } from './party';

export interface Puzzle {
  id: string;
  map: string;
  /** `order`: one after the other, and the wrong one puts them all back. `lights`: each does itself and its neighbours, and they've all
   *  got to be on. `pads`: every plate's got to have something pushed onto it. `pairs`: `of` goes two and two; open a matching two and they
   *  stay open. `gates`: up or down as you like, and it's never done: things with `until: 'on:<switch>'` (or `'!on:<switch>'`) come and go. `hold`:
   *  the same, only somebody's got to stop there and keep hold of it, and there's only so many of you.
   *  `tune`: it's played to you (`song`), and you play it back. */
  how: 'order' | 'lights' | 'pads' | 'pairs' | 'gates' | 'hold' | 'tune';
  /** `tune`: how it goes. */
  song?: readonly string[];
  /** The switches, in order. (For `pads`, the plates.) */
  of: readonly string[];
  /** `lights`: what else each of them does. */
  also?: Record<string, readonly string[]>;
  /** Draws a line from each to the next, and all the way round once it's done. */
  line?: boolean;
  /** `pairs`: what's in each. */
  look?: Record<string, string>;
  /** `gates`: where it's all for getting to. */
  to?: readonly [x: number, z: number];
  /** `gates`: only something on the way up, not a proper puzzle. Once it's open, it can stop open. */
  easy?: boolean;
  /** What it says when it's all gone back. */
  wrong?: string;
}
export const PUZZLES: readonly Puzzle[] = [
  // ONE
  { id: 'posts', map: 'short', how: 'gates', of: ['sp_red', 'sp_blue', 'sp_yellow'], to: [14, 6] },
  // TWO
  { id: 'sluice', map: 'caves', how: 'order', of: ['sl_red', 'sl_blue', 'sl_green', 'sl_yellow'], wrong: 'Something gurgles, and all of them spring back up. That’s not the order it goes in.' },
  { id: 'relay', map: 'relay', how: 'lights', of: ['rl_a', 'rl_b', 'rl_c', 'rl_d', 'rl_e'], also: { rl_a: ['rl_b'], rl_b: ['rl_a', 'rl_c'], rl_c: ['rl_b', 'rl_d'], rl_d: ['rl_c', 'rl_e'], rl_e: ['rl_d'] } },
  { id: 'lamps', map: 'light', how: 'tune', of: ['lt_a', 'lt_b', 'lt_c', 'lt_d'], song: ['lt_a', 'lt_c', 'lt_c', 'lt_b', 'lt_d', 'lt_a'], wrong: 'The lamp coughs, and goes out. That isn’t how it goes. (It’s on the wall: it’ll do it again, if you ask it.)' },
  // THREE
  { id: 'weights', map: 'weights', how: 'pads', of: ['wt_a', 'wt_b', 'wt_c'] },
  { id: 'quarters', map: 'theirs', how: 'order', of: ['qt_past', 'qt_half', 'qt_to', 'qt_hour'], wrong: 'It strikes a sort of a DONK, and all the numbers come back up. That’s not how it goes round.' },
  { id: 'shutters', map: 'tower', how: 'gates', of: ['tw_red', 'tw_blue'], to: [9, 24], easy: true },
  { id: 'points', map: 'sidings', how: 'gates', of: ['pt_red', 'pt_blue', 'pt_yellow'], to: [19, 8] },
  // FOUR
  { id: 'dots', map: 'dots', how: 'order', line: true, of: ['dot_1', 'dot_2', 'dot_3', 'dot_4', 'dot_5', 'dot_6'], wrong: 'The line goes all wobbly, and rubs itself out, back to the beginning.' },
  { id: 'rhymes', map: 'verse', how: 'pairs', of: ['vs_kettle', 'vs_nettle', 'vs_moon', 'vs_spoon', 'vs_bear', 'vs_chair', 'vs_sock', 'vs_clock'], wrong: 'They try it out together, under their breath. No. It doesn’t scan. Both drawers shut.', look: {
    vs_kettle: '“There once was a man with a KETTLE...”', vs_nettle: '“...who sat himself down on a NETTLE.”', vs_moon: '“O silvery, silvery MOON...”', vs_spoon: '“...you look like the back of a SPOON.”',
    vs_bear: '“I went to the woods, and I met with a BEAR...”', vs_chair: '“...he was ever so kind, and he gave me his CHAIR.”', vs_sock: '“Whatever became of my other blue SOCK?”', vs_clock: '“It’s warm, and it’s happy. It’s inside the CLOCK.”' } },
  { id: 'inks', map: 'drafts', how: 'pads', of: ['ink_a', 'ink_b'] },
  // FIVE
  { id: 'lock', map: 'drawer', how: 'order', of: ['lk_ground', 'lk_sky', 'lk_hill', 'lk_river', 'lk_hat'], wrong: 'It all pings back out. That isn’t what they drew next.' },
  { id: 'drips', map: 'sill', how: 'pads', of: ['dr_a', 'dr_b', 'dr_c'] },
  // SIX
  { id: 'parcels', map: 'sorting', how: 'pads', of: ['pc_a', 'pc_b', 'pc_c'] },
  { id: 'pigeon', map: 'sorting', how: 'lights', of: ['ph_a', 'ph_b', 'ph_c', 'ph_d', 'ph_e', 'ph_f'], also: { ph_a: ['ph_b', 'ph_d'], ph_b: ['ph_a', 'ph_c', 'ph_e'], ph_c: ['ph_b', 'ph_f'], ph_d: ['ph_a', 'ph_e'], ph_e: ['ph_d', 'ph_b', 'ph_f'], ph_f: ['ph_e', 'ph_c'] } },
  { id: 'address', map: 'dead', how: 'order', of: ['ad_mo', 'ad_house', 'ad_nearly', 'ad_wood', 'ad_world', 'ad_universe'], wrong: 'It comes straight back out, stamped NOT KNOWN AT. That isn’t how you do an address: you start small.' },
  // SEVEN
  { id: 'socks', map: 'lost', how: 'pairs', of: ['sk_whale1', 'sk_whale2', 'sk_wed1', 'sk_wed2', 'sk_hole1', 'sk_hole2', 'sk_xmas1', 'sk_xmas2'], wrong: 'They look at each other. No. They go back in, and both drawers shut.', look: {
    sk_whale1: 'A sock. It’s got whales on.', sk_whale2: 'A sock. It’s got whales on. One of them’s waving.', sk_wed1: 'A sock. It says WEDNESDAY.', sk_wed2: 'A sock that says WEDNESDAY. It’s for the other foot.',
    sk_hole1: 'A sock that’s mostly a hole.', sk_hole2: 'A hole, with a bit of sock round it.', sk_xmas1: 'A sock with a pudding on. If you press it, it plays a tune.', sk_xmas2: 'A sock with a pudding on. It plays the other half of the tune.' } },
  { id: 'aisles', map: 'stacks', how: 'gates', of: ['cr_red', 'cr_blue', 'cr_yellow'], to: [17, 3] },
  { id: 'marbles', map: 'marbles', how: 'pads', of: ['mb_h1', 'mb_h2'] },
  // EIGHT
  { id: 'rollcall', map: 'overflow', how: 'order', of: ['bl_ogden', 'bl_ida', 'bl_tuppence', 'bl_maude', 'bl_bert'], wrong: 'All the bells go at once, and then none of them. Somebody shouts “AS YOU WERE.” That isn’t who’s behind who.' },
  { id: 'code', map: 'canteen', how: 'tune', of: ['vn_a', 'vn_b', 'vn_c', 'vn_d'], song: ['vn_b', 'vn_d', 'vn_a', 'vn_a', 'vn_c', 'vn_d', 'vn_b'], wrong: 'It thinks about it. “INVALID SELECTION,” it says. It sounds pleased. (Press the menu, and it’ll go through it again.)' },
  { id: 'turnstiles', map: 'windows', how: 'gates', of: ['wn_red', 'wn_blue'], to: [16, 4] },
  { id: 'came', map: 'serving', how: 'pads', of: ['window1'] },
  // NINE
  { id: 'oxo', map: 'farend', how: 'pads', of: ['ox_last'] },
  { id: 'eggs', map: 'basket', how: 'pads', of: ['eg_h1', 'eg_h2', 'eg_h3'] },
  { id: 'doors', map: 'fold', how: 'hold', of: ['hd_gold1', 'hd_gold2', 'hd_green1', 'hd_green2', 'hd_red1', 'hd_red2'], to: [8, 2] },
  // AND THE SOFA
  { id: 'cushions', map: 'sofa', how: 'gates', of: ['sf_red', 'sf_blue', 'sf_yellow'], to: [17, 8] },
];
type Flags = Record<string, boolean>;
export const puzzleOf = (sw: string): Puzzle | undefined => PUZZLES.find((p) => p.how !== 'pads' && p.of.includes(sw));
export const isOn = (f: Flags, sw: string): boolean => !!f[`on:${sw}`] || !!puzzleOf(sw)?.how && !!f[puzzleOf(sw)!.id];

/** What each of a `tune` sounds like. */
export const pitch = (p: Puzzle, sw: string): number => [0.75, 0.94, 1.12, 1.5][p.of.indexOf(sw)] ?? 1;

/** Whether something that's in the way till `until` isn't, now. */
/** (`'a|b'`: either) */
export const gone = (f: Flags, until: string): boolean => until.split('|').some((u) => (u[0] === '!' ? !f[u.slice(1)] : !!f[u]));

/** Who's got hold of that one. */
export const holder = (f: Flags, sw: string): string | undefined => (f[`on:${sw}`] ? Object.keys(f).find((k) => f[k] && k.startsWith(`with:${sw}:`))?.slice(`with:${sw}:`.length) : undefined);
/** Everything anybody's got hold of. */
export const held = (f: Flags): string[] => PUZZLES.filter((p) => p.how === 'hold').flatMap((p) => p.of.filter((s) => f[`on:${s}`]));
/** Asks whoever's free to hang on to it; or, if somebody has been, that's them back. Nobody left to ask, and it's null. */
export function hold(g: Pick<Game, 'flags' | 'party'>, sw: string): { who: string; on: boolean } | null {
  const f = g.flags, was = holder(f, sw);
  if (was) { f[`on:${sw}`] = f[`with:${sw}:${was}`] = false; return { who: was, on: false }; }
  const busy = held(f).map((s) => holder(f, s)), who = g.party.map((m) => m.id as string).find((id) => id !== 'ultraguy' && !busy.includes(id));
  if (!who) return null;
  f[`on:${sw}`] = f[`with:${sw}:${who}`] = true;
  return { who, on: true };
}

/** Pulls one. What that did, and which of them moved. */
export function pull(g: Pick<Game, 'flags'>, sw: string): { how: 'on' | 'wrong' | 'done' | 'already'; moved: string[] } {
  const p = puzzleOf(sw)!, f = g.flags, was = p.of.filter((s) => f[`on:${s}`]);
  if (f[p.id]) return { how: 'already', moved: [] };
  if (p.how === 'gates') { f[`on:${sw}`] = !f[`on:${sw}`]; return { how: 'on', moved: [sw] }; }
  if (p.how === 'pairs') {
    if (f[`on:${sw}`]) return { how: 'already', moved: [] };
    const other = (s: string) => p.of[p.of.indexOf(s) ^ 1], one = was.find((s) => !f[`on:${other(s)}`]);
    if (one && other(one) !== sw) { f[`on:${one}`] = false; return { how: 'wrong', moved: [one, sw] }; }
    f[`on:${sw}`] = true;
    if (was.length + 1 < p.of.length) return { how: 'on', moved: [sw] };
    f[p.id] = true;
    return { how: 'done', moved: [sw] };
  }
  if (p.how === 'tune') {
    const at = (i: number) => `at:${p.id}:${i}`, n = p.song!.findIndex((_, i) => !f[at(i)]);
    if (p.song![n] !== sw) { p.song!.forEach((_, i) => { f[at(i)] = false; }); return { how: 'wrong', moved: [sw] }; }
    f[at(n)] = true;
    if (n + 1 < p.song!.length) return { how: 'on', moved: [sw] };
    f[p.id] = true;
    return { how: 'done', moved: [...p.of] };
  }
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
