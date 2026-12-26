import { describe, expect, it } from 'vitest';
import { getMap } from '../src/game/maps';
import { reach } from './reach';

describe.each(['halfway', 'wood'])('%s', (id) => {
  const m = getMap(id), got = reach(m, ...(id === 'wood' ? [16, 65] : [19, 30]) as [number, number]);
  const near = (x: number, z: number, r: number) => [...got].some((k) => Math.hypot((k % m.w) + 0.5 - x, Math.floor(k / m.w) + 0.5 - z) < r);
  it.each(m.npcs.map((n) => [n.id, n] as const))('lets you up to %s', (_i, n) => expect(near(n.x, n.z, n.who === 'turnstile' ? 3.4 : 2)).toBe(true));
  it.each(m.things.filter((t) => t.id && t.kind !== 'stall').map((t) => [t.id, t] as const))('lets you up to %s', (_i, t) => expect(near(t.x + 0.5, t.z + 0.5, 1.6)).toBe(true));
  it('lets you out', () => { for (const e of m.exits) expect(near((e.x0 + e.x1) / 2, (e.z0 + e.z1) / 2, 2)).toBe(true); });
});
