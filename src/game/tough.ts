// How hard everything is. Every foe's written for the level you'd be when you first met it (`AT`). Go round again, or go back to one that
// `grows`, and it's as hard as something you'd meet at THAT level: read off a line drawn through everything else in the game.
import { FOES, type FoeDef, type FoeId } from './data';
import { level, type Game, type How } from './party';

export const AT: Record<FoeId, number> = {
  bud: 1.5, moth: 1.5, mossback: 3, tout: 2.5, weevil: 3.3, stump: 5, gnome: 7, headtout: 3, grind: 3.5, fingerpost: 5, turnstile: 6, firstcome: 7, firstserved: 7,
  gull: 8, hermit: 8, eel: 8.5, limpet: 8.5, kiosk: 10, answerphone: 10, fret: 11, operator: 12,
  snowman: 13.5, case: 13.5, cog: 13.5, commuter: 14, cuckoo: 15, tick: 16, leaves: 18, idea: 20, scribble: 20, inkblot: 21, rubber: 21, redpen: 21, writersblock: 22, backlog: 25, stapler: 27, spiderplant: 28, next: 29.5,
  circular: 30, second: 30, donotbend: 31, chainletter: 32, franker: 33, brolly: 36, oddglove: 36, hatstand: 36, temper: 38, audit: 40,
  vending: 42, seat: 44, velvet: 44, blind: 45, jobsworth: 46, board: 48, dots: 52, tidybow: 52, dustsheet: 52, seal: 52, bagforlife: 54, guy: 56, fullstop: 58, ending: 59,
  bigmarrow: 23, gotaway: 28, revolving: 48, fluff: 58, coin: 58, remote: 59, hoover: 60,
  badpenny: 5, bluemoon: 9, leapday: 14.5, biscuit: 22, othersock: 35, emptytill: 48,
};
type Line = readonly (readonly [lv: number, n: number])[];
const BOSS: Line = [[1, 250], [6, 800], [12, 1900], [18, 3000], [25, 4600], [32, 5400], [40, 7800], [48, 8900], [54, 9800], [60, 13000], [99, 30000]], MOB: Line = [[1, 27], [5, 60], [8, 130], [13, 235], [20, 390], [30, 620], [36, 800], [44, 920], [52, 1240], [60, 1500], [99, 3600]];
const HIT: Line = [[1, 15], [5, 27], [8, 42], [13, 68], [20, 88], [30, 110], [38, 126], [46, 145], [52, 177], [60, 190], [99, 320]], DEF: Line = [[1, 5], [6, 12], [10, 18], [13, 22], [20, 28], [30, 38], [40, 45], [48, 51], [52, 58], [60, 63], [99, 105]];
const SPD: Line = [[1, 10], [10, 12], [20, 15], [30, 17], [40, 19], [46, 22], [52, 27], [60, 32], [99, 48]], PAY: Line = [[1, 6], [8, 18], [13, 36], [20, 54], [30, 78], [44, 115], [52, 136], [60, 150], [99, 260]];
const on = (l: Line, x: number): number => { let i = 1; while (i < l.length - 1 && x > l[i][0]) i++; const [a, p] = l[i - 1], [b, q] = l[i]; return p + ((q - p) * (x - a)) / (b - a); };

/** The level it's as hard as, this time round. */
export function levelOf(g: Pick<Game, 'round' | 'xp'>, k: FoeId): number {
  const at = AT[k], r = g.round ?? 0, now = r ? (r > 1 ? 93 + at * 0.1 : 58 + at * 0.6) : at;
  return FOES[k].grows ? Math.max(now, Math.min(99, level(g))) : now;
}
/** How quick one of you'd be, at that level, in something decent. */
const YOURS = (lv: number): number => 12 + 0.42 * (lv - 1);
/** How much quicker being quicker makes you (1's all of it), and how near to you they are, if they're nothing special. (Nearer, the further on you meet them) */
const EDGE = 0.5, NEAR: Line = [[12, 0.94], [44, 1.1], [99, 1.1]];
/** How quick somebody really is, in a fight that's as hard as level `lv`. Everybody of yours gets quicker every level, and nothing you meet does,
 *  so by the end you'd all have had two goes before anybody'd hit you. This keeps them up with you: if you want more goes than they get, PUSH IN.
 *  (Not much, to start with. It's all there by the end of Chapter Two) */
export function pace(spd: number, lv: number, foe?: { lv: number; id: FoeId }): number {
  const you = YOURS(lv), much = Math.min(1, Math.max(0, (lv - 5) / 7)), to = foe === undefined ? you * (spd / you) ** EDGE : you * on(NEAR, Math.max(12, AT[foe.id])) * (spd / on(SPD, foe.lv)) ** EDGE;
  return spd + (to - spd) * much;
}
export const HOW_NAMES: Record<How | 'normal', string> = { gentle: 'GENTLE', normal: 'NORMAL', hard: 'HARD' };
/** How much more of them there is, how much harder they hit, how much quicker they are, and what's in their pockets. */
export const HOW: Record<How, { hp: number; hit: number; spd: number; bolts: number }> = { gentle: { hp: 0.8, hit: 0.6, spd: 0.94, bolts: 1 }, hard: { hp: 1.25, hit: 1.85, spd: 1.1, bolts: 1.25 } };
/** The foe, as it is for you, now: as far on as you are, and as hard as you've asked for. */
export function tough(g: Pick<Game, 'round' | 'xp' | 'party' | 'how'>, k: FoeId): FoeDef {
  const d = further(g, k), h = g.how && HOW[g.how], n = d.stats;
  // (HARD waits till there's a few of you before it means it)
  const hit = h && h.hit > 1 && AT[k] < 8 && !g.round ? 1 + (h.hit - 1) * 0.62 : h?.hit ?? 1;
  return h ? { ...d, stats: { hp: Math.round(n.hp * h.hp), atk: Math.round(n.atk * hit), mag: Math.round(n.mag * hit), def: n.def, spd: Math.max(1, Math.round(n.spd * h.spd)) }, bolts: Math.round(d.bolts * h.bolts) } : d;
}
function further(g: Pick<Game, 'round' | 'xp' | 'party'>, k: FoeId): FoeDef {
  const d = FOES[k], at = AT[k], to = levelOf(g, k), again = Math.max(0, (g.round ?? 0) - 1);
  if (to <= at + 0.01 && !again) return d;
  const by = (l: Line) => on(l, to) / on(l, at), more = 1 + Math.min(again, 5) * 0.14, n = d.stats, many = d.boss ? BOSS : MOB, r = g.round ?? 0;
  // Next time round they hit harder, but nobody wants it to go on all night. And before anybody's joined him, there's only one of him
  const us = r && at < 4 ? Math.min(3, g.party.length) : 3, long = (r ? 0.72 : 1) * [0, 0.27, 0.6, 1][us], hard = (r ? 1.12 : 1) * [0, 0.5, 0.75, 1][us];
  return { ...d, stats: { hp: Math.round(n.hp * by(many) * long * (1 + (more - 1) / 3)), atk: Math.round(n.atk * by(HIT) * more * hard), mag: Math.round(n.mag * by(HIT) * more * hard), def: Math.round(n.def * by(DEF)), spd: Math.round(n.spd * by(SPD)) },
    // Worth about as much of a level as it was the first time: a bit less, there being further to go
    xp: Math.round(d.xp * (d.grows ? 1 : 0.6) * Math.max(1, (to - 1) / at) ** 0.85), bolts: Math.round(d.bolts * by(PAY)) };
}
