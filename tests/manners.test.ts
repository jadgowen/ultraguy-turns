// Everybody's got something to say for themselves, and it fits in a bubble.
import { expect, it, vi } from 'vitest';
vi.hoisted(() => { const no = { getItem: () => null, setItem: () => undefined, removeItem: () => undefined }; Object.assign(globalThis, { localStorage: no }); });
const { MANNERS } = await import('../src/manners'), { FOES } = await import('../src/game/data');
it('has manners for everything that wants a go', () => {
  expect(Object.keys(MANNERS).sort()).toEqual(Object.keys(FOES).sort());
  for (const [, ...says] of Object.values(MANNERS)) for (const s of says.slice(0, 3)) { expect(s!.length).toBeGreaterThan(0); expect(s!.length).toBeLessThan(30); expect(s).not.toMatch(/'/); }
});
