import { describe, expect, it } from 'vitest';
import { Battle } from '../src/game/battle';
import { FOES, HERO_IDS, HEROES, PACKS, SKILLS } from '../src/game/data';
import { gain, join, level, newGame, stats, xpFor } from '../src/game/party';
import { play, rng } from './bot';

const three = () => { const g = newGame(); join(g, 'pip'); join(g, 'rivet'); return g; };
const fresh = (foes: Parameters<typeof play>[1] = ['tout']) => new Battle(three(), foes, undefined, rng(1));
/** Skips to somebody's turn. */
const turnOf = (b: Battle, id: string) => { for (const u of b.units) u.at = u.id === id ? b.now : b.now + 100; return b.next().unit; };

describe('the queue', () => {
  it('shoves a foe back when you hit what it is weak to, and remembers', () => {
    const b = fresh(), u = turnOf(b, 'rivet'), foe = b.unit('foe0'), at = foe.at;
    const ev = b.act(u, { do: 'skill', skill: 'spanner', at: 'foe0', goes: 0 });
    expect(foe.at).toBeGreaterThan(at);
    expect(foe.known).toContain('clang');
    expect(ev.some((e) => e.t === 'shove')).toBe(true);
    expect(new Battle(b.g, ['tout']).unit('foe0').known).toContain('clang');
  });
  it('takes its place away once its grip is gone, with whatever it was winding up to', () => {
    const b = fresh(['turnstile']), foe = b.unit('foe0');
    foe.grip = 1; foe.winding = 'revolve';
    b.act(turnOf(b, 'rivet'), { do: 'skill', skill: 'spanner', at: 'foe0', goes: 0 });
    expect(foe.lost).toBe(true);
    expect(foe.winding).toBeNull();
    turnOf(b, 'foe0');
    expect(foe.lost).toBe(false);
    expect(foe.grip).toBe(foe.maxGrip);
  });
  it('lets BWEE! put somebody next', () => {
    const b = fresh();
    b.act(turnOf(b, 'pip'), { do: 'skill', skill: 'bwee', at: 'rivet', goes: 0 });
    expect(b.order(1)[0]).toBe('rivet');
    expect(b.next().unit.id).toBe('rivet');
  });
  it('shows the queue as it will really be', () => {
    const b = fresh(['moth', 'moth']);
    for (let i = 0; i < 30 && !b.over; i++) {
      const [first] = b.order(5), { unit } = b.next();
      expect(unit.id).toBe(first);
      b.act(unit, unit.side === 'us' ? { do: 'wait' } : b.think(unit));
    }
  });
});

describe('goes', () => {
  it('saves them up by waiting, takes half, and spends them on more hits', () => {
    const b = fresh(['turnstile']), u = turnOf(b, 'ultraguy');
    b.act(u, { do: 'wait' });
    expect(u.goes).toBe(1);
    expect(u.waiting).toBe(true);
    const ev = b.act(turnOf(b, 'ultraguy'), { do: 'skill', skill: 'shoot', at: 'foe0', goes: 1 });
    expect(ev.filter((e) => e.t === 'hit')).toHaveLength(2);
    expect(u.goes).toBe(0);
  });
});

describe('at once', () => {
  it('fills up, has everybody go together, and is spent', () => {
    const b = fresh(['turnstile']);
    b.act(turnOf(b, 'rivet'), { do: 'skill', skill: 'spanner', at: 'foe0', goes: 0 });
    expect(b.g.once).toBeGreaterThan(0);
    b.g.once = 100;
    const ev = b.act(turnOf(b, 'pip'), { do: 'once', at: 'foe0' });
    expect(ev.filter((e) => e.t === 'hit')).toHaveLength(3);
    expect(b.g.once).toBe(0);
  });
  it('brings somebody in half way through', () => {
    const g = newGame(), b = new Battle(g, ['turnstile'], undefined, rng(2), ['rivet']), foe = b.unit('foe0');
    foe.hp = Math.floor(foe.maxHp / 2) + 1;
    const ev = b.act(turnOf(b, 'ultraguy'), { do: 'skill', skill: 'shoot', at: 'foe0', goes: 0 });
    expect(ev.some((e) => e.t === 'join' && e.who === 'rivet')).toBe(true);
    expect(g.party.map((m) => m.id)).toEqual(['ultraguy', 'rivet']);
    expect(b.next().unit.id).toBe('rivet');
  });
});

describe('the party', () => {
  it('levels up together, and learns things', () => {
    const g = newGame();
    const up = gain(g, xpFor(3));
    expect(up.to).toBe(3);
    expect(up.learned.map((l) => l.skill)).toContain('flame');
    join(g, 'cull');
    expect(g.party[1].hp).toBe(stats('cull', level(g)).hp);
  });
  it('has every skill it needs', () => {
    for (const h of HERO_IDS) for (const [, s] of HEROES[h].learns) expect(SKILLS[s].text).toBeTruthy();
    for (const f of Object.values(FOES)) for (const [s] of f.moves) expect(SKILLS[s]).toBeTruthy();
  });
  it('always finishes a fight, and never goes below nothing', () => {
    Object.values(PACKS).flat().forEach((p, i) => {
      const { b, turns } = play(three(), p, rng(i));
      expect(turns).toBeLessThan(600);
      for (const u of b.units) { expect(u.hp).toBeGreaterThanOrEqual(0); expect(u.en).toBeGreaterThanOrEqual(0); }
    });
  });
});
