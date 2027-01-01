// The pictures at the end ask about odd jobs by name, so the names had better be right.
import { expect, it, vi } from 'vitest';
import { readFileSync } from 'node:fs';
vi.hoisted(() => { const no = { getItem: () => null, setItem: () => undefined, removeItem: () => undefined }, any: unknown = new Proxy(() => undefined, { get: (_t, k) => (k === Symbol.toPrimitive ? () => '' : any), apply: () => any }); for (const [k, v] of Object.entries({ localStorage: no, document: any, matchMedia: () => ({ matches: false }), addEventListener: () => undefined })) vi.stubGlobal(k, v); });
const { jobs } = await import('../src/story/odd'), { newGame } = await import('../src/game/party');
it('only asks after odd jobs there are', () => {
  const g = newGame(); for (const k of ['gnomes', 'shed', 'fishing', 'clocks', 'sixpost', 'met:revolving']) g.flags[k] = true;
  const names = jobs(g).map((j) => j.name), asked = [...readFileSync('src/art/endings.ts', 'utf8').matchAll(/did\('([^']+)'\)/g)].map((m) => m[1]);
  expect(asked.length).toBeGreaterThan(3); for (const a of asked) expect(names).toContain(a);
});
