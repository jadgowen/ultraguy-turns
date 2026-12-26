// The whole game, as somebody sensible'd go through it, over and over: how many get past each bit, and how close it was.
import { expect, it } from 'vitest';
import { FOES, GEAR, GEAR_IDS, ITEMS, PACKS, type FoeId, type HeroId, type PackId } from '../src/game/data';
import { join, level, stats, type Game } from '../src/game/party';
import { newGame, play, rest, rng } from './bot';

type Step = { walk: PackId; n: number } | { foes: readonly FoeId[]; rescue?: readonly HeroId[] } | { join: HeroId } | { rest: true } | { shop: number } | { alone: true } | { find: Partial<Game['bag']>; bolts?: number };
const ROUTE: readonly Step[] = [
  { find: { orange: 2 }, bolts: 20 }, { shop: 1 }, { foes: ['moth'] }, { walk: 'edge', n: 3 }, { find: { orange: 2, crisps: 1 } }, { foes: ['headtout'] }, { join: 'pip' },
  { walk: 'near', n: 3 }, { walk: 'deep', n: 2 }, { rest: true }, { find: { crisps: 2, orange: 1, fuse: 1 }, bolts: 40 }, { walk: 'deep', n: 2 }, { rest: true }, { foes: ['turnstile'], rescue: ['rivet'] },
  // Two
  { rest: true }, { shop: 2 }, { join: 'cull' }, { find: { orange: 3, crisps: 1 }, bolts: 40 }, { walk: 'shore', n: 3 }, { find: { flask: 1, fuse: 1, crisps: 2 }, bolts: 50 }, { walk: 'line', n: 2 }, { rest: true }, { walk: 'line', n: 2 }, { find: { flask: 2, battery: 1 } }, { rest: true }, { foes: ['operator'] },
  // Three
  { rest: true }, { shop: 3 }, { join: 'tock' }, { find: { flask: 2 }, bolts: 80 }, { walk: 'works', n: 3 }, { find: { flask: 1, battery: 1, fuse: 2 } }, { walk: 'works', n: 1 }, { walk: 'high', n: 2 }, { rest: true }, { walk: 'high', n: 2 }, { find: { battery: 2, flask: 1 }, bolts: 120 }, { rest: true }, { foes: ['tick'] },
  // Four
  { rest: true }, { shop: 4 }, { walk: 'white', n: 3 }, { find: { flask: 2, battery: 2, fuse: 2 }, bolts: 200 }, { walk: 'whiter', n: 3 }, { rest: true }, { shop: 4 }, { find: { flask: 3, fuse: 1 } }, { alone: true }, { foes: ['backlog'], rescue: ['pip', 'rivet', 'cull', 'tock'] },
  // Five
  { rest: true }, { shop: 4 }, { foes: ['next'] },
];
function shop(g: Game, ch: number): void {
  for (const id of GEAR_IDS) if (GEAR[id].ch <= ch && !g.gear.includes(id) && g.party.some((m) => m.id === GEAR[id].who) && g.bolts >= GEAR[id].price) { g.gear.push(id); g.bolts -= GEAR[id].price; }
  const food = ch > 1 ? 'flask' : 'orange';
  while (g.bag[food] < 5 && g.bolts >= ITEMS[food].price) { g.bag[food]++; g.bolts -= ITEMS[food].price; }
}

it('is fair all the way through', () => {
  const runs = process.env.BALANCE ? 400 : 60, tries = new Map<string, { n: number; won: number; turns: number; left: number; lv: number }>();
  for (let i = 0; i < runs; i++) {
    const r = rng(i * 77 + 5), g = newGame(), pick = <T,>(a: readonly T[]) => a[Math.floor(r() * a.length)];
    ROUTE.forEach((s, at) => {
      if ('join' in s) join(g, s.join); else if ('rest' in s) rest(g); else if ('shop' in s) shop(g, s.shop); else if ('alone' in s) g.party = g.party.filter((m) => m.id === 'ultraguy'); else if ('find' in s) { for (const [k, n] of Object.entries(s.find)) g.bag[k as 'orange'] += n!; g.bolts += s.bolts ?? 0; }
      else for (let k = 0; k < ('walk' in s ? s.n : 1); k++) {
        const foes = 'walk' in s ? pick<readonly FoeId[]>(PACKS[s.walk]) : s.foes, name = `${String(at).padStart(2)} ${'walk' in s ? s.walk : foes.join('+')}`, t = tries.get(name) ?? { n: 0, won: 0, turns: 0, left: 0, lv: 0 }, lv = level(g);
        let p = play(g, foes, r, 'foes' in s ? s.rescue ?? [] : []);
        t.n++; t.turns += p.turns; t.lv += lv; if (p.won) t.won++;
        t.left += g.party.reduce((a, m) => a + m.hp / stats(m.id, level(g), g.gear).hp, 0) / g.party.length;
        tries.set(name, t);
        // Lose, and it's back to the fire and another go
        for (let again = 0; !p.won && again < 6; again++) { rest(g); if ('rescue' in s) g.party = g.party.filter((m) => !s.rescue!.includes(m.id)); if (again > 1) for (const x of ['orange', 'flask'] as const) g.bag[x]++; p = play(g, foes, r, 'foes' in s ? s.rescue ?? [] : []); }
      }
    });
  }
  console.log([...tries].map(([k, t]) => `${k.padEnd(22)} won ${String(Math.round((100 * t.won) / t.n)).padStart(3)}%  ${(t.turns / t.n).toFixed(1).padStart(5)} turns  ${String(Math.round((100 * t.left) / t.n)).padStart(3)}% life left  level ${(t.lv / t.n).toFixed(1)}`).join('\n'));
  for (const [k, t] of tries) { const boss = k.slice(3).split('+').some((f) => FOES[f as FoeId]?.boss); expect(t.won / t.n, k).toBeGreaterThan(boss ? 0.5 : 0.9); }
}, 60000);
