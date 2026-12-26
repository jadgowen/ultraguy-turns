// All the chapters, as one lot, and the Creator's notes.
import type { Game } from '../game/party';
import type { Chapter, Scene, Spot } from './cue';
import { ONE } from './one';

export const CHAPTERS: readonly Chapter[] = [ONE];
export const TALK: Record<string, Scene> = Object.assign({}, ...CHAPTERS.map((c) => c.talk));
export const THINGS: Record<string, Scene> = Object.assign({}, ...CHAPTERS.map((c) => c.things ?? {}));
export const SPOTS: readonly Spot[] = CHAPTERS.flatMap((c) => c.spots ?? []);
export const CHESTS: Chapter['chests'] = Object.assign({}, ...CHAPTERS.map((c) => c.chests));
export const ENTER = (map: string): Scene[] => CHAPTERS.flatMap((c) => (c.enter?.[map] ? [c.enter[map]] : []));
export const goal = (g: Game): string => CHAPTERS.flatMap((c) => c.goals).find(([f]) => f(g.flags))?.[1] ?? 'Nobody’s in a hurry. Go wherever you like.';

/** Out of the bottom of the Creator's bin. They turn up in chests. */
export const NOTES: Record<number, { name: string; text: string }> = {
  1: { name: 'ONE THING AT A TIME', text: 'Made a list. It’s the only way. One thing, then the next thing, then the next. Nobody gets left out if there’s a list. -C' },
};
