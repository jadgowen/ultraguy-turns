import { describe, expect, it } from 'vitest';
import { proper } from '../src/backup';
import { FOES, type FoeId } from '../src/game/data';
import { again, newGame } from '../src/game/party';
import { tough } from '../src/game/tough';
const ids = Object.keys(FOES) as FoeId[], at = (how?: 'gentle' | 'hard') => ({ ...newGame(), how });
describe('how hard', () => {
  it('leaves everything as it was, if you don’t say', () => { for (const k of ids) if (!FOES[k].grows) expect(tough(at(), k), k).toBe(FOES[k]); });
  it('goes gentle, as it comes, hard, for every one of them', () => { for (const k of ids) { const [e, n, h] = [at('gentle'), at(), at('hard')].map((g) => tough(g, k)); for (const s of ['hp', 'atk', 'mag'] as const) { expect(e.stats[s], k).toBeLessThanOrEqual(n.stats[s]); expect(h.stats[s], k).toBeGreaterThanOrEqual(n.stats[s]); } expect(e.xp).toBe(n.xp); expect(h.xp).toBe(n.xp); } });
  it('goes with you: into a copy, and round again', () => { expect(proper(JSON.parse(JSON.stringify(at('hard'))))!.how).toBe('hard'); expect(proper({ ...at(), how: 'silly' })!.how).toBeUndefined(); expect(again(at('gentle')).how).toBe('gentle'); });
});
