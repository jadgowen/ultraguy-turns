// What you've got on you: the party, the bag, and how far you've got. All plain data, so it saves as it is.
import { guess } from './atlas';
import { DUOS, GEAR, HEROES, SKILLS, ITEM_IDS, SLOT_IDS, TIERS, baseOf, type FoeId, type GearId, type HeroId, type ItemId, type SkillId, type Slot, type Stats } from './data';
import { recall } from './book';

export type Worn = Partial<Record<HeroId, Partial<Record<Slot, GearId>>>>;
export interface Member { id: HeroId; hp: number; en: number }
export type How = 'gentle' | 'hard';
export interface Game {
  v: 2;
  /** How much of it there was, when this was last saved (`MADE`). */
  made?: number;
  /** How hard you've asked for it to be. (Not there: as it comes) */
  how?: How;
  party: Member[];
  xp: number;
  bolts: number;
  bag: Record<ItemId, number>;
  /** All of it you've come by, and who's got what on. */
  gear: GearId[];
  on: Worn;
  /** Just for the pleasure of it: fights won, times PUSHED IN, times dodged. */
  tally: { won: number; push: number; dodge: number };
  /** And whatever else anybody's bothered to count (src/game/trophies.ts). */
  odd?: Record<string, number>;
  /** Everything you've had a fight with (src/game/book.ts). */
  book: Partial<Record<FoeId, { met: number; beat: number }>>;
  /** Towards everybody going at once: 100's full. */
  once: number;
  /** The Creator's notes, by number. */
  notes: number[];
  /** Everywhere you've set foot, in order; and how much of that's been put on the map (src/game/atlas.ts). */
  been?: string[];
  inked?: number;
  /** Things that have happened. */
  flags: Record<string, boolean>;
  /** How many times you've been all the way round. */
  round?: number;
  map: string;
  x: number;
  z: number;
  secs: number;
  /** Where you last sat down: where you wake up, if it all goes wrong. */
  fire: { map: string; x: number; z: number };
}

/** How many of you go at once. Anybody after that's on the bench. */
export const FRONT = 4;
/** Two of them change places. ULTRAGUY's always at the front: nobody's ever asked him to be anywhere else. */
export function lineUp(g: Game, a: number, b: number): boolean {
  if (a === b || !g.party[a] || !g.party[b] || [a, b].some((i) => g.party[i].id === 'ultraguy')) return false;
  [g.party[a], g.party[b]] = [g.party[b], g.party[a]];
  return true;
}

const empty = (): Record<ItemId, number> => Object.fromEntries(ITEM_IDS.map((i) => [i, 0])) as Record<ItemId, number>;
/** Goes up whenever there's more of the middle of it. */
export const MADE = 8;
export const newGame = (): Game => {
  const g: Game = { v: 2, made: MADE, party: [], xp: 0, bolts: 20, bag: { ...empty(), orange: 3 }, gear: [], on: {}, tally: { won: 0, push: 0, dodge: 0 }, book: {}, once: 0, notes: [], flags: {}, map: 'halfway', x: 18.5, z: 29, secs: 0, fire: { map: 'halfway', x: 18.5, z: 28 } };
  join(g, 'ultraguy');
  return g;
};

export function count(g: Game, k: string, n = 1): void { (g.odd ??= {})[k] = (g.odd[k] ?? 0) + n; }

/** All of it, to be at a level. */
export const xpFor = (lv: number): number => Math.round(16 * (lv - 1) ** 1.85);
export const MAX_LEVEL = 99;
/** Everybody's the same level: nobody gets left behind for having been dead. */
export const level = (g: Pick<Game, 'xp'>): number => {
  let lv = 1;
  while (lv < MAX_LEVEL && g.xp >= xpFor(lv + 1)) lv++;
  return lv;
};
export function stats(id: HeroId, lv: number, on: Worn = {}): Stats {
  const { base, grow } = HEROES[id], out = { ...base };
  for (const k of Object.keys(out) as (keyof Stats)[]) out[k] = Math.round(base[k] + grow[k] * (lv - 1));
  for (const x of Object.values(on[id] ?? {})) for (const [k, n] of Object.entries(GEAR[x]?.gives ?? {})) out[k as keyof Stats] += n;
  return out;
}
export const skillsOf = (id: HeroId, lv: number): SkillId[] => HEROES[id].learns.filter(([at]) => at <= lv).map(([, s]) => s);

/** What these can do between them, two at a time. */
export const duosOf = (who: readonly HeroId[], lv: number): SkillId[] => DUOS.filter((s) => SKILLS[s].lv! <= lv && SKILLS[s].duo!.every((id) => who.includes(id)));

export function join(g: Game, id: HeroId): void {
  if (g.party.some((m) => m.id === id)) return;
  // Anything you've been keeping for them
  for (const x of g.gear) if (GEAR[x].who === id && !g.on[id]?.[GEAR[x].slot]) (g.on[id] ??= {})[GEAR[x].slot] = x;
  const s = stats(id, level(g), g.on);
  g.party.push({ id, hp: s.hp, en: s.en });
}
/** Who's got it on, if anybody. */
export const worn = (g: Game, x: GearId): HeroId | undefined => (Object.keys(g.on) as HeroId[]).find((id) => g.on[id]?.[GEAR[x].slot] === x);
/** Puts it on them (or takes off whatever's there). There's only one of anything, so whoever had it hasn't now. */
export function wear(g: Game, id: HeroId, slot: Slot, x?: GearId): void {
  if (x && (GEAR[x].slot !== slot || !fits(x, id))) return;
  const was = x && worn(g, x);
  if (was) delete g.on[was]![slot];
  if (x) (g.on[id] ??= {})[slot] = x; else delete g.on[id]?.[slot];
  for (const m of g.party) { const s = stats(m.id, level(g), g.on); m.hp = Math.min(m.hp, s.hp); m.en = Math.min(m.en, s.en); }
}
export const fits = (x: GearId, id: HeroId): boolean => GEAR[x].who === 'any' || GEAR[x].who === id;
/** Which one of them it'd be, this time round. */
export const lately = (g: Pick<Game, 'round'>, x: GearId): GearId => (baseOf(x) + '+'.repeat(Math.min(TIERS, g.round ?? 0))) as GearId;
/** You've come by something. If it's somebody's, and they've nothing on there, on it goes. Says who. (Had one last time? It's that one, only better) */
export function bestow(g: Game, what: GearId): HeroId | null {
  const x = lately(g, what), old = g.gear.find((y) => baseOf(y) === baseOf(x)), by = old && worn(g, old);
  if (old && old !== x) g.gear = g.gear.filter((y) => y !== old);
  if (!g.gear.includes(x)) g.gear.push(x);
  if (by) { g.on[by]![GEAR[x].slot] = x; return g.party.some((m) => m.id === by) ? by : null; }
  const { who, slot } = GEAR[x];
  if (who === 'any' || !g.party.some((m) => m.id === who) || g.on[who]?.[slot]) return null;
  wear(g, who, slot, x);
  return who;
}
/** What there is to buy: the latest of whatever's for somebody who's here, unless they've got something from further on. */
export const wares = (g: Game, ch: number, all: readonly GearId[]): GearId[] => all.filter((b) => !GEAR[b].found && GEAR[b].ch <= ch && g.party.some((m) => m.id === GEAR[b].who)).map((b) => lately(g, b))
  .filter((x) => !g.gear.includes(x) && !g.gear.some((y) => GEAR[y].who === GEAR[x].who && GEAR[y].slot === GEAR[x].slot && (GEAR[y].tier ?? 0) >= (GEAR[x].tier ?? 0) && GEAR[y].ch > GEAR[x].ch));
/** All of it again, from the top. You're as good as you were, with everything you had. So's everybody else. */
export function again(g: Game): Game {
  const n = newGame(), keep = Object.keys(g.flags).filter((k) => /^(weak|taught|trophy|did):/.test(k));
  Object.assign(n, { round: (g.round ?? 0) + 1, how: g.how, xp: g.xp, bolts: g.bolts, bag: g.bag, gear: g.gear, on: g.on, tally: g.tally, odd: g.odd, book: g.book, notes: g.notes, been: g.been, inked: g.inked, secs: g.secs, party: [], flags: Object.fromEntries(keep.map((k) => [k, true])) });
  join(n, 'ultraguy');
  return n;
}
export function rest(g: Game): void {
  for (const m of g.party) { const s = stats(m.id, level(g), g.on); m.hp = s.hp; m.en = s.en; }
}
/** Adds it up, and says who learned what. Levelling up mends you by what you gained. */
export function gain(g: Game, xp: number): { from: number; to: number; learned: { who: HeroId; and?: HeroId; skill: SkillId }[] } {
  const from = level(g);
  g.xp += xp;
  const to = level(g), learned: { who: HeroId; and?: HeroId; skill: SkillId }[] = [];
  if (to > from) for (const m of g.party) {
    const a = stats(m.id, from, g.on), b = stats(m.id, to, g.on);
    m.hp = Math.min(b.hp, m.hp + b.hp - a.hp);
    m.en = Math.min(b.en, m.en + b.en - a.en);
    for (const [at, skill] of HEROES[m.id].learns) if (at > from && at <= to) learned.push({ who: m.id, skill });
  }
  if (to > from) for (const skill of duosOf(g.party.map((m) => m.id), to)) if (SKILLS[skill].lv! > from) { const [who, and] = SKILLS[skill].duo!; learned.push({ who, and, skill }); }
  return { from, to, learned };
}

/** Saves from before there was as much of it. Whatever's new and already behind you has happened. */
export function mend(g: Game): Game {
  // Every chapter's got longer, a bit at a time. If you were past somewhere before it was there, you've been
  if ((g.made ?? 1) < 2 && g.flags.cliffin) for (const f of ['sluice', 'relay', 'answered', ...(g.flags.operator ? ['april'] : [])]) g.flags[f] = true;
  if ((g.made ?? 1) < 3 && g.flags.worksin) for (const f of ['weights', 'quarters', 'cuckood']) g.flags[f] = true;
  if ((g.made ?? 1) < 4) { if (g.flags.back) g.flags.dots = true; if (g.flags.list) g.flags.redpen = true; if (g.flags.backlog) g.flags.inks = g.flags.envelope = true; if (g.flags.desk) for (const f of ['lock', 'stapled', 'folder']) g.flags[f] = true; }
  // One more place in every chapter: if you'd got past where it goes, you've been
  if ((g.made ?? 1) < 5) for (const [past, ...of] of [['gate', 'short', 'posts'], ['operator', 'lit', 'lamps'], ['back', 'signal', 'points'], ['list', 'rhymed', 'rhymes'], ['next', 'watered', 'drips'], ['franked', 'chain', 'address'], ['auditmet', 'temper', 'marbles'], ['slip', 'fed', 'code'], ['fold', 'bagged', 'eggs']]) if (g.flags[past]) for (const f of of) g.flags[f] = true;
  // The long ways round: if you were past where one goes, you've been along it. (It's still there, for a walk)
  if ((g.made ?? 1) < 6) for (const [past, map, ...of] of [['cliffin', 'dunes', 'dunesin', 'dunesmid'], ['worksin', 'lineside', 'linein', 'linemid'], ['folder', 'leads', 'leadsin', 'leadsmid'], ['watered', 'shelf', 'shelfin', 'shelfmid'], ['office', 'round', 'roundin', 'roundmid'], ['chain', 'lastpost', 'lastin', 'lastmid'], ['stacks', 'brollies', 'brollyin', 'brollymid'], ['serving', 'hedges', 'hedgein', 'hedgemid'], ['windows', 'offices', 'officesin', 'officemid'], ['bagged', 'sums', 'sumsin', 'summid'], ['corner', 'dotted', 'dottedin', 'dottedmid']]) if (g.flags[past]) { for (const f of of) g.flags[f] = true; if (g.been && !g.been.includes(map)) g.been.push(map); }
  // The clock's got an inside now. If you'd seen TICK, you've been up it; and nobody's left stood where the top used to be
  if ((g.made ?? 1) < 7) { if (g.flags.tick) for (const f of ['towerin', 'towermid', 'towertop']) g.flags[f] = true; if (g.map === 'works' && g.z < 13) { g.x = 17.5; g.z = 11; } }
  // And there's more stairs: the lighthouse's, the ones up behind THE STACKS, and the ones to the windows
  if ((g.made ?? 1) < 8) for (const [past, ...of] of [['lightin', 'lightupin', 'lightupmid'], ['auditmet', 'galleryin', 'gallerymid'], ['windows', 'backin', 'backmid']]) if (g.flags[past]) for (const f of of) g.flags[f] = true;
  g.made = MADE;
  g.bag = { ...empty(), ...g.bag };
  g.tally ??= { won: 0, push: 0, dodge: 0 };
  if (!g.book) { g.book = {}; recall(g); }
  g.been ??= guess(g);
  if (!g.on) {
    g.on = {};
    // (It all used to count at once: the best of each goes on)
    for (const slot of SLOT_IDS) for (const x of g.gear.filter((i) => GEAR[i]?.slot === slot).sort((a, b) => GEAR[a].price - GEAR[b].price)) { const who = GEAR[x].who; if (who !== 'any') (g.on[who] ??= {})[slot] = x; }
    // Chapter One's longer than it was. If you'd got to the end of it, you've done all of it
    const done = g.flags.ch2 ? ['woodkey', 'gate', 'pip', 'mayor', 'wood', 'queue', 'nearly', 'hob', 'lent', 'grind', 'bridge', 'bridge2', 'reunion', 'woodgate', 'pair', 'campfire', 'home', 'do', 'morning', 'handle'] : g.flags.pip ? ['woodkey', 'queue'] : g.flags.wood ? ['woodkey'] : [];
    for (const f of done) g.flags[f] = true;
    // And the wood's not the shape it was
    if (g.map === 'wood') Object.assign(g, { x: 16, z: 64 });
    if (g.fire.map === 'wood') g.fire = { map: 'wood', x: 16, z: 64 };
  }
  return g;
}
