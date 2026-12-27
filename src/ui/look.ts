// What the windows look like, which is up to you. A colour in each corner and they run into each other, something faint over the top,
// and what goes round the edge. Colours go up to 31, because they did.
export type Paint = readonly [number, number, number];
export type PatternId = keyof typeof PATTERNS;
export type BorderId = keyof typeof BORDERS;
/** Corners: top left, top right, bottom left, bottom right. */
export interface Look { corners: readonly [Paint, Paint, Paint, Paint]; edge: Paint; pattern: PatternId; border: BorderId }

/** `#` a bit lighter, `o` a bit darker. */
export const PATTERNS = {
  plain: { name: 'PLAIN', of: [] as string[] },
  checks: { name: 'CHECKS', of: ['####....', '####....', '####....', '####....', '....####', '....####', '....####', '....####'] },
  stripes: { name: 'STRIPES', of: ['##....##', '#....###', '....####', '...####.', '..####..', '.####...', '####....', '###....#'] },
  diamonds: { name: 'DIAMONDS', of: ['.......#........', '......#o#.......', '.....#o.o#......', '....#o...o#.....', '...#o.....o#....', '..#o.......o#...', '.#o.........o#..', '#o...........o#.', '.#o.........o#..', '..#o.......o#...', '...#o.....o#....', '....#o...o#.....', '.....#o.o#......', '......#o#.......', '.......#........', '................'] },
  bricks: { name: 'BRICKS', of: ['###############o', '#..............o', '#..............o', 'oooooooooooooooo', '#######o########', '.......o#.......', '.......o#.......', 'oooooooooooooooo'] },
  waves: { name: 'WAVES', of: ['................', '...####.........', '..#oooo#........', '.#o....o#.....##', '#o......o#####oo', 'o........ooooo..', '................', '................'] },
  bolts: { name: 'BOLTS', of: ['................', '..####..........', '.##oo##.........', '.#o##o#.........', '.#o##o#.........', '.##oo##.........', '..####..........', '...oo...........', '................', '..........####..', '.........##oo##.', '.........#o##o#.', '.........#o##o#.', '.........##oo##.', '..........####..', '...........oo...'] },
  stars: { name: 'STARS', of: ['................', '....#...........', '....#...........', '..#####.........', '....#.......#...', '....#...........', '................', '................', '................', '.#..........#...', '............#...', '..........#####.', '............#...', '......#.....#...', '................', '................'] },
  weave: { name: 'WEAVE', of: ['.######.', 'o######o', 'o######o', '.oooooo.', '###..###', '###oo###', '###oo###', 'ooo..ooo'] },
  tickets: { name: 'TICKETS', of: ['................', '.#####.########.', '.#####o##oooo##.', '..####.#######..', '..####o##ooo##..', '.#####.########.', '.#####o########.', '..ooooooooooooo.', '................', '................'] },
};
export const BORDERS = {
  double: { name: 'TWO LINES' }, single: { name: 'ONE LINE' }, round: { name: 'ROUND' },
  rivets: { name: 'RIVETS' }, stitches: { name: 'STITCHES' }, carved: { name: 'CARVED' }, rope: { name: 'ROPE' }, chequers: { name: 'CHEQUERS' },
};
const DRAWN: readonly BorderId[] = ['rivets', 'stitches', 'carved', 'rope', 'chequers'];
export const PAINTS: readonly (readonly [string, Paint])[] = [['BLUE', [7, 10, 22]], ['NAVY', [2, 3, 10]], ['TEAL', [2, 15, 16]], ['GREEN', [4, 14, 6]], ['MOSS', [10, 12, 3]], ['GOLD', [31, 26, 12]], ['ORANGE', [26, 12, 3]], ['RED', [21, 4, 5]], ['PINK', [26, 12, 19]], ['PURPLE', [14, 6, 22]], ['BROWN', [12, 7, 4]], ['GREY', [12, 12, 14]], ['WHITE', [28, 29, 31]], ['BLACK', [1, 1, 2]]];

export const USUAL: Look = { corners: [[7, 10, 22], [6, 9, 20], [3, 3, 9], [2, 3, 8]], edge: [28, 29, 31], pattern: 'plain', border: 'double' };
const four = (a: Paint, b: Paint, c: Paint, d: Paint): Look['corners'] => [a, b, c, d];
export const READY: readonly (readonly [string, Look])[] = [
  ['THE BLUE ONE', USUAL],
  ['MAGMA', { corners: four([24, 7, 2], [18, 3, 3], [10, 2, 4], [4, 1, 4]), edge: [31, 22, 9], pattern: 'waves', border: 'carved' }],
  ['FROSTLINE', { corners: four([9, 17, 23], [5, 12, 21], [4, 9, 18], [3, 5, 13]), edge: [27, 31, 31], pattern: 'diamonds', border: 'single' }],
  ['THE WOOD', { corners: four([5, 14, 8], [3, 10, 8], [2, 6, 6], [2, 4, 6]), edge: [24, 20, 11], pattern: 'plain', border: 'rope' }],
  ['RIVET’S SHED', { corners: four([15, 8, 4], [12, 6, 4], [7, 4, 4], [5, 3, 4]), edge: [27, 20, 13], pattern: 'bolts', border: 'rivets' }],
  ['SUNDAY BEST', { corners: four([18, 7, 14], [14, 5, 15], [9, 4, 12], [6, 3, 9]), edge: [31, 24, 27], pattern: 'checks', border: 'stitches' }],
  ['NOW SERVING', { corners: four([18, 3, 5], [18, 3, 5], [9, 2, 5], [9, 2, 5]), edge: [31, 28, 21], pattern: 'tickets', border: 'round' }],
  ['CULL', { corners: four([9, 9, 12], [6, 6, 9], [4, 4, 6], [2, 2, 4]), edge: [31, 19, 26], pattern: 'stripes', border: 'single' }],
  ['TWO TONE', { corners: four([6, 6, 7], [3, 3, 4], [3, 3, 4], [1, 1, 2]), edge: [29, 29, 29], pattern: 'plain', border: 'chequers' }],
  ['SUNSET', { corners: four([9, 4, 18], [17, 5, 16], [24, 8, 8], [26, 11, 3]), edge: [31, 25, 15], pattern: 'stars', border: 'double' }],
];

type RGB = [number, number, number];
const full = (p: Paint): RGB => p.map((v) => (v * 255) / 31) as RGB;
const css = (c: readonly number[], a = 1): string => `rgb(${c.map(Math.round).join(' ')} / ${a})`;
const mix = (a: readonly number[], b: readonly number[], k: number): RGB => a.map((v, i) => v + (b[i] - v) * k) as RGB;
/** How bright it is, to look at. */
export const bright = (c: readonly number[]): number => { const [r, g, b] = c.map((v) => (v / 255 <= 0.04045 ? v / 255 / 12.92 : ((v / 255 + 0.055) / 1.055) ** 2.4)); return 0.2126 * r + 0.7152 * g + 0.0722 * b; };
/** The words are pale, and they've got to be read: so a colour that's too bright for that is that colour with the light off. */
export const readable = (p: Paint): RGB => { let c = full(p); while (bright(c) > 0.13) c = mix(c, [0, 0, 0], 0.04); return c; };

const paint = (x: unknown): Paint | null => (Array.isArray(x) && x.length === 3 && x.every((v) => Number.isInteger(v) && v >= 0 && v <= 31) ? (x as unknown as Paint) : null);
/** Whatever was written down, as long as it makes sense. */
export function tidy(x: unknown): Look {
  const o = (x && typeof x === 'object' ? x : {}) as Record<string, unknown>, c = Array.isArray(o.corners) ? o.corners : [];
  return { corners: USUAL.corners.map((u, i) => paint(c[i]) ?? u) as unknown as Look['corners'], edge: paint(o.edge) ?? USUAL.edge, pattern: typeof o.pattern === 'string' && Object.hasOwn(PATTERNS, o.pattern) ? (o.pattern as PatternId) : 'plain', border: typeof o.border === 'string' && Object.hasOwn(BORDERS, o.border) ? (o.border as BorderId) : 'double' };
}
export const same = (a: Look, b: Look): boolean => JSON.stringify(tidy(a)) === JSON.stringify(tidy(b));

const picture = (w: number, h: number, k: number, at: (x: number, y: number) => string | null): string => {
  const c = document.createElement('canvas'), x = c.getContext('2d')!; c.width = w * k; c.height = h * k;
  for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) { const f = at(i, j); if (f) { x.fillStyle = f; x.fillRect(i * k, j * k, k, k); } }
  return `url(${c.toDataURL()})`;
};
/** Three by three, eight to a side: the corners, and what goes along between them. */
function frame(border: BorderId, edge: Paint): string {
  const e = full(edge), light = css(mix(e, [255, 255, 255], 0.45)), mid = css(e), low = css(mix(e, [0, 0, 0], 0.4)), dark = css(mix(e, [0, 0, 0], 0.8));
  return picture(24, 24, 4, (x, y) => {
    const l = x, r = 23 - x, t = y, b = 23 - y, d = Math.min(l, r, t, b), along = Math.min(t, b) <= Math.min(l, r) ? x : y, under = Math.min(r, b) < Math.min(l, t), cx = Math.min(l, r), cy = Math.min(t, b), corner = cx < 8 && cy < 8;
    if (border === 'rivets') { if (corner) { const q = Math.hypot(cx - 3.5, cy - 3.5); if (q < 1.2) return light; if (q < 2.4) return low; if (q < 3.4) return dark; if (cx < 7 && cy < 7) return cx === 0 || cy === 0 ? dark : mid; return cx < 8 && cy < 8 && d < 7 ? dark : null; } return [dark, light, mid, low, dark][d] ?? null; }
    if (border === 'stitches') return d < 2 ? mid : d === 2 ? dark : (d === 4 || d === 5) && (corner ? cx + cy > 9 : along % 8 > 1 && along % 8 < 7) ? (d === 4 ? light : low) : null;
    if (border === 'carved') { if (corner) { const q = Math.abs(cx - 3.5) + Math.abs(cy - 3.5); if (q < 2) return light; if (q < 4) return mid; if (q < 5) return dark; } return (under ? [dark, low, mid, light, dark] : [dark, light, mid, low, dark])[d] ?? null; }
    if (border === 'rope') return d === 0 || d === 5 ? dark : d < 5 ? [light, light, mid, mid, mid, low, low, dark][(along + (under ? 8 - d : d)) % 8] : null;
    return d < 4 ? ((x >> 1) + (y >> 1)) % 2 ? mid : dark : d === 4 ? mid : null;
  });
}
function weave(id: PatternId): string {
  const of = PATTERNS[id].of;
  return of.length ? `${picture(of[0].length, of.length, 4, (x, y) => (of[y][x] === '#' ? '#ffffff16' : of[y][x] === 'o' ? '#00000030' : null))} 0 0 / ${of[0].length * 0.125}em auto` : 'linear-gradient(#0000, #0000)';
}
const VARS = ['fill', 'weave', 'frame', 'edge', 'line', 'well', 'head', 'note', 'behind', 'dim'];
/** On it goes, all over. */
export function wear(l: Look): void {
  const root = document.documentElement, set = (k: string, v: string) => root.style.setProperty(`--${k}`, v);
  for (const v of VARS) root.style.removeProperty(`--${v}`);
  if (same(l, USUAL)) { delete root.dataset.edge; return; }
  const c = l.corners.map(readable), e = full(l.edge), all = mix(mix(c[0], c[1], 0.5), mix(c[2], c[3], 0.5), 0.5), black = [0, 0, 0], n = 31;
  root.dataset.edge = DRAWN.includes(l.border) ? 'drawn' : l.border;
  set('fill', `${picture(n + 1, n + 1, 1, (x, y) => css(mix(mix(c[0], c[1], x / n), mix(c[2], c[3], x / n), y / n), 0.95))} 0 0 / 100% 100%`);
  set('weave', weave(l.pattern));
  if (DRAWN.includes(l.border)) set('frame', frame(l.border, l.edge));
  set('edge', css(e)); set('line', css(mix(mix(all, e, 0.45), black, 0.1))); set('well', css(mix(all, [6, 6, 16], 0.75))); set('head', css(mix(all, black, 0.35))); set('note', css(mix(all, black, 0.4), 0.87));
  set('behind', `radial-gradient(ellipse at 70% 20%, ${css(mix(all, black, 0.3), 0.96)}, ${css(mix(all, black, 0.82), 0.98)} 75%)`);
  // The small print, a bit paler if it's a bit brighter behind
  set('dim', css(mix([168, 176, 216], [236, 238, 246], Math.min(1, Math.max(...c.map(bright)) / 0.11))));
}
const KEY = 'ug-turns-look';
export function kept(): Look { try { return tidy(JSON.parse(localStorage.getItem(KEY) ?? 'null')); } catch { return USUAL; } }
export function keep(l: Look): void { wear(l); try { localStorage.setItem(KEY, JSON.stringify(l)); } catch { /* No room. It's still on, for now */ } }
export const swatch = (p: Paint, dimmed = true): string => css(dimmed ? readable(p) : full(p));
