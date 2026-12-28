import { describe, expect, it } from 'vitest';
import { Battle } from '../src/game/battle';
import { FOES, HERO_IDS, HEROES, PACKS, SKILLS } from '../src/game/data';
import { AT } from '../src/game/tough';
import { gain, join, level, newGame, rest, stats, xpFor } from '../src/game/party';
import { play, rng } from './bot';

const three = () => { const g = newGame(); join(g, 'pip'); join(g, 'rivet'); return g; };
const fresh = (foes: Parameters<typeof play>[1] = ['tout']) => new Battle(three(), foes, undefined, rng(1));
/** Skips to somebody's turn. */
const turnOf = (b: Battle, id: string) => { for (const u of b.units) u.at = u.id === id ? b.now : b.now + 100; return b.next().unit; };

const lots = () => { const g = newGame(); for (const id of ['pip', 'rivet', 'cull', 'tock', 'dash', 'stile'] as const) join(g, id); gain(g, xpFor(50)); return g; };
describe('four at a time', () => {
  it('leaves everybody else on the bench', () => { const b = new Battle(lots(), ['bud']); expect(b.alive('us')).toHaveLength(4); expect(b.bench.map((u) => u.id)).toEqual(['tock', 'dash', 'stile']); });
  it('gives whoever comes on the go that was going, and never him', () => {
    const b = new Battle(lots(), ['mossback']), u = turnOf(b, 'pip');
    expect(b.outs(turnOf(b, 'ultraguy'))).toEqual([]);
    turnOf(b, 'pip'); b.act(u, { do: 'swap', out: 'pip', who: 'dash' });
    expect(b.order(1)).toEqual(['dash']); expect(b.outs(b.unit('dash'))).toEqual([]);
    expect(b.bench.map((x) => x.id)).toContain('pip'); expect(b.alive('us')).toHaveLength(4);
    b.finish(); expect(b.g.party).toHaveLength(7);
  });
  it('finishes one of them off, and somebody else has to come on', () => {
    const b = new Battle(lots(), ['fullstop'], undefined, rng(4)), foe = b.unit('foe0');
    foe.hp = Math.ceil(foe.maxHp * 0.9) + 1; b.act(turnOf(b, 'ultraguy'), { do: 'skill', skill: 'shoot', at: 'foe0', goes: 0 });
    turnOf(b, 'foe0'); const c = b.think(foe), ev = b.act(foe, c);
    expect(ev.find((e) => e.t === 'sealed')).toBeTruthy(); expect(c).not.toMatchObject({ at: 'ultraguy' });
    expect(b.short).toBe(true); b.bring(b.ready[0].id); expect(b.short).toBe(false);
    // The next one, you can see coming
    foe.hp = Math.ceil(foe.maxHp * 0.76) + 1; b.act(turnOf(b, 'ultraguy'), { do: 'skill', skill: 'shoot', at: 'foe0', goes: 0 });
    turnOf(b, 'foe0'); const d = b.think(foe); expect(d).toMatchObject({ skill: 'dotsyou' }); b.act(foe, d);
    const who = b.units.find((x) => x.dotted)!; b.act(turnOf(b, who.id), { do: 'swap', out: who.id, who: b.ready[0].id });
    turnOf(b, 'foe0'); expect(b.act(foe, b.think(foe)).map((e) => e.t)).toContain('nobody'); expect(b.sealed).toHaveLength(1);
    // And then it has to let go
    foe.hp = Math.ceil(foe.maxHp * 0.16) + 1; b.act(turnOf(b, 'ultraguy'), { do: 'skill', skill: 'shoot', at: 'foe0', goes: 0 });
    expect(b.sealed).toHaveLength(0); expect(b.units.length + b.bench.length).toBe(8);
  });
  it('has everybody turn up at THE END, and nothing happen to anybody who isn’t on', () => {
    const b = new Battle(lots(), ['ending'], undefined, rng(3)), foe = b.unit('foe0'), who: string[] = [], all = FOES.ending.friends!;
    b.bench[0].hp = 1; b.unit('pip').hp = 0;
    for (const f of all) {
      foe.hp = Math.min(foe.hp, Math.ceil(foe.maxHp * f.at) + 1);
      for (const e of b.act(turnOf(b, 'ultraguy'), { do: 'skill', skill: 'shoot', at: 'foe0', goes: 0 })) { if (e.t === 'friend') who.push(e.f.who); if ('who' in e && typeof e.who === 'string') expect(b.units.some((u) => u.id === e.who), e.t).toBe(true); }
      if (f.who === 'hob') { expect(b.unit('pip').hp).toBeGreaterThan(0); expect(b.bench[0].hp).toBeGreaterThan(1); }
    }
    expect(who).toEqual(all.map((f) => f.who)); expect(foe.hp).toBeGreaterThan(0);
  });
});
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

describe('two of you', () => {
  const pair = () => { const g = lots(); g.party.length = 4; return new Battle(g, ['mossback'], undefined, rng(3)); };
  it('says what whoever’s up can do, and with who', () => {
    const b = pair(), ug = turnOf(b, 'ultraguy');
    expect(b.duos(ug).map((d) => [d.skill, d.pal.id])).toEqual([['pipshot', 'pip'], ['overtime', 'rivet'], ['cutout', 'cull']]);
    b.unit('pip').en = 0; expect(b.duos(ug).find((d) => d.skill === 'pipshot')!.ok).toBe(false);
    b.unit('pip').hp = 0; expect(b.duos(ug).some((d) => d.skill === 'pipshot')).toBe(false);
  });
  it('costs both of them, and it’s longer till the other one’s go', () => {
    const b = pair(), ug = turnOf(b, 'ultraguy'), pip = b.unit('pip'), was = { a: ug.en, b: pip.en, at: pip.at }, { cost } = SKILLS.pipshot;
    const ev = b.act(ug, { do: 'skill', skill: 'pipshot', at: 'foe0', goes: 0 });
    expect([ug.en, pip.en]).toEqual([was.a - cost, was.b - cost]); expect(pip.at).toBeGreaterThan(was.at);
    expect(ev[0]).toMatchObject({ t: 'act', pal: 'pip' }); expect(ev.some((e) => e.t === 'hit')).toBe(true);
  });
  it('is worked out as soon as you’re both good enough', () => { const g = newGame(); join(g, 'pip'); expect(gain(g, xpFor(4)).learned).toContainEqual({ who: 'ultraguy', and: 'pip', skill: 'pipshot' }); });
});

describe('walkovers', () => {
  const at = (lv: number, foes: Parameters<typeof play>[1]) => { const g = three(); gain(g, xpFor(lv)); rest(g); return new Battle(g, foes, undefined, rng(2)); };
  it('aren’t, the first time you’re somewhere', () => { for (const [k, ps] of Object.entries(PACKS)) if (!['edge', 'sofa'].includes(k)) for (const p of ps) expect(at(Math.round(Math.max(...p.map((f) => AT[f]))), p).walkover, `${k} ${p}`).toBe(false); });
  it('are, once you’re miles past them', () => { expect(at(9, ['bud']).walkover).toBe(true); for (const p of PACKS.near) expect(at(34, p).walkover, `${p}`).toBe(true); });
  it('never are, with anybody big, or anything you hardly ever see, or anything that grows', () => { for (const k of Object.keys(FOES) as (keyof typeof FOES)[]) if (FOES[k].boss || FOES[k].off || FOES[k].grows) expect(at(99, [k]).walkover, k).toBe(false); });
  it('get you the same as if you’d done it all yourself, and cost you nothing', () => {
    const b = at(34, ['tout', 'moth']), was = b.alive('us').map((u) => [u.hp, u.en]), got = b.flatten();
    expect(got).toHaveLength(2); expect(b.over).toBe('won'); expect(b.alive('us').map((u) => [u.hp, u.en])).toEqual(was);
    const w = b.finish(); expect(w.xp).toBe(FOES.tout.xp + FOES.moth.xp); expect(b.g.book.tout?.beat).toBe(1);
  });
});
