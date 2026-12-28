// Going somewhere off the map: only ever where you could have walked to.
import { readFileSync, readdirSync } from 'node:fs';
import { describe, expect, it, vi } from 'vitest';
vi.hoisted(() => { const no = { getItem: () => null, setItem: () => undefined, removeItem: () => undefined }, any: unknown = new Proxy(() => undefined, { get: (_t, k) => (k === Symbol.toPrimitive ? () => '' : any), apply: () => any }); for (const [k, v] of Object.entries({ localStorage: no, document: any, matchMedia: () => ({ matches: false }), addEventListener: () => undefined })) vi.stubGlobal(k, v); });
const { ENTER, SPOTS } = await import('../src/story/index'), { roads } = await import('../src/story/roads'), { ATLAS, spotOf } = await import('../src/game/atlas'), { newGame, join, mend } = await import('../src/game/party'), { PUZZLES } = await import('../src/game/puzzles'), { FROM } = await import('./from'), { getMap, placeIds } = await import('../src/game/maps');

const go = async (map: string, flags: Record<string, boolean>, party: string[] = ['pip', 'rivet'], at = FROM[map]) => {
  const g = newGame(); Object.assign(g.flags, flags); for (const p of party) join(g, p as 'pip');
  g.been = placeIds().filter((m) => !m.startsWith('arena'));
  return roads(g, { map, x: at[0], z: at[1] }, SPOTS, ENTER);
};
const on = (...f: string[]) => Object.fromEntries(f.map((k) => [k, true]));
/** Everything that ever happens, happened. */
const words = readdirSync('src/story').map((f) => readFileSync(`src/story/${f}`, 'utf8')).join('\n');
const ALL = { ...on(...[...words.matchAll(/c\.set\(([^)]*)\)/g)].flatMap((m) => [...m[1].matchAll(/'([\w:]+)'/g)].map((x) => x[1])), ...[...words.matchAll(/once\('(\w+)'/g)].map((m) => m[1]), ...[...words.matchAll(/passing\('\w+', \[[^\]]*\], '(\w+)'/g)].map((m) => m[1]), ...[...words.matchAll(/when: \(f\) => [^,]*?!f\.(\w+)/g)].map((m) => m[1]), 'finished', 'gate', 'done', 'short', 'lit', 'signal', 'rhymed', 'watered', 'chain', 'temper', 'fed', 'bagged', 'hoovered'), ...on(...PUZZLES.map((p) => p.id)) };
describe('straight there', () => {
  it('goes everywhere, once it’s all over', async () => {
    const to = await go('halfway', ALL);
    expect(ATLAS.map((s) => s.id).filter((id) => id !== 'halfway' && !to.has(id))).toEqual([]);
  });
  it('comes in somewhere you can stand', async () => { for (const [id, t] of await go('halfway', ALL)) expect(getMap(id).at(t.x, t.z)?.solid, id).toBe(false); });
  it('goes nowhere at the start', async () => { expect([...(await go('halfway', {}, [])).keys()].map((m) => spotOf(m)?.id).filter((s) => s !== 'halfway' && s !== 'plots')).toEqual([]); });
  it('can’t get out of the post till it’s let you', async () => {
    const f = on('gate', 'home', 'morning', 'ch2', 'ch3', 'ch4', 'six', 'mill6', 'nearly', 'deep', 'wood', 'woodgate', 'plots', 'handle', 'bridge', 'bridge2', 'chutes');
    const to = await go('chutes', f, ['dash']);
    for (const id of ['halfway', 'harbour', 'lost', 'overflow', 'farend']) expect(to.has(id), id).toBe(false);
  });
  it('hasn’t got a Hauler without RIVET', async () => { const f = on('gate', 'home', 'morning', 'plots', 'ch2', 'harbour'); expect((await go('halfway', f, ['pip', 'rivet'], [18.5, 29])).has('harbour')).toBe(true); expect((await go('halfway', f, ['pip'], [18.5, 29])).has('harbour')).toBe(false); });
  it('still goes everywhere it did, for a game from before the long ways', async () => {
    const LONG = ['leads', 'shelf', 'round', 'lastpost', 'brollies', 'hedges', 'offices', 'sums', 'dotted', 'dunes', 'lineside'];
    const g = newGame(); for (const k of Object.keys(ALL)) if (!/^(leads|shelf|round|last|brolly|hedge|office|sum|dotted|dunes|line)(in|sin|mid)$/.test(k)) g.flags[k] = ALL[k];
    for (const p of ['pip', 'rivet']) join(g, p as 'pip');
    g.made = 5; g.been = placeIds().filter((m) => !m.startsWith('arena') && !LONG.includes(m)); mend(g);
    const to = await roads(g, { map: 'halfway', x: 19, z: 30 }, SPOTS, ENTER);
    expect(ATLAS.map((s) => s.id).filter((id) => id !== 'halfway' && !to.has(id))).toEqual([]);
  });
});
