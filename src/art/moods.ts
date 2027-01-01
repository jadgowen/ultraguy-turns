// How somebody's feeling, for the little picture of them when they're talking. Drawn the first time they open their mouth, and not before.
import { K, sheet, type Pix, type Sheet } from './pix';

export const MOODS = ['glad', 'worried', 'cross', 'shock', 'sad'] as const;
export type Mood = (typeof MOODS)[number];
/** What a picture gets told: how they feel, and whether their mouth's open just now. */
export interface Feeling { mood?: Mood; open?: boolean }
/** Every mood, mouth shut and mouth open: `calm0`, `calm1`, `glad0`... */
export function moodSheet(w: number, h: number, draw: (p: Pix, f: Feeling) => void, more?: { top: number; side: number }): Sheet {
  return sheet(w, h, Object.fromEntries([undefined, ...MOODS].flatMap((mood) => [false, true].map((open) => [`${mood ?? 'calm'}${+open}`, (p: Pix) => draw(p, { mood, open })]))), more);
}

const LIP = '#8a3a40', IN = '#5a1828', TEAR = '#a8e8ff';
/** Two dots for eyes, and whatever's going on round them. `a` and `b` are where the eyes are, `y` the top of them, `h` how tall, and the mouth's in the middle of `mx`. */
export function features(p: Pix, a: number, b: number, y: number, h: number, mx: number, my: number, { mood, open }: Feeling, ink = K): void {
  const brow = (out: number, mid: number, inn: number) => { for (const [x, s] of [[a, 1], [b, -1]]) p.px(x - s, y + out, ink).px(x, y + mid, ink).px(x + s, y + inn, ink); };
  const gap = (w: number, t = 2) => p.px(mx - w / 2, my, IN, w, t);
  if (mood === 'glad') {
    for (const x of [a, b]) p.px(x - 1, y + 1, ink).px(x, y, ink).px(x + 1, y + 1, ink);
    if (open) p.px(mx - 2, my - 1, LIP).px(mx + 2, my - 1, LIP).px(mx - 2, my, IN, 5, 1).px(mx - 1, my + 1, '#e86a70', 3, 1); else p.px(mx - 2, my - 1, LIP).px(mx + 2, my - 1, LIP).px(mx - 1, my, LIP, 3, 1);
  } else if (mood === 'shock') {
    for (const x of [a, b]) p.px(x - 1, y - 1, '#ffffff', 3, h + 1).px(x, y, ink, 1, h - 1);
    brow(-3, -4, -3);
    if (open) p.px(mx - 1, my - 1, IN, 3, 4); else p.px(mx - 1, my, IN, 2, 2);
  } else if (mood === 'cross') {
    for (const x of [a, b]) p.px(x, y, ink, 1, h);
    brow(-2, -1, 0);
    if (open) { gap(4); p.px(mx - 2, my, '#ffffff', 4, 1); } else p.px(mx - 2, my + 1, LIP).px(mx - 1, my, LIP, 3, 1).px(mx + 2, my + 1, LIP);
  } else if (mood === 'worried') {
    for (const x of [a, b]) p.px(x, y, ink, 1, h);
    brow(-1, -2, -3);
    if (open) gap(2); else p.px(mx - 2, my, LIP).px(mx - 1, my + 1, LIP).px(mx, my, LIP).px(mx + 1, my + 1, LIP);
  } else if (mood === 'sad') {
    for (const x of [a, b]) p.px(x - 1, y + 1, ink, 3, 1).px(x, y + 2, ink);
    brow(0, -1, -2);
    p.px(b + 1, y + 3, TEAR, 1, 2, true);
    if (open) gap(2, 1); else p.px(mx - 2, my + 1, LIP).px(mx - 1, my, LIP, 3, 1).px(mx + 2, my + 1, LIP);
  } else {
    for (const x of [a, b]) p.px(x, y, ink, 1, h);
    if (open) gap(3); else p.px(mx - 1, my, LIP, 2, 1);
  }
}
/** The same again, in lights, on a dark screen: PIP and STILE. */
export function lights(p: Pix, a: number, b: number, y: number, mx: number, my: number, { mood, open }: Feeling, c: string): void {
  const dot = (x: number, yy: number, w = 1, h = 1, k = c) => p.px(x, yy, k, w, h, true);
  if (mood === 'glad') { for (const x of [a, b]) { dot(x - 1, y + 2); dot(x, y + 1, 2); dot(x + 2, y + 2); } dot(mx - 2, my); dot(mx + 2, my); dot(mx - 1, my + 1, 3); if (open) dot(mx - 1, my, 3); }
  else if (mood === 'shock') { for (const x of [a, b]) { dot(x - 1, y - 1, 4, 5); p.px(x, y + 1, '#12302f', 2, 2); } dot(mx - 1, my, 2, open ? 3 : 2); }
  else if (mood === 'cross') { for (const [x, s] of [[a, 1], [b, -1]]) { dot(x, y + 1, 2, 2); dot(s > 0 ? x - 1 : x + 2, y - 1); dot(s > 0 ? x : x + 1, y); } dot(mx - 1, my + 1, 3, 1); if (open) dot(mx - 1, my, 3); else { dot(mx - 2, my + 2); dot(mx + 2, my + 2); } }
  else if (mood === 'worried') { for (const [x, s] of [[a, 1], [b, -1]]) { dot(x, y + 1, 2, 2); dot(s > 0 ? x + 1 : x, y - 1); dot(s > 0 ? x : x + 1, y); } if (open) dot(mx - 1, my, 2, 2); else { dot(mx - 2, my + 1); dot(mx - 1, my); dot(mx, my + 1); dot(mx + 1, my); } }
  else if (mood === 'sad') { for (const x of [a, b]) { dot(x - 1, y + 1, 4, 1); dot(x, y + 2, 2, 1); } dot(b + 2, y + 3, 1, 2, TEAR); dot(mx - 1, my, 3); if (!open) { dot(mx - 2, my + 1); dot(mx + 2, my + 1); } }
  else { for (const x of [a, b]) dot(x, y, 2, 3); if (open) dot(mx - 1, my, 3, 2); else dot(mx - 1, my, 2); }
}
