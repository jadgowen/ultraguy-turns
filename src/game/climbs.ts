// Stairs. The lighthouse's, the top shelves at the back of THE STACKS, and the ones behind the windows that nobody's supposed to use.
// (How a place like that's put together is in storeys.ts. Who says what on the way up's in src/story/climbs.ts)
import { TWO, make, type GameMap, type Thing } from './maps';
import { Storeys } from './storeys';

/** A lot of stairs. There's a round room at the top. */
export function lightup(): GameMap {
  const s = new Storeys({ wide: 20, floors: 5, deep: 12, up: 3, side: 4, seed: 81, floor: (x, z) => (z < 7 || (x + z * 3) % 7 === 0 ? 'stone' : 'floor') });
  s.flight(0, 6).flight(1, 13).flight(2, 6).flight(3, 13);
  s.all('pane', [0, 10, 0], [1, 6, 0], [2, 11, 0], [3, 8, 0], [4, 6, 0], [4, 13, 0]).all('lamp', [0, 9, 7], [1, 10, 7], [2, 9, 7], [3, 10, 7], [4, 7, 5], [4, 13, 5]);
  s.all('barrel', [0, 15, 7], [0, 15, 8], [2, 4, 11], [3, 4, 7]).all('crate', [1, 4, 7], [3, 15, 11]).all('chain', [1, 1, 8, 11], [3, 18, 8, 12]);
  s.put('sign', 0, 14, 10, { id: 'sign_lightup' }).put('bench', 1, 7, 8, { id: 'lu_bench' }).put('trunk', 2, 13, 9, { id: 'lu_trunk' }).put('sign', 3, 7, 9, { id: 'sign_lightup2' });
  return make('lightup', 'UP THE LIGHTHOUSE', s.l, { season: 'home', mood: 'storm', music: 'cliff', ch: 2, still: TWO, arena: 'light', calm: 1.5, houses: [], things: s.things,
    npcs: [{ who: 'gull', x: 11.5, z: s.back(2) + 9.5, id: 'lu_gull', face: 's' }],
    danger: (_x, z) => { const n = s.on(z); return n === 0 || n === 4 || z - s.back(n) < 6 ? null : 'line'; },
    exits: [s.foot('cliff', 22.5, 18.7), s.door('light', 13, 14.6)] });
}

/** Where they put what nobody'd ever ask for. You've to go all along every one of them to get to the next one up. */
export function gallery(): GameMap {
  const s = new Storeys({ wide: 30, floors: 5, deep: 15, up: 3, side: 4, seed: 83, floor: (x, z, n) => (z < 7 ? 'floor' : x > 5 && x < 24 && (z === 7 || z === 10 || z === 13) && n < 4 ? 'rug' : 'floor') });
  s.flight(0, 7).flight(1, 22).flight(2, 7).flight(3, 22);
  /** Shelves right across, but for a gap at one end. */
  const row = (n: number, z: number, gap: 'l' | 'r') => { for (const [i, h] of [[0, 6], [6, 6], [12, 7]] as const) s.put('rack', n, (gap === 'l' ? 7 : 4) + i, z, { h }); };
  row(0, 11, 'l'); row(0, 8, 'r'); row(1, 9, 'l'); row(2, 11, 'l'); row(2, 8, 'r'); row(3, 9, 'l');
  s.all('rack', [0, 12, 0, 6], [1, 6, 0, 6], [1, 13, 0, 5], [2, 12, 0, 6], [2, 19, 0, 6], [3, 5, 0, 7], [3, 13, 0, 5], [4, 5, 0, 6], [4, 20, 0, 5]);
  s.all('lamp', [0, 10, 6], [0, 20, 13], [1, 19, 6], [1, 9, 13], [2, 10, 6], [2, 20, 13], [3, 19, 6], [3, 8, 13], [4, 12, 5], [4, 18, 5]).all('chain', [0, 2, 8, 10], [2, 27, 8, 11], [3, 1, 8, 12]);
  s.all('trunk', [1, 11, 6], [3, 23, 13]).all('sack', [0, 25, 6], [2, 25, 12]).all('brollies', [2, 14, 6], [4, 22, 6]);
  s.put('sign', 0, 12, 13, { id: 'sign_gallery' }).put('jar', 1, 15, 6, { id: 'ga_jar' }).put('papers', 2, 17, 6, { id: 'ga_list' }).put('chest', 3, 5, 6, { id: 'c_gallery' }).put('clockcase', 4, 8, 5, { id: 'ga_clock' });
  return make('gallery', 'THE TOP SHELVES', s.l, { season: 'home', mood: 'home', music: 'stacks', ch: 7, arena: 'stacks', calm: 1.8, houses: [], things: s.things,
    npcs: [{ who: 'velvet', x: 14.5, z: s.back(3) + 6.6, id: 'ga_seat', face: 's' }, { who: 'moth', x: 20.5, z: s.back(4) + 8.5, id: 'ga_moth', face: 's' }],
    danger: (_x, z) => { const n = s.on(z); return n === 0 || n === 4 || z - s.back(n) < 6 ? null : 'stacks'; },
    exits: [s.foot('stacks', 18, 2.4), s.door('count', 15, 19.4)] });
}

/** STAFF ONLY. Every one of them's got a door on it, and none of them's the one you want. */
export function backstairs(): GameMap {
  const s = new Storeys({ wide: 24, floors: 5, deep: 12, up: 3, side: 4, seed: 87, floor: (x, z) => (z < 6 || x === 4 || x === 19 ? 'stone' : 'tile') });
  // On the second landing there's two ways up, and one of them's the stationery
  s.flight(0, 17).flight(1, 6).flight(1, 17).flight(2, 17).flight(3, 6).wall(2, 11, 12, 0, 11);
  s.all('lamp', [0, 14, 6], [1, 9, 6], [2, 14, 6], [2, 9, 7], [3, 9, 6], [4, 8, 5], [4, 16, 5]).all('pane', [0, 7, 0], [1, 11, 0], [3, 13, 0], [4, 6, 0], [4, 17, 0]).all('chain', [1, 2, 7, 10], [2, 21, 7, 11]);
  s.all('press', [0, 9, 0], [0, 10, 0], [2, 6, 0], [2, 7, 0], [2, 8, 0], [3, 16, 0], [3, 17, 0]).all('sack', [0, 5, 7], [2, 5, 6]).all('plant', [1, 13, 6], [3, 19, 7]).all('papers', [2, 4, 2], [3, 14, 11]);
  s.put('sign', 0, 8, 9, { id: 'sign_back1' }).put('sign', 1, 11, 10, { id: 'sign_back2' }).put('sign', 2, 15, 9, { id: 'sign_back3' }).put('sign', 3, 11, 9, { id: 'sign_back4' }).put('chest', 2, 6, 3, { id: 'c_backstairs' }).put('fire', 4, 5, 8, { id: 'fire' });
  const wait: Thing[] = []; for (const z of [7, 9]) wait.push({ kind: 'ropes', x: 7, z: s.back(3) + z, h: 3 });
  s.things.push(...wait);
  return make('backstairs', 'THE BACK STAIRS', s.l, { season: 'home', mood: 'works', music: 'windows', ch: 8, arena: 'hall', calm: 1.6, houses: [], things: s.things,
    npcs: [{ who: 'commuter', x: 13.5, z: s.back(1) + 9, id: 'bs_man', face: 'n' }, { who: 'case', x: 14.5, z: s.back(3) + 7.6, id: 'bs_case', face: 's' }],
    danger: (_x, z) => { const n = s.on(z); return n === 0 || n === 4 || z - s.back(n) < 6 ? null : 'windows'; },
    exits: [s.foot('offices', 18, 2.8), s.door('windows', 17, 26.4)] });
}
