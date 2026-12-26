// The lie of the land. A map's painted a brushful at a time (blobs, roads, water, stairs) on squares with a height each.
// Pure: src/render/world.ts builds what's here.
import { noise, seeded } from '../art/pix';
import type { FolkId } from '../art/cast';
import type { FoeId, PackId } from './data';
import type { HouseLook, Kind, Season } from '../art/scenery';

export interface Cell { kind: Kind; h: number; tree: boolean; solid: boolean; bare?: boolean }
export interface House extends HouseLook { x: number; z: number; w: number; d: number; h: number; door?: number }
export interface Thing { kind: 'lamp' | 'barrel' | 'crate' | 'sign' | 'chest' | 'fire' | 'shroom' | 'pillar' | 'arch' | 'hauler' | 'stall' | 'well' | 'phone' | 'bench' | 'post'; x: number; z: number; id?: string; h?: number }
type Flags = Record<string, boolean>;
/** `when`: whether they're here yet, or still. `awake`: goes on moving when the place has stopped. */
export interface Npc { who: FolkId | 'cull' | 'tock' | 'tick' | 'pip' | 'rivet' | FoeId; x: number; z: number; face?: 's' | 'n' | 'e' | 'w'; id: string; wander?: boolean; when?(f: Flags): boolean; awake?: boolean; up?: number }
export type Mood = 'dusk' | 'wood' | 'ruin';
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
    else if (t.kind !== 'shroom') block(t.x, t.z);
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

/** Where a fight happens: not somewhere you walk, just somewhere to stand. */
function arena(kind: 'wood' | 'ruin'): GameMap {
  const l = new Land(44, 22, kind === 'wood' ? 12 : 14);
  l.each((c, x, z) => { c.tree = z < 7.4 + noise(x / 3, 0, 4) * 1.6; c.solid = false; if (z < 4) c.h = 1; });
  if (kind === 'wood') l.road([[0, 13], [16, 12.4], [30, 13.6], [44, 12.6]], 3.6, 'path', 0); else l.clear(22, 13, 14, 5.4, 'stone');
  const r = seeded(3), th: Thing[] = [];
  l.each((c, x, z) => { if (!c.tree && c.kind === 'grass' && z > 7 && z < 10 && r() < 0.12) th.push({ kind: 'shroom', x, z }); });
  if (kind === 'ruin') th.push({ kind: 'pillar', x: 13, z: 9, h: 4.4 }, { kind: 'pillar', x: 17, z: 8, h: 2.4 }, { kind: 'arch', x: 22, z: 8 }, { kind: 'pillar', x: 27, z: 8, h: 3.4 }, { kind: 'pillar', x: 31, z: 9, h: 5 });
  return make(`arena_${kind}`, '', l, { season: 'deep', mood: kind, music: 'rpg', ch: 0, houses: [], things: th, npcs: [], exits: [], danger: () => null });
}

const made = new Map<string, GameMap>();
const PLACES: Record<string, () => GameMap> = { halfway, wood, arena_wood: () => arena('wood'), arena_ruin: () => arena('ruin') };
export const hasMap = (id: string): boolean => id in PLACES;
export function getMap(id: string): GameMap {
  let m = made.get(id);
  if (!m) made.set(id, (m = PLACES[id]()));
  return m;
}
