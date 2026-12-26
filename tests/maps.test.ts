import { describe, expect, it } from 'vitest';
import { FOES, type FoeId } from '../src/game/data';
import { getMap } from '../src/game/maps';
import { reach } from './reach';

const FROM: Record<string, [number, number]> = { halfway: [19, 30], wood: [16, 65], harbour: [22, 31], cliff: [16, 60], junction: [21, 32], works: [17, 58], back: [18, 82], desk: [15, 25] };
describe.each(Object.keys(FROM))('%s', (id) => {
  const m = getMap(id), got = reach(m, ...FROM[id]);
  const near = (x: number, z: number, r: number) => [...got].some((k) => Math.hypot((k % m.w) + 0.5 - x, Math.floor(k / m.w) + 0.5 - z) < r);
  it.each(m.npcs.map((n) => [n.id, n] as const))('lets you up to %s', (_i, n) => expect(near(n.x, n.z, FOES[n.who as FoeId]?.boss ? 3.4 : 2)).toBe(true));
  it.each(m.things.filter((t) => t.id && !['stall', 'clock', 'hauler'].includes(t.kind)).map((t) => [t.id, t] as const))('lets you up to %s', (_i, t) => expect(near(t.x + 0.5, t.z + 0.5, 1.6)).toBe(true));
  it('puts you down somewhere you can stand', () => { for (const e of m.exits) { const c = getMap(e.to).at(e.x, e.z); expect(c && !c.solid, `${id} to ${e.to}`).toBe(true); } if (m.stop) expect(m.at(...m.stop)!.solid).toBe(false); });
  it('lets you out', () => { for (const e of m.exits) expect(near((e.x0 + e.x1) / 2, (e.z0 + e.z1) / 2, 2)).toBe(true); });
});
