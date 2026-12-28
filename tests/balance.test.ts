// The whole game, as somebody sensible'd go through it, over and over: how many get past each bit, and how close it was.
import { expect, it } from 'vitest';
import { FOES, GEAR, GEAR_IDS, ITEMS, PACKS, SLOT_IDS, type FoeId, type GearId, type HeroId, type PackId, worthOf, HEROES } from '../src/game/data';
import { bestow, fits, join, level, stats, wear, type Game, again, wares, xpFor } from '../src/game/party';
import { newGame, play, rest, rng, type Hands } from './bot';

type Step = { leave: readonly HeroId[] } | { walk: PackId; n: number } | { foes: readonly FoeId[]; rescue?: readonly HeroId[] } | { join: HeroId } | { rest: true } | { shop: number } | { alone: true } | { find: Partial<Game['bag']>; bolts?: number; gear?: readonly GearId[] };
const ROUTE: readonly Step[] = [
  // Alone, and it's a good while. (About half of what there is to find, for somebody who looks in some of the pots)
  { find: { orange: 2, bun: 2, mint: 1, urn: 1 }, bolts: 45, gear: ['sight'] }, { shop: 1 }, { foes: ['moth'] }, { walk: 'edge', n: 2 }, { find: { orange: 1, bun: 1 } }, { foes: ['tout', 'moth'] },
  { walk: 'mid', n: 2 }, { rest: true }, { find: { orange: 1, crisps: 1, fuse: 1 }, bolts: 30 }, { walk: 'mid', n: 2 }, { find: { mint: 1 }, gear: ['button'] }, { foes: ['headtout'] }, { join: 'pip' },
  // NEARLY, and under it
  { rest: true }, { find: { bun: 3, urn: 1 }, bolts: 25, gear: ['jumper', 'cosy'] }, { shop: 1 }, { alone: true }, { walk: 'mill', n: 2 }, { find: { bun: 1, orange: 1 }, bolts: 30 }, { foes: ['grind'] }, { join: 'pip' },
  // The rest of the way
  { rest: true }, { shop: 1 }, { walk: 'near', n: 2 }, { find: { bun: 1 }, gear: ['lights', 'mallet'] }, { rest: true }, { walk: 'deep', n: 3 }, { find: { crisps: 1, orange: 1, fuse: 1, urn: 1 }, bolts: 60 }, { rest: true }, { walk: 'deep', n: 1 }, { find: { orange: 3, bun: 2 }, bolts: 50 }, { foes: ['fingerpost'] }, { rest: true }, { foes: ['turnstile'], rescue: ['rivet'] },
  // Home, and the allotments
  { rest: true }, { shop: 1 }, { walk: 'plots', n: 3 }, { find: { mint: 1, crisps: 1 }, bolts: 40, gear: ['marrow'] }, { rest: true }, { foes: ['firstcome', 'firstserved'] },
  // Two
  { rest: true }, { shop: 2 }, { join: 'cull' }, { find: { orange: 3, crisps: 1, urn: 1 }, bolts: 80, gear: ['cord'] }, { walk: 'shore', n: 4 }, { find: { flask: 1, orange: 1 }, bolts: 40 }, { rest: true }, { walk: 'caves', n: 4 }, { find: { flask: 2, fuse: 1, crisps: 2 }, bolts: 80, gear: ['sou'] }, { rest: true }, { walk: 'line', n: 2 }, { rest: true }, { foes: ['answerphone'] }, { rest: true }, { walk: 'line', n: 2 }, { find: { flask: 2, battery: 1 } }, { find: { flask: 1, fuse: 2 }, bolts: 90 }, { rest: true }, { foes: ['fret'] }, { rest: true }, { foes: ['operator'] },
  // Three
  { rest: true }, { shop: 3 }, { join: 'tock' }, { find: { flask: 2, bun: 1 }, bolts: 130, gear: ['mitts'] }, { walk: 'works', n: 3 }, { find: { flask: 1, crisps: 1 }, bolts: 40 }, { rest: true }, { walk: 'works', n: 3 }, { find: { flask: 1, battery: 1, fuse: 2 }, gear: ['sugar'] }, { rest: true }, { walk: 'high', n: 3 }, { find: { battery: 2, flask: 1 }, bolts: 120 }, { rest: true }, { foes: ['cuckoo'] }, { find: {}, gear: ['feather'] }, { rest: true }, { walk: 'high', n: 1 }, { rest: true }, { foes: ['tick'] }, { rest: true }, { walk: 'high', n: 2 }, { find: { flask: 1, battery: 2 }, bolts: 140 }, { foes: ['leaves'] },
  // Four
  { rest: true }, { shop: 4 }, { find: { flask: 1 }, gear: ['setsquare'] }, { walk: 'white', n: 3 }, { find: { flask: 2, battery: 2, fuse: 2 }, bolts: 200 }, { rest: true }, { foes: ['redpen'] }, { find: { flask: 1, mint: 2 }, gear: ['star'], bolts: 200 }, { rest: true }, { foes: ['writersblock'] }, { rest: true }, { walk: 'whiter', n: 2 }, { rest: true }, { shop: 4 }, { find: { flask: 3, fuse: 1 } }, { alone: true }, { foes: ['backlog'], rescue: ['pip', 'rivet', 'cull', 'tock'] },
  // Five
  { rest: true }, { shop: 4 }, { foes: ['stapler'] }, { find: { flask: 1 }, gear: ['staple'] }, { rest: true }, { shop: 4 }, { walk: 'behind', n: 4 }, { find: { flask: 1, battery: 1 }, bolts: 100 }, { rest: true }, { find: { flask: 2, battery: 1 }, bolts: 180 }, { walk: 'behind', n: 4 }, { find: { flask: 1, bun: 1 }, bolts: 60 }, { rest: true }, { foes: ['spiderplant'] }, { rest: true }, { shop: 4 }, { foes: ['next'] },
  // Six: RIVET and TOCK have stopped behind
  { leave: ['rivet', 'tock'] }, { rest: true }, { find: { flask: 5, battery: 3, fuse: 2 }, bolts: 560, gear: ['rubberband'] }, { shop: 4 }, { walk: 'post', n: 8 }, { find: { flask: 1, mint: 1 }, bolts: 120 }, { rest: true }, { find: { flask: 2, battery: 1 }, bolts: 200 }, { shop: 6 }, { find: { flask: 2 }, bolts: 260 }, { walk: 'post', n: 4 }, { find: { flask: 1, fuse: 1 }, bolts: 110 }, { rest: true }, { foes: ['chainletter'] }, { rest: true }, { shop: 6 }, { foes: ['franker'], rescue: ['dash'] }, { find: {}, gear: ['satchel'] },
  // Seven
  { rest: true }, { find: { flask: 3, battery: 2, fuse: 1 }, bolts: 420, gear: ['oddsocks'] }, { shop: 7 }, { walk: 'stacks', n: 9 }, { find: { flask: 1, crisps: 1 }, bolts: 150 }, { rest: true }, { find: { flask: 2, mint: 2 }, bolts: 380, gear: ['billfeather'] }, { shop: 7 }, { find: { flask: 1, battery: 1 }, bolts: 320 }, { foes: ['temper'] }, { rest: true }, { shop: 7 }, { foes: ['audit'] },
  { leave: ['cull'] },
  // Eight
  { rest: true }, { leave: ['pip'] }, { join: 'stile' }, { find: { flask: 3, battery: 1, fuse: 1 }, bolts: 520, gear: ['cushion'] }, { shop: 8 }, { find: { bun: 3, flask: 1 }, bolts: 320 }, { walk: 'waiting', n: 4 }, { find: { flask: 1, bun: 1 }, bolts: 160 }, { rest: true }, { foes: ['vending'] }, { rest: true }, { shop: 8 }, { walk: 'waiting', n: 4 }, { find: { flask: 1, fuse: 1 }, bolts: 140 }, { rest: true }, { walk: 'windows', n: 4 }, { find: { flask: 2, mint: 2, battery: 1 }, bolts: 420, gear: ['ticketroll'] }, { rest: true }, { foes: ['jobsworth'] }, { rest: true }, { shop: 8 }, { foes: ['board'] },
  // Nine
  { rest: true }, { find: { flask: 4, battery: 2, bun: 3, mint: 2 }, bolts: 860 }, { shop: 9 }, { walk: 'farend', n: 4 }, { rest: true }, { find: { battery: 1, fuse: 2 }, bolts: 260 }, { shop: 9 }, { foes: ['seal'], rescue: ['rivet'] }, { find: {}, gear: ['beachball'] }, { rest: true }, { shop: 9 }, { find: { flask: 2, battery: 1 }, bolts: 420 }, { walk: 'farend', n: 4 }, { find: { flask: 1, fuse: 1 }, bolts: 200 }, { rest: true }, { foes: ['bagforlife'] }, { rest: true }, { shop: 9 }, { walk: 'farend', n: 6 }, { find: { flask: 3, mint: 2, battery: 2 }, bolts: 700, gear: ['mintstamp'] }, { rest: true }, { shop: 9 }, { foes: ['guy'] },
  { join: 'pip' }, { find: {}, gear: ['bobble', 'thirdbutton', 'minutehand'] }, { rest: true }, { foes: ['fullstop'], rescue: ['cull', 'tock'] },
];
/** (What you're given's worth more than anything you can buy) */
const worth = (x: GearId): number => (GEAR[x].tier ? worthOf(GEAR[x].gives) * 1000 : GEAR[x].price || 5000);
/** The same again, for somebody who does people a favour on the way past. */
const KIND: readonly Step[] = ROUTE.flatMap((s): Step[] => {
  const id = 'foes' in s ? s.foes[0] : null, odd = (k: FoeId, x: GearId): Step[] => [s, { rest: true }, { foes: [k] }, { find: {}, gear: [x] }];
  return id === 'writersblock' ? odd('bigmarrow', 'firstprize') : id === 'spiderplant' ? odd('gotaway', 'anchor') : id === 'jobsworth' ? odd('revolving', 'afteryou') : id === 'fullstop' ? [s, { rest: true }, { shop: 9 }, { find: { flask: 5, battery: 3, fuse: 3 }, bolts: 900, gear: ['pointyhat', 'elevenses', 'lastpost'] }, { walk: 'sofa', n: 5 }, { rest: true }, { shop: 9 }, { foes: ['hoover'] }] : [s];
});
/** Everybody in the best there is. */
function dress(g: Game): void {
  for (const m of g.party) for (const slot of SLOT_IDS) { const best = g.gear.filter((x) => GEAR[x].slot === slot && GEAR[x].who === m.id && fits(x, m.id)).sort((a, b) => worth(b) - worth(a))[0]; if (best) wear(g, m.id, slot, best); }
}
function shop(g: Game, ch: number): void {
  for (const id of wares(g, ch, GEAR_IDS)) if (g.bolts >= GEAR[id].price) { bestow(g, id); g.bolts -= GEAR[id].price; }
  dress(g);
  const food = ch > 1 ? 'flask' : 'orange';
  while (g.bag[food] < 5 && g.bolts >= ITEMS[food].price) { g.bag[food]++; g.bolts -= ITEMS[food].price; }
}

/** Goes along the route that many times, with hands that good, and says how it went. */
function go(route: readonly Step[], h: Hands, runs = process.env.BALANCE ? 400 : 60, from = newGame) {
  const tries = new Map<string, { n: number; won: number; turns: number; theirs: number; left: number; lv: number }>();
  for (let i = 0; i < runs; i++) {
    const r = rng(i * 77 + 5), g = from(), pick = <T,>(a: readonly T[]) => a[Math.floor(r() * a.length)];
    route.forEach((s, at) => {
      if ('join' in s) join(g, s.join); else if ('rest' in s) rest(g); else if ('shop' in s) shop(g, s.shop); else if ('leave' in s) g.party = g.party.filter((m) => !s.leave.includes(m.id)); else if ('alone' in s) g.party = g.party.filter((m) => m.id === 'ultraguy'); else if ('find' in s) { for (const [k, n] of Object.entries(s.find)) g.bag[k as 'orange'] += n!; g.bolts += s.bolts ?? 0; for (const x of s.gear ?? []) bestow(g, x); dress(g); }
      else for (let k = 0; k < ('walk' in s ? s.n : 1); k++) {
        const foes = 'walk' in s ? pick<readonly FoeId[]>(PACKS[s.walk]) : s.foes, name = `${String(at).padStart(2)} ${'walk' in s ? s.walk : foes.join('+')}`, t = tries.get(name) ?? { n: 0, won: 0, turns: 0, theirs: 0, left: 0, lv: 0 }, lv = level(g);
        let p = play(g, foes, r, 'foes' in s ? s.rescue ?? [] : [], h);
        t.n++; t.turns += p.turns; t.theirs += p.theirs; t.lv += lv; if (p.won) t.won++;
        t.left += g.party.reduce((a, m) => a + m.hp / stats(m.id, level(g), g.on).hp, 0) / g.party.length;
        tries.set(name, t);
        // Lose, and it's back to the fire and another go
        for (let again = 0; !p.won && again < 6; again++) { rest(g); if ('rescue' in s) g.party = g.party.filter((m) => !s.rescue!.includes(m.id)); if (again > 1) for (const x of ['orange', 'flask'] as const) g.bag[x]++; p = play(g, foes, r, 'foes' in s ? s.rescue ?? [] : [], h); }
      }
    });
  }
  console.log(`Timing: ${h}\n` + [...tries].map(([k, t]) => `${k.padEnd(22)} won ${String(Math.round((100 * t.won) / t.n)).padStart(3)}%  ${(t.turns / t.n).toFixed(1).padStart(5)} turns (${(t.theirs / t.n).toFixed(1).padStart(4)} theirs)  ${String(Math.round((100 * t.left) / t.n)).padStart(3)}% life left  level ${(t.lv / t.n).toFixed(1)}`).join('\n'));
  return tries;
}
const boss = (k: string) => k.trim().split(' ')[1].split('+').some((f) => FOES[f as FoeId]?.boss);

it('is fair all the way through, if you never get the timing right', () => {
  for (const [k, t] of go(ROUTE, 'none')) expect(t.won / t.n, k).toBeGreaterThan(boss(k) ? 0.5 : 0.9);
}, 120000);
const asked = (how: 'gentle' | 'hard') => (): Game => ({ ...newGame(), how });
it('is gentle, on GENTLE', () => { for (const [k, t] of go(ROUTE, 'none', 60, asked('gentle'))) expect(t.won / t.n, k).toBeGreaterThan(0.95); }, 120000);
it('is hard on HARD, but you can do it', () => { for (const [h, least] of [['some', 0.45], ['good', 0.9], ['auto', 0.9]] as const) for (const [k, t] of go(ROUTE, h, 60, asked('hard'))) expect(t.won / t.n, `${h} ${k}`).toBeGreaterThan(least); }, 200000);
it('is fair to anybody doing odd jobs, too', () => { for (const [k, t] of go(KIND, 'some')) expect(t.won / t.n, k).toBeGreaterThan(boss(k) ? 0.5 : 0.9); }, 120000);
/** Somebody who's just been all the way round, and says AND. */
const after = (round: number, lv: number) => (): Game => { const g = newGame(); g.round = round - 1; g.xp = xpFor(lv); g.bolts = 2500; for (const x of GEAR_IDS) if (GEAR[x].ch < 10) bestow(g, x); for (const id of Object.keys(HEROES) as HeroId[]) for (const slot of SLOT_IDS) { const best = g.gear.filter((x) => GEAR[x].slot === slot && GEAR[x].who === id).sort((a, b) => worth(b) - worth(a))[0]; if (best) (g.on[id] ??= {})[slot] = best; } return again(g); };
it.each([[1, 60], [2, 92], [3, 99]])('goes round again, %i', (r, lv) => { const t = go(ROUTE, 'some', process.env.BALANCE ? 100 : 20, after(r, lv)); for (const [k, x] of t) expect(x.won / x.n, k).toBeGreaterThan(boss(k) ? 0.4 : 0.8); }, 240000);
it('is easier all the way through if you do, and quicker', () => {
  const [none, auto, some, good] = (['none', 'auto', 'some', 'good'] as const).map((h) => go(ROUTE, h, 40));
  for (const [k, t] of none) if (boss(k)) {
    const [a, s, g] = [auto, some, good].map((x) => x.get(k)!);
    expect(a.won / a.n, k).toBeGreaterThanOrEqual(t.won / t.n - 0.05);
    expect(s.won / s.n, k).toBeGreaterThanOrEqual(t.won / t.n - 0.05);
    expect(g.won / g.n, k).toBeGreaterThan(0.95);
    expect(g.turns / g.n, k).toBeLessThan(t.turns / t.n);
    // But it's still a fight
    expect(g.turns / g.n, k).toBeGreaterThan(6);
  }
}, 120000);
