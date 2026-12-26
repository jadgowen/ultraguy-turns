// The lie of the land. A map's painted a brushful at a time (blobs, roads, water, stairs) on squares with a height each.
// Pure: src/render/world.ts builds what's here.
import { noise, seeded } from '../art/pix';
import type { FolkId } from '../art/cast';
import type { FoeId, PackId } from './data';
import type { HouseLook, Kind, Season } from '../art/scenery';

export interface Cell { kind: Kind; h: number; tree: boolean; solid: boolean; bare?: boolean }
export interface House extends HouseLook { x: number; z: number; w: number; d: number; h: number; door?: number }
export interface Thing { kind: 'lamp' | 'barrel' | 'crate' | 'sign' | 'chest' | 'fire' | 'shroom' | 'pillar' | 'arch' | 'hauler' | 'stall' | 'well' | 'phone' | 'bench' | 'post' | 'boat' | 'clock' | 'train' | 'rail' | 'pencil' | 'papers' | 'ghost'; x: number; z: number; id?: string; h?: number; when?(f: Record<string, boolean>): boolean }
type Flags = Record<string, boolean>;
/** `when`: whether they're here yet, or still. `awake`: goes on moving when the place has stopped. */
export interface Npc { who: FolkId | 'cull' | 'tock' | 'tick' | 'pip' | 'rivet' | `next_${'orange' | 'blue' | 'green' | 'pink'}` | FoeId; x: number; z: number; face?: 's' | 'n' | 'e' | 'w'; id: string; wander?: boolean; when?(f: Flags): boolean; awake?: boolean; up?: number }
export type Mood = 'dusk' | 'wood' | 'ruin' | 'sea' | 'storm' | 'snow' | 'works' | 'blank' | 'desk';
export interface Exit { x0: number; z0: number; x1: number; z1: number; to: string; x: number; z: number; face: 's' | 'n' }
export interface GameMap {
  id: string; name: string; w: number; h: number; season: Season; mood: Mood; music: string;
  cells: Cell[]; houses: House[]; things: Thing[]; npcs: Npc[]; exits: Exit[];
  /** Whether things come at you, and which. */
  danger(x: number, z: number, f: Flags): PackId | null;
  /** Whether time's stopped here. */
  still?(f: Flags): boolean;
  /** Which chapter it's in, for what the shop's got. */
  ch: number;
  /** What a fight here's fought in. */
  arena?: string;
  /** Where you get off the Hauler, if it stops here. */
  stop?: [number, number];
  at(x: number, z: number): Cell | undefined;
  height(x: number, z: number): number;
}

class Land {
  cells: Cell[];
  constructor(readonly w: number, readonly h: number, private seed: number) {
    this.cells = Array.from({ length: w * h }, () => ({ kind: 'grass' as Kind, h: 0, tree: true, solid: true }));
  }
  at(x: number, z: number): Cell | undefined { return x < 0 || z < 0 || x >= this.w || z >= this.h ? undefined : this.cells[Math.floor(z) * this.w + Math.floor(x)]; }
  each(f: (c: Cell, x: number, z: number) => void): this { for (let z = 0; z < this.h; z++) for (let x = 0; x < this.w; x++) f(this.at(x, z)!, x, z); return this; }
  /** Somewhere clear, with a raggedy edge. */
  clear(cx: number, cz: number, rx: number, rz = rx, kind?: Kind): this {
    return this.each((c, x, z) => { if (Math.hypot((x + 0.5 - cx) / rx, (z + 0.5 - cz) / rz) < 0.86 + noise(x / 2, z / 2, this.seed) * 0.3) { c.tree = c.solid = false; if (kind) c.kind = kind; } });
  }
  road(pts: readonly (readonly [number, number])[], wide: number, kind: Kind = 'path', verge = 1.2): this {
    return this.each((c, x, z) => {
      let d = 99;
      for (let i = 0; i + 1 < pts.length; i++) { const [ax, az] = pts[i], [bx, bz] = pts[i + 1], dx = bx - ax, dz = bz - az, t = Math.max(0, Math.min(1, ((x + 0.5 - ax) * dx + (z + 0.5 - az) * dz) / (dx * dx + dz * dz || 1))); d = Math.min(d, Math.hypot(x + 0.5 - ax - dx * t, z + 0.5 - az - dz * t)); }
      if (d < wide / 2 + verge) c.tree = c.solid = false;
      if (d < wide / 2 && c.kind !== 'water') c.kind = kind;
    });
  }
  rect(x0: number, z0: number, x1: number, z1: number, f: (c: Cell, x: number, z: number) => void): this { return this.each((c, x, z) => { if (x >= x0 && x <= x1 && z >= z0 && z <= z1) f(c, x, z); }); }
}

function make(id: string, name: string, land: Land, o: Omit<GameMap, 'id' | 'name' | 'w' | 'h' | 'cells' | 'at' | 'height'>): GameMap {
  for (const b of o.houses) land.rect(b.x, b.z, b.x + b.w - 1, b.z + b.d - 1, (c) => { c.solid = c.bare = true; c.tree = false; });
  const block = (x: number, z: number) => { const c = land.at(x, z); if (c) c.solid = c.bare = true; };
  for (const t of o.things) {
    if (t.kind === 'hauler') for (let i = -2; i < 3; i++) { block(t.x + i, t.z); block(t.x + i, t.z - 1); }
    else if (t.kind === 'stall') for (let i = -1; i < 2; i++) block(t.x + i, t.z);
    else if (t.kind === 'well') for (const [i, j] of [[0, 0], [-1, 0], [0, -1], [-1, -1]]) block(t.x + i, t.z + j);
    else if (t.kind === 'arch') for (const i of [-2, 2]) block(t.x + i, t.z);
    else if (t.kind === 'bench') { block(t.x, t.z); block(t.x + 1, t.z); }
    else if (t.kind === 'clock') land.rect(t.x - 2, t.z - 1, t.x + 2, t.z + 1, (c) => { c.solid = c.bare = true; });
    else if (t.kind !== 'shroom' && t.kind !== 'train' && t.kind !== 'rail' && t.kind !== 'boat') block(t.x, t.z);
  }
  const at = (x: number, z: number) => land.at(x, z);
  return {
    id, name, w: land.w, h: land.h, cells: land.cells, ...o, at,
    height(x, z) {
      const c = at(x, z);
      if (!c) return 0;
      if (c.kind !== 'stairs') return c.h;
      // Up the whole flight, evenly
      let a = Math.floor(z), b = a;
      while (at(x, a - 1)?.kind === 'stairs') a--;
      while (at(x, b + 1)?.kind === 'stairs') b++;
      const top = at(x, a - 1)?.h ?? 0, bottom = at(x, b + 1)?.h ?? 0;
      return top + (bottom - top) * ((z - a) / (b + 1 - a));
    },
  };
}
const river = (l: Land, z: (x: number) => number, wide: number) => l.each((c, x, y) => { if (Math.abs(y + 0.5 - z(x)) < wide / 2) { c.kind = 'water'; c.h = -1; c.solid = true; c.tree = false; } });
const bridge = (l: Land, x0: number, x1: number, z0: number, z1: number) => l.rect(x0, z0, x1, z1, (c) => { c.kind = 'plank'; c.h = 0; c.solid = c.tree = false; });
const stairs = (l: Land, x0: number, x1: number, z0: number, z1: number) => l.rect(x0, z0, x1, z1, (c) => { c.kind = 'stairs'; c.solid = c.tree = false; });

function halfway(): GameMap {
  const l = new Land(38, 34, 3);
  l.clear(19, 17, 15, 9).clear(19, 27, 9, 5).clear(19, 7, 11, 4);
  // A terrace along the back, and the way out through it
  l.each((c, _x, z) => { if (z < 11) c.h = 1; });
  l.road([[19, 30], [19, 13]], 3).road([[19, 16.5], [9, 16], [7, 14]], 2.4).road([[19, 16.5], [29, 16], [31, 14]], 2.4).road([[19, 11], [19, 0]], 3).road([[19, 7.5], [12, 7.5]], 2).clear(19, 16.5, 5, 3, 'stone');
  river(l, (x) => 22.6 + Math.sin(x / 5) * 0.9, 3.4);
  bridge(l, 17, 20, 19, 25);
  stairs(l, 17, 20, 11, 12);
  return make('halfway', 'HALFWAY', l, {
    season: 'gold', mood: 'dusk', music: 'shop', ch: 1, still: (f) => !f.gate, stop: [18.5, 29],
    houses: [
      { x: 5, z: 11, w: 6, d: 3, h: 4, door: 3, wall: 'timber', colour: '#e8d4b0', roof: '#a8432e', sign: 'INN' },
      { x: 26, z: 11, w: 6, d: 3, h: 3, door: 1.5, wall: 'timber', colour: '#dcd8c8', roof: '#3a6a7a' },
      { x: 9, z: 3, w: 5, d: 3, h: 3, door: 2.5, wall: 'stone', colour: '#b8b0b0', roof: '#6a4a8a', sign: 'MAYOR' },
      { x: 24, z: 4, w: 5, d: 3, h: 3, door: 2, wall: 'timber', colour: '#e0c8a0', roof: '#b8662e' },
    ],
    things: [
      { kind: 'hauler', x: 14, z: 28, id: 'hauler' }, { kind: 'well', x: 23, z: 17 }, { kind: 'stall', x: 28, z: 18, id: 'shop' },
      { kind: 'lamp', x: 16, z: 26 }, { kind: 'lamp', x: 21, z: 18 }, { kind: 'lamp', x: 15, z: 14 }, { kind: 'lamp', x: 25, z: 15 }, { kind: 'lamp', x: 21, z: 9 }, { kind: 'lamp', x: 16, z: 3 },
      { kind: 'barrel', x: 11, z: 14 }, { kind: 'barrel', x: 12, z: 14 }, { kind: 'crate', x: 30, z: 18 }, { kind: 'crate', x: 25, z: 13 }, { kind: 'barrel', x: 23, z: 6 },
      { kind: 'sign', x: 21, z: 2, id: 'sign_wood' }, { kind: 'chest', x: 30, z: 7, id: 'c_town' },
    ],
    npcs: [
      { who: 'mayor', x: 17.4, z: 15.2, id: 'mayor', face: 's' }, { who: 'dot', x: 26.3, z: 18.7, id: 'dot', face: 's' },
      { who: 'percy', x: 11.5, z: 18.5, id: 'percy', face: 'n' }, { who: 'plum', x: 24.5, z: 19.4, id: 'plum', wander: true }, { who: 'wick', x: 22.6, z: 26, id: 'wick', face: 's' },
      { who: 'miles', x: 8.5, z: 15.6, id: 'miles', face: 'e' },
      ...(['orange', 'blue', 'green', 'pink'] as const).map((k): Npc => ({ who: `next_${k}`, x: 14, z: 17.6, id: 'resident', when: (f) => !!f.done && !!f[`next_${k}`] })),
    ],
    exits: [{ x0: 17, z0: 0, x1: 21, z1: 1, to: 'wood', x: 16, z: 65.5, face: 'n' }],
    danger: () => null,
  });
}

function wood(): GameMap {
  const l = new Land(34, 70, 8);
  l.each((c, _x, z) => { c.h = z < 19 ? 2 : z < 39 ? 1 : 0; });
  l.road([[16, 70], [16, 62], [11, 57], [14, 51], [21, 48], [21, 40]], 2.2);
  l.clear(11, 57, 5, 3.4).clear(23, 57, 4, 3).road([[12, 57], [23, 57]], 1.2, 'grass', 0.8).clear(21, 47, 5, 3);
  l.road([[21, 39], [21, 34], [12, 31], [11, 27], [18, 24], [18, 19]], 2.2).clear(10, 30, 5.5, 4).clear(24, 25, 5, 3.4).road([[18, 25], [24, 25]], 1.6, 'path').clear(27, 34, 3.4, 2.8).road([[21, 34], [27, 34]], 1, 'grass', 0.9);
  l.road([[18, 18], [17, 14]], 2.6).clear(17, 8, 9, 6.4).clear(17, 8, 7, 5, 'stone');
  river(l, (x) => 43 + Math.sin(x / 4) * 1.1, 3);
  bridge(l, 20, 22, 40, 46);
  stairs(l, 20, 22, 39, 40);
  stairs(l, 17, 19, 19, 20);
  const r = seeded(5), shrooms: Thing[] = [];
  l.each((c, x, z) => { if (!c.tree && c.kind === 'grass' && r() < 0.05) shrooms.push({ kind: 'shroom', x, z }); });
  return make('wood', 'THE LONG WAY ROUND', l, {
    season: 'deep', mood: 'wood', music: 'canopy', houses: [], ch: 1, still: (f) => !f.gate, arena: 'wood',
    things: [
      ...shrooms, { kind: 'chest', x: 24, z: 56, id: 'c_wood1' }, { kind: 'chest', x: 28, z: 33, id: 'c_wood2' }, { kind: 'chest', x: 7, z: 28, id: 'c_wood3' },
      { kind: 'fire', x: 24, z: 24, id: 'fire' }, { kind: 'lamp', x: 18, z: 64 }, { kind: 'lamp', x: 24, z: 47 }, { kind: 'lamp', x: 20, z: 21 }, { kind: 'sign', x: 14, z: 65, id: 'sign_back' }, { kind: 'post', x: 10, z: 28, id: 'tree_back' },
      { kind: 'arch', x: 17, z: 3 }, { kind: 'pillar', x: 14, z: 14, h: 1.1 }, { kind: 'pillar', x: 20, z: 14, h: 1.6 }, { kind: 'pillar', x: 11, z: 10, h: 1.6 }, { kind: 'pillar', x: 23, z: 10, h: 2 }, { kind: 'pillar', x: 11, z: 6, h: 3.4 }, { kind: 'pillar', x: 23, z: 6, h: 1.4 },
    ],
    npcs: [
      { who: 'reed', x: 26.2, z: 25.2, id: 'reed', face: 'w', awake: true }, { who: 'turnstile', x: 17.5, z: 6.5, id: 'turnstile', when: (f) => !f.gate, awake: true },
      { who: 'pip', x: 22, z: 47.6, id: 'pipstill', when: (f) => !f.pip, up: 0.9 }, { who: 'headtout', x: 19.6, z: 47.2, id: 'headtout', when: (f) => !f.pip, awake: true },
    ],
    exits: [{ x0: 13, z0: 68, x1: 19, z1: 70, to: 'halfway', x: 19, z: 2.6, face: 's' }],
    // Nothing bothers you by the bridge, the fire, or him
    danger: (x, z, f) => (z > 63 || z < 21 || Math.hypot(x - 24, z - 25) < 6 || (!f.pip && z < 53) ? null : !f.pip ? 'edge' : z > 38 ? 'near' : 'deep'),
  });
}

// TWO -------------------------------------------------------------------------------------------------------------------------
const TWO = (f: Flags) => !f.operator;
function harbour(): GameMap {
  const l = new Land(48, 38, 21);
  l.rect(0, 0, 47, 9, (c) => { c.kind = 'water'; c.h = -1; c.solid = true; c.tree = false; });
  l.clear(24, 20, 20, 9).clear(24, 30, 9, 5).rect(1, 10, 46, 13, (c) => { c.tree = c.solid = false; c.kind = 'stone'; });
  l.road([[24, 33], [24, 12]], 3).road([[24, 22], [36, 22], [47, 20]], 2.6).road([[24, 22], [11, 21]], 2.4).clear(24, 21, 4.5, 3, 'stone');
  bridge(l, 22, 24, 1, 10);
  return make('harbour', 'HOLDING-ON-SEA', l, {
    season: 'coast', mood: 'sea', music: 'reef', ch: 2, still: TWO, stop: [22.5, 31],
    houses: [
      { x: 5, z: 16, w: 6, d: 3, h: 3, door: 3, wall: 'timber', colour: '#f0e0e4', roof: '#3a7a9a', sign: 'B AND B' },
      { x: 14, z: 15, w: 5, d: 3, h: 3, door: 2, wall: 'timber', colour: '#e4ecd0', roof: '#c0603a' },
      { x: 29, z: 15, w: 5, d: 3, h: 3, door: 2.5, wall: 'timber', colour: '#f4e8c0', roof: '#3a6a8a', sign: 'CHIPS' },
      { x: 37, z: 14, w: 6, d: 3, h: 4, door: 2, wall: 'stone', colour: '#c8ccd0', roof: '#5a5a8a' },
    ],
    things: [
      { kind: 'hauler', x: 18, z: 30, id: 'hauler' }, { kind: 'boat', x: 12, z: 5 }, { kind: 'boat', x: 34, z: 4 }, { kind: 'stall', x: 32, z: 21, id: 'shop' },
      { kind: 'phone', x: 27, z: 12, id: 'phone_a' }, { kind: 'phone', x: 19, z: 12, id: 'phone_b' }, { kind: 'phone', x: 12, z: 19, id: 'phone_c' }, { kind: 'phone', x: 38, z: 19, id: 'phone_d' },
      { kind: 'lamp', x: 21, z: 13 }, { kind: 'lamp', x: 25, z: 13 }, { kind: 'lamp', x: 9, z: 13 }, { kind: 'lamp', x: 40, z: 13 }, { kind: 'lamp', x: 20, z: 24 }, { kind: 'lamp', x: 28, z: 24 },
      { kind: 'bench', x: 15, z: 13, id: 'bench_sea' }, { kind: 'bench', x: 31, z: 13 }, { kind: 'barrel', x: 35, z: 18 }, { kind: 'crate', x: 28, z: 17 }, { kind: 'crate', x: 6, z: 20 }, { kind: 'chest', x: 4, z: 21, id: 'c_sea' },
      { kind: 'sign', x: 43, z: 18, id: 'sign_cliff' },
    ],
    npcs: [
      { who: 'cull', x: 23.5, z: 3.4, id: 'cullpier', face: 'n', when: (f) => !f.cull, awake: true },
      { who: 'joy', x: 17.4, z: 13.2, id: 'joy', face: 'n', when: (f) => !!f.operator }, { who: 'major', x: 28.6, z: 13.4, id: 'major', face: 'w', awake: true }, { who: 'norm', x: 20.8, z: 14.2, id: 'norm', face: 'n', awake: true },
      { who: 'vi', x: 30.3, z: 21.8, id: 'vi', face: 's', awake: true }, { who: 'salt', x: 14.5, z: 14.6, id: 'salt', face: 'n', awake: true }, { who: 'bea', x: 13.6, z: 20.4, id: 'bea', face: 'w', awake: true },
    ],
    exits: [{ x0: 46, z0: 17, x1: 47, z1: 23, to: 'cliff', x: 16.5, z: 60, face: 'n' }],
    danger: () => null,
  });
}
function cliff(): GameMap {
  const l = new Land(36, 66, 27);
  l.each((c, _x, z) => { c.h = z < 14 ? 3 : z < 31 ? 2 : z < 48 ? 1 : 0; });
  l.road([[16, 66], [16, 58], [23, 53], [18, 47]], 2.4).clear(23, 55, 6, 4).road([[18, 46], [18, 42], [26, 38], [24, 31]], 2.4).clear(12, 41, 5, 3.6).road([[18, 42], [12, 41]], 1.6).clear(27, 38, 4, 3.4);
  l.road([[24, 29], [23, 25], [13, 23], [15, 19], [18, 14]], 2.4).clear(13, 22, 5, 3.4).clear(28, 24, 4, 3).road([[23, 25], [28, 24]], 1.4).road([[18, 12], [18, 9]], 3).clear(18, 7, 9, 5.6).clear(18, 7, 7.4, 4.6, 'stone');
  l.rect(0, 0, 4, 65, (c) => { c.kind = 'water'; c.h = -1; c.solid = true; c.tree = false; });
  stairs(l, 17, 19, 48, 49); stairs(l, 23, 25, 31, 32); stairs(l, 17, 19, 14, 15);
  return make('cliff', 'THE CLIFF ROAD', l, {
    season: 'coast', mood: 'storm', music: 'climb', ch: 2, still: TWO, arena: 'cliff',
    houses: [{ x: 13, z: 1, w: 10, d: 3, h: 4, door: 5, wall: 'stone', colour: '#a8a0c0', roof: '#4a3a7a', sign: 'EXCHANGE' }],
    things: [
      { kind: 'fire', x: 12, z: 21, id: 'fire' }, { kind: 'chest', x: 27, z: 54, id: 'c_cliff1' }, { kind: 'chest', x: 9, z: 41, id: 'c_cliff2' }, { kind: 'chest', x: 30, z: 23, id: 'c_cliff3' },
      { kind: 'phone', x: 20, z: 57, id: 'phone_e' }, { kind: 'phone', x: 29, z: 37, id: 'phone_f' }, { kind: 'phone', x: 10, z: 7 }, { kind: 'phone', x: 26, z: 7 }, { kind: 'phone', x: 12, z: 10 }, { kind: 'phone', x: 24, z: 10 },
      { kind: 'lamp', x: 18, z: 60 }, { kind: 'lamp', x: 15, z: 45 }, { kind: 'lamp', x: 21, z: 28 }, { kind: 'lamp', x: 14, z: 16 }, { kind: 'lamp', x: 15, z: 8 }, { kind: 'lamp', x: 21, z: 8 }, { kind: 'sign', x: 13, z: 60, id: 'sign_sea' },
    ],
    npcs: [{ who: 'operator', x: 18.5, z: 6, id: 'operator', when: TWO, awake: true }],
    exits: [{ x0: 13, z0: 64, x1: 20, z1: 65, to: 'harbour', x: 44.5, z: 21, face: 's' }],
    danger: (x, z) => (z > 58 || z < 17 || Math.hypot(x - 12, z - 21) < 6 ? null : z > 38 ? 'shore' : 'line'),
  });
}

// THREE -----------------------------------------------------------------------------------------------------------------------
const THREE_ = (f: Flags) => !f.tick;
function junction(): GameMap {
  const l = new Land(46, 38, 33);
  l.clear(23, 22, 19, 9).clear(23, 31, 9, 4).rect(1, 9, 44, 12, (c) => { c.tree = c.solid = false; c.kind = 'stone'; c.h = 1; });
  l.rect(0, 4, 45, 8, (c) => { c.tree = false; c.solid = true; c.kind = 'path'; c.bare = true; });
  l.road([[23, 34], [23, 21]], 3).road([[23, 24], [10, 23]], 2.2).road([[23, 24], [37, 23]], 2.2).clear(23, 21, 6, 2.6, 'stone').road([[12, 23], [12, 14]], 2.6);
  stairs(l, 11, 13, 13, 14);
  return make('junction', 'SOMEWHERE JUNCTION', l, {
    season: 'snow', mood: 'snow', music: 'glacier', ch: 3, still: THREE_, stop: [21.5, 32],
    houses: [
      { x: 32, z: 16, w: 7, d: 3, h: 3, door: 3.5, wall: 'timber', colour: '#e0c8b0', roof: '#a84a4a', sign: 'TEA' },
      { x: 4, z: 18, w: 6, d: 3, h: 3, door: 2, wall: 'stone', colour: '#a8acc0', roof: '#4a5a8a', sign: 'WAITING' },
    ],
    things: [
      { kind: 'hauler', x: 17, z: 31, id: 'hauler' }, { kind: 'clock', x: 23, z: 17, id: 'clock' }, { kind: 'rail', x: 0, z: 6, h: 46 }, { kind: 'train', x: 14, z: 6, when: (f) => f.tick },
      { kind: 'lamp', x: 8, z: 10 }, { kind: 'lamp', x: 17, z: 10 }, { kind: 'lamp', x: 30, z: 10 }, { kind: 'lamp', x: 39, z: 10 }, { kind: 'lamp', x: 18, z: 23 }, { kind: 'lamp', x: 28, z: 23 }, { kind: 'lamp', x: 26, z: 31 },
      { kind: 'bench', x: 20, z: 10, id: 'bench_a' }, { kind: 'bench', x: 26, z: 10 }, { kind: 'bench', x: 34, z: 10 }, { kind: 'crate', x: 40, z: 19 }, { kind: 'crate', x: 5, z: 11 }, { kind: 'barrel', x: 31, z: 19 }, { kind: 'stall', x: 36, z: 21, id: 'shop' },
      { kind: 'chest', x: 42, z: 11, id: 'c_junction' }, { kind: 'sign', x: 15, z: 12, id: 'sign_train' }, { kind: 'post', x: 14, z: 9, id: 'train' },
    ],
    npcs: [
      { who: 'hetty', x: 16.5, z: 11.4, id: 'hetty', face: 'n' }, { who: 'ollie', x: 20.6, z: 11.6, id: 'ollie', face: 'n' }, { who: 'brew', x: 34, z: 21.8, id: 'brew', face: 's', awake: true },
      { who: 'commuter', x: 28, z: 11.4, id: 'stood' }, { who: 'gus', x: 9.5, z: 22.6, id: 'gus', face: 'e' },
    ],
    exits: [{ x0: 22, z0: 19, x1: 25, z1: 19.75, to: 'works', x: 17.5, z: 58, face: 'n' }],
    danger: () => null,
  });
}
function works(): GameMap {
  const l = new Land(36, 64, 41);
  l.each((c, _x, z) => { c.h = z < 14 ? 3 : z < 30 ? 2 : z < 46 ? 1 : 0; });
  l.clear(17, 57, 6, 4.4, 'stone').road([[17, 57], [10, 53], [12, 47], [12, 44], [24, 41], [27, 36], [25, 31]], 2.6, 'stone', 0.7).clear(26, 53, 5, 3).road([[17, 56], [26, 53]], 1.8, 'path', 0.6).clear(12, 40, 4.6, 3).road([[12, 43], [12, 40]], 1.6, 'path', 0.6);
  l.road([[25, 28], [22, 24], [10, 24], [10, 19], [17, 14]], 2.6, 'stone', 0.7).clear(10, 21, 4.6, 3.6, 'stone').clear(28, 23, 4, 3).road([[22, 24], [28, 23]], 1.6, 'path', 0.6).road([[17, 13], [17, 10]], 3, 'stone').clear(17.5, 7, 9, 5.6, 'stone');
  stairs(l, 11, 13, 46, 47); stairs(l, 24, 26, 30, 31); stairs(l, 16, 18, 14, 15);
  return make('works', 'THE WORKS', l, {
    season: 'works', mood: 'works', music: 'vault', ch: 3, still: THREE_, arena: 'works', houses: [],
    things: [
      { kind: 'fire', x: 9, z: 20, id: 'fire' }, { kind: 'chest', x: 28, z: 52, id: 'c_works1' }, { kind: 'chest', x: 11, z: 39, id: 'c_works2' }, { kind: 'chest', x: 30, z: 22, id: 'c_works3' },
      { kind: 'lamp', x: 14, z: 58 }, { kind: 'lamp', x: 20, z: 55 }, { kind: 'lamp', x: 15, z: 45 }, { kind: 'lamp', x: 23, z: 38 }, { kind: 'lamp', x: 20, z: 22 }, { kind: 'lamp', x: 14, z: 16 }, { kind: 'lamp', x: 12, z: 6 }, { kind: 'lamp', x: 23, z: 6 }, { kind: 'pillar', x: 10, z: 9, h: 4 }, { kind: 'pillar', x: 25, z: 9, h: 4 },
      { kind: 'sign', x: 19, z: 53, id: 'sign_works' }, { kind: 'bench', x: 22, z: 58, id: 'bench_works' },
    ],
    npcs: [{ who: 'tick', x: 17.5, z: 6, id: 'tick', face: 's', when: THREE_, awake: true }],
    exits: [{ x0: 14, z0: 60, x1: 21, z1: 62, to: 'junction', x: 23.5, z: 21.4, face: 's' }],
    danger: (x, z) => (z > 54 || z < 17 || Math.hypot(x - 10, z - 21) < 5.4 ? null : z > 34 ? 'works' : 'high'),
  });
}

// FOUR ------------------------------------------------------------------------------------------------------------------------
function back(): GameMap {
  const l = new Land(38, 88, 51);
  l.road([[18, 88], [18, 74], [14, 66], [20, 58], [20, 48], [14, 40], [18, 32], [18, 16]], 3.4, 'path', 2.6).clear(18, 80, 9, 5).clear(26, 66, 6, 4).road([[15, 66], [26, 66]], 1.6, 'path').clear(9, 52, 5, 4).road([[20, 52], [9, 52]], 1.6, 'path').clear(25, 39, 6, 4).clear(18, 33, 8, 4.4).road([[17, 24], [27, 24]], 1.6).clear(27, 24, 4, 3).clear(18, 12, 10, 6.6);
  const line: Npc[] = [[17.2, 70.5], [15.4, 67], [15.6, 62.6], [18.6, 58.4], [19.4, 54], [19.6, 49]].map(([x, z], i) => ({ who: (['idea', 'scribble', 'idea', 'commuter', 'idea', 'scribble'] as const)[i], x: x - 1.9, z, id: `wait${i}` }));
  return make('back', 'THE BACK OF THE QUEUE', l, {
    season: 'blank', mood: 'blank', music: 'creator', ch: 4, houses: [], arena: 'blank', stop: [18.5, 82],
    things: [
      { kind: 'fire', x: 24, z: 38, id: 'fire' }, { kind: 'chest', x: 29, z: 65, id: 'c_back1' }, { kind: 'chest', x: 6, z: 51, id: 'c_back2' }, { kind: 'chest', x: 29, z: 23, id: 'c_back3' }, { kind: 'train', x: 14, z: 86 },
      { kind: 'pencil', x: 11, z: 77, h: 2 }, { kind: 'pencil', x: 25, z: 79, h: 2.6 }, { kind: 'papers', x: 12, z: 81 }, { kind: 'papers', x: 24, z: 62 }, { kind: 'pencil', x: 12, z: 48, h: 1.8 }, { kind: 'papers', x: 24, z: 55 }, { kind: 'pencil', x: 23, z: 29, h: 2.2 }, { kind: 'papers', x: 12, z: 10 }, { kind: 'papers', x: 25, z: 11 }, { kind: 'papers', x: 23, z: 7 }, { kind: 'papers', x: 11, z: 14 },
      { kind: 'post', x: 18, z: 29, id: 'list' }, { kind: 'post', x: 21, z: 81, id: 'home' },
    ],
    npcs: [...line, ...([['rivet', 22.6, 39.4], ['cull', 26.6, 39.2], ['tock', 23.4, 37.4], ['pip', 26, 40.8]] as const).map(([who, x, z]): Npc => ({ who, x, z, id: `z_${who}`, face: x < 24 ? 'e' : 'w', when: (f) => !!f.alone && !f.together })), { who: 'idea', x: 26.4, z: 64.8, id: 'shopidea' }, { who: 'backlog', x: 18, z: 10, id: 'backlog', when: (f) => !f.backlog }],
    exits: [{ x0: 13, z0: 4, x1: 23, z1: 6, to: 'desk', x: 15.5, z: 25, face: 'n' }],
    danger: (x, z, f) => (z > 73 || z < 36 || Math.hypot(x - 25, z - 39) < 6 || f.backlog || Math.hypot(x - 27, z - 65) < 5 ? null : z > 55 ? 'white' : 'whiter'),
  });
}

// FIVE ------------------------------------------------------------------------------------------------------------------------
function desk(): GameMap {
  const l = new Land(32, 30, 61);
  l.clear(16, 15, 13, 12).road([[16, 15], [16, 30]], 4);
  l.each((c) => { if (c.tree) c.bare = true; c.tree = false; }).clear(16, 9, 6, 3.4, 'path');
  return make('desk', 'THE DESK', l, {
    season: 'blank', mood: 'desk', music: 'memories', ch: 4, houses: [], arena: 'desk',
    things: [
      { kind: 'lamp', x: 8, z: 7 }, { kind: 'lamp', x: 23, z: 7 }, { kind: 'pencil', x: 6, z: 11, h: 3 }, { kind: 'pencil', x: 25, z: 10, h: 2.4 }, { kind: 'pencil', x: 27, z: 14, h: 3.2 }, { kind: 'papers', x: 5, z: 15 }, { kind: 'papers', x: 10, z: 5 }, { kind: 'papers', x: 22, z: 4 }, { kind: 'papers', x: 26, z: 18 },
      { kind: 'fire', x: 21, z: 22, id: 'fire' },
    ],
    npcs: [{ who: 'next', x: 16, z: 9, id: 'next', when: (f) => !f.next, awake: true }],
    exits: [{ x0: 10, z0: 27, x1: 21, z1: 29, to: 'back', x: 18, z: 8, face: 's' }],
    danger: () => null,
  });
}

/** Where a fight happens: not somewhere you walk, just somewhere to stand. */
type Arena = 'wood' | 'ruin' | 'cliff' | 'exchange' | 'works' | 'blank' | 'desk';
const ARENAS: Record<Arena, [Season, Mood, 'road' | 'stone' | 'bare', number]> = { wood: ['deep', 'wood', 'road', 12], ruin: ['deep', 'ruin', 'stone', 14], cliff: ['coast', 'storm', 'road', 16], exchange: ['coast', 'storm', 'stone', 18], works: ['works', 'works', 'stone', 20], blank: ['blank', 'blank', 'bare', 22], desk: ['blank', 'desk', 'bare', 24] };
function arena(kind: Arena): GameMap {
  const [season, mood, floor, seed] = ARENAS[kind], l = new Land(44, 22, seed);
  l.each((c, x, z) => { c.tree = kind !== 'desk' && z < 7.4 + noise(x / 3, 0, 4) * 1.6; c.solid = false; if (z < 4 && kind !== 'desk') c.h = 1; });
  if (floor === 'road') l.road([[0, 13], [16, 12.4], [30, 13.6], [44, 12.6]], 3.6, 'path', 0); else if (floor === 'stone') l.clear(22, 13, 14, 5.4, 'stone'); else l.clear(22, 13, 13, 4.6, 'path');
  const r = seeded(3), th: Thing[] = [];
  if (season === 'deep') l.each((c, x, z) => { if (!c.tree && c.kind === 'grass' && z > 7 && z < 10 && r() < 0.12) th.push({ kind: 'shroom', x, z }); });
  if (kind === 'ruin') th.push({ kind: 'pillar', x: 13, z: 9, h: 4.4 }, { kind: 'pillar', x: 17, z: 8, h: 2.4 }, { kind: 'arch', x: 22, z: 8 }, { kind: 'pillar', x: 27, z: 8, h: 3.4 }, { kind: 'pillar', x: 31, z: 9, h: 5 });
  if (kind === 'exchange') for (const x of [12, 19, 26, 32]) th.push({ kind: 'phone', x, z: 8 });
  if (kind === 'works') th.push({ kind: 'lamp', x: 14, z: 8 }, { kind: 'lamp', x: 23, z: 8 }, { kind: 'lamp', x: 31, z: 8 });
  if (kind === 'blank' || kind === 'desk') th.push({ kind: 'pencil', x: 12, z: 8, h: 2.6 }, { kind: 'papers', x: 15, z: 8 }, { kind: 'pencil', x: 24, z: 7, h: 3 }, { kind: 'papers', x: 30, z: 8 }, { kind: 'pencil', x: 33, z: 9, h: 2.2 });
  if (kind === 'desk') th.push({ kind: 'lamp', x: 20, z: 7 }, { kind: 'lamp', x: 28, z: 7 });
  return make(`arena_${kind}`, '', l, { season, mood, music: 'rpg', ch: 0, houses: [], things: th, npcs: [], exits: [], danger: () => null });
}

const made = new Map<string, GameMap>();
const PLACES: Record<string, () => GameMap> = { halfway, wood, harbour, cliff, junction, works, back, desk, ...Object.fromEntries((Object.keys(ARENAS) as Arena[]).map((k) => [`arena_${k}`, () => arena(k)])) };
export const hasMap = (id: string): boolean => id in PLACES;
export function getMap(id: string): GameMap {
  let m = made.get(id);
  if (!m) made.set(id, (m = PLACES[id]()));
  return m;
}
