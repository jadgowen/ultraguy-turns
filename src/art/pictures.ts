// Pictures: for the start, and for the end. Each one's painted in layers, on a small canvas, and then things move about in it.
import { K, Pix, box, canvas, cap, ell, poly, seeded, type Inside, type Ramp, type Sheet } from './pix';
import { tree, wall, type Season } from './scenery';

export const W = 320, H = 180;
export type Ctx = CanvasRenderingContext2D;
export type Art = (id: string) => Sheet;
/** `s`: how long it's been up. */
export interface Picture { text: string; /** It's the name of something, and this goes over it. */ over?: string; secs: number; draw(g: Ctx, s: number): void }

const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map((n) => (n + 0.5) / 16);
export const ease = (k: number): number => { const x = Math.max(0, Math.min(1, k)); return x * x * (3 - 2 * x); };
/** Up, a bit too far, and back. */
export const spring = (k: number): number => { const x = Math.max(0, Math.min(1, k)); return x >= 1 ? 1 : 1 - Math.cos(x * Math.PI * 2.4) * (1 - x) ** 2; };
/** From one colour to the next, going down, in dots. */
export function wash(g: Ctx, x0: number, y0: number, w: number, h: number, cols: readonly string[]): void {
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const k = (y / Math.max(1, h - 1)) * (cols.length - 1), i = Math.floor(k);
    g.fillStyle = cols[Math.min(cols.length - 1, i + (k - i > BAYER[((y + y0) % 4) * 4 + ((x + x0) % 4)] ? 1 : 0))];
    g.fillRect(x0 + x, y0 + y, 1, 1);
  }
}
export function layer(paint: (p: Pix, g: Ctx) => void, w = W, h = H): HTMLCanvasElement {
  const [c, g] = canvas(w, h), p = new Pix(w, h);
  paint(p, g); p.to(g, 0, 0);
  return c;
}
/** Light off something. */
export function glow(g: Ctx, x: number, y: number, r: number, c: string, a = 1): void {
  const d = g.createRadialGradient(x, y, 0, x, y, r);
  d.addColorStop(0, c); d.addColorStop(1, '#0000');
  g.save(); g.globalCompositeOperation = 'lighter'; g.globalAlpha = a; g.fillStyle = d; g.fillRect(x - r, y - r, r * 2, r * 2); g.restore();
}
/** A line of light down the edge of something dark. */
function rim(p: Pix, f: Inside, c: string, dx: number, dy = 0): void { for (let y = 0; y < p.h; y++) for (let x = 0; x < p.w; x++) if (f(x + 0.5, y + 0.5) && !f(x + 0.5 + dx, y + 0.5 + dy)) p.px(x, y, c); }

// Who's in it ------------------------------------------------------------------------------------------------------------------
const frames = new Map<string, HTMLCanvasElement>();
/** One of them, one frame of them, as they are or in pencil. */
function still(art: Art, id: string, frame: string, pencil: boolean): HTMLCanvasElement {
  const s = art(id), f = frame in s.names ? frame : 's0' in s.names ? 's0' : 'idle0', key = `${id}:${f}:${pencil}`, had = frames.get(key);
  if (had) return had;
  const [c, g] = canvas(s.w, s.h);
  g.drawImage(s.canvas, s.names[f] * s.w, 0, s.w, s.h, 0, 0, s.w, s.h);
  if (pencil) {
    const d = g.getImageData(0, 0, s.w, s.h), lum = (x: number, y: number) => { const i = (y * s.w + x) * 4; return x < 0 || y < 0 || x >= s.w || y >= s.h || d.data[i + 3] < 128 ? -1 : (d.data[i] * 3 + d.data[i + 1] * 5 + d.data[i + 2] * 2) / 10; };
    const all = Array.from({ length: s.w * s.h }, (_, i) => lum(i % s.w, Math.floor(i / s.w)));
    all.forEach((l, i) => {
      if (l < 0) return;
      const x = i % s.w, y = Math.floor(i / s.w), edge = [[1, 0], [0, 1], [-1, 0], [0, -1]].some(([a, b]) => { const n = lum(x + a, y + b); return n < 0 || (l < 62 && n - l > 24); });
      const v = edge ? [92, 86, 108] : l < 84 && (x + y) % 3 === 0 ? [176, 168, 176] : l < 130 && (x + y) % 4 === 0 ? [216, 208, 204] : [250, 244, 230];
      d.data.set([...v, 255], i * 4);
    });
    g.putImageData(d, 0, 0);
  }
  frames.set(key, c);
  return c;
}
export interface Pose { flip?: boolean; size?: number; pencil?: boolean; /** How much of them's been coloured in. */ done?: number; alpha?: number; /** Knocked flat: how tall they are. */ tall?: number }
/** `x`: their middle. `y`: their feet. */
export function who(g: Ctx, art: Art, id: string, frame: string, x: number, y: number, o: Pose = {}): void {
  const k = (o.size ?? 1) * (art(id).scale ?? 1), put = (c: HTMLCanvasElement, upto = 1) => {
    const w = Math.round(c.width * k), h = Math.round(c.height * k * (o.tall ?? 1));
    if (h < 1) return;
    g.save(); g.globalAlpha = o.alpha ?? 1; g.imageSmoothingEnabled = false; g.translate(Math.round(x), Math.round(y)); if (o.flip) g.scale(-1, 1);
    if (upto < 1) { g.beginPath(); for (let j = 0; j < h; j += 3) { const e = upto * (w + 16) - 8 + Math.sin(j * 1.7) * 7; g.rect(-w / 2, j - h, Math.max(0, e), 3); } g.clip(); }
    g.drawImage(c, -Math.round(w / 2), -h, w, h); g.restore();
  };
  if (!o.pencil && o.done === undefined) { put(still(art, id, frame, false)); return; }
  put(still(art, id, frame, true));
  if (o.done) put(still(art, id, frame, false), o.done);
}

// What it's made of ------------------------------------------------------------------------------------------------------------
const WOOD: Ramp = ['#c88a54', '#a06438', '#7a4628', '#4e2a1c'], DARK: Ramp = ['#4a3450', '#382840', '#281c34', '#1a1226'], PAPER: Ramp = ['#fffaf0', '#f6ecd6', '#ecdfc2', '#d4c29c'], BRASS: Ramp = ['#ffe89a', '#e0a840', '#a87028', '#6a4018'], TEAL: Ramp = ['#8ad8c8', '#3a9a90', '#246a6c', '#164248'], RED: Ramp = ['#ff9a80', '#d84a3c', '#a02c30', '#641a28'], CREAM: Ramp = ['#ffffff', '#f4ead8', '#d8c8ac', '#a89478'];
export const PENCIL = '#5c566c';

/** Paper, close up: it's been on a desk. */
export const paper = (w = W): HTMLCanvasElement => layer((_, g) => {
  const r = seeded(9);
  wash(g, 0, 0, w, H, ['#f8f0dc', '#f2e6cc', '#e8d8b6']);
  for (let i = 0; i < w * 2; i++) { g.fillStyle = r() < 0.5 ? '#e6d6b4' : '#fdf7e8'; g.fillRect(Math.floor(r() * w), Math.floor(r() * H), 1, 1); }
  // (Where the tea was)
  g.fillStyle = '#d8bc8c'; for (let a = 0; a < 400; a++) { const t = a / 400 * Math.PI * 2; if (r() < 0.72) g.fillRect(Math.round(w - 46 + Math.cos(t) * 21), Math.round(34 + Math.sin(t) * 20), 1, 1); }
}, w);

/** The room, with the desk in. `at`: what the clock says. */
export function room(at: readonly [hour: number, minute: number], o: { list?: boolean } = {}): HTMLCanvasElement {
  return layer((p, g) => {
    const r = seeded(4);
    wash(g, 0, 0, W, H, ['#1c1430', '#2a1c3c', '#3e2844', '#563448']);
    for (let y = 6; y < 112; y += 14) for (let x = (y / 14) % 2 ? 4 : 12; x < W; x += 16) { g.fillStyle = '#ffffff0a'; g.fillRect(x, y, 2, 2); g.fillRect(x - 1, y + 2, 4, 1); }
    // The window
    p.part(box(28, 14, 108, 88, 1), WOOD);
    const [c, s] = canvas(70, 64); wash(s, 0, 0, 70, 64, ['#0c1236', '#18205a', '#2e3a80', '#5a5a9c']);
    for (let i = 0; i < 46; i++) { s.fillStyle = r() < 0.3 ? '#ffffff' : '#a8b4e8'; s.fillRect(Math.floor(r() * 70), Math.floor(r() * 50), 1, 1); }
    s.fillStyle = '#fff6d8'; s.beginPath(); s.arc(50, 17, 8, 0, 7); s.fill(); s.fillStyle = '#18205a'; s.beginPath(); s.arc(54, 15, 7, 0, 7); s.fill();
    s.fillStyle = '#141838'; for (let x = 0; x < 70; x++) { const h = 8 + Math.sin(x * 0.12) * 5 + Math.sin(x * 0.5) * 2; s.fillRect(x, 64 - h, 1, h); }
    const d = s.getImageData(0, 0, 70, 64).data, hex = (i: number) => `#${[0, 1, 2].map((k) => d[i * 4 + k].toString(16).padStart(2, '0')).join('')}`;
    for (let y = 0; y < 64; y++) for (let x = 0; x < 70; x++) p.px(33 + x, 19 + y, hex(y * 70 + x));
    void c;
    p.part(box(66, 18, 69, 84, 0), WOOD, { flat: true }).part(box(32, 49, 104, 52, 0), WOOD, { flat: true }).part(box(22, 86, 114, 91, 1), WOOD);
    for (const [a, b, m] of [[17, 36, 1], [119, 100, -1]] as const) { p.part(poly([a, 10], [b, 10], [b - 6 * m, 40], [b - 2 * m, 92], [a, 96]), ['#9a4a60', '#783450', '#58243e', '#3a162c']); for (let i = 0; i < 3; i++) p.line(a + (4 + i * 5) * m, 14, a + (3 + i * 3) * m, 92, '#4a1c34'); }
    p.part(cap(12, 9, 124, 9, 1.6), BRASS);
    // The clock
    p.part(ell(262, 36, 19), WOOD).part(ell(262, 36, 15), CREAM, { flat: true });
    for (let i = 0; i < 12; i++) { const a = (i / 12) * Math.PI * 2; p.px(261.5 + Math.sin(a) * 12.5, 35.5 - Math.cos(a) * 12.5, '#6a5060', i % 3 ? 1 : 2, i % 3 ? 1 : 2); }
    const hand = (turn: number, r_: number) => { const a = turn * Math.PI * 2; p.line(261.5, 35.5, 261.5 + Math.sin(a) * r_, 35.5 - Math.cos(a) * r_, K); };
    hand((at[0] + at[1] / 60) / 12, 7); hand((at[0] + at[1] / 60) / 12 + 0.004, 7); hand(at[1] / 60, 11); p.px(261, 35, RED[1], 2, 2);
    // Some of what's been done already
    const pin = (x: number, y: number, w: number, h: number, draw: () => void) => { p.part(box(x, y, x + w, y + h, 0), PAPER, { flat: true }); p.px(x, y + h, '#b8a47c', w, 1); draw(); p.px(x + w / 2, y, RED[1], 2, 2); };
    pin(138, 16, 30, 22, () => { for (let i = 0; i < 26; i++) p.px(140 + i, 31 - Math.round(Math.sin(i / 8) * 5), PENCIL); p.px(158, 20, PENCIL, 3, 3); });
    pin(176, 22, 20, 26, () => { p.line(180, 42, 192, 42, PENCIL).line(180, 42, 180, 33, PENCIL).line(192, 42, 192, 33, PENCIL).line(178, 33, 186, 27, PENCIL).line(186, 27, 194, 33, PENCIL).px(185, 37, PENCIL, 3, 5); });
    pin(206, 14, 24, 20, () => { p.line(211, 28, 225, 28, PENCIL).line(214, 28, 214, 20, PENCIL).line(222, 28, 222, 20, PENCIL).line(214, 20, 222, 20, PENCIL).px(214, 25, PENCIL, 9, 2); });
    pin(142, 46, 22, 28, () => { for (let i = 0; i < 6; i++) { p.px(146, 52 + i * 3.4, PENCIL, 12 - ((i * 5) % 6), 1); if (i < 4) p.px(144, 52 + i * 3.4, RED[1], 16, 1); } });
    // The desk
    p.part(box(14, 124, 306, 180, 1), ['#8a5434', '#6a3c28', '#4e2a20', '#341a18']);
    for (const x of [26, 238]) for (const y of [134, 158]) { p.part(box(x, y, x + 56, y + 19, 1), WOOD); p.part(ell(x + 28, y + 10, 3, 2), BRASS); }
    p.part(box(6, 110, 314, 125, 1), ['#d89a60', '#b87844', '#925634', '#623422'], { shade: 0.12 });
    for (let i = 0; i < 60; i++) { const x = 10 + Math.floor(r() * 290); p.px(x, 112 + Math.floor(r() * 10), '#a4663c', 3 + Math.floor(r() * 9), 1); }
    // What's on it
    p.part(box(268, 100, 300, 106, 1), TEAL).part(box(271, 94, 302, 100, 1), RED).part(box(266, 89, 296, 94, 1), ['#ffe0a0', '#d8a050', '#a06830', '#6a3c20']).part(box(266, 106, 304, 111, 1), ['#a0a8e0', '#5a64b0', '#3c4488', '#242a5c']);
    p.part(box(232, 92, 246, 111, 1), ['#b8c4e0', '#7888b8', '#505e90', '#323c64']); for (const [x, t, c2] of [[234, 78, '#f0c040'], [237, 74, '#e0484c'], [240, 79, '#4a90d8'], [243, 76, '#58b060']] as const) { p.px(x, t, c2, 2, 14); p.px(x, t - 2, '#f0d8b0', 2, 2); }
    p.part(ell(214, 110, 11, 3), BRASS).part(cap(214, 108, 226, 84, 1.4), BRASS).part(cap(226, 84, 204, 62, 1.4), BRASS).part(poly([192, 62], [206, 54], [214, 62], [198, 78], [186, 76]), TEAL).part(ell(194, 74, 5, 4), ['#ffffff', '#fffbe0', '#fff0b0', '#ffe080'], { flat: true });
    if (o.list) p.part(poly([126, 106], [176, 106], [184, 117], [118, 117]), PAPER, { flat: true });
    p.part(box(88, 96, 101, 111, 2), CREAM).part(not2(ell(103, 103, 5, 5), ell(103, 103, 2.6, 2.8)), CREAM).px(90, 97, '#8a5028', 10, 1).px(91, 102, RED[1], 7, 3);
  });
}
const not2 = (a: Inside, b: Inside): Inside => (x, y) => a(x, y) && !b(x, y) && x > 101;
/** What comes off a cup of tea. */
export function steam(g: Ctx, x: number, y: number, s: number, c = '#fff4e0'): void { for (let i = 0; i < 26; i++) { const k = ((s * 0.32 + i / 26) % 1), a = Math.sin(k * Math.PI) * 0.5; g.globalAlpha = a; g.fillStyle = c; g.fillRect(Math.round(x + Math.sin(k * 7 + s + (i % 3) * 2) * (1.5 + k * 4) + (i % 3) * 2 - 2), Math.round(y - k * 26), i % 4 ? 1 : 2, 1); } g.globalAlpha = 1; }
/** Somebody, from the back. You never do see the front. */
const sitter = (): HTMLCanvasElement => layer((p) => {
  const head = ell(150, 78, 17, 19), hair: Inside = (x, y) => head(x, y) || ell(150, 68, 19, 13)(x, y) || cap(146, 58, 140, 50, 3, 1)(x, y) || cap(153, 57, 158, 51, 3, 1)(x, y), body: Inside = (x, y) => ell(150, 124, 40, 30)(x, y) || box(112, 122, 188, 180, 6)(x, y), arm = cap(182, 118, 190, 108, 9, 6);
  p.part(arm, DARK, { shade: 0.1 }).part(body, DARK, { shade: 0.15 }).part(box(144, 90, 157, 102, 3), DARK, { flat: true }).part(hair, ['#4a2c40', '#38203a', '#26162c', '#180e20']);
  for (const f of [body, hair, arm]) { rim(p, f, '#ffb860', 1, 0); rim(p, f, '#c87848', 1, -1); }
});
const chair = (): HTMLCanvasElement => layer((p) => { p.part(box(116, 128, 184, 172, 8), ['#7a4a6a', '#5c3454', '#42243e', '#2a1629']).part(box(122, 134, 178, 166, 6), ['#8a5878', '#6a3e60', '#4e2c48', '#341c32']).part(box(146, 170, 154, 180, 0), BRASS); rim(p, box(116, 128, 184, 172, 8), '#d08850', 1, -1); });

/** A pencil, with the sharp end at nought. */
export const pencil = (ramp: Ramp): HTMLCanvasElement => layer((p) => {
  p.part(cap(6, 88, 62, 20, 5), ramp).part(cap(62, 20, 67, 14, 5), ['#f4f4ff', '#b8bcd0', '#888ca8', '#5a5e78']).part(cap(68, 13, 72, 8, 5), ['#ffc8d0', '#f090a0', '#c86078', '#8a3c54']).part(poly([0.5, 95.5], [2, 83], [11.5, 91]), ['#ffe8c0', '#f0cc98', '#d0a470', '#a07c50']).part(poly([0, 96], [1.4, 91.6], [5, 94]), ['#6a6478', '#4c465c', '#3a3448', '#282434']);
  p.outline();
}, 80, 97);

/** In pencil, a bit at a time. */
type Stroke = readonly (readonly [number, number])[];
const long = (s: Stroke): number => s.slice(1).reduce((n, [x, y], i) => n + Math.hypot(x - s[i][0], y - s[i][1]), 0);
/** How far that gets you: and where the pencil is. */
function sketch(g: Ctx, all: readonly Stroke[], k: number): readonly [number, number] {
  let left = all.reduce((n, s) => n + long(s), 0) * Math.min(1, k), at: readonly [number, number] = all[0][0];
  g.fillStyle = PENCIL;
  for (const s of all) for (let i = 1; i < s.length; i++) {
    if (left <= 0) return at;
    const [x0, y0] = s[i - 1], [x1, y1] = s[i], d = Math.hypot(x1 - x0, y1 - y0), n = Math.max(1, Math.ceil(Math.min(d, left)));
    for (let j = 0; j <= n; j++) { const t = Math.min(1, (j / n) * Math.min(1, left / d)); at = [x0 + (x1 - x0) * t, y0 + (y1 - y0) * t]; g.fillRect(Math.round(at[0]), Math.round(at[1] + ((i * 7 + j) % 9 ? 0 : 1)), (i + j) % 5 ? 1 : 2, 1); }
    left -= d;
  }
  return at;
}
const curve = (n: number, f: (t: number) => readonly [number, number]): Stroke => Array.from({ length: n + 1 }, (_, i) => f(i / n));

// How it started ------------------------------------------------------------------------------------------------------------------
const QUEUE = ['mayor', 'nan', 'hob', 'bram', 'dot', 'rivet', 'pip', 'ultraguy'];
export function beginning(art: Art): Picture[] {
  const night = room([3, 20], { list: true }), later = room([5, 4], { list: true }), him = sitter(), seat = chair(), sheet = paper(), long_ = paper(560), yellow = pencil(['#fff0a0', '#f4c838', '#d09020', '#8a5a18']), orange = pencil(['#ffd090', '#ff8c30', '#d8601c', '#8a3814']);
  const lamp = (g: Ctx, s: number, a = 1) => { const f = a * (0.94 + Math.sin(s * 9) * 0.02 + Math.sin(s * 23) * 0.015); glow(g, 190, 78, 120, '#c87830', f * 0.5); glow(g, 176, 104, 70, '#ffc870', f * 0.42); glow(g, 193, 74, 15, '#fff0c0', f); };
  const hill: Stroke[] = [
    curve(40, (t) => [20 + t * 280, 128 - Math.sin(t * Math.PI) * 46 - Math.sin(t * 9) * 2]), curve(24, (t) => [176 + t * 128, 118 - Math.sin(t * Math.PI * 0.9) * 34]),
    // The mill, and its wheel
    [[92, 88], [92, 58], [122, 58], [122, 84]], [[86, 60], [107, 42], [128, 60]], curve(22, (t) => [134 + Math.sin(t * 6.3) * 13, 78 - Math.cos(t * 6.3) * 13]), [[134, 65], [134, 91]], [[121, 78], [147, 78]], [[103, 86], [103, 74], [111, 74], [111, 86]],
    curve(20, (t) => [150 + Math.sin(t * 5) * 12 - t * 26, 84 + t * 80]), curve(20, (t) => [162 + Math.sin(t * 5) * 14 - t * 14, 84 + t * 80]),
    curve(18, (t) => [52 + Math.sin(t * 6.3) * 10, 34 - Math.cos(t * 6.3) * 10]), curve(20, (t) => [168 + Math.sin(t * 6.3) * 9 + t * 1, 36 - Math.cos(t * 6.3) * 4]), curve(20, (t) => [182 + Math.sin(t * 6.3) * 12, 32 - Math.cos(t * 6.3) * 6]),
    ...[[40, 112], [62, 101], [284, 108]].flatMap(([x, y]): Stroke[] => [[[x, y], [x, y - 12]], curve(16, (t) => [x + Math.sin(t * 6.3) * 9, y - 20 - Math.cos(t * 6.3) * 10])]),
  ], hat: Stroke[] = [[[212, 100], [252, 100]], [[219, 100], [219, 76], [245, 76], [245, 100]], [[219, 94], [245, 94]]];
  // What folds up, from the back
  const place = (season: Season) => {
    const far = layer((p) => { p.part((x, y) => y > 62 - Math.sin(x / 50) * 16 - Math.sin(x / 19 + 2) * 5, ['#b878a0', '#9a5c90', '#7c4880', '#5c3468'], { shade: 0.05 }); }), near = layer((p) => { p.part((x, y) => y > 84 - Math.sin(x / 64 + 1.6) * 20, ['#d8cc60', '#a8a848', '#7c8c40', '#566838'], { shade: 0.08, line: false }); const r = seeded(7); for (let i = 0; i < 260; i++) { const x = Math.floor(r() * W), y = 92 + Math.floor(r() * 86); p.px(x, y, ['#c8c058', '#66783a', '#e0a850'][i % 3], 1, 2); } p.part(poly([150, 132], [174, 132], [214, 180], [112, 180]), ['#f0d8a8', '#d8b480', '#c09868', '#987450'], { shade: 0.1, line: false }); });
    const trees = (n: number, y: number, seed: number) => layer((_, g) => { for (let i = 0; i < n; i++) { const t = tree(season, seed + i); t.to(g, Math.round((i + 0.5) * (W / n) - t.w / 2 + Math.sin(i * 9) * 8), y - t.h); } });
    const houses = layer((_, g) => {
      for (const [x, w, h, colour, roof, slat] of [[46, 56, 42, '#f4e4c8', '#b84838', '#8c2e30'], [130, 46, 50, '#e8ecd8', '#3a7a78', '#285a60'], [214, 62, 40, '#f8d8c0', '#6a4a88', '#4e3470']] as const) {
        const m = wall(4, 3, { wall: 'timber', colour, roof }, 2); g.imageSmoothingEnabled = false; g.drawImage(m.map, x, 130 - h, w, h); g.drawImage(m.glow, x, 130 - h, w, h);
        const p = new Pix(W, H); p.part(poly([x - 6, 131 - h], [x + 8, 108 - h], [x + w - 8, 108 - h], [x + w + 6, 131 - h]), [roof, roof, roof, '#3a2038']); for (let j = 0; j < 5; j++) p.px(x - 2 + j * 2, 127 - h - j * 4, slat, w + 4 - j * 4, 1); p.outline(); p.to(g, 0, 0);
      }
    });
    return [far, near, trees(6, 118, 30), houses, layer((_, g) => { for (const [x, seed] of [[6, 61], [314, 63]]) { const t = tree(season, seed); t.to(g, x - Math.round(t.w / 2), 184 - t.h); } })];
  };
  const fold = place('gold'), sky = layer((_, g) => { wash(g, 0, 0, W, 110, ['#3a3a78', '#6a4a90', '#b05c8c', '#f08868', '#ffc870']); wash(g, 0, 110, W, 70, ['#8a9a48', '#6a8040', '#4a6238']); });
  return [
    { text: 'THERE WAS A DESK, AND A LAMP, AND A CUP OF TEA.', secs: 5.4, draw: (g, s) => {
      const z = ease(s / 7) * 10; g.save(); g.translate(-z * 1.6, -z * 0.7); g.scale(1 + z / 100, 1 + z / 100); g.drawImage(night, 0, 0); lamp(g, s); steam(g, 94, 95, s); g.drawImage(seat, 0, 8); g.drawImage(him, 0, 6 + Math.round(Math.sin(s * 1.6) * 0.7)); g.restore();
    } },
    { text: 'SOMEBODY DREW A HILL. THEN A MILL. THEN A HAT, WITH A MAYOR UNDER IT.', secs: 7.6, draw: (g, s) => {
      g.drawImage(sheet, 0, 0);
      const a = Math.min(1, s / 4.6), b = (s - 4.7) / 0.8, at = b > 0 ? sketch(g, hat, b) : sketch(g, hill, a);
      if (b > 0) sketch(g, hill, 1);
      const up = (s - 5.6) / 0.5; if (up > 0) who(g, art, 'mayor', 's0', 232, 152, { pencil: true, size: 1.6, tall: spring(up) });
      const off = ease((s - 5.5) / 0.9) * 120; g.drawImage(yellow, Math.round(at[0] + off), Math.round(at[1] - 96 - off * 0.3 + (off ? 0 : Math.sin(s * 30))));
    } },
    { text: 'EVERYBODY HAD TO WAIT THEIR TURN. ONE OF THEM WAITED A BIT LONGER THAN MOST.', secs: 8.2, draw: (g, s) => {
      const pan = -Math.round(ease((s - 1) / 4.6) * 240); g.save(); g.translate(pan, 0); g.drawImage(long_, 0, 0);
      g.fillStyle = PENCIL; for (let x = 10; x < 552; x++) if (x % 17) g.fillRect(x, 138 + (x % 23 === 0 ? 1 : 0), 1, 1);
      QUEUE.forEach((id, i) => { const k = i === 7 ? 0 : ease((s - 0.5 - i * 0.62) / 0.6), x = 40 + i * 58; who(g, art, id, k >= 1 ? (Math.floor(s * 3 + i) % 6 ? 's0' : 'cheer') : i === 7 ? 'up' : 'e0', x, 138 - (k >= 1 && s - 1.1 - i * 0.62 < 0.4 ? Math.sin(((s - 1.1 - i * 0.62) / 0.4) * Math.PI) * 7 : 0), { done: k, size: 1.5, flip: i === 7 }); });
      // (There's somebody behind him. Hardly anybody notices)
      who(g, art, 'next_orange', 'idle0', 40 + 8 * 58, 138, { pencil: true, size: 1.5, alpha: 0.16 + 0.1 * ease((s - 5) / 2) });
      if (s > 5.6) { g.fillStyle = PENCIL; for (let i = 0; i < Math.min(3, Math.floor((s - 5.6) / 0.45) + 1); i++) g.fillRect(439 + i * 6, 72, 3, 3); }
      g.restore();
    } },
    { text: 'THEN IT WAS HIS GO.', secs: 5.2, draw: (g, s) => {
      g.drawImage(sheet, 0, 0);
      const k = ease((s - 0.5) / 2.2), done = s > 3;
      if (done) { const a = Math.min(1, (s - 3) * 2); for (let i = 0; i < 16; i++) { const t = (i / 16) * Math.PI * 2 + s * 0.25; g.fillStyle = i % 2 ? '#ffb84a' : '#ffe0a0'; g.globalAlpha = a * 0.75; g.beginPath(); g.moveTo(160, 96); g.lineTo(160 + Math.cos(t) * 300, 96 + Math.sin(t) * 300); g.lineTo(160 + Math.cos(t + 0.2) * 300, 96 + Math.sin(t + 0.2) * 300); g.fill(); } g.globalAlpha = 1; }
      who(g, art, 'ultraguy', done ? (Math.floor(s * 4) % 2 ? 'win' : 'win2') : 's0', 160, 164 - (done ? Math.abs(Math.sin((s - 3) * 5)) * 9 * Math.max(0, 1 - (s - 3) / 2) : 0), { done: k, size: 4 });
      if (!done) { const t = s * 11; g.drawImage(orange, Math.round(88 + k * 130 + Math.sin(t) * 9), Math.round(4 + Math.sin(t * 0.5) * 26 - ease((s - 2.6) / 0.4) * 150)); }
    } },
    { text: 'THE WORLD UNFOLDED. MOST OF IT, ANYWAY. THE GROUND WENT DEEP. THE PEOPLE STAYED FLAT. NOBODY MINDED VERY MUCH.', secs: 9, draw: (g, s) => {
      g.drawImage(sheet, 0, 0); g.globalAlpha = ease((s - 0.3) / 1.6); g.drawImage(sky, 0, 0); glow(g, 214, 76, 60, '#ffd890', 0.8); g.globalAlpha = 1;
      const foot = [122, 128, 120, 131, 180], drift = (s - 4) * 0.9;
      fold.forEach((c, i) => {
        const k = spring((s - 0.5 - i * 0.55) / 1.1); if (s < 0.5 + i * 0.55) return;
        const h = Math.round(H * k), x = Math.round(-drift * (i - 1.5) * 0.9);
        g.save(); g.translate(x, foot[i] * (1 - k)); g.drawImage(c, 0, 0, W, H, i ? 0 : -6, 0, i ? W : W + 12, h); g.restore();
        if (i === 3) ['mayor', 'nan', 'hob', 'rivet', 'ultraguy', 'pip', 'dot'].forEach((id, j) => { const t = (s - 3.2 - j * 0.16) / 0.7; if (t > 0) who(g, art, id, j === 4 ? 'cheer' : j % 3 ? 's0' : 'laugh', 52 + j * 36 + x, 152 + (j % 2) * 9, { tall: spring(t), size: 1.1 }); });
      });
      for (let i = 0; i < 14; i++) { const t = (s * 0.16 + i / 14) % 1; g.fillStyle = ['#ffd070', '#f09850', '#e87048'][i % 3]; g.fillRect(Math.round(((i * 53) % W) + Math.sin(t * 9 + i) * 12), Math.round(t * H), 2, 1); }
    } },
    { text: 'THEN, ONE TUESDAY, AT FOUR MINUTES PAST FIVE...', secs: 6.2, draw: (g, s) => {
      const on = s < 3.9 || (s > 4.05 && s < 4.25) ? 1 : 0.16, z = ease(s / 7) * 10; g.save(); g.translate(-z * 2.2, -z * 0.5); g.scale(1 + z / 100, 1 + z / 100);
      g.drawImage(later, 0, 0); lamp(g, s, on); steam(g, 94, 95, s); g.drawImage(seat, Math.round(Math.sin(s * 2.2) * 5 * Math.max(0, 1 - s / 4)), 8);
      // The pencil goes, last
      const t = Math.max(0, s - 1.6), x = Math.min(1, t / 1.5) * 44, y = Math.max(0, t - 1.5) ** 2 * 300; if (y < 90) { g.save(); g.translate(150 + x, 113 + y); g.rotate(t < 1.5 ? 0.1 : t * 4); g.fillStyle = K; g.fillRect(-9, -2, 18, 4); g.fillStyle = '#f4c838'; g.fillRect(-7, -1, 12, 2); g.fillStyle = '#f090a0'; g.fillRect(5, -1, 3, 2); g.fillStyle = '#f0cc98'; g.fillRect(-9, -1, 2, 2); g.restore(); }
      if (on < 1) { g.fillStyle = '#0a061870'; g.fillRect(-20, -20, 400, 240); }
      g.restore();
    } },
  ];
}
