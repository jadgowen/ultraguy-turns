// Somebody sensible, but not clever: heals when it's bad, waits when something's winding up, hits what's weak.
import { Battle, type Command, type Unit } from '../src/game/battle';
import { FOES, SKILLS, type FoeId, type HeroId } from '../src/game/data';
import { gain, newGame, rest, type Game } from '../src/game/party';

export function rng(seed: number): () => number {
  return () => { seed = (seed + 0x6d2b79f5) | 0; let t = Math.imul(seed ^ (seed >>> 15), 1 | seed); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}
export function choose(b: Battle, u: Unit): Command {
  const us = b.alive('us'), them = b.alive('them'), has = (s: string) => u.skills.includes(s as never) && u.en >= SKILLS[s as 'shoot'].cost;
  const worst = us.reduce((a, c) => (c.hp / c.maxHp < a.hp / a.maxHp ? c : a)), dead = b.units.find((x) => x.side === 'us' && x.hp <= 0);
  const skill = (s: string, at: string): Command => ({ do: 'skill', skill: s as never, at, goes: u.goes });
  if (them.some((t) => FOES[t.key as FoeId].yields && t.hp <= t.maxHp / 2)) return { do: 'wait' };
  if (dead && has('jump')) return skill('jump', dead.id);
  if (dead && b.bag.fuse > 0) return { do: 'item', item: 'fuse', at: dead.id };
  if (them.some((t) => t.winding) && u.goes < 3) return { do: 'wait' };
  if (dead && has('again')) return skill('again', u.id);
  const many = us.filter((x) => x.hp < x.maxHp * 0.55).length > 1;
  if (worst.hp < worst.maxHp * 0.42 || many) {
    for (const s of many ? ['mend', 'boiler', 'repair', 'redraw', 'patch'] : ['redraw', 'patch', 'mend', 'repair', 'boiler']) if (has(s)) return skill(s, SKILLS[s as 'patch'].aim === 'ally' ? worst.id : u.id);
    if (worst.hp < worst.maxHp * 0.42) for (const i of ['flask', 'orange'] as const) if (b.bag[i] > 0) return { do: 'item', item: i, at: worst.id };
  }
  if (b.g.once >= 100 && us.length > 1 && them.some((t) => t.maxHp > 100)) return { do: 'once', at: them[0].id };
  const t = them.reduce((a, c) => (c.hp < a.hp ? c : a));
  const attacks = u.skills.filter((s) => SKILLS[s].power && u.en >= SKILLS[s].cost + 6 && (SKILLS[s].aim === 'foe' || them.length > 1));
  const good = attacks.find((s) => SKILLS[s].el && t.known.includes(SKILLS[s].el!));
  return skill(good && them[0].maxHp > 40 ? good : u.fight, t.id);
}
export function play(g: Game, foes: readonly FoeId[], rnd: () => number, rescue: readonly HeroId[] = []): { won: boolean; turns: number; b: Battle } {
  const b = new Battle(g, foes, g.bag, rnd, rescue);
  let turns = 0;
  while (!b.over && turns < 600) { const { unit } = b.next(); b.act(unit, unit.side === 'us' ? choose(b, unit) : b.think(unit)); turns++; }
  const won = b.over === 'won', w = b.finish();
  if (won) { gain(g, w.xp); g.bolts += w.bolts; for (const i of w.found) g.bag[i]++; }
  return { won, turns, b };
}
export { newGame, rest };
