// Nobody's words get lost. When a later chapter has something new for somebody to say, it's got to hand back to whoever had them before.
import { expect, it, vi } from 'vitest';
vi.hoisted(() => { const no = { getItem: () => null, setItem: () => undefined, removeItem: () => undefined }, any: unknown = new Proxy(() => undefined, { get: (_t, k) => (k === Symbol.toPrimitive ? () => '' : any), apply: () => any }); for (const [k, v] of Object.entries({ localStorage: no, document: any, matchMedia: () => ({ matches: false }), addEventListener: () => undefined })) vi.stubGlobal(k, v); });
const { CHAPTERS } = await import('../src/story/index');
const NAMES = ['MORE', 'ONE', 'TWO', 'THREE', 'FOUR', 'FIVE', 'SIX', 'SEVEN', 'EIGHT', 'NINE', 'ODD'];
it.each(['talk', 'things', 'solved', 'chests', 'finds'] as const)('hands back, in %s', (what) => {
  const had = new Map<string, string>(), lost: string[] = [];
  CHAPTERS.forEach((c, i) => { for (const [id, f] of Object.entries(c[what] ?? {})) { const was = had.get(id); if (was && !(typeof f === 'function' && new RegExp(`${was}\\W+${what}\\W+${id}\\b`).test(f.toString()))) lost.push(`${id}: ${NAMES[i]} forgets ${was}`); had.set(id, NAMES[i]); } });
  expect(CHAPTERS.length).toBe(NAMES.length); expect(lost).toEqual([]);
});
it('has only one of anything there is to look in, everywhere', async () => {
  const { getMap, placeIds } = await import('../src/game/maps'), at = new Map<string, string[]>(), has = CHAPTERS.flatMap((c) => [...Object.keys(c.finds ?? {}), ...Object.keys(c.chests ?? {}), ...Object.keys(c.things ?? {}).filter((k) => k.startsWith('sign_'))]);
  for (const m of placeIds()) for (const t of getMap(m).things) if (t.id && has.includes(t.id)) at.set(t.id, [...(at.get(t.id) ?? []), m]);
  expect([...at].filter(([, m]) => m.length > 1).map(([id, m]) => `${id}: ${m}`)).toEqual([]);
  expect(has.filter((id) => !at.has(id))).toEqual([]);
});
