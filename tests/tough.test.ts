import { describe, expect, it } from 'vitest';
import { proper } from '../src/backup';
import { FOES, type FoeId } from '../src/game/data';
import { Battle } from '../src/game/battle';
import { PACKS, type HeroId } from '../src/game/data';
import { again, newGame, xpFor } from '../src/game/party';
import { AT, pace, tough } from '../src/game/tough';
const ids = Object.keys(FOES) as FoeId[], at = (how?: 'gentle' | 'hard') => ({ ...newGame(), how });
describe('how hard', () => {
  it('leaves everything as it was, if you don’t say', () => { for (const k of ids) if (!FOES[k].grows) expect(tough(at(), k), k).toBe(FOES[k]); });
  it('goes gentle, as it comes, hard, for every one of them', () => { for (const k of ids) { const [e, n, h] = [at('gentle'), at(), at('hard')].map((g) => tough(g, k)); for (const s of ['hp', 'atk', 'mag'] as const) { expect(e.stats[s], k).toBeLessThanOrEqual(n.stats[s]); expect(h.stats[s], k).toBeGreaterThanOrEqual(n.stats[s]); } expect(e.xp).toBe(n.xp); expect(h.xp).toBe(n.xp); } });
  it('goes with you: into a copy, and round again', () => { expect(proper(JSON.parse(JSON.stringify(at('hard'))))!.how).toBe('hard'); expect(proper({ ...at(), how: 'silly' })!.how).toBeUndefined(); expect(again(at('gentle')).how).toBe('gentle'); });
});

describe('whose go it is', () => {
  // PIP had three goes before anything in Chapter Eight had one, once
  const four: HeroId[] = ['ultraguy', 'pip', 'dash', 'stile'], sides = (['high', 'white', 'behind', 'post', 'stacks', 'waiting', 'windows', 'farend'] as const).flatMap((p) => PACKS[p].map((foes) => [p, foes] as const));
  const lines = (foes: readonly FoeId[]) => Array.from({ length: 30 }, (_, i) => { const g = newGame(); g.xp = xpFor(Math.round(Math.max(...foes.map((k) => AT[k])) * 1.12)); g.party = four.map((id) => ({ ...g.party[0], id })); let n = i; return new Battle(g, foes, g.bag, () => ((n = (n * 7 + 3) % 31) / 31)).order(60); });
  it('is nobody’s twice before any of them have had one, if you’re only waiting', () => { for (const [p, foes] of sides) for (const o of lines(foes)) { const k = o.findIndex((x) => x.startsWith('foe')), first = o.slice(0, k); expect(new Set(first).size, `${p} ${foes}: ${first}`).toBe(first.length); } });
  it('is still sooner, if you’re quicker', () => { for (const lv of [3, 12, 30, 50, 99]) { expect(pace(30, lv)).toBeGreaterThan(pace(27, lv)); expect(pace(30, lv, { lv, id: 'seat' })).toBeGreaterThan(pace(20, lv, { lv, id: 'seat' })); } });
  it('is just as it was, at the start', () => { expect(pace(13, 3)).toBe(13); expect(pace(8, 3, { lv: 3, id: 'bud' })).toBe(8); });
});
