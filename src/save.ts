// It saves by itself: after a fight, a sit down, a scene, a find, a shop, a door and the menu, and when you go off and do something else.
// There are three to keep, and it's always the one you're playing that's written over.
import { mend, type Game } from './game/party';
export const SLOTS = 3;
/** (The first's where it always was, so whatever you'd got is in there) */
const key = (i: number): string => (i ? `ultraguy-turns-${i + 1}` : 'ultraguy-turns'), LAST = 'ultraguy-turns-last';
let using = 0;
const get = (k: string): string | null => { try { return localStorage.getItem(k); } catch { return null; } };
/** Which one's being played. */
export const slot = (): number => using;
export function useSlot(i: number): void { using = i; }
/** Whether it took. (Private windows don't: play on without.) */
export function save(g: Game): boolean { try { localStorage.setItem(key(using), JSON.stringify(g)); localStorage.setItem(LAST, `${using}`); return true; } catch { return false; } }
export function load(i: number): Game | null {
  try { const g = JSON.parse(get(key(i)) ?? 'null') as Game | null; return g?.v === 2 && g.party?.length ? mend(g) : null; } catch { return null; }
}
/** Something's in there, even if nobody can make it out. */
export const taken = (i: number): boolean => get(key(i)) !== null;
/** The one you were last playing, or failing that the first there is. -1: there aren't any. */
export function latest(all: readonly (Game | null)[]): number { const i = +(get(LAST) ?? -1); return all[i] ? i : all.findIndex(Boolean); }
