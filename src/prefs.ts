// How you like it: the little switches in OPTIONS that go with whoever's holding the thing, and not with the game that's saved.
const get = (k: string): string | null => { try { return localStorage.getItem(`ug-turns-${k}`); } catch { return null; } };
const set = (k: string, v: string): void => { try { localStorage.setItem(`ug-turns-${k}`, v); } catch { /* Till you shut it, then */ } };
/** One of a few. The first's what it is to begin with. */
export function pref<T extends string>(k: string, of: readonly T[], changed?: (now: T) => void, usual: T = of[0]): { is(): T; next(): T } {
  let now = of.find((x) => x === get(k)) ?? usual;
  changed?.(now);
  return { is: () => now, next: () => { now = of[(of.indexOf(now) + 1) % of.length]; set(k, now); changed?.(now); return now; } };
}
/** The ones that aren't going to be a fight. */
export const walkovers = pref('walkovers', ['DO THEMSELVES', 'BY HAND']);
/** Whether you can see what everybody's got on. */
export const gearShows = pref('gear', ['SHOWS', 'DOESN’T']);

// Easier on you ----------------------------------------------------------------------------------------------------------------------
/** Whoever's asked their computer to keep still needn't ask twice. */
const still = typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches;
const page = typeof document === 'undefined' ? null : document;
export const textSize = pref('size', ['NORMAL', 'BIGGER', 'BIGGEST'], (s) => { page?.documentElement.style.setProperty('--big', { NORMAL: '1', BIGGER: '1.16', BIGGEST: '1.32' }[s]); page?.body?.classList.toggle('large', s !== 'NORMAL'); });
export const shaking = pref('shake', ['ALL OF IT', 'A BIT', 'NONE'], undefined, still ? 'NONE' : 'ALL OF IT');
/** How much of a shake there is to be. */
export const shaky = (): number => ({ 'ALL OF IT': 1, 'A BIT': 0.3, NONE: 0 })[shaking.is()];
export const flashes = pref('flashes', ['ALL OF THEM', 'SOFTER'], (f) => page?.body?.classList.toggle('soft', f === 'SOFTER'), still ? 'SOFTER' : 'ALL OF THEM');
/** No white, and nothing going on and off. */
export const soft = (): boolean => flashes.is() === 'SOFTER';
