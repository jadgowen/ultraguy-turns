// NEXT can walk off in any direction, like anybody else.
import { readFileSync } from 'node:fs';
import { expect, it } from 'vitest';
import { ACTS } from '../src/art/pix';

const paper = () => { const dots = new Map<string, string>(); const g = { fillStyle: '', fillRect(x: number, y: number) { dots.set(`${x},${y}`, g.fillStyle); } }; return { dots, width: 0, height: 0, getContext: () => g }; };
Object.assign(globalThis, { document: { createElement: paper } });
const { nextDone } = await import('../src/art/foes');
const s = nextDone(['#ffe8b0', '#ffb84a', '#f28c28', '#a8501c'])();
const frame = (f: string): string => { const i = s.names[f], d = (s.canvas as unknown as ReturnType<typeof paper>).dots; return [...d].filter(([k]) => Math.floor(+k.split(',')[0] / s.w) === i).map(([k, c]) => { const [x, y] = k.split(',').map(Number); return `${x - i * s.w},${y},${c}`; }).sort().join(' '); };

it('has a front, a back and a side, and a step for each foot', () => {
  const all = ['s', 'n', 'e'].flatMap((d) => [0, 1, 3].map((n) => frame(`${d}${n}`)));
  for (const f of all) expect(f.length).toBeGreaterThan(0);
  expect(new Set(all).size).toBe(all.length);
});
it('can do what everybody else can do', () => { for (const a of Object.keys(ACTS)) expect(s.names, a).toHaveProperty(a); });
it('walks off into the sunset the same way round as the rest of them', () => {
  const src = readFileSync('src/art/endings.ts', 'utf8');
  expect(src.slice(src.indexOf("add('AND ULTRAGUY?'"))).not.toContain('idle0');
});
