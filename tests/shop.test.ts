// Everybody who sells anything's got a name over it, something to say, and tells you the truth about what it'd do.
import { expect, it, vi } from 'vitest';
vi.hoisted(() => { const no = { getItem: () => null, setItem: () => undefined, removeItem: () => undefined }, any: unknown = new Proxy(() => undefined, { get: (_t, k) => (k === Symbol.toPrimitive ? () => '' : any), apply: () => any }); for (const [k, v] of Object.entries({ localStorage: no, document: any, matchMedia: () => ({ matches: false }), addEventListener: () => undefined })) vi.stubGlobal(k, v); });
const { SHOPS } = await import('../src/story/shops'), { goods, trying } = await import('../src/ui/shop');
const { getMap, placeIds } = await import('../src/game/maps'), { bestow, join, level, newGame, stats, wear } = await import('../src/game/party'), { GEAR } = await import('../src/game/data');

it('has somebody, or something, there for every shop', () => {
  const there = new Set(placeIds().flatMap((m) => [...getMap(m).npcs.map((n) => n.id), ...getMap(m).things.map((t) => t.id)]));
  expect(Object.keys(SHOPS).filter((id) => !there.has(id))).toEqual([]);
  for (const [id, v] of Object.entries(SHOPS)) { expect(v.hello.length && v.thanks.length, id).toBeTruthy(); expect(v.short.every((x) => x.includes('#')), id).toBe(true); expect(!!v.away, id).toBe(!!v.card); }
});
it('keeps each sort of thing on its own shelf', () => {
  const g = newGame(); for (const id of ['pip', 'rivet', 'cull'] as const) join(g, id);
  for (const ch of [1, 2, 4, 9]) { const s = goods(g, ch).map((x) => x.shelf); expect(s.filter((x, i) => x !== s[i - 1])).toEqual([...new Set(s)]); expect(s[0]).toBe('FOR THE BAG'); }
});
it('says what you’d get, and that’s what you get', () => {
  const g = newGame(); for (const id of ['pip', 'rivet', 'cull'] as const) join(g, id);
  for (const x of goods(g, 9)) {
    if (!x.gear) continue;
    const who = GEAR[x.gear].who; if (who === 'any') continue;
    const said = trying(g, who, x.gear); expect(said.now).toEqual(stats(who, level(g), g.on));
    bestow(g, x.gear); wear(g, who, GEAR[x.gear].slot, x.gear);
    expect(stats(who, level(g), g.on), x.gear).toEqual(said.then);
  }
});
