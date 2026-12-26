import { describe, expect, it } from 'vitest';
import { FOES, type FoeId } from '../src/game/data';
import { getMap, middle } from '../src/game/maps';
import { reach } from './reach';

const FROM: Record<string, [number, number]> = { halfway: [19, 30], wood: [16, 65], nearly: [20, 33], deep: [16, 57], gate: [17, 35], plots: [39, 17], inn: [13, 13], mayors: [13, 12], workshop: [13, 13], studio: [13, 12], mill: [13, 12], cellar: [13, 18], nans: [13, 12], harbour: [22, 31], cliff: [16, 60], junction: [21, 32], works: [17, 58], back: [18, 82], desk: [15, 25] };
describe.each(Object.keys(FROM))('%s', (id) => {
  const m = getMap(id), got = reach(m, ...FROM[id]);
  const near = (x: number, z: number, r: number) => [...got].some((k) => Math.hypot((k % m.w) + 0.5 - x, Math.floor(k / m.w) + 0.5 - z) < r);
  it.each(m.npcs.map((n) => [n.id, n] as const))('lets you up to %s', (_i, n) => expect(near(n.x, n.z, FOES[n.who as FoeId]?.boss ? 3.4 : n.over ? 3 : 2)).toBe(true));
  it.each(m.things.filter((t) => t.id && !['stall', 'clock', 'hauler', 'drawbridge'].includes(t.kind)).map((t) => [t.id, t] as const))('lets you up to %s', (_i, t) => expect(near(...middle(t), 2)).toBe(true));
  it('puts you down somewhere you can stand', () => { for (const e of m.exits) { const c = getMap(e.to).at(e.x, e.z); expect(c && !c.solid, `${id} to ${e.to}`).toBe(true); } if (m.stop) expect(m.at(...m.stop)!.solid).toBe(false); });
  it('lets you out', () => { for (const e of m.exits) expect(near((e.x0 + e.x1) / 2, (e.z0 + e.z1) / 2, 2)).toBe(true); });
});
