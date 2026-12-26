import { describe, expect, it } from 'vitest';
import { Battle, type Command } from '../src/game/battle';
import { join, newGame } from '../src/game/party';
import { echoed, guarded, held, struck } from '../src/game/timing';
import type { FoeId } from '../src/game/data';
import { rng } from './bot';

const fresh = (foe: FoeId = 'turnstile') => { const g = newGame(); join(g, 'pip'); join(g, 'rivet'); return new Battle(g, [foe], undefined, rng(3)); };
const turnOf = (b: Battle, id: string) => { for (const u of b.units) u.at = u.id === id ? b.now : b.now + 100 + u.id.length; return b.next().unit; };
const does = (skill: string, at: string): Command => ({ do: 'skill', skill: skill as never, at, goes: 0 });

describe('pushing in', () => {
  it('misses you, hits it back, and puts you next', () => {
    const b = fresh(), u = b.unit('rivet'), foe = turnOf(b, 'foe0'), hp = u.hp, ev = b.act(foe, does('stamp', 'rivet'), { guard: 'push' });
    expect(u.hp).toBe(hp);
    expect(foe.hp).toBeLessThan(foe.maxHp);
    expect(foe.grip).toBe(foe.maxGrip - 1);
    expect(ev.map((e) => e.t).slice(0, 3)).toEqual(['act', 'push', 'hit']);
    expect(b.next().unit.id).toBe('rivet');
  });
  it('gets everybody out of the way of something big', () => {
    const b = fresh(), hp = b.alive('us').map((u) => u.hp);
    b.act(turnOf(b, 'foe0'), does('revolve', 'pip'), { guard: 'push' });
    expect(b.alive('us').map((u) => u.hp)).toEqual(hp);
    expect(b.next().unit.side).toBe('us');
  });
  it('can finish it off', () => {
    const b = fresh('bud'); b.unit('foe0').hp = 1;
    b.act(turnOf(b, 'foe0'), does('bump', 'pip'), { guard: 'push' });
    expect(b.over).toBe('won');
  });
  it('dodging takes most of it off, and you keep your place', () => {
    const go = (guard: 'dodge' | null) => { const b = fresh(), foe = turnOf(b, 'foe0'), u = b.unit('rivet'), at = u.at; b.act(foe, does('stamp', 'rivet'), { guard }); return { lost: u.maxHp - u.hp, back: u.at - at }; };
    expect(go('dodge').lost).toBeLessThan(go(null).lost * 0.5);
    expect(go('dodge').back).toBe(0);
    expect(go(null).back).toBeGreaterThan(0);
  });
  it('isn’t in the other chapters yet', () => {
    const b = fresh('gull'), u = b.unit('rivet'), hp = u.hp;
    b.act(turnOf(b, 'foe0'), does('peck', 'rivet'), { guard: 'push' });
    expect(u.hp).toBeLessThan(hp);
  });
});
describe('timing your own', () => {
  const hit = (well: number) => { const b = fresh(); const ev = b.act(turnOf(b, 'ultraguy'), does('shoot', 'foe0'), { well }); return ev.find((e) => e.t === 'hit') as { n: number }; };
  it('hits harder the better it is, and a miss is still a hit', () => {
    expect(hit(0).n).toBeGreaterThan(0);
    expect(hit(3).n).toBeGreaterThan(hit(1).n);
    expect(hit(1).n).toBeGreaterThan(hit(0).n);
  });
  it('RIVET’s third blow knocks off one more GRIP', () => {
    for (const [well, off] of [[2, 1], [3, 2]]) { const b = fresh(), foe = b.unit('foe0'); b.act(turnOf(b, 'rivet'), does('spanner', 'foe0'), { well }); expect(foe.grip).toBe(foe.maxGrip - off); }
  });
});
describe('how close is close enough', () => {
  it('pushes in on the beat, dodges early, and leaves you to it otherwise', () => {
    expect([-500, -200, -60, 0, 60, 100, 160].map((n) => guarded(n))).toEqual([null, 'dodge', 'push', 'push', 'push', 'dodge', null]);
    expect(guarded(-120)).toBe('dodge'); expect(guarded(-120, 1.8)).toBe('push');
  });
  it('knows the top from nearly', () => { expect([0, -100, 200, 400].map((n) => held(n))).toEqual([3, 2, 1, 0]); expect(struck(90)).toBe(true); expect(struck(-150)).toBe(false); expect(echoed(100)).toBe(true); expect(echoed(160)).toBe(false); });
});
