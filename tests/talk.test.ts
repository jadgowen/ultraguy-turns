import { expect, it } from 'vitest';
import { FROM } from './from';
import { reach } from './reach';
import { getMap, nearest, placeIds } from '../src/game/maps';

it('lets you talk to everybody: walk straight up to them, and it’s them you get, and not whatever they’re stood behind', () => {
  const no: string[] = [];
  for (const id of placeIds()) {
    const m = getMap(id), [fx, fz] = FROM[id], cells = [...reach(m, fx, fz)].map((k) => [k % m.w, Math.floor(k / m.w)]);
    for (const n of m.npcs) {
      const by = cells.filter(([x, z]) => Math.hypot(x + 0.5 - n.x, z + 0.5 - n.z) < 4.6), hit = by.filter(([x, z]) => (['n', 's', 'e', 'w'] as const).some((f) => { const o = nearest(m, m.npcs.filter((o) => o === n || !o.when).map((o) => ({ n: o, x: o.x, z: o.z })), x + 0.5, z + 0.5, f, {}); return o?.kind === 'npc' && o.npc === n; }));
      if (!hit.length) no.push(`${id}: ${n.id}`);
      // And from right in front, if there's somewhere to stand there
      const front = by.filter(([x, z]) => Math.abs(x + 0.5 - n.x) <= 0.5 && z + 0.5 - n.z >= 0.75).sort((a, b) => a[1] - b[1])[0];
      if (front && front[1] + 0.5 - n.z < 2) { const o = nearest(m, [{ n, x: n.x, z: n.z }], front[0] + 0.5, front[1] + 0.5, 'n', {}); if (!(o?.kind === 'npc')) no.push(`${id}: ${n.id}, from in front, gets ${o?.kind === 'thing' ? o.id : 'nothing'}`); }
    }
  }
  expect(no).toEqual([]);
});
