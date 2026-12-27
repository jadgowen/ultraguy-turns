import { describe, expect, it } from 'vitest';
import { pack, proper, unpack } from '../src/backup';
import { GEAR, HEROES, type GearId, type HeroId } from '../src/game/data';
import { placeIds } from '../src/game/maps';
import { bestow, gain, join, mend, newGame, rest, xpFor, type Game } from '../src/game/party';

/** Somebody who's been everywhere and got everything. */
const full = (): Game => {
  const g = newGame();
  for (const id of Object.keys(HEROES) as HeroId[]) join(g, id);
  gain(g, xpFor(60)); g.round = 2; g.bolts = 4321; g.secs = 98765.4; g.once = 60; g.inked = 3;
  for (const x of Object.keys(GEAR) as GearId[]) if (!x.endsWith('+')) bestow(g, x);
  rest(g); g.party[1].hp = 1;
  g.been = placeIds().filter((m) => !m.startsWith('arena')); g.notes = [1, 2, 3]; g.book = { tout: { met: 3, beat: 2 } }; g.tally = { won: 9, push: 8, dodge: 7 };
  for (let i = 0; i < 400; i++) g.flags[`got:thing_${i}`] = true;
  g.flags['beat:wood:turnstile'] = true; g.map = 'corner'; g.fire = { map: 'corner', x: 3, z: 4 };
  return g;
};
describe('a copy of your game', () => {
  it('comes back exactly the same', async () => { for (const g of [newGame(), full()]) expect(await unpack(await pack(g))).toEqual(mend(structuredClone(g))); });
  it('is short enough to send to somebody', async () => expect((await pack(full())).length).toBeLessThan(8000));
  it('doesn’t mind being wrapped round', async () => { const s = await pack(full()); expect(await unpack(`\n ${s.replace(/(.{60})/g, '$1\r\n')} `)).toEqual(await unpack(s)); });
  it('isn’t having any of it, if there’s a bit missing', async () => { const s = await pack(full()); for (const t of ['', 'hello', s.slice(0, -9), s.slice(5), s.replace(/.{5}\./, 'AAAAA.'), `${s.slice(0, 200)}${s.slice(201)}`]) expect(await unpack(t)).toBeNull(); });
  it('throws out what there’s no such thing as', () => {
    expect(proper(null)).toBeNull(); expect(proper({ v: 2, map: 'nowhere', party: [{ id: 'ultraguy' }] })).toBeNull(); expect(proper({ ...newGame(), map: 'toString' })).toBeNull(); expect(proper({ ...newGame(), party: [{ id: 'pip' }] })).toBeNull();
    const g = proper({ ...newGame(), bolts: '<img src=x>', xp: -4, secs: 'x', gear: ['nope', 'constructor', 7], on: { ultraguy: { hands: 'nope' }, bob: {} }, flags: { a: 'yes', b: true }, book: { bob: 1 }, notes: ['x', 2], party: [{ id: 'ultraguy', hp: 'lots', en: 3 }, { id: 'toString' }] })!;
    expect(g).toMatchObject({ bolts: 0, xp: 0, secs: 0, gear: [], on: {}, flags: { b: true }, book: {}, notes: [2], party: [{ id: 'ultraguy', hp: 64, en: 18 }] });
  });
});
