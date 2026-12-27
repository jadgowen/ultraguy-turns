// Whoever's got something to say by the fire has got to be there to say it.
import { describe, expect, it } from 'vitest';
import type { HeroId } from '../src/game/data';
import { HEROES } from '../src/game/data';
import { join, newGame } from '../src/game/party';
import { FIRES, saying } from '../src/story/fires';
const at = (party: string[], ...flags: string[]) => { const g = newGame(); for (const p of party) join(g, p as HeroId); for (const f of flags) g.flags[f] = true; return g; };
describe('by the fire', () => {
  it('only has you talking if you’re there', () => { for (const x of FIRES) for (const [w] of x.say) if (w in HEROES) expect(x.who, x.id).toContain(w); });
  it('says each of them once, and then lets you be', () => {
    const g = at(['pip', 'rivet', 'cull', 'tock', 'dash', 'stile'], 'finished'), said: string[] = [];
    for (let x = saying(g); x; x = saying(g)) { said.push(x.id); g.flags[`fire:${x.id}`] = true; }
    expect(new Set(said).size).toBe(said.length); expect(said[0]).toBe('all'); expect(said.length).toBe(FIRES.filter((x) => !x.when).length + 1);
  });
  it('has nothing to say on his own', () => expect(saying(at([]))).toBeUndefined());
  it('keeps to what’s going on', () => { expect(saying(at(['pip'], 'pip'))?.id).toBe('first'); expect(saying(at(['pip', 'rivet'], 'pip', 'gate'))?.id).toBe('handles'); expect(saying(at(['dash', 'stile'], 'took', 'stile'))?.id).toBe('five'); });
});
