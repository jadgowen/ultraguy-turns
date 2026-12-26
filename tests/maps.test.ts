import { describe, expect, it } from 'vitest';
import { FOES, type FoeId } from '../src/game/data';
import { getMap, middle } from '../src/game/maps';
import { FROM } from './from';
import { reach } from './reach';

describe.each(Object.keys(FROM))('%s', (id) => {
  const m = getMap(id), got = reach(m, ...FROM[id]);
  const near = (x: number, z: number, r: number) => [...got].some((k) => Math.hypot((k % m.w) + 0.5 - x, Math.floor(k / m.w) + 0.5 - z) < r);
  it.each(m.npcs.map((n) => [n.id, n] as const))('lets you up to %s', (_i, n) => expect(near(n.x, n.z, FOES[n.who as FoeId]?.boss ? 4 : n.over ? 3 : 2)).toBe(true));
  it.each(m.things.filter((t) => t.id && !['stall', 'clock', 'hauler', 'drawbridge'].includes(t.kind)).map((t) => [t.id, t] as const))('lets you up to %s', (_i, t) => expect(near(...middle(t), 2)).toBe(true));
  // (All of you, not just the middle: half in a lamp post's no good to anybody)
  it('puts you down somewhere you can stand', () => { for (const e of m.exits) for (const [a, b] of [[0, 0], [-0.3, -0.18], [0.3, -0.18], [-0.3, 0.18], [0.3, 0.18]]) { const c = getMap(e.to).at(e.x + a, e.z + b); expect(c && !c.solid, `${id} to ${e.to}`).toBe(true); } if (m.stop) expect(m.at(...m.stop)!.solid).toBe(false); });
  it('lets you out', () => { for (const e of m.exits) expect(near((e.x0 + e.x1) / 2, (e.z0 + e.z1) / 2, 2)).toBe(true); });
});
