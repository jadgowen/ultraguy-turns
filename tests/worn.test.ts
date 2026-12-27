// You can see everything that anybody's got on.
import { describe, expect, it } from 'vitest';
import { GEAR, GEAR_IDS, HEROES, type HeroId } from '../src/game/data';
import type { Sheet } from '../src/art/pix';
import type { On } from '../src/art/worn';
import { plainly } from '../src/art/worn';

// Something to draw on, that only remembers what went where
const paper = () => { const dots = new Map<string, string>(); const g = { fillStyle: '', fillRect(x: number, y: number) { dots.set(`${x},${y}`, g.fillStyle); } }; return { dots, width: 0, height: 0, getContext: () => g }; };
Object.assign(globalThis, { document: { createElement: paper } });
const { hero, KINDS } = await import('../src/art/ug'), { cull, dash, pip, rivet, stile, tock } = await import('../src/art/cast');
const DRAW: Record<HeroId, (on: On) => Sheet> = { ultraguy: (on) => hero(KINDS.helmet, undefined, on), pip, rivet, cull, tock, dash, stile };
/** One frame, from the ground up and the middle out, so it doesn't matter if there's more room round it. */
const frame = (s: Sheet, f: string): string => { const i = s.names[f], d = (s.canvas as unknown as ReturnType<typeof paper>).dots; return [...d].filter(([k]) => Math.floor(+k.split(',')[0] / s.w) === i).map(([k, c]) => { const [x, y] = k.split(',').map(Number); return `${x - i * s.w - s.w / 2},${y - s.h},${c}`; }).sort().join(' '); };

describe('what everybody’s got on', () => {
  for (const id of Object.keys(HEROES) as HeroId[]) it(`shows, on ${HEROES[id].name}`, () => {
    const none = DRAW[id]({}), all = GEAR_IDS.filter((x) => GEAR[x].who === id || GEAR[x].who === 'any'), seen = new Map<string, string>();
    for (const x of all) {
      const s = DRAW[id]({ [GEAR[x].slot]: x });
      for (const f of ['s0', 'idle0']) expect(frame(s, f), `${x} ${f}`).not.toBe(frame(none, f));
      // And there's no two alike
      const now = frame(s, 'idle0'); expect(seen.get(now), `${x} looks like ${seen.get(now)}`).toBeUndefined(); seen.set(now, x);
      expect(Object.keys(s.names)).toEqual(Object.keys(none.names));
    }
  });
  it('is the same thing, however good it’s got', () => { expect(plainly({ hands: 'barrel++', body: undefined })).toEqual({ hands: 'barrel' }); });
});
