// The long ways between places. No levers and nothing to push: a road that goes round things, somewhere to sit down about halfway,
// and something at the end of every wrong turning. What's said along them's in src/story/trails.ts.
import { Land, THREE_, TWO, bridge, make, river, stairs, type Exit, type GameMap, type Npc, type Thing } from './maps';
import type { Kind } from '../art/scenery';

type At = readonly [x: number, z: number];
/** Flat bits, going up as you go north: from this line down, this high. Whatever's first is the furthest back. */
const bands = (l: Land, ...of: readonly (readonly [z: number, h: number])[]): Land => l.each((c, _x, z) => { c.h = (of.find(([to]) => z < to) ?? of.at(-1)!)[1]; });
/** A flight, three wide, up through the edge of one: `z` is where the band above stops. */
const flight = (l: Land, x: number, z: number): void => { stairs(l, x - 1, x + 1, z, z + 1); l.rect(x - 1, z - 2, x + 1, z + 3, (c, _x, q) => { c.tree = c.solid = false; if (q < z || q > z + 1) c.kind = c.kind === 'grass' ? 'path' : c.kind; }); };
/** Off to one side: a bit of a path, and a clearing at the end of it. */
const nook = (l: Land, from: At, to: At, r = 4, kind: Kind = 'path'): Land => l.road([from, to], 1.2, kind, 0.9).clear(to[0], to[1], r, r * 0.72);
const south = (l: Land, x: number, to: string, tx: number, tz: number): Exit => ({ x0: x - 4, z0: l.h - 1.6, x1: x + 4, z1: l.h, to, x: tx, z: tz, face: 's' });
const north = (x: number, to: string, tx: number, tz: number): Exit => ({ x0: x - 4, z0: 0, x1: x + 4, z1: 1.2, to, x: tx, z: tz, face: 'n' });
const lamps = (...at: At[]): Thing[] => at.map(([x, z]) => ({ kind: 'lamp', x, z }));
const chest = (id: string, x: number, z: number): Thing => ({ kind: 'chest', x, z, id });
const thing = (kind: Thing['kind'], id: string, x: number, z: number, more: Partial<Thing> = {}): Thing => ({ kind, x, z, id, ...more });
const off = (x: number, z: number, of: readonly (readonly [number, number, number])[]): boolean => of.some(([a, b, r]) => Math.hypot(x - a, z - b) < r);

// FIVE
/** Round the back of the desk, where all the leads go. */
export function leads(): GameMap {
  const l = bands(new Land(38, 76, 31), [20, 3], [38, 2], [56, 1], [99, 0]);
  l.road([[18, 76], [18, 64], [27, 61], [27, 53], [23, 48], [11, 48], [8, 43], [12, 36], [13, 32], [26, 30], [29, 25], [24, 18], [24, 13], [13, 10], [13, 0]], 2.4).clear(18, 73, 6, 3).clear(27, 60, 5, 3.4).clear(13, 9, 6, 4);
  nook(l, [18, 65], [8, 63]); nook(l, [23, 48], [32, 45], 3.8); nook(l, [13, 32], [6, 28], 3.8); nook(l, [24, 13], [32, 10], 4).clear(20, 30, 6.4, 4);
  river(l, (x) => 68 + Math.sin(x / 4) * 0.8, 2.6); bridge(l, 17, 19, 66, 70);
  flight(l, 27, 56); flight(l, 11, 38); flight(l, 25, 20);
  return make('leads', 'BEHIND THE DESK', l, { season: 'home', grove: 'leads', mood: 'works', music: 'desk', ch: 4, arena: 'desk', calm: 1.6, houses: [],
    things: [
      { kind: 'fire', x: 20, z: 28, id: 'fire' }, chest('c_leads1', 6, 62), chest('c_leads2', 34, 44), chest('c_leads3', 34, 9), ...lamps([21, 73], [29, 63], [14, 50], [10, 34], [27, 16], [10, 6]),
      thing('sign', 'sign_leads', 15, 72), thing('sign', 'sign_plug', 24, 59), thing('jar', 'le_mug', 21, 65), thing('papers', 'le_tenner', 5, 27), thing('phone', 'le_charger', 20, 45), thing('sack', 'le_hoover', 15, 7), { kind: 'pencil', x: 30, z: 58, h: 2.4 }, { kind: 'papers', x: 25, z: 32 }, { kind: 'pencil', x: 9, z: 12, h: 2.8 },
    ],
    npcs: [{ who: 'moth', x: 24.4, z: 62.6, id: 'ledmoth', face: 'e' }, { who: 'idea', x: 31, z: 46.4, id: 'fellidea', face: 'w' }, { who: 'inkblot', x: 16.4, z: 30.4, id: 'inkspare', face: 'e' }],
    exits: [south(l, 18, 'desk', 6.5, 19.6), north(13, 'drawer', 13, 20.5)],
    danger: (x, z) => (z > 63 || z < 13 || off(x, z, [[20, 30, 7], [31, 46, 5]]) ? null : z > 38 ? 'behind' : 'white') });
}
/** All the way along, and up one, and all the way back. It's in order of how much they liked them. */
export function shelf(): GameMap {
  const l = bands(new Land(46, 68, 37), [18, 3], [34, 2], [51, 1], [99, 0]);
  l.road([[22, 68], [22, 61], [30, 57], [37, 55], [37, 47], [28, 43], [18, 45], [9, 41], [9, 32], [18, 27], [28, 29], [36, 24], [36, 15], [28, 10], [19, 12], [19, 0]], 2.6, 'floor').clear(22, 65, 6, 3).clear(19, 9, 6, 4);
  nook(l, [22, 61], [9, 58], 4.4, 'floor'); nook(l, [37, 47], [40, 41], 3.6, 'floor'); nook(l, [18, 45], [21, 38], 3.8, 'floor').clear(20, 27, 6.4, 4); nook(l, [28, 10], [38, 8], 3.8, 'floor');
  flight(l, 37, 51); flight(l, 9, 34); flight(l, 36, 18);
  return make('shelf', 'THE BOOKSHELF', l, { season: 'home', grove: 'books', mood: 'dusk', music: 'tender', ch: 4, arena: 'desk', calm: 1.6, houses: [],
    things: [
      { kind: 'fire', x: 20, z: 25, id: 'fire' }, chest('c_shelf1', 7, 57), chest('c_shelf2', 21, 36), chest('c_shelf3', 40, 7), ...lamps([25, 64], [34, 57], [31, 45], [12, 43], [24, 30], [33, 17], [16, 6]),
      thing('sign', 'sign_shelf', 19, 64), thing('sign', 'sign_overdue', 34, 48), thing('papers', 'bs_ticket', 41, 40), thing('jar', 'bs_flower', 12, 57), thing('trunk', 'bs_recipes', 28, 12), { kind: 'papers', x: 27, z: 60 }, { kind: 'papers', x: 6, z: 38 }, { kind: 'pencil', x: 32, z: 26, h: 2.2 },
    ],
    npcs: [{ who: 'dots', x: 26.4, z: 45.4, id: 'ellipsis', face: 's' }, { who: 'scribble', x: 11.5, z: 60.5, id: 'margin', face: 'e' }, { who: 'dustsheet', x: 16.4, z: 27.2, id: 'dustjacket', face: 'e' }],
    exits: [south(l, 22, 'desk', 23.5, 20.4), north(19, 'sill', 15, 19.5)],
    danger: (x, z) => (z > 58 || z < 13 || off(x, z, [[20, 27, 7], [26, 45, 4.6], [21, 38, 3]]) ? null : z > 34 ? 'whiter' : 'behind') });
}

// SIX
/** Every front door there is. They've not got houses on. */
export function round(): GameMap {
  const l = bands(new Land(38, 74, 43), [26, 2], [50, 1], [99, 0]);
  l.road([[10, 74], [10, 63], [22, 61], [28, 56], [28, 47], [18, 45], [8, 41], [9, 33], [19, 32], [29, 29], [29, 23], [21, 18], [9, 17], [9, 10], [20, 7], [20, 0]], 2.4, 'stone').clear(10, 71, 6, 3).clear(20, 6, 6, 3.6);
  nook(l, [22, 61], [31, 64], 4, 'stone'); nook(l, [28, 56], [17, 54], 3.8, 'stone'); nook(l, [8, 41], [16, 38], 3.6, 'stone'); nook(l, [29, 23], [33, 14], 4, 'stone').clear(20, 32, 6.4, 4);
  river(l, (x) => 67 + Math.sin(x / 5) * 0.7, 2.6); bridge(l, 9, 11, 65, 69);
  flight(l, 28, 50); flight(l, 28, 26);
  return make('round', 'THE ROUND', l, { season: 'gold', grove: 'doors', mood: 'ruin', music: 'post', ch: 6, arena: 'office', calm: 1.6, houses: [],
    things: [
      { kind: 'fire', x: 20, z: 30, id: 'fire' }, chest('c_round1', 33, 63), chest('c_round2', 17, 54), chest('c_round3', 34, 13), ...lamps([13, 71], [20, 59], [30, 53], [15, 43], [12, 35], [26, 31], [18, 20], [23, 5]),
      thing('sign', 'sign_round', 7, 70), thing('sign', 'sign_dog', 25, 58), thing('postbox', 'rd_box', 13, 61), thing('pot', 'rd_milk', 16, 36), thing('bench', 'rd_bench', 11, 15), thing('crate', 'rd_parcel', 6, 12), { kind: 'barrel', x: 31, z: 47 }, { kind: 'plant', x: 24, z: 20 }, { kind: 'plant', x: 6, z: 43 },
    ],
    npcs: [{ who: 'commuter', x: 21.5, z: 60.6, id: 'number12', face: 's' }, { who: 'second', x: 16.6, z: 31.4, id: 'secondpost', face: 'e' }, { who: 'blind', x: 15.5, z: 15.6, id: 'curtains', face: 's' }],
    exits: [south(l, 10, 'chutes', 21, 1.9), north(20, 'sorting', 17.5, 30.6)],
    danger: (x, z) => (z > 61 || z < 12 || off(x, z, [[20, 31, 7], [24, 59, 4]]) ? null : 'post') });
}
/** It came down with all the letters to the same address. It's settled. */
export function lastpost(): GameMap {
  const l = bands(new Land(36, 68, 47), [16, 2], [38, 1], [99, 0]);
  l.road([[18, 68], [18, 61], [8, 57], [8, 47], [18, 44], [27, 41], [27, 34], [18, 30], [8, 27], [8, 21], [17, 19], [25, 18], [25, 12], [17, 8], [17, 0]], 2.4).clear(18, 65, 6, 3).clear(17, 7, 6, 4);
  nook(l, [18, 61], [29, 59]); nook(l, [18, 44], [21, 49], 3.6); nook(l, [27, 34], [31, 27], 3.6).clear(17, 29, 6, 4); nook(l, [17, 8], [6, 9], 3.8);
  river(l, (x) => 52 + Math.sin(x / 4) * 0.7, 2.6); bridge(l, 7, 9, 50, 54);
  flight(l, 27, 38); flight(l, 25, 16);
  return make('lastpost', 'LAST POSTING DATE', l, { season: 'snow', grove: 'tinsel', mood: 'snow', music: 'station', ch: 6, arena: 'office', calm: 1.6, houses: [],
    things: [
      { kind: 'fire', x: 17, z: 27, id: 'fire' }, chest('c_last1', 31, 58), chest('c_last2', 32, 26), chest('c_last3', 4, 8), ...lamps([21, 65], [11, 59], [14, 47], [24, 43], [12, 26], [22, 20], [14, 5]),
      thing('sign', 'sign_last', 15, 64), thing('sack', 'lp_lists', 22, 48), thing('pot', 'lp_carrot', 26, 58), thing('crate', 'lp_socks', 11, 45), thing('papers', 'lp_list', 20, 9), { kind: 'sack', x: 5, z: 24 }, { kind: 'sack', x: 29, z: 33 }, { kind: 'crate', x: 20, z: 63 },
    ],
    npcs: [{ who: 'snowman', x: 11.6, z: 56, id: 'snowed', face: 's' }, { who: 'tidybow', x: 14, z: 28.6, id: 'thankyous', face: 'e' }, { who: 'gnome', x: 21.4, z: 20.6, id: 'notanelf', face: 's' }],
    exits: [south(l, 18, 'sorting', 32.2, 13.8), north(17, 'dead', 14, 20.4)],
    danger: (x, z) => (z > 60 || z < 11 || off(x, z, [[17, 28, 7], [11.6, 56, 4]]) ? null : 'post') });
}

// SEVEN
/** They get left on the bus, and they get handed in, and they take root. */
export function brollies(): GameMap {
  const l = bands(new Land(40, 74, 53), [22, 2], [42, 1], [99, 0]);
  l.road([[19, 74], [19, 67], [30, 63], [31, 57], [31, 53], [21, 51], [10, 50], [8, 45], [8, 39], [16, 35], [26, 36], [33, 31], [32, 19], [24, 14], [13, 15], [9, 10], [18, 6], [18, 0]], 2.2).clear(19, 71, 6, 3).clear(17, 6, 6, 3.6);
  nook(l, [19, 67], [8, 64]); nook(l, [21, 51], [20, 58], 3.6); nook(l, [16, 35], [14, 28], 4).clear(24, 35, 6, 3.8); nook(l, [24, 14], [25, 7], 3.4);
  river(l, (x) => 58.4 + Math.sin(x / 4) * 0.5, 2.6); bridge(l, 30, 32, 56, 60);
  flight(l, 8, 42); flight(l, 32, 22);
  return make('brollies', 'THE UMBRELLA WOOD', l, { season: 'deep', grove: 'brollies', mood: 'storm', music: 'lost', ch: 7, arena: 'stacks', calm: 1.6, houses: [],
    things: [
      { kind: 'fire', x: 24, z: 33, id: 'fire' }, chest('c_brolly1', 6, 63), chest('c_brolly2', 13, 26), chest('c_brolly3', 26, 6), ...lamps([22, 71], [27, 62], [28, 52], [12, 52], [11, 36], [30, 34], [28, 17], [14, 4]),
      thing('sign', 'sign_brollies', 16, 70), thing('brollies', 'br_stand', 23, 50), thing('bench', 'br_stop', 19, 57), thing('trunk', 'br_case', 13, 48), thing('jar', 'br_puddle', 17, 27), { kind: 'brollies', x: 34, z: 56 }, { kind: 'brollies', x: 11, z: 17 }, { kind: 'trunk', x: 9, z: 65 },
    ],
    npcs: [{ who: 'commuter', x: 21.5, z: 55.5, id: 'busstop', face: 'w' }, { who: 'oddglove', x: 21, z: 35.6, id: 'leftglove', face: 'e' }, { who: 'brolly', x: 15.6, z: 13, id: 'forecast', face: 's' }],
    exits: [south(l, 19, 'lost', 18, 2.4), north(18, 'stacks', 18, 30.6)],
    danger: (x, z) => (z > 65 || z < 9 || off(x, z, [[24, 34, 7], [20, 58, 4], [15.6, 14, 4]]) ? null : 'stacks') });
}

// EIGHT
/** There was a hedge, and they'd got shears, and it was a long wait. */
export function hedges(): GameMap {
  const l = bands(new Land(40, 72, 59), [20, 2], [44, 1], [99, 0]);
  l.road([[19, 72], [19, 65], [30, 62], [30, 54], [20, 52], [9, 51], [9, 41], [19, 37], [30, 37], [31, 29], [22, 25], [11, 25], [10, 17], [19, 11], [19, 0]], 2.6, 'stone').clear(19, 69, 6, 3, 'path').clear(19, 7, 7, 4);
  nook(l, [19, 65], [8, 62], 4.4); nook(l, [30, 54], [34, 48], 3.4); nook(l, [30, 37], [34, 41], 3).clear(20, 37, 6.4, 4.2); nook(l, [31, 29], [33, 23], 3.6);
  flight(l, 9, 44); flight(l, 10, 20);
  // (They get to the front in the end)
  const there = (f: Record<string, boolean>) => !f.finished;
  const wait: [who: Npc['who'], x: number, z: number][] = [['hatstand', 21.6, 63], ['commuter', 31.5, 58.5], ['seat', 27.5, 51.5], ['moth', 13.4, 48.8], ['case', 25.6, 39]];
  return make('hedges', 'THE MIDDLE OF THE QUEUE', l, { season: 'gold', grove: 'topiary', mood: 'dusk', music: 'muzak', ch: 8, arena: 'plots', calm: 1.5, houses: [],
    things: [
      { kind: 'fire', x: 20, z: 35, id: 'fire' }, chest('c_hedge1', 6, 61), chest('c_hedge2', 35, 47), chest('c_hedge3', 34, 22), ...lamps([22, 69], [27, 64], [27, 56], [12, 53], [12, 39], [28, 34], [14, 27], [15, 9]),
      { kind: 'ropes', x: 17, z: 60, h: 8 }, { kind: 'ropes', x: 13, z: 54, h: 9 }, { kind: 'ropes', x: 15, z: 27, h: 9 },
      thing('sign', 'sign_hedges', 16, 68), thing('sign', 'sign_halfway8', 23, 34), thing('barrel', 'hq_shears', 10, 60), thing('bench', 'hq_deckchair', 14, 35), thing('sack', 'hq_picnic', 31, 23), { kind: 'marrow', x: 35, z: 41 }, { kind: 'plant', x: 7, z: 27 },
    ],
    npcs: wait.map(([who, x, z], i): Npc => ({ who, x, z, id: `mid${i + 1}`, face: 'n', when: there })),
    exits: [south(l, 19, 'overflow', 22, 6.8), north(19, 'serving', 16, 26.2)],
    danger: (x, z) => (z > 61 || z < 14 || off(x, z, [[20, 37, 8], ...wait.map(([, a, b]) => [a, b, 3] as const)]) ? null : 'waiting') });
}
/** Where it all gets written down. */
export function offices(): GameMap {
  const l = bands(new Land(38, 66, 61), [16, 2], [36, 1], [99, 0]);
  l.road([[18, 66], [18, 59], [8, 56], [8, 47], [18, 44], [28, 42], [29, 33], [20, 29], [9, 28], [8, 20], [17, 18], [27, 17], [27, 11], [18, 8], [18, 0]], 2.8, 'tile', 0.9).clear(18, 63, 6, 3, 'tile').clear(18, 7, 6, 4, 'tile');
  nook(l, [18, 59], [29, 57], 4, 'tile'); nook(l, [18, 44], [19, 51], 3.6, 'tile'); nook(l, [29, 33], [33, 25], 3.4, 'tile').clear(19, 28, 6, 3.8, 'tile'); nook(l, [18, 8], [6, 9], 4, 'tile');
  flight(l, 28, 36); flight(l, 27, 16);
  return make('offices', 'THE BACK OFFICES', l, { season: 'home', grove: 'files', mood: 'works', music: 'windows', ch: 8, arena: 'hall', calm: 1.4, houses: [],
    things: [
      { kind: 'fire', x: 19, z: 26, id: 'fire' }, chest('c_office1', 31, 56), chest('c_office2', 34, 24), chest('c_office3', 4, 8), ...lamps([21, 63], [11, 58], [14, 46], [25, 44], [23, 31], [11, 22], [24, 13], [14, 5]),
      thing('sign', 'sign_offices', 15, 62), thing('desk', 'of_desk', 19, 49), thing('press', 'of_press', 25, 56), thing('phone', 'of_phone', 5, 48), thing('desk', 'of_intray', 9, 17), thing('plant', 'of_plant', 22, 7), { kind: 'papers', x: 32, z: 40 }, { kind: 'papers', x: 6, z: 30 }, { kind: 'papers', x: 21, z: 57 },
    ],
    npcs: [{ who: 'commuter', x: 21.6, z: 45.8, id: 'clerk1', face: 's' }, { who: 'velvet', x: 16, z: 27.4, id: 'clerk2', face: 'e' }, { who: 'cog', x: 21.4, z: 9.6, id: 'clerk3', face: 'w' }],
    exits: [south(l, 18, 'serving', 26, 23.4), north(18, 'windows', 17, 26.4)],
    danger: (x, z) => (z > 58 || z < 11 || off(x, z, [[19, 27, 7], [21, 46, 4]]) ? null : 'windows') });
}

// NINE
/** There's a sum on the back of it. It's a big one. They'd carried the one, and then they'd had to carry it a long way. */
export function sums(): GameMap {
  const l = bands(new Land(38, 66, 67), [18, 2], [36, 1], [99, 0]);
  l.road([[18, 66], [18, 59], [28, 57], [29, 49], [19, 46], [9, 43], [8, 33], [18, 30], [28, 28], [29, 15], [19, 11], [18, 0]], 2.6).clear(18, 63, 6, 3).clear(18, 8, 6, 4);
  nook(l, [18, 59], [7, 58]); nook(l, [19, 46], [18, 40], 3.4); nook(l, [18, 30], [17, 23], 3.8).clear(20, 30, 6, 4); nook(l, [19, 11], [8, 13]);
  river(l, (x) => 51.6 + Math.sin(x / 4) * 0.4, 1.8); bridge(l, 28, 30, 50, 53);
  flight(l, 8, 36); flight(l, 29, 18);
  return make('sums', 'THE WORKING OUT', l, { season: 'manila', grove: 'sums', mood: 'paper', music: 'farend', ch: 9, arena: 'paper', calm: 1.6, houses: [],
    things: [
      { kind: 'fire', x: 20, z: 28, id: 'fire' }, chest('c_sums1', 5, 57), chest('c_sums2', 16, 21), chest('c_sums3', 6, 12), { kind: 'pencil', x: 21, z: 63, h: 2.8 }, { kind: 'pencil', x: 25, z: 55, h: 2.2 }, { kind: 'pencil', x: 12, z: 46, h: 3 }, { kind: 'pencil', x: 32, z: 26, h: 2.4 }, { kind: 'pencil', x: 14, z: 6, h: 2.6 },
      thing('sign', 'sign_sums', 15, 62), thing('jar', 'su_remainder', 19, 39), thing('papers', 'su_doodle', 11, 41), thing('crate', 'su_change', 24, 31), thing('papers', 'su_total', 21, 7),
    ],
    npcs: [{ who: 'scribble', x: 24, z: 59.4, id: 'crossedout', face: 'w' }, { who: 'rubber', x: 16.6, z: 29.4, id: 'rubbings', face: 'e' }, { who: 'dots', x: 24, z: 14.6, id: 'recurring', face: 's' }],
    exits: [south(l, 18, 'farend', 23, 2.4), north(18, 'basket', 10, 23.6)],
    danger: (x, z) => (z > 59 || z < 13 || off(x, z, [[20, 29, 7], [24, 15, 4]]) ? null : 'farend') });
}
/** He's planted every one of these himself. They get better. */
export function dotted(): GameMap {
  const l = bands(new Land(38, 72, 71), [20, 2], [40, 1], [99, 0]);
  l.road([[12, 72], [12, 65], [22, 61], [29, 57], [27, 50], [17, 47], [9, 44], [9, 37], [18, 32], [28, 31], [30, 25], [30, 17], [21, 12], [14, 9], [14, 0]], 2.2).clear(12, 69, 6, 3).clear(15, 8, 7, 4.4);
  nook(l, [12, 65], [4, 60], 3.6); nook(l, [27, 50], [33, 47], 3.6); nook(l, [18, 32], [15, 25], 4).clear(20, 32, 6, 4); nook(l, [21, 12], [30, 9], 4);
  river(l, (x) => 54 + Math.sin(x / 5) * 0.6, 2.4); bridge(l, 27, 29, 52, 56);
  flight(l, 9, 40); flight(l, 30, 20);
  return make('dotted', 'ALONG THE DOTTED LINE', l, { season: 'manila', mood: 'paper', music: 'corner', ch: 9, arena: 'paper', calm: 1.8, houses: [],
    things: [
      { kind: 'fire', x: 20, z: 30, id: 'fire' }, chest('c_dot1', 4, 59), chest('c_dot2', 14, 24), chest('c_dot3', 32, 8), ...lamps([15, 69], [24, 58], [14, 49], [12, 35], [25, 29], [27, 15], [11, 6]),
      thing('sign', 'sign_dotted', 9, 68), thing('bench', 'dl_bench', 32, 46), thing('pot', 'dl_can', 18, 24), thing('papers', 'dl_first', 20, 58), thing('papers', 'dl_better', 24, 16), thing('crate', 'dl_brushes', 28, 9), { kind: 'plant', x: 18, z: 9 }, { kind: 'plant', x: 19, z: 10 },
    ],
    npcs: [{ who: 'moggy', x: 30.6, z: 47.4, id: 'moggy9', face: 'w' }, { who: 'scribble', x: 16.6, z: 31.4, id: 'practice', face: 'e' }],
    exits: [south(l, 12, 'fold', 8, 3), north(14, 'corner', 13, 20.6)],
    // (It gets quieter the nearer you are. He doesn't like a fuss)
    danger: (x, z) => (z > 62 || z < 34 || off(x, z, [[33, 47, 4]]) ? null : 'farend') });
}

// TWO
/** Sand, and more sand. It'd be a lovely walk if any of it was moving. */
export function dunes(): GameMap {
  const l = bands(new Land(80, 40, 73), [11, 1], [99, 0]);
  l.each((c, x, z) => { if (z > 31 + Math.sin(x / 7) * 1.6) Object.assign(c, { kind: 'water', h: -1, solid: true, tree: false }); });
  l.road([[0, 23], [8, 23], [15, 16], [24, 15], [29, 24], [38, 27], [47, 24], [51, 16], [60, 14], [66, 21], [73, 22], [80, 20]], 2.6).clear(4, 23, 5, 3).clear(75, 21, 5, 3.4).clear(38, 26, 7, 3.6, 'path');
  nook(l, [15, 16], [12, 28], 4); nook(l, [29, 24], [24, 28], 3.4); nook(l, [51, 16], [43, 16], 4); nook(l, [66, 21], [60, 27], 4); l.road([[60, 14], [60, 9]], 2, 'path', 0.9).clear(60, 7, 5, 3); stairs(l, 59, 61, 11, 12);
  return make('dunes', 'THE COAST PATH', l, { season: 'coast', mood: 'sea', music: 'sea', ch: 2, still: TWO, arena: 'cliff', calm: 1.6, houses: [],
    things: [
      { kind: 'fire', x: 43, z: 14, id: 'fire' }, chest('c_dunes1', 11, 29), chest('c_dunes2', 61, 28), chest('c_dunes3', 62, 6), ...lamps([6, 20], [27, 18], [54, 18], [76, 18]), { kind: 'boat', x: 34, z: 35 }, { kind: 'boat', x: 68, z: 36 },
      thing('sign', 'sign_dunes', 5, 25), thing('sign', 'sign_dunes2', 73, 24), thing('barrel', 'du_barrel', 24, 29), thing('crate', 'du_castle', 40, 28), thing('bench', 'du_bench', 57, 7), thing('sack', 'du_towel', 35, 27),
    ],
    npcs: [{ who: 'gull', x: 37.5, z: 25.5, id: 'keepoff', face: 's' }, { who: 'hermit', x: 63.5, z: 18.5, id: 'househunt', face: 'w', awake: true }],
    exits: [{ x0: 0, z0: 19, x1: 1.2, z1: 27, to: 'harbour', x: 44.5, z: 21, face: 's' }, { x0: 78.8, z0: 16, x1: 80, z1: 25, to: 'cliff', x: 16.5, z: 60, face: 'n' }],
    danger: (x, z) => (x < 10 || x > 70 || off(x, z, [[43, 16, 6], [38, 26, 5], [60, 7, 4]]) ? null : 'shore') });
}
// THREE
/** Beside the railway. There'll be one along. */
export function lineside(): GameMap {
  const l = bands(new Land(82, 36, 79), [9, 1], [99, 0]);
  l.rect(0, 29, 81, 30, (c) => { c.tree = false; c.solid = true; c.kind = 'stone'; c.bare = true; });
  l.road([[0, 20], [8, 20], [14, 13], [24, 12], [30, 19], [33, 25], [44, 25], [49, 18], [56, 13], [65, 14], [70, 21], [82, 21]], 2.4).clear(4, 20, 5, 3).clear(77, 21, 5, 3.4);
  nook(l, [14, 13], [20, 20], 3.8); nook(l, [44, 25], [41, 16], 4.4); nook(l, [56, 13], [58, 22], 4); nook(l, [30, 19], [36, 12], 3.4); l.road([[65, 14], [66, 7]], 2, 'path', 0.9).clear(67, 5.5, 5, 2.8); stairs(l, 65, 67, 9, 10);
  return make('lineside', 'ROUND THE BACK', l, { season: 'snow', mood: 'snow', music: 'station', ch: 3, still: THREE_, arena: 'works', calm: 1.6, houses: [],
    things: [
      { kind: 'fire', x: 41, z: 14, id: 'fire' }, chest('c_line1', 21, 21), chest('c_line2', 59, 23), chest('c_line3', 70, 5), ...lamps([6, 17], [27, 14], [35, 23], [47, 22], [62, 16], [79, 18]), { kind: 'rail', x: 0, z: 29, h: 82 },
      thing('sign', 'sign_line', 5, 22), thing('sign', 'sign_whistle', 36, 27), thing('sign', 'sign_line2', 74, 23), thing('crate', 'ln_coal', 37, 11), thing('bench', 'ln_bench', 55, 21), thing('trunk', 'ln_trunk', 43, 17), thing('barrel', 'ln_grit', 67, 23),
    ],
    npcs: [{ who: 'snowman', x: 25.5, z: 11.4, id: 'waited', face: 's', awake: true }, { who: 'commuter', x: 40, z: 26.4, id: 'spotter', face: 's' }],
    exits: [{ x0: 0, z0: 16, x1: 1.2, z1: 24, to: 'junction', x: 23.5, z: 21.4, face: 's' }, { x0: 80.8, z0: 17, x1: 82, z1: 25, to: 'works', x: 17.5, z: 58, face: 'n' }],
    danger: (x, z) => (x < 10 || x > 71 || off(x, z, [[41, 16, 6], [67, 6, 4], [40, 25, 4]]) ? null : 'works') });
}
