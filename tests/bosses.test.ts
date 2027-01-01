import { describe, expect, it } from 'vitest';
import { BOSSES } from '../src/bosses';
import { FOES, type FoeId } from '../src/game/data';

describe('bosses', () => {
  const big = (Object.keys(FOES) as FoeId[]).filter((id) => FOES[id].boss);
  it.each(big)('%s knows how to turn up, and how to go', (id) => { expect(BOSSES[id]).toBeDefined(); expect(BOSSES[id]![2].length).toBeLessThan(40); });
});
