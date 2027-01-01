// The lie of the land. A map's painted a brushful at a time (blobs, roads, water, stairs) on squares with a height each.
// Pure: src/render/world.ts builds what's here.
import type { Act } from '../art/pix';
import { FEWER, PLAIN } from './scarce';
import { noise, seeded } from '../art/pix';
import type { FolkId } from '../art/cast';
import { gone } from './puzzles';
import type { FoeId, PackId } from './data';
import { brollies, dotted, dunes, hedges, lastpost, leads, lineside, offices, round, shelf, sums } from './trails';
import { lastpage } from './lastpage';
import { GRIP } from './grip';
import { backstairs, gallery, lightup } from './climbs';
import { clock, tower } from './tower';
import { basket, canteen, dead, light, marbles, short, sidings, sill, sofa, verse } from './annex';
import type { Grove, HouseLook, Kind, Season } from '../art/scenery';

export interface Cell { kind: Kind; h: number; tree: boolean; solid: boolean; bare?: boolean; /** Water, with something across it you can walk on, once it's down. */ deck?: boolean }
export interface House extends HouseLook { x: number; z: number; w: number; d: number; h: number; door?: number; /** The room behind the door. Without one, it's locked. */ to?: string; id?: string }
type Indoors = 'sofa' | 'shelf' | 'dresser' | 'cupboard' | 'press' | 'trunk' | 'stove' | 'hearth' | 'bed' | 'table' | 'desk' | 'counter' | 'hatch' | 'pot' | 'jar' | 'sack' | 'plant' | 'easel' | 'tuba' | 'clockcase';
/** How many squares across, when it's more than one. (The ones in `LONG` say, with `h`) */
const WIDE: Partial<Record<Thing['kind'], number>> = { sofa: 2, shelf: 2, dresser: 2, hearth: 2, table: 2, desk: 2, trunk: 2, hatch: 2, counter: 3, booth: 3, drawbridge: 3, deck: 3 };
const LONG: readonly Thing['kind'][] = ['gate', 'ropes', 'bars', 'rack', 'roller'];
const span = (t: Thing): number => (LONG.includes(t.kind) ? t.h ?? 1 : WIDE[t.kind] ?? 1);
/** The middle of it. */
export const middle = (t: Thing): [number, number] => [t.x + span(t) / 2, t.z + 0.5];
export interface Thing { /** A `block` that goes on going till something stops it, or it drops in a hole. (Only on tiles) */ rolls?: 'marble' | 'egg'; kind: 'lamp' | 'barrel' | 'crate' | 'sign' | 'chest' | 'fire' | 'shroom' | 'pillar' | 'arch' | 'hauler' | 'stall' | 'well' | 'phone' | 'bench' | 'post' | 'boat' | 'clock' | 'train' | 'rail' | 'pencil' | 'papers' | 'ghost' | Indoors | 'door' | 'gate' | 'ropes' | 'drawbridge' | 'deck' | 'windlass' | 'wheel' | 'horn' | 'marrow' | 'canes' | 'scarecrow' | 'honesty' | 'switch' | 'bars' | 'plate' | 'block' | 'postbox' | 'rack' | 'roller' | 'drawer' | 'brollies' | 'stile' | 'statue' | 'booth' | 'takeone' | 'nought' | 'cross' | 'oxo' | 'cup' | 'sun' | 'cog' | 'pane' | 'pendulum' | 'chain' | 'dial' | 'townclock'; /** A `block` that's one of those. (Or an `oxo`: it's drawn on the ground, there) */ mark?: 'nought' | 'cross'; /** Who a `statue` is. (Or a `block`, if it's somebody) */ whose?: FolkId | 'pip'; /** `stile`: the only way through it. With a `turns`, it's the other way round while that's on. */ way?: 'n' | 's' | 'e' | 'w'; turns?: string; /** Whatever has one. */ colour?: string; /** `bars`: in the way until this. */ until?: string; x: number; z: number; id?: string; h?: number; when?(f: Record<string, boolean>): boolean }
export type Flags = Record<string, boolean>;
/** `when`: whether they're here yet, or still. `awake`: goes on moving when the place has stopped. */
export interface Npc { who: FolkId | 'cull' | 'tock' | 'stile' | 'tick' | 'pip' | 'rivet' | `next_${'orange' | 'blue' | 'green' | 'pink'}` | `guy_${'red' | 'blue' | 'green' | 'yellow'}` | 'board5' | 'board0' | FoeId; x: number; z: number; face?: 's' | 'n' | 'e' | 'w'; id: string; wander?: boolean; /** Sat down, say. They stay like that, even to talk to. */ act?: Act; /** Not very big. */ size?: number; /** Behind a counter: this much further off. */ over?: number; when?(f: Flags): boolean; awake?: boolean | ((f: Flags) => boolean); up?: number }
export type Mood = 'dusk' | 'wood' | 'ruin' | 'sea' | 'storm' | 'snow' | 'works' | 'blank' | 'desk' | 'home' | 'paper' | 'end';
export interface Exit { /** Not till then. */ when?(f: Flags): boolean; /** Only if you're going this way: doors, so you don't fall in walking past. */ need?: 'n'; x0: number; z0: number; x1: number; z1: number; to: string; x: number; z: number; face: 's' | 'n' }
export interface GameMap {
  id: string; name: string; w: number; h: number; season: Season; mood: Mood; music: string;
  cells: Cell[]; houses: House[]; things: Thing[]; npcs: Npc[]; exits: Exit[];
  /** Whether things come at you, and which. */
  danger(x: number, z: number, f: Flags): PackId | null;
  /** The walls, if it's indoors. */
  room?: { x0: number; z0: number; x1: number; z1: number; paper: string; windows: readonly number[] };
  /** Whether something's in the way there, just now: a gate, or a bridge that's up. */
  shut?(x: number, z: number, f: Flags): boolean;
  /** Whether there's a turnstile that won't let you go from there to there. */
  barred?(ox: number, oz: number, x: number, z: number, f: Flags): boolean;
  /** Somewhere with a lot of going back and forth: this much further between fights. */
  calm?: number;
  /** Whether time's stopped here. */
  still?(f: Flags): boolean;
  /** What there is instead of trees, if it's not trees. */
  grove?: Grove;
  /** Which chapter it's in, for what the shop's got. */
  ch: number;
  /** What a fight here's fought in. */
  arena?: string;
  /** Where you get off the Hauler, if it stops here. */
  stop?: [number, number];
  at(x: number, z: number): Cell | undefined;
  height(x: number, z: number): number;
}

const WAYS = { n: [0, -1], s: [0, 1], e: [1, 0], w: [-1, 0] } as const, ROUND = { n: 's', s: 'n', e: 'w', w: 'e' } as const;
/** Which way a turnstile goes, just now. */
export const wayOf = (t: Thing, f: Flags): 'n' | 's' | 'e' | 'w' => (t.turns && f[t.turns] ? ROUND[t.way!] : t.way!);
/** Where somebody stands, to keep hold of a handle. */
export const HOLD_AT = [1.35, 0.62] as const;
/** Two squares of it, across whichever way it goes. */
export const inStile = (t: Thing, x: number, z: number): boolean => { const up = t.way === 'n' || t.way === 's', a = Math.floor(x) - t.x, b = Math.floor(z) - t.z; return up ? b === 0 && a >= 0 && a < 2 : a === 0 && b >= 0 && b < 2; };

export class Land {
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

export function make(id: string, name: string, land: Land, o: Omit<GameMap, 'id' | 'name' | 'w' | 'h' | 'cells' | 'at' | 'height'>): GameMap {
  o.things = o.things.filter((t) => !FEWER.has(t.id!)).map((t) => (PLAIN.has(t.id!) ? { ...t, id: undefined } : t));
  for (const b of o.houses) land.rect(b.x, b.z, b.x + b.w - 1, b.z + b.d - 1, (c) => { c.solid = c.bare = true; c.tree = false; });
  // Every door goes somewhere, or doesn't
  o.houses.forEach((b, i) => {
    if (b.door === undefined) return;
    const x = b.x + b.door, z = b.z + b.d;
    if (b.to) o.exits.push({ x0: x - 0.95, z0: z, x1: x + 0.95, z1: z + 0.4, to: b.to, x: 13, z: INSIDE_Z(b.to), face: 'n', need: 'n' });
    else o.things.push({ kind: 'door', x: x - 0.5, z: z - 1, id: b.id ?? `door_${id}_${i}` });
  });
  const block = (x: number, z: number) => { const c = land.at(x, z); if (c) c.solid = c.bare = true; };
  for (const t of o.things) {
    if (t.kind === 'hauler' && !t.when) for (let i = -2; i < 3; i++) { block(t.x + i, t.z); block(t.x + i, t.z - 1); }
    else if (t.kind === 'stall') for (let i = -1; i < 2; i++) block(t.x + i, t.z);
    else if (t.kind === 'well') for (const [i, j] of [[0, 0], [-1, 0], [0, -1], [-1, -1]]) block(t.x + i, t.z + j);
    else if (t.kind === 'arch') for (const i of [-2, 2]) block(t.x + i, t.z);
    else if (t.kind === 'bench') { block(t.x, t.z); block(t.x + 1, t.z); }
    else if (t.kind === 'clock') land.rect(t.x - 2, t.z - 1, t.x + 2, t.z + 1, (c) => { c.solid = c.bare = true; });
    else if (t.kind === 'bed') { block(t.x, t.z); block(t.x, t.z + 1); }
    else if (t.kind === 'door' || t.kind === 'wheel' || t.kind === 'deck' || t.kind === 'gate' || t.kind === 'drawbridge' || t.kind === 'bars' || t.kind === 'roller' || t.kind === 'plate' || t.kind === 'block' || t.kind === 'stile' || t.kind === 'oxo' || t.kind === 'cup' || t.kind === 'cog' || t.kind === 'pane' || t.kind === 'pendulum' || t.kind === 'chain' || t.kind === 'dial' || t.kind === 'townclock' || (t.kind === 'hauler' && t.when)) continue;
    else if (span(t) > 1) for (let i = 0; i < span(t); i++) block(t.x + i, t.z);
    else if (t.kind !== 'shroom' && t.kind !== 'train' && t.kind !== 'rail' && t.kind !== 'boat' && t.kind !== 'sun') block(t.x, t.z);
  }
  const at = (x: number, z: number) => land.at(x, z), bars = o.things.filter((t) => t.kind === 'bars' || t.kind === 'roller'), was = o.shut, stiles = o.things.filter((t) => t.kind === 'stile');
  return {
    id, name, w: land.w, h: land.h, cells: land.cells, ...o, at,
    shut: bars.length ? (x, z, f) => bars.some((t) => !gone(f, t.until!) && x >= t.x && x < t.x + t.h! && z >= t.z && z < t.z + 1) || !!was?.(x, z, f) : was,
    barred: stiles.length ? (ox, oz, x, z, f) => { const a = stiles.find((t) => inStile(t, ox, oz)), b = stiles.find((t) => inStile(t, x, z)); if (a === b) return false; const [dx, dz] = WAYS[wayOf((a ?? b)!, f)]; return (Math.floor(x) - Math.floor(ox)) * dx + (Math.floor(z) - Math.floor(oz)) * dz <= 0; } : undefined,
    height(x, z) {
      const c = at(x, z);
      if (!c) return 0;
      if (c.deck) return 0;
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
export const river = (l: Land, z: (x: number) => number, wide: number) => l.each((c, x, y) => { if (Math.abs(y + 0.5 - z(x)) < wide / 2) { c.kind = 'water'; c.h = -1; c.solid = true; c.tree = false; } });
export const bridge = (l: Land, x0: number, x1: number, z0: number, z1: number) => l.rect(x0, z0, x1, z1, (c) => { c.kind = 'plank'; c.h = 0; c.solid = c.tree = false; });
export const stairs = (l: Land, x0: number, x1: number, z0: number, z1: number) => l.rect(x0, z0, x1, z1, (c) => { c.kind = 'stairs'; c.solid = c.tree = false; });

/** A place that's been drawn out, a letter a square, for the ones with a lot of corners. ' ' is nothing at all, and '~' is water; '.' stone, '_'
 *  boards, ':' tiles, ',' path, '"' grass, '=' planks, '#' a tree, 'W' a wall, 'w' a low one. Anything else is in the `key`, stood on `floor`. */
const INK: Record<string, Kind> = { '.': 'stone', _: 'floor', ':': 'tile', ',': 'path', '"': 'grass', '=': 'plank' };
export type Key = Record<string, (x: number, z: number) => Thing | Npc | null>;
export function drawn(rows: readonly string[], floor: Kind, key: Key): { l: Land; things: Thing[]; npcs: Npc[] } {
  const w = Math.max(...rows.map((s) => s.length)), l = new Land(w, rows.length, 7), things: Thing[] = [], npcs: Npc[] = [];
  l.each((c, x, z) => {
    const k = rows[z][x] ?? ' ';
    Object.assign(c, { tree: k === '#', solid: ' ~#Ww'.includes(k), bare: true, kind: k === ' ' ? 'void' : k === '~' ? 'water' : k === 'W' || k === 'w' ? 'stone' : k === '#' ? 'grass' : INK[k] ?? floor, h: k === ' ' ? -4 : k === '~' ? -1 : k === 'W' ? 2.4 : k === 'w' ? 0.7 : 0 });
    const o = key[k]?.(x, z);
    if (o) 'who' in o ? npcs.push(o) : things.push(o);
  });
  return { l, things, npcs };
}

/** Indoors: so wide, and so deep, with the front off. You come in at the bottom, in the middle. */
interface Room { w: number; d: number; kind?: Kind; paper: string; windows?: readonly number[]; rug?: readonly [number, number, number, number]; things: Thing[]; npcs?: Npc[]; out: [to: string, x: number, z: number]; ch: number; still?(f: Flags): boolean; music: string; more?: Exit[]; danger?: GameMap['danger']; arena?: string }
const ROOM_Z = 6;
const INSIDE_Z = (id: string): number => ROOM_Z + ROOMS[id]().d - 0.8;
function room(id: string, name: string, r: Room): GameMap {
  const l = new Land(26, ROOM_Z + r.d + 6, 5), x0 = 13 - r.w / 2, z0 = ROOM_Z, x1 = 13 + r.w / 2, z1 = z0 + r.d, kind = r.kind ?? 'floor';
  l.each((c) => { c.kind = 'void'; c.tree = false; c.bare = c.solid = true; });
  l.rect(x0, z0, x1 - 1, z1 - 1, (c) => { c.kind = kind; c.solid = false; }).rect(12, z1, 13, z1, (c) => { c.kind = kind; c.solid = false; });
  if (r.rug) { const [a, b, w, d] = r.rug; l.rect(a, b, a + w - 1, b + d - 1, (c) => { c.kind = 'rug'; }); }
  return make(id, name, l, { season: 'home', mood: 'home', music: r.music, ch: r.ch, still: r.still, arena: r.arena, houses: [], things: r.things, npcs: r.npcs ?? [], danger: r.danger ?? (() => null),
    room: { x0, z0, x1, z1, paper: r.paper, windows: r.windows ?? [] },
    exits: [{ x0: 12, z0: z1 + 0.15, x1: 14, z1: z1 + 1, to: r.out[0], x: r.out[1], z: r.out[2], face: 's' }, ...(r.more ?? [])] });
}

// ONE -------------------------------------------------------------------------------------------------------------------------
/** They've had their turn, all of them, till GUY's had another go. */
export const HAD = (f: Flags) => !!f.six && !f.again;
export const STILL = (f: Flags) => !f.gate || HAD(f);
const here = (f: Flags) => !!f.gate;
const ROOMS: Record<string, () => Room> = {
  // NINE
  guys: () => ({ w: 12, d: 8, paper: '#f0dcb0', windows: [2.4, 9.6], rug: [11, 11, 4, 2], out: ['corner', 13, 9.9], ch: 9, music: 'tender',
    things: [
      { kind: 'stove', x: 8, z: 6, id: 'gy_stove' }, { kind: 'dresser', x: 11, z: 6, id: 'gy_dresser' }, { kind: 'shelf', x: 14, z: 6, id: 'gy_shelf' }, { kind: 'bed', x: 18, z: 6, id: 'gy_bed' }, { kind: 'desk', x: 15, z: 9, id: 'gy_desk' }, { kind: 'table', x: 8, z: 10, id: 'gy_table' }, { kind: 'trunk', x: 16, z: 13, id: 'gy_trunk' }, { kind: 'plant', x: 7, z: 13, id: 'gy_plant' },
    ],
    npcs: [{ who: 'guy', x: 13, z: 9.2, id: 'guy', face: 's', when: (f) => !f.called }] }),
  // EIGHT
  berts: () => ({ w: 12, d: 8, paper: '#c89a80', windows: [2.4, 9.6], rug: [11, 10, 4, 3], out: ['overflow', 7, 13.9], ch: 8, music: 'snug',
    things: [
      { kind: 'hearth', x: 7, z: 6, id: 'bt_hearth' }, { kind: 'dresser', x: 10, z: 6, id: 'bt_dresser' }, { kind: 'shelf', x: 13, z: 6, id: 'bt_shelf' }, { kind: 'bed', x: 17, z: 6, id: 'bt_bed' }, { kind: 'bed', x: 18, z: 6 }, { kind: 'table', x: 8, z: 10, id: 'bt_table' }, { kind: 'trunk', x: 16, z: 11, id: 'bt_trunk' }, { kind: 'plant', x: 18, z: 13 }, { kind: 'jar', x: 7, z: 13, id: 'bt_jar' },
    ] }),
  longwait: () => ({ w: 14, d: 8, kind: 'floor', paper: '#4a6a60', windows: [2.5, 11.5], rug: [11, 11, 4, 2], out: ['overflow', 36.5, 13.9], ch: 8, music: 'muzak',
    things: [
      { kind: 'counter', x: 8, z: 8, id: 'lw_counter' }, { kind: 'cupboard', x: 7, z: 6, id: 'lw_cupboard' }, { kind: 'shelf', x: 11, z: 6, id: 'lw_shelf' }, { kind: 'clockcase', x: 14, z: 6, id: 'lw_clock' }, { kind: 'bed', x: 17, z: 6, id: 'lw_bed' }, { kind: 'bed', x: 19, z: 6, id: 'lw_bed2' }, { kind: 'table', x: 7, z: 11, id: 'lw_table' }, { kind: 'table', x: 16, z: 10, id: 'lw_table2' }, { kind: 'tuba', x: 19, z: 12, id: 'lw_tuba' }, { kind: 'pot', x: 6, z: 13, id: 'lw_pot' },
    ],
    npcs: [{ who: 'fern', x: 9.5, z: 7.2, id: 'fern', face: 's', over: 1.6 }] }),
  // TWO
  bandb: () => ({ w: 12, d: 8, paper: '#7a9ab0', windows: [2.4, 9.6], rug: [11, 10, 4, 3], out: ['harbour', 8, 19.9], ch: 2, still: TWO, music: 'snug',
    things: [
      { kind: 'dresser', x: 7, z: 6, id: 'bb_dresser' }, { kind: 'shelf', x: 10, z: 6, id: 'bb_shelf' }, { kind: 'bed', x: 15, z: 6, id: 'bb_bed' }, { kind: 'bed', x: 17, z: 6 }, { kind: 'pot', x: 18, z: 9, id: 'bb_pot' }, { kind: 'table', x: 8, z: 10, id: 'bb_table' }, { kind: 'plant', x: 18, z: 13 }, { kind: 'trunk', x: 7, z: 13, id: 'bb_trunk' },
    ],
    npcs: [{ who: 'twin', x: 15.6, z: 10.4, id: 'april', face: 's', awake: true, when: (f) => !f.april }] }),
  loft: () => ({ w: 10, d: 7, paper: '#6a7a78', windows: [5], out: ['harbour', 16, 18.9], ch: 2, still: TWO, music: 'sea',
    things: [
      { kind: 'barrel', x: 8, z: 6, id: 'lo_barrel' }, { kind: 'crate', x: 9, z: 6, id: 'lo_crate' }, { kind: 'trunk', x: 11, z: 6, id: 'lo_trunk' }, { kind: 'hearth', x: 14, z: 6, id: 'lo_hearth' }, { kind: 'sack', x: 17, z: 8, id: 'lo_sack' }, { kind: 'table', x: 9, z: 9, id: 'lo_table' }, { kind: 'jar', x: 17, z: 12, id: 'lo_jar' },
    ] }),
  chippy: () => ({ w: 12, d: 6, kind: 'tile', paper: '#e8d8a0', windows: [2, 10], out: ['harbour', 31.5, 18.9], ch: 2, still: TWO, music: 'sea',
    things: [
      { kind: 'counter', x: 9, z: 8, id: 'ch_counter' }, { kind: 'stove', x: 8, z: 6, id: 'ch_stove' }, { kind: 'stove', x: 9, z: 6 }, { kind: 'press', x: 11, z: 6, id: 'ch_press' }, { kind: 'sack', x: 17, z: 6, id: 'ch_sack' }, { kind: 'sack', x: 18, z: 6 }, { kind: 'jar', x: 18, z: 11, id: 'ch_jar' }, { kind: 'table', x: 15, z: 9, id: 'ch_table' },
    ] }),
  majors: () => ({ w: 12, d: 7, paper: '#6a2a4a', windows: [3, 9], rug: [11, 8, 4, 4], out: ['harbour', 39, 17.9], ch: 2, still: TWO, music: 'sea',
    things: [
      { kind: 'shelf', x: 7, z: 6, id: 'mj_shelf' }, { kind: 'desk', x: 12, z: 6, id: 'mj_desk' }, { kind: 'clockcase', x: 10, z: 6, id: 'mj_clock' }, { kind: 'tuba', x: 17, z: 7, id: 'mj_tuba' }, { kind: 'table', x: 8, z: 10, id: 'mj_table' }, { kind: 'cupboard', x: 18, z: 6, id: 'mj_cupboard' }, { kind: 'pot', x: 18, z: 12, id: 'mj_pot' },
    ] }),
  relay: () => ({ w: 14, d: 9, kind: 'tile', paper: '#4a5068', windows: [], out: ['cliff', 12.5, 20.9], ch: 2, still: TWO, music: 'cliff', arena: 'hut',
    things: [
      { kind: 'press', x: 6, z: 6, id: 'rl_press' }, { kind: 'press', x: 7, z: 6 }, { kind: 'press', x: 18, z: 6 }, { kind: 'press', x: 19, z: 6, id: 'rl_press2' }, { kind: 'phone', x: 6, z: 9, id: 'rl_phone' }, { kind: 'crate', x: 19, z: 13, id: 'rl_crate' }, { kind: 'desk', x: 17, z: 9, id: 'rl_desk' },
      ...(['a', 'b', 'c', 'd', 'e'] as const).map((k, i): Thing => ({ kind: 'switch', x: 8 + i * 2, z: 11, id: `rl_${k}`, colour: ['#ff6a6a', '#ffd060', '#7af0a0', '#6ac0ff', '#d890ff'][i] })),
    ],
    npcs: [{ who: 'answerphone', x: 13, z: 7.4, id: 'answerphone', awake: true, size: 0.72, when: (f) => !f.answered }] }),
  // THREE
  tearoom: () => ({ w: 14, d: 7, kind: 'tile', paper: '#c88a80', windows: [2.5, 7, 11.5], out: ['junction', 35.5, 19.9], ch: 3, still: THREE_, music: 'snug',
    things: [
      { kind: 'counter', x: 8, z: 8, id: 'te_counter' }, { kind: 'stove', x: 7, z: 6, id: 'te_urn' }, { kind: 'shelf', x: 9, z: 6, id: 'te_cakes' }, { kind: 'table', x: 14, z: 8, id: 'te_table' }, { kind: 'table', x: 17, z: 10, id: 'te_table2' }, { kind: 'jar', x: 6, z: 11, id: 'te_jar' }, { kind: 'plant', x: 19, z: 6 }, { kind: 'trunk', x: 18, z: 12, id: 'te_lost' },
    ],
    npcs: [{ who: 'commuter', x: 16, z: 9.2, id: 'stood2', face: 'w' }] }),
  waiting: () => ({ w: 14, d: 7, paper: '#5a6a8a', windows: [3, 11], out: ['junction', 6, 21.9], ch: 3, still: THREE_, music: 'station',
    things: [
      { kind: 'hearth', x: 12, z: 6, id: 'wa_fire' }, { kind: 'bench', x: 8, z: 9, id: 'wa_bench' }, { kind: 'bench', x: 16, z: 9 }, { kind: 'bench', x: 8, z: 11 }, { kind: 'cupboard', x: 18, z: 6, id: 'wa_cupboard' }, { kind: 'clockcase', x: 9, z: 6, id: 'wa_clock' }, { kind: 'sack', x: 19, z: 12, id: 'wa_post' }, { kind: 'plant', x: 6, z: 6, id: 'wa_plant' },
    ],
    npcs: [{ who: 'edie', x: 15.2, z: 8, id: 'edie', face: 's', act: 'sit' }, { who: 'grandson', x: 12.6, z: 9.4, id: 'grandhome', face: 'e', when: (f) => !!f.finished && !!f.caked }, { who: 'commuter', x: 17, z: 11, id: 'stood3', face: 'w' }] }),
  // One room, and a chalk line down the middle of it. Neither of them's ever seen the other half
  theirs: () => ({ w: 16, d: 10, paper: '#8a6a5a', windows: [], rug: [11, 9, 5, 5], out: ['works', 14.5, 38.4], ch: 3, still: THREE_, music: 'works',
    things: [
      { kind: 'bed', x: 5, z: 6, id: 'th_bed1' }, { kind: 'dresser', x: 7, z: 6, id: 'th_dresser' }, { kind: 'table', x: 6, z: 10, id: 'th_table1' }, { kind: 'trunk', x: 5, z: 14, id: 'th_trunk' }, { kind: 'shelf', x: 9, z: 6, id: 'th_shelf' },
      { kind: 'hearth', x: 12, z: 6, id: 'th_hearth' }, { kind: 'cupboard', x: 16, z: 6, id: 'th_cupboard' }, { kind: 'bed', x: 19, z: 6, id: 'th_bed2' }, { kind: 'table', x: 18, z: 10, id: 'th_table2' }, { kind: 'sack', x: 20, z: 14, id: 'th_sack' }, { kind: 'sign', x: 10, z: 14, id: 'th_sign' },
      { kind: 'switch', x: 13, z: 9, id: 'qt_hour', colour: '#ffd060' }, { kind: 'switch', x: 15, z: 11, id: 'qt_past', colour: '#ff8a6a' }, { kind: 'switch', x: 13, z: 13, id: 'qt_half', colour: '#7ac0ff' }, { kind: 'switch', x: 11, z: 11, id: 'qt_to', colour: '#a0e080' },
    ] }),
  cuckoos: () => ({ w: 14, d: 10, paper: '#6a4a34', windows: [], out: ['works', 27.5, 21.4], ch: 3, still: THREE_, music: 'works', arena: 'works',
    things: [
      { kind: 'clockcase', x: 7, z: 6, id: 'cu_a' }, { kind: 'clockcase', x: 9, z: 6 }, { kind: 'clockcase', x: 17, z: 6 }, { kind: 'clockcase', x: 19, z: 6 }, { kind: 'sack', x: 6, z: 12, id: 'cu_seed' }, { kind: 'papers', x: 19, z: 11, id: 'cu_list' }, { kind: 'trunk', x: 6, z: 9, id: 'cu_trunk' },
    ],
    npcs: [{ who: 'cuckoo', x: 13, z: 8, id: 'cuckoo', awake: true, size: 0.72, when: (f) => !f.cuckood }] }),
  // FOUR
  halfhouse: () => ({ w: 12, d: 7, paper: '#e8e6f0', windows: [3], out: ['back', 24.5, 61.9], ch: 4, music: 'back',
    things: [
      { kind: 'table', x: 8, z: 9, id: 'hh_table' }, { kind: 'pencil', x: 16, z: 7, id: 'hh_lamp', h: 1.4 }, { kind: 'papers', x: 17, z: 11, id: 'hh_stairs' }, { kind: 'bed', x: 11, z: 6, id: 'hh_bed' }, { kind: 'shelf', x: 7, z: 6, id: 'hh_shelf' }, { kind: 'pot', x: 18, z: 7, id: 'hh_pot' },
    ],
    npcs: [{ who: 'idea', x: 14.5, z: 9.5, id: 'halfidea', face: 's' }] }),
  // The back wall's at 6, and the front at 6 and however deep it is. Across, 13's the middle
  inn: () => ({ w: 12, d: 8, paper: '#a8584a', windows: [3, 9], rug: [11, 10, 4, 3], out: ['halfway', 8, 14.9], ch: 1, still: STILL, music: 'snug',
    things: [
      { kind: 'dresser', x: 7, z: 6, id: 'inn_dresser' }, { kind: 'hearth', x: 12, z: 6, id: 'inn_hearth' }, { kind: 'clockcase', x: 15, z: 6, id: 'inn_clock' }, { kind: 'counter', x: 7, z: 8, id: 'inn_counter' },
      { kind: 'bed', x: 16, z: 6, id: 'inn_bed' }, { kind: 'bed', x: 18, z: 6, id: 'inn_bed2' }, { kind: 'pot', x: 18, z: 10, id: 'inn_pot' }, { kind: 'pot', x: 7, z: 13, id: 'inn_pot2' }, { kind: 'table', x: 15, z: 11, id: 'inn_table' }, { kind: 'sack', x: 8, z: 13, id: 'inn_sack' }, { kind: 'plant', x: 18, z: 13 },
    ],
    npcs: [{ who: 'bram', x: 8.6, z: 7.5, id: 'bram', face: 's', over: 1.4 }, { who: 'twin', x: 14.4, z: 11.6, id: 'june', face: 'e', when: here }, { who: 'twin', x: 17.6, z: 11.6, id: 'april2', face: 'w', when: (f) => !!f.april }] }),
  mayors: () => ({ w: 12, d: 7, paper: '#5a4a8a', windows: [2.6, 9.4], rug: [11, 8, 4, 4], out: ['halfway', 11.5, 6.9], ch: 1, still: STILL, music: 'halfway',
    things: [
      { kind: 'shelf', x: 7, z: 6, id: 'm_tomes' }, { kind: 'table', x: 10, z: 9, id: 'm_table' }, { kind: 'trunk', x: 15, z: 6, id: 'm_trunk' }, { kind: 'cupboard', x: 18, z: 6, id: 'm_trousers' }, { kind: 'tuba', x: 18, z: 11, id: 'm_tuba' },
      { kind: 'dresser', x: 12, z: 6, id: 'm_trophies' }, { kind: 'pot', x: 7, z: 12, id: 'm_teapot' }, { kind: 'plant', x: 7, z: 9, id: 'm_tulip' },
    ] }),
  workshop: () => ({ w: 12, d: 8, kind: 'tile', paper: '#4a7078', windows: [6], out: ['halfway', 26, 7.9], ch: 1, still: STILL, music: 'halfway',
    things: [
      { kind: 'press', x: 7, z: 6, id: 'w_press' }, { kind: 'shelf', x: 9, z: 6, id: 'w_shelf' }, { kind: 'desk', x: 12, z: 6, id: 'w_desk' }, { kind: 'stove', x: 15, z: 6, id: 'w_stove' }, { kind: 'bed', x: 18, z: 6, id: 'w_bed' },
      { kind: 'trunk', x: 7, z: 10, id: 'w_trunk' }, { kind: 'crate', x: 17, z: 11, id: 'w_crate' }, { kind: 'barrel', x: 18, z: 12 }, { kind: 'jar', x: 18, z: 10, id: 'w_jar' }, { kind: 'table', x: 11, z: 10, id: 'w_table' }, { kind: 'crate', x: 7, z: 13, id: 'w_box' },
    ] }),
  studio: () => ({ w: 10, d: 7, paper: '#b89a60', windows: [2, 8], rug: [12, 9, 3, 3], out: ['halfway', 27.5, 14.9], ch: 1, still: STILL, music: 'halfway',
    things: [
      { kind: 'easel', x: 9, z: 8, id: 's_river' }, { kind: 'easel', x: 13, z: 7, id: 's_door' }, { kind: 'easel', x: 16, z: 8, id: 's_orange' }, { kind: 'jar', x: 8, z: 11, id: 's_jar' }, { kind: 'jar', x: 9, z: 6, id: 's_jar2' }, { kind: 'cupboard', x: 17, z: 6, id: 's_cupboard' }, { kind: 'pot', x: 17, z: 12, id: 's_pot' }, { kind: 'bed', x: 11, z: 6, id: 's_bed' },
    ] }),
  mill: () => ({ w: 12, d: 7, paper: '#a89880', windows: [10], out: ['nearly', 11.5, 17.9], ch: 1, still: STILL, music: 'nearly',
    things: [
      { kind: 'press', x: 7, z: 6, id: 'l_press' }, { kind: 'shelf', x: 9, z: 6, id: 'l_shelf' }, { kind: 'hatch', x: 12, z: 6, id: 'l_hatch' }, { kind: 'sack', x: 16, z: 6, id: 'l_sack' }, { kind: 'sack', x: 17, z: 6 }, { kind: 'sack', x: 18, z: 7, id: 'l_sack2' }, { kind: 'barrel', x: 18, z: 11, id: 'l_barrel' }, { kind: 'table', x: 8, z: 10, id: 'l_table' }, { kind: 'jar', x: 7, z: 12, id: 'l_jar' },
    ] }),
  // Twice the size, and it isn't friendly
  cellar: () => ({ w: 18, d: 13, kind: 'tile', paper: '#5a5468', out: ['mill', 13, 8.2], ch: 1, still: STILL, music: 'ruin', arena: 'mill', danger: (x, z, f) => (f.grind || z > 17 || z < 11 ? null : 'mill'),
    things: [
      { kind: 'sack', x: 4, z: 6 }, { kind: 'sack', x: 5, z: 6, id: 'k_sack' }, { kind: 'barrel', x: 21, z: 6 }, { kind: 'barrel', x: 20, z: 6, id: 'k_barrel' }, { kind: 'chest', x: 5, z: 12, id: 'c_cellar' }, { kind: 'chest', x: 20, z: 15, id: 'c_cellar2' },
      // Shelves to go round
      { kind: 'shelf', x: 8, z: 15 }, { kind: 'shelf', x: 10, z: 15 }, { kind: 'shelf', x: 12, z: 15, id: 'k_shelf' }, { kind: 'shelf', x: 14, z: 15 }, { kind: 'shelf', x: 16, z: 15 }, { kind: 'shelf', x: 4, z: 11 }, { kind: 'shelf', x: 6, z: 11 }, { kind: 'shelf', x: 8, z: 11 }, { kind: 'shelf', x: 15, z: 11 }, { kind: 'shelf', x: 17, z: 11, id: 'k_shelf2' }, { kind: 'shelf', x: 19, z: 11 }, { kind: 'pot', x: 21, z: 9, id: 'k_pot' },
    ],
    npcs: [{ who: 'grind', x: 13, z: 7.4, id: 'grind', awake: true, when: (f) => !f.grind }] }),
  nans: () => ({ w: 10, d: 7, paper: '#8a7ab0', windows: [2, 8], rug: [11, 8, 4, 3], out: ['nearly', 30, 19.9], ch: 1, still: STILL, music: 'nearly',
    things: [
      { kind: 'hearth', x: 12, z: 6, id: 'n_hearth' }, { kind: 'dresser', x: 8, z: 6, id: 'n_dresser' }, { kind: 'bed', x: 17, z: 6, id: 'n_bed' }, { kind: 'trunk', x: 15, z: 11, id: 'n_basket' }, { kind: 'table', x: 9, z: 9, id: 'n_table' }, { kind: 'jar', x: 8, z: 12, id: 'n_jar' }, { kind: 'plant', x: 15, z: 6 }, { kind: 'sofa', x: 11, z: 11, id: 'n_sofa' },
    ] }),
};
const indoors = (id: string, name: string) => (): GameMap => room(id, name, ROOMS[id]());

function halfway(): GameMap {
  const l = new Land(38, 34, 3);
  l.clear(19, 17, 15, 9).clear(19, 27, 9, 5).clear(19, 7, 11, 4).clear(8.5, 30, 5, 2.4).clear(28, 30, 5, 2.4);
  // A terrace along the back, and the way out through it
  l.each((c, _x, z) => { if (z < 11) c.h = 1; });
  l.road([[19, 30], [19, 13]], 3).road([[19, 16.5], [9, 16], [0, 17]], 2.4).road([[19, 16.5], [29, 16], [31, 14]], 2.4).road([[19, 11], [19, 0]], 3).road([[26, 7.6], [11.5, 7.6]], 1.6, 'path', 0.8).road([[28, 30], [8, 30]], 1.4, 'path', 0.6).clear(19, 16.5, 5, 3, 'stone');
  river(l, (x) => 22.6 + Math.sin(x / 5) * 0.9, 3.4);
  bridge(l, 17, 20, 19, 25);
  stairs(l, 17, 20, 11, 12);
  // Everybody turns out, of an evening
  const evening = (f: Flags) => !!f.gate;
  return make('halfway', 'HALFWAY', l, {
    season: 'gold', mood: 'dusk', music: 'halfway', ch: 1, still: STILL, stop: [18.5, 29],
    houses: [
      { x: 5, z: 11, w: 6, d: 3, h: 4, door: 3, wall: 'timber', colour: '#e8d4b0', roof: '#a8432e', sign: 'INN', to: 'inn' },
      { x: 26, z: 11, w: 6, d: 3, h: 3, door: 1.5, wall: 'timber', colour: '#dcd8c8', roof: '#3a6a7a', to: 'studio' },
      { x: 9, z: 3, w: 5, d: 3, h: 3, door: 2.5, wall: 'stone', colour: '#b8b0b0', roof: '#6a4a8a', sign: 'MAYOR', to: 'mayors' },
      { x: 24, z: 4, w: 5, d: 3, h: 3, door: 2, wall: 'timber', colour: '#e0c8a0', roof: '#b8662e', to: 'workshop' },
      { x: 26, z: 26, w: 5, d: 3, h: 3, door: 2, wall: 'timber', colour: '#f0dcc8', roof: '#8a4a6a', id: 'door_dot' },
      { x: 5, z: 26, w: 5, d: 3, h: 3, door: 3, wall: 'timber', colour: '#d0d8c8', roof: '#4a6a5a', id: 'door_wick' },
    ],
    things: [
      { kind: 'hauler', x: 14, z: 27, id: 'hauler' }, { kind: 'well', x: 23, z: 17 }, { kind: 'stall', x: 28, z: 18, id: 'shop' },
      { kind: 'lamp', x: 16, z: 26 }, { kind: 'lamp', x: 21, z: 18 }, { kind: 'lamp', x: 15, z: 14 }, { kind: 'lamp', x: 25, z: 15 }, { kind: 'postbox', x: 23, z: 14, id: 'box_halfway' }, { kind: 'lamp', x: 22, z: 9 }, { kind: 'lamp', x: 15, z: 4 },
      { kind: 'barrel', x: 11, z: 14, id: 'h_barrel' }, { kind: 'barrel', x: 12, z: 14 }, { kind: 'crate', x: 30, z: 18, id: 'h_crate' }, { kind: 'crate', x: 25, z: 13 }, { kind: 'barrel', x: 23, z: 6, id: 'h_barrel2' }, { kind: 'pot', x: 14, z: 5, id: 'h_pot' }, { kind: 'pot', x: 31, z: 29, id: 'h_pot2' },
      { kind: 'townclock', x: 26, z: 5, when: (f) => !!f.clocked || !!f.done || !!f.six }, { kind: 'gate', x: 16, z: 2, h: 6, id: 'gate_wood', when: (f) => !f.woodgate && !f.wood }, { kind: 'sign', x: 22, z: 4, id: 'sign_wood' }, { kind: 'chest', x: 29, z: 7, id: 'c_town' }, { kind: 'sign', x: 5, z: 19, id: 'sign_plots' },
    ],
    npcs: [
      { who: 'mayor', x: 17.4, z: 15.2, id: 'mayor', face: 's' }, { who: 'dot', x: 26.3, z: 18.7, id: 'dot', face: 's' },
      { who: 'percy', x: 11.5, z: 18.5, id: 'percy', face: 'n' }, { who: 'plum', x: 24.5, z: 19.4, id: 'plum', wander: true }, { who: 'wick', x: 22.6, z: 26, id: 'wick', face: 's' },
      { who: 'miles', x: 10.4, z: 15.8, id: 'miles', face: 'e' }, { who: 'agnes', x: 14.6, z: 18.6, id: 'agnes', wander: true, when: evening }, { who: 'pike', x: 21.6, z: 8.4, id: 'pike', face: 's', when: evening },
      ...(['orange', 'blue', 'green', 'pink'] as const).map((k): Npc => ({ who: `next_${k}`, x: 14, z: 17.6, id: 'resident', awake: true, when: (f) => !!f.done && !!f[`next_${k}`] && (!f.nextcomes || !!f.finished) })), ...(['red', 'blue', 'green', 'yellow'] as const).map((k): Npc => ({ who: `guy_${k}`, x: 20.8, z: 14.6, id: 'guyhome', wander: true, when: (f) => !!f.finished && !!f[`scarf_${k}`] })), { who: 'comma', x: 15.6, z: 20.4, id: 'comma', face: 'e', when: (f) => !!f.finished },
      { who: 'tick', x: GRIP.tick.x, z: 7.25, up: GRIP.tick.up, id: 'tick6', face: 'e', awake: true, when: (f) => !!f.tockstays && !f.again }, { who: 'tock', x: GRIP.tock.x, z: 7.25, up: GRIP.tock.up, id: 'tock6', face: 'w', awake: true, when: (f) => !!f.tockstays && !f.again },
    ],
    exits: [{ x0: 16, z0: 0, x1: 22, z1: 1, to: 'wood', x: 16, z: 65.5, face: 'n' }, { x0: 0, z0: 14, x1: 1, z1: 20, to: 'plots', x: 39.5, z: 17, face: 's' }],
    shut: (_x, z, f) => z >= 2 && z < 3 && !f.woodgate && !f.wood,
    danger: () => null,
  });
}

function wood(): GameMap {
  const l = new Land(34, 70, 8);
  l.each((c, _x, z) => { c.h = z < 19 ? 2 : z < 39 ? 1 : 0; });
  l.road([[16, 70], [16, 62], [11, 57], [14, 51], [21, 48], [21, 40]], 2.2);
  l.clear(11, 57, 5, 3.4).clear(23, 57, 4, 3).road([[12, 57], [23, 57]], 1.2, 'grass', 0.8).clear(21, 48, 6, 3.4);
  l.road([[21, 39], [21, 34], [12, 31], [11, 27], [18, 24], [18, 19]], 2.2).clear(10, 30, 5.5, 4).clear(24, 25, 5, 3.4).road([[18, 25], [24, 25]], 1.6, 'path').clear(27, 34, 3.4, 2.8).road([[21, 34], [27, 34]], 1, 'grass', 0.9);
  l.road([[18, 18], [17, 14], [17, 0]], 2.4).clear(17, 9, 8, 5.4).clear(27, 12, 3, 2.4).road([[17, 11], [27, 12]], 1, 'grass', 0.8);
  river(l, (x) => 43 + Math.sin(x / 4) * 1.1, 3);
  bridge(l, 20, 22, 40, 46);
  stairs(l, 20, 22, 39, 40);
  stairs(l, 17, 19, 19, 20);
  const inLine = (f: Flags) => !f.gate;
  return make('wood', 'THE LONG WAY ROUND', l, {
    season: 'deep', mood: 'wood', music: 'wood', houses: [], ch: 1, still: STILL, arena: 'wood',
    things: [
      ...shrooms(l, 5), { kind: 'chest', x: 24, z: 56, id: 'c_wood1' }, { kind: 'chest', x: 28, z: 33, id: 'c_wood2' }, { kind: 'chest', x: 7, z: 28, id: 'c_wood3' }, { kind: 'chest', x: 27, z: 11, id: 'c_wood4' },
      { kind: 'fire', x: 24, z: 24, id: 'fire' }, { kind: 'lamp', x: 18, z: 64 }, { kind: 'lamp', x: 25, z: 49 }, { kind: 'lamp', x: 20, z: 21 }, { kind: 'lamp', x: 14, z: 5 }, { kind: 'sign', x: 14, z: 65, id: 'sign_back' }, { kind: 'post', x: 10, z: 28, id: 'tree_back' },
      { kind: 'post', x: 9, z: 55, id: 'chalk1' }, { kind: 'post', x: 23, z: 38, id: 'chalk2' }, { kind: 'post', x: 15, z: 17, id: 'chalk3' }, { kind: 'sign', x: 19, z: 3, id: 'sign_nearly' },
    ],
    npcs: [
      { who: 'reed', x: 26.2, z: 25.2, id: 'reed', face: 'w', act: 'sit', awake: true },
      // Three of them, one behind the other, with their hands out
      { who: 'agnes', x: 19.6, z: 47.4, id: 'agnes', face: 'e', when: inLine }, { who: 'pike', x: 18.3, z: 47.6, id: 'pike', face: 'e', when: inLine }, { who: 'twin', x: 17, z: 47.8, id: 'june', face: 'e', when: inLine },
      { who: 'tout', x: 21.6, z: 47.2, id: 'touter', when: (f) => !f.queue, awake: true },
      { who: 'pip', x: 18.8, z: 8.6, id: 'pipstill', when: (f) => !f.pip, up: 0.9 }, { who: 'headtout', x: 16.4, z: 8.2, id: 'headtout', when: (f) => !f.pip, awake: true },
    ],
    exits: [{ x0: 13, z0: 68, x1: 19, z1: 70, to: 'halfway', x: 19, z: 3.6, face: 's' }, { x0: 13, z0: 0, x1: 21, z1: 1.2, to: 'nearly', x: 20, z: 33.4, face: 'n' }],
    // Nothing bothers you by the queue, the fire, or him
    danger: (x, z, f) => (z > 63 || z < 14 || Math.hypot(x - 24, z - 25) < 6 || Math.hypot(x - 21, z - 48) < 6 ? null : f.pip ? 'near' : z > 47 ? 'edge' : 'mid'),
  });
}
const shrooms = (l: Land, seed: number): Thing[] => { const r = seeded(seed), out: Thing[] = []; l.each((c, x, z) => { if (!c.tree && c.kind === 'grass' && r() < 0.05) out.push({ kind: 'shroom', x, z }); }); return out; };

/** Nearly there. */
function nearly(): GameMap {
  const l = new Land(42, 37, 14);
  l.clear(20, 21, 16, 7.5).clear(21, 5, 7, 4.4).road([[20, 37], [20, 24], [22.5, 19], [22.5, 14]], 2.6).road([[20, 22], [11.5, 19]], 2).road([[22, 21], [30, 20.6]], 2).road([[22.5, 9], [21, 0]], 2.6).road([[20, 26], [7.5, 27.4]], 1.6).clear(8, 28, 4.4, 2.4);
  river(l, (x) => 11.4 + Math.sin(x / 6) * 0.4, 4);
  l.rect(21, 9, 23, 13, (c) => { if (c.kind === 'water') { c.deck = true; c.solid = false; } });
  return make('nearly', 'NEARLY', l, {
    season: 'gold', mood: 'dusk', music: 'nearly', ch: 1, still: STILL, arena: 'nearly',
    houses: [
      { x: 8, z: 14, w: 7, d: 3, h: 5, door: 3.5, wall: 'stone', colour: '#c8bcb0', roof: '#8a4a34', sign: 'MILL', to: 'mill' },
      { x: 27, z: 16, w: 6, d: 3, h: 3, door: 3, wall: 'timber', colour: '#e4d4e4', roof: '#6a4a8a', to: 'nans' },
      { x: 5, z: 24, w: 5, d: 3, h: 3, door: 2.5, wall: 'timber', colour: '#dce4c8', roof: '#3a7a6a', id: 'door_kids' },
    ],
    things: [
      { kind: 'wheel', x: 17, z: 12, h: 2.3 }, { kind: 'drawbridge', x: 21, z: 13, id: 'drawbridge', when: (f) => !f.bridge }, { kind: 'deck', x: 21, z: 9, h: 5, when: (f) => !!f.bridge }, { kind: 'windlass', x: 24, z: 14, id: 'windlass' },
      { kind: 'honesty', x: 24, z: 22, id: 'honesty' }, { kind: 'lamp', x: 18, z: 18 }, { kind: 'lamp', x: 25, z: 24 }, { kind: 'postbox', x: 29, z: 22, id: 'box_nearly' }, { kind: 'lamp', x: 18, z: 29 }, { kind: 'lamp', x: 24, z: 5 }, { kind: 'horn', x: 19, z: 7, id: 'horn_nearly' }, { kind: 'horn', x: 17, z: 24, id: 'horn_square' },
      { kind: 'sack', x: 15, z: 17, id: 'y_sack' }, { kind: 'barrel', x: 7, z: 17, id: 'y_barrel' }, { kind: 'pot', x: 33, z: 19, id: 'y_pot' }, { kind: 'bench', x: 32, z: 21 }, { kind: 'chest', x: 35, z: 20, id: 'c_nearly' }, { kind: 'crate', x: 27, z: 19 }, { kind: 'fire', x: 26, z: 27, id: 'fire' }, { kind: 'bench', x: 28, z: 28 },
    ],
    npcs: [
      { who: 'hob', x: 25, z: 15.2, id: 'hob', face: 'w', awake: (f) => !!f.lent && !f.bridge2, when: (f) => !f.gate }, { who: 'hob', x: 32.5, z: 22.75, id: 'hob', face: 'e', when: (f) => !!f.gate }, { who: 'nan', x: 33.5, z: 22.75, id: 'nan', face: 's', act: 'sit' },
      { who: 'pip', x: 26, z: 15.8, id: 'pipn', face: 'w', up: 0.9, when: (f) => !!f.lent && !f.bridge2 }, { who: 'rivet', x: 15.4, z: 18.3, id: 'rivet6', face: 'n', act: 'lift', awake: true, when: (f) => !!f.rivetstays && !f.rivetback },
      { who: 'mo', x: 13.6, z: 23.6, id: 'mo', face: 'e', size: 0.74 }, { who: 'flo', x: 15.8, z: 22.8, id: 'flo', face: 'w', size: 0.7 },
    ],
    exits: [{ x0: 15, z0: 35.6, x1: 25, z1: 37, to: 'wood', x: 17, z: 2.4, face: 's' }, { x0: 16, z0: 0, x1: 26, z1: 1.2, to: 'deep', x: 16, z: 57.4, face: 'n' }],
    shut: (x, z, f) => !f.bridge && z >= 9 && z < 14 && x >= 20 && x < 25,
    danger: () => null,
  });
}

function deep(): GameMap {
  const l = new Land(36, 61, 27);
  l.each((c, _x, z) => { c.h = z < 14 ? 2 : z < 33 ? 1 : 0; });
  l.road([[16, 61], [16, 54], [24, 50], [25, 44], [17, 40], [17, 33]], 2.2).clear(24, 47, 5, 3.6).clear(9, 49, 4.4, 3).road([[16, 53], [9, 49]], 1, 'grass', 0.9);
  l.road([[17, 32], [17, 29], [10, 25], [12, 19], [20, 18], [20, 14]], 2.2).clear(25, 27, 5.4, 3.8).road([[17, 28], [25, 27]], 1.6).clear(9, 22, 4.4, 3.4).clear(29, 18, 3.4, 2.6).road([[20, 19], [29, 18]], 1, 'grass', 0.9);
  l.road([[20, 13], [18, 8], [18, 0]], 2.6).clear(18, 8, 6.4, 3.6);
  stairs(l, 16, 18, 33, 34); stairs(l, 19, 21, 14, 15);
  return make('deep', 'THE REST OF THE WAY', l, {
    season: 'deep', mood: 'wood', music: 'wood', houses: [], ch: 1, still: STILL, arena: 'wood',
    things: [
      ...shrooms(l, 9), { kind: 'chest', x: 7, z: 48, id: 'c_deep1' }, { kind: 'chest', x: 30, z: 17, id: 'c_deep2' }, { kind: 'chest', x: 7, z: 21, id: 'c_deep3' }, { kind: 'fire', x: 26, z: 26, id: 'fire' }, { kind: 'crate', x: 28, z: 25, id: 'd_crate' }, { kind: 'bench', x: 23, z: 25 },
      { kind: 'horn', x: 19, z: 55, id: 'horn1' }, { kind: 'horn', x: 14, z: 30, id: 'horn2' }, { kind: 'horn', x: 22, z: 11, id: 'horn3' }, { kind: 'lamp', x: 27, z: 44 }, { kind: 'lamp', x: 20, z: 30 }, { kind: 'lamp', x: 14, z: 8 }, { kind: 'post', x: 28, z: 48, id: 'chalk4' }, { kind: 'post', x: 15, z: 21, id: 'chalk5' }, { kind: 'pillar', x: 13, z: 5, h: 1.4 }, { kind: 'pillar', x: 22, z: 5, h: 2.4 },
    ],
    npcs: [{ who: 'firstcome', x: 17, z: 7, id: 'firstcome', when: (f) => !f.pair, awake: true }, { who: 'firstserved', x: 19.6, z: 7, id: 'firstserved', when: (f) => !f.pair, awake: true }],
    exits: [{ x0: 12, z0: 59.6, x1: 20, z1: 61, to: 'nearly', x: 21, z: 2.8, face: 's' }, { x0: 14, z0: 0, x1: 22, z1: 1.2, to: 'short', x: 14.5, z: 25.4, face: 'n' }],
    danger: (x, z) => (z > 55 || z < 13 || Math.hypot(x - 25, z - 27) < 6 ? null : z > 33 ? 'near' : 'deep'),
  });
}

/** The old gate. They've put ropes up. */
function gate(): GameMap {
  const l = new Land(36, 39, 8);
  l.each((c, _x, z) => { c.h = z < 17 ? 1 : 0; });
  l.clear(17.5, 27, 11, 8.4).clear(17.5, 27, 8.6, 6.4, 'stone').road([[17.5, 39], [17.5, 33]], 3).clear(17.5, 8, 9.5, 6.4).clear(17.5, 8, 7, 5, 'stone').road([[17.5, 20], [17.5, 13]], 3, 'stone');
  // Round, and round, and round
  l.rect(9, 20, 26, 33, (c) => { c.tree = c.solid = false; c.kind = 'stone'; }).rect(7, 19, 8, 34, (c) => { c.solid = c.tree = true; }).rect(27, 19, 28, 34, (c) => { c.solid = c.tree = true; });
  stairs(l, 16, 18, 17, 18);
  l.each((c, x, z) => { if (z === 19 && (x < 15 || x > 19)) { c.solid = c.tree = true; } });
  return make('gate', 'THE OLD GATE', l, {
    season: 'deep', mood: 'ruin', music: 'ruin', houses: [], ch: 1, still: STILL, arena: 'ruin',
    things: [
      { kind: 'ropes', x: 9, z: 31, h: 15 }, { kind: 'ropes', x: 12, z: 28, h: 15 }, { kind: 'ropes', x: 9, z: 25, h: 15 }, { kind: 'ropes', x: 12, z: 22, h: 15 },
      { kind: 'sign', x: 20, z: 34, id: 'sign_ropes' }, { kind: 'horn', x: 14, z: 20, id: 'horn4' }, { kind: 'lamp', x: 20, z: 20 }, { kind: 'lamp', x: 10, z: 33 }, { kind: 'fire', x: 23, z: 35, id: 'fire' }, { kind: 'chest', x: 26, z: 27, id: 'c_gate' }, { kind: 'chest', x: 9, z: 24, id: 'c_gate2' },
      { kind: 'arch', x: 17, z: 3 }, { kind: 'pillar', x: 14, z: 14, h: 1.1 }, { kind: 'pillar', x: 20, z: 14, h: 1.6 }, { kind: 'pillar', x: 11, z: 10, h: 1.6 }, { kind: 'pillar', x: 23, z: 10, h: 2 }, { kind: 'pillar', x: 11, z: 6, h: 3.4 }, { kind: 'pillar', x: 23, z: 6, h: 1.4 },
    ],
    npcs: [{ who: 'turnstile', x: 17.5, z: 6.5, id: 'turnstile', when: (f) => !f.gate, awake: true }],
    exits: [{ x0: 14, z0: 37.6, x1: 21, z1: 39, to: 'short', x: 14.5, z: 1.9, face: 's' }],
    danger: () => null,
  });
}

/** Where HALFWAY grows its veg. */
function plots(): GameMap {
  const l = new Land(42, 34, 31);
  l.clear(21, 17, 18, 11).road([[42, 17], [30, 17], [22, 21], [9, 19]], 2.4).road([[30, 17], [27, 9], [14, 9]], 1.8).road([[14, 9], [9, 19]], 1.8).clear(8, 19, 4.6, 4).clear(34, 10, 5, 3.4);
  const things: Thing[] = [], r = seeded(12);
  for (const [x, z, w, d] of [[30, 10, 6, 4], [19, 11, 6, 3], [14, 14, 5, 3], [23, 24, 7, 3], [12, 23, 7, 3], [30, 21, 6, 3], [19, 4, 6, 3]] as const) {
    l.rect(x, z, x + w - 1, z + d - 1, (c) => { c.kind = 'soil'; c.solid = c.tree = false; });
    for (let j = 0; j < d; j += 2) for (let i = 0; i < w; i++) if (r() < 0.62) things.push({ kind: r() < 0.6 ? 'canes' : 'marrow', x: x + i, z: z + j });
  }
  return make('plots', 'THE ALLOTMENTS', l, {
    season: 'gold', mood: 'dusk', music: 'nearly', ch: 1, arena: 'plots', still: STILL,
    houses: [{ x: 32, z: 6, w: 4, d: 2, h: 2, door: 2, wall: 'timber', colour: '#b89878', roof: '#5a7a4a', id: 'door_shed' }],
    things: [...things.filter((t) => !(t.x === 34 && t.z === 24)), { kind: 'scarecrow', x: 26, z: 13, id: 'scarecrow' }, { kind: 'fire', x: 36, z: 14, id: 'fire' }, { kind: 'lamp', x: 38, z: 19 }, { kind: 'lamp', x: 13, z: 20 }, { kind: 'chest', x: 26, z: 8, id: 'c_plots1' }, { kind: 'chest', x: 21, z: 27, id: 'c_plots2' }, { kind: 'barrel', x: 31, z: 8, id: 'p_barrel' }, { kind: 'pot', x: 37, z: 8, id: 'p_pot' }, { kind: 'sign', x: 38, z: 15, id: 'sign_plots2' }],
    npcs: [
      { who: 'beryl', x: 35, z: 16, id: 'beryl', face: 's' },
      { who: 'firstcome', x: 6.6, z: 18.4, id: 'firstcome', when: (f) => !!f.morning && !f.handle, awake: true }, { who: 'firstserved', x: 8.6, z: 17.4, id: 'firstserved', when: (f) => !!f.morning && !f.handle, awake: true },
    ],
    exits: [{ x0: 40.8, z0: 13, x1: 42, z1: 21, to: 'halfway', x: 2.4, z: 17, face: 's' }],
    danger: (x, z, f) => (!f.morning || x > 32 || x < 13 || z < 0 ? null : 'plots'),
  });
}

// TWO -------------------------------------------------------------------------------------------------------------------------
export const TWO = (f: Flags) => !f.operator || HAD(f);
function harbour(): GameMap {
  const l = new Land(48, 38, 21);
  l.rect(0, 0, 47, 9, (c) => { c.kind = 'water'; c.h = -1; c.solid = true; c.tree = false; });
  l.clear(24, 20, 20, 9).clear(24, 30, 9, 5).rect(1, 10, 46, 13, (c) => { c.tree = c.solid = false; c.kind = 'stone'; });
  l.road([[24, 33], [24, 12]], 3).road([[24, 22], [36, 22], [47, 20]], 2.6).road([[24, 22], [11, 21]], 2.4).clear(24, 21, 4.5, 3, 'stone');
  bridge(l, 22, 24, 1, 10);
  return make('harbour', 'HOLDING-ON-SEA', l, {
    season: 'coast', mood: 'sea', music: 'sea', ch: 2, still: TWO, stop: [22.5, 31],
    houses: [
      { x: 5, z: 16, w: 6, d: 3, h: 3, door: 3, wall: 'timber', colour: '#f0e0e4', roof: '#3a7a9a', sign: 'B AND B', to: 'bandb' },
      { x: 14, z: 15, w: 5, d: 3, h: 3, door: 2, wall: 'timber', colour: '#e4ecd0', roof: '#c0603a', to: 'loft' },
      { x: 29, z: 15, w: 5, d: 3, h: 3, door: 2.5, wall: 'timber', colour: '#f4e8c0', roof: '#3a6a8a', sign: 'CHIPS', to: 'chippy' },
      { x: 37, z: 14, w: 6, d: 3, h: 4, door: 2, wall: 'stone', colour: '#c8ccd0', roof: '#5a5a8a', to: 'majors' },
    ],
    things: [
      { kind: 'hauler', x: 18, z: 30, id: 'hauler' }, { kind: 'postbox', x: 26, z: 29, id: 'box_harbour' }, { kind: 'boat', x: 12, z: 5 }, { kind: 'boat', x: 34, z: 4 }, { kind: 'stall', x: 32, z: 21, id: 'shop' },
      { kind: 'phone', x: 27, z: 12, id: 'phone_a' }, { kind: 'phone', x: 19, z: 12, id: 'phone_b' }, { kind: 'phone', x: 12, z: 19, id: 'phone_c' }, { kind: 'phone', x: 38, z: 19, id: 'phone_d' },
      { kind: 'lamp', x: 21, z: 13 }, { kind: 'lamp', x: 25, z: 13 }, { kind: 'lamp', x: 9, z: 13 }, { kind: 'lamp', x: 40, z: 13 }, { kind: 'lamp', x: 20, z: 24 }, { kind: 'lamp', x: 28, z: 24 },
      { kind: 'bench', x: 15, z: 13, id: 'bench_sea' }, { kind: 'bench', x: 31, z: 13 }, { kind: 'barrel', x: 35, z: 18 }, { kind: 'crate', x: 28, z: 17 }, { kind: 'crate', x: 6, z: 20 }, { kind: 'chest', x: 4, z: 21, id: 'c_sea' },
      { kind: 'sign', x: 43, z: 18, id: 'sign_cliff' },
    ],
    npcs: [
      { who: 'tarry', x: 13.6, z: 11.4, id: 'tarry2', face: 'n', when: (f) => !!f.operator && !!f.sluice },
      { who: 'cull', x: 23.5, z: 3.4, id: 'cullpier', face: 'n', when: (f) => !f.cull, awake: true },
      { who: 'joy', x: 17.4, z: 13.2, id: 'joy', face: 'n', when: (f) => !!f.operator }, { who: 'major', x: 28.6, z: 13.4, id: 'major', face: 'w', awake: true }, { who: 'norm', x: 20.8, z: 14.2, id: 'norm', face: 'n', awake: true },
      { who: 'vi', x: 30.3, z: 21.8, id: 'vi', face: 's', awake: true }, { who: 'salt', x: 14.5, z: 14.6, id: 'salt', face: 'n', awake: true }, { who: 'bea', x: 13.6, z: 20.4, id: 'bea', face: 'w', awake: true },
    ],
    exits: [{ x0: 46, z0: 17, x1: 47, z1: 23, to: 'dunes', x: 3.5, z: 23, face: 's' }],
    danger: () => null,
  });
}
function cliff(): GameMap {
  const l = new Land(36, 66, 27);
  l.each((c, _x, z) => { c.h = z < 14 ? 3 : z < 31 ? 2 : z < 48 ? 1 : 0; });
  l.road([[16, 66], [16, 58], [23, 53], [18, 47]], 2.4).clear(23, 55, 6, 4).road([[18, 46], [18, 42], [26, 38], [24, 31]], 2.4).clear(12, 41, 5, 3.6).road([[18, 42], [12, 41]], 1.6).clear(27, 38, 4, 3.4);
  l.road([[24, 29], [23, 25], [13, 23], [15, 19], [18, 14]], 2.4).clear(13, 22, 5, 3.4).clear(28, 24, 4, 3).road([[23, 25], [28, 24]], 1.4).road([[18, 12], [18, 9]], 3).clear(18, 7, 9, 5.6).clear(18, 7, 7.4, 4.6, 'stone');
  l.rect(0, 0, 4, 65, (c) => { c.kind = 'water'; c.h = -1; c.solid = true; c.tree = false; });
  l.road([[16, 18.4], [23, 18.4]], 1.8);
  stairs(l, 17, 19, 48, 49); stairs(l, 23, 25, 31, 32); stairs(l, 17, 19, 14, 15);
  for (const [x, z] of [[11, 37], [27, 21], [21, 15]]) l.rect(x, z, x + 2, z + 2, (c) => { c.tree = c.solid = false; c.kind = 'stone'; });
  return make('cliff', 'THE CLIFF ROAD', l, {
    season: 'coast', mood: 'storm', music: 'cliff', ch: 2, still: TWO, arena: 'cliff',
    houses: [{ x: 13, z: 1, w: 10, d: 3, h: 4, door: 5, wall: 'stone', colour: '#a8a0c0', roof: '#4a3a7a', sign: 'EXCHANGE' }, { x: 10, z: 17, w: 5, d: 3, h: 3, door: 2.5, wall: 'stone', colour: '#9aa0b4', roof: '#3a5a7a', sign: 'RELAY', to: 'relay' }],
    things: [
      { kind: 'fire', x: 10, z: 22, id: 'fire' }, { kind: 'arch', x: 12, z: 38 }, { kind: 'arch', x: 28, z: 22 }, { kind: 'lamp', x: 16, z: 40 }, { kind: 'bars', x: 23, z: 30, h: 3, id: 'cl_bars', until: 'sluice' }, { kind: 'bars', x: 17, z: 13, h: 3, id: 'cl_bars2', until: 'lit' }, { kind: 'arch', x: 22, z: 16 }, { kind: 'bars', x: 21, z: 17, h: 3, id: 'cl_bars3', until: 'answered' }, { kind: 'sign', x: 27, z: 34, id: 'sign_shut' }, { kind: 'chest', x: 27, z: 54, id: 'c_cliff1' }, { kind: 'chest', x: 9, z: 41, id: 'c_cliff2' }, { kind: 'chest', x: 30, z: 23, id: 'c_cliff3' },
      { kind: 'phone', x: 20, z: 57, id: 'phone_e' }, { kind: 'phone', x: 29, z: 37, id: 'phone_f' }, { kind: 'phone', x: 10, z: 7 }, { kind: 'phone', x: 26, z: 7 }, { kind: 'phone', x: 12, z: 10 }, { kind: 'phone', x: 24, z: 10 },
      { kind: 'lamp', x: 18, z: 60 }, { kind: 'lamp', x: 15, z: 45 }, { kind: 'lamp', x: 21, z: 28 }, { kind: 'lamp', x: 14, z: 16 }, { kind: 'lamp', x: 15, z: 8 }, { kind: 'lamp', x: 21, z: 8 }, { kind: 'sign', x: 13, z: 60, id: 'sign_sea' },
    ],
    npcs: [{ who: 'operator', x: 18.5, z: 6, id: 'operator', when: TWO, awake: true }],
    exits: [{ x0: 13, z0: 64, x1: 20, z1: 65, to: 'dunes', x: 76, z: 20.6, face: 's' }, { x0: 11.3, z0: 37, x1: 13.7, z1: 38.3, to: 'caves', x: 16, z: 25.5, face: 'n', need: 'n' }, { x0: 27.3, z0: 21, x1: 29.7, z1: 22.3, to: 'caves', x: 32, z: 2.6, face: 's', need: 'n' }, { x0: 21.3, z0: 15, x1: 23.7, z1: 16.3, to: 'lightup', x: 10.5, z: 63.4, face: 'n', need: 'n' }],
    danger: (x, z) => (z > 58 || z < 17 || Math.hypot(x - 12, z - 21) < 6 || Math.hypot(x - 12, z - 38) < 3 || Math.hypot(x - 28, z - 23) < 3 ? null : z > 38 ? 'shore' : 'line'),
  });
}
/** Under it. The sea's supposed to come in here twice a day. */
function caves(): GameMap {
  const lamp = (x: number, z: number): Thing => ({ kind: 'lamp', x, z }), sw = (id: string, colour: string) => (x: number, z: number): Thing => ({ kind: 'switch', x, z, id, colour });
  const { l, things, npcs } = drawn([
    '~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~..~~~~~~~',
    '~~~~~~~WWWWWWWWWWWWW~~~~~~WWWWW..WWWWW~~',
    '~~~~~~~.............~~~~~~............~~',
    '~~~~~~~..l.......l..~~~~~~..l.....l...~~',
    '~~~~~~~..o..........______........c...~~',
    '~~~~~~~.....M.......______............~~',
    '~~~~~~~.............~~~~~~............~~',
    '~~~~~~~~~~~~..~~~~~~~~~~~~~~~~~~~~~~~~~~',
    '~~~~~~~~~~~~__~~~~~~~~~~~~~~~~~~~~~~~~~~',
    '~~~~~~~~~~~~__~~~~~~~~~~~~~~~~~~~~~~~~~~',
    '~~~~~~~~~WWWb.WWW~~~~~~~~~~WWWWWWW~~~~~~',
    '~~~~~~~~~........~~~~~~~~~~.......~~~~~~',
    '~WWWWW~~~........~~~~~~~~~~..B..d.~~~~~~',
    '~.....~~~.l...S..__________.......~~~~~~',
    '~..R..___........__________.......~~~~~~',
    '~.....___........~~~~~~~~~~~~..~~~~~~~~~',
    '~.....~~~........~~~~~~~~~~~~__~~~~~~~~~',
    '~~~~~~~~~~~~..~~~~~~~~~~~~~~~__~~~~~~~~~',
    '~~~~~~~~~~~~__~~~~~~~~~~~WWWW..WWWW~~~~~',
    '~~WWWWWWWW~~__~~~~~~~~~~~..........~~~~~',
    '~~........~~__~~~~~~~~~~~..Y....e..~~~~~',
    '~~..G.....__..________~~~..........~~~~~',
    '~~.......l__...........____........~~~~~',
    '~~..k.....~~...........____........~~~~~',
    '~~~~~~~~~~~~..........~~~~~~~~~~~~~~~~~~',
    '~~~~~~~~~~~~.l........~~~~~~~~~~~~~~~~~~',
    '~~~~~~~~~~~~..........~~~~~~~~~~~~~~~~~~',
    '~~~~~~~~~~~~~~~..~~~~~~~~~~~~~~~~~~~~~~~',
    '~~~~~~~~~~~~~~~..~~~~~~~~~~~~~~~~~~~~~~~',
  ], 'stone', {
    l: lamp, R: sw('sl_red', '#ff5a5a'), B: sw('sl_blue', '#5aa8ff'), G: sw('sl_green', '#6af08a'), Y: sw('sl_yellow', '#ffd84a'), b: (x, z) => ({ kind: 'bars', x, z, h: 2, id: 'cv_bars', until: 'sluice' }),
    c: (x, z) => ({ kind: 'chest', x, z, id: 'c_caves1' }), d: (x, z) => ({ kind: 'chest', x, z, id: 'c_caves2' }), e: (x, z) => ({ kind: 'chest', x, z, id: 'c_caves3' }), S: (x, z) => ({ kind: 'sign', x, z, id: 'sign_tide' }), o: (x, z) => ({ kind: 'fire', x, z, id: 'fire' }), k: (x, z) => ({ kind: 'crate', x, z, id: 'cv_crate' }),
    M: (x, z) => ({ who: 'tarry', x: x + 0.5, z: z + 0.5, id: 'tarry', face: 's', when: (f) => !f.operator, awake: true }),
  });
  return make('caves', 'UNDER THE CLIFF', l, {
    season: 'coast', mood: 'ruin', music: 'caves', ch: 2, still: TWO, arena: 'caves', houses: [], things, npcs,
    exits: [{ x0: 14.5, z0: 27.6, x1: 17.5, z1: 29, to: 'cliff', x: 12.5, z: 39.4, face: 's' }, { x0: 30.6, z0: 0, x1: 33.4, z1: 1.2, to: 'cliff', x: 28.5, z: 23.6, face: 's' }],
    danger: (x, z) => (z < 8 || (z > 23 && x > 11) ? null : 'caves'),
  });
}

// THREE -----------------------------------------------------------------------------------------------------------------------
export const THREE_ = (f: Flags) => !f.tick || HAD(f);
function junction(): GameMap {
  const l = new Land(46, 38, 33);
  l.clear(23, 22, 19, 9).clear(23, 31, 9, 4).rect(1, 9, 44, 12, (c) => { c.tree = c.solid = false; c.kind = 'stone'; c.h = 1; });
  l.rect(0, 4, 45, 8, (c) => { c.tree = false; c.solid = true; c.kind = 'path'; c.bare = true; });
  l.road([[23, 34], [23, 21]], 3).road([[23, 24], [10, 23]], 2.2).road([[23, 24], [37, 23]], 2.2).clear(23, 21, 6, 2.6, 'stone').road([[12, 23], [12, 14]], 2.6);
  stairs(l, 11, 13, 13, 14);
  return make('junction', 'SOMEWHERE JUNCTION', l, {
    season: 'snow', mood: 'snow', music: 'station', ch: 3, still: THREE_, stop: [21.5, 32],
    houses: [
      { x: 32, z: 16, w: 7, d: 3, h: 3, door: 3.5, wall: 'timber', colour: '#e0c8b0', roof: '#a84a4a', sign: 'TEA', to: 'tearoom' },
      { x: 4, z: 18, w: 6, d: 3, h: 3, door: 2, wall: 'stone', colour: '#a8acc0', roof: '#4a5a8a', sign: 'WAITING', to: 'waiting' },
    ],
    things: [
      { kind: 'hauler', x: 17, z: 31, id: 'hauler' }, { kind: 'postbox', x: 20, z: 24, id: 'box_junction' }, { kind: 'clock', x: 23, z: 17, id: 'clock' }, { kind: 'rail', x: 0, z: 6, h: 46 }, { kind: 'train', x: 14, z: 6, when: (f) => f.tick },
      { kind: 'lamp', x: 8, z: 10 }, { kind: 'lamp', x: 17, z: 10 }, { kind: 'lamp', x: 30, z: 10 }, { kind: 'lamp', x: 39, z: 10 }, { kind: 'lamp', x: 18, z: 23 }, { kind: 'lamp', x: 28, z: 23 }, { kind: 'lamp', x: 26, z: 31 },
      { kind: 'bench', x: 20, z: 10, id: 'bench_a' }, { kind: 'bench', x: 26, z: 10 }, { kind: 'bench', x: 34, z: 10 }, { kind: 'crate', x: 40, z: 19 }, { kind: 'crate', x: 5, z: 11 }, { kind: 'barrel', x: 31, z: 19 }, { kind: 'stall', x: 36, z: 21, id: 'shop' },
      { kind: 'chest', x: 42, z: 11, id: 'c_junction' }, { kind: 'sign', x: 15, z: 12, id: 'sign_train' }, { kind: 'post', x: 14, z: 9, id: 'train' }, { kind: 'sign', x: 3, z: 9, id: 'sign_sidings' },
    ],
    npcs: [
      { who: 'hetty', x: 16.5, z: 11.4, id: 'hetty', face: 'n' }, { who: 'ollie', x: 20.6, z: 11.6, id: 'ollie', face: 'n' }, { who: 'brew', x: 34, z: 21.8, id: 'brew', face: 's', awake: true },
      { who: 'commuter', x: 28, z: 11.4, id: 'stood' }, { who: 'gus', x: 9.5, z: 22.6, id: 'gus', face: 'e' }, { who: 'cuckoo', x: 26.8, z: 20.6, id: 'cuckoo2', size: 0.34, face: 's', when: (f) => !!f.cuckood },
    ],
    exits: [{ x0: 22, z0: 19, x1: 25, z1: 19.75, to: 'lineside', x: 3.5, z: 20, face: 's' }, { x0: 1, z0: 9, x1: 2.1, z1: 13, to: 'sidings', x: 19.5, z: 26.4, face: 'n', when: (f) => !!f.tick }],
    danger: () => null,
  });
}
function works(): GameMap {
  const l = new Land(36, 64, 41);
  l.each((c, _x, z) => { c.h = z < 14 ? 3 : z < 30 ? 2 : z < 46 ? 1 : 0; });
  l.clear(17, 57, 6, 4.4, 'stone').road([[17, 57], [10, 53], [12, 47], [12, 44], [24, 41], [27, 36], [25, 31]], 2.6, 'stone', 0.7).clear(26, 53, 5, 3).road([[17, 56], [26, 53]], 1.8, 'path', 0.6).clear(12, 40, 4.6, 3).road([[12, 43], [12, 40]], 1.6, 'path', 0.6);
  l.road([[25, 28], [22, 24], [10, 24], [10, 19], [17, 14]], 2.6, 'stone', 0.7).clear(10, 21, 4.6, 3.6, 'stone').clear(28, 23, 4, 3).road([[22, 24], [28, 23]], 1.6, 'path', 0.6).road([[17, 13], [17, 10]], 3, 'stone').clear(17.5, 10.6, 5, 3, 'stone');
  stairs(l, 11, 13, 46, 47); stairs(l, 24, 26, 30, 31); stairs(l, 16, 18, 14, 15);
  for (const [x, z] of [[25, 49], [13, 36], [26, 19], [16, 7]]) l.rect(x, z, x + 2, z + 2, (c) => { c.tree = c.solid = false; c.kind = 'stone'; });
  return make('works', 'THE WORKS', l, {
    season: 'works', mood: 'works', music: 'works', ch: 3, still: THREE_, arena: 'works', houses: [],
    things: [
      { kind: 'fire', x: 9, z: 20, id: 'fire' }, { kind: 'chest', x: 28, z: 52, id: 'c_works1' }, { kind: 'chest', x: 11, z: 39, id: 'c_works2' }, { kind: 'chest', x: 30, z: 22, id: 'c_works3' },
      { kind: 'lamp', x: 14, z: 58 }, { kind: 'lamp', x: 20, z: 55 }, { kind: 'lamp', x: 15, z: 45 }, { kind: 'lamp', x: 23, z: 38 }, { kind: 'lamp', x: 20, z: 22 }, { kind: 'lamp', x: 14, z: 16 }, { kind: 'lamp', x: 20, z: 11 }, { kind: 'arch', x: 17, z: 8 }, { kind: 'cog', x: 11, z: 9, h: 3 }, { kind: 'cog', x: 24, z: 9, h: 3 },
      { kind: 'arch', x: 26, z: 50 }, { kind: 'arch', x: 14, z: 37 }, { kind: 'arch', x: 27, z: 20 }, { kind: 'bars', x: 11, z: 45, h: 3, id: 'wk_bars1', until: 'weights' }, { kind: 'bars', x: 24, z: 29, h: 3, id: 'wk_bars2', until: 'quarters' }, { kind: 'bars', x: 16, z: 13, h: 3, id: 'wk_bars3', until: 'cuckood' }, { kind: 'sign', x: 24, z: 53, id: 'sign_weights' }, { kind: 'sign', x: 16, z: 40, id: 'sign_theirs' }, { kind: 'sign', x: 30, z: 24, id: 'sign_cuckoo' },
      { kind: 'sign', x: 19, z: 53, id: 'sign_works' }, { kind: 'bench', x: 22, z: 58, id: 'bench_works' },
    ],
    npcs: [],
    exits: [{ x0: 16.3, z0: 7, x1: 18.7, z1: 8.3, to: 'tower', x: 15.5, z: 101.4, face: 'n', need: 'n' }, { x0: 14, z0: 60, x1: 21, z1: 62, to: 'lineside', x: 78, z: 21, face: 's' }, { x0: 25.3, z0: 49, x1: 27.7, z1: 50.3, to: 'weights', x: 11, z: 14.5, face: 'n', need: 'n' }, { x0: 13.3, z0: 36, x1: 15.7, z1: 37.3, to: 'theirs', x: 13, z: INSIDE_Z('theirs'), face: 'n', need: 'n' }, { x0: 26.3, z0: 19, x1: 28.7, z1: 20.3, to: 'cuckoos', x: 13, z: INSIDE_Z('cuckoos'), face: 'n', need: 'n' }],
    danger: (x, z) => (z > 54 || z < 17 || Math.hypot(x - 10, z - 21) < 5.4 || Math.hypot(x - 14.5, z - 38) < 3 || Math.hypot(x - 27.5, z - 21) < 3 ? null : z > 34 ? 'works' : 'high'),
  });
}
/** What drives it. They ought to be hanging up. */
function weights(): GameMap {
  const block = (id: string) => (x: number, z: number): Thing => ({ kind: 'block', x, z, id }), plate = (id: string) => (x: number, z: number): Thing => ({ kind: 'plate', x, z, id });
  const { l, things, npcs } = drawn([
    '                      ',
    '  WWWWWWWWWWWWWWWWWW  ',
    '  w....w....w..k..w   ',
    '  w.A..w.B..w..C..w   ',
    '  w....w....w.....w   ',
    '  w....w....w.....w   ',
    '  ww..www..wwww..ww   ',
    '  w...............w   ',
    '  w..1..w.....3...w   ',
    '  w.....w.2.......w   ',
    '  w.l.......w...l.w   ',
    '  w.........w.....w   ',
    '  w...............w   ',
    '  wwwwwwww..wwwwwww   ',
    '         _..__        ',
    '         ____         ',
    '         ____         ',
  ].map((s) => s.padEnd(22)), 'stone', { l: (x, z) => ({ kind: 'lamp', x, z }), k: (x, z) => ({ kind: 'chest', x, z, id: 'c_weights' }), A: plate('wt_a'), B: plate('wt_b'), C: plate('wt_c'), 1: block('wb_a'), 2: block('wb_b'), 3: block('wb_c') });
  return make('weights', 'THE WEIGHTS', l, { season: 'works', mood: 'works', music: 'works', ch: 3, still: THREE_, arena: 'works', houses: [], things, npcs, exits: [{ x0: 9, z0: 15.6, x1: 13, z1: 17, to: 'works', x: 26.5, z: 51.4, face: 's' }], danger: () => null });
}

// FOUR ------------------------------------------------------------------------------------------------------------------------
function back(): GameMap {
  const l = new Land(38, 88, 51);
  l.road([[18, 88], [18, 74], [14, 66], [20, 58], [20, 48], [14, 40], [18, 32], [18, 16]], 3.4, 'path', 2.6).clear(18, 80, 9, 5).clear(26, 66, 6, 4).road([[15, 66], [26, 66]], 1.6, 'path').clear(9, 52, 5, 4).road([[20, 52], [9, 52]], 1.6, 'path').clear(25, 39, 6, 4).clear(18, 33, 8, 4.4).road([[17, 24], [27, 24]], 1.6).clear(27, 24, 4, 3).clear(18, 12, 10, 6.6).road([[20, 62.6], [25, 62.6]], 2, 'path', 0.6);
  for (const [x, z] of [[22, 74], [9, 46], [25, 20], [28, 36]]) l.rect(x, z, x + 2, z + 2, (c) => { c.tree = c.solid = false; });
  const line: Npc[] = [[17.2, 70.5], [15.4, 67], [15.6, 62.6], [18.6, 58.4], [19.4, 54], [19.6, 49]].map(([x, z], i) => ({ who: (['idea', 'scribble', 'idea', 'commuter', 'idea', 'scribble'] as const)[i], x: x - 1.9, z, id: `wait${i}` }));
  return make('back', 'THE BACK OF THE QUEUE', l, {
    season: 'blank', mood: 'blank', music: 'back', ch: 4, houses: [{ x: 22, z: 58, w: 5, d: 3, h: 3, door: 2, wall: 'timber', colour: '#f4f2fa', roof: '#d8dae8', to: 'halfhouse' }], arena: 'blank', stop: [18.5, 82],
    things: [
      { kind: 'fire', x: 24, z: 38, id: 'fire' }, { kind: 'chest', x: 29, z: 65, id: 'c_back1' }, { kind: 'chest', x: 6, z: 51, id: 'c_back2' }, { kind: 'chest', x: 29, z: 23, id: 'c_back3' }, { kind: 'train', x: 14, z: 86 },
      { kind: 'pencil', x: 11, z: 77, h: 2 }, { kind: 'pencil', x: 25, z: 79, h: 2.6 }, { kind: 'papers', x: 12, z: 81, id: 'bk_papers3' }, { kind: 'papers', x: 29, z: 68, id: 'bk_papers1' }, { kind: 'pencil', x: 12, z: 48, h: 1.8 }, { kind: 'papers', x: 11, z: 54, id: 'bk_papers2' }, { kind: 'pencil', x: 23, z: 29, h: 2.2 }, { kind: 'papers', x: 12, z: 10 }, { kind: 'papers', x: 25, z: 11 }, { kind: 'papers', x: 23, z: 7 }, { kind: 'papers', x: 11, z: 14 },
      { kind: 'arch', x: 23, z: 75 }, { kind: 'arch', x: 10, z: 47 }, { kind: 'arch', x: 26, z: 21 }, { kind: 'arch', x: 29, z: 37 }, { kind: 'bars', x: 6, z: 34, h: 25, id: 'bk_bars4', until: 'rhymed', colour: '#ff9a4a' }, { kind: 'bars', x: 11, z: 72, h: 14, id: 'bk_bars1', until: 'dots', colour: '#a8b4e0' }, { kind: 'bars', x: 12, z: 45, h: 14, id: 'bk_bars2', until: 'redpen', colour: '#e04048' }, { kind: 'bars', x: 10, z: 19, h: 15, id: 'bk_bars3', until: 'inks', colour: '#a8b4e0' }, { kind: 'sign', x: 20, z: 74, id: 'sign_dots' }, { kind: 'sign', x: 13, z: 48, id: 'sign_red' },
      { kind: 'post', x: 18, z: 29, id: 'list' }, { kind: 'post', x: 21, z: 81, id: 'home' },
    ],
    npcs: [...line, { who: 'idea', x: 21.6, z: 52.4, id: 'grand1', when: (f) => !f.caked }, { who: 'grandson', x: 21.6, z: 52.4, id: 'grand2', when: (f) => !!f.caked && !f.next }, ...([['rivet', 22.6, 39.4], ['cull', 26.6, 39.2], ['tock', 23.4, 37.4], ['pip', 26, 40.8]] as const).map(([who, x, z]): Npc => ({ who, x, z, id: `z_${who}`, face: x < 24 ? 'e' : 'w', when: (f) => !!f.alone && !f.together })), { who: 'idea', x: 26.4, z: 64.8, id: 'shopidea' }, { who: 'backlog', x: 18, z: 10, id: 'backlog', when: (f) => !f.backlog }],
    exits: [{ x0: 13, z0: 4, x1: 23, z1: 6, to: 'desk', x: 15.5, z: 25, face: 'n' }, { x0: 22.3, z0: 74, x1: 24.7, z1: 75.3, to: 'dots', x: 14, z: 15.5, face: 'n', need: 'n' }, { x0: 9.3, z0: 46, x1: 11.7, z1: 47.3, to: 'markbook', x: 12, z: 15.5, face: 'n', need: 'n' }, { x0: 25.3, z0: 20, x1: 27.7, z1: 21.3, to: 'drafts', x: 11, z: 27.5, face: 'n', need: 'n' }, { x0: 28.3, z0: 36, x1: 30.7, z1: 37.3, to: 'verse', x: 14, z: 18.5, face: 'n', need: 'n' }],
    danger: (x, z, f) => (z > 73 || z < 36 || Math.hypot(x - 25, z - 39) < 6 || f.backlog || Math.hypot(x - 27, z - 65) < 5 ? null : z > 55 ? 'white' : 'whiter'),
  });
}

/** A page out of somebody's puzzle book. It's the only bit that's been numbered. */
function dots(): GameMap {
  const dot = (id: string, colour: string) => (x: number, z: number): Thing => ({ kind: 'switch', x, z, id, colour });
  const { l, things, npcs } = drawn([
    '                              ',
    '   ########################   ',
    '   #,,,,,,,,,,,,,,,,,,,,,,#   ',
    '   #,,,,,,,,,,p,,,,,,,,c,,#   ',
    '   #,,,,,,,,,,,,,,,,,,,,,,#   ',
    '   #,,,,,,4,,,,,,,,,,,,,,,#   ',
    '   #,,,,,,,,,,,5,,,,,,,,,,#   ',
    '   #,,3,,,,,,,,,,,,,,,,,,,#   ',
    '   #,,,,,,,,,,,,,,,,,,,,,,#   ',
    '   #,,,,,,,,,,,,,,,6,,,,,,#   ',
    '   #,,,,,,,,,,,,,,,,,,,,q,#   ',
    '   #,,,2,,,,,,,,,,,,,,,,,,#   ',
    '   #,,,,,,,,,,,,,,,,,,,,,,#   ',
    '   #,,,,,,,,1,,,,s,,,,,,,,#   ',
    '   #########,,,,###########   ',
    '            ,,,,              ',
    '            ,,,,              ',
    '            ,,,,              ',
  ], 'path', { 1: dot('dot_1', '#6a74a0'), 2: dot('dot_2', '#6a74a0'), 3: dot('dot_3', '#6a74a0'), 4: dot('dot_4', '#6a74a0'), 5: dot('dot_5', '#6a74a0'), 6: dot('dot_6', '#6a74a0'),
    p: (x, z) => ({ kind: 'pencil', x, z, h: 2.4 }), q: (x, z) => ({ kind: 'papers', x, z, id: 'dt_papers' }), c: (x, z) => ({ kind: 'chest', x, z, id: 'c_dots' }), s: (x, z) => ({ kind: 'sign', x, z, id: 'sign_join' }) });
  return make('dots', 'JOIN THE DOTS', l, { season: 'blank', mood: 'blank', music: 'back', ch: 4, houses: [], arena: 'blank', things, npcs, exits: [{ x0: 12, z0: 16.8, x1: 16, z1: 18, to: 'back', x: 23.5, z: 76.4, face: 's' }], danger: () => null });
}
/** Where the marking's done. */
function markbook(): GameMap {
  const { l, things, npcs } = drawn([
    '                          ',
    '   ####################   ',
    '   #,,,,,,,,,,,,,,,,,,#   ',
    '   #,,a,,,,,,,,,,,,b,,#   ',
    '   #,,,,,,,,,,,,,,,,,,#   ',
    '   #,,,,,,,,,,,,,,,,,,#   ',
    '   #,,,,,,,,,,,,,,,,,,#   ',
    '   #,p,,,,,,,,,,,,,,p,#   ',
    '   #,,,,,,,,,,,,,,,,,,#   ',
    '   #,,,,,,,,,,,,,,,,,,#   ',
    '   #,,d,,,,,,,,,,,,e,,#   ',
    '   #,,,,,,,,,,,,,,,,,,#   ',
    '   #,,,,,,,,,,,,,,,,,,#   ',
    '   #######,,,,,########   ',
    '          ,,,,,           ',
    '          ,,,,,           ',
    '          ,,,,,           ',
    '          ,,,,,           ',
  ], 'path', { a: (x, z) => ({ kind: 'papers', x, z, id: 'mk_a' }), b: (x, z) => ({ kind: 'papers', x, z, id: 'mk_b' }), d: (x, z) => ({ kind: 'papers', x, z, id: 'mk_c' }), e: (x, z) => ({ kind: 'desk', x, z, id: 'mk_desk' }), p: (x, z) => ({ kind: 'pencil', x, z, h: 3 }) });
  return make('markbook', 'THE MARKING', l, { season: 'blank', mood: 'blank', music: 'back', ch: 4, houses: [], arena: 'blank', things,
    npcs: [...npcs, { who: 'redpen', x: 12.5, z: 6, id: 'redpen', awake: true, size: 0.75, when: (f) => !f.redpen }, { who: 'idea', x: 7, z: 8.6, id: 'marked1' }, { who: 'idea', x: 18, z: 8.6, id: 'marked2' }],
    exits: [{ x0: 10, z0: 16.8, x1: 15, z1: 18, to: 'back', x: 10.5, z: 48.4, face: 's' }], danger: () => null });
}
/** Everybody he nearly was. He goes through here by himself. */
function drafts(): GameMap {
  const block = (id: string) => (x: number, z: number): Thing => ({ kind: 'block', x, z, id, colour: '#5a5490' }), plate = (id: string) => (x: number, z: number): Thing => ({ kind: 'plate', x, z, id, colour: '#8a80e0' });
  const { l, things, npcs } = drawn([
    '                      ',
    '   ################   ',
    '   #,,,,,,,,,,,,,,#   ',
    '   #,,,,,,n,,,,,,,#   ',
    '   #,,,,,,,,,,,,,,#   ',
    '   #,,,,,,,,,,,,,,#   ',
    '   #,,,,,,,,,,,,,,#   ',
    '   #######,,,######   ',
    '         #,,,#        ',
    '   #######,,,######   ',
    '   #,,,,,,,,,,,,,,#   ',
    '   #,,A,,,,,,,,B,,#   ',
    '   #,,,,,,,,,,,,,,#   ',
    '   ####,,,,,,,,####   ',
    '   #,,,,,,,,,,,,,,#   ',
    '   #,,,,1,,,,2,,,,#   ',
    '   #,,,,,,,,,,,,,,#   ',
    '   #######,,,######   ',
    '         #,,,#        ',
    '         #,,,#        ',
    '   #######,,,######   ',
    '   #,,,,,,,,,,,,,,#   ',
    '   #,p,,,,,,,,,,p,#   ',
    '   #,,,,,,,,,,,,,,#   ',
    '   #,,,,,,,,,,,,,,#   ',
    '   #######,,,######   ',
    '          ,,,         ',
    '          ,,,         ',
    '          ,,,         ',
    '          ,,,         ',
  ], 'path', { n: (x, z) => ({ kind: 'papers', x, z, id: 'envelope' }), A: plate('ink_a'), B: plate('ink_b'), 1: block('iw_a'), 2: block('iw_b'), p: (x, z) => ({ kind: 'pencil', x, z, h: 2.6 }) });
  return make('drafts', 'EARLIER GOES', l, { season: 'blank', mood: 'blank', music: 'desk', ch: 4, houses: [], arena: 'blank', things,
    npcs: [...npcs, { who: 'drafta', x: 6.5, z: 22.6, id: 'drafta', face: 'e' }, { who: 'draftb', x: 15.6, z: 22.6, id: 'draftb', face: 'w' }, { who: 'draftc', x: 17.4, z: 14.6, id: 'draftc', face: 'w' }],
    exits: [{ x0: 10, z0: 28.8, x1: 13, z1: 30, to: 'back', x: 26.5, z: 22.4, face: 's' }], danger: () => null });
}

// FIVE ------------------------------------------------------------------------------------------------------------------------
function desk(): GameMap {
  const l = new Land(32, 30, 61);
  l.clear(16, 15, 13, 12).road([[16, 15], [16, 30]], 4);
  l.each((c) => { if (c.tree) c.bare = true; c.tree = false; }).clear(16, 9, 6, 3.4, 'path').rect(22, 17, 24, 20, (c) => { c.solid = false; });
  return make('desk', 'THE DESK', l, {
    season: 'blank', mood: 'desk', music: 'desk', ch: 4, houses: [], arena: 'desk',
    things: [
      { kind: 'lamp', x: 8, z: 7 }, { kind: 'lamp', x: 23, z: 7 }, { kind: 'pencil', x: 6, z: 11, h: 3 }, { kind: 'pencil', x: 25, z: 10, h: 2.4 }, { kind: 'pencil', x: 27, z: 14, h: 3.2 }, { kind: 'papers', x: 5, z: 15 }, { kind: 'papers', x: 10, z: 5 }, { kind: 'papers', x: 22, z: 4 }, { kind: 'papers', x: 26, z: 18 },
      { kind: 'arch', x: 6, z: 18 }, { kind: 'bars', x: 1, z: 15, h: 30, id: 'dk_bars', until: 'watered', colour: '#e8b040' }, { kind: 'arch', x: 23, z: 18 }, { kind: 'bars', x: 22, z: 19, h: 3, id: 'dk_bars2', until: 'folder', colour: '#5ab04a' }, { kind: 'sign', x: 9, z: 20, id: 'sign_drawer' }, { kind: 'papers', x: 25, z: 19, id: 'dk_papers' }, { kind: 'phone', x: 26, z: 17, id: 'dk_phone' }, { kind: 'fire', x: 21, z: 22, id: 'fire' }, { kind: 'cup', x: 16, z: 8, when: (f) => !!f.commaed },
    ],
    npcs: [{ who: 'next', x: 16, z: 9, id: 'next', when: (f) => !f.next, awake: true }],
    exits: [{ x0: 10, z0: 27, x1: 21, z1: 29, to: 'back', x: 18, z: 8, face: 's' }, { x0: 5.3, z0: 17.3, x1: 7.7, z1: 18.3, to: 'leads', x: 18, z: 73, face: 'n', need: 'n' }, { x0: 22.3, z0: 17.3, x1: 24.7, z1: 18.3, to: 'shelf', x: 22, z: 65, face: 'n', need: 'n' }],
    danger: () => null,
  });
}
/** Down the side of it. Everything that was going to come in useful. */
function drawer(): GameMap {
  const lock = (id: string, colour: string) => (x: number, z: number): Thing => ({ kind: 'switch', x, z, id, colour });
  const { l, things, npcs } = drawn([
    '                            ',
    '  WWWWWWWWWWWWWWWWWWWWWWWW  ',
    '  W______________________W  ',
    '  W___a______f_______b___W  ',
    '  W______________________W  ',
    '  W______________________W  ',
    '  W______________________W  ',
    '  wwwwwwwwwX__wwwwwwwwwwww  ',
    '  W______________________W  ',
    '  W__l________________l__W  ',
    '  W_____s________________W  ',
    '  W___g___k___h___r___t__W  ',
    '  W______________________W  ',
    '  W__c________________d__W  ',
    '  W______________________W  ',
    '  W___________________e__W  ',
    '  W_o____________________W  ',
    '  W______________________W  ',
    '  wwwwwwwww_____wwwwwwwwww  ',
    '           _____            ',
    '           _____            ',
    '           _____            ',
    '           _____            ',
  ], 'floor', { l: (x, z) => ({ kind: 'lamp', x, z }), X: (x, z) => ({ kind: 'bars', x, z, h: 3, id: 'dw_bars', until: 'lock', colour: '#e8b040' }), s: (x, z) => ({ kind: 'sign', x, z, id: 'sign_lock' }),
    g: lock('lk_hill', '#5ab04a'), k: lock('lk_ground', '#d08a3a'), h: lock('lk_hat', '#e85060'), r: lock('lk_river', '#2a5ac0'), t: lock('lk_sky', '#a0d8ff'),
    a: (x, z) => ({ kind: 'chest', x, z, id: 'c_drawer' }), b: (x, z) => ({ kind: 'papers', x, z, id: 'dw_bills' }), f: (x, z) => ({ kind: 'papers', x, z, id: 'folder' }),
    c: (x, z) => ({ kind: 'sack', x, z, id: 'dw_bands' }), d: (x, z) => ({ kind: 'trunk', x, z, id: 'dw_tin' }), e: (x, z) => ({ kind: 'jar', x, z, id: 'dw_jar' }), o: (x, z) => ({ kind: 'crate', x, z, id: 'dw_crate' }) });
  return make('drawer', 'THE BOTTOM DRAWER', l, { season: 'home', mood: 'desk', music: 'desk', ch: 4, houses: [], arena: 'desk', things,
    npcs: [...npcs, { who: 'stapler', x: 13, z: 5.4, id: 'stapler', awake: true, size: 0.6, when: (f) => !f.stapled }],
    exits: [{ x0: 11, z0: 21.8, x1: 16, z1: 23, to: 'leads', x: 13, z: 2.8, face: 's' }], danger: () => null });
}

// SIX -------------------------------------------------------------------------------------------------------------------------
/** Down the hole. It's all planks, and a long way to the bottom. */
function chutes(): GameMap {
  const { l, things, npcs } = drawn([
    '                   ____                   ',
    '                   ____                   ',
    '         _______________________          ',
    '         _______________________          ',
    '         ___        ___      ___          ',
    '         ___        ___      ___          ',
    '         ___      _______    ___          ',
    '         _b_      __2____    _l_          ',
    '         ___      _______    ___          ',
    '         ___                 ___          ',
    '         ________    ___________          ',
    '         _______1    _____k_____          ',
    '         ________    ____    _____        ',
    '            ___      ___     __3__        ',
    '            ___      ___     _____        ',
    '            ___      ___                  ',
    '         ___l_____________                ',
    '         _________________                ',
    '         _________________                ',
    '                 ___                      ',
    '       _______   ___                      ',
    '       _n_f_k_____l_                      ',
    '       ___________                        ',
    '       _______                            ',
  ], 'floor', {
    b: (x, z) => ({ kind: 'sack', x, z, id: 'ch_sack2' }), k: (x, z) => ({ kind: 'crate', x, z, id: z > 15 ? 'ch_crate2' : undefined }), l: (x, z) => ({ kind: 'lamp', x, z }), f: (x, z) => ({ kind: 'fire', x, z, id: 'fire' }), n: (x, z) => ({ kind: 'sign', x, z, id: 'sign_chutes' }),
    1: (x, z) => ({ kind: 'chest', x, z, id: 'c_chutes1' }), 2: (x, z) => ({ kind: 'chest', x, z, id: 'c_chutes2' }), 3: (x, z) => ({ kind: 'chest', x, z, id: 'c_chutes3' }),
  });
  return make('chutes', 'THE CHUTES', l, { season: 'works', mood: 'works', music: 'post', ch: 6, arena: 'chutes', houses: [], things, npcs, exits: [{ x0: 18.6, z0: 0, x1: 23.4, z1: 0.9, to: 'round', x: 10, z: 71, face: 'n' }], danger: (_x, z) => (z > 19 ? null : 'post') });
}
/** Everything that comes in goes out. */
function sorting(): GameMap {
  const block = (id: string) => (x: number, z: number): Thing => ({ kind: 'block', x, z, id, colour: '#c08a50' }), plate = (id: string) => (x: number, z: number): Thing => ({ kind: 'plate', x, z, id, colour: '#f0706a' }), hole = (id: string) => (x: number, z: number): Thing => ({ kind: 'switch', x, z, id, colour: '#e0605a' });
  const { l, things, npcs } = drawn([
    '                                    ',
    '   WWWWWWWWWWWWWWWWWWWWWWWWWWWWWWW  ',
    '   W_______________________h_____W  ',
    '   W_v_________________________v_W  ',
    '   W_____________________________W  ',
    '   W_____________________________W  ',
    '   W_____________________________W  ',
    '   W_____________________________W  ',
    '   W_____________________________W  ',
    '   W_____________________________W  ',
    '   wwwwwwwwwwww______wwwwwwwwwwwww  ',
    '   w_____________________________w  ',
    '   w_l______1_____2_____3______r_w  ',
    '   w________________________________',
    '   w________4_____5_____6______g____',
    '   w_____________________________w  ',
    '   wwwwwwwwwwww______wwwwwwwwwwwww  ',
    '   w_____________________________w  ',
    '   w___A________B____________C___w  ',
    '   w_____________________________w  ',
    '   w__x___xx____x_____xx______x__w  ',
    '   w__a__________b__________c____w  ',
    '   w_____________________________w  ',
    '   w______x____________x_________w  ',
    '   w__________m__________________w  ',
    '   wwwwwwwwwwww______wwwwwwwwwwwww  ',
    '   w_____________________________w  ',
    '   w_s_j_t______p______o____f__k_w  ',
    '   w_____________________________w  ',
    '   w_____________________________w  ',
    '   wwwwwwwwwwwww____wwwwwwwwwwwwww  ',
    '                ____                ',
    '                ____                ',
  ], 'floor', {
    h: (x, z) => ({ kind: 'hatch', x, z, id: 'hatch' }), v: (x, z) => ({ kind: 'lamp', x, z }), l: (x, z) => ({ kind: 'lamp', x, z }), r: (x, z) => ({ kind: 'press', x, z, id: 'so_press' }), g: (x, z) => ({ kind: 'sign', x, z, id: 'sign_pigeon' }), m: (x, z) => ({ kind: 'sign', x, z, id: 'sign_scales' }), x: (x, z) => ({ kind: 'crate', x, z }),
    s: (x, z) => ({ kind: 'sack', x, z, id: 'so_sack' }), t: (x, z) => ({ kind: 'table', x, z, id: 'so_table' }), p: (x, z) => ({ kind: 'postbox', x, z, id: 'box_sorting' }), o: (x, z) => ({ kind: 'honesty', x, z, id: 'counter6' }), f: (x, z) => ({ kind: 'fire', x, z, id: 'fire' }), k: (x, z) => ({ kind: 'chest', x, z, id: 'c_sorting' }), j: (x, z) => ({ kind: 'jar', x, z, id: 'so_jar' }),
    A: plate('pc_a'), B: plate('pc_b'), C: plate('pc_c'), a: block('pb_a'), b: block('pb_b'), c: block('pb_c'), 1: hole('ph_a'), 2: hole('ph_b'), 3: hole('ph_c'), 4: hole('ph_d'), 5: hole('ph_e'), 6: hole('ph_f'),
  });
  things.push({ kind: 'bars', x: 15, z: 16, h: 6, id: 'so_bars1', until: 'parcels', colour: '#b8484a' }, { kind: 'bars', x: 15, z: 10, h: 6, id: 'so_bars2', until: 'chain', colour: '#b8484a' }, { kind: 'bars', x: 33, z: 13, h: 2, id: 'so_bars3', until: 'pigeon', colour: '#6a6f88' }, { kind: 'bars', x: 33, z: 14, h: 2, id: 'so_bars4', until: 'pigeon', colour: '#6a6f88' });
  return make('sorting', 'THE SORTING OFFICE', l, { season: 'home', mood: 'works', music: 'post', ch: 6, arena: 'office', houses: [], things, npcs: [...npcs, { who: 'franker', x: 17, z: 5, id: 'franker', face: 's' }], exits: [{ x0: 15.6, z0: 32, x1: 20.4, z1: 33, to: 'round', x: 20, z: 2.8, face: 's' }, { x0: 34.9, z0: 13, x1: 36, z1: 15, to: 'lastpost', x: 18, z: 65, face: 'n' }], danger: () => null });
}

// SEVEN -----------------------------------------------------------------------------------------------------------------------
/** Shelves, wherever there's an `r`: as long as they go on for. */
export function racked(rows: readonly string[], l: Land, things: Thing[]): void {
  rows.forEach((row, z) => { for (const m of row.matchAll(/r+/g)) { const n = m[0].length; for (let i = 0; i < n; i++) l.at(m.index + i, z)!.solid = true; things.push({ kind: 'rack', x: m.index, z, h: n }); } });
}
export const lampAt: Key[string] = (x, z) => ({ kind: 'lamp', x, z });
const LOST = [
    '                ____                ',
    '   WWWWWWWWWWWWW____WWWWWWWWWWWWW   ',
    '   W_R___R____________R___R_____W   ',
    '   W_________l__________________W   ',
    '   W__________________l_________W   ',
    '   W____________________________W   ',
    '   W____________________________W   ',
    '   W_u____C_________1__2__3__4__W   ',
    '   W____________________________W   ',
    '   w_____________s______________w   ',
    '   w____________________________w   ',
    '   w_m______________5__6__7__8__w   ',
    '   w____________________________w   ',
    '   w____________________________w   ',
    '   w_t_______________l__________w   ',
    '   w____f___j___________p____k__w   ',
    '   w____________________________w   ',
    '   w____________________________w   ',
    '   wwwwwwwwwwwww____wwwwwwwwwwwww   ',
    '                ____                ',
    '                ____                ',
];
/** Everything anybody ever put down for a minute. */
function lost(): GameMap {
  const sock = (id: string) => (x: number, z: number): Thing => ({ kind: 'drawer', x, z, id, colour: '#c89868' });
  const { l, things, npcs } = drawn(LOST, 'floor', {
    l: lampAt, R: (x, z) => ({ kind: 'rack', x, z, h: 4 }), C: (x, z) => ({ kind: 'counter', x, z, id: 'lo_counter' }), s: (x, z) => ({ kind: 'sign', x, z, id: 'sign_lost' }), u: (x, z) => ({ kind: 'brollies', x, z, id: 'lo_brollies' }), t: (x, z) => ({ kind: 'trunk', x, z, id: 'lp_trunk' }), f: (x, z) => ({ kind: 'fire', x, z, id: 'fire' }),
    j: (x, z) => ({ kind: 'jar', x, z, id: 'lo_marbles' }), p: (x, z) => ({ kind: 'postbox', x, z, id: 'box_lost' }), k: (x, z) => ({ kind: 'chest', x, z, id: 'c_lost' }), m: (x, z) => ({ kind: 'sack', x, z, id: 'lp_sack' }),
    1: sock('sk_whale1'), 2: sock('sk_hole2'), 3: sock('sk_xmas1'), 4: sock('sk_wed1'), 5: sock('sk_wed2'), 6: sock('sk_whale2'), 7: sock('sk_hole1'), 8: sock('sk_xmas2'),
  });
  things.push({ kind: 'bars', x: 16, z: 1, h: 4, id: 'lo_bars', until: 'socks', colour: '#c89040' });
  return make('lost', 'LOST PROPERTY', l, { season: 'home', mood: 'home', music: 'lost', ch: 7, arena: 'stacks', houses: [], things, danger: () => null,
    npcs: [...npcs, { who: 'misslay', x: 11.5, z: 6.2, id: 'misslay', face: 's', over: 1.6 }],
    exits: [{ x0: 15.6, z0: 0, x1: 20.4, z1: 0.8, to: 'brollies', x: 19, z: 71, face: 'n' }, { x0: 15.6, z0: 20, x1: 20.4, z1: 21, to: 'sorting', x: 27.5, z: 4, face: 's' }] });
}
const STACKS = [
    '                ____                ',
    '   WWWWWWWWWWWWW____WWWWWWWWWWWWW   ',
    '   W____________________________W   ',
    '   w__f_____l___________6___e___w   ',
    '   w________________________________',
    '   w________________________________',
    '   wrrrrrrrrrrrr___rrrrrrrrrrrrrw   ',
    '   w____________________________w   ',
    '   w__5_____________________4___w   ',
    '   w____________________________w   ',
    '   wl____rrr__________rrr______lw   ',
    '   w____________________________w   ',
    '   w____________________________w   ',
    '   wr___rrrrrrr___rrrrrrr___rrrrw   ',
    '   w________r__________r________w   ',
    '   w______1_r__________r__3_____w   ',
    '   w________r_rr_______r________w   ',
    '   w__rrr___r__________r____B___w   ',
    '   w________r__________r________w   ',
    '   w________r____A_____r________w   ',
    '   w____rrr_r__________r_rrr____w   ',
    '   w________r______rr__r________w   ',
    '   w_c______r__2_______r______d_w   ',
    '   w________r__________r________w   ',
    '   wr___rrrrrrr___rrrrrrr___rrrrw   ',
    '   w____________________________w   ',
    '   w____________________________w   ',
    '   w____________________________w   ',
    '   w__l_____s_________Y______l__w   ',
    '   w____________________________w   ',
    '   w____________________________w   ',
    '   wwwwwwwwwwwww____wwwwwwwwwwwww   ',
    '                ____                ',
    '                ____                ',
];
/** Shelves that roll. One handle, and one way opens, and another shuts. */
function stacks(): GameMap {
  const crank = (id: string, colour: string) => (x: number, z: number): Thing => ({ kind: 'switch', x, z, id, colour }), RED = '#e8505a', BLUE = '#4a90e8', GOLD = '#f0c040';
  const { l, things, npcs } = drawn(STACKS, 'floor', {
    l: lampAt, A: crank('cr_red', RED), B: crank('cr_blue', BLUE), Y: crank('cr_yellow', GOLD), s: (x, z) => ({ kind: 'sign', x, z, id: 'sign_stacks' }), f: (x, z) => ({ kind: 'fire', x, z, id: 'fire' }),
    c: (x, z) => ({ kind: 'chest', x, z, id: 'c_stacks1' }), d: (x, z) => ({ kind: 'chest', x, z, id: 'c_stacks2' }), e: (x, z) => ({ kind: 'chest', x, z, id: 'c_stacks3' }),
    1: (x, z) => ({ kind: 'crate', x, z, id: 'st_temper' }), 2: (x, z) => ({ kind: 'jar', x, z, id: 'st_voice' }), 3: (x, z) => ({ kind: 'papers', x, z, id: 'st_plot' }), 4: (x, z) => ({ kind: 'sack', x, z, id: 'st_weekend' }), 5: (x, z) => ({ kind: 'trunk', x, z, id: 'st_train' }), 6: (x, z) => ({ kind: 'jar', x, z, id: 'st_touch' }),
  });
  racked(STACKS, l, things);
  const roll = (id: string, x: number, z: number, until: string, colour: string): Thing => ({ kind: 'roller', x, z, h: 3, id, until, colour });
  things.push(roll('ro_a', 5, 24, 'on:cr_blue', BLUE), roll('ro_b', 15, 24, 'on:cr_yellow', GOLD), roll('ro_c', 25, 24, 'on:cr_red', RED), roll('ro_d', 5, 13, 'on:cr_red', RED), roll('ro_e', 15, 13, '!on:cr_yellow', GOLD), roll('ro_f', 25, 13, '!on:cr_red', RED), roll('ro_g', 16, 6, '!on:cr_blue', BLUE));
  things.push({ kind: 'bars', x: 16, z: 1, h: 4, id: 'st_bars', until: 'temper', colour: '#e8505a' }, { kind: 'sign', x: 29, z: 3, id: 'sign_marbles' });
  return make('stacks', 'THE STACKS', l, { season: 'home', mood: 'home', music: 'stacks', ch: 7, arena: 'stacks', calm: 2.2, houses: [], things, danger: (_x, z) => (z > 24 || z < 7 ? null : 'stacks'),
    npcs: [...npcs, { who: 'bill', x: 20.6, z: 17.6, id: 'bill', face: 's', when: (f) => !f.culled }],
    exits: [{ x0: 15.6, z0: 0, x1: 20.4, z1: 0.8, to: 'gallery', x: 15.5, z: 78.4, face: 'n' }, { x0: 15.6, z0: 33, x1: 20.4, z1: 34, to: 'brollies', x: 18, z: 2.8, face: 's' }, { x0: 34.2, z0: 4, x1: 36, z1: 6, to: 'marbles', x: 9, z: 22.4, face: 'n' }] });
}
const COUNT = [
    '                              ',
    '   WWWWWWWWWWWWWWWWWWWWWWWW   ',
    '   W_______________v______W   ',
    '   Wrrrr______________rrrrW   ',
    '   W______________________W   ',
    '   W______________________W   ',
    '   Wrrrr______________rrrrW   ',
    '   W______________________W   ',
    '   w______________________w   ',
    '   wrrrr______________rrrrw   ',
    '   w______________________w   ',
    '   w______________________w   ',
    '   wrrrr______________rrrrw   ',
    '   w______________________w   ',
    '   w______________________w   ',
    '   w_q__l____________l____w   ',
    '   w____________________k_w   ',
    '   w______________________w   ',
    '   w______________________w   ',
    '   w______________________w   ',
    '   wwwwwwwwww____wwwwwwwwww   ',
    '             ____             ',
    '             ____             ',
    '                              ',
];
/** It's got to come out even. */
function count(): GameMap {
  const { l, things, npcs } = drawn(COUNT, 'floor', { l: lampAt, q: (x, z) => ({ kind: 'papers', x, z, id: 'ct_ledger' }), k: (x, z) => ({ kind: 'chest', x, z, id: 'c_count' }), v: (x, z) => ({ kind: 'hatch', x, z, id: 'lift' }) });
  racked(COUNT, l, things);
  things.push({ kind: 'sign', x: 10, z: 17, id: 'sign_count' }, { kind: 'sign', x: 8, z: 10, id: 'sign_cull', when: (f) => !!f.culled && !f.redrawn });
  return make('count', 'THE COUNTING ROOM', l, { season: 'home', mood: 'desk', music: 'stacks', ch: 7, arena: 'stacks', houses: [], things, npcs: [...npcs, { who: 'audit', x: 15, z: 5, id: 'audit', face: 's' }, { who: 'bill', x: 6.4, z: 10.9, id: 'bill7', face: 's', when: (f) => !!f.culled && !f.redrawn }], danger: () => null,
    exits: [{ x0: 12.6, z0: 22, x1: 17.4, z1: 23, to: 'gallery', x: 15.5, z: 7.8, face: 's' }] });
}

// EIGHT -----------------------------------------------------------------------------------------------------------------------
const OVERFLOW = [
    '                                            ',
    ' WWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWW ',
    ' W........................................W ',
    ' W........................................W ',
    ' W........................................W ',
    ' W.............wwwww....wwwww.............W ',
    ' W........l.........,,,,.........l........W ',
    ' W..................,,,,..................W ',
    ' Wj........1..2..3..,,,,..4..5..s.........W ',
    ' w..................,,,,..................w ',
    ' w..................,,,,..................w ',
    ' w..................,,,,..................w ',
    ' w..................,,,,..................w ',
    ' w..................,,,,..................w ',
    ' w.................l,,,,..................w ',
    ' w..................,,,,..................w ',
    ' w,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,p,,w ',
    ' w,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,w ',
    ' w,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,w ',
    ' w,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,w ',
    ' w.t.,,,,,..l............l............l...w ',
    ' w...,,,,,................................w ',
    ' w""",,,,,""""""""""""""""""""""""""""""""w ',
    ' w""",,,,,""""""""""""""""""""""""""""""""w ',
    ' w""",,,,,""""""g"""""""""""m"""f"""""""k"w ',
    ' w""",,,,,"""""""""""n""""""""""""""b"""""w ',
    ' w""",,,,,""""""""""""""""""""""""""""""""w ',
    ' w""""""""""""""""""""""""""""""""""""""""w ',
    ' wwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwww ',
    '                                            ',
];
/** The back of it. They've been here so long there's a bakery. */
function overflow(): GameMap {
  const bell = (id: string, colour: string) => (x: number, z: number): Thing => ({ kind: 'switch', x, z, id, colour });
  const { l, things, npcs } = drawn(OVERFLOW, 'stone', {
    l: lampAt, s: (x, z) => ({ kind: 'sign', x, z, id: 'sign_roll' }), t: (x, z) => ({ kind: 'hatch', x, z, id: 'lift8' }), f: (x, z) => ({ kind: 'fire', x, z, id: 'fire' }), m: (x, z) => ({ kind: 'marrow', x, z, id: 'ov_marrow' }), b: (x, z) => ({ kind: 'bench', x, z, id: 'ov_bench' }), k: (x, z) => ({ kind: 'chest', x, z, id: 'c_overflow' }),
    g: (x, z) => ({ kind: 'pot', x, z, id: 'ov_pot' }), n: (x, z) => ({ kind: 'canes', x, z, id: 'ov_canes' }), p: (x, z) => ({ kind: 'barrel', x, z, id: 'ov_barrel' }), j: (x, z) => ({ kind: 'plant', x, z, id: 'ov_plant' }),
    1: bell('bl_bert', '#e8505a'), 2: bell('bl_ogden', '#b070d8'), 3: bell('bl_tuppence', '#f0c040'), 4: bell('bl_maude', '#4a90e8'), 5: bell('bl_ida', '#5ab87a'),
  });
  things.push({ kind: 'bars', x: 20, z: 5, h: 4, id: 'ov_bars', until: 'rollcall', colour: '#c89040' }, { kind: 'ropes', x: 24, z: 15, h: 9 }, { kind: 'ropes', x: 9, z: 15, h: 10 }, { kind: 'ropes', x: 11, z: 21, h: 8 }, { kind: 'ropes', x: 26, z: 21, h: 11 }, { kind: 'stall', x: 35, z: 18, id: 'shop' });
  const there = (f: Flags) => !!f.overflow;
  return make('overflow', 'THE OVERFLOW', l, { season: 'gold', mood: 'dusk', music: 'muzak', ch: 8, things,
    houses: [
      { x: 15, z: 2, w: 14, d: 3, h: 5, door: 7, wall: 'stone', colour: '#a8a4c0', roof: '#4a4478', sign: 'NOW SERVING', id: 'door_hall' },
      { x: 4, z: 10, w: 6, d: 3, h: 3, door: 3, wall: 'timber', colour: '#f4e0d0', roof: '#a84a4a', sign: 'No. 40,116', to: 'berts' },
      { x: 34, z: 10, w: 6, d: 3, h: 3, door: 2.5, wall: 'timber', colour: '#dce8d8', roof: '#4a6a8a', sign: 'THE LONG WAIT', to: 'longwait' },
    ],
    npcs: [...npcs,
      { who: 'ogden', x: 13, z: 17.4, id: 'ogden', face: 's' }, { who: 'ida', x: 31, z: 17.2, id: 'ida', face: 'w' }, { who: 'tuppence', x: 19, z: 21.6, id: 'tuppence', face: 's', wander: true, size: 0.76, when: there }, { who: 'maude', x: 11.4, z: 13.8, id: 'maude', face: 's' }, { who: 'bert', x: 27.6, z: 11.6, id: 'bert', face: 's' },
      { who: 'revolving', x: 35.5, z: 3.4, id: 'revolving', awake: true, size: 0.72, when: (f: Flags) => !!f.stile && !f.revolved }, { who: 'des', x: 35.4, z: 17, id: 'des', face: 's', over: 1 },
    ],
    exits: [{ x0: 21, z0: 5, x1: 23, z1: 5.5, to: 'hedges', x: 19, z: 69, face: 'n', need: 'n' }], danger: () => null });
}
const SERVING = [
    '                                      ',
    '   WWWWWWWWWWWWWWWWWWWWWWWWWW         ',
    '   W:o:::o::::::::::o::::v::W         ',
    '   W::::::::::::::::::::::::W         ',
    '   W:::::::l:::::::::l::::::W         ',
    '   W::::::::::::::::::::::::W         ',
    '   W::C:::::::::::::::C:::::W         ',
    '   W::::::::::::::::::::::::W         ',
    '   w:::::::::::P::::::::::::w         ',
    '   w::::::::::::::::::::::::w         ',
    '   w::::::::::::::::::::::::w         ',
    '   w::::::::::::::::::::::::w         ',
    '   w::::::::::::::::::::::::w         ',
    '   w::::::::::::::::::::::::w         ',
    '   w::::::::::::::::::::::::w         ',
    '   w::::::::::::::::::::::::w         ',
    '   w::::::::::::::::::::::::w         ',
    '   w::::::::::::::::::::::::w         ',
    '   w::::::::::::::::::::::::w         ',
    '   w::::::::::::::::::::::::w         ',
    '   w:l::::::Q:::::::::::l:::w         ',
    '   w::::::::::::::::::::::::w         ',
    '   w:::::::::::::::::S::::::::::      ',
    '   wz::::::::::::T::::::::::::::      ',
    '   w::::::::::::::::::::::::::::      ',
    '   w::f:::x:::::::::e:::::::w         ',
    '   w::::::::::::::::::::::k:w         ',
    '   wwwwwwwwwww::::wwwwwwwwwww         ',
    '              ::::                    ',
    '              ::::                    ',
    '              ::::                    ',
];
/** The front of it. They're ever so good at it in here. */
function serving(): GameMap {
  const booth = (x: number, z: number): Thing => ({ kind: 'booth', x, z });
  const { l, things, npcs } = drawn(SERVING, 'tile', {
    l: lampAt, o: booth, v: (x, z) => ({ kind: 'hatch', x, z, id: 'farend' }), C: (x, z) => ({ kind: 'counter', x, z, id: x < 15 ? 'sv_counter' : 'sv_counter2' }), P: (x, z) => ({ kind: 'plate', x, z, id: 'window1', colour: '#ffd060' }), Q: (x, z) => ({ kind: 'block', x, z, id: 'pipstone', whose: 'pip', when: (f) => !!f.four && !f.again }),
    z: (x, z) => ({ kind: 'plant', x, z, id: 'sv_plant' }), f: (x, z) => ({ kind: 'fire', x, z, id: 'fire' }), x: (x, z) => ({ kind: 'postbox', x, z, id: 'box_serving' }), k: (x, z) => ({ kind: 'chest', x, z, id: 'c_serving' }), e: (x, z) => ({ kind: 'bench', x, z, id: 'sv_bench' }), T: (x, z) => ({ kind: 'takeone', x, z, id: 'takeone' }), S: (x, z) => ({ kind: 'sign', x, z, id: 'sign_serving' }),
  });
  things.push({ kind: 'ropes', x: 4, z: 18, h: 15 }, { kind: 'ropes', x: 12, z: 14, h: 16 }, { kind: 'ropes', x: 4, z: 10, h: 15 });
  // Everybody who's gone over. (`id`s for the ones you can have a look at)
  const stone = (who: FolkId, x: number, z: number, id?: string): Thing => ({ kind: 'statue', whose: who, x, z, id, when: (f) => !f.again });
  things.push(stone('agnes', 19, 7, 'sv_fenn'), stone('reed', 7, 11, 'sv_waltz'), stone('beryl', 8, 11), stone('salt', 14, 11), stone('joy', 23, 11, 'sv_joke'), stone('miles', 25, 15, 'sv_miles'), stone('bea', 22, 15), stone('norm', 16, 15, 'sv_book'), stone('nan', 9, 15), stone('percy', 6, 19, 'sv_yawn'), stone('hetty', 15, 19), stone('ollie', 22, 19), stone('brew', 24, 7));
  const wait = (f: Flags) => !!f.took && !f.four;
  return make('serving', 'THE TICKET HALL', l, { season: 'home', mood: 'home', music: 'muzak', ch: 8, arena: 'hall', houses: [], things, danger: () => null,
    shut: (x, _z, f) => x >= 27 && !f.stile,
    npcs: [...npcs, { who: 'board', x: 15.5, z: 4.4, id: 'board', face: 's', when: (f) => !f.again }, { who: 'board5', x: 15.5, z: 4.4, id: 'board', face: 's', when: (f) => !!f.again && !f.commaed }, { who: 'board0', x: 15.5, z: 4.4, id: 'board', face: 's', when: (f) => !!f.commaed }, { who: 'stile', x: 27.5, z: 23.5, id: 'stile', face: 's', when: (f) => !f.stile }, { who: 'pip', x: 12.5, z: 20.5, id: 'pip8', face: 's', up: 0.2, when: wait },
      ...(['orange', 'blue', 'green', 'pink'] as const).map((k): Npc => ({ who: `next_${k}`, x: 10.5, z: 21.4, id: 'next8', face: 's', when: (f) => !!f[`next_${k}`] && !!f.took && !f.came })),
      ...(['orange', 'blue', 'green', 'pink'] as const).map((k): Npc => ({ who: `next_${k}`, x: 13.8, z: 8.8, id: 'next8', face: 's', when: (f) => !!f[`next_${k}`] && !!f.boarded && !f.again }))],
    exits: [{ x0: 13.6, z0: 29.4, x1: 18.4, z1: 31, to: 'hedges', x: 19, z: 2.8, face: 's' }, { x0: 28.9, z0: 21, x1: 32, z1: 26, to: 'offices', x: 18, z: 63, face: 'n' }] });
}
const WINDOWS = [
    '                                  ',
    '   WWWWWWWWWWWWWWWWWWWWWWWWWWWW   ',
    '   Wo:::::::W:::::::gWo:::::::W   ',
    '   W::::::::W::::::::W::::::::W   ',
    '   W::::::::::l:::::::::::::::W   ',
    '   W:::::B::::::::::l:::6:::e:W   ',
    '   W::::::::W::::::::W::::::::W   ',
    '   www::::wwwwwwwwwwwwwww::wwww   ',
    '   wo:::::::wo:::::::wo:::::::w   ',
    '   w:::::::::::::::::w::::::::w   ',
    '   w::::::4::::::::::::::c::::w   ',
    '   w:l:::::::::::::2::::::::l:w   ',
    '   w::::::::w::::::::w::::::::w   ',
    '   wwww::wwwwww::::wwwwww::wwww   ',
    '   wo:::::::wo:::::::wo:::::::w   ',
    '   w::::::l:w:::::::::::::::::w   ',
    '   w::::::::w:5:::::::::::::::w   ',
    '   w:d::::::w:::::::l:::::::3:w   ',
    '   w::::::::w::::::::w::::::::w   ',
    '   www::::wwwwww::wwwwwww::wwww   ',
    '   wo:::::::wo:::::::wo:::::::w   ',
    '   w::::::::::::::::::::::::::w   ',
    '   w::::::::::::::::s::::::::::::',
    '   w:A::::::::::::::::::::::1::::',
    '   w::::::::wl:::::::w::::::::w   ',
    '   wwwwwwwwwwww::::wwwwwwwwwwww   ',
    '               ::::               ',
    '               ::::               ',
    '               ::::               ',
];
/** Nine hundred of them, and one way round. Every turnstile only goes the one way, till somebody turns it. */
function windows(): GameMap {
  const crank = (id: string, colour: string) => (x: number, z: number): Thing => ({ kind: 'switch', x, z, id, colour }), stile = (id: string, x: number, z: number, way: Thing['way'], by?: string): Thing => ({ kind: 'stile', x, z, id, way, turns: by && `on:${by}`, colour: by === 'wn_red' ? '#e8505a' : by ? '#4a90e8' : '#c8ccd8' });
  const { l, things, npcs } = drawn(WINDOWS, 'tile', {
    l: lampAt, o: (x, z) => ({ kind: 'booth', x, z }), A: crank('wn_red', '#e8505a'), B: crank('wn_blue', '#4a90e8'), s: (x, z) => ({ kind: 'sign', x, z, id: 'sign_windows' }), g: (x, z) => ({ kind: 'press', x, z, id: 'wn_files' }),
    c: (x, z) => ({ kind: 'chest', x, z, id: 'c_windows1' }), d: (x, z) => ({ kind: 'chest', x, z, id: 'c_windows2' }), e: (x, z) => ({ kind: 'chest', x, z, id: 'c_windows3' }),
    1: (x, z) => ({ kind: 'pot', x, z, id: 'wn_pot' }), 2: (x, z) => ({ kind: 'papers', x, z, id: 'wn_forms' }), 3: (x, z) => ({ kind: 'phone', x, z, id: 'wn_phone' }), 4: (x, z) => ({ kind: 'jar', x, z, id: 'wn_jar' }), 5: (x, z) => ({ kind: 'crate', x, z, id: 'wn_crate' }), 6: (x, z) => ({ kind: 'sack', x, z, id: 'wn_sack' }),
  });
  things.push(stile('sl_0', 12, 4, 'w'), stile('sl_1', 21, 4, 'w', 'wn_blue'), stile('sl_2', 21, 10, 'w'), stile('sl_3', 25, 7, 'n', 'wn_blue'), stile('sl_4', 7, 13, 's', 'wn_blue'), stile('sl_5', 25, 13, 'n', 'wn_red'), stile('sl_6', 16, 19, 's', 'wn_red'), stile('sl_7', 25, 19, 's'));
  things.push({ kind: 'bars', x: 4, z: 21, h: 26, id: 'wn_bars', until: 'fed', colour: '#e8e0c4' });
  return make('windows', 'WINDOWS 1 TO 999', l, { season: 'home', mood: 'works', music: 'windows', ch: 8, arena: 'hall', calm: 2.2, houses: [], things, danger: (x, z) => (z > 20 || (z < 7 && x > 12 && x < 21) ? null : 'windows'),
    npcs: [...npcs, { who: 'jobsworth', x: 17, z: 3, id: 'jobsworth', face: 's', size: 0.8 }],
    exits: [{ x0: 14.6, z0: 27.4, x1: 19.4, z1: 29, to: 'backstairs', x: 12.5, z: 7.8, face: 's' }, { x0: 32.1, z0: 22, x1: 34, z1: 24, to: 'canteen', x: 14, z: 18.4, face: 'n' }] });
}

// NINE ------------------------------------------------------------------------------------------------------------------------
/** The back of an envelope. There's a shopping list, and a stamp showing through, and somebody's had a game of noughts and crosses. */
function farend(): GameMap {
  const l = new Land(46, 42, 61);
  l.clear(20, 33, 16, 6.4).clear(11.5, 22.5, 7.6, 6).clear(35, 25, 7.4, 6.4).clear(23, 24, 9, 6).clear(23, 7.4, 18, 5.2).rect(17, 13, 29, 17, (c, x) => { c.tree = c.solid = x < 21 || x > 24; });
  // Where it's going. (It's been written on from the other side, and it's come through)
  l.road([[24, 31], [35, 31]], 1, 'path', 0.6).road([[24, 28.6], [39, 28.6]], 1, 'path', 0.6).road([[24, 26.2], [36, 26.2]], 1, 'path', 0.6).road([[24, 23.8], [30, 23.8]], 1, 'path', 0.6);
  for (const z of [5.6, 7.8, 10]) l.road(Array.from({ length: 12 }, (_, i): [number, number] => [8 + i * 2, z + (i % 2 ? 0.5 : -0.3)]), 0.8, 'path', 0.3);
  l.rect(9, 19, 13, 23, (c) => { c.kind = 'path'; c.bare = true; c.tree = c.solid = false; });
  l.rect(34, 4, 39, 10, (c) => { c.kind = 'stone'; c.solid = c.tree = false; c.bare = true; });
  // The flap
  l.rect(0, 0, 45, 1, (c, x) => { const way = x > 20 && x < 25; Object.assign(c, { kind: way ? 'path' : 'plank', h: way ? 0 : 2.2, tree: false, solid: !way, bare: true }); }).rect(21, 2, 24, 4, (c) => { c.solid = c.tree = false; });
  const O = (x: number, z: number): Thing => ({ kind: 'oxo', mark: 'nought', x, z }), X = (x: number, z: number): Thing => ({ kind: 'oxo', mark: 'cross', x, z });
  return make('farend', 'THE FAR END', l, { season: 'manila', mood: 'paper', music: 'farend', ch: 9, arena: 'paper', houses: [],
    things: [
      { kind: 'hatch', x: 9, z: 33, id: 'lift9' }, { kind: 'fire', x: 15, z: 33, id: 'fire' }, { kind: 'sign', x: 26, z: 33, id: 'sign_address' }, { kind: 'chest', x: 32, z: 35, id: 'c_farend1' }, { kind: 'phone', x: 20, z: 25, id: 'fe_phone' }, { kind: 'papers', x: 29, z: 36, id: 'fe_sum' }, { kind: 'plant', x: 34, z: 33, id: 'fe_flower' },
      { kind: 'oxo', x: 10, z: 20 }, O(10, 20), X(11, 20), X(10, 21), O(11, 21), X(10, 22), { kind: 'plate', x: 12, z: 22, id: 'ox_last', colour: '#8ea0f0' }, { kind: 'block', x: 15, z: 24, id: 'ox_o', mark: 'nought' }, { kind: 'pencil', x: 7, z: 18, h: 2.4 }, { kind: 'pencil', x: 16, z: 18, h: 1.8 }, { kind: 'sign', x: 8, z: 24, id: 'sign_oxo' },
      { kind: 'bars', x: 21, z: 15, h: 4, id: 'fe_bars', until: 'oxo', colour: '#e0b040' }, { kind: 'pencil', x: 20, z: 18, h: 3 }, { kind: 'pencil', x: 26, z: 18, h: 2.6 },
      { kind: 'stall', x: 36, z: 24, id: 'shop' }, { kind: 'barrel', x: 32, z: 22, id: 'fe_ring' }, { kind: 'chest', x: 7, z: 8, id: 'c_farend2' }, { kind: 'pot', x: 26, z: 3, id: 'fe_bowl' }, { kind: 'crate', x: 11, z: 4, id: 'fe_tape' }, { kind: 'lamp', x: 19, z: 4 }, { kind: 'lamp', x: 27, z: 5 }, { kind: 'hauler', x: 29, z: 9, id: 'hauler9', when: (f) => !!f.sealed && !f.finished },
    ],
    npcs: [
      { who: 'nought', x: 7.8, z: 20.6, id: 'nought', face: 'e' }, { who: 'cross', x: 15.2, z: 20.4, id: 'cross', face: 'w' }, { who: 'shopping', x: 36.3, z: 23, id: 'shopping', face: 's', over: 1 }, { who: 'lady', x: 36.8, z: 7.2, id: 'lady', face: 'w' }, { who: 'moggy', x: 29.4, z: 26.4, id: 'moggy', face: 's' },
      { who: 'seal', x: 23, z: 4.2, id: 'seal', face: 's', when: (f) => !f.sealed }, { who: 'seal', x: 17, z: 6.4, id: 'seal2', face: 's', size: 0.8, when: (f) => !!f.sealed },
    ],
    danger: (x, z) => (z > 30 && x < 20) || z < 9 || (x < 17 && z > 16 && z < 27) || x > 32 ? null : 'farend', calm: 1.2,
    // (The van, once she's come)
    shut: (x, z, f) => !!f.sealed && !f.finished && x >= 27 && x < 32 && z >= 8 && z < 10,
    exits: [{ x0: 20.8, z0: 0, x1: 25.2, z1: 1, to: 'sums', x: 18, z: 63, face: 'n' }] });
}
const FOLD = [
    '      ....                        ',
    '   WWW....WWWWWWWWWWWWWWWWWWWWW   ',
    '   W.................W........W   ',
    '   W.R...............W....r...W   ',
    '   W.................W........W   ',
    '   W...............p.W........W   ',
    '   W.................W........W   ',
    '   WWW....WWWWW...WWWWW....WWWW   ',
    '   W........W........W........W   ',
    '   W........W........W......k.W   ',
    '   W........W........W........W   ',
    '   W.d......W........W........W   ',
    '   W........W........W........W   ',
    '   WWW....WWWWW...WWWWW...WWWWW   ',
    '   W........W.................W   ',
    '   W........W.................W   ',
    '   W..G.....W.y............g..W   ',
    '   W........W.................W   ',
    '   W......j.W.................W   ',
    '   WWWWWWWWWWWW...WWWWWWWWWWWWW   ',
    '   w..........................w   ',
    '   w..........................w   ',
    '   w..s.....Y..............b..w   ',
    '   w..........................w   ',
    '   w..........................w   ',
    '   wwwwwwwwwww....wwwwwwwwwwwww   ',
    '              ....                ',
    '              ....                ',
    '              ....                ',
];
/** Inside it. The doors only stay open while somebody's holding them, and there's only the four of you. */
function fold(): GameMap {
  const pull = (id: string, colour: string) => (x: number, z: number): Thing => ({ kind: 'switch', x, z, id, colour }), GOLD = '#f0c040', RED = '#e8505a', GREEN = '#5cc870', door = (id: string, x: number, z: number, c: string, colour: string): Thing => ({ kind: 'roller', x, z, h: 3, id, until: `on:hd_${c}1|on:hd_${c}2`, colour });
  const { l, things, npcs } = drawn(FOLD, 'stone', {
    Y: pull('hd_gold1', GOLD), y: pull('hd_gold2', GOLD), g: pull('hd_green1', GREEN), G: pull('hd_green2', GREEN), r: pull('hd_red1', RED), R: pull('hd_red2', RED),
    s: (x, z) => ({ kind: 'sign', x, z, id: 'sign_fold' }), b: (x, z) => ({ kind: 'papers', x, z, id: 'fo_letter' }), p: (x, z) => ({ kind: 'jar', x, z, id: 'fo_glue' }), j: (x, z) => ({ kind: 'sack', x, z, id: 'fo_sack' }), k: (x, z) => ({ kind: 'chest', x, z, id: 'c_fold1' }), d: (x, z) => ({ kind: 'chest', x, z, id: 'c_fold2' }),
  });
  things.push(door('fd_gold', 15, 19, 'gold', GOLD), door('fd_red', 15, 13, 'red', RED), door('fd_green1', 23, 13, 'green', GREEN), door('fd_green2', 15, 7, 'green', GREEN));
  return make('fold', 'INSIDE THE ENVELOPE', l, { season: 'manila', mood: 'home', music: 'farend', ch: 9, arena: 'paper', calm: 1.6, houses: [], things, npcs,
    // (Nothing jumps out while somebody's stood holding a door for you)
    danger: (_x, z, f) => (z < 7 || z > 24 || Object.keys(f).some((k) => k.startsWith('on:hd_') && f[k]) ? null : 'farend'),
    exits: [{ x0: 6, z0: 0, x1: 10, z1: 0.8, to: 'dotted', x: 12, z: 69, face: 'n' }, { x0: 14, z0: 27.4, x1: 18, z1: 29, to: 'basket', x: 9, z: 1.9, face: 's' }] });
}
/** The corner, where he lives. After that there isn't any more of it. */
function corner(): GameMap {
  const l = new Land(30, 28, 67);
  l.clear(14, 14, 10.5, 8.6).road([[13, 28], [13, 16], [13, 9]], 2, 'path', 1);
  l.each((c, x, z) => { if (x > 22 + noise(z / 2, 1, 5) * 1.6) Object.assign(c, { kind: 'void', h: -5, tree: false, solid: true, bare: true }); });
  return make('corner', 'THE CORNER', l, { season: 'manila', mood: 'paper', music: 'corner', ch: 9, arena: 'paper', danger: () => null,
    houses: [{ x: 10, z: 6, w: 6, d: 3, h: 3, door: 3, wall: 'timber', colour: '#f8ecd0', roof: '#8494c8', to: 'guys' }],
    things: [{ kind: 'lamp', x: 16, z: 10 }, { kind: 'postbox', x: 9, z: 11, id: 'co_post' }, { kind: 'plant', x: 10, z: 9, id: 'co_flowers' }, { kind: 'plant', x: 11, z: 9 }, { kind: 'plant', x: 15, z: 9 }, { kind: 'bench', x: 19, z: 13, id: 'co_bench' }, { kind: 'fire', x: 8, z: 16, id: 'fire' }, { kind: 'chest', x: 6, z: 12, id: 'c_corner' }, { kind: 'pencil', x: 20, z: 9, h: 2.4 }],
    npcs: [], exits: [{ x0: 11, z0: 25, x1: 15, z1: 28, to: 'dotted', x: 14, z: 2.8, face: 's' }] });
}

/** Where a fight happens: not somewhere you walk, just somewhere to stand. */
type Arena = 'tower' | 'clock' | 'lastpage' | 'theend' | 'sill' | 'leads' | 'shelf' | 'round' | 'lastpost' | 'brollies' | 'hedges' | 'offices' | 'sums' | 'dotted' | 'dunes' | 'lineside' | 'nearly' | 'light' | 'chutes' | 'basket' | 'wood' | 'ruin' | 'mill' | 'plots' | 'cliff' | 'exchange' | 'caves' | 'hut' | 'works' | 'blank' | 'desk' | 'office' | 'stacks' | 'hall' | 'paper' | 'sofa';
const ARENAS: Record<Arena, [Season, Mood, 'road' | 'stone' | 'bare', number, Kind?, Grove?]> = {
  // It's as far as it goes. (And after that, it's what's after that)
  tower: ['works', 'works', 'bare', 73], clock: ['works', 'works', 'bare', 74],
  lastpage: ['blank', 'end', 'road', 71], theend: ['blank', 'end', 'bare', 72],
  // The long ways, which look like they do when you're walking along them
  leads: ['home', 'works', 'road', 51, 'path', 'leads'], shelf: ['home', 'dusk', 'road', 52, 'floor', 'books'], round: ['gold', 'ruin', 'road', 53, 'stone', 'doors'], lastpost: ['snow', 'snow', 'road', 54, 'path', 'tinsel'], brollies: ['deep', 'storm', 'road', 55, 'path', 'brollies'], hedges: ['gold', 'dusk', 'road', 56, 'stone', 'topiary'], offices: ['home', 'works', 'road', 57, 'tile', 'files'], sums: ['manila', 'paper', 'road', 58, 'path', 'sums'], dotted: ['manila', 'paper', 'road', 59],
  dunes: ['coast', 'sea', 'road', 60], lineside: ['snow', 'snow', 'road', 61], nearly: ['gold', 'dusk', 'road', 62], light: ['home', 'storm', 'bare', 63], sill: ['home', 'desk', 'bare', 66], chutes: ['works', 'works', 'bare', 64], basket: ['manila', 'paper', 'bare', 65],
  sofa: ['home', 'works', 'bare', 45], wood: ['deep', 'wood', 'road', 12], ruin: ['deep', 'ruin', 'stone', 14], mill: ['home', 'home', 'bare', 15], plots: ['gold', 'dusk', 'road', 17], cliff: ['coast', 'storm', 'road', 16], exchange: ['coast', 'storm', 'stone', 18], caves: ['coast', 'ruin', 'stone', 27], hut: ['home', 'home', 'bare', 29], office: ['home', 'works', 'bare', 31], stacks: ['home', 'home', 'bare', 37], hall: ['home', 'works', 'bare', 39], paper: ['manila', 'paper', 'road', 43], works: ['works', 'works', 'stone', 20], blank: ['blank', 'blank', 'bare', 22], desk: ['blank', 'desk', 'bare', 24] };
function arena(kind: Arena): GameMap {
  const [season, mood, floor, seed, under = 'path', grove] = ARENAS[kind], l = new Land(44, 22, seed);
  l.each((c, x, z) => { c.tree = kind !== 'desk' && z < 7.4 + noise(x / 3, 0, 4) * 1.6; c.solid = false; if (z < 4 && kind !== 'desk') c.h = 1; });
  if (floor === 'road') l.road([[0, 13], [16, 12.4], [30, 13.6], [44, 12.6]], 3.6, under, 0); else if (floor === 'stone') l.clear(22, 13, 14, 5.4, 'stone'); else l.clear(22, 13, 13, 4.6, 'path');
  const r = seeded(3), th: Thing[] = [];
  if (kind === 'mill') {
    l.each((c, _x, z) => { c.tree = false; c.h = 0; c.kind = z < 7 ? 'void' : 'tile'; c.bare = true; });
    th.push({ kind: 'sack', x: 11, z: 8 }, { kind: 'sack', x: 12, z: 8 }, { kind: 'barrel', x: 14, z: 8 }, { kind: 'shelf', x: 16, z: 7 }, { kind: 'shelf', x: 18, z: 7 }, { kind: 'press', x: 22, z: 7 }, { kind: 'sack', x: 24, z: 8 }, { kind: 'shelf', x: 27, z: 7 }, { kind: 'barrel', x: 30, z: 8 }, { kind: 'barrel', x: 31, z: 8 }, { kind: 'sack', x: 33, z: 8 });
  }
  // Black water, with a jetty across it, and the wall a long way back
  if (kind === 'caves') {
    l.each((c, x, z) => { const back = z < 4 || (z < 6 && noise(x / 4, 3, 6) > 0.5), dry = z >= 9 && z <= 17; Object.assign(c, { tree: false, bare: true, kind: back || dry ? 'stone' : 'water', h: back ? 3.2 - z * 0.3 : dry ? 0 : -1 }); if (dry && (x === 8 || x === 35)) c.kind = 'plank'; });
    th.push({ kind: 'lamp', x: 13, z: 9 }, { kind: 'lamp', x: 31, z: 9 }, { kind: 'arch', x: 22, z: 9 }, { kind: 'barrel', x: 17, z: 9 }, { kind: 'crate', x: 27, z: 9 });
  }
  if (kind === 'hut') {
    l.each((c, _x, z) => { c.tree = false; c.h = 0; c.kind = z < 7 ? 'void' : 'tile'; c.bare = true; });
    th.push({ kind: 'press', x: 11, z: 7 }, { kind: 'press', x: 12, z: 7 }, { kind: 'phone', x: 14, z: 8 }, { kind: 'press', x: 17, z: 7 }, { kind: 'press', x: 18, z: 7 }, { kind: 'phone', x: 21, z: 8 }, { kind: 'desk', x: 24, z: 7 }, { kind: 'press', x: 27, z: 7 }, { kind: 'phone', x: 29, z: 8 }, { kind: 'press', x: 32, z: 7 }, { kind: 'press', x: 33, z: 7 });
  }
  if (kind === 'office') {
    l.each((c, _x, z) => { c.tree = false; c.h = 0; c.kind = z < 7 ? 'void' : 'floor'; c.bare = true; });
    th.push({ kind: 'sack', x: 10, z: 8 }, { kind: 'crate', x: 12, z: 8 }, { kind: 'shelf', x: 14, z: 7 }, { kind: 'shelf', x: 16, z: 7 }, { kind: 'postbox', x: 19, z: 8 }, { kind: 'shelf', x: 21, z: 7 }, { kind: 'shelf', x: 23, z: 7 }, { kind: 'sack', x: 26, z: 8 }, { kind: 'sack', x: 27, z: 8 }, { kind: 'crate', x: 29, z: 8 }, { kind: 'shelf', x: 31, z: 7 }, { kind: 'lamp', x: 34, z: 8 });
  }
  if (kind === 'stacks') {
    l.each((c, _x, z) => { c.tree = false; c.h = 0; c.kind = z < 7 ? 'void' : 'floor'; c.bare = true; });
    th.push({ kind: 'rack', x: 8, z: 7, h: 6 }, { kind: 'rack', x: 15, z: 7, h: 5 }, { kind: 'rack', x: 21, z: 7, h: 6 }, { kind: 'rack', x: 28, z: 7, h: 6 }, { kind: 'brollies', x: 11, z: 9 }, { kind: 'lamp', x: 20, z: 8 }, { kind: 'trunk', x: 23, z: 9 }, { kind: 'jar', x: 26, z: 8 }, { kind: 'lamp', x: 34, z: 8 });
  }
  // A few of what's lying about there, along the back
  const row = (...of: readonly (readonly [Thing['kind'], number, number, number?])[]): void => { for (const [k, x, z, h] of of) { th.push({ kind: k, x, z, h }); const c = l.at(x, z); if (c) c.tree = false; } };
  if (kind === 'leads') row(['pencil', 12, 9, 2.6], ['lamp', 18, 9], ['papers', 24, 9], ['phone', 29, 9], ['pencil', 33, 9, 2.2]);
  if (kind === 'shelf') row(['lamp', 14, 9], ['papers', 18, 9], ['jar', 23, 9], ['trunk', 27, 9], ['lamp', 32, 9]);
  if (kind === 'round') row(['pot', 13, 9], ['lamp', 17, 9], ['postbox', 22, 9], ['plant', 27, 9], ['lamp', 31, 9]);
  if (kind === 'lastpost') row(['sack', 13, 9], ['sack', 14, 9], ['lamp', 18, 9], ['crate', 24, 9], ['lamp', 29, 9], ['sack', 32, 9]);
  if (kind === 'brollies') row(['brollies', 13, 9], ['lamp', 17, 9], ['bench', 22, 9], ['brollies', 28, 9], ['trunk', 32, 9]);
  if (kind === 'hedges') row(['lamp', 12, 9], ['ropes', 15, 9, 9], ['bench', 26, 9], ['lamp', 31, 9]);
  if (kind === 'offices') row(['press', 12, 9], ['lamp', 16, 9], ['desk', 20, 9], ['papers', 25, 9], ['phone', 28, 9], ['press', 32, 9]);
  if (kind === 'sums') row(['pencil', 13, 9, 2.8], ['papers', 18, 9], ['pencil', 25, 9, 2.3], ['jar', 29, 9], ['pencil', 33, 9, 3]);
  if (kind === 'dotted') row(['plant', 13, 9], ['lamp', 17, 9], ['bench', 22, 9], ['plant', 27, 9], ['plant', 28, 9], ['lamp', 32, 9]);
  if (kind === 'tower' || kind === 'clock') {
    // Up in the air, with nothing behind it but what makes it go
    l.each((c, _x, z) => Object.assign(c, { tree: false, bare: true, kind: z < 7 ? 'void' : z % 5 && _x % 9 ? 'floor' : 'stone', h: z < 7 ? -9 : 0, solid: z < 7 }));
    if (kind === 'tower') { for (const [x, h, z] of [[9, 3, 6], [15, 2, 5], [21, 3.6, 4], [28, 2.2, 6], [34, 3, 5]]) th.push({ kind: 'cog', x, z, h }); th.push({ kind: 'pendulum', x: 24, z: 6, h: 9 }, { kind: 'chain', x: 13, z: 6, h: 9 }, { kind: 'chain', x: 31, z: 6, h: 9 }); row(['lamp', 12, 8], ['clockcase', 18, 8], ['lamp', 26, 8], ['clockcase', 32, 8]); }
    else { th.push({ kind: 'dial', x: 21, z: 4, h: 8 }, { kind: 'cog', x: 9, z: 6, h: 3 }, { kind: 'cog', x: 34, z: 6, h: 3 }); row(['lamp', 12, 8], ['lamp', 31, 8]); }
  }
  if (kind === 'lastpage') { l.each((c, x, z) => { if (z < 8 + Math.sin(x / 3) * 0.8) Object.assign(c, { kind: 'void', h: -8, tree: false, solid: true, bare: true }); else c.tree = false; }); row(['pencil', 11, 10, 2.8], ['papers', 15, 9], ['lamp', 19, 9], ['papers', 25, 9], ['lamp', 29, 9], ['pencil', 32, 10, 2.4]); th.push({ kind: 'sun', x: 21, z: -9, h: 8 }); }
  if (kind === 'theend') { l.each((c, x, z) => { const on = ((x - 21.5) / 15) ** 2 + ((z - 12.6) / 5.4) ** 2 < 1 + Math.sin(x * 1.7) * 0.07 + Math.sin(z * 2.3 + x) * 0.06; Object.assign(c, { tree: false, bare: !on, kind: on ? ((x * 5 + z * 3) % 7 < 5 ? 'stone' : 'path') : 'void', h: on ? 0 : -9, solid: !on }); }); th.push({ kind: 'sun', x: 24, z: -15, h: 8 }); }
  // The sea's on the far side of it, and the railway's on the far side of that
  if (kind === 'dunes') { l.each((c, x, z) => { if (z < 8 + Math.sin(x / 5) * 0.8) Object.assign(c, { tree: false, solid: true, bare: true, kind: 'water', h: -1 }); else c.tree = false; }); row(['boat', 15, 7], ['barrel', 21, 10], ['lamp', 26, 10], ['crate', 32, 10]); }
  if (kind === 'lineside') { l.each((c, _x, z) => { if (z >= 6 && z <= 8) Object.assign(c, { tree: false, bare: true, h: 0, kind: 'stone' }); }); th.push({ kind: 'rail', x: 0, z: 7, h: 44 }); row(['lamp', 14, 9], ['crate', 19, 9], ['barrel', 25, 9], ['lamp', 30, 9]); }
  if (kind === 'light') { l.each((c, _x, z) => { c.tree = false; c.h = 0; c.kind = z < 7 ? 'void' : 'floor'; c.bare = true; }); row(['barrel', 11, 8], ['lamp', 14, 8], ['stove', 18, 8], ['trunk', 22, 8], ['lamp', 26, 8], ['barrel', 30, 8], ['papers', 33, 8]); }
  if (kind === 'sill') { l.each((c, _x, z) => { c.tree = false; c.h = 0; c.kind = z < 7 ? 'void' : 'plank'; c.bare = true; }); row(['plant', 12, 8], ['jar', 15, 8], ['plant', 19, 8], ['pot', 23, 8], ['plant', 26, 8], ['plant', 27, 8], ['papers', 30, 8], ['plant', 33, 8]); }
  if (kind === 'chutes') { l.each((c, x, z) => { const back = z < 8; Object.assign(c, { tree: false, bare: true, h: back ? (x % 9 < 3 ? 1.4 : 3) : 0, kind: back && x % 9 >= 3 ? 'stone' : 'floor' }); }); row(['sack', 12, 9], ['lamp', 16, 9], ['crate', 20, 9], ['sack', 24, 9], ['sack', 25, 9], ['lamp', 29, 9], ['crate', 32, 9]); }
  if (kind === 'basket') { l.each((c, _x, z) => Object.assign(c, { tree: false, bare: true, h: z < 8 ? 1.6 : 0, kind: z < 8 ? 'floor' : 'tile' })); row(['sack', 12, 7], ['jar', 15, 7], ['jar', 16, 7], ['crate', 20, 7], ['barrel', 24, 7], ['sack', 28, 7], ['jar', 31, 7]); }
  if (kind === 'sofa') {
    l.each((c, x, z) => Object.assign(c, { tree: false, bare: true, h: z < 8 ? (x % 11 === 0 ? 1.1 : 2) : 0, kind: z < 8 ? 'soil' : 'rug' }));
    th.push({ kind: 'lamp', x: 13, z: 9 }, { kind: 'jar', x: 17, z: 9 }, { kind: 'papers', x: 21, z: 9 }, { kind: 'sack', x: 26, z: 9 }, { kind: 'lamp', x: 31, z: 9 });
  }
  if (kind === 'hall') {
    l.each((c, _x, z) => { c.tree = false; c.h = 0; c.kind = z < 7 ? 'void' : 'tile'; c.bare = true; });
    th.push(...[8, 12, 16, 24, 28, 32].map((x): Thing => ({ kind: 'booth', x, z: 7 })), { kind: 'lamp', x: 20, z: 8 }, { kind: 'plant', x: 22, z: 8 }, { kind: 'takeone', x: 21, z: 8 }, { kind: 'lamp', x: 35, z: 8 });
  }
  if (kind === 'plots') { l.rect(0, 8, 43, 10, (c) => { if (!c.tree) c.kind = 'soil'; }); for (let x = 9; x < 36; x++) if (r() < 0.55) th.push({ kind: r() < 0.6 ? 'canes' : 'marrow', x, z: 8 }); th.push({ kind: 'scarecrow', x: 23, z: 9 }); }
  if (season === 'deep') l.each((c, x, z) => { if (!c.tree && c.kind === 'grass' && z > 7 && z < 10 && r() < 0.12) th.push({ kind: 'shroom', x, z }); });
  if (kind === 'ruin') th.push({ kind: 'pillar', x: 13, z: 9, h: 4.4 }, { kind: 'pillar', x: 17, z: 8, h: 2.4 }, { kind: 'arch', x: 22, z: 8 }, { kind: 'pillar', x: 27, z: 8, h: 3.4 }, { kind: 'pillar', x: 31, z: 9, h: 5 });
  if (kind === 'exchange') for (const x of [12, 19, 26, 32]) th.push({ kind: 'phone', x, z: 8 });
  if (kind === 'paper') th.push({ kind: 'papers', x: 13, z: 8 }, { kind: 'pencil', x: 16, z: 8, h: 2.8 }, { kind: 'nought', x: 21, z: 8 }, { kind: 'cross', x: 23, z: 8 }, { kind: 'nought', x: 25, z: 8 }, { kind: 'pencil', x: 30, z: 8, h: 2.2 }, { kind: 'papers', x: 33, z: 9 });
  if (kind === 'works') th.push({ kind: 'lamp', x: 14, z: 8 }, { kind: 'lamp', x: 23, z: 8 }, { kind: 'lamp', x: 31, z: 8 });
  if (kind === 'blank' || kind === 'desk') th.push({ kind: 'pencil', x: 12, z: 8, h: 2.6 }, { kind: 'papers', x: 15, z: 8 }, { kind: 'pencil', x: 24, z: 7, h: 3 }, { kind: 'papers', x: 30, z: 8 }, { kind: 'pencil', x: 33, z: 9, h: 2.2 });
  if (kind === 'desk') th.push({ kind: 'lamp', x: 20, z: 7 }, { kind: 'lamp', x: 28, z: 7 });
  return make(`arena_${kind}`, '', l, { season, mood, grove, music: 'battle', ch: 0, houses: [], things: th, npcs: [], exits: [], danger: () => null, room: kind === 'mill' || kind === 'hut' || kind === 'office' || kind === 'stacks' || kind === 'hall' || kind === 'light' || kind === 'sill' ? { x0: 6, z0: 7, x1: 38, z1: 22, paper: kind === 'hut' ? '#4a5068' : kind === 'office' ? '#8a4a44' : kind === 'stacks' ? '#4a6a60' : kind === 'hall' ? '#5a7088' : kind === 'light' ? '#c8ccd8' : kind === 'sill' ? '#8ab0c8' : '#5a5468', windows: kind === 'sill' ? [6, 11, 16, 21, 26] : kind === 'light' ? [8, 20] : [] } : undefined });
}

const made = new Map<string, GameMap>();
const PLACES: Record<string, () => GameMap> = { lastpage, tower, clock, lightup, gallery, backstairs, leads, shelf, round, lastpost, brollies, hedges, offices, sums, dotted, dunes, lineside, halfway, wood, nearly, deep, short, gate, light, sidings, verse, sill, dead, marbles, canteen, basket, sofa, plots, inn: indoors('inn', 'THE INN'), mayors: indoors('mayors', 'THE MAYOR’S HOUSE'), workshop: indoors('workshop', 'RIVET’S WORKSHOP'), studio: indoors('studio', 'PERCY’S STUDIO'), mill: indoors('mill', 'THE MILL'), cellar: indoors('cellar', 'UNDER THE MILL'), nans: indoors('nans', 'NAN’S'), bandb: indoors('bandb', 'THE B AND B'), loft: indoors('loft', 'SALT’S LOFT'), chippy: indoors('chippy', 'THE CHIP SHOP'), majors: indoors('majors', 'THE MAJOR’S HOUSE'), relay: indoors('relay', 'THE RELAY HUT'), tearoom: indoors('tearoom', 'THE TEA ROOM'), waiting: indoors('waiting', 'THE WAITING ROOM'), theirs: indoors('theirs', 'TICK’S AND TOCK’S'), cuckoos: indoors('cuckoos', 'THE CUCKOO’S'), weights, halfhouse: indoors('halfhouse', 'AN IDEA FOR A HOUSE'), dots, markbook, drafts, drawer, chutes, sorting, lost, stacks, count, overflow, serving, windows, farend, fold, corner, guys: indoors('guys', 'GUY’S'), berts: indoors('berts', 'BERT AND MAUDE’S'), longwait: indoors('longwait', 'THE LONG WAIT'), harbour, cliff, caves, junction, works, back, desk, ...Object.fromEntries((Object.keys(ARENAS) as Arena[]).map((k) => [`arena_${k}`, () => arena(k)])) };
/** Everywhere you can go. */
export const placeIds = (): string[] => Object.keys(PLACES).filter((k) => !k.startsWith('arena_'));
export const hasMap = (id: string): boolean => Object.hasOwn(PLACES, id);
/** BERYL's. One of them's got in everywhere, once she's asked you to keep an eye out. */
export const GNOMES: readonly (readonly [map: string, x: number, z: number])[] = [['wood', 10.5, 60.5], ['caves', 37.5, 2.5], ['works', 5.5, 21.5], ['back', 32.5, 66.5], ['drawer', 3.5, 2.6], ['chutes', 31.5, 2.6], ['lost', 31.5, 2.6], ['overflow', 2.6, 2.6], ['corner', 23.5, 12.5]];
export function getMap(id: string): GameMap {
  let m = made.get(id);
  if (!m) { made.set(id, (m = PLACES[id]())); GNOMES.forEach(([map, x, z], i) => { if (map === id) m!.npcs.push({ who: 'gnome', x, z, id: `gnome${i + 1}`, size: 0.62, face: 's', awake: true, when: (f) => !!f.handle && !f[`gnome${i + 1}`] }); }); }
  return m;
}

/** The ones who take up a lot of room. */
export const BIG = { hoover: 1, revolving: 1, fingerpost: 1, fret: 1, leaves: 1, writersblock: 1, spiderplant: 1, chainletter: 1, vending: 1, bagforlife: 1, seal: 1, fullstop: 1, ending: 1, board: 1, board5: 1, board0: 1, jobsworth: 1, audit: 1, franker: 1, redpen: 1, stapler: 1, cuckoo: 1, turnstile: 1, operator: 1, answerphone: 1, backlog: 1, grind: 1 };
export type Near = { kind: 'npc'; npc: Npc } | { kind: 'thing'; id: string; what: Thing['kind'] };
/** Who, or what, he's stood in front of: whichever's nearest to just ahead of him. */
export function nearest(map: GameMap, npcs: readonly { n: Npc; x: number; z: number }[], px: number, pz: number, face: 's' | 'n' | 'e' | 'w', flags: Flags): Near | null {
  const d = { s: [0, 1], n: [0, -1], e: [1, 0], w: [-1, 0] }[face], x = px + d[0] * 0.8, z = pz + d[1] * 0.8;
  let best = 1.35, near: Near | null = null;
  for (const p of npcs) { const q = Math.hypot(p.x - x, p.z - z) - (p.n.who in BIG ? 2.2 : p.n.who === 'dot' ? 1.2 : p.n.over ?? 0); if (q < best) { best = q; near = { kind: 'npc', npc: p.n }; } }
  for (const t of map.things) if (t.id && (!t.when || t.when(flags)) && t.kind !== 'stall' && t.kind !== 'plate' && t.kind !== 'block' && t.kind !== 'roller' && t.kind !== 'stile' && t.kind !== 'oxo' && !(t.until && flags[t.until]) && !(t.kind === 'chest' && flags[t.id])) { const [a, b] = middle(t), q = (t.kind === 'hauler' ? Math.hypot(a - x, b - z) - 1.9 : Math.hypot(Math.max(0, Math.abs(a - x) - (a - t.x - 0.5)), b - z)) + (t.kind === 'door' ? 0.35 : 0); if (q < best) { best = q; near = { kind: 'thing', id: t.id, what: t.kind }; } }
  return near;
}
