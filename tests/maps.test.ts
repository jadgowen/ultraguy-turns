import { describe, expect, it } from 'vitest';
import { FOES, type FoeId } from '../src/game/data';
import { getMap, middle, placeIds } from '../src/game/maps';
import { FROM } from './from';
import { reach } from './reach';

describe.each(Object.keys(FROM))('%s', (id) => {
  const m = getMap(id), got = reach(m, ...FROM[id]);
  const near = (x: number, z: number, r: number) => [...got].some((k) => Math.hypot((k % m.w) + 0.5 - x, Math.floor(k / m.w) + 0.5 - z) < r);
  it.each(m.npcs.map((n) => [n.id, n] as const))('lets you up to %s', (_i, n) => expect(near(n.x, n.z, FOES[n.who as FoeId]?.boss ? 4 : n.over ? 3 : 2)).toBe(true));
  it.each(m.things.filter((t) => t.id && !['stall', 'clock', 'hauler', 'drawbridge'].includes(t.kind)).map((t) => [t.id, t] as const))('lets you up to %s', (_i, t) => expect(near(...middle(t), 2)).toBe(true));
  // (All of you, not just the middle: half in a lamp post's no good to anybody)
  it('puts you down somewhere you can stand', () => { for (const e of m.exits) for (const [a, b] of [[0, 0], [-0.3, -0.18], [0.3, -0.18], [-0.3, 0.18], [0.3, 0.18]]) { const c = getMap(e.to).at(e.x + a, e.z + b); expect(c && !c.solid, `${id} to ${e.to}`).toBe(true); } if (m.stop) expect(m.at(...m.stop)!.solid).toBe(false); });
  // (`middle` is where it's drawn. The shelves used to be drawn a square or two along from where they were)
  it('has its shelves where they look like they are', () => { for (const t of m.things) if (t.kind === 'rack' || t.kind === 'roller') { const n = t.h ?? 1; expect(middle(t)[0]).toBe(t.x + n / 2); for (let i = 0; i < n; i++) expect(m.at(t.x + i, t.z)!.solid || !!m.shut?.(t.x + i + 0.5, t.z + 0.5, t.until?.startsWith('!') ? { [t.until.slice(1)]: false } : {}), `${id} ${t.x + i},${t.z}`).toBe(t.kind === 'rack' || !t.until?.startsWith('!')); } });
  it('lets you out', () => { for (const e of m.exits) expect(near((e.x0 + e.x1) / 2, (e.z0 + e.z1) / 2, 2)).toBe(true); });
});
it('fights somewhere that looks like where you were', () => {
  // (Seasons that go together: the desk's got its blank bits, and the sorting office is next door to the chutes)
  const near = new Set(['fold:paper', 'cuckoos:works', 'drawer:desk', 'relay:hut', 'sorting:office']);
  const odd = placeIds().map((id) => getMap(id)).filter((m) => m.arena && !near.has(`${m.id}:${m.arena}`)).filter((m) => { const a = getMap(`arena_${m.arena}`); return a.season !== m.season || a.grove !== m.grove; });
  expect(odd.map((m) => `${m.id}: ${m.arena}`)).toEqual([]);
});
