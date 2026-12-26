// Every puzzle can be got to, and done, and lets you on; and none of them can be got round.
import { describe, expect, it } from 'vitest';
import { getMap, middle, placeIds } from '../src/game/maps';
import { PUZZLES, pull } from '../src/game/puzzles';
import { FROM } from './from';
import { reach } from './reach';

const near = (m: ReturnType<typeof getMap>, got: Set<number>, x: number, z: number, r = 2) => [...got].some((k) => Math.hypot((k % m.w) + 0.5 - x, Math.floor(k / m.w) + 0.5 - z) < r);
describe.each(PUZZLES.map((p) => [p.id, p] as const))('%s', (_id, p) => {
  const m = getMap(p.map), things = p.of.map((id) => m.things.find((t) => t.id === id)!), flags: Record<string, boolean> = {};
  // Whatever's done before it is done
  for (const q of PUZZLES) if (q.id === p.id) break; else flags[q.id] = true;
  it('is all there, and you can get to it', () => {
    const got = reach(m, ...FROM[p.map], p.how === 'gates' ? undefined : flags);
    things.forEach((t, i) => { expect(t, p.of[i]).toBeTruthy(); expect(near(m, got, ...middle(t)), t.id).toBe(true); });
    for (const k of Object.keys(p.also ?? {})) for (const o of [k, ...p.also![k]]) expect(p.of).toContain(o);
  });
  it('can be done', () => {
    if (p.how === 'order') {
      const g = { flags: { ...flags } };
      expect(p.of.map((s) => pull(g, s).how).at(-1)).toBe('done');
      const h = { flags: { ...flags } }; pull(h, p.of[0]); expect(pull(h, p.of.at(-1)!).how).toBe('wrong'); expect(h.flags[`on:${p.of[0]}`]).toBe(false);
    } else if (p.how === 'lights') {
      let best = 99;
      for (let n = 1; n < 1 << p.of.length; n++) { const g = { flags: { ...flags } }, seq = p.of.filter((_, i) => n & (1 << i)); let how = ''; for (const s of seq) how = pull(g, s).how; if (how === 'done') best = Math.min(best, seq.length); }
      expect(best).toBeLessThan(9); expect(best).toBeGreaterThan(1);
    } else if (p.how === 'pairs') {
      const g = { flags: { ...flags } }; expect(pull(g, p.of[0]).how).toBe('on'); expect(pull(g, p.of[2]).how).toBe('wrong'); expect(g.flags[`on:${p.of[0]}`]).toBe(false);
      expect(p.of.map((s) => pull(g, s).how).at(-1)).toBe('done'); for (const s of p.of) expect(p.look![s]).toBeTruthy();
    } else if (p.how === 'gates') gates(m, p.of, p.to!, flags);
    else pads(m, things, flags);
  });
});
/** However it's been left, there's a way through from the door, and it isn't just walking. */
function gates(m: ReturnType<typeof getMap>, of: readonly string[], to: readonly [number, number], flags: Record<string, boolean>): void {
  const at = (n: number) => ({ ...flags, ...Object.fromEntries(of.map((s, i) => [`on:${s}`, !!(n & (1 << i))])) }), end = to[1] * m.w + to[0], long: number[] = [];
  for (let s0 = 0; s0 < 1 << of.length; s0++) {
    const q: { k: number; s: number; n: number }[] = [{ k: FROM[m.id][1] * m.w + FROM[m.id][0], s: s0, n: 0 }], seen = new Set<string>(); let best = -1;
    for (const { k, s, n } of q) {
      const got = reach(m, k % m.w, Math.floor(k / m.w), at(s)), key = `${Math.min(...got)}:${s}`;
      if (seen.has(key)) continue; seen.add(key);
      if (got.has(end)) { if (best < 0) best = n; continue; }
      of.forEach((id, i) => { const [x, z] = middle(m.things.find((t) => t.id === id)!), by = [...got].find((c) => Math.hypot((c % m.w) + 0.5 - x, Math.floor(c / m.w) + 0.5 - z) < 1.3); if (by !== undefined) q.push({ k: by, s: s ^ (1 << i), n: n + 1 }); });
    }
    expect(best, `left at ${s0}`).toBeGreaterThan(0); long.push(best);
  }
  expect(long[0]).toBeGreaterThan(3);
}
/** Goes through every way of pushing them about, till they're all where they're meant to be. */
function pads(m: ReturnType<typeof getMap>, plates: { x: number; z: number }[], flags: Record<string, boolean>): void {
  const start = m.things.filter((t) => t.kind === 'block').map((t) => t.z * m.w + t.x).sort((a, b) => a - b), want = plates.map((p) => p.z * m.w + p.x), free = reach(m, ...FROM[m.id], flags), D = [1, -1, m.w, -m.w];
  const floor = (k: number) => { const c = m.at(k % m.w, Math.floor(k / m.w)); return !!c && !c.solid && !m.shut?.((k % m.w) + 0.5, Math.floor(k / m.w) + 0.5, flags); };
  // (People don't budge, and nothing goes through them)
  const clear = (k: number) => !m.npcs.some((n) => (!n.when || n.when(flags)) && Math.hypot(n.x - (k % m.w) - 0.5, n.z - Math.floor(k / m.w) - 0.5) < 0.8);
  // Nor is anybody stood about between one and where it goes
  m.things.filter((t) => t.kind === 'block').slice(0, plates.length).forEach((b, i) => { const p = plates[i]; for (let x = Math.min(b.x, p.x); x <= Math.max(b.x, p.x); x++) for (let z = Math.min(b.z, p.z); z <= Math.max(b.z, p.z); z++) expect(clear(z * m.w + x), `${b.id} at ${x},${z}`).toBe(true); });
  const walk = (at: number, bs: number[]) => { const got = new Set([at]), q = [at]; for (const k of q) for (const d of D) { const n = k + d; if (!got.has(n) && floor(n) && !bs.includes(n)) { got.add(n); q.push(n); } } return got; };
  const next = () => q.find((x) => x?.length)?.shift();
  const [sx, sz] = FROM[m.id], first = { at: sz * m.w + sx, bs: start, n: 0 }, seen = new Set<string>();
  // The ones that look nearest, first
  const far = (bs: number[]) => want.reduce((t, w) => t + Math.min(...bs.map((b) => Math.abs((b % m.w) - (w % m.w)) + Math.abs(Math.floor(b / m.w) - Math.floor(w / m.w)))), 0), q: (typeof first)[][] = [];
  (q[far(start)] ??= []).push(first);
  expect(start.length).toBeGreaterThanOrEqual(want.length); for (const w of want) expect(free.has(w)).toBe(true);
  for (let s = next(); s; s = next()) {
    if (want.every((w) => s.bs.includes(w))) { expect(s.n).toBeGreaterThan(2); return; }
    const r = walk(s.at, s.bs), key = `${Math.min(...r)}:${s.bs.join()}`;
    if (seen.has(key)) continue;
    seen.add(key); if (seen.size > 60000) break;
    for (const b of s.bs) for (const d of D) if (r.has(b - d) && floor(b + d) && clear(b + d) && !s.bs.includes(b + d)) { const bs = s.bs.map((x) => (x === b ? b + d : x)).sort((a, c) => a - c); (q[far(bs)] ??= []).push({ at: b, bs, n: s.n + 1 }); }
  }
  throw new Error('It can’t be done');
}
describe('bars', () => {
  const all = placeIds().flatMap((id) => getMap(id).things.filter((t) => t.kind === 'bars').map((t) => [id, t] as const));
  it.each(all)('in %s are in the way of something', (id, t) => {
    const m = getMap(id), n = (f: Record<string, boolean>) => reach(m, ...FROM[id], f).size, every = Object.fromEntries(all.map(([, x]) => [x.until!, true]));
    expect(t.id).toBeTruthy();
    expect(n({ ...every, [t.until!]: false })).toBeLessThan(n(every));
  });
});
