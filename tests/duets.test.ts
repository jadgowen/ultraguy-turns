import { expect, it } from 'vitest';
import { DUETS, SOLOS } from '../src/duets';
import { DUOS, HEROES, HERO_IDS, SKILLS } from '../src/game/data';

it('has something to look at for everything it takes two for, and nothing for anything else', () => { expect(Object.keys(DUETS).sort()).toEqual([...DUOS].sort()); });
it('has everybody doing something with somebody, and a big one of their own', () => {
  for (const id of HERO_IDS) { expect(DUOS.filter((s) => SKILLS[s].duo!.includes(id)).length, id).toBeGreaterThan(1); expect(HEROES[id].learns.some(([, s]) => SOLOS[s]), id).toBe(true); }
});
