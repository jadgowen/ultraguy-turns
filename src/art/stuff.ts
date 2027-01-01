// What gets thrown about in a fight. Not sparks: things. And what they leave on the floor afterwards.
import { K, Pix, and, box, canvas, cap, ell, not, poly, seeded, type Inside, type Ramp } from './pix';

const ICE: Ramp = ['#ffffff', '#c8f4ff', '#78c8f0', '#3c80c0'], ROCK: Ramp = ['#e8d0b0', '#b08e70', '#7c5f50', '#4c3a3c'], CARD: Ramp = ['#f8dcae', '#dcae74', '#b07c48', '#74482c'], PAPER: Ramp = ['#ffffff', '#fff4d8', '#e4d0a4', '#b09468'], BRASS: Ramp = ['#fff4b8', '#f4c848', '#bc8428', '#744818'], IRON: Ramp = ['#f0f4ff', '#b0b8d0', '#747c9c', '#444a68'], RED: Ramp = ['#ffb0a0', '#f0505a', '#b82c40', '#701828'], PINK: Ramp = ['#ffe8f0', '#ffb0c8', '#e07898', '#a04868'], GREEN: Ramp = ['#e8ffd8', '#90f0a0', '#40b870', '#207850'], BLUE: Ramp = ['#e0f8ff', '#80d0f8', '#3c8cd0', '#245090'], WOOD: Ramp = ['#e0b080', '#a87048', '#744830', '#46281e'], SMOKE: Ramp = ['#ffffff', '#e8e4e8', '#c4bcc8', '#968c9c'], WHITE: Ramp = ['#ffffff', '#ffffff', '#e0e0e8', '#b8b8c8'];
const star = (x: number, y: number, r: number, n: number, deep = 0.45, turn = 0): Inside => poly(...Array.from({ length: n * 2 }, (_, i) => { const a = (i / (n * 2)) * Math.PI * 2 - Math.PI / 2 + turn, d = i % 2 ? r * deep : r; return [x + Math.cos(a) * d, y + Math.sin(a) * d] as [number, number]; }));
const or = (...f: Inside[]): Inside => (x, y) => f.some((g) => g(x, y));
type Draw = (p: Pix) => void;
const THINGS = {
  ice: [16, 30, (p) => { p.part(poly([8, 1], [14, 10], [11, 27], [8, 29], [5, 27], [2, 10]), ICE).part(poly([8, 3], [9, 12], [8, 26], [5, 12]), ['#fff', '#fff', '#e8fbff', '#c0ecff'], { line: false }); }],
  icicle: [22, 30, (p) => { p.part(poly([1, 30], [4, 14], [7, 30]), ICE).part(poly([14, 30], [18, 11], [21, 30]), ICE).part(poly([6, 30], [11, 1], [16, 30]), ICE).px(10, 9, '#ffffff', 1, 14).px(4, 20, '#ffffff', 1, 6); }],
  flake: [13, 13, (p) => { for (let i = 0; i < 3; i++) { const a = (i / 3) * Math.PI; p.line(6 - Math.cos(a) * 5.5, 6 - Math.sin(a) * 5.5, 6 + Math.cos(a) * 5.5, 6 + Math.sin(a) * 5.5, '#ffffff'); } p.part(ell(6.5, 6.5, 2.2), ICE, { line: false }); }],
  flame0: [20, 28, (p) => { p.part(or(ell(10, 19, 8, 8), poly([3, 16], [7, 8], [9, 1], [13, 8], [17, 15])), ['#ffb040', '#ff7a20', '#e84818', '#a82818']).part(or(ell(10, 21, 5, 6), poly([6, 19], [10, 9], [14, 19])), ['#fff8c0', '#ffe060', '#ffb030', '#ff8a20'], { line: false }); }],
  flame1: [20, 28, (p) => { p.part(or(ell(10, 20, 8, 7), poly([2, 17], [5, 6], [9, 11], [14, 2], [18, 16])), ['#ffb040', '#ff7a20', '#e84818', '#a82818']).part(or(ell(10, 22, 5, 5), poly([6, 20], [12, 11], [14, 20])), ['#fff8c0', '#ffe060', '#ffb030', '#ff8a20'], { line: false }); }],
  rock: [20, 18, (p) => { p.part(poly([3, 14], [1, 8], [6, 2], [14, 1], [19, 8], [16, 16], [8, 17]), ROCK).part(poly([7, 4], [13, 3], [11, 8]), ['#fff0d0', '#f0dab8', '#d8ba98', '#b08e70'], { line: false }); }],
  chip: [9, 8, (p) => { p.part(poly([1, 6], [3, 1], [8, 3], [6, 7]), ROCK); }],
  ticket: [22, 13, (p) => { p.part(not(box(1, 1, 21, 12, 1), or(ell(1, 6.5, 2.2), ell(21, 6.5, 2.2))), PAPER).px(5, 4, '#d84a3c', 8, 2).px(5, 8, '#9a7c58', 6, 1); for (let y = 2; y < 11; y += 2) p.px(15, y, '#b09468'); }],
  parcel: [26, 22, (p) => { p.part(box(1, 3, 25, 21, 1), CARD).px(11, 3, '#e8505a', 4, 18).px(1, 10, '#e8505a', 24, 3).part(or(ell(9, 3, 4, 2.6), ell(17, 3, 4, 2.6)), RED).px(18, 15, '#fff4d8', 5, 4); }],
  present: [26, 24, (p) => { p.part(box(2, 9, 24, 23, 1), GREEN).part(box(1, 6, 25, 11, 1), GREEN).px(11, 6, '#fff0b0', 4, 17).part(or(ell(8, 4, 5, 3), ell(18, 4, 5, 3)), RED); }],
  scrap: [12, 10, (p) => { p.part(poly([1, 3], [7, 1], [11, 5], [5, 9]), CARD); }],
  paper: [14, 16, (p) => { p.part(poly([1, 2], [12, 1], [13, 14], [2, 15]), PAPER); for (let i = 0; i < 4; i++) p.px(4, 4 + i * 3, '#8c88a8', 7 - (i % 2) * 2, 1); }],
  envelope: [20, 14, (p) => { p.part(box(1, 1, 19, 13, 1), PAPER).line(1, 1, 10, 8, '#b09468').line(18, 1, 10, 8, '#b09468').px(9, 7, '#e8505a', 3, 3); }],
  puff: [26, 24, (p) => { p.part(or(ell(13, 13, 9, 9), ell(7, 15, 6, 6), ell(19, 15, 6, 6), ell(15, 7, 6, 6)), SMOKE, { line: false }); }],
  drop: [10, 14, (p) => { p.part(or(ell(5, 9, 4, 4), poly([1.5, 8], [5, 0], [8.5, 8])), ['#fff', '#d8d8e8', '#a8a8c0', '#7c7c98']); }],
  spanner: [30, 12, (p) => { p.part(or(cap(8, 6, 24, 6, 2.2), not(ell(5, 6, 5, 5), box(-2, 4, 5, 8, 0)), not(ell(25, 6, 4.6), ell(25, 6, 2))), IRON); }],
  plus: [13, 13, (p) => { p.part(or(box(4, 1, 9, 12, 0), box(1, 4, 12, 9, 0)), GREEN); }],
  mug: [18, 15, (p) => { p.part(not(ell(13, 8, 4, 4), ell(13, 8, 2, 2)), RED).part(box(2, 3, 13, 14, 2), RED).px(3, 3, '#8a5028', 9, 2); }],
  cog: [22, 22, (p) => { p.part(not(or(ell(11, 11, 7.5), ...Array.from({ length: 8 }, (_, i) => { const a = (i / 8) * Math.PI * 2; return cap(11 + Math.cos(a) * 6, 11 + Math.sin(a) * 6, 11 + Math.cos(a) * 9, 11 + Math.sin(a) * 9, 1.9); })), ell(11, 11, 3)), BRASS); }],
  nut: [12, 12, (p) => { p.part(not(poly([3, 1], [9, 1], [11, 6], [9, 11], [3, 11], [1, 6]), ell(6, 6, 2.2)), IRON); }],
  turret: [34, 34, (p) => { p.part(cap(17, 20, 6, 33, 1.8), IRON).part(cap(17, 20, 28, 33, 1.8), IRON).part(cap(17, 20, 17, 33, 1.8), IRON).part(box(9, 9, 26, 22, 3), ['#9ae8d8', '#4ab8a8', '#2c7c7c', '#1c4c54']).part(cap(9, 15, 1, 15, 3), IRON).part(ell(20, 14, 3.4), BRASS).px(19, 13, '#ffffff', 2, 2).part(box(13, 4, 22, 9, 1), RED); }],
  can: [18, 18, (p) => { p.part(poly([3, 17], [1, 9], [13, 9], [14, 17]), ['#d8c0f0', '#9070d0', '#604090', '#3c2460']).part(cap(12, 10, 17, 2, 1.2), IRON).part(cap(4, 9, 8, 5, 1), IRON); }],
  clock: [48, 48, (p) => { p.part(ell(24, 24, 23), BRASS).part(ell(24, 24, 19), ['#ffffff', '#fffaf0', '#f0e4cc', '#c8b48c'], { flat: true }); for (let i = 0; i < 12; i++) { const a = (i / 12) * Math.PI * 2, n = i % 3 ? 2 : 4; p.px(24 + Math.sin(a) * 16 - n / 2, 24 - Math.cos(a) * 16 - n / 2, K, n, n); } }],
  hand: [7, 40, (p) => { p.part(poly([2, 20], [3.5, 2], [5, 20]), ['#5a3c60', '#402848', '#2c1a34', K]).part(ell(3.5, 20, 2.6), BRASS); }],
  bell: [24, 26, (p) => { p.part(ell(12, 23, 3, 2.6), BRASS).part(or(and(ell(12, 11, 8, 9), box(0, 0, 24, 14, 0)), poly([4, 12], [20, 12], [23, 21], [1, 21])), BRASS).part(box(1, 20, 23, 23, 1), BRASS).px(7, 7, '#ffffff', 2, 7); }],
  note: [12, 16, (p) => { p.part(or(ell(4, 13, 3.4, 2.6), box(6, 2, 8, 13, 0), poly([7, 1], [12, 4], [11, 8], [7, 6])), BRASS); }],
  phone: [30, 14, (p) => { p.part(or(cap(6, 5, 24, 5, 3), ell(5, 9, 4.5, 4), ell(25, 9, 4.5, 4)), RED); }],
  feather: [8, 16, (p) => { p.part(ell(4, 7, 3, 6.5), ['#ffffff', '#fff0d0', '#e8c890', '#b89058']).line(4, 2, 4, 15, '#a07848'); }],
  wave: [44, 36, (p) => { p.part(not(or(poly([0, 36], [4, 20], [14, 6], [28, 1], [40, 7], [43, 16], [34, 12], [27, 15], [26, 24], [34, 36]), ell(38, 13, 5, 4)), ell(33, 20, 7, 6)), BLUE).part(or(ell(39, 12, 5, 4), ell(33, 6, 6, 4), ell(24, 3, 6, 2.6)), WHITE, { line: false }); for (let i = 0; i < 4; i++) p.line(6 + i * 5, 34, 13 + i * 4, 14 - i * 2, '#a8e4ff'); }],
  stamp: [34, 36, (p) => { p.part(or(ell(17, 7, 6, 6), cap(17, 8, 17, 20, 3)), WOOD).part(box(4, 19, 30, 28, 2), WOOD).part(box(3, 28, 31, 34, 1), RED); }],
  rubber: [26, 16, (p) => { p.part(box(1, 2, 25, 15, 3), PINK).part(box(13, 2, 25, 15, 3), BLUE).px(4, 4, '#ffffff', 6, 2); }],
  lens: [30, 34, (p) => { p.part(cap(20, 22, 27, 31, 2.6), WOOD).part(not(ell(13, 13, 12), ell(13, 13, 9)), BRASS); for (let y = 0; y < 34; y++) for (let x = 0; x < 30; x++) if (Math.hypot(x - 12.5, y - 12.5) < 8.6 && (x + y) % 2) p.px(x, y, '#b8fff0'); p.px(8, 7, '#ffffff', 4, 2); }],
  blade: [34, 12, (p) => { p.part(or(poly([0, 6], [20, 1], [22, 9]), cap(20, 5, 24, 6, 2)), IRON).part(not(ell(28, 6, 5.4), ell(28, 6, 2.8)), PINK); }],
  cloud: [50, 24, (p) => { p.part(or(ell(25, 12, 15, 10), ell(11, 15, 10, 7), ell(39, 15, 10, 7), ell(18, 9, 9, 7)), ['#a8a8d0', '#70709c', '#484870', '#2c2c50']); }],
  shield: [30, 34, (p) => { const o = poly([15, 1], [28, 5], [27, 20], [15, 33], [3, 20], [2, 5]); p.part(not(o, poly([15, 5], [25, 8], [24, 19], [15, 29], [6, 19], [5, 8])), ['#ffffff', '#c0e8ff', '#80c0ff', '#4888d8']); for (let y = 0; y < 34; y++) for (let x = 0; x < 30; x++) if (o(x + 0.5, y + 0.5) && !p.has(x, y) && (x + y) % 2) p.px(x, y, '#90d0ff'); }],
  chevron: [18, 14, (p) => { p.part(poly([1, 9], [9, 1], [17, 9], [17, 13], [9, 6], [1, 13]), BRASS); }],
  lid: [30, 16, (p) => { p.part(box(1, 1, 29, 15, 2), CARD).px(3, 12, '#74482c', 24, 1); for (let x = 3; x < 28; x += 4) p.part(poly([x, 15], [x + 1.5, 11], [x + 3, 15]), PAPER); }],
  square: [12, 12, (p) => { p.part(box(1, 1, 11, 11, 0), ['#e0c8ff', '#a070f0', '#5028a0', '#281058'], { flat: true }); }],
  pow: [40, 40, (p) => { p.part(star(20, 20, 19, 9, 0.56), ['#fff0a0', '#ffc040', '#ff9030', '#e85828'], { flat: true }).part(star(20, 20, 13, 9, 0.56, 0.2), WHITE, { flat: true, line: false }); }],
  glint: [17, 17, (p) => { p.part(star(8.5, 8.5, 8, 4, 0.24), WHITE, { flat: true, line: false }); }],
  orb: [26, 26, (p) => { p.part(ell(13, 13, 12), ['#a0f0ff', '#60c8f8', '#3890e0', '#2460b0'], { line: false }).part(ell(12, 12, 7), WHITE, { flat: true, line: false }); }],
  scrawl: [44, 36, (p) => { const r = seeded(7); let x = 4, y = 18; for (let i = 0; i < 26; i++) { const a = 3 + r() * 38, b = 3 + r() * 30; p.line(x, y, a, b, '#2c2c50').line(x + 1, y, a + 1, b, '#2c2c50'); x = a; y = b; } }],
  cross: [34, 34, (p) => { p.part(or(cap(5, 5, 29, 29, 3), cap(29, 5, 5, 29, 3)), RED); }],
  arc: [56, 56, (p) => { p.part(not(ell(28, 28, 27), ell(20, 32, 27, 25)), WHITE, { flat: true, line: false }); }],
} satisfies Record<string, [number, number, Draw]>;
export type Stuff = keyof typeof THINGS;

/** What's left on the floor. Seen from above, and squarer than it was. */
const MARKS = {
  scorch: (p, r) => { for (let y = 0; y < 48; y++) for (let x = 0; x < 48; x++) { const d = Math.hypot(x - 24, y - 24) + (r() - 0.5) * 7; if (d < 21) p.px(x, y, d < 9 ? '#ff7a20' : d < 13 ? '#5a2018' : d < 17 ? '#241420' : (x + y) % 2 ? '#241420' : ''); } },
  frost: (p, r) => { for (let i = 0; i < 9; i++) { const a = (i / 9) * Math.PI * 2 + r() * 0.3, l = 15 + r() * 7; p.line(24, 24, 24 + Math.cos(a) * l, 24 + Math.sin(a) * l, '#e8fbff'); for (const k of [0.45, 0.7]) for (const s of [-1, 1]) p.line(24 + Math.cos(a) * l * k, 24 + Math.sin(a) * l * k, 24 + Math.cos(a) * l * k + Math.cos(a + s * 0.8) * 6, 24 + Math.sin(a) * l * k + Math.sin(a + s * 0.8) * 6, '#a8e4fc'); } for (let y = 0; y < 48; y++) for (let x = 0; x < 48; x++) if (Math.hypot(x - 24, y - 24) < 15 && (x + y) % 2 && !p.has(x, y)) p.px(x, y, '#c0f0ff'); },
  crack: (p, r) => { for (let i = 0; i < 7; i++) { let x = 24, y = 24, a = (i / 7) * Math.PI * 2 + r(); for (let k = 0; k < 5; k++) { const u = x + Math.cos(a) * 5, v = y + Math.sin(a) * 5; p.line(x, y, u, v, '#1c1420'); if (k < 3) p.line(x, y + 1, u, v + 1, '#1c1420'); x = u; y = v; a += (r() - 0.5) * 1.3; } } },
  puddle: (p) => { p.part(or(ell(24, 24, 19, 15), ell(12, 29, 9, 7), ell(36, 18, 10, 8)), ['#c8a8f0', '#7850b0', '#4c2c80', '#2c1850'], { line: false }).px(14, 18, '#f0e0ff', 9, 2).px(30, 30, '#a888d8', 7, 2); },
  splat: (p, r) => { p.part(ell(24, 24, 12, 11), ['#6050d0', '#3828a0', '#241a70', '#141040'], { line: false }); for (let i = 0; i < 13; i++) { const a = r() * 6.3, d = 11 + r() * 10; p.part(or(cap(24, 24, 24 + Math.cos(a) * d * 0.8, 24 + Math.sin(a) * d * 0.8, 1.4), ell(24 + Math.cos(a) * d, 24 + Math.sin(a) * d, 1.5 + r() * 2)), ['#6050d0', '#3828a0', '#241a70', '#141040'], { line: false }); } },
  water: (p) => { for (let y = 0; y < 48; y++) for (let x = 0; x < 48; x++) { const d = Math.hypot(x - 24, (y - 24) * 1.2); if (d < 21) p.px(x, y, Math.abs(d - 17) < 1 || Math.abs(d - 9) < 1 ? '#e8fbff' : (x + y) % 2 ? '#58b0e0' : ''); } },
  // Whoever's doing it stands in the middle of this
  circle: (p) => { const at = (d: number, a: number): [number, number] => [24 + Math.cos(a) * d, 24 + Math.sin(a) * d]; for (const d of [22, 19, 10]) for (let i = 0; i < 180; i++) p.px(...at(d, (i / 180) * 6.2832), '#ffffff'); for (let i = 0; i < 12; i++) { const a = (i / 12) * 6.2832, [x, y] = at(14.5, a); p.px(x - 1, y - 1, '#ffffff', i % 3 ? 2 : 3, i % 3 ? 2 : 4); } for (let i = 0; i < 3; i++) p.line(...at(10, i * 2.094), ...at(10, (i + 1) * 2.094), '#ffffff').line(...at(10, i * 2.094 + 1.047), ...at(10, (i + 1) * 2.094 + 1.047), '#ffffff'); },
} satisfies Record<string, (p: Pix, r: () => number) => void>;
export type Mark = keyof typeof MARKS;

const had = new Map<string, HTMLCanvasElement>();
function once(k: string, w: number, h: number, draw: (p: Pix) => void): HTMLCanvasElement { const was = had.get(k); if (was) return was; const [c, g] = canvas(w, h), p = new Pix(w, h); draw(p); p.to(g, 0, 0); had.set(k, c); return c; }
export const stuff = (k: Stuff): HTMLCanvasElement => { const [w, h, d] = THINGS[k] as [number, number, Draw]; return once(k, w + 2, h + 2, (p) => { p.dx = p.dy = 1; d(p); p.dx = p.dy = 0; if (!['puff', 'glint', 'orb', 'arc', 'scrawl', 'flake'].includes(k)) p.outline(); }); };
export const mark = (k: Mark): HTMLCanvasElement => once(`mark ${k}`, 48, 48, (p) => MARKS[k](p, seeded(k.length * 7)));
export const STUFF = Object.keys(THINGS) as Stuff[], MARK = Object.keys(MARKS) as Mark[];
