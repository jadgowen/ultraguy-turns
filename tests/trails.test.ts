// The long ways between places: they've got to BE long, you've got to be able to get at everything along them, and they go through.
import { describe, expect, it } from 'vitest';
import { getMap, nearest } from '../src/game/maps';
import { FROM } from './from';
import { reach } from './reach';

const LONG = ['leads', 'shelf', 'round', 'lastpost', 'brollies', 'hedges', 'offices', 'sums', 'dotted', 'dunes', 'lineside', 'lightup', 'gallery', 'backstairs'];
describe.each(LONG)('%s', (id) => {
  const m = getMap(id), got = reach(m, ...FROM[id]), cells = [...got].map((k) => [(k % m.w) + 0.5, Math.floor(k / m.w) + 0.5]);
  const npcs = m.npcs.map((n) => ({ n, x: n.x, z: n.z })), seen = new Map<string, number>();
  for (const [x, z] of cells) for (const f of ['n', 's', 'e', 'w'] as const) { const n = nearest(m, npcs, x, z, f, {}), k = n ? (n.kind === 'npc' ? n.npc.id : n.id) : null; if (k) seen.set(k, (seen.get(k) ?? 0) + 1); }
  it('lets you at everything', () => { expect([...m.things.flatMap((t) => (t.id ? [t.id] : [])), ...m.npcs.map((n) => n.id)].filter((k) => (seen.get(k) ?? 0) < 3)).toEqual([]); });
  it('gives everybody some room', () => { expect(m.npcs.flatMap((n) => m.things.filter((t) => t.id && Math.hypot(t.x + 0.5 - n.x, t.z + 0.5 - n.z) < 1.7).map((t) => `${n.id} ${n.x},${n.z} / ${t.id} ${t.x},${t.z}`))).toEqual([]); expect(m.npcs.flatMap((a, i) => m.npcs.slice(i + 1).filter((b) => Math.hypot(a.x - b.x, a.z - b.z) < 2.4).map((b) => `${a.id} / ${b.id}`))).toEqual([]); });
  it('has nobody in the way', () => {
    const [sx, sz] = FROM[id], q = [[sx, sz]], ok = new Set([sz * m.w + sx]), body = (x: number, z: number) => m.npcs.some((n) => Math.hypot(n.x - x - 0.5, n.z - z - 0.5) < 1);
    for (const [a, b] of q) for (const [c, d] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const u = a + c, v = b + d, k = v * m.w + u; if (u < 0 || u >= m.w || !got.has(k) || ok.has(k) || body(u, v) || Math.abs(m.height(u + 0.5, v + 0.5) - m.height(a + 0.5, b + 0.5)) > 0.6) continue; ok.add(k); q.push([u, v]); }
    const near = (x: number, z: number, r: number) => q.some(([a, b]) => Math.hypot(a + 0.5 - x, b + 0.5 - z) <= r);
    expect([...m.things.filter((t) => t.id && !near(t.x + 0.5, t.z + 0.5, 1.5)).map((t) => `${t.id} ${t.x},${t.z}`), ...m.npcs.filter((n) => !near(n.x, n.z, 1.5)).map((n) => `${n.id} ${n.x},${n.z}`), ...m.exits.filter((e) => !q.some(([a, b]) => a + 0.5 >= e.x0 && a + 0.5 <= e.x1 && b + 0.5 >= e.z0 && b + 0.5 <= e.z1)).map((e) => `out to ${e.to}`)]).toEqual([]);
  });
  it('is a proper walk, and comes out the other end', () => {
    const [sx, sz] = FROM[id], far = new Map([[sz * m.w + sx, 0]]), q = [sz * m.w + sx];
    for (const k of q) for (const d of [1, -1, m.w, -m.w]) { const a = k + d, x = k % m.w, u = a % m.w; if (!got.has(a) || far.has(a) || Math.abs(u - x) > 1 || Math.abs(m.height(u + 0.5, Math.floor(a / m.w) + 0.5) - m.height(x + 0.5, Math.floor(k / m.w) + 0.5)) > 0.6) continue; far.set(a, far.get(k)! + 1); q.push(a); }
    const ends = m.exits.map((e) => Math.min(...[...far].filter(([k]) => { const x = (k % m.w) + 0.5, z = Math.floor(k / m.w) + 0.5; return x >= e.x0 && x <= e.x1 && z >= e.z0 && z <= e.z1; }).map(([, n]) => n)));
    expect(ends.length).toBe(2); expect(Math.max(...ends)).toBeLessThan(210); expect(Math.max(...ends)).toBeGreaterThan(70);
  });
});
