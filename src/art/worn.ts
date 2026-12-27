// What everybody's got on. Somebody's picture asks in here for the look of whatever's in their hands, on them, or pinned to them.
// (A new thing in GEAR wants a line in here, or the tests say nobody'd know it was on)
import { baseOf, type BaseGear, type GearId, type Slot } from '../game/data';
import { K, and, box, cap, ell, not, poly, type Inside, type Pix, type Ramp } from './pix';

export type On = Partial<Record<Slot, BaseGear>>;
type P = readonly [number, number];
/** Just the outside of it: a better one of the same thing looks the same. */
export const plainly = (on: Partial<Record<Slot, GearId>> = {}): On => Object.fromEntries(Object.entries(on).filter(([, x]) => x).map(([s, x]) => [s, baseOf(x!)]));

export const R = {
  brass: ['#fff4c0', '#f0c050', '#b88028', '#70481c'], chrome: ['#ffffff', '#e4ecfa', '#a8b4cc', '#5c6884'], copper: ['#ffd8b0', '#e08a50', '#a85428', '#6a3014'], steel: ['#eef2fa', '#b8c0d0', '#8a8fa8', '#55607a'],
  black: ['#8a90a8', '#484c62', '#2c2e40', '#1c1c2a'], wood: ['#f0c890', '#b8804a', '#84542c', '#543418'], yellow: ['#fffbc0', '#ffe04a', '#e8b020', '#a87814'], neon: ['#fdffd0', '#e4ff48', '#b4d81c', '#789010'],
  maroon: ['#f0a0b8', '#c04a6c', '#8e2c50', '#5c1a36'], wool: ['#ff9a8a', '#e84a44', '#b02c3a', '#701c30'], blue: ['#b0d4ff', '#5a90e0', '#3464b0', '#1e3c74'], navy: ['#7a8ac8', '#3c4a88', '#28305e', '#181c3c'], denim: ['#e0f0ff', '#94bcec', '#6490cc', '#406498'],
  paper: ['#ffeccc', '#dcb478', '#b48850', '#7c5830'], white: ['#ffffff', '#f6f2ff', '#cfcbe4', '#8f8bac'], leather: ['#f4bc80', '#b87038', '#84481e', '#50280e'], khaki: ['#fff0b8', '#d0b068', '#988048', '#5e4c28'], green: ['#b8f0a8', '#4cae5c', '#2e7c44', '#1c4c2e'],
  purple: ['#d8b0ff', '#8a58d8', '#5c3a9c', '#38225f'], lead: ['#c8ccd8', '#8a90a0', '#646a7c', '#42465a'], glass: ['#ffffff', '#c8f0ff', '#88c8f0', '#5090c0'], red: ['#ff9a9a', '#e8505a', '#b82a3a', '#7a1a2a'],
} satisfies Record<string, Ramp>;

// Charms ---------------------------------------------------------------------------------------------------------------------------
/** Little ones, dot by dot. `pin`: on the front of you. `hip`: hanging off your side. `crown`: stuck in the top. `feet`: well. */
const DOTS: Record<string, string> = { w: '#ffffff', c: '#e8dcc0', g: '#ffd24a', G: '#a87020', r: '#f0505a', R: '#a02438', b: '#4a84e0', B: '#28305e', l: '#a0e4ff', m: '#8af0c8', s: '#d0d8e8', S: '#6a7494', k: K, n: '#8a5a3c', p: '#ffa0cc', P: '#d8609c', o: '#f09048', y: '#fff1a0', t: '#ecc084', E: '#2f8a3c' };
interface Charm { at: 'pin' | 'hip' | 'crown'; dots: readonly string[]; glow?: boolean }
const CHARMS: Partial<Record<BaseGear, Charm>> = {
  button: { at: 'pin', dots: ['.bbb.', 'bBlBb', 'blllb', 'bBlBb', '.bbb.'] },
  whistle: { at: 'hip', dots: ['ggggggg', 'gkgkgkg', 'GGGGGGG'] },
  marrow: { at: 'pin', dots: ['.bbb.', 'bwwwb', 'bwbwb', 'bwwwb', '.bbb.', 'b...b'] },
  firstprize: { at: 'pin', dots: ['.rrr.', 'rgggr', 'rgygr', 'rgggr', '.rrr.', 'R...R'] },
  shell: { at: 'hip', dots: ['.ppp.', 'pwpwp', 'pwpwp', '.PPP.', '..P..'] },
  feather: { at: 'crown', dots: ['...l', '..lb', '.lbb', '.lb.', '.b..', 'w...'] },
  billfeather: { at: 'crown', dots: ['...k', '..kk', '.www', '.ws.', '.w..', 'g...'] },
  staple: { at: 'pin', dots: ['wsssss', 'sxxxxs', 'sxxxxs'] },
  rubberband: { at: 'hip', dots: ['.rrrr.', 'rxxxxr', 'rxxxxr', '.rrrr.'] },
  star: { at: 'pin', dots: ['..g..', 'ggygg', '.ggg.', '.G.G.'] },
  beachball: { at: 'hip', dots: ['.rrwb.', 'rrrwbb', 'rrwwbb', 'yywwEE', 'yyywEE', '.yywE.'] },
  mintstamp: { at: 'pin', dots: ['wwwww', 'wmmmw', 'wmEmw', 'wmmmw', 'wwwww'] },
  thelot: { at: 'pin', dots: ['wwwwww', 'wwwwEw', 'wEwEww', 'wwEwww', 'wwwwww'] },
  goodpenny: { at: 'pin', dots: ['.yoo.', 'yoGoo', 'ooGoo', '.ooG.'] },
  bitofmoon: { at: 'pin', dots: ['..lll', '.ww..', 'ww...', 'ww...', '.ww..', '..lll'], glow: true },
  extraday: { at: 'pin', dots: ['rrrrr', 'wwwww', 'wkwww', 'wkwkw', 'wwwww'] },
  lastbiscuit: { at: 'pin', dots: ['.ttt.', 'tnttt', 'tttnt', 'tnttt', '.ttt.'] },
  ticketroll: { at: 'hip', dots: ['yyyy.', 'yooy.', 'yooyy', 'yyyyy', '...oy', '...yy', '...oy'] },
  cushion: { at: 'hip', dots: ['pppppp', 'pwpppp', 'ppppPp', 'PPPPPP'] },
  nowaiting: { at: 'hip', dots: ['.rrrr.', 'rrbbbr', 'rbrbbr', 'rbbrbr', 'rbbbrr', '.rrrr.'] },
  heart: { at: 'pin', dots: ['rr.rr', 'rwrrr', '.rrr.', '..r..'], glow: true },
  spring: { at: 'crown', dots: ['.rr.', '.rr.', 'sss.', '.SSS', 'sss.', '.SSS'] },
  sugar: { at: 'hip', dots: ['www..', 'wwc..', 'wcwww', '..wwc', '..wcc'] },
  elevenses: { at: 'hip', dots: ['.ssss.', 'bbbbbb', 'bwyywb', 'bbbbbb', 'BBBBBB'] },
  afteryou: { at: 'pin', dots: ['gggggg', 'gGyGGg', 'gggggg'] },
};
/** Left and right. */
const SOCKS: Partial<Record<BaseGear, readonly [P2, P2]>> = { oddsocks: [['#4a84e0', '#ffffff'], ['#f09048', '#fff1a0']], pairofsocks: [['#f0505a', '#ffffff'], ['#f0505a', '#ffffff']] };
type P2 = readonly [string, string];
/** Puts it on, with a line round it where there's something behind. */
export function stick(p: Pix, rows: readonly string[], cx: number, cy: number, glow = false): void {
  const w = rows[0].length, x0 = Math.round(cx - w / 2), y0 = Math.round(cy - rows.length / 2), on = (i: number, j: number) => (rows[j]?.[i] ?? '.') !== '.';
  for (let j = -1; j <= rows.length; j++) for (let i = -1; i <= w; i++) if (!on(i, j) && (on(i - 1, j) || on(i + 1, j) || on(i, j - 1) || on(i, j + 1)) && p.has(x0 + i, y0 + j)) p.px(x0 + i, y0 + j, K);
  // (An x is a hole: leave whatever's behind it)
  p.grid(rows.map((r) => r.replace(/x/g, '.')), x0, y0, DOTS, glow ? 'rlw' : '');
}
export interface Places { pin?: P; hip: P; crown: P; feet: readonly [P, P] }
/** Whatever's pinned to them, or hung off them. */
export function charm(p: Pix, x: BaseGear | undefined, at: Places): void {
  if (!x) return;
  const c = CHARMS[x], s = SOCKS[x];
  if (c) { const to = at[c.at]; if (to) stick(p, c.dots, to[0], to[1] - (c.at === 'crown' ? c.dots.length / 2 - 1 : 0), c.glow); }
  if (s) at.feet.forEach(([fx, fy], i) => { for (let j = 0; j < 4; j++) p.px(fx - 1.5, fy - 2 + j, s[i][j % 2], 4, 1); });
}
/** How much more room there wants to be over their head, and either side. */
export const room = (on: On, more: Partial<Record<BaseGear, P>> = {}): { top: number; side: number } => {
  const of = Object.values(on).map((x) => more[x] ?? (CHARMS[x]?.at === 'crown' ? [6, 0] : [0, 0]));
  return { top: Math.max(0, ...of.map((o) => o[0])), side: Math.max(0, ...of.map((o) => o[1])) };
};
/** Knitted: two colours, turn about. */
export const knit = (p: Pix, shape: Inside, a: Ramp, b: Ramp): Pix => p.part(shape, a).part(and(shape, (_, y) => Math.floor(y) % 4 < 2), b, { line: false });

// ULTRAGUY -------------------------------------------------------------------------------------------------------------------------
/** What's on the end of his arm: how much longer, how much wider at the end, what it's made of. */
export interface Barrel { tube?: Ramp; tip: Ramp; long: number; wide: number; rings?: Ramp; sight?: boolean; nib?: boolean; light?: Ramp }
export const BARRELS: Partial<Record<BaseGear, Barrel>> = {
  sight: { tip: R.steel, long: 0, wide: 0, sight: true },
  barrel: { tip: R.steel, long: 0.6, wide: 1.5 },
  coil: { tip: R.steel, long: 1, wide: 0.2, rings: R.copper },
  bolt: { tube: R.chrome, tip: R.chrome, long: 2, wide: 0.4 },
  telescope: { tube: R.brass, tip: R.leather, long: 4, wide: 0.7, rings: R.leather },
  bellmouth: { tube: R.brass, tip: R.brass, long: 3, wide: 3 },
  nib: { tube: R.black, tip: R.brass, long: 4, wide: -2.4, nib: true },
  sofathing: { tube: R.purple, tip: R.chrome, long: 3, wide: 1.4, rings: R.glass, light: ['#ffffff', '#ffd8ff', '#ff90f0', '#c850d0'] },
};
export interface Outfit { chest?: Ramp; under?: Ramp; sleeve?: Ramp; shoulder?: Ramp; glove?: Ramp; boot?: Ramp; hood?: Ramp; hat?: Ramp; /** Down to his knees. */ long?: boolean; /** No light: it's under all that. */ over?: boolean; mark?(p: Pix, cx: number, top: number, w: number, h: number, dir: 's' | 'n' | 'e'): void }
export const OUTFITS: Partial<Record<BaseGear, Outfit>> = {
  jumper: { chest: R.maroon, under: R.maroon, sleeve: R.maroon, shoulder: R.maroon, over: true, mark: (p, cx, top, w, h, dir) => { const c = '#fff0d0'; if (dir === 'n') p.grid(['.ccc', 'c...', 'c.cc', 'c..c', '.ccc'], Math.round(cx - 2), Math.round(top + 1), { c }); else if (dir === 's') p.grid(['c..c', 'c..c', 'c..c', '.cc.'], Math.round(cx - 2), Math.round(top + 1), { c }); else p.grid(['c.c', 'c.c', '.c.'], Math.round(cx + w - 4), Math.round(top + 1), { c }); p.px(cx - w + 1.4, top + h - 1, '#f0a0b8', w * 2 - 3, 1); } },
  boots: { boot: R.chrome },
  mac: { chest: R.yellow, sleeve: R.yellow, shoulder: R.yellow, under: R.yellow, hood: R.yellow, long: true, mark: (p, cx, top, w, h, dir) => { if (dir === 'n') return; const x = dir === 's' ? cx - 1 : cx + w - 2.6; for (let i = 0; i < 3; i++) p.px(x, top + 2 + i * 3, '#7c5408', 1, 1); } },
  mitts: { glove: R.wool, mark: (p, cx, top, w, _h, dir) => { p.line(cx - w, top + 1, cx, top + 3, '#ff9a8a').line(cx, top + 3, cx + w, top + 1, '#ff9a8a'); if (dir === 'e') p.line(cx - w - 1, top, cx - w - 2, top + 4, '#ff9a8a').part(ell(cx - w - 1.4, top + 5.4, 2.6), R.wool).part(ell(cx - w + 1, top + 4.6, 1.2), R.wool); } },
  hiviz: { chest: R.neon, hat: R.white, mark: (p, cx, top, w, h) => { p.px(cx - w + 1, top + h * 0.45, '#ffffff', w * 2 - 2, 1, true).px(cx - w + 1, top + h * 0.45 + 1, '#8a94a8', w * 2 - 2, 1); } },
  tabard: { chest: R.blue, over: true, under: R.blue, mark: (p, cx, top, w, _h, dir) => { const n = dir === 'e' ? 5 : 7, x = dir === 'e' ? cx - w + 1 : cx - 3.5; p.px(x, top + 1.6, '#ffffff', n, 4); for (let i = 0; i < n - 1; i += 2) p.px(x + 0.5 + i, top + 3, '#28305e', 1, 1); p.px(x + 1, top + 5, '#28305e', n - 2, 1); } },
  jiffy: { chest: R.paper, under: R.paper, sleeve: R.paper, shoulder: R.paper, over: true, mark: (p, cx, top, w, _h, dir) => { if (dir === 'n') { p.line(cx - w + 1, top + 1, cx, top + 5, '#7c5830').line(cx, top + 5, cx + w - 1, top + 1, '#7c5830'); return; } const x = dir === 'e' ? cx + w - 4.4 : cx + 1; p.px(x, top + 1.4, '#ffffff', 3, 3).px(x + 1, top + 2, '#e8505a', 2, 2); if (dir === 's') p.px(cx - 4, top + 5, '#7c5830', 4, 1).px(cx - 4, top + 3, '#7c5830', 3, 1); } },
};

// PIP ------------------------------------------------------------------------------------------------------------------------------
export function pipHat(p: Pix, x: BaseGear | undefined, cx: number, cy: number): void {
  const dome = and(ell(cx, cy, 8.9, 9), (_, y) => y < cy - 2);
  if (x === 'cosy') knit(p, dome, R.wool, R.yellow).part(ell(cx, cy - 9, 1.6), R.wool);
  if (x === 'bobble') knit(p, dome, R.blue, R.white).part(ell(cx, cy - 10.4, 3), R.white);
  if (x === 'balaclava') knit(p, ell(cx, cy, 8.8, 8.6), R.green, R.navy);
  if (x === 'pointyhat') p.part(poly([cx - 6.4, cy - 5], [cx + 6.4, cy - 5], [cx + 2.6, cy - 12], [cx + 4, cy - 17], [cx - 1.6, cy - 12.5]), R.purple).part(box(cx - 5.8, cy - 7.4, cx + 5.8, cy - 5.4, 0.4), R.brass).part(cap(cx - 8.6, cy - 4.6, cx + 8.6, cy - 4.6, 1.2), R.purple).px(cx - 1, cy - 10.4, '#fff1a0', 2, 2, true);
  if (x === 'bubble') { p.part(ell(cx, cy, 9, 8.8), R.glass); for (let j = -8; j <= 8; j += 3) for (let i = -9; i <= 9; i += 3) { const X = i + (j % 2 ? 1 : 0); if (Math.hypot(X, j) < 7.6) p.px(cx + X, cy + j, '#ffffff', 1, 1).px(cx + X + 1, cy + j + 1, '#5090c0', 1, 1); } }
}
/** What's on its aerials. True if that's instead of the ordinary ones. */
export function pipAerials(p: Pix, x: BaseGear | undefined, cx: number, cy: number): void {
  if (x === 'bulb') p.part(ell(cx - 6, cy - 12, 3), ['#ffffff', '#fffbd0', '#ffe880', '#ffc840'], { glow: true }).px(cx - 7, cy - 9, '#8a8fa8', 3, 1);
  if (x === 'aerial') { p.px(cx + 3, cy - 18, '#a8b4cc', 1, 12); for (const [y, n] of [[-18, 3], [-15, 4], [-12, 5]]) p.px(cx + 3.6 - n, cy + y, '#e4ecfa', n * 2, 1); }
}
export function pipBits(p: Pix, on: On, cx: number, cy: number, dir: 's' | 'n' | 'e'): void {
  if (on.hands === 'lights') { const c = ['#ff6a6a', '#ffe14a', '#6af08a', '#6ac8ff', '#ff9af0']; for (let i = 0; i < 7; i++) { const a = 0.15 + (i / 6) * 2.84, x = cx + Math.cos(a) * 7, y = cy + 2 + Math.sin(a) * 4.6; p.px(x - 1, y - 1, '#1e5a5a', 2, 1).px(x - 1, y, c[i % 5], 2, 2, true); } }
  if (on.extra === 'cord') { const s = dir === 'e' ? -1 : 1; for (let i = 0; i < 9; i++) p.px(cx + s * (7 + (i % 2) * 2), cy + 2 + i, i % 2 ? '#f0505a' : '#ffa0a0', 2, 1); p.px(cx + s * 7, cy + 11, '#55607a', 3, 2); }
}

// RIVET ----------------------------------------------------------------------------------------------------------------------------
export function rivetTool(p: Pix, x: BaseGear | undefined, hx: number, hy: number, tx: number, ty: number): void {
  const jaw = (r: number, ramp: Ramp) => p.part(not(ell(tx, ty, r), box(tx - r * 0.34, ty - r - 1, tx + r * 0.34, ty, 0)), ramp);
  if (x === 'mallet') p.part(cap(hx, hy, tx, ty, 1.1), R.wood).part(box(tx - 4, ty - 2.4, tx + 4, ty + 2.4, 1.2), R.black);
  else if (x === 'spanner2') { p.part(cap(hx, hy, tx, ty, 1.4), R.brass); jaw(3.7, R.brass); }
  else if (x === 'torque') { p.part(cap(hx, hy, tx, ty, 1.7), R.red).part(cap(hx + (tx - hx) * 0.6, hy + (ty - hy) * 0.6, tx, ty, 1.5), R.chrome); jaw(4.6, R.chrome); }
  else if (x === 'setsquare') p.part(not(poly([tx - 5, ty + 4.4], [tx + 5, ty + 4.4], [tx - 5, ty - 6.4]), poly([tx - 3, ty + 2.4], [tx + 1, ty + 2.4], [tx - 3, ty - 2])), R.yellow);
  else { p.part(cap(hx, hy, tx, ty, 1.1), R.steel); jaw(3, R.steel); }
}

// CULL -----------------------------------------------------------------------------------------------------------------------------
export function cullPen(p: Pix, x: BaseGear | undefined, hx: number, hy: number, tx: number, ty: number): boolean {
  if (x === 'pencil') p.part(cap(hx, hy, tx, ty, 1.7), R.green).part(ell(tx, ty, 1.7), R.paper).px(tx, ty - 1, K, 2, 2).px(hx - 1, hy - 1, '#ffffff', 2, 2);
  else if (x === 'ink') p.part(cap(hx, hy, tx, ty, 1.8), R.blue).part(cap(hx + (tx - hx) * 0.72, hy + (ty - hy) * 0.72, tx, ty, 1.7, 0.6), R.brass).px(tx, ty, '#5a6cff', 2, 2, true);
  else if (x === 'anchor') p.part(cap(hx, hy, tx, ty, 1.5), R.steel).part(and(not(ell(tx, ty + 3, 6.6, 6), ell(tx, ty + 5, 5.6, 6)), (_, y) => y < ty + 4), R.steel).part(not(ell(hx, hy, 2.6), ell(hx, hy, 1.1)), R.steel);
  else return false;
  return true;
}
/** (`x`, `y`: how far it's moved) */
export function cullBody(p: Pix, g: BaseGear | undefined, x: number, y: number, dir: 's' | 'n' | 'e'): void {
  const side = dir === 'e';
  if (g === 'sou') p.part(and(ell(19 + x, 5 + y, 9.6, 8.6), (_, Y) => Y < 5 + y), R.yellow).part(poly([side ? 3 + x : 5 + x, 8.6 + y], [9 + x, 4 + y], [30 + x, 4 + y], [(side ? 32 : 34) + x, (side ? 6 : 8.6) + y]), R.yellow);
  if (g === 'scarf') {
    if (side) knit(p, poly([14 + x, 21.4 + y], [2 + x, 24 + y], [1 + x, 28.6 + y], [14 + x, 25.6 + y]), R.wool, R.white); else knit(p, box(23, 23 + y, 28, 37 + y, 1), R.wool, R.white);
    p.part(cap(13 + x, 23.4 + y, 27 + x, 23.4 + y, 2.2), R.wool); for (let i = 0; i < 4; i++) p.px(14 + i * 4 + x, 21.8 + y, '#fff6f0', 2, 4);
  }
  if (g === 'cloth') p.part(poly([8 + x, 7.6 + y], [19 + x, 7.6 + y], [17.4 + x, 16 + y], [13 + x, 14 + y], [8.4 + x, 18.6 + y]), R.glass).px(10 + x, 10 + y, '#5090c0', 7, 1).px(12 + x, 8 + y, '#5090c0', 1, 6);
  if (g === 'thirdbutton' && dir !== 'n') { const X = (side ? 21 : 19) + x * 0.8; for (let i = 0; i < 3; i++) p.px(X, 23 + i * 4 + y, i === 2 ? '#f0505a' : '#ffd24a', 3, 3).px(X + 1, 24 + i * 4 + y, K, 1, 1); }
}

// TOCK -----------------------------------------------------------------------------------------------------------------------------
export function tockHammer(p: Pix, x: BaseGear | undefined, hx: number, hy: number, tx: number, ty: number): boolean {
  if (x === 'hammer') p.part(cap(hx, hy, tx, ty, 1), R.wood).part(box(tx - 4.4, ty - 3, tx + 4.4, ty + 3, 1), R.steel).px(tx - 4, ty - 1, '#ffd24a', 8, 1);
  else if (x === 'minutehand') { const d = Math.hypot(tx - hx, ty - hy), u = (tx - hx) / d, v = (ty - hy) / d, q = (a: number, b: number): P => [hx + u * a - v * b, hy + v * a + u * b]; p.part(poly(q(-2, -1), q(d - 1, -1), q(d - 1, -2.6), q(d + 6, 0), q(d - 1, 2.6), q(d - 1, 1), q(-2, 1)), R.black).part(ell(...q(d * 0.4, 0), 1.6), R.brass); }
  else return false;
  return true;
}

// DASH -----------------------------------------------------------------------------------------------------------------------------
/** Her bag, or whatever's instead of it. */
export function dashBag(p: Pix, x: BaseGear | undefined, x0: number, y0: number, x1: number, y1: number, canvas: Ramp): void {
  const letters = () => p.px(x0 + 2, y0 - 2, '#ffffff', 2, 3).px(x1 - 3, y0 - 2, '#ffffff', 2, 3), cx = (x0 + x1) / 2, wheel = (wx: number) => p.part(ell(wx, 33, 1.9), R.black).px(wx - 0.5, 32.6, '#d0d8e8', 1, 1);
  if (x === 'satchel') { letters(); p.part(box(x0, y0, x1, y1, 1.5), R.leather).part(box(x0, y0, x1, y0 + 4, 1), R.leather).px(cx - 1, y0 + 3, '#ffd24a', 2, 3); }
  else if (x === 'firstclass') { letters(); p.part(box(x0 - 1.4, y0 - 1, x1 + 1.4, y1 + 2, 3), R.white).px(cx - 1, y0 + 2, '#e8505a', 2, 6).px(cx - 2, y0 + 3, '#e8505a', 1, 1).px(cx - 2, y0 + 8, '#e8505a', 4, 1); }
  else if (x === 'trolley') { p.line(cx, y0 - 4, cx, y0, '#d0d8e8').px(cx - 2, y0 - 5, '#2c2e40', 5, 1); p.part(box(x0, y0 - 1, x1, 31.4, 1.4), R.red); for (let i = 2; i < 12; i += 4) p.px(x0 + 1, y0 + i, '#2e7c44', x1 - x0 - 1, 1); for (let i = 2; i < x1 - x0; i += 3) p.px(x0 + i, y0, '#fff1a0', 1, 30 - y0); wheel(cx - 2); }
  else if (x === 'sacktruck') { p.part(box(cx - 0.5, y0 - 8, cx + 1.5, 32, 0.4), R.chrome).part(box(x0, 30.6, x1, 32, 0.4), R.chrome).part(box(x0, y0 + 3, x1, 30.4, 0.6), R.paper).part(box(x0 + 1, y0 - 3, x1 - 1, y0 + 2.6, 0.6), R.paper).px(cx, y0 + 3, '#e8505a', 1, 8).px(cx, y0 - 3, '#e8505a', 1, 5); wheel(x0 + 2.4); }
  else if (x === 'lastpost') p.part(poly([x0, y0 + 1], [x1, y0 + 1], [x1 - 1, y1 - 3], [cx, y1 - 1], [x0 + 1, y1 - 3]), canvas).px(x0 + 1, y0 + 2, '#3a2010', x1 - x0 - 2, 1);
  else { letters(); p.part(box(x0, y0, x1, y1, 1.5), canvas); }
}
