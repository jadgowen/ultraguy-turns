// Who's in it, what they can do, and what's in the way. Pure data: add a skill or a foe here and the battle knows it.

/** The kinds of hit. A foe that's weak to one gets shoved back in the queue by it. */
export const ELS = ['shot', 'clang', 'spark', 'fire', 'frost', 'cut'] as const;
export type El = (typeof ELS)[number];
export const EL_INFO: Record<El, { name: string; colour: string }> = {
  shot: { name: 'SHOT', colour: '#ffd27a' },
  clang: { name: 'CLANG', colour: '#c8d0e0' },
  spark: { name: 'SPARK', colour: '#ffee58' },
  fire: { name: 'FIRE', colour: '#ff7a3a' },
  frost: { name: 'FROST', colour: '#8ae0ff' },
  cut: { name: 'CUT', colour: '#ff9ad0' },
};

export type Aim = 'foe' | 'foes' | 'ally' | 'allies' | 'self' | 'fallen';
/** How a skill's acted out (src/battleFx.ts). */
export type Look = 'shot' | 'charge' | 'flame' | 'frost' | 'quake' | 'spanner' | 'turret' | 'oil' | 'heal' | 'zap' | 'storm' | 'barrier' | 'hurry' | 'snip' | 'crop' | 'delete' | 'look'
  | 'bump' | 'spores' | 'dust' | 'ticket' | 'axe' | 'arm' | 'revolve' | 'hold' | 'stamp';

export interface Skill {
  name: string;
  text: string;
  aim: Aim;
  look: Look;
  cost: number;
  /** Which stat it goes by. */
  by?: 'atk' | 'mag';
  el?: El;
  power?: number;
  /** How long till your next go, against an ordinary turn (1). */
  weight?: number;
  heal?: number;
  revive?: boolean;
  /** Shoves whoever it hits back in the queue, weak to it or not. */
  shove?: number;
  /** Whoever it's on goes next. */
  hurry?: boolean;
  /** Hits taken at half, this many of them. */
  barrier?: number;
  /** Turns of taking half as much again. */
  expose?: number;
  turret?: number;
  /** Shows what it's weak to. */
  scan?: boolean;
  /** Foes: spends a turn winding up to this. */
  winds?: string;
}

const S = {
  // ULTRAGUY
  shoot: { name: 'FIGHT', text: 'A shot from the arm cannon.', aim: 'foe', look: 'shot', cost: 0, by: 'atk', el: 'shot', power: 1 },
  charge: { name: 'CHARGE SHOT', text: 'Hold it. Hold it. Now.', aim: 'foe', look: 'charge', cost: 4, by: 'atk', el: 'shot', power: 2, weight: 1.25 },
  flame: { name: 'FLAME BURST', text: "Magma's. Still warm.", aim: 'foe', look: 'flame', cost: 4, by: 'atk', el: 'fire', power: 1.7 },
  frost: { name: 'FROST SPIKE', text: "Frostline's. Shoves them back, weak to it or not.", aim: 'foe', look: 'frost', cost: 5, by: 'atk', el: 'frost', power: 1.4, shove: 1 },
  quake: { name: 'QUAKE WAVE', text: "Anvil's. Along the ground, and through everybody on it.", aim: 'foes', look: 'quake', cost: 8, by: 'atk', el: 'clang', power: 1.25, weight: 1.2 },
  // RIVET
  spanner: { name: 'FIGHT', text: 'A spanner, applied firmly.', aim: 'foe', look: 'spanner', cost: 0, by: 'atk', el: 'clang', power: 1 },
  look: { name: 'LOOK IT OVER', text: 'Finds every weak spot. Leaves them open for 2 turns.', aim: 'foe', look: 'look', cost: 2, scan: true, expose: 2, weight: 0.6 },
  turret: { name: 'PUT UP A TURRET', text: 'Fires after each of RIVET’S turns. Three at most.', aim: 'self', look: 'turret', cost: 5, turret: 1 },
  patch: { name: 'PATCH UP', text: 'Good as new. Nearly new.', aim: 'ally', look: 'heal', cost: 4, by: 'mag', heal: 3 },
  oil: { name: 'OIL SLICK', text: 'Everybody over there loses a place in the queue.', aim: 'foes', look: 'oil', cost: 6, by: 'mag', power: 0.5, shove: 1 },
  // PIP
  zap: { name: 'FIGHT', text: 'bzzt.', aim: 'foe', look: 'zap', cost: 0, by: 'mag', el: 'spark', power: 0.75, weight: 0.85 },
  repair: { name: 'REPAIR', text: 'Mends everybody a bit.', aim: 'allies', look: 'heal', cost: 6, by: 'mag', heal: 1.7 },
  bwee: { name: 'BWEE!', text: 'Somebody else goes next. Right now. Go on!', aim: 'ally', look: 'hurry', cost: 4, hurry: true, weight: 0.7 },
  barrier: { name: 'BARRIER', text: 'The next 2 hits on everybody are halved.', aim: 'allies', look: 'barrier', cost: 6, barrier: 2 },
  jump: { name: 'JUMP LEAD', text: 'Gets somebody back up.', aim: 'fallen', look: 'heal', cost: 8, by: 'mag', revive: true, heal: 3 },
  storm: { name: 'BIG BZZT', text: 'It has been saving this.', aim: 'foes', look: 'storm', cost: 9, by: 'mag', el: 'spark', power: 1.35, weight: 1.2 },
  // CULL
  snip: { name: 'FIGHT', text: 'A PENCIL. IT IS SHARP.', aim: 'foe', look: 'snip', cost: 0, by: 'atk', el: 'cut', power: 1 },
  crop: { name: 'CROP', text: 'TRIMS THE EDGES. ALL OF THEM.', aim: 'foes', look: 'crop', cost: 6, by: 'mag', el: 'cut', power: 0.95 },
  seen: { name: 'I SEE YOU', text: 'IT IS SEEN. IT TAKES HALF AS MUCH AGAIN, FOR 3 TURNS.', aim: 'foe', look: 'look', cost: 3, expose: 3, scan: true, weight: 0.7 },
  delete: { name: 'DELETE', text: 'I AM TRYING TO GIVE IT UP.', aim: 'foe', look: 'delete', cost: 9, by: 'mag', el: 'cut', power: 2.3, weight: 1.4 },

  // What foes do
  bump: { name: 'BUMP', text: '', aim: 'foe', look: 'bump', cost: 0, by: 'atk', power: 1 },
  spores: { name: 'SHAKES OFF SOME SPORES', text: '', aim: 'foes', look: 'spores', cost: 0, by: 'mag', power: 0.7 },
  tuck: { name: 'TUCKS ITSELF IN', text: '', aim: 'self', look: 'barrier', cost: 0, barrier: 2 },
  flap: { name: 'PAPER CUT', text: '', aim: 'foe', look: 'snip', cost: 0, by: 'atk', el: 'cut', power: 0.9 },
  dust: { name: 'DUSTS EVERYBODY', text: '', aim: 'foes', look: 'dust', cost: 0, by: 'mag', power: 0.6 },
  axe: { name: 'BURIES THE HATCHET', text: '', aim: 'foe', look: 'axe', cost: 0, by: 'atk', power: 1.6, weight: 1.3 },
  root: { name: 'PUTS DOWN ROOTS', text: '', aim: 'self', look: 'heal', cost: 0, by: 'mag', heal: 1.4 },
  ticket: { name: 'SELLS YOU A TICKET', text: 'For later. Much later.', aim: 'foe', look: 'ticket', cost: 0, by: 'mag', power: 0.8, shove: 1 },
  pushin: { name: 'PUSHES IN', text: '', aim: 'self', look: 'hurry', cost: 0, hurry: true, weight: 0.3 },
  // TURNSTILE
  arm: { name: 'ADMIT ONE', text: '', aim: 'foe', look: 'arm', cost: 0, by: 'atk', power: 1.25 },
  stamp: { name: 'NOT VALID', text: '', aim: 'foe', look: 'stamp', cost: 0, by: 'atk', power: 1, shove: 1.6 },
  hold: { name: 'HOLDS UP A HAND', text: '', aim: 'self', look: 'hold', cost: 0, winds: 'revolve', weight: 0.9 },
  revolve: { name: 'REVOLVE', text: '', aim: 'foes', look: 'revolve', cost: 0, by: 'atk', power: 1.9, weight: 1.2 },
} satisfies Record<string, Skill>;
export type SkillId = keyof typeof S;
export const SKILLS: Record<SkillId, Skill> = S;

export const HERO_IDS = ['ultraguy', 'rivet', 'pip', 'cull'] as const;
export type HeroId = (typeof HERO_IDS)[number];
export interface Stats { hp: number; en: number; atk: number; mag: number; def: number; spd: number }
export interface HeroDef { name: string; job: string; base: Stats; grow: Stats; fight: SkillId; learns: readonly (readonly [number, SkillId])[]; colour: string }
export const HEROES: Record<HeroId, HeroDef> = {
  ultraguy: { name: 'ULTRAGUY', job: 'Hits things', colour: '#f28c28', base: { hp: 64, en: 18, atk: 13, mag: 8, def: 7, spd: 10 }, grow: { hp: 9, en: 3, atk: 2, mag: 1, def: 1, spd: 0.4 }, fight: 'shoot', learns: [[1, 'charge'], [1, 'flame'], [3, 'frost'], [5, 'quake']] },
  rivet: { name: 'RIVET', job: 'Fixes things', colour: '#4ab8a8', base: { hp: 74, en: 16, atk: 12, mag: 9, def: 9, spd: 8 }, grow: { hp: 10, en: 3, atk: 1.7, mag: 1.3, def: 1.4, spd: 0.3 }, fight: 'spanner', learns: [[1, 'look'], [1, 'patch'], [2, 'turret'], [4, 'oil']] },
  pip: { name: 'PIP', job: 'Bwee', colour: '#7af0c0', base: { hp: 46, en: 28, atk: 7, mag: 12, def: 5, spd: 13 }, grow: { hp: 6, en: 4, atk: 0.8, mag: 1.9, def: 0.8, spd: 0.5 }, fight: 'zap', learns: [[1, 'repair'], [2, 'bwee'], [3, 'barrier'], [4, 'jump'], [5, 'storm']] },
  cull: { name: 'CULL', job: 'Sorry about before', colour: '#b0a0e8', base: { hp: 60, en: 26, atk: 11, mag: 14, def: 7, spd: 9 }, grow: { hp: 8, en: 4, atk: 1.4, mag: 2, def: 1, spd: 0.4 }, fight: 'snip', learns: [[1, 'crop'], [1, 'seen'], [4, 'delete']] },
};

export const ITEMS = {
  orange: { name: 'ORANGE', text: 'Mends one of you for 50.', price: 15, aim: 'ally', heal: 50 },
  crisps: { name: 'CRISPS', text: 'Gives one of you back 15 EN.', price: 25, aim: 'ally', en: 15 },
  fuse: { name: 'SPARE FUSE', text: 'Gets one of you back up, half mended.', price: 40, aim: 'fallen', revive: 0.5 },
} as const satisfies Record<string, { name: string; text: string; price: number; aim: Aim; heal?: number; en?: number; revive?: number }>;
export type ItemId = keyof typeof ITEMS;
export const ITEM_IDS = Object.keys(ITEMS) as ItemId[];

/** Things you buy once, and keep. */
export const GEAR = {
  barrel: { name: 'WIDER BARREL', text: 'ULTRAGUY: 4 more ATTACK.', price: 90, who: 'ultraguy', stat: 'atk', n: 4 },
  belt: { name: 'BIGGER BELT', text: 'RIVET: 5 more DEFENCE.', price: 80, who: 'rivet', stat: 'def', n: 5 },
  fin: { name: 'SPARE FIN', text: 'PIP: 3 more SPEED.', price: 80, who: 'pip', stat: 'spd', n: 3 },
  pencil: { name: '2B PENCIL', text: 'CULL: 4 more MAGIC. Or not 2B.', price: 90, who: 'cull', stat: 'mag', n: 4 },
} as const satisfies Record<string, { name: string; text: string; price: number; who: HeroId; stat: keyof Stats; n: number }>;
export type GearId = keyof typeof GEAR;
export const GEAR_IDS = Object.keys(GEAR) as GearId[];

export interface FoeDef {
  name: string;
  stats: Omit<Stats, 'en'>;
  weak: readonly El[];
  /** Weak hits it takes before it loses its place. */
  grip: number;
  moves: readonly (readonly [SkillId, number])[];
  xp: number;
  bolts: number;
  drop?: readonly [ItemId, number];
  /** Off the ground. */
  flies?: boolean;
  boss?: boolean;
}
const F = {
  mossback: { name: 'MOSSBACK', stats: { hp: 46, atk: 14, mag: 12, def: 9, spd: 6 }, weak: ['fire', 'clang'], grip: 3, moves: [['bump', 5], ['spores', 3], ['tuck', 2]], xp: 12, bolts: 9, drop: ['orange', 0.25] },
  moth: { name: 'PAPER MOTH', stats: { hp: 27, atk: 14, mag: 11, def: 4, spd: 12 }, weak: ['fire', 'shot'], grip: 2, moves: [['flap', 6], ['dust', 3]], xp: 8, bolts: 6, flies: true },
  stump: { name: 'OLD GRUDGE', stats: { hp: 60, atk: 18, mag: 10, def: 8, spd: 7 }, weak: ['fire', 'cut'], grip: 3, moves: [['bump', 4], ['axe', 4], ['root', 2]], xp: 16, bolts: 12, drop: ['crisps', 0.2] },
  tout: { name: 'TICKET TOUT', stats: { hp: 36, atk: 13, mag: 15, def: 6, spd: 11 }, weak: ['spark', 'clang'], grip: 2, moves: [['ticket', 5], ['pushin', 3], ['bump', 3]], xp: 14, bolts: 22, drop: ['fuse', 0.12] },
  turnstile: { name: 'TURNSTILE', stats: { hp: 820, atk: 34, mag: 16, def: 13, spd: 14 }, weak: ['clang', 'spark', 'frost'], grip: 6, moves: [['arm', 4], ['stamp', 4], ['hold', 3]], xp: 160, bolts: 150, boss: true },
} satisfies Record<string, FoeDef>;
export type FoeId = keyof typeof F;
export const FOES: Record<FoeId, FoeDef> = F;

/** Who turns up together, by how far in you are. */
export const PACKS: Record<'near' | 'deep', readonly (readonly FoeId[])[]> = {
  near: [['moth', 'moth'], ['mossback'], ['mossback', 'moth'], ['tout'], ['moth', 'moth', 'moth']],
  deep: [['stump', 'moth'], ['tout', 'mossback'], ['stump', 'tout'], ['mossback', 'mossback'], ['tout', 'moth', 'moth'], ['stump', 'stump']],
};
