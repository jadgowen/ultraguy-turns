import { existsSync, readFileSync } from 'node:fs';
import { expect, it } from 'vitest';
import { getMap } from '../src/game/maps';

const names = (what: string) => [...new RegExp(`${what} = (.*);`).exec(readFileSync('src/sound.ts', 'utf8'))![1].matchAll(/'(\w+)'/g)].map((m) => m[1]);
it('has a file for every tune and noise, and a tune for everywhere', () => {
  for (const n of names('type Tune')) expect(existsSync(`public/audio/music_${n}.mp3`), n).toBe(true);
  for (const n of names('const NOISES')) expect(existsSync(`public/audio/sfx_${n}.mp3`), n).toBe(true);
  for (const m of ['halfway', 'wood', 'harbour', 'cliff', 'junction', 'works', 'back', 'desk', 'arena_wood']) expect(names('type Tune'), m).toContain(getMap(m).music);
});
