// Wherever the story puts him down, he can stand there, and walk off. (Half in a wall, and he'd be there for good)
import { readFileSync, readdirSync } from 'node:fs';
import { expect, it } from 'vitest';
import { getMap, hasMap } from '../src/game/maps';

const N = String.raw`(-?[\d.]+)`, all: [string, string, number, number][] = [];
for (const f of readdirSync('src/story')) {
  const s = readFileSync(`src/story/${f}`, 'utf8');
  for (const m of s.matchAll(new RegExp(String.raw`(?:\.go|travel)\('(\w+)', ${N}, ${N}`, 'g'))) all.push([f, m[1], +m[2], +m[3]]);
  for (const m of s.matchAll(new RegExp(String.raw`fire = \{ map: '(\w+)', x: ${N}, z: ${N}`, 'g'))) all.push([f, m[1], +m[2], +m[3]]);
  // The postboxes: [flag, map, name, x, z]
  for (const m of s.matchAll(new RegExp(String.raw`\['\w+', '(\w+)', '[A-Z ’-]+', ${N}, ${N}\]`, 'g'))) all.push([f, m[1], +m[2], +m[3]]);
  for (const m of s.matchAll(new RegExp(String.raw`LANDS = \[${N}, ${N}\]`, 'g'))) all.push([f, 'chutes', +m[1], +m[2]]);
}
const room = (id: string, x: number, z: number): boolean => { const m = getMap(id), y = m.height(x, z); return [[-0.3, -0.18], [0.3, -0.18], [-0.3, 0.18], [0.3, 0.18]].every(([a, b]) => { const c = m.at(x + a, z + b); return !!c && !c.solid && Math.abs(m.height(x + a, z + b) - y) < 0.42; }); };
it('finds plenty of them', () => expect(all.length).toBeGreaterThan(15));
it.each(all)('%s puts him down in %s at %f, %f', (_f, id, x, z) => { expect(hasMap(id), id).toBe(true); expect(room(id, x, z)).toBe(true); });
