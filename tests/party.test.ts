import { describe, expect, it, vi } from 'vitest';
import { BOOKED } from '../src/game/book';
import { FOES, GEAR, GEAR_IDS, HEROES, ITEM_IDS, SLOTS, worthOf } from '../src/game/data';
import { getMap, hasMap, placeIds } from '../src/game/maps';
import { puzzleOf } from '../src/game/puzzles';
import { bestow, join, lineUp, mend, newGame, stats, wear, worn, type Game, again, lately, level, wares, xpFor } from '../src/game/party';
import { CHESTS, FINDS, NOTES, THINGS, TALK, goal } from '../src/story';

// The story talks to the screen, and there isn't one
vi.hoisted(() => { const no = { getItem: () => null, setItem: () => undefined, removeItem: () => undefined }, any: unknown = new Proxy(() => undefined, { get: (_t, k) => (k === Symbol.toPrimitive ? () => '' : any), apply: () => any }); for (const [k, v] of Object.entries({ localStorage: no, document: any, matchMedia: () => ({ matches: false }), addEventListener: () => undefined })) vi.stubGlobal(k, v); });

describe('the bestiary', () => {
  it('has got everything in it, once', () => { expect([...BOOKED].sort()).toEqual(Object.keys(FOES).sort()); });
  it('remembers what you’d already met', () => { const g = newGame(); delete (g as Partial<Game>).book; g.flags['beat:wood:tout+moth'] = g.flags['weak:bud:fire'] = true; expect(Object.keys(mend(g).book).sort()).toEqual(['bud', 'moth', 'tout']); });
});
describe('who’s in it', () => {
  it('is him, and whoever you like', () => {
    const g = newGame(); for (const id of ['pip', 'rivet', 'cull', 'tock'] as const) join(g, id);
    expect(lineUp(g, 0, 4)).toBe(false); expect(lineUp(g, 1, 4)).toBe(true);
    expect(g.party.map((m) => m.id)).toEqual(['ultraguy', 'tock', 'rivet', 'cull', 'pip']);
  });
});
describe('what you’ve got on', () => {
  it('goes straight on, if it’s yours and there’s nothing there', () => {
    const g = newGame(), was = stats('ultraguy', 1, g.on);
    expect(bestow(g, 'barrel')).toBe('ultraguy');
    expect(stats('ultraguy', 1, g.on).atk).toBe(was.atk + 4);
    expect(bestow(g, 'sight')).toBeNull();
    expect(stats('ultraguy', 1, g.on).atk).toBe(was.atk + 4);
  });
  it('waits for whoever it’s for', () => {
    const g = newGame();
    expect(bestow(g, 'overalls')).toBeNull();
    join(g, 'rivet');
    expect(g.on.rivet?.body).toBe('overalls');
    expect(g.party[1].hp).toBe(stats('rivet', 1, g.on).hp);
  });
  it('is only ever on one of you, and nobody else’s', () => {
    const g = newGame(); join(g, 'pip'); bestow(g, 'button');
    wear(g, 'ultraguy', 'extra', 'button'); wear(g, 'pip', 'extra', 'button');
    expect(worn(g, 'button')).toBe('pip');
    expect(g.on.ultraguy?.extra).toBeUndefined();
    bestow(g, 'barrel'); wear(g, 'pip', 'hands', 'barrel');
    expect(worn(g, 'barrel')).toBe('ultraguy');
  });
  it('doesn’t leave you with more life than you’ve got', () => {
    const g = newGame(); bestow(g, 'jumper'); g.party[0].hp = stats('ultraguy', 1, g.on).hp;
    wear(g, 'ultraguy', 'body');
    expect(g.party[0].hp).toBe(stats('ultraguy', 1, g.on).hp);
  });
  it.each(GEAR_IDS)('%s is better every time round', (id) => { for (let t = 1; t <= 3; t++) { const a = GEAR[lately({ round: t - 1 }, id)], b = GEAR[lately({ round: t }, id)]; expect(worthOf(b.gives)).toBeGreaterThan(worthOf(a.gives)); for (const [k, v] of Object.entries(b.gives)) expect(v, k).toBeGreaterThan(0); if (!a.found) expect(b.price).toBeGreaterThan(a.price); } expect(lately({ round: 9 }, id)).toBe(`${id}+++`); });
  it('goes round again with everything but the story', () => {
    const g = newGame(); join(g, 'pip'); g.xp = xpFor(60); g.bolts = 500; g.flags.finished = g.flags['weak:bud:fire'] = g.flags['taught:hold'] = true; g.notes.push(3); bestow(g, 'jumper'); bestow(g, 'button'); wear(g, 'pip', 'extra', 'button');
    const n = again(g);
    expect(n.party.map((m) => m.id)).toEqual(['ultraguy']); expect(level(n)).toBe(60); expect([n.round, n.bolts, n.map]).toEqual([1, 500, 'halfway']); expect(Object.keys(n.flags).sort()).toEqual(['taught:hold', 'weak:bud:fire']); expect(n.on.ultraguy?.body).toBe('jumper');
    // Come by it again, and it's the same one, only better, and still on whoever had it
    expect(bestow(n, 'jumper')).toBe('ultraguy'); expect(n.on.ultraguy?.body).toBe('jumper+'); expect(n.gear.filter((x) => x.startsWith('jumper'))).toEqual(['jumper+']);
    expect(bestow(n, 'button')).toBe(null); join(n, 'pip'); expect(n.on.pip?.extra).toBe('button+');
    expect(wares(n, 1, GEAR_IDS)).toContain('barrel+'); expect(wares(n, 1, GEAR_IDS)).not.toContain('barrel');
  });
  it.each(GEAR_IDS)('%s makes sense', (id) => { const x = GEAR[id]; expect(x.slot in SLOTS && (x.who === 'any' || x.who in HEROES)).toBe(true); expect(Object.keys(x.gives).length).toBeGreaterThan(0); });
});

describe('a save from before Chapter One got longer', () => {
  const old = (o: object): Game => mend({ v: 2, party: [{ id: 'ultraguy', hp: 50, en: 10 }, { id: 'pip', hp: 40, en: 10 }], xp: 500, bag: { orange: 2, crisps: 1, fuse: 0, flask: 1, battery: 0 }, gear: [], bolts: 9, once: 0, secs: 5, notes: [], flags: {}, map: 'halfway', x: 19, z: 18, fire: { map: 'halfway', x: 19, z: 18 }, ...o } as unknown as Game);
  it('gets the new things for the bag, and puts on the best of what it had', () => {
    const g = old({ gear: ['barrel', 'coil', 'boots', 'fin'], flags: { mayor: true, wood: true, pip: true, gate: true, ch2: true } });
    for (const i of ITEM_IDS) expect(g.bag[i]).toBeGreaterThanOrEqual(0);
    expect(g.on.ultraguy).toEqual({ hands: 'coil', body: 'boots' });
    expect(g.on.pip).toEqual({ extra: 'fin' });
  });
  it('isn’t sent back, if it’d finished', () => { const g = old({ flags: { mayor: true, wood: true, pip: true, gate: true, ch2: true } }); expect(goal(g)).toMatch(/HOLDING-ON-SEA/); });
  it('carries on from the same bit, if it hadn’t', () => {
    expect(goal(old({ flags: { mayor: true, wood: true, pip: true }, map: 'wood', x: 17.5, z: 14 }))).toMatch(/NEARLY/);
    expect(goal(old({ flags: { mayor: true, wood: true } }))).toMatch(/LONG WAY ROUND/);
    expect(goal(old({ flags: {} }))).toMatch(/anybody about/);
  });
  it('stands somewhere you can stand', () => { const g = old({ flags: { wood: true, pip: true, mayor: true }, map: 'wood', x: 11.4, z: 10.4, fire: { map: 'wood', x: 24, z: 25 } }); expect(getMap(g.map).at(g.x, g.z)!.solid).toBe(false); });
  it('leaves a new one alone', () => { const g = newGame(); g.flags.wood = true; g.map = 'wood'; g.x = 5; expect(mend(g).x).toBe(5); });
});

describe('everything you can walk up to', () => {
  const maps = placeIds();
  it.each(maps)('has something to say, in %s', (id) => {
    const m = getMap(id);
    for (const t of m.things) if (t.id && !['stall', 'fire', 'door', 'hauler', 'clock', 'bars', 'roller', 'stile', 'plate', 'block'].includes(t.kind)) expect(!!(CHESTS[t.id] ?? FINDS[t.id] ?? THINGS[t.id] ?? puzzleOf(t.id)) || ['inn_bed2', 'n_bed', 'bb_bed', 'th_bed1', 'th_bed2', 'bt_bed', 'lw_bed', 'lw_bed2', 'counter6'].includes(t.id), t.id).toBe(true);
    for (const n of m.npcs) if (n.id !== 'resident' && !n.id.startsWith('wait')) expect(!!TALK[n.id], n.id).toBe(true);
    for (const h of m.houses) if (h.to) expect(hasMap(h.to)).toBe(true);
  });
  it('and nothing’s been written for something that isn’t there', () => { const ids = new Set(maps.flatMap((m) => getMap(m).things.map((t) => t.id))); for (const k of [...Object.keys(FINDS), ...Object.keys(CHESTS)]) expect(ids.has(k), k).toBe(true); });
  it('has every note', () => { for (const c of Object.values(CHESTS)) if (c.note) expect(NOTES[c.note]).toBeTruthy(); });
});
