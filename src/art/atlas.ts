// Drawing THE MAP. It's the Creator's: a sheet of paper, with the world on it as far as they'd got; the desk the paper's on; what's
// under the desk; and an envelope. All of it's drawn once, and then only the bits you've been to are let through.
import { ATLAS, LINKS, TALL, WIDE, type Spot, type Way } from '../game/atlas';
import { K, Pix, and, box, cap, ell, not, poly, seeded, type Ramp } from './pix';

type RGB = readonly [number, number, number];
const hex = (c: string): RGB => [1, 3, 5].map((i) => parseInt(c.slice(i, i + 2), 16)) as unknown as RGB;
const lerp = (a: RGB, b: RGB, k: number): RGB => [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k];
const HASH = (x: number, y: number): number => { const n = Math.sin(x * 127.1 + y * 311.7) * 43758.5453; return n - Math.floor(n); };
/** Lumps, about `s` across: -1 to 1. */
const lumps = (x: number, y: number, s: number): number => {
  const i = Math.floor(x / s), j = Math.floor(y / s), u = x / s - i, v = y / s - j, a = u * u * (3 - 2 * u), b = v * v * (3 - 2 * v);
  return ((HASH(i, j) * (1 - a) + HASH(i + 1, j) * a) * (1 - b) + (HASH(i, j + 1) * (1 - a) + HASH(i + 1, j + 1) * a) * b) * 2 - 1;
};
const DITHER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map((n) => n / 16 - 0.47), dith = (x: number, y: number): number => DITHER[(y & 3) * 4 + (x & 3)];
const tones = (...c: string[]): RGB[] => c.map(hex);
/** One of a few, light to dark, with a bit of dither where they meet. */
const tone = (of: readonly RGB[], k: number, x: number, y: number): RGB => of[Math.max(0, Math.min(of.length - 1, Math.floor((k * 0.5 + 0.5) * of.length + dith(x, y) * 0.9)))];

const PAPER = tones('#f6ecd2', '#efe2c2', '#e9dab6'), LEAD = hex('#8a90a8'), SEA = tones('#4aa6b8', '#3a90aa', '#2f7c9a', '#286a8a'), SAND = hex('#ecd8a0');
const LANDS: Record<string, RGB[]> = { gold: tones('#e2be5c', '#d2a848', '#bf923c'), wood: tones('#5c9a50', '#468444', '#36703e'), coast: tones('#a6c866', '#90b858', '#7aa64e'), snow: tones('#fbfdff', '#e6eefa', '#cfdcf0'), hill: tones('#c0a878', '#ac9266', '#947c58') };
const KINDS: readonly (readonly [string, number, number])[] = [['gold', 92, 120], ['gold', 100, 68], ['gold', 54, 114], ['wood', 90, 94], ['wood', 82, 46], ['wood', 56, 38], ['wood', 34, 22], ['coast', 148, 116], ['coast', 178, 104], ['coast', 208, 92], ['snow', 168, 44], ['snow', 140, 26], ['snow', 202, 32], ['snow', 226, 54], ['hill', 122, 50], ['hill', 126, 84], ['hill', 118, 24], ['hill', 200, 72]];
const LAND = poly([16, 12], [44, 6], [92, 10], [130, 5], [180, 8], [236, 5], [240, 78], [228, 92], [220, 106], [200, 110], [196, 128], [176, 130], [166, 120], [152, 128], [138, 133], [112, 138], [80, 139], [46, 134], [24, 122], [28, 92], [14, 62]);
/** Where the paper is, and where the envelope is. */
const SHEET = (x: number, y: number): boolean => x > 3 && y > 2 && x < 299 + lumps(x, y, 5) * 1.6 && y < 147 + lumps(y, x, 5) * 1.6;
const ENVELOPE = (x: number, y: number): boolean => x > 313 && x < 382 && y > 113 && y < 213;
const UNDER = tones('#5c6684', '#48506c', '#3a4058'), SORT = tones('#b88a5e', '#9a7050', '#7c5842'), LOST = tones('#7e648e', '#684f7a', '#523c64'), HALL = tones('#c8685c', '#aa5050', '#883e46'), DUSK = tones('#e4a45a', '#cc8648', '#ae6c40');
const WOOD = tones('#c08858', '#b07a4c', '#a06c42', '#8e5e3a'), MANILA = tones('#e8c48a', '#dfb87c', '#d2a86c');

const ground = (x: number, y: number): RGB => {
  if (SHEET(x, y)) {
    // The colouring in stops
    const far = 232 + lumps(x, y, 14) * 7 - x, paper = tone(PAPER, lumps(x, y, 9) * 0.7, x, y);
    const wx = x + lumps(x, y, 11) * 5 + lumps(y, x, 4) * 1.5, wy = y + lumps(x + 90, y, 11) * 5 + lumps(y + 50, x, 4) * 1.5, dry = LAND(wx, wy);
    if (far < dith(x, y) * 14) {
      // Pencil: how it'd have gone, if anybody'd got to it
      const h = lumps(x, y, 17) * 3.1, edge = Math.floor(h) !== Math.floor(lumps(x + 1, y, 17) * 3.1) || Math.floor(h) !== Math.floor(lumps(x, y + 1, 17) * 3.1);
      if (edge && HASH(x, y) > 0.2) return lerp(paper, LEAD, 0.55);
      return dry !== LAND(wx + 1.2, wy) ? LEAD : paper;
    }
    if (!dry) { const near = LAND(wx - 4, wy - 3) || LAND(wx + 4, wy - 3) || LAND(wx, wy - 5) || LAND(wx, wy + 4); return near ? hex('#74c4c8') : tone(SEA, lumps(x, y * 2.4, 13), x, y); }
    if (!LAND(wx + 2, wy + 2) || !LAND(wx - 2, wy + 2)) return SAND;
    let best = 1e9, kind = 'gold';
    for (const [k, a, b] of KINDS) { const d = Math.hypot(wx - a, (wy - b) * 1.15) + dith(x, y) * 3; if (d < best) { best = d; kind = k; } }
    return tone(LANDS[kind], -lumps(x, y, 10) * 0.9, x, y);
  }
  if (ENVELOPE(x, y)) {
    const u = (x - 313) / 69, v = (y - 113) / 100, flap = Math.abs(v - Math.min(u, 1 - u) * 0.95) < 0.011, side = v > 0.45 && Math.abs(v - 1 + Math.min(u, 1 - u) * 0.95) < 0.011, c = tone(MANILA, lumps(x, y, 7) * 0.6, x, y);
    return flap || side ? lerp(c, hex('#8a5c34'), 0.6) : x < 315 || y < 115 ? lerp(c, [255, 255, 255], 0.35) : x > 379 || y > 210 ? lerp(c, hex('#8a5c34'), 0.45) : c;
  }
  if (y > 151 && x < 309) {
    const w = x + lumps(x, y, 9) * 4, of = w < 54 ? UNDER : w < 108 ? SORT : w < 184 ? LOST : w < 218 ? DUSK : HALL, c = tone(of, -lumps(x, y, 12) * 0.6, x, y), row = Math.floor(y / 6);
    // It's all built out of something
    if (y % 6 === 0 || (x + (row % 2) * 6) % 12 === 0) return lerp(c, hex(K), 0.24);
    return y < 156 ? lerp(c, hex(K), 0.5 - (y - 152) * 0.1) : c;
  }
  const shade = SHEET(x - 3, y - 4) || ENVELOPE(x - 3, y - 3) || (y > 147 && y <= 151), sun = x - 318 > (y - 4) * 0.6 && x - 344 < (y - 4) * 0.6 + 26 && y < 84 && Math.abs(((x - (y - 4) * 0.6 - 318) % 26) - 13) < 11.5;
  const c = tone(WOOD, lumps(x * 0.35, y * 3.2, 7), x, y);
  return shade ? lerp(c, hex('#2a1624'), 0.55) : sun ? lerp(c, hex('#ffe8a8'), 0.42) : c;
};

// What's on it ------------------------------------------------------------------------------------------------------------------
const RED: Ramp = ['#ff9a80', '#e0503c', '#b03038', '#701c34'], BLUE: Ramp = ['#a8d8ff', '#5c9ae0', '#3c68b0', '#28407c'], STONE: Ramp = ['#e4e6ea', '#b0b4c0', '#808698', '#565a70'], WALL: Ramp = ['#fff6dc', '#f0dcb0', '#cca878', '#94704e'], LEAF: Ramp = ['#a8dc70', '#5ca850', '#3a7c44', '#245438'], TIMBER: Ramp = ['#d8a070', '#a87044', '#784a30', '#4c2c24'], WHITE: Ramp = ['#ffffff', '#fbf8f0', '#dcd8dc', '#a8a4b8'], GOLD: Ramp = ['#fff4b0', '#ffd050', '#d89830', '#946020'], DARK: Ramp = ['#4a4468', '#302a48', '#201a34', '#181228'], PLUM: Ramp = ['#d0a0e0', '#9868b8', '#684088', '#402858'], TEAL: Ramp = ['#a0f0dc', '#48c0a8', '#2c8880', '#1c5860'], FALL: Ramp = ['#ffd070', '#f09438', '#c86428', '#843c24'], ICE: Ramp = ['#ffffff', '#e8f2ff', '#b4c8e4', '#7c90b8'];
type Draw = (p: Pix) => void;
const house = (p: Pix, x: number, y: number, w: number, roof: Ramp, h = 6): void => { p.part(box(x, y - h, x + w, y, 0), WALL).part(poly([x - 1.5, y - h + 1], [x + w / 2, y - h - 5], [x + w + 1.5, y - h + 1]), roof).px(x + 1.5, y - h + 2.5, '#ffd860', 2, 2).px(x + w - 3, y - 3, '#5a3428', 2, 3); };
const tree = (p: Pix, x: number, y: number, r: number, c: Ramp): void => { p.px(x - 0.5, y - 2, '#5a3428', 2, 3).part(ell(x, y - r - 1, r, r), c); };
const pine = (p: Pix, x: number, y: number, h: number, c: Ramp): void => { p.px(x - 0.5, y - 1, '#5a3428', 1, 2).part(poly([x, y - h], [x + h * 0.42, y - 1], [x - h * 0.42, y - 1]), c); };
const person = (p: Pix, x: number, y: number, c: string): void => { p.px(x, y - 5, c, 2, 2).px(x - 1, y - 3, c, 4, 3); };
/** Thirty across and twenty-six down, stood on the bottom of it. */
export const ICONS: Record<string, Draw> = {
  halfway: (p) => { house(p, 11, 17, 8, BLUE, 7); house(p, 2, 24, 8, RED); house(p, 19, 24, 9, RED); p.part(ell(15, 22.5, 3, 2), STONE).px(13, 21, '#5cc0d8', 4, 1); },
  plots: (p) => { for (let j = 0; j < 3; j++) { p.part(box(4 + j, 13 + j * 4, 26 - j, 15 + j * 4, 1), TIMBER); for (let i = 0; i < 5; i++) p.px(6 + j + i * 4, 11 + j * 4, i % 2 ? '#6cc050' : '#f08838', 2, 2); } p.part(box(20, 4, 27, 11, 0), TIMBER).part(poly([18.5, 5], [23.5, 0], [28.5, 5]), LEAF); },
  wood: (p) => { for (const [x, y, r] of [[8, 14, 5], [21, 13, 5], [14, 18, 6], [5, 24, 4.5], [24, 24, 4.6]]) tree(p, x, y, r, LEAF); },
  nearly: (p) => { house(p, 1, 24, 7, FALL); p.part(poly([12, 24], [14, 10], [21, 10], [23, 24]), WALL).part(poly([12.5, 11], [17.5, 5], [22.5, 11]), RED); for (const [a, b] of [[-7, -5], [7, -5], [-6, 6], [6, 6]]) p.part(cap(17.5, 11, 17.5 + a, 11 + b, 0.7, 1.5), WHITE); p.px(17, 10, K, 2, 2).px(16, 20, '#5a3428', 3, 4); },
  deep: (p) => { tree(p, 6, 17, 5, LEAF); tree(p, 24, 16, 5, LEAF); p.part(poly([13, 25], [14, 14], [17, 14], [19, 25]), FALL).part(cap(15, 16, 15, 8, 0.8, 0.8), TIMBER).part(poly([9, 7], [19, 7], [21, 9], [19, 11], [9, 11]), TIMBER); },
  short: (p) => { p.part(box(3, 7, 27, 24, 2), LEAF); for (const [x, y, w, h] of [[6, 10, 18, 2], [6, 10, 2, 11], [22, 13, 2, 8], [10, 19, 12, 2], [10, 14, 2, 6], [14, 14, 8, 2]]) p.px(x, y, '#e8cc80', w, h); },
  gate: (p) => { p.part(not(box(4, 5, 26, 25, 3), poly([10, 26], [10, 14], [12, 11], [18, 11], [20, 14], [20, 26])), STONE); for (let i = 0; i < 3; i++) p.px(11 + i * 3, 13, '#c89038', 1, 12); p.px(4, 5, '#5ca850', 5, 2).px(22, 8, '#5ca850', 3, 2).px(11, 18, '#c89038', 8, 1); },
  harbour: (p) => { house(p, 1, 17, 8, BLUE); house(p, 11, 15, 7, RED); p.part(box(5, 18, 28, 20, 0), TIMBER); for (const x of [8, 14, 20, 26]) p.px(x, 20, '#4c2c24', 1, 5); p.part(poly([20, 22], [30, 22], [28, 25], [22, 25]), RED).px(25, 13, K, 1, 9).part(poly([26, 13], [30, 20], [26, 20]), WHITE); },
  cliff: (p) => { p.part(poly([2, 25], [5, 12], [12, 8], [17, 14], [25, 11], [28, 25]), STONE).part(poly([4, 13], [12, 7], [17, 13], [25, 10], [26, 13], [12, 12]), LEAF); p.px(12, 0, '#4c2c24', 1, 9).px(9, 1, '#4c2c24', 7, 1).px(21, 3, '#4c2c24', 1, 9).px(18, 4, '#4c2c24', 7, 1).line(15, 2, 19, 5, K); },
  caves: (p) => { p.part(poly([1, 25], [4, 13], [12, 7], [21, 8], [28, 15], [29, 25]), STONE).part(ell(15, 22, 7.5, 8), DARK, { flat: true }).px(11, 19, '#ffe060', 2, 2).px(18, 19, '#ffe060', 2, 2).px(8, 24, '#74c4c8', 15, 2); },
  light: (p) => { p.part(ell(15, 24, 9, 3), STONE).part(poly([11, 23], [12.5, 8], [17.5, 8], [19, 23]), WHITE).px(12, 12, '#e0503c', 6, 3).px(11, 18, '#e0503c', 8, 3).part(box(11.5, 3, 18.5, 8, 0), GOLD).part(poly([10.5, 4], [15, 0], [19.5, 4]), RED).px(20, 5, '#fff4b0', 6, 1).px(4, 5, '#fff4b0', 6, 1); },
  junction: (p) => { p.part(box(2, 13, 28, 24, 0), WALL).part(poly([0, 14], [4, 9], [26, 9], [30, 14]), ICE).part(box(11, 2, 19, 15, 0), TIMBER).part(ell(15, 8, 3.4), WHITE).px(15, 6, K, 1, 3).px(15, 8, K, 2, 1).part(poly([9.5, 3], [15, -2], [20.5, 3]), ICE); for (const x of [5, 22]) p.px(x, 17, '#ffd860', 3, 3); p.px(13, 19, '#5a3428', 4, 5); },
  sidings: (p) => { for (const y of [15, 24]) { p.px(0, y, '#5a5468', 30, 1); for (let i = 0; i < 8; i++) p.px(1 + i * 4, y + 1, '#784a30', 2, 1); } p.part(box(3, 7, 15, 13, 0), RED).part(box(13, 16, 27, 22, 0), BLUE); for (const [x, y] of [[5, 13], [12, 13], [15, 22], [24, 22]]) p.px(x, y, K, 2, 2); p.px(3, 6, '#ffffff', 13, 1).px(13, 15, '#ffffff', 15, 1); },
  works: (p) => { p.part(box(8, 6, 22, 25, 0), STONE).part(poly([6, 7], [15, -1], [24, 7]), TEAL).part(ell(15, 13, 5), WHITE).px(15, 10, K, 1, 4).px(15, 13, K, 3, 1); for (let i = 0; i < 8; i++) { const a = (i / 8) * 6.283; p.part(ell(25 + Math.cos(a) * 4.4, 21 + Math.sin(a) * 4.4, 1.1), GOLD); } p.part(not(ell(25, 21, 4), ell(25, 21, 1.4)), GOLD); },
  back: (p) => { for (let i = 0; i < 6; i++) person(p, 3 + i * 5, 15 + (i % 2), '#8a90a8'); for (let i = 0; i < 6; i++) person(p, 1 + i * 5, 25 - (i % 2), i === 2 ? '#f09438' : i === 4 ? '#5c9ae0' : '#787e98'); },
  verse: (p) => { p.part(box(5, 3, 25, 25, 1), WHITE); for (let i = 0; i < 6; i++) p.px(8, 6 + i * 3, '#8a90a8', i % 2 ? 9 : 14, 1); p.px(20, 9, '#e0503c', 2, 1).px(17, 15, '#e0503c', 3, 1).part(cap(26, 13, 20, 24, 1.3, 0.6), GOLD); },
  desk: (p) => { p.part(ell(12, 24, 8, 2.4), RED).part(cap(12, 23, 8, 13, 1.2), RED).part(cap(8, 13, 17, 6, 1.2), RED).part(poly([13, 8], [20, 2], [27, 10], [19, 13]), RED).part(poly([19, 13], [27, 10], [30, 25], [18, 25]), ['#fff4b0', '#fff0a0', '#ffe890', '#ffe080'], { line: false, flat: true }).part(box(18, 21, 28, 25, 0), WHITE); },
  sill: (p) => { p.part(box(2, 1, 28, 20, 0), WHITE).part(box(4, 3, 14, 18, 0), BLUE).part(box(16, 3, 26, 18, 0), BLUE).px(4, 13, '#6cc050', 10, 6).px(16, 14, '#6cc050', 10, 5).part(box(0, 20, 30, 23, 0), WALL).part(poly([17, 15], [25, 15], [24, 21], [18, 21]), FALL); for (const [a, b] of [[-6, -2], [-3, -6], [2, -7], [6, -3]]) p.part(cap(21, 15, 21 + a, 15 + b, 1.2, 0.6), LEAF); },
  chutes: (p) => { p.part(cap(6, 1, 6, 12, 3.4), STONE).part(cap(6, 12, 20, 16, 3.4), STONE).part(cap(20, 16, 22, 22, 3.4), STONE).part(ell(22, 23, 5, 2.6), DARK).part(box(15, 3, 23, 8, 0), WHITE).line(15, 3, 19, 6, '#8a90a8').line(23, 3, 19, 6, '#8a90a8'); },
  sorting: (p) => { p.part(box(3, 4, 27, 25, 0), TIMBER); for (let j = 0; j < 3; j++) for (let i = 0; i < 4; i++) { p.px(5 + i * 6, 6 + j * 6, '#2c1c28', 4, 4); if ((i * 3 + j) % 4) p.px(5 + i * 6, 8 + j * 6, (i + j) % 3 ? '#fff6dc' : '#ff9a80', 4, 2); } p.part(poly([1, 5], [4, 0], [26, 0], [29, 5]), RED); },
  dead: (p) => { p.part(box(3, 7, 27, 24, 1), WHITE).line(3, 7, 15, 16, '#807c98').line(27, 7, 15, 16, '#807c98').part(ell(15, 16, 4.4), DARK).px(13, 15, '#ffffff', 2, 2).px(16, 15, '#ffffff', 2, 2).px(14, 18, '#ffffff', 3, 1); },
  lost: (p) => { p.part(and(ell(15, 13, 12, 11), box(0, 0, 30, 13, 0)), RED); for (const x of [7, 15, 23]) p.part(ell(x, 13.5, 4, 2), RED); p.px(15, 1, K, 1, 2).px(15, 13, '#5a3428', 1, 10).px(12, 23, '#5a3428', 4, 1).px(12, 21, '#5a3428', 1, 2); },
  stacks: (p) => { for (const x of [1, 11, 21]) { p.part(box(x, 2, x + 8, 25, 0), TIMBER); for (let j = 0; j < 4; j++) { p.px(x + 1, 4 + j * 5.4, '#2c1c28', 6, 4); for (let i = 0; i < 3; i++) p.px(x + 1 + i * 2, 5 + j * 5.4, ['#e0503c', '#ffd050', '#48c0a8', '#9868b8', '#fbf8f0'][(i + j * 2 + x) % 5], 2, 3); } } },
  marbles: (p) => { p.part(ell(9, 17, 7), BLUE).part(ell(22, 19, 6), RED).part(ell(17, 7, 5), TEAL); for (const [x, y] of [[6, 13], [19, 15], [15, 4]]) p.px(x, y, '#ffffff', 2, 2); p.line(8, 21, 12, 14, '#ffffff').line(21, 22, 25, 17, '#ffd050'); },
  overflow: (p) => { house(p, 1, 16, 8, PLUM); house(p, 11, 14, 8, TEAL); house(p, 21, 16, 7, PLUM); for (let i = 0; i < 7; i++) person(p, 2 + i * 4, 25, ['#e0503c', '#fbf8f0', '#5c9ae0', '#ffd050'][i % 4]); },
  serving: (p) => { p.part(box(2, 6, 28, 25, 0), WALL).part(poly([0, 7], [15, -1], [30, 7]), RED).part(box(9, 9, 21, 17, 0), DARK).px(13, 10, '#ff5a3a', 1, 4).px(13, 13, '#ff5a3a', 4, 1).px(16, 10, '#ff5a3a', 1, 6); for (const x of [4, 24]) p.px(x, 10, '#fff6dc', 2, 15); p.px(12, 20, '#5a3428', 6, 5); },
  windows: (p) => { p.part(box(1, 1, 29, 25, 0), STONE); for (let j = 0; j < 4; j++) for (let i = 0; i < 5; i++) p.px(3 + i * 5, 3 + j * 5.6, (i * 7 + j * 3) % 11 === 4 ? '#ffd860' : '#3a4468', 4, 4).px(3 + i * 5, 3 + j * 5.6, '#b0b4c0', 4, 1); },
  canteen: (p) => { p.part(not(ell(23, 15, 5, 5), ell(23, 15, 2.6, 2.6)), WHITE).part(box(6, 8, 22, 23, 3), WHITE).part(ell(14, 9, 7.6, 2.4), TIMBER).px(6, 15, '#e0503c', 16, 2); for (const x of [10, 15]) p.line(x, 5, x + 1, 3, '#ffffff').line(x + 1, 2, x, 0, '#ffffff'); },
  farend: (p) => { for (const x of [11, 19]) p.px(x, 4, '#4a5cb8', 1, 21); for (const y of [11, 18]) p.px(4, y, '#4a5cb8', 23, 1); p.part(not(ell(7, 8, 2.8), ell(7, 8, 1.6)), RED, { flat: true, line: false }).part(not(ell(15, 15, 2.8), ell(15, 15, 1.6)), RED, { flat: true, line: false }).line(13, 6, 17, 9, '#4a5cb8').line(17, 6, 13, 9, '#4a5cb8').line(21, 20, 25, 24, '#4a5cb8').line(25, 20, 21, 24, '#4a5cb8'); },
  basket: (p) => { p.part(not(ell(15, 13, 10, 11), ell(15, 13, 8, 9)), TIMBER).part(box(8, 6, 13, 15, 0), WHITE).px(8, 9, '#5c9ae0', 6, 2).part(cap(18, 8, 23, 12, 2.6), FALL).part(poly([3, 13], [27, 13], [24, 25], [6, 25]), GOLD); for (let i = 0; i < 5; i++) p.px(6 + i * 4, 15, '#946020', 1, 9); p.px(4, 18, '#946020', 22, 1); },
  fold: (p) => { p.part(poly([2, 11], [15, 1], [28, 11]), DARK).part(box(7, 4, 23, 16, 0), WHITE).px(10, 7, '#8a90a8', 10, 1).px(10, 9, '#8a90a8', 7, 1).part(poly([2, 11], [15, 19], [28, 11], [28, 25], [2, 25]), WALL).line(2, 25, 12, 17, '#94704e').line(28, 25, 18, 17, '#94704e'); },
  dunes: (p) => { p.part(ell(9, 21, 9, 7), GOLD).part(ell(21, 23, 9, 6), GOLD).px(2, 24, '#5cc0d8', 27, 2); for (const [x, y] of [[6, 12], [9, 11], [21, 15], [24, 15]]) p.line(x, y + 3, x + 1, y - 2, '#5ca850'); p.part(poly([13, 17], [18, 7], [23, 17]), RED).px(18, 6, '#ffffff', 1, 2); },
  lineside: (p) => { p.part(ell(15, 8, 8), ICE).part(ell(15, 8, 5.6), WALL).px(15, 4, K, 1, 5).px(15, 8, K, 4, 1); pine(p, 3, 20, 10, TEAL); pine(p, 27, 20, 9, TEAL); p.px(0, 21, '#5a5468', 30, 1).px(0, 25, '#5a5468', 30, 1); for (let i = 0; i < 8; i++) p.px(1 + i * 4, 21, '#784a30', 2, 5); },
  leads: (p) => { p.part(cap(4, 24, 9, 14, 1.6), DARK).part(cap(9, 14, 4, 8, 1.6), DARK).part(cap(27, 24, 21, 16, 1.6), RED).part(cap(21, 16, 25, 11, 1.6), RED); for (const [x, y, c] of [[5, 7, DARK], [24, 10, RED]] as const) p.px(x - 2, y - 7, '#f0c050', 1, 4).px(x + 2, y - 7, '#f0c050', 1, 4).part(box(x - 4, y - 3, x + 5, y + 3, 1), c); p.part(cap(12, 24, 15, 15, 1.4), BLUE).part(box(11, 9, 19, 15, 1), BLUE).px(13, 6, '#f0c050', 1, 3).px(17, 6, '#f0c050', 1, 3); },
  shelf: (p) => { let x = 2; for (const [w, h, c] of [[4, 17, RED], [5, 21, BLUE], [4, 15, LEAF], [6, 19, PLUM], [4, 16, GOLD]] as const) { p.part(box(x, 23 - h, x + w, 23, 0), c).px(x + 1, 26 - h, '#fff0b0', w - 1, 1); x += w + 0.6; } p.part(box(0, 23, 30, 25, 0), TIMBER); },
  round: (p) => { for (const [x, c] of [[1, RED], [11, BLUE], [21, LEAF]] as const) { const y = x === 11 ? 3 : 6; p.part(box(x, y, x + 8, 25, 0), WHITE).part(box(x + 1, y + 1.5, x + 7, 25, 0), c).px(x + 2, y + 3, '#ffd860', 4, 2).px(x + 2, y + 11, '#f0c050', 4, 1).px(x + 6, y + 12, '#f0c050', 1, 2); } },
  lastpost: (p) => { pine(p, 8, 24, 18, TEAL); pine(p, 23, 22, 14, TEAL); for (const [x, y, c] of [[7, 13, '#e0503c'], [10, 18, '#ffd050'], [5, 20, '#5c9ae0'], [23, 14, '#ffd050'], [21, 18, '#e0503c']] as const) p.px(x, y, c, 2, 2); p.px(8, 5, '#ffd860', 1, 3).px(7, 6, '#ffd860', 3, 1); p.part(box(12, 18, 20, 25, 0), RED).px(15, 18, '#ffd860', 2, 7).part(ell(16, 17.4, 3, 1.6), GOLD); },
  brollies: (p) => { for (const [x, y, r, c] of [[8, 13, 7, BLUE], [23, 15, 6, PLUM], [15, 9, 7, FALL]] as const) { p.px(x, y, '#5a3428', 1, 25 - y).part(and(ell(x, y, r, r), box(0, 0, 30, y, 0)), c); for (const d of [-1, 0, 1]) p.part(ell(x + d * r * 0.66, y + 0.4, r * 0.32, 1.2), c); } },
  hedges: (p) => { p.part(ell(12, 18, 9, 6.4), LEAF).part(cap(18, 15, 19, 7, 2.6), LEAF).part(ell(20, 6, 4, 3.6), LEAF).part(poly([23, 4], [29, 6], [23, 8]), LEAF).part(poly([5, 15], [0, 9], [7, 12]), LEAF).part(box(5, 23, 22, 26, 0), WALL); },
  offices: (p) => { for (const [x, y] of [[2, 6], [12, 3]]) { p.part(box(x, y, x + 9, 25, 0), STONE); for (let i = 0; i < 3; i++) p.px(x + 2, y + 2 + i * 6, '#fff6dc', 5, 2).px(x + 1, y + 6 + i * 6, '#565a70', 7, 1); } for (let i = 0; i < 8; i++) p.px(22 + (i % 2), 24 - i * 2, i % 3 ? '#fff6dc' : '#ff9a80', 7, 1).px(22 + (i % 2), 23 - i * 2, '#cca878', 7, 1); },
  sums: (p) => { p.part(cap(3, 5, 11, 5, 1.3), BLUE).part(cap(11, 5, 6, 20, 1.3), BLUE).part(cap(13, 13, 20, 13, 1.2), RED).part(cap(16.5, 9.5, 16.5, 16.5, 1.2), RED).part(not(ell(25, 8, 4, 4), ell(25, 8, 1.6, 1.6)), BLUE).part(not(ell(25, 16, 4.4, 4.6), ell(25, 16, 1.8, 2)), BLUE).px(2, 23, '#28407c', 27, 1).px(2, 25, '#28407c', 27, 1); },
  dotted: (p) => { tree(p, 6, 22, 5, BLUE); tree(p, 24, 20, 5.4, LEAF); for (let i = 0; i < 6; i++) p.px(15 + Math.sin(i) * 2, 4 + i * 4, '#4a5cb8', 2, 2); },
  corner: (p) => { house(p, 9, 24, 12, BLUE, 9); p.part(box(18, 5, 20, 10, 0), RED).px(11, 17, '#ffd860', 4, 3); tree(p, 4, 24, 3.4, LEAF); tree(p, 26, 24, 3.4, FALL); },
};
const IW = 30, IH = 26;

/** One pixel to a dot. */
const drawPix = (c: CanvasRenderingContext2D, p: Pix, x: number, y: number): void => { for (let j = 0; j < p.h; j++) for (let i = 0; i < p.w; i++) { const f = p.c[j * p.w + i]; if (f) { c.fillStyle = f; c.fillRect(x + i, y + j, 1, 1); } } };
const blank = (w = WIDE, h = TALL): CanvasRenderingContext2D => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c.getContext('2d', { willReadFrequently: true })!; };

/** All the way along a road, a step at a time. */
export function along([a, b, , bx, by]: (typeof LINKS)[number], n = 60): [number, number][] {
  const p = ATLAS.find((s) => s.id === a)!, q = ATLAS.find((s) => s.id === b)!, mx = bx ?? (p.x + q.x) / 2, my = by ?? (p.y + q.y) / 2;
  return Array.from({ length: n + 1 }, (_, i) => { const t = i / n, u = 1 - t; return [u * u * p.x + 2 * u * t * mx + t * t * q.x, u * u * p.y + 2 * u * t * my + t * t * q.y]; });
}
/** What a road's drawn with: the line, how much of it and how much of a gap. */
const INK: Record<Way, readonly [string, number, number]> = { path: ['#fff2c8', 3, 2], hauler: ['#ffb050', 5, 2], train: ['#f4f6ff', 2, 2], post: ['#ff6a5a', 2, 3], lift: ['#ffe060', 1, 2] };
function road(c: CanvasRenderingContext2D, l: (typeof LINKS)[number], upTo = 1): void {
  const pts = along(l, 160), [ink, on, off] = INK[l[2]], done: [number, number][] = [];
  let far = 0, last = pts[0];
  for (const q of pts.slice(0, Math.ceil(pts.length * upTo))) { far += Math.hypot(q[0] - last[0], q[1] - last[1]); last = q; if (far % (on + off) < on) done.push([Math.round(q[0]), Math.round(q[1])]); }
  c.fillStyle = '#3a2438'; for (const [x, y] of done) c.fillRect(x - 1, y - 1, 3, 3);
  c.fillStyle = ink; for (const [x, y] of done) c.fillRect(x, y, 1, 1);
}

let made: { world: ImageData; paper: ImageData; icons: Map<string, HTMLCanvasElement>; rough: Float32Array } | null = null;
function make(): NonNullable<typeof made> {
  const c = blank(), world = c.createImageData(WIDE, TALL), paper = c.createImageData(WIDE, TALL), rough = new Float32Array(WIDE * TALL);
  for (let y = 0; y < TALL; y++) for (let x = 0; x < WIDE; x++) {
    const i = y * WIDE + x, g = ground(x, y), p = lerp(tone(PAPER, lumps(x, y, 9) * 0.7, x, y), LEAD, x % 24 === 0 || y % 24 === 0 ? 0.16 : 0);
    world.data.set([g[0], g[1], g[2], 255], i * 4); paper.data.set([p[0], p[1], p[2], 255], i * 4);
    rough[i] = lumps(x, y, 9) * 4 + lumps(y, x, 4) * 2 + dith(x, y) * 3;
  }
  c.putImageData(world, 0, 0);
  // Trees and hills and waves, wherever there's nothing else
  const r = seeded(5), clear = LINKS.flatMap((l) => (l[2] === 'post' ? [] : along(l, 24))), free = (x: number, y: number, d: number) => ATLAS.every((s) => Math.abs(s.x - x) > 14 + d / 2 || y < s.y - 17 || y > s.y + 9 + d) && clear.every(([a, b]) => Math.hypot(a - x, b - y + d / 2) > 4 + d / 3);
  const at = (x: number, y: number): string => { let best = 1e9, k = 'gold'; for (const [n, a, b] of KINDS) { const d = Math.hypot(x - a, (y - b) * 1.15); if (d < best) { best = d; k = n; } } return k; };
  for (let y = 10; y < 142; y += 5) for (let x = 8; x < 224; x += 7) {
    const u = Math.round(x + r() * 6), v = Math.round(y + r() * 4), dry = LAND(u - 4, v) && LAND(u + 4, v) && LAND(u, v + 3) && LAND(u, v - 8), k = at(u, v), p = new Pix(16, 14), roll = r();
    if (!dry) { if (!LAND(u - 9, v - 6) && !LAND(u + 9, v - 6) && !LAND(u, v + 8) && !LAND(u, v) && u > 9 && v < 143 && roll < 0.35) { c.fillStyle = '#8ad4d8'; c.fillRect(u, v, 3, 1); c.fillRect(u + 3, v + 1, 2, 1); } continue; }
    if (!free(u, v, 6)) continue;
    if (k === 'wood' && roll < 0.85) tree(p, 8, 12, 3.1 + r(), LEAF);
    else if (k === 'gold' && roll < 0.24) tree(p, 8, 12, 3 + r(), FALL);
    else if (k === 'coast' && roll < 0.14) tree(p, 8, 12, 2.6, LEAF);
    else if (k === 'snow' && roll < 0.36) pine(p, 8, 12, 8 + r() * 3, r() < 0.5 ? ICE : TEAL);
    else if (k === 'hill' && roll < 0.6) { p.part(poly([0.5, 12], [7.5, 2 + r() * 3], [15, 12]), STONE); if (v < 64) p.part(poly([5, 6], [7.5, 2.4], [10, 6]), WHITE, { line: false }); }
    else continue;
    p.outline(); drawPix(c, p, u - 8, v - 12);
  }
  // Left lying about on the desk
  const pen = new Pix(74, 14); pen.part(cap(8, 9, 62, 5, 3.2), GOLD).part(poly([8, 5.6], [1, 10], [9, 12.4]), WALL).part(cap(63, 5, 66, 4.8, 3.2), RED).px(1, 9, K, 3, 2); pen.outline(); drawPix(c, pen, 305, 90);
  c.strokeStyle = '#6a402c70'; c.lineWidth = 2; c.beginPath(); c.ellipse(318, 20, 9, 8, 0, 0, 5.4); c.stroke();
  c.fillStyle = '#c84838'; c.fillRect(317, 170, 11, 11); c.fillStyle = '#ffd8c0'; c.fillRect(319, 172, 7, 7); c.fillStyle = '#c84838'; c.fillRect(321, 174, 3, 4);
  const icons = new Map<string, HTMLCanvasElement>();
  for (const s of ATLAS) { const p = new Pix(IW + 2, IH + 2), q = new Pix(IW, IH), k = blank(IW + 2, IH + 2); ICONS[s.id](q); for (let j = 0; j < IH; j++) for (let i = 0; i < IW; i++) p.c[(j + 1) * p.w + i + 1] = q.c[j * IW + i]; p.outline(); drawPix(k, p, 0, 0); icons.set(s.id, k.canvas); }
  return { world: c.getImageData(0, 0, WIDE, TALL), paper, icons, rough };
}

const WHAT = ['.#####.', '##...##', '##...##', '.....##', '...###.', '...##..', '.......', '...##..', '...##..'];
/** How far the ink spreads round anywhere you've been, and along any road between two of them. */
const ROUND = 31, BESIDE = 11;
export class Chart {
  readonly canvas = document.createElement('canvas');
  private readonly c: CanvasRenderingContext2D;
  /** How far inside the ink each dot is, for whatever isn't still going on. */
  private readonly dry = new Float32Array(WIDE * TALL).fill(-99);
  constructor(private readonly old: readonly Spot[], private readonly fresh: readonly Spot[], private readonly heard: readonly Spot[]) {
    this.canvas.width = WIDE; this.canvas.height = TALL; this.canvas.className = 'px'; this.c = this.canvas.getContext('2d')!;
    made ??= make();
    for (const s of old) this.ink(this.dry, s.x, s.y, ROUND);
    for (const l of this.roads(old)) for (const [x, y] of along(l, 40)) this.ink(this.dry, x, y, BESIDE);
    this.draw(fresh.length ? 0 : 1);
  }
  private roads(of: readonly Spot[]): (typeof LINKS)[number][] { const at = new Set(of.map((s) => s.id)); return LINKS.filter(([a, b]) => at.has(a) && at.has(b)); }
  private ink(to: Float32Array, x: number, y: number, r: number): void {
    const R = r + 8;
    for (let j = Math.max(0, Math.floor(y - R)); j < Math.min(TALL, y + R); j++) for (let i = Math.max(0, Math.floor(x - R)); i < Math.min(WIDE, x + R); i++) { const d = r - Math.hypot(i - x, (j - y) * 1.1), n = j * WIDE + i; if (d > to[n]) to[n] = d; }
  }
  /** `k`: how far the new bits have got, 0 to 1. */
  draw(k: number): void {
    const { c } = this, { world, paper, icons, rough } = made!, was = new Set(this.old.map((s) => s.id)), all = [...this.old, ...this.fresh], roads = this.roads(all), young = roads.filter(([a, b]) => !was.has(a) || !was.has(b));
    const wet = this.fresh.length && k > 0 ? this.dry.slice() : this.dry, early = Math.min(1, k * 1.8), late = Math.max(0, Math.min(1, k * 2 - 0.7));
    if (wet !== this.dry) { for (const l of young) for (const [x, y] of along(l, 40).slice(0, Math.ceil(41 * early))) this.ink(wet, x, y, BESIDE); if (late) for (const s of this.fresh) this.ink(wet, s.x, s.y, ROUND * late); }
    const out = c.createImageData(WIDE, TALL), o = out.data, w = world.data, p = paper.data;
    for (let i = 0, n = 0; i < wet.length; i++, n += 4) {
      const d = wet[i] + rough[i], v = d > 5 ? 1 : d > 0 ? 0.42 : 0;
      // Round the edge it's only sketched
      const g = v === 1 ? 0 : (w[n] * 0.3 + w[n + 1] * 0.59 + w[n + 2] * 0.11) * 0.75 + 70, line = d > -1.2 && d <= 0.3;
      for (let j = 0; j < 3; j++) o[n + j] = line ? p[n + j] * 0.72 : v === 1 ? w[n + j] : p[n + j] + (g - p[n + j]) * v;
      o[n + 3] = 255;
    }
    c.putImageData(out, 0, 0);
    for (const l of roads) if (!young.includes(l)) road(c, l);
    if (k > 0) for (const l of young) { const back = was.has(l[1]) && !was.has(l[0]); road(c, back ? [l[1], l[0], l[2], l[3], l[4]] : l, early); }
    // There's a way there. Nobody's been down it to see
    if (k >= 1) for (const l of LINKS) if (l[2] === 'path') for (const [a, b] of [[l[0], l[1]], [l[1], l[0]]]) if (all.some((s) => s.id === a) && this.heard.some((s) => s.id === b)) { const pts = along(l, 40); c.fillStyle = '#5a5e80'; (a === l[0] ? pts : pts.reverse()).slice(12, 34).forEach(([x, y], i) => { if (i % 3 === 0) c.fillRect(Math.round(x), Math.round(y), 2, 1); }); }
    if (k >= 1) for (const s of this.heard) for (const [ink, fat] of [['#fbf4e0', 1], ['#4a4c70', 0]] as const) { c.fillStyle = ink; WHAT.forEach((r, y) => [...r].forEach((q, x) => { if (q === '#') c.fillRect(s.x - 4 + x - fat, s.y - 7 + y - fat, 1 + fat * 2, 1 + fat * 2); })); }
    for (const s of [...all].sort((a, b) => a.y - b.y)) {
      const new_ = !was.has(s.id); if (new_ && late < 0.6) continue;
      // (Up it comes)
      const pic = icons.get(s.id)!, up = new_ ? Math.min(1, (late - 0.6) / 0.4) : 1, h = Math.round(pic.height * up);
      if (h > 0) c.drawImage(pic, 0, 0, pic.width, h, Math.round(s.x - pic.width / 2), Math.round(s.y + 8 - h), pic.width, h);
    }
  }
}
