// Going straight somewhere, off the map. You can only go where you could have walked to anyway, this minute, without anything happening
// on the way: so this sets off in every direction at once, through every door that'll let you, and sees where it gets to.
import { BIG, HAD, getMap, hasMap, type Flags } from '../game/maps';
import type { Game } from '../game/party';
import { PUZZLES } from '../game/puzzles';
import type { Scene, Spot } from './cue';
import { BOXES } from './six';

export interface Trip { map: string; x: number; z: number; face: 's' | 'n' }
/** Where the Hauler goes. */
export const ROUTES: readonly (readonly [flag: string, map: string])[] = [['', 'halfway'], ['ch2', 'harbour'], ['ch3', 'junction'], ['ch4', 'back']];
/** The ones you have to ask: by what you ask (or where it is), where it goes, and when it will. */
const ASKED: readonly (readonly [map: string, by: string | readonly [number, number], to: Trip, when: (f: Flags) => unknown])[] = [
  ['junction', 'train', { map: 'back', x: 18.5, z: 82, face: 'n' }, (f) => f.trained],
  ['back', 'home', { map: 'junction', x: 14.5, z: 11.6, face: 's' }, (f) => !f.alone || f.together],
  ['count', 'lift', { map: 'overflow', x: 8, z: 22.4, face: 'n' }, (f) => f.eight],
  ['overflow', 'lift8', { map: 'count', x: 19.5, z: 4, face: 's' }, () => true],
  ['serving', 'farend', { map: 'farend', x: 9.8, z: 35, face: 's' }, (f) => f.boarded],
  ['farend', 'lift9', { map: 'serving', x: 24.5, z: 5.4, face: 's' }, () => true],
  ...BOXES.flatMap(([fa, a, , ax, az]) => BOXES.filter(([, b]) => b !== a).map(([fb, b, , x, z]) => [a, [ax, az], { map: b, x, z, face: 's' }, (f: Flags) => f.mill6 && (f.posted ? f[fa] && f[fb] : f.chutes && ((a === 'sorting' && b === 'nearly') || (a === 'nearly' && b === 'sorting')))] as const)),
];
/** Whether somebody's got something to say when you walk in. (Tries it, with nothing plugged in, and sees if it does anything) */
export async function waiting(of: readonly Scene[], g: Game): Promise<boolean> {
  const copy = structuredClone(g), shout = (): never => { throw new Error('something'); };
  // (A tune, and where people are stood, doesn't count)
  const dull: unknown = new Proxy(() => undefined, { get: () => dull, apply: () => undefined, set: () => true });
  const c = new Proxy({}, { get: (_t, k) => (k === 'is' ? (f: string) => !!copy.flags[f] : k === 'g' ? copy : ['tune', 'look', 'add', 'gone', 'face', 'f'].includes(k as string) ? dull : shout()) });
  for (const f of of) try { await f(c as never); } catch { return true; }
  return JSON.stringify(copy) !== JSON.stringify(g);
}
/** Anything you've got to pull to get through, any way round it could be. (You've been. You know how it goes) */
function ways(id: string, f: Flags): Flags[] {
  const of = PUZZLES.filter((p) => p.map === id && (p.how === 'gates' || p.how === 'hold')).flatMap((p) => p.of);
  return of.length ? Array.from({ length: 1 << of.length }, (_, n) => ({ ...f, ...Object.fromEntries(of.map((k, i) => [`on:${k}`, !!(n & (1 << i))])) })) : [f];
}
/** Everywhere there is to walk, from there. */
function walk(id: string, x: number, z: number, g: Game, spots: readonly Spot[]): (x: number, z: number, by?: number) => boolean {
  const m = getMap(id), f = g.flags, any = ways(id, f), was = [x, z], got = new Set([Math.floor(z) * m.w + Math.floor(x)]), q = [[Math.floor(x), Math.floor(z)]];
  const stood = m.npcs.filter((n) => !n.wander && (!n.when || n.when(f))), at = spots.filter((s) => s.map === id && s.when(f)), blocks = m.things.filter((t) => t.kind === 'block' && (!t.when || t.when(f)));
  const clear = (u: number, v: number): boolean => { const c = m.at(u, v); return !!c && !c.solid && (!m.shut || any.some((o) => !m.shut!(u, v, o))) && !at.some((s) => u >= s.x0 - 0.5 && u <= s.x1 + 0.5 && v >= s.z0 - 0.5 && v <= s.z1 + 0.5) && !blocks.some((b) => b.x === Math.floor(u) && b.z === Math.floor(v)) && !stood.some((n) => { const d = Math.hypot(n.x - u, n.z - v); return d < (n.who in BIG ? 2.6 : 0.6) && d < Math.hypot(n.x - was[0], n.z - was[1]); }); };
  for (const [a, b] of q) for (const [c, d] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
    const u = a + c + 0.5, v = b + d + 0.5, k = (b + d) * m.w + a + c;
    if (got.has(k) || !clear(u, v) || (m.barred && any.every((o) => m.barred!(a + 0.5, b + 0.5, u, v, o))) || Math.abs(m.height(u, v) - m.height(a + 0.5, b + 0.5)) > 0.6) continue;
    got.add(k); q.push([a + c, b + d]);
  }
  return (u, v, by = 0) => q.some(([a, b]) => Math.hypot(a + 0.5 - u, b + 0.5 - v) <= by + 0.75);
}
/** Everywhere you could get to, and where you'd come in. */
export async function roads(g: Game, from: { map: string; x: number; z: number }, spots: readonly Spot[], enter: (map: string) => readonly Scene[]): Promise<Map<string, Trip>> {
  const all = new Map<string, Trip>(), q: Trip[] = [{ ...from, face: 's' }], done = new Set<string>([from.map]), f = g.flags;
  for (const t of q) {
    // Somewhere there's something waiting to happen is as far as it goes
    if (t !== q[0] && (await waiting(enter(t.map), g))) continue;
    const m = getMap(t.map), can = walk(t.map, t.x, t.z, g, spots), to: Trip[] = [];
    for (const e of m.exits) if (!e.when || e.when(f)) {
      let hit = false;
      for (let x = Math.floor(e.x0) + 0.5; x < e.x1 && !hit; x++) for (let z = Math.floor(e.z0) + 0.5; z < e.z1 && !hit; z++) hit = can(x, z);
      if (hit) to.push({ map: e.to, x: e.x, z: e.z, face: e.face });
    }
    for (const [map, by, trip, when] of ASKED) if (map === t.map && when(f)) { const at = typeof by === 'string' ? m.things.find((o) => o.id === by) : { x: by[0] - 0.5, z: by[1] - 0.5 }; if (at && can(at.x + 0.5, at.z + 0.5, 1.6)) to.push(trip); }
    const cab = m.things.find((o) => o.kind === 'hauler');
    if (cab && m.stop && f.ch2 && !HAD(f) && g.party.some((p) => p.id === 'rivet') && can(m.stop[0], m.stop[1], 0.8)) for (const [k, id] of ROUTES) if ((!k || f[k]) && hasMap(id) && getMap(id).stop) to.push({ map: id, x: getMap(id).stop![0], z: getMap(id).stop![1], face: 'n' });
    for (const o of to) if (!done.has(o.map) && g.been?.includes(o.map)) { done.add(o.map); all.set(o.map, o); q.push(o); }
  }
  return all;
}
