import { existsSync, readFileSync } from 'node:fs';
import { expect, it } from 'vitest';
import { getMap, placeIds } from '../src/game/maps';
import { FOES } from '../src/game/data';
import { statSync } from 'node:fs';

const names = (what: string) => [...new RegExp(`${what} = (.*);`).exec(readFileSync('src/sound.ts', 'utf8'))![1].matchAll(/'(\w+)'/g)].map((m) => m[1]);
it('has a file for every tune and noise, and a tune for everywhere', () => {
  for (const n of names('type Tune')) expect(existsSync(`public/audio/music_${n}.mp3`), n).toBe(true);
  for (const n of names('const NOISES')) expect(existsSync(`public/audio/sfx_${n}.mp3`), n).toBe(true);
  for (const m of [...placeIds(), 'arena_wood']) expect(names('type Tune'), m).toContain(getMap(m).music);
});
const src = readFileSync('src/sound.ts', 'utf8'), list = (what: string) => [...new RegExp(`${what} = \\[(.*?)\\]`).exec(src)![1].matchAll(/'(\w+)'/g)].map((m) => m[1]);
it('has a voice for everybody who’s got one, and there’s something on all of them', () => {
  for (const who of list('TALKERS')) for (const k of ['go1', 'go2', 'go3', 'big', 'push', 'hurt1', 'hurt2', 'down', 'win']) expect(statSync(`public/audio/voice_${who}_${k}.mp3`).size, `${who} ${k}`).toBeGreaterThan(2500);
  for (const who of list('HELLOS')) { expect(who in FOES, who).toBe(true); expect(statSync(`public/audio/voice_${who}_hello.mp3`).size, who).toBeGreaterThan(2500); }
  for (const n of names('const NOISES')) expect(statSync(`public/audio/sfx_${n}.mp3`).size, n).toBeGreaterThan(1500);
});
it('lets ULTRAGUY keep his mouth shut', () => expect(existsSync('public/audio/voice_ultraguy_go1.mp3')).toBe(false));
