// Nobody's words get lost. When a later chapter has something new for somebody to say, it's got to hand back to whoever had them before.
import { expect, it, vi } from 'vitest';
vi.hoisted(() => { const no = { getItem: () => null, setItem: () => undefined, removeItem: () => undefined }, any: unknown = new Proxy(() => undefined, { get: (_t, k) => (k === Symbol.toPrimitive ? () => '' : any), apply: () => any }); for (const [k, v] of Object.entries({ localStorage: no, document: any, matchMedia: () => ({ matches: false }), addEventListener: () => undefined })) vi.stubGlobal(k, v); });
const { CHAPTERS } = await import('../src/story/index'), { FEWER, PLAIN } = await import('../src/game/scarce');
const NAMES = ['MORE', 'TRAILS', 'ONE', 'TWO', 'THREE', 'TOWER', 'CLIMBS', 'FOUR', 'FIVE', 'SIX', 'SEVEN', 'EIGHT', 'LAST', 'NINE', 'ODD'];
it.each(['talk', 'things', 'solved', 'chests', 'finds'] as const)('hands back, in %s', (what) => {
  const had = new Map<string, string>(), lost: string[] = [];
  CHAPTERS.forEach((c, i) => { for (const [id, f] of Object.entries(c[what] ?? {})) { const was = had.get(id); if (was && !(typeof f === 'function' && new RegExp(`${was}\\W+${what}\\W+${id}\\b`).test(f.toString()))) lost.push(`${id}: ${NAMES[i]} forgets ${was}`); had.set(id, NAMES[i]); } });
  expect(CHAPTERS.length).toBe(NAMES.length); expect(lost).toEqual([]);
});
it('has only one of anything there is to look in, everywhere', async () => {
  const { getMap, placeIds } = await import('../src/game/maps'), at = new Map<string, string[]>(), has = CHAPTERS.flatMap((c) => [...Object.keys(c.finds ?? {}), ...Object.keys(c.chests ?? {}), ...Object.keys(c.things ?? {}).filter((k) => k.startsWith('sign_'))]);
  for (const m of placeIds()) for (const t of getMap(m).things) if (t.id && has.includes(t.id)) at.set(t.id, [...(at.get(t.id) ?? []), m]);
  expect([...at].filter(([, m]) => m.length > 1).map(([id, m]) => `${id}: ${m}`)).toEqual([]);
  expect(has.filter((id) => !at.has(id) && !FEWER.has(id) && !PLAIN.has(id))).toEqual([]);
  // (And what's been put away's something there was)
  expect([...FEWER, ...PLAIN].filter((id) => !has.includes(id))).toEqual([]);
});
it('only has you talking if you’re there', async () => {
  const { getMap } = await import('../src/game/maps'), HEROES = ['rivet', 'pip', 'cull', 'tock', 'dash', 'stile'], heard = async (id: string, flags: string[], party: string[], what: 'things' | 'talk' = 'things'): Promise<string[]> => {
    const f = Object.fromEntries(flags.map((k) => [k, true])), who: string[] = [], none = async () => undefined;
    const c = new Proxy({ is: (k: string) => !!f[k], set: (...k: string[]) => { for (const x of k) f[x] = true; }, say: async (...l: [string, string][]) => { who.push(...l.map(([w]) => w)); }, g: { flags: f, party: party.map((x) => ({ id: x })) } }, { get: (t, k) => (k in t ? t[k as 'is'] : none) });
    await CHAPTERS.filter((x) => x[what]?.[id]).at(-1)![what]![id](c as never);
    return who.filter((w) => HEROES.includes(w) && !party.includes(w));
  };
  // RIVET's gone on ahead. She's only left notes
  for (const m of ['wood', 'nearly', 'deep', 'workshop']) for (const t of getMap(m).things) if (t.id && /^(chalk|sign_|w_)/.test(t.id) && CHAPTERS.some((x) => x.things?.[t.id!])) expect(await heard(t.id, ['mayor', 'pip', 'bridge', 'bridge2'], ['ultraguy', 'pip']), t.id).toEqual([]);
  expect(await heard('bench_works', ['gate', 'ch3', 'tock', 'tick', 'six'], ['ultraguy', 'dash'])).toEqual([]);
  expect(await heard('bench_works', ['gate', 'ch3', 'tock'], ['ultraguy', 'tock'])).toEqual([]);
});
