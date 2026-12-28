// All the chapters, as one lot, and the Creator's notes.
import { FEWER, PLAIN, half } from '../game/scarce';
import type { Game } from '../game/party';
import type { Chapter, Scene, Spot } from './cue';
import { EIGHT } from './eight';
import { FIVE } from './five';
import { FOUR } from './four';
import { LAST } from './last';
import { MORE } from './more';
import { NINE } from './nine';
import { ODD } from './odd';
import { ONE } from './one';
import { SEVEN } from './seven';
import { SIX, grey } from './six';
import { THREE } from './three';
import { TRAILS } from './trails';
import { CLIMBS } from './climbs';
import { TOWER } from './tower';
import { TWO } from './two';

export const CHAPTERS: readonly Chapter[] = [MORE, TRAILS, ONE, TWO, THREE, TOWER, CLIMBS, FOUR, FIVE, SIX, SEVEN, EIGHT, LAST, NINE, ODD];
export const TALK: Record<string, Scene> = Object.assign({}, ...CHAPTERS.map((c) => c.talk),
  // And then they've all had their turn, everywhere from HALFWAY to the JUNCTION
  ...[ONE, TWO, THREE].map((ch) => Object.fromEntries(Object.entries(ch.talk).map(([id, f]): [string, Scene] => [id, (c) => (c.is('six') && !c.is('again') ? grey(id)(c) : f(c))]))));
export const THINGS: Record<string, Scene> = Object.assign({}, ...CHAPTERS.map((c) => c.things ?? {}));
export const SOLVED: Record<string, Scene> = Object.assign({}, ...CHAPTERS.map((c) => c.solved ?? {}));
export const SPOTS: readonly Spot[] = CHAPTERS.flatMap((c) => c.spots ?? []);
const less = <T extends { bag?: Parameters<typeof half>[0] }>(of: Record<string, T>, gone: ReadonlySet<string>): Record<string, T> => Object.fromEntries(Object.entries(of).filter(([id]) => !gone.has(id)).map(([id, x]) => [id, x.bag ? { ...x, bag: half(x.bag) } : x]));
export const CHESTS: Chapter['chests'] = less(Object.assign({}, ...CHAPTERS.map((c) => c.chests)), FEWER);
export const FINDS: NonNullable<Chapter['finds']> = less(Object.assign({}, ...CHAPTERS.map((c) => c.finds ?? {})), PLAIN);
export const ENTER = (map: string): Scene[] => CHAPTERS.flatMap((c) => (c.enter?.[map] ? [c.enter[map]] : []));
export const KEYS = (f: Record<string, boolean>): { name: string; text: string }[] => CHAPTERS.flatMap((c) => c.keys ?? []).filter((k) => k.when(f));
export const goal = (g: Game): string => CHAPTERS.flatMap((c) => c.goals).find(([f]) => f(g.flags))?.[1] ?? 'Nobody’s in a hurry. Go wherever you like.';

/** Out of the bottom of the Creator's bin. They turn up in chests. */
export const NOTES: Record<number, { name: string; text: string }> = {
  1: { name: 'ONE THING AT A TIME', text: 'Made a list. It’s the only way. One thing, then the next thing, then the next. Nobody gets left out if there’s a list. -C' },
  2: { name: 'HOLD THE LINE', text: 'Rang up to order more blue. The girl said PLEASE HOLD. I said no, YOU hold, I’ll only be a minute. Must ring her back. -C' },
  3: { name: 'THE 5:04', text: 'Trains are hard. Did it in pencil. I’ll ink it in once I know where it goes. -C' },
  4: { name: 'THE LOOKING', text: 'You can’t see all of it from up here. You’d have to be IN it. Need somebody who’d go and have a look, and not make a fuss. -C' },
  6: { name: 'FIRST GO', text: 'Drew a fella on the back of an envelope. Just to see. He’ll do till I’ve got the time to do him properly. -C' },
  7: { name: 'THANK YOU LETTERS', text: 'Aunt sent a fiver. Must write and say thank you. Mum says if you leave it too long it’s worse than not writing. What do you even PUT? “Thank you for the fiver. I have had it.” -C (Not sent.)' },
  8: { name: 'THE GOOD PENCIL', text: 'Lent somebody my good pencil. It’s always the good one. You never get lent the good one BACK. -C' },
  9: { name: 'TAKE A TICKET', text: 'Put a machine in. Now nobody can say I forgot whose turn it was. Gave the envelope fella number four, for being good about it. Told him I’d shout. -C' },
  10: { name: 'THE ENVELOPE', text: 'Can’t find the envelope. The one with the fella on. Had it on the side. He was only a try, but he was a GOOD one. Must have gone out with the post. Going to go and ask. -C' },
  5: { name: 'THE WHOLE IDEA', text: 'Everybody gets a go. That was the whole idea. Back in a minute. -C' },
};
