// How you like it: the little switches in OPTIONS that go with whoever's holding the thing, and not with the game that's saved.
const get = (k: string): string | null => { try { return localStorage.getItem(`ug-turns-${k}`); } catch { return null; } };
const set = (k: string, v: string): void => { try { localStorage.setItem(`ug-turns-${k}`, v); } catch { /* Till you shut it, then */ } };
/** One of a few. The first's what it is to begin with. */
export function pref<T extends string>(k: string, of: readonly T[], changed?: (now: T) => void): { is(): T; next(): T } {
  let now = of.find((x) => x === get(k)) ?? of[0];
  changed?.(now);
  return { is: () => now, next: () => { now = of[(of.indexOf(now) + 1) % of.length]; set(k, now); changed?.(now); return now; } };
}
/** The ones that aren't going to be a fight. */
export const walkovers = pref('walkovers', ['DO THEMSELVES', 'BY HAND']);
/** Whether you can see what everybody's got on. */
export const gearShows = pref('gear', ['SHOWS', 'DOESN’T']);
