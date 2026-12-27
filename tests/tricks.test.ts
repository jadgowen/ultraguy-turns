// Bosses that don't play fair, things that hardly ever turn up, and what you get for it all.
import { describe, expect, it } from 'vitest';
import { unpack, pack } from '../src/backup';
import { Battle } from '../src/game/battle';
import { FOES, GEAR, GEAR_IDS, HARDLY, SKILLS, type FoeId, type HeroId, type SkillId } from '../src/game/data';
import { again, bestow, count, gain, join, newGame, rest, xpFor } from '../src/game/party';
import { AT } from '../src/game/tough';
import { RARE, TROPHIES, award, won } from '../src/game/trophies';
import { play, rng } from './bot';

const some = (lv = 20, who: readonly HeroId[] = ['pip', 'rivet', 'cull']) => { const g = newGame(); for (const id of who) join(g, id); gain(g, xpFor(lv)); rest(g); return g; };
const fight = (k: FoeId, seed = 3) => new Battle(some(), [k], undefined, rng(seed));
const turnOf = (b: Battle, id: string) => { for (const u of b.units) u.at = u.id === id ? b.now : b.now + 100 + b.units.indexOf(u); return b.next().unit; };
const trick = (b: Battle, skill: SkillId, guard: (null | 'dodge')[] = []) => { const u = turnOf(b, 'foe0'); return b.act(u, { do: 'skill', skill, at: 'rivet', goes: 0 }, { guard }); };

describe('not playing fair', () => {
  it('steals somebody’s go, and has it itself', () => {
    const b = fight('firstcome'), was = b.order(8).filter((x) => x === 'rivet').length; expect(was).toBeGreaterThan(0);
    const u = turnOf(b, 'foe0'), at = b.unit('rivet').at; b.act(u, { do: 'skill', skill: 'mine', at: 'rivet', goes: 0 });
    expect(b.unit('rivet').at).toBeGreaterThan(at); expect(b.order(1)).toEqual(['foe0']);
  });
  it('jumbles the queue up, with everybody still in it', () => {
    const b = fight('board'), u = turnOf(b, 'foe0'); const before = b.units.filter((x) => x !== u).map((x) => x.at);
    const ev = b.act(u, { do: 'skill', skill: 'nopattern', at: 'rivet', goes: 0 });
    expect(ev.some((e) => e.t === 'trick' && e.what === 'shuffles')).toBe(true);
    expect(b.units.every((x) => Number.isFinite(x.at) && x.at >= b.now)).toBe(true); expect(before).toHaveLength(4);
  });
  it('turns it round', () => { const b = fight('revolving'); trick(b, 'otherway'); expect(b.alive('us').length).toBe(4); expect(new Set(b.order(12)).size).toBe(5); });
  it('makes you forget what anything’s called, and you remember', () => {
    const b = fight('writersblock'); trick(b, 'tipof'); expect(b.hushed).toBeGreaterThan(0);
    for (let i = 0; i < 6; i++) { const u = turnOf(b, 'pip'); b.act(u, { do: 'wait' }); } expect(b.hushed).toBe(0);
  });
  it('has your GOES off you', () => { const b = fight('audit'); b.unit('rivet').goes = 2; trick(b, 'keeping'); expect(b.unit('rivet').goes).toBe(0); });
  it('doesn’t get anywhere, if you all get out of the way', () => {
    for (const [k, s] of [['firstcome', 'mine'], ['board', 'nopattern'], ['writersblock', 'tipof'], ['audit', 'keeping'], ['revolving', 'otherway']] as const) expect(trick(fight(k), s, ['dodge', 'dodge', 'dodge', 'dodge']).some((e) => e.t === 'trick'), k).toBe(false);
  });
  it('never does it first, or twice on the trot', () => {
    for (const k of ['firstcome', 'tick', 'operator', 'board', 'revolving', 'writersblock', 'audit'] as const) for (let seed = 0; seed < 12; seed++) {
      const b = new Battle(some(60), [k], undefined, rng(seed)); let last = -9; for (const u of b.alive('us')) u.hp = u.maxHp = 1e6;
      for (let n = 0; n < 14; n++) { const u = turnOf(b, 'foe0'), c = b.think(u); if (c.do === 'skill' && SKILLS[c.skill].trick) { expect(n, k).toBeGreaterThan(0); expect(n - last, k).toBeGreaterThan(1); last = n; } b.act(u, c); }
    }
  });
});
describe('hardly ever', () => {
  it('all turn up somewhere, and leave something behind that’s nowhere else', () => {
    expect([...new Set(Object.values(HARDLY))].sort()).toEqual([...RARE].sort());
    for (const k of RARE) { expect(FOES[k].off, k).toBeGreaterThan(2); expect(GEAR[FOES[k].prize!].found, k).toBe(true); }
    expect(new Set(RARE.map((k) => FOES[k].prize)).size).toBe(RARE.length);
  });
  it('clears off if you don’t get on with it, and that’s not losing', () => {
    const b = fight('badpenny'); for (const u of b.alive('us')) u.hp = u.maxHp = 1e6;
    let ev: ReturnType<Battle['act']> = []; for (let n = 0; n < 5 && !b.over; n++) { const u = turnOf(b, 'foe0'); ev = b.act(u, b.think(u)); }
    expect(ev[0].t).toBe('off'); expect(b.over).toBe('fled'); expect(b.away).toBe(true); expect(b.finish().xp).toBe(0);
  });
  it('can be seen off in time, more often than not, but not always', () => {
    const line: string[] = [], who: Partial<Record<FoeId, HeroId[]>> = { badpenny: ['pip', 'rivet'], bluemoon: ['pip', 'rivet', 'cull'], othersock: ['pip', 'cull', 'dash'], emptytill: ['dash', 'stile'] };
    for (const k of RARE) {
      const [none, good] = (['none', 'some'] as const).map((h) => {
        let n = 0;
        // (Half of them having had a proper look in the pots)
        for (let i = 0; i < 80; i++) { const g = some(Math.round(AT[k]), who[k] ?? ['pip', 'rivet', 'cull', 'tock']); if (i % 2) for (const x of GEAR_IDS) if (GEAR[x].ch <= Math.max(1, GEAR[FOES[k].prize!].ch - 1)) bestow(g, x); rest(g); if (play(g, [k], rng(i * 31 + 7), [], h).won) n++; }
        return n / 80;
      });
      line.push(`${k} ${Math.round(none * 100)}% ${Math.round(good * 100)}%`);
      expect(none, line.join(', ')).toBeLessThan(0.98); expect(good, line.join(', ')).toBeGreaterThan(0.7);
    }
    console.log(line.join(', '));
  });
});
describe('trophies', () => {
  it('are all different, and say what they’re for', () => { expect(new Set(TROPHIES.map((t) => t.id)).size).toBe(TROPHIES.length); expect(new Set(TROPHIES.map((t) => t.name)).size).toBe(TROPHIES.length); });
  it('aren’t given out for turning up', () => expect(award(newGame(), new Date(2026, 5, 1, 15)).map((t) => t.id)).toEqual([]));
  it('come once each', () => { const g = newGame(), at = new Date(2026, 5, 1, 15); count(g, 'wait', 50); expect(award(g, at).map((t) => t.id)).toEqual(['waiting']); expect(award(g, at)).toEqual([]); });
  it('count what you did before there were any', () => { const g = newGame(); g.tally.push = 70; expect(award(g, new Date(2026, 5, 1, 15)).map((t) => t.id)).toEqual(['pushy']); });
  it('stay on the shelf, round again and in a copy', async () => {
    const g = newGame(), at = new Date(2026, 5, 1, 15); count(g, 'wait', 50); award(g, at);
    expect(won(again(g), 'waiting')).toBe(true); expect(again(g).odd?.wait).toBe(50);
    const back = (await unpack(await pack(g)))!; expect(won(back, 'waiting')).toBe(true); expect(back.odd).toEqual(g.odd);
  });
  it('can all be had, NEARLY last of all', () => { const g = newGame(); for (const t of TROPHIES) if (t.id !== 'nearly') g.flags[`trophy:${t.id}`] = true; expect(award(g, new Date(2026, 5, 1, 15)).map((t) => t.id)).toEqual(['nearly']); });
});
