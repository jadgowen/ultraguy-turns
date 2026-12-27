import { describe, expect, it } from 'vitest';
import { ICONS } from '../src/art/atlas';
import { ATLAS, LINKS, TALL, WIDE, beenTo, guess, heardOf, spotOf, toward } from '../src/game/atlas';
import { getMap, placeIds } from '../src/game/maps';
import { again, mend, newGame, type Game } from '../src/game/party';

const linked = (a: string, b: string): boolean => LINKS.some(([x, y]) => (x === a && y === b) || (x === b && y === a));
describe('the map', () => {
  it('has everywhere on it, once, by its right name', () => {
    const all = ATLAS.flatMap((s) => [s.id, ...(s.in ?? [])]);
    expect(new Set(all).size).toBe(all.length);
    expect([...all].sort()).toEqual([...placeIds()].sort());
    for (const s of ATLAS) { expect(getMap(s.id).name).toBe(s.name); expect(getMap(s.id).room, s.id).toBeFalsy(); }
  });
  it('joins up what joins up, and nothing else', () => {
    for (const id of placeIds()) for (const e of getMap(id).exits) { const a = spotOf(id)!.id, b = spotOf(e.to)!.id; if (a !== b) expect(linked(a, b), `${a} to ${b}`).toBe(true); }
    for (const [a, b, by] of LINKS) if (by === 'path') expect([...getMap(a).exits.map((e) => spotOf(e.to)!.id === b), ...getMap(b).exits.map((e) => spotOf(e.to)!.id === a)].some(Boolean), `${a} to ${b}`).toBe(true);
  });
  it('gets you from HALFWAY to anywhere', () => {
    const got = new Set(['halfway']);
    for (let n = 0; n !== got.size; ) { n = got.size; for (const [a, b] of LINKS) if (got.has(a) || got.has(b)) { got.add(a); got.add(b); } }
    expect(got.size).toBe(ATLAS.length);
  });
  it('has a picture of everywhere', () => { expect(Object.keys(ICONS).sort()).toEqual(ATLAS.map((s) => s.id).sort()); });
  it('can be got about with arrows, however much of it there is', () => {
    for (let n = 1; n <= ATLAS.length; n++) {
      const all = ATLAS.slice(0, n), got = new Set([all[0]]);
      for (const s of got) for (const [x, y] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const t = toward(all, s, x, y); if (t) got.add(t); }
      expect(all.filter((s) => !got.has(s)).map((s) => s.id), `${n}`).toEqual([]);
    }
  });
  it('leaves room round everywhere', () => {
    for (const a of ATLAS) { expect(a.x > 10 && a.y > 10 && a.x < WIDE - 10 && a.y < TALL - 10).toBe(true); for (const b of ATLAS) if (a !== b) expect(Math.hypot(a.x - b.x, a.y - b.y), `${a.id}, ${b.id}`).toBeGreaterThan(20); }
  });
  it('works out where you’ve been, for an old game', () => {
    const g = { ...newGame(), been: undefined, map: 'chippy', flags: { mayor: true, wood: true, pip: true, nearly: true, gate: true, handle: true, ch2: true, harbour: true } } as Game;
    const been = mend(g).been!;
    for (const id of ['halfway', 'wood', 'nearly', 'gate', 'plots', 'harbour']) expect(been).toContain(id);
    for (const id of ['cliff', 'junction', 'desk']) expect(been).not.toContain(id);
    expect(guess({ ...newGame(), round: 1 })).toHaveLength(ATLAS.length);
  });
  it('only lets on about next door, and stays put another time round', () => {
    const g = { ...newGame(), been: ['halfway', 'inn', 'wood'] };
    expect(beenTo(g).map((s) => s.id)).toEqual(['halfway', 'wood']);
    expect(heardOf(beenTo(g)).map((s) => s.id).sort()).toEqual(['nearly', 'plots']);
    expect(again(g).been).toEqual(g.been);
  });
});
