import { expect, it } from 'vitest';
import { PACKS } from '../src/game/data';
import { gain, join, level } from '../src/game/party';
import { newGame, play, rest, rng } from './bot';

/** The wood, as somebody'd go through it: some fights, CULL, a sit by the fire, some more, another sit, and TURNSTILE. */
it('is a fair walk through the wood', () => {
  const runs = process.env.BALANCE ? 1500 : 150;
  let near = 0, deep = 0, boss = 0, lv = 0, turns = 0, fights = 0, fightTurns = 0;
  for (let i = 0; i < runs; i++) {
    const r = rng(i * 77 + 5), g = newGame(), pick = <T,>(a: readonly T[]) => a[Math.floor(r() * a.length)];
    g.bag.orange += 3;
    let ok = true;
    const go = (from: 'near' | 'deep', n: number) => { for (let k = 0; k < n && ok; k++) { const p = play(g, pick(PACKS[from]), r); ok = p.won; fights++; fightTurns += p.turns; } };
    go('near', 6); if (!ok) continue; near++;
    join(g, 'cull'); rest(g);
    go('deep', 5); if (!ok) continue; deep++;
    rest(g); gain(g, 0); lv += level(g);
    const p = play(g, ['turnstile'], r); turns += p.turns;
    if (p.won) boss++;
  }
  const pc = (n: number, of = runs) => Math.round((100 * n) / of);
  console.log(`first half ${pc(near)}%  second half ${pc(deep, near)}%  TURNSTILE ${pc(boss, deep)}% at level ${(lv / deep).toFixed(1)}, in ${(turns / deep).toFixed(0)} turns.  a fight: ${(fightTurns / fights).toFixed(1)} turns`);
  expect(near / runs).toBeGreaterThan(0.85);
  expect(deep / near).toBeGreaterThan(0.85);
  expect(boss / deep).toBeGreaterThan(0.5);
  expect(boss / deep).toBeLessThan(0.97);
});
