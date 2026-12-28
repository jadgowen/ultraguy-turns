// What grows, in the places where it isn't trees: books, front doors, umbrellas, filing. A big one (72 by 88) and a small one (48 by 32) of
// each, a few different ways round, all stood on the bottom middle the same as a tree.
import { K, Pix, and, box, cap, ell, not, poly, seeded, type Ramp } from './pix';
import type { Grove } from './scenery';

const COLOURS: Ramp[] = [['#ff9a88', '#d0483c', '#98303a', '#5c1c30'], ['#a0ccf8', '#4c84cc', '#33589a', '#223864'], ['#a8e0a0', '#4c9a5c', '#326c4a', '#1e4438'], ['#ffe49a', '#e0a83c', '#a87428', '#68441e'], ['#d4b0f0', '#8a5cb8', '#5f3e8a', '#3a285a'], ['#a8ece4', '#3ca09c', '#2a7078', '#1c4450']];
const WOOD: Ramp = ['#d8a878', '#a07048', '#6e4632', '#422822'], IRON: Ramp = ['#d0d6e4', '#8c94ac', '#5c647e', '#363c54'], PAPER: Ramp = ['#ffffff', '#f4ecd8', '#d8ccb0', '#a8987c'], BLACK: Ramp = ['#7a7c98', '#44465e', '#2c2c42', '#1a1828'], GOLD: Ramp = ['#fff4b0', '#f0c050', '#b8842c', '#70481c'], HEDGE: Ramp = ['#c4e488', '#6ca04c', '#437440', '#284a34'], CARD: Ramp = ['#f4dcb0', '#d0a878', '#a07c54', '#6c5038'];
type Paint = (p: Pix, r: () => number, big: boolean, n: number) => void;
const some = <T>(r: () => number, of: readonly T[]): T => of[Math.floor(r() * of.length)];

const PAINT: Record<Grove, Paint> = {
  // Plugs, on the end of a great deal of flex
  leads: (p, r, big) => {
    const w = p.w, h = p.h, flex = (c: Ramp, x: number, top: number, loops: number) => { let a = x, b = h - 2; for (let i = 1; i <= loops * 6; i++) { const t = i / (loops * 6), u = x + Math.sin(t * loops * 3.1 + x) * (big ? 13 : 9) * (1 - t * 0.6), v = h - 2 - t * (h - top); p.part(cap(a, b, u, v, big ? 2.3 : 1.8), c); a = u; b = v; } return a; };
    const all = [BLACK, PAPER, COLOURS[0], COLOURS[1], COLOURS[3], BLACK], n = big ? 3 : 2;
    for (let i = 0; i < n; i++) {
      const c = some(r, all), top = big ? 18 + i * 13 + r() * 6 : 13 + i * 3, x = flex(c, w * (0.28 + (i / Math.max(1, n - 1)) * 0.44), top, big ? 2.2 : 1.2), s = big ? 1 : 0.66;
      for (const d of [-4, 4]) p.part(box(x + d * s - 1.2, top - 17 * s, x + d * s + 1.2, top - 8 * s, 0), GOLD);
      p.part(box(x - 8 * s, top - 11 * s, x + 8 * s, top + 3 * s, 3), c).px(x - 5 * s, top - 7 * s, c[0], 3 * s, 2);
    }
    if (big) p.part(cap(12, h - 3, w - 13, h - 3, 2.4), all[0]);
  },
  // Spines out, some of them leaning on each other
  books: (p, r, big) => {
    if (!big) { let y = p.h; for (let i = 0; i < 3; i++) { const c = some(r, COLOURS), t = 7 + r() * 2.4, a = 4 + r() * 6, b = p.w - 4 - r() * 6; p.part(box(a, y - t, b, y, 1), c).px(a + 4, y - t + 2, GOLD[1], 1, t - 4).px(b - 6, y - t + 2, GOLD[1], 1, t - 4).px(a + 8, y - t / 2 - 1, GOLD[0], (b - a) * 0.4, 1); y -= t; } return; }
    let x = 3;
    for (let i = 0; x < p.w - 12; i++) {
      const w = 9 + r() * 7, h = 54 + r() * 30, c = some(r, COLOURS), lean = i > 0 && r() < 0.28 ? -5 : 0, top = p.h - h;
      p.part(poly([x + lean, top], [x + w + lean, top], [x + w, p.h], [x, p.h]), c);
      for (const y of [top + 6, top + 9, p.h - 12, p.h - 9]) p.px(x + lean * ((p.h - y) / h) + 1.5, y, GOLD[1], w - 3, 1);
      for (let k = 0; k < 4; k++) p.px(x + lean * 0.6 + w / 2 - 1, top + 16 + k * 6, r() < 0.8 ? GOLD[0] : c[0], 2, 4);
      x += w + (lean ? 1 : 0.4);
    }
  },
  // Letterbox, knocker, step
  doors: (p, r, big, seed) => {
    const c = COLOURS[seed % 6], w = big ? 34 : 24, h = big ? 74 + r() * 10 : 9, x = p.w / 2 - w / 2, y = p.h - h;
    if (!big) { p.part(box(x, p.h - 8, x + w, p.h, 1), CARD); for (let i = 0; i < 3; i++) p.px(x + 5 + i * 5, p.h - 5, CARD[3], 4, 1); const g = some(r, [0, 1]); p.part(box(g ? x - 7 : x + w, p.h - 13, g ? x - 1 : x + w + 6, p.h, 2), PAPER).part(box(g ? x - 6 : x + w + 1, p.h - 17, g ? x - 2 : x + w + 5, p.h - 12, 1), COLOURS[1]); p.part(ell(p.w / 2, p.h - 12, 8, 5), HEDGE); return; }
    p.part(box(x - 5, y - 4, x + w + 5, p.h, 1), PAPER).part(box(x, y, x + w, p.h - 3, 1), c).part(box(x - 8, p.h - 5, x + w + 8, p.h, 0), IRON);
    for (const [a, b, q, z] of [[4, 24, 12, 18], [w - 16, 24, 12, 18], [4, 52, 12, h - 60], [w - 16, 52, 12, h - 60]]) p.px(x + a, y + b, c[3], q, 1).px(x + a, y + b, c[3], 1, z).px(x + a, y + b + z, c[0], q, 1).px(x + a + q, y + b, c[0], 1, z + 1);
    p.part(and(ell(p.w / 2, y + 17, 13, 12), box(0, 0, 99, y + 17, 0)), GOLD, { glow: true }); for (const d of [-7, 0, 7]) p.px(p.w / 2 + d - 0.5, y + 6, PAPER[1], 1, 11);
    p.part(box(p.w / 2 - 6, y + 46, p.w / 2 + 6, y + 49, 0), GOLD).px(p.w / 2 - 4, y + 47, K, 8, 1).part(not(ell(p.w / 2, y + 27, 3.4), ell(p.w / 2, y + 27, 1.6)), GOLD).part(ell(x + w - 4, y + 48, 1.8), GOLD);
    const n = 1 + Math.floor(r() * 9); p.px(p.w / 2 - 2, y + 20, GOLD[0], 1, 3).px(p.w / 2 + 1, y + 20, GOLD[0], 1, n % 2 ? 3 : 2);
  },
  // Somebody's been round all of them with a box of baubles
  tinsel: (p, r, big) => {
    const G: Ramp = ['#d8f4e8', '#4c9a80', '#2a6860', '#183e48'], S: Ramp = ['#ffffff', '#eef6ff', '#bcd2ee', '#86a4cc'], cx = p.w / 2;
    if (!big) { const c = some(r, COLOURS), d = some(r, COLOURS); p.part(box(6, 14, 25, p.h, 1), c).part(box(14, 14, 17, p.h, 0), GOLD).part(ell(12, 12, 4, 2.6), GOLD).part(ell(19, 12, 4, 2.6), GOLD).part(box(26, 19, 42, p.h, 1), d).part(box(26, 24, 42, 27, 0), PAPER).part(ell(34, 17.6, 3, 2.2), PAPER); return; }
    p.part(box(cx - 4, 74, cx + 4, p.h, 0), WOOD);
    for (let i = 0; i < 4; i++) { const y = 80 - i * 17, w = 31 - i * 6.4; p.part(poly([cx, y - 32], [cx + w, y - 2], [cx + w * 0.5, y], [cx, y - 3], [cx - w * 0.5, y], [cx - w, y - 2]), G); p.part(poly([cx, y - 32], [cx + w * 0.44, y - 18], [cx + 3, y - 20], [cx - w * 0.42, y - 17]), S, { line: false }); for (let k = 0; k <= 12; k++) p.px(cx - w * 0.78 + k * w * 0.13, y - 6 + Math.sin((k / 12) * 3.14) * 3, GOLD[k % 2], 2, 1); }
    for (let i = 0; i < 13; i++) { const y = 26 + r() * 50, w = ((y - 14) / 70) * 24, x = cx + (r() - 0.5) * 2 * w; p.part(ell(x, y, 2.3), COLOURS[Math.floor(r() * 5)], { glow: r() < 0.6 }); }
    p.part(poly([cx, 2], [cx + 2.4, 8], [cx + 8, 8.6], [cx + 3.6, 12], [cx + 5, 18], [cx, 14.6], [cx - 5, 18], [cx - 3.6, 12], [cx - 8, 8.6], [cx - 2.4, 8]), GOLD, { glow: true });
  },
  // Up, mostly. One's gone inside out
  brollies: (p, r, big, seed) => {
    const c = [BLACK, COLOURS[0], COLOURS[4], COLOURS[1], COLOURS[3], BLACK, COLOURS[5], COLOURS[0], COLOURS[3], COLOURS[2]][seed % 10], cx = p.w / 2, H = p.h, out = big && seed === 2, R = big ? 32 : 21, y = big ? 34 : 19;
    p.part(cap(cx, 6, cx, H - (big ? 6 : 1), big ? 1.6 : 1.2), IRON); if (big) p.part(not(ell(cx + 5, H - 6, 6, 6), (a, b) => ell(cx + 5, H - 6, 2.8, 2.8)(a, b) || b < H - 6), WOOD);
    const d = some(r, COLOURS), ribs = [-1, -0.62, -0.2, 0.2, 0.62, 1];
    if (out) { p.part(poly([cx, y + 12], [cx - R, 8], [cx - R * 0.5, 14], [cx - 6, 6], [cx + 6, 13], [cx + R * 0.6, 5], [cx + R, 12]), c); for (const k of ribs) p.line(cx, y + 10, cx + k * R * 0.92, 11, K); return; }
    const dome = and(ell(cx, y, R, big ? 28 : 15), (_x, b) => b < y);
    p.part(dome, c);
    for (let i = 0; i < 5; i++) { const a = cx + ribs[i] * R, b = cx + ribs[i + 1] * R; p.part(not(and(dome, box(a, 0, b, y, 0)), box(0, -9, 0, -9)), i % 2 && r() < 0.6 ? d : c, { line: false }); p.part(and(ell((a + b) / 2, y, (b - a) / 2, 4), box(0, y - 1, 99, y + 5, 0)), i % 2 ? c : [c[1], c[2], c[2], c[3]]); }
    for (const k of ribs.slice(1, 5)) for (let t = 0; t < 1; t += 0.05) p.px(cx + k * R * Math.sin(t * 1.57), y - (big ? 28 : 15) * Math.cos(t * 1.57), c[3]);
    p.px(cx - 1, big ? 2 : 1, IRON[0], 2, 5);
  },
  // It was a long wait, and they'd got shears
  topiary: (p, r, big, seed) => {
    const cx = p.w / 2, H = p.h, fuzz = (): void => { for (let i = 0; i < p.w * 4; i++) { const x = Math.floor(r() * p.w), y = Math.floor(r() * H), c = p.c[y * p.w + x]; if (c === HEDGE[1] || c === HEDGE[2]) p.px(x, y, c === HEDGE[1] ? HEDGE[0] : HEDGE[1], 2, 1); } };
    if (!big) { p.part(box(3, 10, p.w - 3, H, 4), HEDGE); fuzz(); for (let i = 0; i < 5; i++) p.px(7 + r() * 32, 14 + r() * 12, some(r, ['#ffffff', '#ffb0c8', '#ffe070']), 2, 2); return; }
    const kind = seed % 4; p.part(box(cx - 15, H - 13, cx + 15, H, 2), CARD);
    if (kind === 0) p.part(ell(cx, 64, 15, 17), HEDGE).part(ell(cx, 36, 11, 11), HEDGE).part(ell(cx, 19, 7.4, 7.4), HEDGE).part(box(cx - 11, 24, cx + 11, 28, 1), HEDGE).part(box(cx - 7, 9, cx + 7, 25, 1), HEDGE);
    else if (kind === 1) p.part(ell(cx, 58, 17, 20), HEDGE).part(ell(cx + 1, 30, 11, 12), HEDGE).part(cap(cx + 15, 52, cx + 24, 34, 3.6), HEDGE).part(cap(cx - 14, 54, cx - 21, 66, 3.6), HEDGE);
    else if (kind === 2) p.part(ell(cx - 2, 60, 21, 15), HEDGE).part(cap(cx + 12, 52, cx + 13, 24, 6), HEDGE).part(ell(cx + 14, 21, 9, 8), HEDGE).part(poly([cx + 20, 17], [cx + 32, 21], [cx + 20, 25]), HEDGE).part(poly([cx - 20, 54], [cx - 32, 42], [cx - 15, 48]), HEDGE);
    else { for (let i = 0; i < 4; i++) p.part(ell(cx + Math.sin(i * 1.7) * 3, 66 - i * 16, 17 - i * 3.2, 11 - i), HEDGE); }
    fuzz();
  },
  // Cabinets, and what didn't fit in the cabinets
  files: (p, r, big) => {
    const H = p.h, stack = (x: number, w: number, h: number) => { for (let y = 0; y < h; y += 2.6) p.part(box(x + (r() - 0.5) * 4, H - y - 3.4, x + w + (r() - 0.5) * 4, H - y, 0), r() < 0.12 ? some(r, COLOURS) : r() < 0.3 ? CARD : PAPER, { line: false }); };
    if (!big) { stack(6, 17, 12 + r() * 9); stack(25, 17, 7 + r() * 15); return; }
    const c = some(r, [IRON, IRON, ['#c8d8b8', '#8a9c78', '#5e7058', '#38463c'] as Ramp, CARD]), x = 14 + r() * 6, w = 30, top = 24 + r() * 12;
    p.part(box(x, top, x + w, H, 0), c);
    for (let i = 0; i < 4; i++) { const y = top + 3 + (i * (H - top - 3)) / 4, h = (H - top) / 4 - 4, open = r() < 0.3; if (open) { for (let k = 0; k < 5; k++) p.px(x + 3 + k * 5, y - 5 + (k % 2) * 2, k % 2 ? PAPER[1] : CARD[1], 4, 8); } p.part(box(x + 2 - (open ? 2 : 0), y, x + w - 2 + (open ? 2 : 0), y + h, 0), c).px(x + w / 2 - 5, y + 2, PAPER[1], 10, 4).px(x + w / 2 - 4, y + h - 4, c[3], 8, 2); }
    for (let y = top - 1; y > top - 14; y -= 2.6) p.part(box(x + 3 + r() * 3, y - 3, x + w - 5 + r() * 4, y, 0), r() < 0.2 ? some(r, COLOURS) : PAPER, { line: false });
    for (let y = 0; y < 34; y += 2.6) p.part(box(x + w + 1 + r() * 2, H - y - 3.4, x + w + 19 + r() * 3, H - y, 0), r() < 0.16 ? some(r, COLOURS) : PAPER, { line: false });
  },
  // In biro, and gone over
  sums: (p, r, big, seed) => {
    const BLUE: Ramp = ['#a4b8f8', '#4a60c4', '#33449a', '#202c68'], RED: Ramp = ['#ffa898', '#d8483c', '#9c2c34', '#5c1a28'], c = seed === 3 || seed === 8 ? RED : BLUE, S = big ? 1 : 0.42, w = big ? 5.2 : 2.4, ox = p.w / 2 - 20 * S, oy = p.h - 80 * S, ln = (...q: number[]) => { for (let i = 0; i + 3 < q.length; i += 2) p.part(cap(ox + q[i] * S, oy + q[i + 1] * S, ox + q[i + 2] * S, oy + q[i + 3] * S, w), c); }, ring = (x: number, y: number, a: number, b: number) => { p.part(not(ell(ox + x * S, oy + y * S, a * S + w / 2, b * S + w / 2), ell(ox + x * S, oy + y * S, a * S - w, b * S - w)), c); };
    const n = [2, 6, 3, 7, 4, 8, 1, 7, 5, 0][seed % 10];
    if (n === 0) ln(8, 22, 22, 8, 22, 74); else if (n === 1) ln(6, 20, 14, 9, 28, 10, 34, 22, 28, 38, 6, 74, 36, 74); else if (n === 2) ln(6, 12, 34, 12, 18, 36, 32, 44, 34, 60, 22, 74, 6, 68);
    else if (n === 3) ln(28, 74, 28, 8, 4, 54, 38, 54); else if (n === 4) { ring(20, 56, 15, 17); ln(6, 50, 12, 24, 28, 6); } else if (n === 5) ln(4, 10, 36, 10, 16, 74); else if (n === 6) { ring(20, 24, 13, 14); ring(20, 57, 16, 17); }
    else if (n === 7) { ln(20, 28, 20, 74); ln(-2, 51, 42, 51); } else { ln(-2, 40, 42, 40); ln(-2, 62, 42, 62); }
  },
};
export function grove(kind: Grove, big: boolean, seed: number): Pix {
  const p = big ? new Pix(72, 88) : new Pix(48, 32);
  PAINT[kind](p, seeded(seed * 29 + (big ? 11 : 4)), big, seed);
  return p.outline(kind === 'sums' ? '#1c2454' : K);
}
/** And what grows round the bottom of it: light to dark. */
export const LITTER: Partial<Record<Grove, Ramp>> = { leads: ['#a8a0b4', '#746c84', '#544c64', '#3a3448'], books: ['#fff4d8', '#d8c49c', '#a88c68', '#745c48'], brollies: ['#a0d0e8', '#4a8098', '#2c5870', '#18384c'], files: ['#ffffff', '#dcd8cc', '#a8a4a4', '#747084'] };
