import type { GameMap } from '../src/game/maps';
/** Every cell you can walk to from here. */
export function reach(m: GameMap, x: number, z: number, flags?: Record<string, boolean>): Set<number> {
  const q = [[x, z]], got = new Set([z * m.w + x]);
  for (const [a, b] of q) for (const [c, d] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
    const u = a + c, v = b + d, t = m.at(u, v);
    if (!t || t.solid || (flags && (m.shut?.(u + 0.5, v + 0.5, flags) || m.barred?.(a + 0.5, b + 0.5, u + 0.5, v + 0.5, flags))) || got.has(v * m.w + u) || Math.abs(m.height(u + 0.5, v + 0.5) - m.height(a + 0.5, b + 0.5)) > 0.6) continue;
    got.add(v * m.w + u); q.push([u, v]);
  }
  return got;
}
