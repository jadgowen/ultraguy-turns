import { beforeEach, describe, expect, it, vi } from 'vitest';
import { newGame } from '../src/game/party';
import { SLOTS, latest, load, save, taken, useSlot } from '../src/save';

const kept = new Map<string, string>();
vi.stubGlobal('localStorage', { getItem: (k: string) => kept.get(k) ?? null, setItem: (k: string, v: string) => void kept.set(k, v), removeItem: (k: string) => void kept.delete(k) });
const all = () => Array.from({ length: SLOTS }, (_, i) => load(i)), game = (bolts: number) => ({ ...newGame(), bolts });
describe('keeping it', () => {
  beforeEach(() => { kept.clear(); useSlot(0); });
  it('has three, and one never touches another', () => {
    expect(SLOTS).toBe(3); expect(latest(all())).toBe(-1);
    for (let i = 0; i < SLOTS; i++) { useSlot(i); expect(save(game(100 + i))).toBe(true); }
    useSlot(1); save(game(7));
    expect(all().map((g) => g?.bolts)).toEqual([100, 7, 102]);
  });
  it('finds the game you’d got before there were three', () => {
    kept.set('ultraguy-turns', JSON.stringify(game(55)));
    expect(all().map((g) => g?.bolts)).toEqual([55, undefined, undefined]); expect(latest(all())).toBe(0);
  });
  it('carries on with whichever you were last playing', () => {
    useSlot(2); save(game(1)); useSlot(1); save(game(2)); expect(latest(all())).toBe(1);
    kept.delete('ultraguy-turns-2'); expect(latest(all())).toBe(2);
  });
  it('knows when there’s something in there it can’t read', () => { kept.set('ultraguy-turns-3', '{oh no'); expect(load(2)).toBeNull(); expect(taken(2)).toBe(true); expect(taken(1)).toBe(false); });
});
