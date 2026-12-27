// Somebody sensible, but not clever: heals when it's bad, waits when something's winding up, hits what's weak.
import { Battle, type Command, type Unit } from '../src/game/battle';
import { FOES, SKILLS, type FoeId, type HeroId } from '../src/game/data';
import { KNACK, type Timing } from '../src/game/timing';
import { gain, newGame, rest, type Game } from '../src/game/party';

export function rng(seed: number): () => number {
  return () => { seed = (seed + 0x6d2b79f5) | 0; let t = Math.imul(seed ^ (seed >>> 15), 1 | seed); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}
export function choose(b: Battle, u: Unit): Command {
  const us = b.alive('us'), them = b.alive('them'), has = (s: string) => u.skills.includes(s as never) && u.en >= SKILLS[s as 'shoot'].cost;
  const worst = us.reduce((a, c) => (c.hp / c.maxHp < a.hp / a.maxHp ? c : a)), dead = b.units.find((x) => x.side === 'us' && x.hp <= 0);
  // Off, if you're in a state (or there's a full stop over you), and somebody better's sat about
  const outs = b.outs(u), fit = [...b.ready].sort((x, y) => y.hp / y.maxHp - x.hp / x.maxHp)[0];
  const off = outs.find((x) => x !== u) ?? (outs.includes(u) && (u.dotted || u.hp < u.maxHp * 0.35) ? u : undefined);
  if (off && fit && (off.dotted || fit.hp > fit.maxHp * 0.5)) return { do: 'swap', out: off.id, who: fit.id };
  const skill = (s: string, at: string): Command => ({ do: 'skill', skill: s as never, at, goes: u.goes });
  if (them.some((t) => FOES[t.key as FoeId].yields && t.hp <= t.maxHp / 2)) return { do: 'wait' };
  if (dead && has('jump')) return skill('jump', dead.id);
  if (dead && b.bag.fuse > 0) return { do: 'item', item: 'fuse', at: dead.id };
  if (them.some((t) => t.winding) && u.goes < 3) return { do: 'wait' };
  if (dead && has('again')) return skill('again', u.id);
  const many = us.filter((x) => x.hp < x.maxHp * 0.55).length > 1;
  if (worst.hp < worst.maxHp * 0.42 || many) {
    for (const s of many ? ['mend', 'boiler', 'repair', 'redraw', 'patch'] : ['redraw', 'patch', 'mend', 'repair', 'boiler']) if (has(s)) return skill(s, SKILLS[s as 'patch'].aim === 'ally' ? worst.id : u.id);
    if (worst.hp < worst.maxHp * 0.42) for (const i of ['flask', 'orange', 'bun'] as const) if (b.bag[i] > 0) return { do: 'item', item: i, at: worst.id };
  }
  if (us.length === 1 && worst.hp < worst.maxHp * 0.5 && b.bag.urn > 0) return { do: 'item', item: 'urn', at: u.id };
  if (b.g.once >= 100 && us.length > 1 && them.some((t) => t.maxHp > 100)) return { do: 'once', at: them[0].id };
  const t = them.reduce((a, c) => (c.hp < a.hp ? c : a));
  // With somebody, if there's somebody big, and it's not going to leave either of them short
  const two = b.duos(u).filter((d) => d.ok && SKILLS[d.skill].power && Math.min(u.en, d.pal.en) >= SKILLS[d.skill].cost * 2 && (SKILLS[d.skill].aim === 'foe' || them.length > 1));
  if (two.length && t.maxHp > 250 && !u.goes) return skill((two.find((d) => t.known.includes(SKILLS[d.skill].el!)) ?? two[two.length - 1]).skill, t.id);
  const attacks = u.skills.filter((s) => SKILLS[s].power && u.en >= SKILLS[s].cost + 6 && (SKILLS[s].aim === 'foe' || them.length > 1));
  const good = attacks.find((s) => SKILLS[s].el && t.known.includes(SKILLS[s].el!));
  return skill(good && them[0].maxHp > 40 ? good : u.fight, t.id);
}
/** How good its hands are: how often it pushes in, how often it dodges when it doesn't, and how it does with its own. */
export const HANDS = { none: null, auto: { push: 0, dodge: 1, well: [0, 0, 1, 0] }, some: { push: 0.15, dodge: 0.55, well: [0.25, 0.3, 0.3, 0.15] }, good: { push: 0.6, dodge: 0.85, well: [0.03, 0.07, 0.25, 0.65] } } as const;
export type Hands = keyof typeof HANDS;
function hands(u: Unit, h: Hands, rnd: () => number): Timing {
  const o = HANDS[h];
  if (!o) return {};
  if (u.side === 'them') return { guard: [0, 0, 0, 0, 0].map(() => (rnd() < o.push ? 'push' : rnd() < o.dodge ? 'dodge' : null)) };
  let r = rnd();
  return KNACK.includes(u.key as HeroId) ? { well: o.well.findIndex((w) => (r -= w) <= 0) } : {};
}
export function play(g: Game, foes: readonly FoeId[], rnd: () => number, rescue: readonly HeroId[] = [], h: Hands = 'none'): { won: boolean; turns: number; theirs: number; b: Battle } {
  const b = new Battle(g, foes, g.bag, rnd, rescue);
  let turns = 0, theirs = 0;
  while (!b.over && turns < 600) { let { unit } = b.next(), c = unit.side === 'us' ? choose(b, unit) : b.think(unit);
    if (c.do === 'swap' && c.out === unit.id) { b.act(unit, c); unit = b.unit(c.who); c = choose(b, unit); }
    b.act(unit, c, b.timed ? hands(unit, h, rnd) : {}); while (b.short) b.bring(b.ready.reduce((x, y) => (y.hp > x.hp ? y : x)).id);
    turns++; if (unit.side === 'them') theirs++; }
  const won = b.over === 'won', w = b.finish();
  if (won) { gain(g, w.xp); g.bolts += w.bolts; for (const i of w.found) g.bag[i]++; }
  return { won, turns, theirs, b };
}
export { newGame, rest };
