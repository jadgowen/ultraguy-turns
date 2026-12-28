// Every puzzle can be got to, and done, and lets you on; and none of them can be got round.
import { describe, expect, it, vi } from 'vitest';
import { getMap, middle, placeIds } from '../src/game/maps';
import { PUZZLES, held, hold, pull } from '../src/game/puzzles';
import { FROM } from './from';
import { reach } from './reach';

vi.hoisted(() => { const no = { getItem: () => null, setItem: () => undefined, removeItem: () => undefined }, any: unknown = new Proxy(() => undefined, { get: (_t, k) => (k === Symbol.toPrimitive ? () => '' : any), apply: () => any }); for (const [k, v] of Object.entries({ localStorage: no, document: any, matchMedia: () => ({ matches: false }), addEventListener: () => undefined })) vi.stubGlobal(k, v); });
const { FINDS } = await import('../src/story/index');
const near = (m: ReturnType<typeof getMap>, got: Set<number>, x: number, z: number, r = 2) => [...got].some((k) => Math.hypot((k % m.w) + 0.5 - x, Math.floor(k / m.w) + 0.5 - z) < r);
describe.each(PUZZLES.map((p) => [p.id, p] as const))('%s', (_id, p) => {
  const m = getMap(p.map), things = p.of.map((id) => m.things.find((t) => t.id === id)!), flags: Record<string, boolean> = {};
  // Whatever's done before it is done
  for (const q of PUZZLES) if (q.id === p.id) break; else flags[q.id] = true;
  // (And whoever's in the way of it's been seen to)
  for (const t of m.things) if (t.kind === 'bars' && !PUZZLES.some((q) => q.id === t.until) && !m.things.some((r) => r.kind === 'roller' && r.until!.split('|').includes(t.until!))) flags[t.until!] = true;
  it('is all there, and you can get to it', () => {
    const got = reach(m, ...FROM[p.map], p.how === 'gates' || p.how === 'hold' ? undefined : flags);
    things.forEach((t, i) => { expect(t, p.of[i]).toBeTruthy(); expect(near(m, got, ...middle(t)), t.id).toBe(true); });
    for (const k of Object.keys(p.also ?? {})) for (const o of [k, ...p.also![k]]) expect(p.of).toContain(o);
  });
  it('can be done', () => {
    if (p.how === 'order') {
      const g = { flags: { ...flags } };
      expect(p.of.map((s) => pull(g, s).how).at(-1)).toBe('done');
      const h = { flags: { ...flags } }; pull(h, p.of[0]); expect(pull(h, p.of.at(-1)!).how).toBe('wrong'); expect(h.flags[`on:${p.of[0]}`]).toBe(false);
    } else if (p.how === 'tune') {
      const g = { flags: { ...flags } }; expect(p.song!.every((s) => p.of.includes(s))).toBe(true); expect(new Set(p.song).size).toBe(p.of.length);
      expect(pull(g, p.song![0]).how).toBe('on'); expect(pull(g, p.of.find((s) => s !== p.song![1])!).how).toBe('wrong'); expect(p.song!.map((s) => pull(g, s).how).at(-1)).toBe('done');
    } else if (p.how === 'lights') {
      let best = 99;
      for (let n = 1; n < 1 << p.of.length; n++) { const g = { flags: { ...flags } }, seq = p.of.filter((_, i) => n & (1 << i)); let how = ''; for (const s of seq) how = pull(g, s).how; if (how === 'done') best = Math.min(best, seq.length); }
      expect(best).toBeLessThan(9); expect(best).toBeGreaterThan(1);
    } else if (p.how === 'pairs') {
      const g = { flags: { ...flags } }; expect(pull(g, p.of[0]).how).toBe('on'); expect(pull(g, p.of[2]).how).toBe('wrong'); expect(g.flags[`on:${p.of[0]}`]).toBe(false);
      expect(p.of.map((s) => pull(g, s).how).at(-1)).toBe('done'); for (const s of p.of) expect(p.look![s]).toBeTruthy();
    } else if (p.how === 'gates') gates(m, p.of, p.to!, flags, p.easy);
    else if (p.how === 'hold') holds(m, p.of, p.to!, flags);
    else if (m.things.some((t) => t.rolls)) rolls(m, things, flags);
    else pads(m, things, flags);
  });
});
/** However it's been left, there's a way through from the door, and it isn't just walking. */
function gates(m: ReturnType<typeof getMap>, of: readonly string[], to: readonly [number, number], flags: Record<string, boolean>, easy = false): void {
  const at = (n: number) => ({ ...flags, ...Object.fromEntries(of.map((s, i) => [`on:${s}`, !!(n & (1 << i))])) }), end = to[1] * m.w + to[0], long: number[] = [];
  for (let s0 = 0; s0 < 1 << of.length; s0++) {
    const q: { k: number; s: number; n: number }[] = [{ k: FROM[m.id][1] * m.w + FROM[m.id][0], s: s0, n: 0 }], seen = new Set<string>(); let best = -1;
    for (const { k, s, n } of q) {
      const got = reach(m, k % m.w, Math.floor(k / m.w), at(s)), key = `${k}:${s}`;
      if (seen.has(key)) continue; seen.add(key);
      if (got.has(end)) { if (best < 0) best = n; continue; }
      of.forEach((id, i) => { const [x, z] = middle(m.things.find((t) => t.id === id)!), by = [...got].find((c) => Math.hypot((c % m.w) + 0.5 - x, Math.floor(c / m.w) + 0.5 - z) < 1.3); if (by !== undefined) q.push({ k: by, s: s ^ (1 << i), n: n + 1 }); });
    }
    expect(best, `left at ${s0}`).toBeGreaterThan(easy ? -1 : 0); long.push(best);
  }
  expect(long[0]).toBeGreaterThan(easy ? 1 : 3);
  // And nobody's ever shut in: from anywhere you can get to, with the handles any way round, there's a way to the end, and a way out
  const F0 = FROM[m.id][1] * m.w + FROM[m.id][0], N = m.w * m.h, seen = new Set([F0]), q = [F0], back = new Map<number, number[]>();
  for (const n of q) {
    const s = Math.floor(n / N), k = n % N, x = k % m.w, z = Math.floor(k / m.w), f = at(s), on = (u: number) => { (back.get(u) ?? back.set(u, []).get(u)!).push(n); if (!seen.has(u)) { seen.add(u); q.push(u); } };
    for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const c = m.at(x + a, z + b); if (c && !c.solid && !m.shut?.(x + a + 0.5, z + b + 0.5, f) && !m.barred?.(x + 0.5, z + 0.5, x + a + 0.5, z + b + 0.5, f)) on(s * N + (z + b) * m.w + x + a); }
    of.forEach((id, i) => { const [tx, tz] = middle(m.things.find((t) => t.id === id)!); if (Math.hypot(x + 0.5 - tx, z + 0.5 - tz) < 1.3) on((s ^ (1 << i)) * N + k); });
  }
  // Everything there is to open or look in can be got at, some way round or other
  expect(m.things.filter((t) => t.kind === 'chest' || FINDS[t.id!]).filter((t) => { const [x, z] = middle(t); return ![...seen].some((n) => Math.hypot((n % N) % m.w + 0.5 - x, Math.floor((n % N) / m.w) + 0.5 - z) < 1.6); }).map((t) => t.id)).toEqual([]);
  for (const [what, goal] of [['the end', end], ['out', F0]] as const) { const ok = new Set([...seen].filter((n) => n % N === goal)), r = [...ok]; for (const n of r) for (const p of back.get(n) ?? []) if (!ok.has(p)) { ok.add(p); r.push(p); } expect([...seen].filter((n) => !ok.has(n)).map((n) => `${(n % N) % m.w},${Math.floor((n % N) / m.w)} at ${Math.floor(n / N)}`).slice(0, 4), what).toEqual([]); }
}
/** With three friends: there's a way through that leaves nobody behind, from either end, and however you've left them, you can get everybody back. */
function holds(m: ReturnType<typeof getMap>, of: readonly string[], to: readonly [number, number], flags: Record<string, boolean>): void {
  const start = FROM[m.id], at = (n: number) => ({ ...flags, ...Object.fromEntries(of.map((s, i) => [`on:${s}`, !!(n & (1 << i))])) }), bits = (n: number) => of.filter((_, i) => n & (1 << i)).length, spots = of.map((id) => middle(m.things.find((t) => t.id === id)!));
  const go = (from: readonly [number, number], end: readonly [number, number]) => {
    // (Which bit of it you're in, by the first square of it)
    const area = (k: number, s: number) => { const got = reach(m, k % m.w, Math.floor(k / m.w), at(s)); return { got, id: Math.min(...got) * 64 + s }; };
    const first = area(from[1] * m.w + from[0], 0), seen = new Map([[first.id, { n: 0, got: first.got, s: 0 }]]), back = new Map<number, number[]>(), q = [first.id], E = end[1] * m.w + end[0]; let best = -1;
    for (const a of q) { const { n, got, s } = seen.get(a)!; if (!s && got.has(E) && best < 0) best = n;
      of.forEach((_, i) => { const by = [...got].find((c) => Math.hypot((c % m.w) + 0.5 - spots[i][0], Math.floor(c / m.w) + 0.5 - spots[i][1]) < 1.3), t = s ^ (1 << i); if (by === undefined || bits(t) > 3) return; const b = area(by, t); (back.get(b.id) ?? back.set(b.id, []).get(b.id)!).push(a); if (!seen.has(b.id)) { seen.set(b.id, { n: n + 1, got: b.got, s: t }); q.push(b.id); } }); }
    expect(best).toBeGreaterThan(3);
    const ok = new Set([...seen].filter(([, v]) => !v.s && v.got.has(E)).map(([k]) => k)), r = [...ok]; for (const k of r) for (const p of back.get(k) ?? []) if (!ok.has(p)) { ok.add(p); r.push(p); }
    expect([...seen.keys()].filter((k) => !ok.has(k)).length).toBe(0);
    return best;
  };
  expect(go(start, to)).toBeLessThan(13); go(to, start);
  // One each, and then there's nobody left to ask
  const g = { flags: { ...flags } as Record<string, boolean>, party: ['ultraguy', 'dash', 'stile', 'rivet'].map((id) => ({ id })) as never };
  expect(of.slice(0, 3).map((s) => hold(g, s)?.who)).toEqual(['dash', 'stile', 'rivet']); expect(hold(g, of[3])).toBeNull();
  expect(hold(g, of[1])).toEqual({ who: 'stile', on: false }); expect(hold(g, of[3])).toEqual({ who: 'stile', on: true }); expect(held(g.flags).length).toBe(3);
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
/** They go on going till something stops them. It can be done, and it's never quick, and nobody's ever boxed in by one. */
function rolls(m: ReturnType<typeof getMap>, plates: { x: number; z: number }[], flags: Record<string, boolean>): void {
  const want = new Set(plates.map((p) => p.z * m.w + p.x)), D = [1, -1, m.w, -m.w], [sx, sz] = FROM[m.id], S = sz * m.w + sx;
  const floor = (k: number) => { const c = m.at(k % m.w, Math.floor(k / m.w)); return !!c && !c.solid && !m.shut?.((k % m.w) + 0.5, Math.floor(k / m.w) + 0.5, flags); }, tile = (k: number) => floor(k) && m.at(k % m.w, Math.floor(k / m.w))!.kind === 'tile';
  const walk = (at: number, bs: readonly number[]) => { const got = new Set([at]); for (const k of got) for (const d of D) if (!got.has(k + d) && floor(k + d) && !bs.includes(k + d)) got.add(k + d); return got; };
  const q = [{ at: S, bs: m.things.filter((t) => t.kind === 'block').map((t) => t.z * m.w + t.x).sort((a, b) => a - b), n: 0 }], seen = new Set<string>(), key = (r: Set<number>, bs: readonly number[]) => `${Math.min(...r)}:${bs.join()}`;
  let best = -1, shut = 0;
  for (const s of q) {
    const r = walk(s.at, s.bs), k = key(r, s.bs); if (seen.has(k)) continue; seen.add(k); if (seen.size > 25000) break;
    if (s.bs.every((b) => want.has(b))) { if (best < 0) best = s.n; continue; }
    let out = r.has(S);
    for (const b of s.bs) if (!want.has(b)) for (const d of D) { if (!r.has(b - d) || !tile(b + d) || s.bs.includes(b + d)) continue; let to = b + d; while (!want.has(to) && tile(to + d) && !s.bs.includes(to + d)) to += d; out = true; q.push({ at: b, bs: s.bs.map((x) => (x === b ? to : x)).sort((a, c) => a - c), n: s.n + 1 }); }
    if (!out) shut++;
  }
  expect(best).toBeGreaterThan(4); expect(best).toBeLessThan(12); expect(shut).toBe(0);
}
describe('bars', () => {
  const all = placeIds().flatMap((id) => getMap(id).things.filter((t) => t.kind === 'bars').map((t) => [id, t] as const));
  it.each(all)('in %s are in the way of something', (id, t) => {
    const m = getMap(id), from = (f: Record<string, boolean>, a: number, b: number) => reach(m, a, b, f).size, n = (f: Record<string, boolean>) => (from(f, ...FROM[id]) + from(f, t.x, t.z + 1)), every = Object.fromEntries(all.map(([, x]) => [x.until!, true]));
    expect(t.id).toBeTruthy();
    expect(n({ ...every, [t.until!]: false })).toBeLessThan(n(every));
  });
});
