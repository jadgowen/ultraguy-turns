import { describe, expect, it } from 'vitest';
import { BORDERS, PAINTS, PATTERNS, READY, USUAL, bright, readable, same, tidy, type Paint } from '../src/ui/look';

describe('what the windows look like', () => {
  it('falls back to the blue one, a bit at a time', () => {
    for (const x of [null, 3, 'blue', [], {}, { corners: 'no', edge: [1, 2], pattern: 'toString', border: 'moat' }]) expect(tidy(x)).toEqual(USUAL);
    expect(tidy({ corners: [[1, 2, 3], [99, 0, 0]], pattern: 'stars' })).toEqual({ ...USUAL, corners: [[1, 2, 3], ...USUAL.corners.slice(1)], pattern: 'stars' });
  });
  it('comes back as it was put away', () => { for (const [, l] of READY) expect(tidy(JSON.parse(JSON.stringify(l)))).toEqual(l); });
  it('has no two the same, ready made', () => { READY.forEach(([, a], i) => READY.forEach(([, b], j) => expect(same(a, b)).toBe(i === j))); });
  it('can be read, whatever you do to it', () => {
    const words = bright([255, 248, 236]);
    for (let r = 0; r < 32; r += 3.1) for (let g = 0; g < 32; g += 3.1) for (let b = 0; b < 32; b += 3.1) { const q = [Math.round(r), Math.round(g), Math.round(b)] as Paint; expect((words + 0.05) / (bright(readable(q)) + 0.05)).toBeGreaterThan(5); }
  });
  it('leaves the usual ones as they are', () => { for (const c of USUAL.corners) expect(readable(c)).toEqual(c.map((v) => (v * 255) / 31)); });
  it('has patterns that fit together, and names for everything', () => {
    for (const p of Object.values(PATTERNS)) { expect(new Set(p.of.map((x) => x.length)).size).toBeLessThanOrEqual(1); for (const row of p.of) expect(row).toMatch(/^[#o.]+$/); }
    for (const x of [...Object.values(PATTERNS), ...Object.values(BORDERS)]) expect(x.name).toBeTruthy();
    expect(new Set(PAINTS.map(([n]) => n)).size).toBe(PAINTS.length);
  });
});
