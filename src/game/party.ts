// What you've got on you: the party, the bag, and how far you've got. All plain data, so it saves as it is.
import { GEAR, HEROES, type GearId, type HeroId, type ItemId, type SkillId, type Stats } from './data';

export interface Member { id: HeroId; hp: number; en: number }
export interface Game {
  v: 1;
  party: Member[];
  xp: number;
  bolts: number;
  bag: Record<ItemId, number>;
  gear: GearId[];
  /** Things that have happened. */
  flags: Record<string, boolean>;
  map: string;
  x: number;
  z: number;
  secs: number;
}

export const newGame = (): Game => {
  const g: Game = { v: 1, party: [], xp: 0, bolts: 30, bag: { orange: 3, crisps: 1, fuse: 1 }, gear: [], flags: {}, map: 'halfway', x: 18.5, z: 29, secs: 0 };
  for (const id of ['ultraguy', 'rivet', 'pip'] as const) join(g, id);
  return g;
};

/** All of it, to be at a level. */
export const xpFor = (lv: number): number => Math.round(18 * (lv - 1) ** 1.7);
export const MAX_LEVEL = 20;
/** Everybody's the same level: nobody gets left behind for having been dead. */
export const level = (g: Game): number => {
  let lv = 1;
  while (lv < MAX_LEVEL && g.xp >= xpFor(lv + 1)) lv++;
  return lv;
};
export function stats(id: HeroId, lv: number, gear: readonly GearId[] = []): Stats {
  const { base, grow } = HEROES[id], out = { ...base };
  for (const k of Object.keys(out) as (keyof Stats)[]) out[k] = Math.round(base[k] + grow[k] * (lv - 1));
  for (const x of gear) if (GEAR[x].who === id) out[GEAR[x].stat] += GEAR[x].n;
  return out;
}
export const skillsOf = (id: HeroId, lv: number): SkillId[] => HEROES[id].learns.filter(([at]) => at <= lv).map(([, s]) => s);

export function join(g: Game, id: HeroId): void {
  if (g.party.some((m) => m.id === id)) return;
  const s = stats(id, level(g), g.gear);
  g.party.push({ id, hp: s.hp, en: s.en });
}
export function rest(g: Game): void {
  for (const m of g.party) { const s = stats(m.id, level(g), g.gear); m.hp = s.hp; m.en = s.en; }
}
/** Adds it up, and says who learned what. Levelling up mends you by what you gained. */
export function gain(g: Game, xp: number): { from: number; to: number; learned: { who: HeroId; skill: SkillId }[] } {
  const from = level(g);
  g.xp += xp;
  const to = level(g), learned: { who: HeroId; skill: SkillId }[] = [];
  if (to > from) for (const m of g.party) {
    const a = stats(m.id, from, g.gear), b = stats(m.id, to, g.gear);
    m.hp = Math.min(b.hp, m.hp + b.hp - a.hp);
    m.en = Math.min(b.en, m.en + b.en - a.en);
    for (const [at, skill] of HEROES[m.id].learns) if (at > from && at <= to) learned.push({ who: m.id, skill });
  }
  return { from, to, learned };
}
