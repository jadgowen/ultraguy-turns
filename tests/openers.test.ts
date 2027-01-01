// Every chapter that gets its name up has a picture to go over it.
import { expect, it } from 'vitest';
import { readFileSync, readdirSync } from 'node:fs';
it('has a picture for every chapter', () => {
  const src = ['src/main.ts', ...readdirSync('src/story').map((f) => `src/story/${f}`)].map((f) => readFileSync(f, 'utf8')).join('\n'), names = readFileSync('src/art/openers.ts', 'utf8').split('export const CHAPTERS')[1];
  const cards = [...src.matchAll(/\.card\('([^']+)'/g)].map((m) => m[1]).filter((n) => /^CHAPTER|LAST THING/.test(n));
  expect(cards.length).toBe(11); for (const c of cards) expect(names).toContain(`'${c}':`);
});
