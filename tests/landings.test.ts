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

// And wherever a scene walks him to, so long as he's got to walk off again after
const src = readdirSync('src/story').map((f) => [f, readFileSync(`src/story/${f}`, 'utf8')] as const), every = src.map(([, s]) => s).join('\n'), marks: [string, string, number, number][] = [], lost: string[] = [];
const WHERE: Record<string, string> = { take: 'serving', came: 'serving', plots: 'plots', hob: 'nearly', down: 'nearly', guy: 'guys', marrow: 'plots', fish: 'harbour', revolving: 'overflow', hoover: 'sofa', opening: 'halfway', mill: 'nearly', top: 'lastpage' };
for (const [, s] of src) for (const part of s.split(/\n(?=(?:export )?(?:const|async function|function) \w+)/)) {
  const name = /^(?:export )?(?:const|async function|function) (\w+)/.exec(part)?.[1]; if (!name) continue;
  const find = (t: string) => new RegExp(String.raw`map: '(\w+)'[^\n]*?run: ${name}\b`).exec(t)?.[1] ?? new RegExp(String.raw`spot\('(\w+)', \[[^\]]*\], '\w+', ${name}\b`).exec(t)?.[1] ?? new RegExp(String.raw`enter: \{[^}]*?\b(\w+): ${name}\b`).exec(t)?.[1];
  let map = find(s) ?? WHERE[name] ?? find(every);
  for (const m of part.matchAll(new RegExp(String.raw`(?:\.go|travel)\('(\w+)'|walk\('ultraguy', ${N}, ${N}|\bat: \[${N}, ${N}\]`, 'g'))) { if (m[1]) { map = m[1]; continue; } const x = +(m[2] ?? m[4]), z = +(m[3] ?? m[5]); if (map && hasMap(map)) marks.push([name, map, x, z]); else lost.push(`${name} ${x},${z}`); }
}
it('knows where most of them are', () => { if (process.env.SAY) console.log(marks.length); expect(lost).toEqual([]); });
it.each(marks)('%s: in %s, there’s room at %f, %f', (_n, id, x, z) => expect(room(id, x, z)).toBe(true));
