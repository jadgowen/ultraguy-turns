// TICK and TOCK's tower: up the inside of the clock, a floor at a time, with a very long way down either side of it. And the room at the
// top, behind the face. What happens in them's in src/story/three.ts and src/story/tower.ts.
import { Land, THREE_, make, type GameMap, type Thing } from './maps';
import { Storeys } from './storeys';

const RED = '#e8505a', BLUE = '#5aa8f0';

export function tower(): GameMap {
  const s = new Storeys({ wide: 30, floors: 7, deep: 14, up: 3, side: 5, seed: 51, floor: (x, z, n) => ((x * 3 + (z + n * 3) * 7) % 11 < 2 || z < 7 ? 'stone' : 'floor') });
  const { l, things } = s, UP = 3, back = (n: number) => s.back(n), put = (kind: Thing['kind'], x: number, z: number, o: Partial<Thing> = {}) => things.push({ kind, x, z, ...o });
  /** Up from floor `n`, at `x`. */
  const flight = (n: number, x: number) => { s.flight(n, x); put('lamp', x - 2, back(n) + 6); };
  /** Something solid, a bit higher than you are, right across. */
  const wall = (n: number, x0: number, x1: number, z0: number, z1: number) => l.rect(x0, back(n) + z0, x1, back(n) + z1, (c) => { c.solid = true; c.kind = 'stone'; c.h = n * UP + 1.3; });
  // Bottom: in at the front, up at the back on the left. Then all the way across, and up on the right. And round
  flight(0, 8); wall(0, 12, 13, 3, 8);
  flight(1, 21); wall(1, 14, 15, 5, 13);
  // Then there's two ways up, and they're both no good without the other one
  flight(2, 8); flight(2, 21);
  wall(3, 14, 15, 0, 13); wall(4, 14, 15, 0, 13);
  flight(3, 8); flight(3, 21); flight(4, 8);
  things.push({ kind: 'roller', x: 20, z: back(3) + 6, h: 3, id: 'tw_door1', until: 'on:tw_red', colour: RED }, { kind: 'roller', x: 7, z: back(3) + 6, h: 3, id: 'tw_door2', until: 'on:tw_blue', colour: BLUE },
    { kind: 'switch', x: 11, z: back(3) + 9, id: 'tw_red', colour: RED }, { kind: 'switch', x: 18, z: back(4) + 4, id: 'tw_blue', colour: BLUE });
  for (const x of [5, 6, 10, 11, 12, 13]) l.rect(x, back(3) + 6, x, back(3) + 6, (c) => { c.solid = true; c.h += 1.3; });
  for (const x of [16, 17, 18, 19, 23, 24]) l.rect(x, back(3) + 6, x, back(3) + 6, (c) => { c.solid = true; c.h += 1.3; });
  // Nearly there: one last time across
  flight(5, 21); wall(5, 11, 12, 6, 13); wall(5, 17, 18, 3, 8);
  // What's on the walls, and what's holding it all up
  const cogs: [number, number, number][] = [[0, 16, 2.6], [0, 20.5, 1.8], [1, 9, 2.8], [1, 14, 1.7], [2, 14.5, 2.9], [3, 12, 1.5], [3, 17.5, 1.5], [4, 14.4, 1.4], [4, 19, 2.7], [5, 9, 2.7], [5, 13.5, 1.8]];
  for (const [n, x, h] of cogs) put('cog', x, back(n), { h });
  for (const [n, x] of [[0, 23], [1, 6], [1, 17], [2, 11], [2, 18], [4, 23], [5, 16], [5, 6]]) put('pane', x, back(n));
  for (const n of [1, 3, 5]) put('pendulum', n % 4 === 1 ? 2 : 27, back(n) + 7, { h: 9 });
  for (const [n, x] of [[0, 27], [2, 2], [4, 2], [4, 27]]) put('chain', x, back(n) + 6, { h: 10 });
  for (const [n, x, z] of [[0, 18, 11], [0, 10, 11], [1, 10, 10], [2, 14, 9], [5, 8, 9], [6, 11, 5], [6, 19, 5]]) put('lamp', x, back(n) + z);
  for (const [n, x, z] of [[0, 22, 3], [1, 23, 11], [2, 23, 12], [5, 14, 11]]) put('crate', x, back(n) + z);
  for (const [n, x, z] of [[0, 23, 4], [2, 6, 12], [4, 12, 11]]) put('barrel', x, back(n) + z);
  put('clockcase', 17, back(1) + 7); put('clockcase', 22, back(5) + 11);
  put('sign', 18, back(0) + 8, { id: 'sign_tower0' }); put('bench', 9, back(1) + 7, { id: 'tw_tea1' }); put('bench', 13, back(2) + 7, { id: 'tw_tea2' }); put('bench', 20, back(4) + 11, { id: 'tw_tea3' }); put('bench', 14, back(5) + 7, { id: 'tw_tea4' });
  put('sign', 18, back(3) + 9, { id: 'sign_tower3' });
  put('chest', 23, back(4) + 5, { id: 'c_tower' });
  return make('tower', 'UP THE CLOCK', l, { season: 'works', mood: 'works', music: 'works', ch: 3, still: THREE_, arena: 'tower', calm: 1.5, houses: [], things,
    npcs: [{ who: 'commuter', x: 20, z: back(1) + 10.4, id: 'tw_late', face: 'n' }, { who: 'moth', x: 11.5, z: back(4) + 7.5, id: 'tw_moth', face: 's' }],
    danger: (_x, z) => { const n = s.on(z); return n === 0 || n === 6 || z - back(n) < 6 ? null : 'high'; },
    exits: [s.foot('works', 17.5, 11.4), s.door('clock', 17.5, 19.4)] });
}

/** Behind the face. It's where he does it from. */
export function clock(): GameMap {
  const l = new Land(36, 26, 52);
  l.each((c, x, z) => { const on = x >= 6 && x <= 29 && z >= 2 && z <= 20 || (x >= 15 && x <= 19 && z <= 22 && z > 2); Object.assign(c, on ? { kind: Math.abs(Math.hypot(x + 0.5 - 17.5, (z + 0.5 - 9) * 1.1) - 6.4) < 0.8 || x === 6 || x === 29 || z === 20 && (x < 15 || x > 19) ? 'stone' : 'floor', h: 0, solid: z < 3 } : { kind: 'void', h: -9, solid: true }, { tree: false, bare: true }); });
  return make('clock', 'BEHIND THE FACE', l, { season: 'works', mood: 'works', music: 'works', ch: 3, still: THREE_, arena: 'clock', houses: [],
    things: [{ kind: 'dial', x: 17, z: 1, h: 6 }, { kind: 'fire', x: 11, z: 16, id: 'fire' }, { kind: 'lamp', x: 9, z: 8 }, { kind: 'lamp', x: 26, z: 8 }, { kind: 'cog', x: 8, z: 3, h: 3 }, { kind: 'cog', x: 27, z: 3, h: 3 }, { kind: 'clockcase', x: 7, z: 12 }, { kind: 'clockcase', x: 28, z: 12 }, { kind: 'crate', x: 27, z: 17 },
      { kind: 'pendulum', x: 3, z: 13, h: 11 }, { kind: 'chain', x: 32, z: 13, h: 10 }, { kind: 'bench', x: 23, z: 16, id: 'ck_bench' }, { kind: 'hatch', x: 27, z: 5, id: 'ladder' }],
    npcs: [{ who: 'tick', x: 17.5, z: 6, id: 'tick', face: 's', when: THREE_, awake: true }], danger: () => null,
    exits: [{ x0: 14.6, z0: 21.4, x1: 20.4, z1: 23.5, to: 'tower', x: 15.5, z: 7.6, face: 's' }] });
}
