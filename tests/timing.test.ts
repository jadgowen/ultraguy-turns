import { describe, expect, it } from 'vitest';
import { Battle, type Command } from '../src/game/battle';
import { join, newGame } from '../src/game/party';
import { COMING, LINES, PASSES, admitted, answer, atGate, landings, echoed, guarded, held, lined, struck, swing } from '../src/game/timing';
import { FOES, SKILLS, type FoeId, type Skill, type SkillId } from '../src/game/data';
import { rng } from './bot';

const fresh = (foe: FoeId = 'turnstile') => { const g = newGame(); join(g, 'pip'); join(g, 'rivet'); return new Battle(g, [foe], undefined, rng(3)); };
const turnOf = (b: Battle, id: string) => { for (const u of b.units) u.at = u.id === id ? b.now : b.now + 100 + u.id.length; return b.next().unit; };
const does = (skill: string, at: string): Command => ({ do: 'skill', skill: skill as never, at, goes: 0 });

describe('tickets, please', () => {
  it('knows which of them you meant, and never two', () => {
    COMING.forEach((c, i) => { for (const d of [-130, 0, 130]) expect(atGate(c + d)).toBe(i); });
    for (let t = 0; t < 3400; t += 5) expect(COMING.filter((c) => Math.abs(t - c) <= 195).length).toBeLessThan(2);
    expect(atGate(300)).toBe(-1);
  });
  it('always has somebody to let in and somebody to leave, and tapping at everybody is no good', () => {
    for (const l of LINES) { expect(l.length).toBe(COMING.length); const no = l.filter((x) => !x).length; expect(no).toBeGreaterThan(0); expect(admitted(no)).toBeLessThan(3); expect(admitted(l.length - no)).toBeLessThan(2); }
    expect([admitted(0), admitted(1), admitted(5)]).toEqual([3, 2, 0]);
  });
});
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
  it('is in everything there is to fight', () => {
    for (const id of Object.keys(FOES) as FoeId[]) {
      expect(FOES[id].timed, id).toBe(true);
      for (const [m] of [...FOES[id].moves, ...(FOES[id].later ?? [])]) { const s: Skill = SKILLS[m], w: Skill = s.winds ? SKILLS[s.winds as SkillId] : s; if (w.power) expect(w.back, `${id} ${m}`).toBeGreaterThanOrEqual(480); for (const b of w.beats ?? []) expect(b, m).toBeGreaterThanOrEqual(320); }
    }
    const b = fresh('gull'), u = b.unit('rivet'), hp = u.hp;
    b.act(turnOf(b, 'foe0'), does('peck', 'rivet'), { guard: 'push' });
    expect(u.hp).toBe(hp);
  });
});
describe('several blows', () => {
  const triple = (guard: ('push' | 'dodge' | null)[]) => { const b = fresh(), u = b.unit('rivet'), foe = turnOf(b, 'foe0'), ev = b.act(foe, does('triple', 'rivet'), { guard }); return { b, u, foe, ev, lost: u.maxHp - u.hp, hits: ev.filter((e) => e.t === 'hit' && e.who === 'rivet').length }; };
  it('lands each one, and each can be got out of the way of by itself', () => {
    const none = triple([null, null, null]), some = triple(['dodge', null, 'push']);
    expect(none.hits).toBe(3);
    expect(some.hits).toBe(2);
    expect(some.lost).toBeLessThan(none.lost);
    expect(some.ev.filter((e) => e.t === 'hit').map((e) => e.t === 'hit' && e.dodged)).toEqual([true, false, false]);
  });
  it('only lets you go next if you push in on all of it, but hits back for what you got', () => {
    const all = triple(['push', 'push', 'push']), one = triple(['push', null, null]);
    expect(all.lost).toBe(0);
    expect(all.b.next().unit.id).toBe('rivet');
    expect(one.foe.hp).toBeLessThan(one.foe.maxHp);
    expect(one.foe.hp).toBeGreaterThan(all.foe.hp);
    expect(one.b.next().unit.id).not.toBe('rivet');
  });
  it('stops once there’s nobody to hit', () => {
    const b = fresh(), foe = turnOf(b, 'foe0'); b.unit('rivet').hp = 1;
    expect(b.act(foe, does('triple', 'rivet')).filter((e) => e.t === 'hit')).toHaveLength(1);
  });
  it('knows which one a press was for', () => {
    const at = landings(1000, [500, 300]);
    expect(at).toEqual([1000, 1500, 1800]);
    expect(answer(1000, at, [])).toEqual({ i: 0, guard: 'push' });
    // Tapped twice at the first: the second one's still to come
    expect(answer(1100, at, [1])).toBeNull();
    expect(answer(1350, at, [1])).toEqual({ i: 1, guard: 'dodge' });
    expect(answer(1810, at, [1, 1])).toEqual({ i: 2, guard: 'push' });
    expect(answer(2000, at, [1, 1, 1])).toBeNull();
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
  it('CULL’s frame is dead on when it says it is', () => {
    for (const p of PASSES) { expect(Math.abs(swing(p))).toBeLessThan(1e-6); expect(lined(p)).toBe(3); }
    expect(Math.abs(swing((PASSES[0] + PASSES[1]) / 2))).toBeCloseTo(1); expect(swing(0)).toBeLessThan(0.9); expect(lined((PASSES[0] + PASSES[1]) / 2)).toBe(0);
  });
});
