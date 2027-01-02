// What's in the wood. Facing right, as everybody is; two frames of standing about, one of having a go, and one of being hit.
import type { FoeId } from '../game/data';
import { person, tick } from './cast';
import { features, moodSheet } from './moods';
import { HANDS, K, Pix, and, box, cap, ell, not, poly, seeded, sheet, type Ramp, type Sheet } from './pix';

const MOSS: Ramp = ['#d8f08a', '#8cc84a', '#4e8c38', '#2a5a34'], STONE: Ramp = ['#d0d4d8', '#9aa0a8', '#6a7080', '#454a5e'], BARK: Ramp = ['#d8a878', '#a87048', '#74462e', '#46281e'];
const PAPER: Ramp = ['#ffffff', '#f6efdc', '#d8c8a8', '#a08c78'], CLOAK: Ramp = ['#b088e0', '#7a50b8', '#4c2f86', '#2e1c58'], BRASS: Ramp = ['#fff0b0', '#f0c050', '#b88028', '#74481c'], IRON: Ramp = ['#a8b0c8', '#6a7290', '#444a68', '#282c46'];
const EYE: Ramp = ['#fff8c0', '#ffe14a', '#ffc040', '#ff9a20'], FLAME: Ramp = ['#ffffff', '#fff1a0', '#ffb040', '#ff7a20'], REDS: Ramp = ['#ffb0a0', '#e8505a', '#b02838', '#701828'];

type D = (p: Pix, pose: string, y: number) => void;
/** Draws back (`wind`), goes (`attack`), and gets its balance again (`after`). Anything that only knows about `attack` still leans the right way for the others. */
const POSES = ['idle0', 'idle1', 'wind', 'attack', 'after', 'hurt'] as const;
/** `side`: room to do it in. */
const acted = (w: number, h: number, d: D, line = true): Sheet => {
  const side = Math.ceil(w * 0.1) + 1;
  return { ...sheet(w, h, Object.fromEntries(POSES.map((pose) => [pose, (p: Pix) => {
    d(p, pose, pose === 'idle1' ? 1 : 0);
    if (pose === 'wind') p.lean(-w * 0.1, Math.round(h * 0.07)); else if (pose === 'attack') p.lean(w * 0.05); else if (pose === 'after') p.lean(w * 0.09, Math.round(h * 0.04)); else if (pose === 'hurt') p.lean(-w * 0.06);
    if (line) p.outline();
  }])), { side }), airy: side };
};
const foe = (w: number, h: number, d: D) => (): Sheet => acted(w, h, d);

const touter = (coat: Ramp, hat: boolean) => foe(40, 52, (p, pose, y0) => {
  const y = y0 + 8, x = pose === 'attack' ? 3 : pose === 'hurt' ? -2 : 0;
  p.part(ell(14, 49, 4, 2.6), BARK).part(ell(24, 49, 4, 2.6), BARK);
  p.part(poly([5 + x, 48], [10 + x, 18 + y], [26 + x, 18 + y], [32 + x, 48]), coat);
  // The bag
  p.part(box(3 + x, 26 + y, 13 + x, 37 + y, 2), BARK).px(6 + x, 30 + y, '#f0c050', 3, 3);
  p.part(poly([6 + x, 21 + y], [12 + x, 3 + y], [20 + x, 1 + y], [30 + x, 12 + y], [29 + x, 22 + y]), coat).part(ell(21 + x, 15 + y, 7.4, 6.8), ['#1c1230', '#140c24', '#100a1e', '#100a1e']);
  if (hat) p.part(box(11 + x, -6 + y, 25 + x, 5 + y, 1), IRON).part(box(7 + x, 4 + y, 30 + x, 7 + y, 1), IRON).px(11 + x, 1 + y, '#e8505a', 15, 2).part(poly([20 + x, -3 + y], [27 + x, -7 + y], [28 + x, -2 + y], [21 + x, 2 + y]), PAPER);
  if (pose === 'hurt') p.px(17 + x, 15 + y, '#ffc040', 3, 1, true).px(24 + x, 15 + y, '#ffc040', 3, 1, true);
  else p.part(ell(18.5 + x, 14.5 + y, 2.2, 2.6), EYE, { glow: true, line: false }).part(ell(25 + x, 14.5 + y, 2, 2.4), EYE, { glow: true, line: false });
  // Tickets, all of them for later
  const hx = pose === 'attack' ? 35 : 32, hy = pose === 'attack' ? 22 : 27;
  for (let i = 0; i < 3; i++) p.part(poly([hx - 3 + i * 2, hy + y], [hx - 4 + i * 4, hy - 9 + y + i], [hx + i * 4, hy - 9 + y + i], [hx + i * 2, hy + 1 + y]), i % 2 ? PAPER : ['#ffe0a0', '#ffc860', '#e09830', '#a86820']);
  p.part(cap(26 + x, 25 + y, hx - 1, hy + 1 + y, 3, 2.2), coat).part(ell(hx, hy + 1 + y, 2.2), BARK);
});

/** Somebody to practise on. It's a sack, on a stick. RIVET did the face. */
export const dummy = foe(40, 52, (p, pose, y) => {
  const x = pose === 'hurt' ? -4 : 0, b = y * 0.5, STRAW: Ramp = ['#fff0b0', '#e8c868', '#b89040', '#785820'], SACK: Ramp = ['#f0dcb0', '#d0b080', '#987850', '#604828'];
  p.part(ell(20, 48, 9, 2.8), BARK).part(cap(20, 47, 20 + x * 0.4, 28, 2, 2), BARK).part(cap(5 + x, 25 + b, 35 + x, 23 + b, 1.8, 1.8), BARK);
  for (const [hx, hy] of [[4, 25], [36, 23]]) p.part(ell(hx + x, hy + b, 3, 3.4), STRAW);
  p.part(ell(20 + x * 0.8, 30 + b, 9.4, 11), SACK).part(ell(21 + x * 0.8, 30 + b, 6, 6.6), PAPER, { line: false }).part(ell(21 + x * 0.8, 30 + b, 4, 4.4), REDS, { line: false }).part(ell(21 + x * 0.8, 30 + b, 1.8, 2), PAPER, { line: false });
  p.part(ell(20 + x * 1.3, 12 + b, 8, 7.6), SACK).part(cap(13 + x, 19 + b, 27 + x, 19 + b, 1.4, 1.4), REDS);
  p.part(poly([16 + x * 1.3, 6 + b], [14 + x * 1.3, 1 + b], [20 + x * 1.3, 4 + b], [25 + x * 1.3, 0 + b], [24 + x * 1.3, 6 + b]), STRAW);
  const ex = Math.round(20 + x * 1.3), ey = Math.round(11 + b);
  if (pose === 'hurt') p.px(ex, ey, K, 3, 1).px(ex + 5, ey, K, 2, 1).px(ex + 2, ey + 4, K, 3, 2); else p.px(ex, ey - 1, K, 2, 3).px(ex + 5, ey - 1, K, 2, 3).px(ex + 1, ey + 4, K, 4, 1).px(ex, ey + 3, K).px(ex + 5, ey + 3, K);
});

const FEATHER: Ramp = ['#ffffff', '#f2f4fa', '#c2ccdc', '#8492ac'], WING: Ramp = ['#c8d2e2', '#8c9ab4', '#5c6a88', '#3a4460'], BEAK: Ramp = ['#fff0a0', '#ffc840', '#f09028', '#a8541c'];
const SEA: Ramp = ['#a0f0f0', '#48b8c8', '#2a7c98', '#1c4a68'], RUST: Ramp = ['#ffc090', '#e07840', '#a84a2c', '#66281e'], BOOTH: Ramp = ['#ff9a8a', '#e0383c', '#a82030', '#641420'], SNOW: Ramp = ['#ffffff', '#f0f6ff', '#c4d8f0', '#8aa4cc'], COPPER: Ramp = ['#ffe0c0', '#f0a068', '#b8683c', '#743a24'], HIDE: Ramp = ['#e8b888', '#b07040', '#784426', '#482616'];
const INK: Ramp = ['#9a90ff', '#4a3ec0', '#2a2080', '#181050'], PINK: Ramp = ['#ffe0ea', '#ffb0c8', '#e07898', '#a84a70'], SHEET: Ramp = ['#ffffff', '#fbfaff', '#e4e4f4', '#b8bad4'], DARK: Ramp = ['#241830', '#1c1228', '#140c20', '#140c20'];
const LEAD = '#6a74a0';
const eyes = (p: Pix, pose: string, a: number, b: number, y: number, r = 2): void => { if (pose === 'hurt') p.px(a - 2, y, K, 4, 1).px(b - 2, y, K, 4, 1); else p.part(ell(a, y, r, r * 1.2), EYE, { glow: true }).part(ell(b, y, r * 0.9, r * 1.15), EYE, { glow: true }); };
/** Three goes round with a pencil, never quite in the same place. */
const sketch = (p: Pix, pts: readonly (readonly [number, number])[], seed: number, c = LEAD, n = 3, wob = 1.6): void => { const r = seeded(seed), j = () => (r() - 0.5) * wob * 2; for (let k = 0; k < n; k++) for (let i = 0; i + 1 < pts.length; i++) p.line(pts[i][0] + j(), pts[i][1] + j(), pts[i + 1][0] + j(), pts[i + 1][1] + j(), k ? c : '#8f98c0'); };
const ring = (cx: number, cy: number, rx: number, ry = rx, n = 14): [number, number][] => Array.from({ length: n + 1 }, (_, i) => [cx + Math.cos((i / n) * 6.283) * rx, cy + Math.sin((i / n) * 6.283) * ry]);
/** Close to, when it's talking. There's not much of it, and all of it's listening. */
const nextFace = (fill?: Ramp): Sheet => moodSheet(30, 30, (p, feel) => {
  p.part(poly([10, 24], [20, 24], [22, 30], [8, 30]), fill ?? SHEET, { line: false }).part(ell(15, 14, 11.4, 11), fill ?? SHEET, { line: false });
  if (fill) p.outline(); else { p.line(15, 0, 15, 3, '#b8c4f0').line(0, 14, 3, 14, '#b8c4f0').line(27, 14, 29, 14, '#b8c4f0'); sketch(p, ring(15, 14, 11.4, 11), 9, LEAD, 2, 0.8); sketch(p, [[10, 24], [8, 30]], 4, LEAD, 1, 0.4); sketch(p, [[20, 24], [22, 30]], 5, LEAD, 1, 0.4); }
  features(p, 12, 19, 11, 4, 16, 20, feel);
});
/** NEXT. A head, two hands, some guide lines. `fill`: what colour it got to be, in the end. */
const nextArt = (fill?: Ramp): (() => Sheet) => () => {
  const d = (p: Pix, pose: string, y0: number) => {
    const x = pose === 'attack' ? 4 : pose === 'hurt' ? -3 : 0, y = y0 + 2, s = pose === 'idle1' ? 2 : 1, body: [number, number][] = [[24 + x, 38 + y], [44 + x, 38 + y], [50 + x, 82], [18 + x, 82], [24 + x, 38 + y]];
    if (fill) p.part(poly(...body.slice(0, 4)), fill).part(ell(34 + x, 23 + y, 17, 17), fill);
    else { p.part(poly(...body.slice(0, 4)), SHEET, { line: false }).part(ell(34 + x, 23 + y, 17, 17), SHEET, { line: false }); }
    if (!fill) { p.line(34 + x, 1, 34 + x, 86, '#b8c4f0').line(10 + x, 23 + y, 58 + x, 23 + y, '#b8c4f0').line(14, 82, 54, 82, '#b8c4f0'); }
    sketch(p, body, 3 + s, fill ? K : LEAD, fill ? 1 : 3, fill ? 0.5 : 1.6); sketch(p, ring(34 + x, 23 + y, 17), 8 + s, fill ? K : LEAD, fill ? 1 : 3, fill ? 0.4 : 1.5);
    // The hands were the first thing they got right
    for (const [hx, hy] of pose === 'attack' ? [[62, 40], [58, 58]] : pose === 'wind' ? [[6, 24], [60, 20]]: pose === 'hurt' ? [[8, 34], [56, 34]] : [[10, 60 + y0], [56, 60 + y0]]) { p.part(ell(hx, hy, 6, 5.4), fill ?? SHEET, { line: false }); sketch(p, ring(hx, hy, 6, 5.4, 9), hx + s, fill ? K : LEAD, fill ? 1 : 2, 0.7); for (let i = 0; i < 3; i++) p.line(hx - 3 + i * 3, hy + 1, hx - 3 + i * 3, hy + 5, fill ? K : LEAD); }
    if (pose === 'hurt') p.px(36 + x, 22 + y, K, 5, 1).px(45 + x, 22 + y, K, 4, 1); else p.part(ell(38 + x, 22 + y, 2.4, 3.6), [K, K, K, K], { flat: true }).part(ell(47 + x, 22 + y, 2.2, 3.4), [K, K, K, K], { flat: true }).px(38 + x, 19 + y, '#ffffff', 1, 2, true).px(47 + x, 19 + y, '#ffffff', 1, 2, true);
    if (fill) p.line(39 + x, 30 + y, 42 + x, 32 + y, K).line(42 + x, 32 + y, 46 + x, 30 + y, K); else p.px(41 + x, 31 + y, LEAD, 3, 1);
  };
  return { ...acted(70, 90, d, !!fill), moods: () => nextFace(fill) };
};

/** NEXT, once it's been finished, from every side. (It'd been on tiptoe) Nobody's rubbed the guide lines out at the back. */
export const nextDone = (fill: Ramp): (() => Sheet) => () => ({ ...person(30, 34, (p, { dir, step, pose, blink, feel }) => {
  const sat = pose === 'sit' || pose === 'down', y = sat ? 5 : pose === 'idle1' || pose === 'laugh2' || step % 2 ? 1 : 0, l = step === 1 ? 1 : 0, r = step === 3 ? 1 : 0, side = dir === 'e', sway = side ? 0 : r - l, act = HANDS[pose ?? ''];
  const hand = (x: number, yy: number) => p.part(ell(x, yy, 2.6, 2.4), fill), foot = (x: number, yy: number) => p.part(ell(x, yy, 2.6, 1.7), fill);
  // Whichever foot's going, and the hand that's behind
  if (sat) { foot(10, 32); foot(20, 32); } else if (side) { const d = (l - r) * 4; foot(13 - d, 32 - r * 1.5); foot(17 + d, 32 - l * 1.5); } else { foot(11.5, 32 - l * 2); foot(18.5, 32 - r * 2); }
  if (side && !act && pose !== 'hug') hand(pose === 'up' ? 8 : 18 - (l - r) * 5, 23.5 + y);
  p.part(poly([11 + sway, 18 + y], [19 + sway, 18 + y], [22, 31], [8, 31]), fill).part(ell(15 + sway, 11 + y, 8.6, 8.2), fill);
  if (act) for (const s of [-1, 1]) hand(15 + s * (10.5 + act[0]), 18 + y + act[1]);
  else if (pose === 'hug') { hand(24, 21 + y); hand(27, 23.5 + y); }
  else if (pose === 'point' || pose === 'attack' || pose === 'swing') hand(28, 19 + y);
  else if (pose === 'win' || pose === 'win2' || pose === 'cast' || pose === 'cast2') hand(24, 11 + y);
  else if (side) hand(13 + (l - r) * 5, 24.5 + y);
  else { hand(4.5 + sway, 24 + y - r * 2); hand(25.5 + sway, 24 + y - l * 2); }
  if (dir === 'n') { p.line(15 + sway, 4 + y, 15 + sway, 17 + y, fill[2]).line(8 + sway, 11 + y, 22 + sway, 11 + y, fill[2]); p.outline(); return; }
  const a = (side ? 15 : 12) + sway, b = (side ? 20 : 18) + sway;
  if (feel) features(p, a, b, 8 + y, 3, 15 + sway, 16 + y, feel);
  else if (pose === 'hurt' || pose === 'down' || blink) p.px(a, 11 + y, K, 2, 1).px(b, 11 + y, K, 2, 1).px(a + 2, 16 + y, K, 3, 1);
  else { const up = pose === 'up' ? 2 : 0; p.px(a, 9 + y - up, K, 2, 4).px(b, 9 + y - up, K, 2, 4).px(a, 9 + y - up, '#ffffff', 1, 1, true).px(b, 9 + y - up, '#ffffff', 1, 1, true); const m = side ? 16 : 13 + sway; p.px(m, 15 + y, K).px(m + 1, 16 + y, K, side ? 2 : 4, 1).px(m + (side ? 3 : 5), 15 + y, K); }
  p.outline();
}), moods: () => nextFace(fill) });

const BLOT: Ramp = ['#8a90d0', '#34386a', '#1e2040', '#10122a'], WAX: Ramp = ['#ffc0b0', '#e04850', '#a82440', '#64142c'], RIB: Ramp = ['#d8c8ff', '#8c70e0', '#5c44a8', '#382870'];
/** What it says. It's said four for years; then it's five; and in the end there's nobody waiting at all. */
const boards = (n9: '4' | '5' | '0') => foe(108, 96, (p, pose, y) => {
    const x = pose === 'attack' ? 4 : pose === 'hurt' ? -3 : 0, B: Ramp = ['#7a86b0', '#48527c', '#2f3658', '#1c2038'], a = pose === 'attack';
    // Two chains it used to hang from, and a stand it didn't use to need
    p.line(30 + x, 0, 28 + x, 14 + y, '#8a8fa8').line(80 + x, 0, 82 + x, 14 + y, '#8a8fa8').part(box(48, 74, 62, 90, 1), IRON).part(box(32, 88, 78, 95, 2), IRON);
    p.part(box(8 + x, 12 + y, 102 + x, 78 + y, 4), B).part(box(12 + x, 16 + y, 98 + x, 34 + y, 2), DARK).part(box(26 + x, 38 + y, 84 + x, 73 + y, 2), DARK);
    // NOW SERVING, in bulbs, and behind that, looking out
    const w = '#ffd8a0'; for (let i = 0; i < 11; i++) if (i !== 3) p.px(18 + i * 7 + x, 18 + y, w, 4, 1, true).px(18 + i * 7 + x, 18 + y, w, 1, 4, true).px(20 + i * 7 + x, 20 + y, w, 2, 1, true);
    if (pose === 'hurt') p.px(30 + x, 29 + y, '#ff9a5a', 14, 2, true).px(66 + x, 29 + y, '#ff9a5a', 14, 2, true); else for (const e of [37, 73]) p.part(ell(e + x, 28 + y, 8, 4.6), FLAME, { glow: true }).part(ell(e + 2 + x, 28 + y, 2.4, 3.4), DARK, { line: false });
    // The number. A four, or everything at once
    const n = '#ff5a3a', seg = (dx: number, on: string) => { const g = [[0, 0, 14, 4], [0, 0, 4, 14], [10, 0, 4, 14], [0, 12, 14, 4], [0, 12, 4, 15], [10, 12, 4, 15], [0, 23, 14, 4]]; [...on].forEach((c) => { const [q, b, ww, h] = g[+c]; p.px(dx + q + x, 42 + b + y, n, ww, h, true); }); };
    if (a) { seg(29, '0123456'); seg(48, '0123456'); seg(67, '0123456'); } else { seg(29, pose === 'hurt' ? '3' : '012456'); seg(48, pose === 'hurt' ? '3' : '012456'); seg(67, pose === 'hurt' ? '3' : { 4: '1235', 5: '01356', 0: '012456' }[n9]); }
    // A loudspeaker each side, for arms
    for (const s of [-1, 1]) { const cx = 55 + s * 48 + x, up = a ? -8 : 0; p.part(cap(55 + s * 44 + x, 52 + y, cx, 58 + y + up, 3), IRON).part(poly([cx - s * 3, 54 + y + up], [cx - s * 3, 64 + y + up], [cx + s * 6, 70 + y + up], [cx + s * 6, 47 + y + up]), BRASS); }
    p.part(ell(55 + x, 9 + y, 6, 5), REDS, { glow: a });
});
/** (`guy` is ULTRAGUY, gone over in biro: he's in cast.ts, and main.ts puts him in.) */
export const FOE_ART: Record<Exclude<FoeId, 'guy'> | 'board5' | 'board0', () => Sheet> = {
  // Hardly ever
  badpenny: foe(50, 54, (p, pose, y) => {
    const x = pose === 'attack' ? 4 : pose === 'hurt' ? -3 : 0, cx = 25 + x, cy = 24 + y;
    p.part(cap(19 + x * 0.5, 44, 17, 51, 2, 2.2), COPPER).part(cap(31 + x * 0.5, 44, 33, 51, 2, 2.2), COPPER);
    p.part(ell(cx, cy, 21, 21), COPPER).part(ell(cx, cy, 17.5, 17.5), ['#f8c088', '#d8844c', '#985030', '#5c2c1c']);
    // It says 1. It's got a face as well, so there's not much room for it
    p.px(cx - 1, cy + 6, '#5c2c1c', 2, 7).px(cx - 3, cy + 7, '#5c2c1c', 2, 1).px(cx - 3, cy + 13, '#5c2c1c', 6, 1);
    for (let i = 0; i < 16; i++) { const a = (i / 16) * 6.283; p.px(Math.round(cx + Math.cos(a) * 19), Math.round(cy + Math.sin(a) * 19), '#ffe8c8'); }
    p.line(cx - 10, cy - 10, cx - 3, cy - 6, K).line(cx + 3, cy - 6, cx + 11, cy - 11, K);
    if (pose === 'hurt') p.px(cx - 8, cy - 2, K, 5, 1).px(cx + 4, cy - 2, K, 5, 1); else { p.part(ell(cx - 5, cy - 2, 2.8, 3.2), EYE, { glow: true }).part(ell(cx + 6, cy - 2, 2.8, 3.2), EYE, { glow: true }); p.px(cx - 4, cy - 2, K, 2, 2).px(cx + 7, cy - 2, K, 2, 2); }
    p.part(cap(cx - 19, cy + 6, cx - 23, cy + (pose === 'attack' ? 0 : 13), 2, 2.4), COPPER).part(cap(cx + 19, cy + 6, cx + (pose === 'attack' ? 24 : 22), cy + (pose === 'attack' ? 2 : 13), 2, 2.4), COPPER);
  }),
  bluemoon: foe(64, 64, (p, pose, y) => {
    const x = pose === 'attack' ? 4 : pose === 'hurt' ? -3 : 0, MOON: Ramp = ['#e8f8ff', '#8cc8ff', '#4a80e0', '#2a4498'], cx = 30 + x, cy = 31 + y;
    p.part(and(ell(cx, cy, 26, 27), not(ell(cx + 17, cy - 3, 21, 22), ell(0, 0, 0.1))), MOON);
    // The craters. It's a bit self-conscious about them
    for (const [a, b, r] of [[-14, -10, 3], [-19, 4, 2.2], [-11, 14, 3.4], [-3, 21, 2]]) p.part(ell(cx + a, cy + b, r, r * 0.8), ['#6aa0f0', '#4a80e0', '#2a4498', '#1c2c68'], { line: false });
    // A long chin, and a long face
    p.part(poly([cx - 6, cy - 2], [cx + 5, cy + 3], [cx - 5, cy + 7]), MOON, { glow: true });
    if (pose === 'hurt') p.px(cx - 12, cy - 4, K, 6, 1); else p.part(ell(cx - 9, cy - 4, 2.6, 3.4), [K, K, K, K], { flat: true }).px(cx - 9, cy - 6, '#ffffff', 1, 2, true);
    p.line(cx - 14, cy - 11, cx - 6, cy - 9, K).line(cx - 11, cy + 13, cx - 5, cy + 11, K).line(cx - 5, cy + 11, cx, cy + 14, K);
    // It's brought its own stars
    for (const [a, b] of pose === 'idle1' ? [[50, 12], [58, 40], [46, 54]] : [[52, 14], [56, 38], [48, 52]]) p.px(a, b, '#ffffff', 1, 3, true).px(a - 1, b + 1, '#ffffff', 3, 1, true);
  }),
  leapday: foe(52, 60, (p, pose, y) => {
    const x = pose === 'attack' ? 4 : pose === 'hurt' ? -3 : 0, up = pose === 'attack' ? 6 : pose === 'idle1' ? 2 : 0;
    p.part(cap(18 + x, 46 - up, 14 + x, 57 - up * 0.5, 2, 2.4), IRON).part(cap(33 + x, 46 - up, 38 + x, 57 - up * 0.5, 2, 2.4), IRON);
    // One page, off a calendar, with a red top, and the corner turned up
    p.part(poly([8 + x, 8 + y - up], [44 + x, 6 + y - up], [45 + x, 40 + y - up], [38 + x, 48 + y - up], [9 + x, 49 + y - up]), PAPER).part(poly([45 + x, 40 + y - up], [38 + x, 48 + y - up], [37 + x, 40 + y - up]), ['#e8d8b8', '#c8b490', '#a08c78', '#786450']);
    p.part(poly([8 + x, 8 + y - up], [44 + x, 6 + y - up], [44 + x, 17 + y - up], [8 + x, 19 + y - up]), REDS);
    for (const h of [15, 26, 37]) p.part(cap(h + x, 3 + y - up, h + x, 10 + y - up, 1.6), IRON);
    // 29
    const n = '#701828', oy = 34 + y - up; p.px(17 + x, oy, n, 7, 2).px(22 + x, oy, n, 2, 6).px(17 + x, oy + 5, n, 7, 2).px(17 + x, oy + 5, n, 2, 6).px(17 + x, oy + 10, n, 7, 2).px(27 + x, oy, n, 7, 2).px(27 + x, oy, n, 2, 7).px(32 + x, oy, n, 2, 12).px(27 + x, oy + 5, n, 7, 2);
    if (pose === 'hurt') p.px(16 + x, 26 + y - up, K, 6, 1).px(30 + x, 26 + y - up, K, 6, 1); else p.part(ell(19 + x, 26 + y - up, 3, 3.6), EYE, { glow: true }).part(ell(33 + x, 26 + y - up, 3, 3.6), EYE, { glow: true }).px(20 + x, 25 + y - up, K, 2, 3).px(34 + x, 25 + y - up, K, 2, 3);
    p.part(cap(8 + x, 28 + y - up, 3 + x, (pose === 'attack' ? 16 : 34) + y, 1.8, 2.2), IRON).part(cap(45 + x, 28 + y - up, 49 + x, (pose === 'attack' ? 16 : 34) + y, 1.8, 2.2), IRON);
  }),
  biscuit: foe(66, 50, (p, pose, y) => {
    const x = pose === 'attack' ? 4 : pose === 'hurt' ? -3 : 0, BISC: Ramp = ['#ffe8b8', '#e8b468', '#b47838', '#744820'], cy = 24 + y - (pose === 'attack' ? 3 : 0);
    // On a plate, on its own. There's a doily
    p.part(ell(33, 43, 31, 6), SHEET).part(ell(33, 41.5, 23, 4), PAPER).part(ell(33, 41, 14, 2.6), SHEET, { line: false });
    for (let i = 0; i < 12; i++) { const a = (i / 12) * 6.283; p.part(ell(33 + x + Math.cos(a) * 19, cy + Math.sin(a) * 15, 4, 4), BISC); }
    p.part(ell(33 + x, cy, 19.5, 16), BISC, { line: false });
    for (const [a, b] of [[-13, -7], [0, -11], [12, -8], [-15, 4], [15, 4], [-8, 10], [8, 11], [0, 12]]) p.px(33 + x + a, cy + b, '#744820', 2, 2);
    // Sugar
    for (const [a, b] of [[-10, -11], [7, -12], [-17, -2], [16, -3], [-3, 9], [11, 8]]) p.px(33 + x + a, cy + b, '#ffffff', 1, 1, true);
    if (pose === 'hurt') p.px(24 + x, cy - 2, K, 6, 1).px(37 + x, cy - 2, K, 6, 1); else p.part(ell(27 + x, cy - 2, 2.8, 3.8), [K, K, K, K], { flat: true }).part(ell(40 + x, cy - 2, 2.8, 3.8), [K, K, K, K], { flat: true }).px(27 + x, cy - 4, '#ffffff', 1, 2, true).px(40 + x, cy - 4, '#ffffff', 1, 2, true);
    if (pose === 'attack') p.part(ell(34 + x, cy + 6, 4, 3), DARK, { line: false }); else p.line(30 + x, cy + 5, 33 + x, cy + 7, K).line(33 + x, cy + 7, 37 + x, cy + 5, K);
    p.px(22 + x, cy + 3, '#f08870', 3, 2).px(43 + x, cy + 3, '#f08870', 3, 2);
  }),
  othersock: foe(54, 62, (p, pose, y) => {
    const x = pose === 'attack' ? 5 : pose === 'hurt' ? -3 : 0, SOCK: Ramp = ['#ffd0e0', '#f07898', '#b84868', '#702840'], STRIPE: Ramp = ['#fff8e0', '#ffe0a0', '#e0a850', '#986828'];
    p.part(poly([12 + x, 6 + y], [31 + x, 4 + y], [32 + x, 32 + y], [46 + x, 40 + y], [49 + x, 50 + y], [42 + x, 56 + y], [24 + x, 53 + y], [13 + x, 40 + y]), SOCK);
    p.part(ell(43 + x, 48 + y, 7, 7), STRIPE).part(ell(18 + x, 44 + y, 6, 6), STRIPE).part(box(10 + x, 2 + y, 33 + x, 11 + y, 3), STRIPE);
    for (let i = 0; i < 6; i++) p.px(13 + i * 3 + x, 3 + y, '#e0a850', 1, 7);
    for (const b of [16, 30]) p.part(poly([12 + x, b + y], [32 + x, b - 1 + y], [32 + x, b + 3 + y], [12 + x, b + 4 + y]), STRIPE, { line: false });
    if (pose === 'hurt') p.px(16 + x, 23 + y, K, 5, 1).px(25 + x, 23 + y, K, 5, 1); else p.part(ell(18 + x, 23 + y, 2.8, 3.4), EYE, { glow: true }).part(ell(27 + x, 23 + y, 2.8, 3.4), EYE, { glow: true }).px(19 + x, 23 + y, K, 2, 2).px(28 + x, 23 + y, K, 2, 2);
    // Darned, more than once
    p.line(34 + x, 42 + y, 38 + x, 46 + y, K).line(38 + x, 42 + y, 34 + x, 46 + y, K).line(30 + x, 47 + y, 33 + x, 50 + y, K).line(33 + x, 47 + y, 30 + x, 50 + y, K);
    if (pose === 'attack') for (const [a, b] of [[48, 20], [44, 12], [51, 30]]) p.line(a - 4, b, a, b - 3, '#fff080', true).line(a, b - 3, a - 1, b + 2, '#fff080', true).line(a - 1, b + 2, a + 3, b - 1, '#fff080', true);
  }),
  emptytill: foe(82, 76, (p, pose, y) => {
    const x = pose === 'attack' ? 4 : pose === 'hurt' ? -3 : 0, DESK: Ramp = ['#b8e0d8', '#68a8a0', '#3c7470', '#204444'];
    p.part(box(6, 48, 76, 73, 3), DESK).part(box(3, 44, 79, 52, 2), IRON).part(box(8, 45, 52, 48, 0.5), DARK, { line: false });
    // The till, with its drawer in or out
    p.part(box(38 + x, 24 + y, 70 + x, 45, 3), STONE).part(box(35 + x, 36, (pose === 'attack' ? 80 : 72) + x, 44, 1.5), IRON);
    if (pose === 'attack') for (let i = 0; i < 4; i++) p.part(ell(72 + i * 2 + x, 34 - i * 5, 2, 2), BRASS, { glow: true });
    p.part(box(42 + x, 12 + y, 68 + x, 26 + y, 2), DARK);
    if (pose === 'hurt') p.px(46 + x, 19 + y, '#ff6a5a', 6, 1, true).px(58 + x, 19 + y, '#ff6a5a', 6, 1, true); else p.px(47 + x, 16 + y, '#70ffb0', 3, 5, true).px(60 + x, 16 + y, '#70ffb0', 3, 5, true).px(52 + x, 22 + y, '#70ffb0', 7, 1, true);
    for (let i = 0; i < 9; i++) p.px(43 + (i % 3) * 5 + x, 29 + Math.floor(i / 3) * 2 + y * 0, i === 4 ? '#e8505a' : '#f6efdc', 3, 1);
    // A light on a pole, and it's GREEN. Nobody can believe it
    p.part(box(16, 14 + y, 19, 46, 0.5), IRON).part(box(8, 2 + y, 28, 16 + y, 3), ['#d0ffc0', '#60d870', '#30a050', '#186038'], { glow: pose !== 'hurt' }).px(17, 5 + y, '#ffffff', 2, 8, true).px(15, 6 + y, '#ffffff', 2, 1, true);
    p.part(box(24, 40, 32, 45, 1), REDS);
  }),
  // One more in every chapter
  fingerpost: foe(84, 92, (p, pose, y) => {
    const x = pose === 'attack' ? 5 : pose === 'hurt' ? -4 : 0, t = pose === 'attack' ? 5 : pose === 'wind' ? -4 : y;
    p.part(ell(42, 88, 17, 4), MOSS).part(box(37 + x * 0.4, 12 + y, 47 + x * 0.4, 88, 2), BARK);
    // A board for every way there is, and nothing on any of them
    const board = (cy: number, dir: number, len: number, tilt: number) => { const a = 42 + x * 0.6 - dir * 6, b = a + dir * len; p.part(poly([a, cy - 5 + y], [b, cy - 5 + tilt + y], [b + dir * 7, cy + tilt + y], [b, cy + 5 + tilt + y], [a, cy + 5 + y]), PAPER).line(a + dir * 5, cy + 1 + y, b - dir * 4, cy + 1 + tilt + y, '#d8c8a8'); };
    board(22, 1, 28, t); board(36, -1, 30, -t); board(62, 1, 24, -t); board(73, -1, 21, t);
    p.part(ell(42 + x, 49 + y, 12, 9), BARK); eyes(p, pose, 38 + x, 47 + x, 48 + y, 3.4); p.px(39 + x, 55 + y, K, 7, pose === 'attack' ? 3 : 1);
    p.part(poly([33 + x * 0.4, 13 + y], [42 + x * 0.4, 3 + y], [51 + x * 0.4, 13 + y]), REDS);
  }),
  fret: foe(96, 78, (p, pose, y) => {
    // It's got hold of its own face
    const x = pose === 'attack' ? 6 : pose === 'hurt' ? -4 : 0, FOG: Ramp = ['#ffffff', '#dce6f4', '#a8b8d4', '#7888ac'];
    for (const [a, b, r] of [[16, 56, 13], [80, 55, 13], [30, 64, 12], [64, 65, 13], [47, 67, 11], [22, 38, 14], [74, 36, 14]]) p.part(ell(a + x * 0.5, b + y * (a % 2 ? 1 : -1), r * 1.2, r), FOG);
    p.part(ell(48 + x, 36 + y, 27, 26), FOG).part(ell(36 + x, 15 + y, 11, 8), FOG).part(ell(56 + x, 13 + y, 12, 9), FOG);
    if (pose === 'hurt') p.px(35 + x, 33 + y, K, 8, 2).px(53 + x, 33 + y, K, 8, 2); else for (const e of [39, 57]) p.part(ell(e + x, 34 + y, 6, 7), SHEET).part(ell(e + x + 1, 36 + y, 2.4, 3), DARK, { line: false });
    p.line(31 + x, 25 + y, 41 + x, 21 + y, '#5a6a90').line(55 + x, 21 + y, 65 + x, 25 + y, '#5a6a90').part(ell(48 + x, 50 + y, pose === 'attack' ? 7 : 4, pose === 'attack' ? 6 : 3), DARK);
    p.part(cap(25 + x, 58 + y, 39 + x, 51 + y, 5, 4), FOG).part(cap(71 + x, 58 + y, 57 + x, 51 + y, 5, 4), FOG);
  }),
  leaves: foe(104, 78, (p, pose, y) => {
    const x = pose === 'attack' ? 5 : pose === 'hurt' ? -4 : 0, r = seeded(17), C: Ramp[] = [['#ffd890', '#f0a040', '#b86a28', '#74401c'], ['#ffb890', '#e06a38', '#a84428', '#6a281c'], ['#fff0a0', '#e8c840', '#a88828', '#6a541c'], BARK];
    p.part(poly([4, 74], [22 + x, 36 + y], [44 + x, 14 + y], [62 + x, 13 + y], [84 + x, 38 + y], [100, 74]), C[3]);
    for (let i = 0; i < 74; i++) { const v = r(), u = (r() - 0.5) * (0.26 + v * 0.74), a = 52 + u * 90 + x * (1 - v), b = 14 + v * 58 + y * (1 - v), s = 4 + r() * 3; p.part(poly([a - s, b], [a, b - s * 0.7], [a + s, b], [a, b + s * 0.7]), C[i % 3], { line: i % 2 === 0 }); }
    p.part(ell(43 + x, 38 + y, 8, 9), DARK).part(ell(62 + x, 38 + y, 8, 9), DARK); eyes(p, pose, 44 + x, 63 + x, 39 + y, 3.6);
    p.part(poly([38 + x, 54 + y], [68 + x, 52 + y], [62 + x, (pose === 'attack' ? 68 : 60) + y], [44 + x, (pose === 'attack' ? 68 : 60) + y]), DARK);
    // Somebody'd started raking it up
    const [hx, hy] = pose === 'attack' ? [100, 40] : pose === 'wind' ? [80, 5] : [92, 12]; p.part(cap(74, 70, hx, hy, 1.6), BRASS).part(box(hx - 9, hy - 3, hx + 5, hy, 1), IRON); for (let i = 0; i < 4; i++) p.px(hx - 8 + i * 4, hy, '#a8b0c8', 1, 5);
  }),
  writersblock: foe(92, 84, (p, pose, y) => {
    const x = pose === 'attack' ? 5 : pose === 'hurt' ? -4 : 0, sq = pose === 'attack' ? 3 : pose === 'wind' ? -2 : 0;
    // It's a block. There's a go at the first line on every side of it
    p.part(poly([8 + x, 22 + y + sq], [22 + x, 8 + y + sq], [88 + x, 8 + y + sq], [76 + x, 22 + y + sq]), SHEET).part(poly([76 + x, 22 + y + sq], [88 + x, 8 + y + sq], [88, 66], [76, 82]), STONE).part(box(8 + x * 0.6, 22 + y + sq, 76 + x * 0.6, 82, 2), SHEET);
    for (let i = 0; i < 5; i++) { p.line(15 + x, 62 + i * 4, 40 + ((i * 13) % 26) + x, 62 + i * 4, '#8f98c0'); p.line(14 + x, 60 + i * 4, 44 + ((i * 13) % 26) + x, 64 + i * 4, '#e8505a'); }
    p.part(ell(30 + x, 39 + y + sq, 8, 7), PAPER).part(ell(55 + x, 39 + y + sq, 8, 7), PAPER); if (pose === 'hurt') p.px(26 + x, 39 + y, K, 9, 2).px(51 + x, 39 + y, K, 9, 2); else p.part(ell(32 + x, 41 + y + sq, 3), DARK).part(ell(57 + x, 41 + y + sq, 3), DARK);
    p.part(box(21 + x, 30 + y + sq, 39 + x, 35 + y + sq, 1), INK).part(box(46 + x, 30 + y + sq, 64 + x, 35 + y + sq, 1), INK).px(34 + x, 53 + y + sq, K, 18, 2);
    // And a pencil behind its ear. It hasn't got an ear
    p.part(cap(66 + x, 12 + y, 88 + x, 28 + y, 2.4), BRASS).part(ell(65 + x, 11 + y, 3), PINK);
  }),
  spiderplant: foe(104, 92, (p, pose, y) => {
    const x = pose === 'attack' ? 4 : pose === 'hurt' ? -4 : 0, G: Ramp = ['#e8ffb0', '#98cc58', '#4e8c3c', '#285830'], a = pose === 'attack';
    // Every leaf with a stripe, and going brown at the ends
    for (const [ex, ey, m] of [[4, 40, -30], [14, 18, -20], [34, 4, -8], [70, 3, 8], [90, 16, 20], [101, 38, 30], [22, 58, -26], [84, 58, 26]]) { const mx = 52 + m + x, my = ey - 6 + y, tx = ex + (a ? Math.sign(ex - 52) * 2 : 0), ty = ey + y * (ex % 3 ? 1 : -1) + (a ? 8 : pose === 'wind' ? -7 : 0); p.part(cap(52 + x, 58, mx, my, 5, 4), G).part(cap(mx, my, tx, ty, 4, 1.4), G).line(52 + x, 57, mx, my, '#f4ffd8').line(mx, my, tx, ty, '#f4ffd8').part(ell(tx, ty, 2), BARK, { line: false }); }
    p.part(ell(52 + x, 48 + y * 0.5, 15, 13), G); eyes(p, pose, 47 + x, 59 + x, 46 + y * 0.5, 4); p.part(poly([43 + x, 54], [62 + x, 53], [57 + x, a ? 62 : 58], [48 + x, a ? 62 : 58]), DARK);
    p.part(poly([30, 62], [74, 62], [68, 89], [36, 89]), RUST).part(box(27, 58, 77, 66, 2), RUST).px(40, 74, '#fff0d8', 22, 8).px(42, 77, '#a84a2c', 17, 1);
    // Eleven little ones. They've got its eyes
    for (const [bx, by] of [[12, 70], [92, 72]]) { p.line(bx < 50 ? 30 : 74, 50, bx, by - 8, '#98cc58'); for (const q of [-6, 0, 6]) p.part(cap(bx, by, bx + q, by - 6, 1.8, 1), G); p.part(ell(bx, by + y, 5, 4), G); if (pose !== 'hurt') p.px(bx - 2, by - 1 + y, '#ffe14a', 2, 2, true).px(bx + 2, by - 1 + y, '#ffe14a', 2, 2, true); }
  }),
  chainletter: foe(94, 84, (p, pose, y) => {
    const x = pose === 'attack' ? 6 : pose === 'hurt' ? -4 : 0, a = pose === 'attack';
    // A letter, and what it's been dragging about
    for (let i = 0; i < 8; i++) { const cx = 10 + i * 10.5, cy = 72 + Math.sin(i * 1.1 + y) * 5; p.part(ell(cx, cy, 6.4, 4), IRON).part(ell(cx, cy, 3, 1.6), DARK, { line: false }); }
    p.part(poly([16 + x, 16 + y], [76 + x, 10 + y], [80 + x, 60 + y * 0.5], [20 + x, 66 + y * 0.5]), PAPER).part(poly([16 + x, 16 + y], [76 + x, 10 + y], [48 + x, (a ? 26 : 36) + y]), ['#fffaf0', '#f0e4cc', '#cbb894', '#948068']);
    eyes(p, pose, 38 + x, 58 + x, 42 + y, 4.2); p.line(31 + x, 36 + y, 43 + x, 39 + y, K).line(53 + x, 39 + y, 65 + x, 34 + y, K).part(poly([36 + x, 51 + y], [62 + x, 49 + y], [58 + x, (a ? 62 : 55) + y], [40 + x, (a ? 63 : 56) + y]), DARK);
    for (let i = 0; i < 5; i++) p.px(39 + i * 5 + x, 51 + y, '#ffffff', 2, 3);
    p.part(ell(48 + x, (a ? 24 : 33) + y, 6), REDS).px(22 + x, 59 + y * 0.5, '#b02838', 12, 2);
    for (const [ax, ay, bx, by] of [[18, 40, pose === 'wind' ? 8 : 5, a ? 46 : pose === 'wind' ? 15 : 52], [80, 36, a ? 94 : pose === 'wind' ? 84 : 89, a ? 42 : pose === 'wind' ? 12 : 50]]) { for (let i = 0; i < 4; i++) p.part(ell(ax + x + ((bx - ax) * i) / 3, ay + y + ((by - ay) * i) / 3, 3.6, 3), IRON); }
  }),
  // ODD JOBS
  bigmarrow: foe(112, 74, (p, pose, y) => {
    const x = pose === 'attack' ? 7 : pose === 'hurt' ? -5 : 0, a = pose === 'attack', G: Ramp = ['#d0f090', '#78b848', '#3f8038', '#1f4c30'];
    p.part(ell(54 + x, 42 + y, 48, 27), G);
    for (const [ry, c] of [[8, '#a8dc68'], [17, '#2c6434'], [23, '#a8dc68']] as const) for (const s of [-1, 1]) p.line(12 + x, 42 + y + s * ry * 0.45, 34 + x, 42 + y + s * ry, c).line(34 + x, 42 + y + s * ry, 74 + x, 42 + y + s * ry, c).line(74 + x, 42 + y + s * ry, 96 + x, 42 + y + s * ry * 0.45, c);
    // The stalk, and what it got given
    p.part(cap(8 + x, 40 + y, 2, 28 + y, 4, 3), BARK).part(ell(28 + x, 30 + y, 8), ['#c0dcff', '#5a90e0', '#3460a8', '#1c3868']).part(ell(28 + x, 30 + y, 4), PAPER).part(poly([23 + x, 36 + y], [27 + x, 37 + y], [23 + x, 48 + y], [19 + x, 45 + y]), ['#c0dcff', '#5a90e0', '#3460a8', '#1c3868']).part(poly([29 + x, 37 + y], [33 + x, 36 + y], [37 + x, 45 + y], [33 + x, 48 + y]), ['#c0dcff', '#5a90e0', '#3460a8', '#1c3868']).px(27 + x, 28 + y, K, 2, 5);
    eyes(p, pose, 66 + x, 85 + x, 35 + y, 5); p.part(cap(58 + x, 24 + y, 70 + x, 29 + y, 1.6), G).part(cap(93 + x, 24 + y, 81 + x, 29 + y, 1.6), G);
    p.part(poly([60 + x, 48 + y], [92 + x, 47 + y], [86 + x, (a ? 63 : 55) + y], [66 + x, (a ? 64 : 56) + y]), DARK); for (let i = 0; i < 6; i++) p.px(63 + i * 5 + x, 48 + y, '#fff8d8', 3, 2);
  }),
  gotaway: foe(120, 84, (p, pose, y) => {
    const x = pose === 'attack' ? 7 : pose === 'hurt' ? -5 : 0, a = pose === 'attack', F: Ramp = ['#e8fbff', '#98d0e0', '#5088a8', '#284c70'];
    // A bit of sea, for it to be in
    p.part(poly([22 + x, 40 + y], [2, 20 + y], [8, 44 + y], [2, 66 + y]), F).part(poly([44 + x, 20 + y], [56 + x, 2 + y], [76 + x, 16 + y]), F).part(ell(64 + x, 42 + y, 46, 25), F);
    p.part(ell(64 + x, 55 + y, 38, 11), PAPER, { line: false });
    for (let r = 0; r < 3; r++) for (let i = 0; i < 5; i++) p.line(32 + i * 9 + (r % 2) * 4 + x, 30 + r * 8 + y, 35 + i * 9 + (r % 2) * 4 + x, 34 + r * 8 + y, '#5088a8').line(35 + i * 9 + (r % 2) * 4 + x, 34 + r * 8 + y, 32 + i * 9 + (r % 2) * 4 + x, 38 + r * 8 + y, '#5088a8');
    if (pose === 'hurt') p.px(85 + x, 32 + y, K, 9, 2); else p.part(ell(89 + x, 33 + y, 8), PAPER).part(ell(91 + x, 34 + y, 4), DARK).px(92 + x, 32 + y, '#ffffff', 2, 2, true);
    p.part(poly([92 + x, 49 + y], [111 + x, 44 + y], [108 + x, (a ? 62 : 53) + y], [94 + x, (a ? 64 : 55) + y]), DARK).part(poly([62 + x, 48 + y], [50 + x, 60 + y], [66 + x, 60 + y]), F);
    // It's still got the hook
    p.line(110 + x, 46 + y, 117, 40 + y, '#d8dce8').line(117, 40 + y, 117, 30 + y, '#d8dce8').line(117, 30 + y, 113, 27 + y, '#d8dce8');
    for (let i = 0; i < 7; i++) p.part(ell(10 + i * 17, 78 + ((i + y) % 2) * 2, 11, 6), SEA);
  }),
  revolving: foe(84, 104, (p, pose, y) => {
    const x = pose === 'attack' ? 4 : pose === 'hurt' ? -4 : 0, a = pose === 'attack', t = a ? 9 : y * 4, G: Ramp = ['#e0f8ff', '#90c8dc', '#5890b0', '#34607c'];
    p.part(box(4 + x, 92, 80 + x, 101, 3), IRON).part(ell(42 + x, 93, 36, 5), BRASS);
    p.part(box(12 + x, 18, 72 + x, 92, 2), G).part(box(6 + x, 4 + y, 78 + x, 20 + y, 4), BRASS).part(box(14 + x, 8 + y, 70 + x, 16 + y, 1), DARK);
    for (const [i, c] of [...'HOTEL'].entries()) { void c; p.px(20 + i * 10 + x, 10 + y, '#ffe890', 6, 4, true); }
    // Four doors, on a stick, and always a different one of them's coming at you
    for (const s of [-1, 1]) p.part(poly([42 + x, 22], [42 + s * (26 - t) + x, 24], [42 + s * (26 - t) + x, 90], [42 + x, 91]), ['#c8f0ff', '#78b8d0', '#4880a0', '#2c5870']).part(cap(42 + s * (20 - t) + x, 54, 42 + s * (20 - t) + x, 66, 1.8), BRASS);
    p.part(box(39 + x, 20, 45 + x, 92, 1), BRASS);
    eyes(p, pose, 30 + x, 54 + x, 40 + y, 5); p.part(poly([26 + x, 70], [58 + x, 70], [53 + x, a ? 86 : 78], [31 + x, a ? 86 : 78]), DARK); for (let i = 0; i < 5; i++) p.px(29 + i * 6 + x, 70, '#ffffff', 3, 2);
  }),
  fluff: foe(48, 44, (p, pose, y) => {
    const x = pose === 'attack' ? 4 : pose === 'hurt' ? -3 : 0, F: Ramp = ['#e8dcf4', '#b0a0c4', '#7c6c98', '#4c4068'], r = seeded(9);
    for (let i = 0; i < 16; i++) { const t = i * 0.3927; p.line(24 + x + Math.cos(t) * 14, 22 + y + Math.sin(t) * 12, 24 + x + Math.cos(t + 0.25) * (18 + r() * 4), 22 + y + Math.sin(t + 0.25) * (16 + r() * 4), i % 3 ? '#b0a0c4' : '#e8dcf4'); }
    p.part(ell(24 + x, 22 + y, 16, 14), F).line(12 + x, 30 + y, 22 + x, 34 + y, '#e8dcf4').line(30 + x, 11 + y, 38 + x, 16 + y, '#e0a848');
    eyes(p, pose, 22 + x, 34 + x, 20 + y, 3.4); p.px(25 + x, 28 + y, K, 6, pose === 'attack' ? 5 : 1);
  }),
  coin: foe(44, 48, (p, pose, y) => {
    const x = pose === 'attack' ? 5 : pose === 'hurt' ? -3 : 0, w = pose === 'idle1' ? 15 : 17;
    p.part(cap(15 + x, 38, 13 + x, 45, 2.4), COPPER).part(cap(28 + x, 38, 30 + x, 45, 2.4), COPPER).part(ell(22 + x, 23 + y, w, 17), COPPER).part(ell(22 + x, 23 + y, w - 4, 13), BRASS);
    eyes(p, pose, 18 + x, 29 + x, 20 + y, 3); p.px(17 + x, 29 + y, K, 13, pose === 'attack' ? 4 : 2).px(7 + x, 13 + y, '#ffffff', 3, 2, true);
  }),
  remote: foe(42, 74, (p, pose, y) => {
    const x = pose === 'attack' ? 4 : pose === 'hurt' ? -3 : 0, S: Ramp = ['#8a8ca8', '#4c4e6c', '#30324c', '#1c1c30'];
    p.part(cap(14 + x, 64, 12 + x, 71, 2.6), S).part(cap(28 + x, 64, 30 + x, 71, 2.6), S).part(box(7 + x, 6 + y, 35 + x, 66, 5), S).part(ell(21 + x, 6 + y, 6, 3), REDS, { glow: true });
    eyes(p, pose, 16 + x, 28 + x, 19 + y, 3.6); p.px(16 + x, 27 + y, K, 11, pose === 'attack' ? 5 : 2);
    const c = ['#e8505a', '#4a90e8', '#f0c040']; for (let r = 0; r < 4; r++) for (let i = 0; i < 3; i++) p.part(ell(13 + i * 8 + x, 37 + r * 7 + y, 2.6, 2.2), r ? PAPER : [c[i], c[i], c[i], '#241830'], { line: false });
  }),
  hoover: foe(112, 108, (p, pose, y) => {
    const x = pose === 'attack' ? 6 : pose === 'hurt' ? -5 : 0, a = pose === 'attack', T: Ramp = ['#a8f0e0', '#40a898', '#24706c', '#144448'], B: Ramp = ['#d0c0ac', '#8c7868', '#5c4c48', '#3a2e34'];
    // The flex, and the bag, and all of what's in it
    p.line(12, 98, 4, 84, K).line(4, 84, 12, 70, K).line(12, 70, 5, 56, K).part(cap(24 + x, 60, 14 + x, 6 + y, 3.4), IRON).part(cap(14 + x, 6 + y, 26 + x, 3 + y, 3.6), DARK);
    p.part(ell(42 + x, 46 + y * 2, 25, 38), B).line(30 + x, 18 + y, 34 + x, 76, '#5c4c48').line(48 + x, 12 + y, 54 + x, 74, '#5c4c48').line(26 + x, 50 + y, 40 + x, 58 + y, '#d0c0ac').line(44 + x, 30 + y, 56 + x, 38 + y, '#d0c0ac').part(box(34 + x, 32 + y, 48 + x, 46 + y, 2), ['#b8a490', '#a08c7c', '#6c5c54', '#3a2e34'], { line: false });
    p.part(poly([18 + x, 98], [24 + x, 70], [60 + x, 62], [98 + x, 76], [106 + x, 98]), T).part(box(14 + x, 92, 108 + x, 102, 3), DARK);
    eyes(p, pose, 68 + x, 88 + x, 78 + y, 5.4); p.part(cap(60 + x, 67 + y, 73 + x, 71 + y, 1.8), DARK).part(cap(97 + x, 68 + y, 84 + x, 71 + y, 1.8), DARK);
    // It beats, as it sweeps
    p.part(poly([56 + x, 90], [108 + x, 90], [106 + x, a ? 106 : 101], [58 + x, a ? 106 : 101]), DARK); for (let i = 0; i < 9; i++) p.px(59 + i * 5.4 + x, a ? 92 : 91, i % 2 ? '#ffffff' : '#ffb0a0', 3, a ? 5 : 3);
    p.part(ell(30 + x, 99, 7), IRON).part(ell(30 + x, 99, 3), REDS, { glow: true });
  }),
  temper: foe(54, 56, (p, pose, y) => {
    const x = pose === 'attack' ? 4 : pose === 'hurt' ? -3 : 0, HOT: Ramp = ['#ffc088', '#f04a30', '#b02020', '#681020'], a = pose === 'attack';
    // Not very big. There's a lot of it, for the size
    for (const [fx, fy, h] of [[14, 20, 13], [22, 15, 15], [31, 14, 16], [40, 20, 12]]) p.part(poly([fx - 5 + x, fy + y], [fx + (a ? 3 : 0) + x, fy - h + y * 2], [fx + 5 + x, fy + y]), FLAME, { glow: true, line: false });
    p.part(cap(18 + x, 44, 16, 52, 3.6), HOT).part(cap(36 + x, 44, 38 + (a ? 5 : 0), a ? 46 : 52, 3.6), HOT).part(ell(27 + x, 31 + y, 18, 17), HOT);
    if (pose === 'hurt') p.px(17 + x, 28 + y, K, 7, 2).px(31 + x, 28 + y, K, 7, 2); else p.part(ell(21 + x, 29 + y, 4, 4.4), SHEET).part(ell(35 + x, 29 + y, 4, 4.4), SHEET).px(21 + x, 29 + y, K, 3, 3).px(35 + x, 29 + y, K, 3, 3);
    p.part(cap(14 + x, 21 + y, 26 + x, 26 + y, 1.8), DARK).part(cap(42 + x, 21 + y, 30 + x, 26 + y, 1.8), DARK).part(poly([18 + x, 39 + y], [38 + x, 39 + y], [35 + x, (a ? 47 : 43) + y], [21 + x, (a ? 47 : 43) + y]), DARK); for (let i = 0; i < 4; i++) p.px(21 + i * 4 + x, 39 + y, '#ffffff', 2, 2);
    p.part(ell(6 + x, (a ? 24 : pose === 'wind' ? 13 : 35) + y, 5), HOT).part(ell((a ? 51 : 48) + x, (a ? 27 : pose === 'wind' ? 12 : 35) - y, 5), HOT);
  }),
  vending: foe(80, 96, (p, pose, y) => {
    const x = pose === 'attack' ? 4 : pose === 'hurt' ? -4 : 0, C: Ramp = ['#a8d0ff', '#4a70c8', '#2c4488', '#1a2650'], a = pose === 'attack', col = ['#e8505a', '#f0c050', '#5cc870', '#ff9a4a', '#b088e0'];
    p.part(box(8, 88, 18, 95, 1), IRON).part(box(60, 88, 70, 95, 1), IRON).part(box(4 + x, 4 + y, 74 + x, 90, 4), C).part(box(9 + x, 8 + y, 69 + x, 17 + y, 2), REDS, { glow: true }).px(18 + x, 11 + y, '#ffffff', 40, 3, true);
    p.part(box(9 + x, 21 + y, 52 + x, 68 + y, 1), ['#3a4468', '#28304e', '#1c2238', '#1c2238']);
    // Everything there is, in rows. That one's been like that since it was put in
    for (let r = 0; r < 4; r++) { p.px(10 + x, 31 + r * 11 + y, '#a8b0c8', 42, 1); for (let i = 0; i < 4; i++) { const stuck = r === 1 && i === 2; p.part(box(13 + i * 10 + x, 24 + r * 11 + y + (stuck ? 4 : 0), 19 + i * 10 + x, 30 + r * 11 + y + (stuck ? 5 : 0), 1), [col[(r + i) % 5], col[(r + i) % 5], col[(r + i) % 5], '#2a2440']); } }
    eyes(p, pose, 24 + x, 39 + x, 40 + y, 5); p.part(box(56 + x, 22 + y, 70 + x, 34 + y, 1), DARK).px(58 + x, 25 + y, '#7af0a0', 10, 2, true);
    for (let i = 0; i < 9; i++) p.part(box(57 + (i % 3) * 4.4 + x, 38 + Math.floor(i / 3) * 5 + y, 60 + (i % 3) * 4.4 + x, 41 + Math.floor(i / 3) * 5 + y, 0), PAPER, { line: false });
    p.part(box(59 + x, 56 + y, 67 + x, 58 + y, 0), IRON).part(box(14 + x, 73 + y, 64 + x, 85, 2), DARK); for (let i = 0; i < 7; i++) p.part(poly([17 + i * 7 + x, 73 + y], [23 + i * 7 + x, 73 + y], [20 + i * 7 + x, (a ? 81 : 78) + y]), PAPER);
  }),
  bagforlife: foe(92, 90, (p, pose, y) => {
    const x = pose === 'attack' ? 5 : pose === 'hurt' ? -4 : 0, G: Ramp = ['#d8ffb8', '#7ac058', '#468a40', '#24543a'], a = pose === 'attack', up = a ? 10 : pose === 'wind' ? -5 : 0;
    // Handles
    for (const c of [30, 60]) { p.part(cap(c - 9 + x, 26 + y, c - 7 + x, 7 + y - up, 2.6), G).part(cap(c + 9 + x, 26 + y, c + 7 + x, 7 + y - up, 2.6), G).part(cap(c - 7 + x, 7 + y - up, c + 7 + x, 7 + y - up, 2.6), G); }
    // What's sticking out of the top of it
    p.part(cap(24 + x, 26 + y, 14 + x, 8 + y, 5, 4), ['#ffe8b8', '#e0a860', '#a87038', '#6a4424']).part(box(40 + x, 12 + y, 52 + x, 30 + y, 1), SHEET).px(42 + x, 18 + y, '#4a80e0', 9, 4).part(ell(70 + x, 23 + y, 7), REDS);
    p.part(poly([10 + x, 26 + y], [80 + x, 26 + y], [86, 86], [4, 86]), G).line(24 + x, 30 + y, 20, 84, '#468a40').line(66 + x, 30 + y, 70, 84, '#468a40');
    eyes(p, pose, 35 + x, 57 + x, 44 + y, 5); p.part(poly([27 + x, 56 + y], [65 + x, 56 + y], [58 + x, (a ? 76 : 66) + y], [34 + x, (a ? 76 : 66) + y]), DARK); for (let i = 0; i < 6; i++) p.part(poly([30 + i * 6 + x, 56 + y], [35 + i * 6 + x, 56 + y], [32.5 + i * 6 + x, 61 + y]), PAPER, { line: false });
    p.part(ell(46 + x, 80, 9, 4), PAPER).px(42 + x, 79, '#468a40', 8, 2);
  }),
  // NINE: whatever's at the end of things
  dots: foe(62, 38, (p, pose, y) => {
    const a = pose === 'attack', x = pose === 'hurt' ? -3 : 0;
    for (const [i, cx, rr] of [[0, 11, 8], [1, 30, 9], [2, 49, 10]] as const) { const up = a ? [2, 8, 14][i] : pose === 'idle1' ? [0, 4, 1][i] : [3, 0, 4][i], cy = 27 - up + (i === 1 ? y : 0); p.part(ell(cx + x + (a ? i * 1.2 : 0), cy, rr, rr), BLOT).px(cx - rr * 0.5 + x, cy - rr * 0.6, '#c8ccf4', 3, 2); eyes(p, pose, cx + 1 + x, cx + rr * 0.62 + x, cy - 1, 1.6 + i * 0.3); }
  }),
  dustsheet: foe(58, 60, (p, pose, y) => {
    // There's a chair under there. There might be
    const x = pose === 'attack' ? 5 : pose === 'hurt' ? -4 : 0, up = pose === 'attack' ? 9 : 0;
    p.part(poly([5 + x, 58], [8 + x, 32 + y], [15 + x, 8 + y], [28 + x, 3 + y], [39 + x, 10 + y], [43 + x, 30 + y], [54 + x, 34 + y - up], [55 + x, 57]), SHEET);
    for (const [a, b, c, d] of [[14, 56, 18, 24], [25, 57, 26, 34], [36, 56, 34, 24], [46, 56, 44, 38]]) p.line(a + x, b, c + x, d + y, '#b8bad4');
    for (let i = 0; i < 6; i++) p.part(ell(9 + i * 8.6 + x, 57.5, 4.4, 2.2), SHEET, { line: false });
    for (const e of [24, 34]) if (pose === 'hurt') p.px(e - 2 + x, 18 + y, '#5a5c88', 5, 1); else p.part(ell(e + x, 18 + y, 2.6, 4), ['#4a4c78', '#30325c', '#22244a', '#22244a']);
    if (pose === 'attack') p.part(ell(29 + x, 27 + y, 4, 5), ['#4a4c78', '#30325c', '#22244a', '#22244a']);
  }),
  tidybow: foe(60, 50, (p, pose, y) => {
    const x = pose === 'hurt' ? -3 : pose === 'attack' ? 3 : 0, w = pose === 'attack' ? 5 : pose === 'idle1' ? 1 : 0;
    p.part(poly([27 + x, 24], [18 + x - w, 47], [25 + x - w, 43], [30 + x - w, 48], [33 + x, 26]), RIB).part(poly([30 + x, 26], [36 + x + w, 48], [41 + x + w, 42], [48 + x + w, 45], [35 + x, 24]), RIB);
    for (const s of [-1, 1]) p.part(poly([30 + x, 20 + y], [30 + x + s * 14, 5 + y - w], [30 + x + s * (26 + w * 0.5), 9 + y - w], [30 + x + s * (25 + w * 0.5), 28 + y + w], [30 + x + s * 13, 33 + y]), RIB).part(ell(30 + x + s * 18, 19 + y, 5, 6), ['#5c44a8', '#44308a', '#2e2068', '#2e2068'], { line: false });
    p.part(box(21 + x, 11 + y, 39 + x, 30 + y, 5), RIB); eyes(p, pose, 27 + x, 34 + x, 19 + y, 2.4); p.px(28 + x, 25 + y, K, 5, 1);
  }),
  seal: foe(108, 88, (p, pose, y) => {
    const x = pose === 'attack' ? 6 : pose === 'hurt' ? -4 : 0, up = pose === 'attack' ? 5 : pose === 'wind' ? -3 : 0;
    // A wax one. Somebody's thumb's still in the back of it
    p.part(poly([4, 82], [10, 66], [0, 60], [14, 56], [26, 66], [30, 84]), WAX).part(ell(42, 66 + y * 0.5, 34, 19), WAX).part(poly([44 + x * 0.3, 76], [46 + x * 0.5, 34 + y], [60 + x, 22 + y], [78 + x, 34 + y], [82 + x * 0.5, 82]), WAX);
    p.part(ell(69 + x, 27 + y - up, 16, 14.5), WAX).part(ell(80 + x, 32 + y - up, 9, 7), WAX);
    for (const [a, b, c, d] of [[74, 80, 92, 85], [34, 80, 20, 86]]) p.part(cap(a, b, c, d, 5, 3), WAX);
    // What it was pressed with
    p.part(ell(62 + x * 0.4, 61 + y * 0.5, 14, 14), ['#a82440', '#8c1c38', '#701430', '#501024']).part(ell(62 + x * 0.4, 61 + y * 0.5, 11, 11), WAX); for (const [a, b, w, h] of [[-5, -5, 9, 3], [-6, -4, 3, 8], [-5, 3, 9, 3]]) p.px(62 + a + x * 0.4, 61 + b + y * 0.5, '#701430', w, h);
    if (pose === 'hurt') p.px(66 + x, 24 + y, K, 6, 2).px(78 + x, 24 + y, K, 5, 2); else for (const e of [69, 80]) p.part(ell(e + x, 24 + y - up, 3.4, 4), ['#3a2030', '#241420', '#180c18', '#180c18']).px(e + 1 + x, 22 + y - up, '#ffffff', 2, 2);
    p.part(ell(86 + x, 29 + y - up, 3.4, 2.6), DARK); for (let i = 0; i < 3; i++) p.line(84 + x, 34 + i * 2 + y - up, 98 + x, 33 + i * 4 + y - up, '#fff0e0');
    p.px(76 + x, 38 + y - up, '#501024', 9, pose === 'attack' ? 4 : 1);
    // It's kept the ball up this whole time
    p.part(ell(87 + x + (pose === 'attack' ? 7 : 0), (pose === 'wind' ? 2 : 14) + y * 2 - up * 2, 9, 9), ['#ffffff', '#ffe070', '#f0a030', '#a86020']).part(ell(87 + x + (pose === 'attack' ? 7 : 0), (pose === 'wind' ? 2 : 14) + y * 2 - up * 2, 3.6, 8.6), ['#a8c8ff', '#4a80e0', '#2c54a8', '#1c3470'], { line: false });
    p.part(poly([50 + x * 0.5, 47 + y], [68 + x * 0.6, 44 + y], [69 + x * 0.6, 50 + y], [51 + x * 0.5, 53 + y]), BRASS);
  }),
  fullstop: foe(104, 104, (p, pose, y) => {
    // It's just a dot. It's how near it is
    const x = pose === 'attack' ? 7 : pose === 'hurt' ? -5 : 0, sq = pose === 'attack' ? 3 : pose === 'wind' ? -3 : pose === 'idle1' ? 1 : 0, B: Ramp = ['#6a70b8', '#282a52', '#181a36', '#0a0b1e'];
    p.part(ell(52 + x, 55 + y + sq, 46 + sq, 46 - sq), B).part(ell(34 + x, 28 + y, 11, 6), ['#ffffff', '#b8bcec', '#6a70b8', '#4a4e90'], { line: false }).part(ell(22 + x, 42 + y, 3.4, 5), ['#ffffff', '#b8bcec', '#6a70b8', '#4a4e90'], { line: false });
    if (pose === 'hurt') p.px(50 + x, 54 + y, '#fff0b0', 12, 3, true).px(76 + x, 54 + y, '#fff0b0', 11, 3, true);
    else for (const e of [56, 81]) p.part(ell(e + x, 54 + y, 7, 9), ['#ffffff', '#fff4c0', '#ffe08a', '#e8b050'], { glow: true }).part(ell(e + 2 + x, 55 + y, 3, 4.4), DARK, { line: false });
    if (pose === 'attack') p.part(ell(70 + x, 75 + y, 9, 7), DARK); else p.px(62 + x, 74 + y, '#6a70b8', 14, 2);
  }),
  ending: foe(150, 146, (p, pose, y) => {
    // The same dot, a lot nearer. Everything that's ever been written's gone in, and you can see it going round
    const x = pose === 'attack' ? 8 : pose === 'hurt' ? -6 : 0, cx = 75 + x, cy = 74 + y, B: Ramp = ['#7a7cd0', '#2c2c60', '#161634', '#08081a'], R = 60, r = seeded(9), GOLD: Ramp = ['#fff4c8', '#ffd070', '#d08838', '#7a4428'];
    // Arms: ink, that's run
    const up = pose === 'attack' ? 24 : pose === 'wind' ? -34 : pose === 'idle1' ? 4 : 0;
    for (const [a, b, c, d] of [[-52, 24, -70, -6], [-46, 38, -66, 40], [52, 24, 70, -8 + up], [46, 38, 67, 42 + up / 2]] as const) { p.part(cap(cx + a, cy + b, cx + c, cy + d, 8, 5), B); for (const k of [-5, 0, 5]) p.part(cap(cx + c, cy + d, cx + c + k + Math.sign(c) * 3, cy + d - 8 + Math.abs(k), 2.2, 1.2), B); }
    p.part(not(ell(cx, cy, R + 7, R + 6), ell(cx, cy, R + 3.4, R + 2.4)), GOLD, { glow: true }).part(ell(cx, cy, R, R - 1), B);
    // The words
    for (let i = 0; i < 230; i++) { const a = i * 0.21 + (pose === 'idle1' ? 0.09 : 0), q = 9 + (i / 230) * 46, u = cx + Math.cos(a) * q, v = cy + Math.sin(a) * q * 0.94, w = 1 + Math.floor(r() * 3); if (r() < 0.78) p.px(u, v, i % 9 === 0 ? '#ffd070' : i % 4 ? '#5458a8' : '#9aa0e8', w, r() < 0.4 ? 3 : 1, i % 9 === 0); }
    p.part(ell(cx - 24, cy - 40, 15, 6), ['#ffffff', '#c8ccf8', '#7a7cd0', '#4a4e90'], { line: false });
    // It's got a kind enough face. That's what's so difficult about it
    for (const e of [-6, 28]) {
      if (pose === 'hurt') p.px(cx + e - 9, cy - 5, '#fff0b0', 18, 4, true);
      else p.part(ell(cx + e, cy - 4, 10, 13), ['#ffffff', '#fff4c0', '#ffe08a', '#e8b050'], { glow: true }).part(ell(cx + e + 3, cy - 2, 4.6, 6.6), DARK, { line: false }).px(cx + e + 1, cy - 6, '#ffffff', 3, 3, true);
      p.part(cap(cx + e - 9, cy - (e < 0 ? 24 : 20), cx + e + 8, cy - (e < 0 ? 20 : 24), 1.6), B);
    }
    if (pose === 'attack') p.part(ell(cx + 13, cy + 28, 17, 13), DARK).part(ell(cx + 13, cy + 34, 10, 5), GOLD, { glow: true, line: false }); else p.px(cx + 2, cy + 27, '#9aa0e8', 22, 2).px(cx, cy + 25, '#9aa0e8', 3, 2).px(cx + 23, cy + 25, '#9aa0e8', 3, 2);
  }),
  tick, next: nextArt(),
  gull: foe(46, 38, (p, pose, y) => {
    const f = pose === 'idle1' ? 9 : 0, x = pose === 'attack' ? 3 : 0;
    p.part(poly([20 + x, 18], [8 + x, 2 + f], [2 + x, 5 + f * 1.4], [12 + x, 22]), WING, { shade: 0.2 });
    p.part(poly([4 + x, 22 + y], [1 + x, 28 + y], [12 + x, 26 + y]), WING).part(ell(19 + x, 23 + y, 12, 7), FEATHER).part(ell(32 + x, 15 + y, 6.4), FEATHER);
    p.part(poly([37 + x, 14 + y], [45 + x, 17 + y], [44 + x, 20 + y], [36 + x, 19 + y]), BEAK).px(42 + x, 19 + y, '#d02828', 2, 1);
    p.part(poly([24 + x, 20], [16 + x, 1 + f], [24 + x, 0 + f * 1.5], [31 + x, 21]), WING);
    // It's had somebody's chips, and their telephone
    if (pose === 'hurt') p.px(33 + x, 14 + y, K, 3, 1); else p.px(33 + x, 12 + y, K, 2, 3).px(33 + x, 11 + y, K, 4, 1);
    p.part(cap(17 + x, 29 + y, 17 + x, 34 + y, 1), BEAK).part(cap(23 + x, 29 + y, 23 + x, 34 + y, 1), BEAK).part(cap(12 + x, 35, 28 + x, 35, 1.8), [K, '#2a2540', '#1a1428', '#1a1428']);
  }),
  kiosk: foe(40, 62, (p, pose, y) => {
    const x = pose === 'attack' ? 3 : pose === 'hurt' ? -2 : 0;
    for (const a of [11, 25]) p.part(cap(a, 52, a, 60, 2.6), IRON);
    p.part(box(5 + x, 8 + y, 35 + x, 56, 2), BOOTH).part(box(3 + x, 3 + y, 37 + x, 11 + y, 3), BOOTH).px(9 + x, 6 + y, '#fff1d0', 22, 3, true);
    p.part(box(9 + x, 14 + y, 31 + x, 50 + y, 1), DARK);
    for (let j = 0; j < 4; j++) for (let i = 0; i < 3; i++) if (j !== 1) p.px(10 + i * 7 + x, 15 + j * 9 + y, i === 1 ? '#ffe8a0' : '#e0b868', 6, 8, true);
    eyes(p, pose, 17 + x, 26 + x, 28 + y, 2.6);
    p.part(cap(34 + x, 26 + y, pose === 'attack' ? 38 : 36 + x, 40 + y, 1.4), IRON);
  }),
  eel: foe(54, 36, (p, pose, y) => {
    const x = pose === 'attack' ? 4 : 0;
    // A telephone cord that's been left too long
    for (let i = 0; i < 17; i++) { const a = i / 16, px = 3 + a * 36 + x * a, py = 27 - Math.sin(a * 5 + y) * 5 - a * 6; p.part(not(ell(px, py, 3.6, 5), ell(px + 0.6, py, 1.4, 2.8)), i % 2 ? SEA : ['#6ad0d8', '#2a90a8', '#1e6480', '#163c58']); }
    p.part(cap(36 + x, 12 + y, 48 + x, 14 + y, 3), DARK).part(ell(37 + x, 14 + y, 5), DARK).part(ell(48 + x, 17 + y, 5), DARK);
    for (let i = 0; i < 3; i++) p.px(45 + i * 2 + x, 18 + y, '#80f0ff', 1, 2, true);
    eyes(p, pose, 39 + x, 45 + x, 10 + y, 1.8);
  }),
  hermit: foe(50, 42, (p, pose, y) => {
    const x = pose === 'attack' ? 3 : pose === 'hurt' ? -2 : 0;
    for (const a of [12, 19, 27]) p.part(cap(a + 4, 32, a, 40, 1.6), RUST);
    // It's living in a telephone
    p.part(poly([4 + x, 34 + y], [9 + x, 13 + y], [28 + x, 13 + y], [33 + x, 34 + y]), BOOTH).part(ell(18.5 + x, 24 + y, 7.4), PAPER);
    for (let i = 0; i < 8; i++) p.px(18 + Math.cos(i * 0.785) * 5 + x, 23.5 + Math.sin(i * 0.785) * 5 + y, K, 2, 2);
    p.part(cap(5 + x, 10 + y, 31 + x, 10 + y, 2.6), DARK).part(ell(6 + x, 12 + y, 4), DARK).part(ell(30 + x, 12 + y, 4), DARK);
    p.part(ell(36 + x, 31 + y, 6.4, 5), RUST).part(cap(36 + x, 27 + y, 36 + x, 20 + y, 1), RUST).part(cap(41 + x, 28 + y, 42 + x, 21 + y, 1), RUST);
    eyes(p, pose, 36 + x, 42 + x, 20 + y, 1.9);
    const c = pose === 'attack' ? 18 : 30; p.part(cap(38 + x, 35, 45, c + 5, 1.8), RUST).part(not(ell(45, c, 4.6, 5.6), poly([44, c - 7], [50, c - 7], [46, c + 1])), RUST);
  }),
  operator: foe(104, 100, (p, pose, y) => {
    const x = pose === 'attack' ? 3 : pose === 'hurt' ? -3 : 0, r = seeded(12);
    // A switchboard, that's grown somebody to work it
    p.part(box(6, 22, 66, 98, 3), HIDE).part(box(2, 16, 70, 26, 2), HIDE).part(box(10, 30, 62, 80, 1), DARK);
    for (let j = 0; j < 7; j++) for (let i = 0; i < 8; i++) { const lit = r() > 0.55; p.px(13 + i * 6, 33 + j * 6.5, lit ? ['#ffd860', '#ff6a4a', '#80f0d0'][Math.floor(r() * 3)] : '#5a4048', 3, 3, lit); }
    const C = ['#ff6a6a', '#ffd060', '#6ac0ff', '#80e0a0'];
    for (let i = 0; i < 7; i++) { let px = 14 + i * 7, py = 36 + (i % 3) * 12; const ex = 70 + x + (i % 2) * 10, ey = 58 + i * 4 + y; for (let k = 1; k <= 12; k++) { const t = k / 12, nx = 14 + i * 7 + (ex - 14 - i * 7) * t, ny = 36 + (i % 3) * 12 + (ey - 36 - (i % 3) * 12) * t + Math.sin(t * 3.14) * 14; p.line(px, py, nx, ny, C[i % 4]).line(px, py + 1, nx, ny + 1, C[i % 4]); px = nx; py = ny; } }
    p.part(poly([62 + x, 98], [66 + x, 56 + y], [88 + x, 56 + y], [98 + x, 98]), ['#b0a0e0', '#6a58a8', '#443878', '#2a2250']).part(poly([72 + x, 56 + y], [84 + x, 56 + y], [79 + x, 68 + y]), PAPER);
    p.part(ell(78 + x, 40 + y, 14, 15), COPPER);
    // Hair, up, and the headset she's never taken off
    p.part(and(ell(76 + x, 34 + y, 17, 17), (a, b) => b < 36 + y || a < 66 + x), IRON).part(ell(72 + x, 13 + y, 9, 7), IRON).part(cap(64 + x, 40 + y, 64 + x, 44 + y, 4.4), DARK).line(64 + x, 47 + y, 82 + x, 52 + y, K).px(82 + x, 51 + y, K, 4, 3);
    if (pose === 'hurt') p.px(78 + x, 41 + y, K, 5, 1).px(87 + x, 41 + y, K, 4, 1); else p.part(ell(80.5 + x, 41 + y, 3, 3.6), FLAME, { glow: true }).part(ell(89 + x, 41 + y, 2.4, 3.4), FLAME, { glow: true });
    p.px(82 + x, 48 + y, '#c02848', 6, 2);
    const arm = (ax: number, ay: number, bx: number, by: number, c: string) => p.part(cap(ax + x, ay + y, bx + x, by + y, 3), ['#b0a0e0', '#6a58a8', '#443878', '#2a2250']).part(ell(bx + x, by + y, 3.4), COPPER).part(cap(bx + x, by + y, bx + 6 + x, by - 5 + y, 1.4), BRASS).px(bx + 5 + x, by - 8 + y, c, 3, 3, true);
    if (pose === 'attack') { arm(86, 62, 95, 50, '#ff6a6a'); arm(70, 62, 90, 74, '#6ac0ff'); } else if (pose === 'wind') { arm(88, 62, 96, 84, '#ff6a6a'); arm(70, 62, 62, 46, '#6ac0ff'); } else { arm(88, 62, 94, 78, '#ff6a6a'); arm(68, 62, 60, 78, '#6ac0ff'); }
  }),
  snowman: foe(46, 56, (p, pose, y) => {
    const x = pose === 'attack' ? 3 : pose === 'hurt' ? -2 : 0;
    p.part(ell(22, 43, 17, 13), SNOW).part(ell(22 + x * 0.6, 26 + y, 12.5, 11), SNOW).part(ell(23 + x, 12 + y, 9, 8.6), SNOW);
    p.part(cap(12 + x, 24 + y, 3 + x, pose === 'attack' ? 12 : 30 + y, 1.2), BARK).part(cap(32 + x, 24 + y, 43, pose === 'attack' ? 14 : 28 + y, 1.2), BARK);
    p.part(box(13 + x, 18 + y, 33 + x, 22 + y, 1.5), REDS).part(box(27 + x, 20 + y, 31 + x, 32 + y, 1), REDS);
    p.part(poly([27 + x, 12 + y], [39 + x, 14 + y], [27 + x, 16 + y]), ['#ffd0a0', '#ff9a40', '#e06a20', '#983c14']);
    p.part(box(15 + x, -4 + y, 29 + x, 5 + y, 1), IRON).part(box(11 + x, 4 + y, 33 + x, 6 + y, 1), IRON);
    // Been waiting for a train
    if (pose === 'hurt') p.px(21 + x, 11 + y, K, 3, 1).px(28 + x, 11 + y, K, 3, 1); else p.px(21 + x, 9 + y, K, 3, 3).px(28 + x, 9 + y, K, 3, 3).px(22 + x, 9 + y, '#80e0ff', 1, 1, true).px(29 + x, 9 + y, '#80e0ff', 1, 1, true);
    for (let i = 0; i < 3; i++) p.px(24 + x * 0.6, 26 + i * 6 + y, K, 2, 2);
  }),
  case: foe(50, 44, (p, pose, y) => {
    const o = pose === 'attack' ? 13 : pose === 'hurt' ? 2 : 5 + y;
    for (const a of [10, 34]) p.part(cap(a, 38, a, 42, 2), IRON);
    p.part(box(5, 24, 45, 40, 2), HIDE).part(poly([5, 24], [5, 20 - o], [40, 13 - o * 0.9], [46, 18 - o]), DARK);
    p.part(poly([4, 21 - o * 0.7], [3, 10 - o * 0.4], [42, 5 - o * 0.4], [46, 18 - o * 0.7]), HIDE).part(cap(18, 6 - o * 0.4, 30, 5 - o * 0.4, 1.2), BRASS);
    for (let i = 0; i < 6; i++) p.part(poly([10 + i * 6, 24], [13 + i * 6, 19], [16 + i * 6, 24]), PAPER);
    // It's got something of somebody's in there
    if (pose !== 'hurt') eyes(p, pose, 24, 34, 17 - o * 0.5, 1.8);
    p.part(box(8, 28, 17, 35, 0), PAPER).px(10, 30, '#b02838', 5, 1).px(10, 32, '#7a7a9a', 4, 1).part(box(30, 29, 40, 34, 0), ['#a0e0ff', '#58a8d8', '#3a78a8', '#24486a']).px(22, 24, '#f0c050', 4, 5);
  }),
  cog: foe(44, 44, (p, pose, y) => {
    const a0 = pose === 'idle1' ? 0.2 : pose === 'attack' ? 0.33 : 0;
    for (let i = 0; i < 9; i++) { const a = a0 + i * 0.698; p.part(cap(22 + Math.cos(a) * 14, 22 + y + Math.sin(a) * 14, 22 + Math.cos(a) * 19, 22 + y + Math.sin(a) * 19, 3.4), COPPER); }
    p.part(ell(22, 22 + y, 16), COPPER).part(ell(22, 22 + y, 11), BRASS).part(ell(22, 22 + y, 8.4), DARK);
    eyes(p, pose, 20, 26.5, 21 + y, 2.2); p.px(20, 27 + y, '#ffc040', 7, 1, true);
  }),
  commuter: foe(36, 58, (p, pose, y) => {
    const x = pose === 'attack' ? 3 : pose === 'hurt' ? -2 : 0, C: Ramp = ['#a8b0c8', '#687290', '#444c6c', '#282e48'];
    p.part(cap(13, 48, 13 - x, 56, 2.6), DARK).part(cap(22, 48, 22 + x, 56, 2.6), DARK);
    p.part(poly([9 + x, 20 + y], [26 + x, 20 + y], [30 + x * 0.5, 50], [5 + x * 0.5, 50]), C).part(poly([15 + x, 20 + y], [23 + x, 20 + y], [20 + x, 30 + y]), PAPER).px(19 + x, 21 + y, '#c02838', 2, 8);
    // There's nobody in it. There's just a hat, and being late
    p.part(ell(18 + x, 13 + y, 7, 7), DARK); eyes(p, pose, 17 + x, 23 + x, 13 + y, 1.6);
    p.part(and(ell(18 + x, 9 + y, 8, 8), (_, b) => b < 9 + y), IRON).part(box(6 + x, 8 + y, 30 + x, 10 + y, 1), IRON);
    p.part(cap(9 + x, 24 + y, 5 + x, 36 + y, 2.2), C).part(box(0 + x, 37 + y, 11 + x, 47 + y, 1), HIDE);
    const h = pose === 'attack' ? 20 : 30; p.part(cap(26 + x, 24 + y, 32, h + y, 2.2), C).part(ell(32, h - 3 + y, 3.6), PAPER).line(32, h - 3 + y, 32, h - 5 + y, K).line(32, h - 3 + y, 34, h - 3 + y, K);
  }),
  idea: foe(40, 46, (p, pose, y) => {
    const x = pose === 'attack' ? 3 : 0;
    p.part(ell(20 + x, 17 + y, 14, 14), ['#ffffff', '#fffbe0', '#f8ecb0', '#d0c088'], { line: false }).part(poly([14 + x, 29 + y], [26 + x, 29 + y], [24 + x, 38 + y], [16 + x, 38 + y]), SHEET, { line: false });
    sketch(p, ring(20 + x, 17 + y, 14), 5 + y); sketch(p, [[14 + x, 29 + y], [16 + x, 38 + y], [24 + x, 38 + y], [26 + x, 29 + y]], 6 + y); sketch(p, [[15 + x, 32 + y], [25 + x, 32 + y]], 9, LEAD, 2, 0.6);
    // It was, too. A good one
    for (const a of [-2.6, -2, -1.4, -0.8]) p.line(20 + x + Math.cos(a) * 17, 17 + y + Math.sin(a) * 17, 20 + x + Math.cos(a) * 20, 17 + y + Math.sin(a) * 20, '#ffd860', true);
    if (pose === 'hurt') p.px(19 + x, 16 + y, K, 3, 1).px(26 + x, 16 + y, K, 3, 1); else p.px(20 + x, 14 + y, K, 2, 4).px(27 + x, 14 + y, K, 2, 4);
    p.px(22 + x, 22 + y, K, 4, pose === 'attack' ? 3 : 1);
  }),
  scribble: foe(48, 44, (p, pose, y) => {
    const r = seeded(pose === 'idle1' ? 4 : pose === 'attack' ? 6 : 3), x = pose === 'attack' ? 4 : 0; let a = 24, b = 24;
    p.part(ell(23 + x, 24 + y, 13, 12), ['#d8d8ee', '#c0c2e0', '#a0a4cc', '#8488b4'], { line: false });
    for (let i = 0; i < 46; i++) { const t = r() * 6.28, d = 10 + r() * 10, c = 23 + x + Math.cos(t) * d, e = 24 + y + Math.sin(t) * d * 0.88; p.line(a + x, b, c, e, i % 5 ? '#3a4070' : '#7a84b8'); a = c - x; b = e; }
    eyes(p, pose, 21 + x, 31 + x, 22 + y, 3);
  }),
  rubber: foe(48, 44, (p, pose, y) => {
    const x = pose === 'attack' ? 3 : pose === 'hurt' ? -2 : 0, k = pose === 'attack' ? 3 : 0;
    p.part(poly([5 + x, 38], [9 + x, 13 + y + k], [38 + x, 9 + y + k], [45 + x, 34]), PINK).part(poly([4 + x, 40], [6 + x, 26 + y], [42 + x, 24 + y], [46 + x, 37], [40 + x, 41]), ['#c0d8ff', '#6a90e0', '#4060b0', '#283c78']).px(12 + x, 31 + y, '#ffffff', 5, 2).px(19 + x, 31 + y, '#ffffff', 9, 2);
    eyes(p, pose, 24 + x, 34 + x, 17 + y + k, 2.4);
    const r = seeded(8); for (let i = 0; i < 9; i++) p.px(2 + r() * 44, 41 + r() * 2, '#e07898', 2, 1);
  }),
  inkblot: foe(48, 42, (p, pose, y) => {
    const x = pose === 'attack' ? 3 : 0;
    p.part(ell(24, 38, 20, 4), INK).part(poly([8, 38], [12 + x, 16 + y], [22 + x, 5 + y], [35 + x, 14 + y], [41, 38]), INK);
    for (const [a, b, c] of [[7, 22, 2.4], [42, 18, 2], [36, 6, 1.6], [12, 9, 1.8]]) p.part(ell(a, b - y * 2, c), INK);
    p.part(ell(18 + x, 14 + y, 3, 5), ['#ffffff', '#d0ccff', '#a098ff', '#6a60e0'], { line: false });
    eyes(p, pose, 23 + x, 33 + x, 22 + y, 2.8);
  }),
  backlog: foe(116, 104, (p, pose, y) => {
    const x = pose === 'attack' ? 4 : pose === 'hurt' ? -3 : 0, r = seeded(31), P = [PAPER, SHEET, ['#fff8d8', '#f4e8b0', '#d8c488', '#a08c58'] as Ramp, ['#e0f0ff', '#c0d8f0', '#98b4d4', '#6c88ac'] as Ramp];
    // Everything there was to do. It's been piling up
    for (let i = 0; i < 74; i++) { const t = i / 74, h = 100 - t * 88, w = 46 * (1 - t * 0.62), cx = 54 + x * t + (r() - 0.5) * 2 * w, a = (r() - 0.5) * 0.8, W = 9 + r() * 9, H = 3 + r() * 5; p.part(poly([cx - W, h + a * W], [cx + W, h - a * W], [cx + W + 1, h + H - a * W], [cx - W + 1, h + H + a * W]), P[Math.floor(r() * 4)]); if (r() > 0.5) p.line(cx - W * 0.6, h + 2, cx + W * 0.4, h + 2, '#8a90b8'); }
    p.part(poly([30 + x, 52 + y], [50 + x, 30 + y], [86 + x, 36 + y], [94 + x, 62 + y], [66 + x, 72 + y], [38 + x, 68 + y]), DARK);
    const e = pose === 'hurt' ? REDS : FLAME; for (const [a, b, c] of [[56, 46, 5.4], [78, 48, 5], [66, 38, 2.6], [47, 58, 2.2], [88, 57, 2]]) p.part(pose === 'hurt' ? box(a - c + x, b + y, a + c + x, b + 1.6 + y, 0) : ell(a + x, b + y, c), e, { glow: true, line: false });
    for (let i = 0; i < 7; i++) p.part(poly([44 + i * 7 + x, 62 + y], [48 + i * 7 + x, 69 + y], [51 + i * 7 + x, 62 + y]), PAPER);
    const ax = pose === 'attack' ? 110 : pose === 'wind' ? 98 : 102, ay = pose === 'attack' ? 56 : pose === 'wind' ? 22 : 74; p.part(cap(88 + x, 64 + y, ax, ay, 5, 4), PAPER).part(poly([ax - 8, ay - 9], [ax + 5, ay - 7], [ax + 4, ay + 8], [ax - 9, ay + 6]), SHEET);
    // A spike, for the ones that're done. There's nothing on it
    p.part(cap(54 + x * 0.9, 15, 54 + x * 0.9, 1, 1.2), IRON).part(ell(54 + x * 0.9, 16, 6, 2), IRON);
  }),
  bud: foe(30, 34, (p, pose, y) => {
    const x = pose === 'attack' ? 3 : pose === 'hurt' ? -2 : 0, open = pose === 'attack';
    // Two leaves to stand on, a stalk, and a flower that won't come out till it's told
    p.part(ell(9, 31, 7, 2.6), MOSS).part(ell(20, 31, 7, 2.6), MOSS).part(cap(14, 31, 14 + x, 20 + y, 2.2, 1.6), MOSS);
    p.part(poly([14 + x, 24 + y], [5 + x, 18 + y], [4 + x, 24 + y]), MOSS).part(poly([14 + x, 25 + y], [24 + x, 20 + y], [24 + x, 26 + y]), MOSS);
    const P: Ramp = ['#ffd8f0', '#f08ac0', '#b84a90', '#6e2a60'];
    if (open) for (const a of [-2.6, -1.9, -1.2, -0.5, 0.2]) p.part(ell(15 + x + Math.cos(a) * 9, 12 + y + Math.sin(a) * 8, 4.6), P);
    p.part(poly([15 + x, 1 + y], [24 + x, 12 + y], [21 + x, 20 + y], [9 + x, 20 + y], [6 + x, 12 + y]), P).line(15 + x, 3 + y, 12 + x, 17 + y, '#6e2a60').line(16 + x, 4 + y, 19 + x, 16 + y, '#b84a90');
    p.part(poly([6 + x, 14 + y], [10 + x, 21 + y], [15 + x, 17 + y], [20 + x, 21 + y], [24 + x, 14 + y], [21 + x, 23 + y], [9 + x, 23 + y]), MOSS);
    if (pose === 'hurt') p.px(14 + x, 13 + y, K, 3, 1).px(19 + x, 13 + y, K, 3, 1); else p.part(ell(16 + x, 13 + y, 1.7, 2.1), EYE, { glow: true }).part(ell(20.6 + x, 13 + y, 1.5, 2), EYE, { glow: true });
  }),
  headtout: touter(['#ff9aa8', '#c83a58', '#80203c', '#4a1028'], true),

  mossback: foe(56, 40, (p, pose, y) => {
    const out = pose === 'attack' ? 4 : pose === 'hurt' ? -3 : 0;
    for (const x of [14, 34]) p.part(box(x, 28, x + 8, 39, 2.5), STONE, { shade: 0.15 });
    p.part(cap(38, 26 + y, 46 + out, 22 + y, 5, 6), STONE).part(box(42 + out, 24 + y, 53 + out, 28 + y, 1.5), STONE, { shade: 0.1 });
    if (pose === 'hurt') p.px(45 + out, 20 + y, K, 4, 1); else p.part(ell(47 + out, 20 + y, 2), EYE, { glow: true }).px(48 + out, 19.5 + y, K, 1, 2);
    p.part(box(5, 25 + y, 42, 33 + y, 4), STONE, { shade: 0.1 });
    p.part(and(ell(23, 27 + y, 19.5, 20), (_, yy) => yy < 28 + y), MOSS);
    const r = seeded(4);
    for (let i = 0; i < 26; i++) p.px(8 + r() * 30, 11 + y + r() * 15, r() > 0.5 ? '#b8e868' : '#2a5a34', 2, 1);
    // Somebody's been growing things on it
    for (const [mx, my, s] of [[16, 9, 1], [25, 6, 1.4], [32, 13, 0.9]]) p.part(box(mx - 1, my + y, mx + 1, my + 5 + y, 0.5), PAPER).part(and(ell(mx, my + y, 4 * s, 3.4 * s), (_, yy) => yy < my + 0.6 + y), REDS).px(mx - 1, my - 2 + y, '#fff1e0');
    for (const x of [18, 38]) p.part(box(x, 30, x + 9, 39, 2.5), STONE);
  }),
  moth: foe(44, 38, (p, pose, y) => {
    const f = pose === 'idle1' ? 7 : pose === 'attack' ? -4 : 0;
    p.part(poly([20, 19], [30, 4 + f], [42, 2 + f * 1.6], [38, 14 + f]), PAPER, { shade: 0.25 });
    p.part(poly([22, 19], [12, 2 + f], [1, 1 + f * 1.8], [6, 15 + f]), PAPER).part(poly([20, 20], [6, 16 + f], [3, 27 + f * 0.5], [14, 28]), PAPER, { shade: 0.15 });
    p.line(22, 19, 2, 2 + f * 1.8, '#a08c78').line(20, 20, 5, 25 + f * 0.5, '#a08c78');
    p.part(ell(10, 10 + f, 2.6), REDS).px(9, 9 + f, K, 2, 2).part(ell(34, 9 + f, 2), REDS);
    p.part(cap(16, 27, 28, 18 + y, 2.6, 4), PAPER, { shade: 0.1 });
    for (let i = 0; i < 3; i++) p.line(17 + i * 3, 28 - i * 2, 19 + i * 3, 24 - i * 2, '#a08c78');
    p.line(30, 15 + y, 35, 9 + y, '#a08c78').line(28, 14 + y, 31, 8 + y, '#a08c78');
    if (pose === 'hurt') p.px(29, 17 + y, K, 3, 1); else p.px(29, 16 + y, '#ff5a5a', 2, 2, true);
  }),
  stump: foe(48, 52, (p, pose, y) => {
    const x = pose === 'attack' ? 3 : pose === 'hurt' ? -2 : 0;
    p.part(poly([8, 51], [13, 40], [20, 44], [24, 51]), BARK).part(poly([26, 51], [30, 42], [37, 40], [43, 51]), BARK);
    p.part(cap(12 + x, 30 + y, pose === 'attack' ? 8 : 4 + x, pose === 'attack' ? 18 : 39 + y, 3, 2), BARK, { shade: 0.15 });
    p.part(poly([10 + x, 46], [12 + x, 20 + y], [36 + x, 20 + y], [39 + x, 46]), BARK);
    p.part(ell(24 + x, 20 + y, 12.5, 4.5), ['#fff0d0', '#f0d0a0', '#d0a878', '#a87c54']);
    p.line(17 + x, 20 + y, 30 + x, 20 + y, '#a87c54').line(20 + x, 18 + y, 27 + x, 18 + y, '#a87c54').line(20 + x, 22 + y, 28 + x, 22 + y, '#a87c54');
    // Whoever did this, it hasn't forgotten
    p.part(cap(22 + x, 17 + y, 10 + x, 3 + y, 1.5), ['#f0d0a0', '#d8a060', '#a8743a', '#7a4a22']).part(poly([17 + x, 13 + y], [27 + x, 10 + y], [29 + x, 19 + y], [22 + x, 20 + y]), IRON).line(27 + x, 11 + y, 29 + x, 18 + y, '#eef2fa');
    for (let i = 0; i < 5; i++) p.line(14 + i * 5 + x, 28 + y + (i % 2) * 3, 13 + i * 5 + x, 42, '#46281e');
    if (pose === 'hurt') p.px(22 + x, 31 + y, K, 5, 1).px(31 + x, 31 + y, K, 4, 1);
    else { p.part(poly([20 + x, 28 + y], [28 + x, 31 + y], [27 + x, 35 + y], [21 + x, 34 + y]), EYE, { glow: true }).part(poly([38 + x, 28 + y], [31 + x, 31 + y], [32 + x, 35 + y], [37 + x, 34 + y]), EYE, { glow: true }); p.px(25 + x, 32 + y, K, 2, 2).px(33 + x, 32 + y, K, 2, 2); }
    p.part(poly([22 + x, 39 + y], [36 + x, 37 + y], [35 + x, 42 + y], [24 + x, 43 + y]), ['#2a1410', '#2a1410', '#1a0c10', '#1a0c10']).px(26 + x, 39 + y, '#f0d0a0', 2, 2).px(31 + x, 38 + y, '#f0d0a0', 2, 2);
    p.part(cap(36 + x, 31 + y, 44 + x, pose === 'attack' ? 20 : 38 + y, 3, 2.2), BARK);
    p.part(ell(9 + x, 24 + y, 3, 2), MOSS).part(ell(37 + x, 24 + y, 3, 1.8), MOSS);
  }),
  tout: touter(CLOAK, false),
  // The same tailor
  firstcome: touter(['#ffe8a0', '#e0a030', '#9c6420', '#5c3414'], true), firstserved: touter(['#b8f0e0', '#3aa890', '#1e6a64', '#123e44'], true),
  weevil: foe(42, 32, (p, pose, y) => {
    const x = pose === 'attack' ? 3 : pose === 'hurt' ? -2 : 0, step = pose === 'idle1' ? 1 : 0, SHELL: Ramp = ['#ffd0a0', '#c87848', '#84442c', '#4c241c'];
    for (const [i, a] of [8, 15, 22].entries()) p.part(cap(a + x, 24, a + (i - 1) * 2 + (i % 2 ? step : -step), 31, 1.3), HIDE);
    p.part(ell(15 + x, 19 + y, 12.5, 9.5), SHELL).line(15 + x, 10 + y, 14 + x, 28 + y, '#4c241c').px(8 + x, 15 + y, '#ffe0b8', 3, 2).px(19 + x, 21 + y, '#4c241c', 2, 2).px(8 + x, 22 + y, '#4c241c', 2, 2);
    p.part(ell(28 + x, 17 + y, 6.6, 6), SHELL);
    // It's nearly all nose
    p.part(cap(32 + x, 18 + y, 39 + x, 24 + y, 1.9, 1.3), HIDE).line(34 + x, 18 + y, 38 + x, 13 + y, '#4c241c').px(38 + x, 12 + y, '#ffc890', 2, 2);
    if (pose === 'hurt') p.px(27 + x, 15 + y, K, 4, 1); else p.part(ell(29.5 + x, 15 + y, 2.4), EYE, { glow: true }).px(30 + x, 15 + y, K, 1, 1);
    // A bit of flour on it
    p.px(10 + x, 11 + y, '#fff8e8', 5, 1).px(9 + x, 12 + y, '#fff8e8', 3, 1).px(26 + x, 11 + y, '#fff8e8', 3, 1);
  }),
  limpet: foe(38, 30, (p, pose, y) => {
    const x = pose === 'attack' ? 3 : pose === 'hurt' ? -2 : 0, up = pose === 'attack' ? -3 : 0, SHELL: Ramp = ['#f4ecd8', '#b8a890', '#7c7068', '#4a4450'];
    p.part(ell(18 + x, 26, 13, 3.4), ['#ffc8a0', '#e08a68', '#a85848', '#6a3438']);
    p.part(poly([4 + x, 27 + up + y], [16 + x, 3 + up + y], [21 + x, 3 + up + y], [33 + x, 27 + up + y]), SHELL);
    for (let i = 0; i < 5; i++) p.line(18 + x, 4 + up + y, 7 + i * 6 + x, 26 + up + y, '#5a5258');
    p.part(ell(9 + x, 21 + up + y, 2.6, 2), MOSS).part(box(12 + x, 22 + up + y, 32 + x, 26 + up + y, 1), DARK);
    if (pose === 'hurt') p.px(17 + x, 24 + up + y, '#ffd060', 4, 1, true).px(25 + x, 24 + up + y, '#ffd060', 4, 1, true); else p.px(17 + x, 23 + up + y, '#ffd060', 3, 2, true).px(25 + x, 23 + up + y, '#ffd060', 3, 2, true);
  }),
  answerphone: foe(88, 70, (p, pose, y) => {
    const x = pose === 'attack' ? 4 : pose === 'hurt' ? -3 : 0, CASE: Ramp = ['#f4e8d0', '#cbb890', '#8e7a64', '#54464a'], a0 = pose === 'idle1' ? 0.5 : 0;
    p.part(box(8, 60, 80, 69, 3), CASE).part(box(4 + x, 14 + y, 82 + x, 62 + y, 6), CASE).part(box(10 + x, 19 + y, 76 + x, 45 + y, 4), DARK);
    // Two reels. They go round while it's looking at you
    for (const [cx, k] of [[28, 1], [58, 1.4]] as const) {
      p.part(ell(cx + x, 32 + y, 11), BRASS).part(ell(cx + x, 32 + y, 8), DARK);
      for (let i = 0; i < 3; i++) { const a = a0 * k + i * 2.094; p.line(cx + x, 32 + y, cx + x + Math.cos(a) * 9, 32 + y + Math.sin(a) * 9, '#c89a50'); }
      if (pose === 'hurt') p.px(cx - 4 + x, 32 + y, '#ff6a4a', 8, 1, true); else p.part(ell(cx + 1 + x, 32 + y, 4), pose === 'attack' ? REDS : EYE, { glow: true, line: false });
    }
    p.px(32 + x, 44 + y, '#6a4a3a', 24, 1);
    // One light, going on and off
    p.part(box(14 + x, 49 + y, 26 + x, 57 + y, 1.5), REDS, { glow: pose === 'idle1' || pose === 'attack' });
    for (let i = 0; i < 4; i++) p.part(box(31 + i * 11 + x, 49 + y, 39 + i * 11 + x, 57 + y, 1.5), i === 3 ? BRASS : IRON);
    // And the receiver, up on top, off the hook
    p.part(cap(20 + x, 9 + y, 66 + x, pose === 'attack' ? 2 : 9 + y, 4), DARK).part(ell(18 + x, 11 + y, 7, 5), DARK).part(ell(68 + x, (pose === 'attack' ? 4 : 11) + y, 7, 5), DARK);
  }),
  cuckoo: foe(84, 78, (p, pose, y) => {
    const x = pose === 'hurt' ? -2 : 0, out = pose === 'attack' ? 20 : pose === 'wind' ? 0 : pose === 'hurt' ? 3 : 9, WOOD: Ramp = ['#e8b078', '#b87844', '#7c4a30', '#4a2a22'], ROOF: Ramp = ['#a8d070', '#5e9848', '#3a6a38', '#224428'];
    // Its house, that it's come out with
    p.part(box(10 + x, 26, 54 + x, 74, 2), WOOD);
    for (let i = 0; i < 5; i++) p.line(12 + x, 34 + i * 9, 52 + x, 34 + i * 9, '#7c4a30');
    p.part(poly([2 + x, 32], [32 + x, 4], [62 + x, 32], [56 + x, 36], [32 + x, 14], [8 + x, 36]), ROOF).part(ell(32 + x, 19, 4, 4), BRASS);
    p.part(box(20 + x, 30 + 0, 46 + x, 56, 2), DARK).part(box(13 + x, 30, 20 + x, 56, 1), REDS).part(box(46 + x, 30, 51 + x, 56, 1), REDS);
    // Two weights, and a pendulum that's not sure
    p.line(18 + x, 74, 18 + x, 77, '#c89a50').line(46 + x, 74, 46 + x, 77, '#c89a50').part(ell((pose === 'idle1' ? 36 : 28) + x, 68, 5, 5), BRASS);
    // The spring, and what's on the end of it
    for (let i = 0; i < 7; i++) p.part(ell(30 + x + (i * out) / 7, 44 + y * (i / 7), 1.6, 4), IRON);
    const bx = 34 + out + x, by = 42 + y;
    p.part(ell(bx, by + 2, 11, 9), ['#a0d8ff', '#4a98d8', '#2c5c9c', '#1c3664']).part(ell(bx + 6, by - 8, 8, 7.4), ['#a0d8ff', '#4a98d8', '#2c5c9c', '#1c3664']).part(ell(bx - 3, by + 2, 6, 4.4), WING);
    p.part(poly([bx + 4, by - 15], [bx + 1, by - 22], [bx + 7, by - 17], [bx + 9, by - 23], [bx + 11, by - 15]), REDS);
    if (pose === 'attack') p.part(poly([bx + 12, by - 11], [bx + 24, by - 14], [bx + 14, by - 7]), BEAK).part(poly([bx + 12, by - 6], [bx + 22, by - 2], [bx + 11, by - 3]), BEAK); else p.part(poly([bx + 12, by - 10], [bx + 22, by - 6], [bx + 12, by - 4]), BEAK);
    if (pose === 'hurt') p.px(bx + 5, by - 9, K, 5, 1); else p.part(ell(bx + 8, by - 9, 2.6, 3), EYE, { glow: true }).px(bx + 8, by - 9, K, 2, 2);
  }),
  brolly: foe(48, 52, (p, pose, y) => {
    const x = pose === 'attack' ? 6 : pose === 'hurt' ? -3 : 0, C: Ramp = ['#ff9aa8', '#d8405a', '#9c2844', '#5e1a30'], w = pose === 'attack' ? 12 : 21;
    p.line(24 + x, 24 + y, 24 + x, 47 + y, '#d8a878').line(25 + x, 24 + y, 25 + x, 47 + y, '#74462e').part(cap(24 + x, 48 + y, 18 + x, 49 + y, 1.8), BARK).px(16 + x, 45 + y, '#a87048', 2, 4);
    p.part(and(ell(24 + x, 26 + y, w, 21), (_, yy) => yy < 27 + y), C);
    // Two ribs gone, and one pointing the wrong way
    for (let i = -1; i < 2; i++) p.line(24 + x, 6 + y, 24 + x + i * (w - 6), 26 + y, '#9c2844');
    for (let i = 0; i < 4; i++) p.part(ell(24 + x - w + (w / 4) * (i * 2 + 1), 27.4 + y, w / 4 - 0.4, 2.6), DARK, { line: false });
    p.px(24 + x, 2 + y, '#c8ccd8', 1, 4).line(24 + x + w, 26 + y, 24 + x + w + 3, 19 + y, '#c8ccd8');
    eyes(p, pose, 17 + x + (pose === 'attack' ? 2 : 0), 29 + x - (pose === 'attack' ? 2 : 0), 18 + y, 2.6);
  }),
  oddglove: foe(44, 48, (p, pose, y) => {
    const x = pose === 'attack' ? 5 : pose === 'hurt' ? -3 : 0, G: Ramp = ['#a8e8d0', '#4ab08a', '#2f7a68', '#1c4a48'], s = pose === 'attack' ? 4 : 0;
    // All four fingers up, and a thumb it's proud of
    for (let i = 0; i < 4; i++) p.part(cap(12 + i * 6 + x, 26 + y, 9 + i * 7.4 + x + s, 8 + y + Math.abs(i - 1.4) * 3, 3.3), G);
    p.part(cap(30 + x, 32 + y, 40 + x, 24 + y - s, 3.4), G).part(box(8 + x, 20 + y, 32 + x, 39, 5), G).part(box(9 + x, 38, 31 + x, 46, 1.5), PAPER);
    for (let i = 0; i < 5; i++) p.px(11 + i * 4 + x, 39, '#e8505a', 2, 7);
    // On a string, that goes to nobody
    p.line(9 + x, 44, 2, 40, '#e8505a').line(2, 40, 1, 46, '#e8505a');
    eyes(p, pose, 16 + x, 25 + x, 26 + y, 2.4); p.px(18 + x, 33 + y, K, 6, 1);
  }),
  hatstand: foe(56, 72, (p, pose, y) => {
    const x = pose === 'attack' ? 6 : pose === 'hurt' ? -4 : 0, lean = pose === 'attack' ? 6 : pose === 'idle1' ? 1 : 0;
    p.part(cap(28, 62, 14, 69, 2.4), BARK).part(cap(28, 62, 42, 69, 2.4), BARK).part(cap(28, 62, 28 + x + lean, 10 + y, 2.8), BARK);
    p.part(cap(28 + x + lean, 22 + y, 10 + x + lean, 16 + y, 2), BARK).part(cap(28 + x + lean, 22 + y, 46 + x + lean, 16 + y, 2), BARK).part(cap(28 + x, 34 + y, 44 + x, 30 + y, 1.8), BARK);
    const hat = (hx: number, hy: number, c: Ramp, tall: number) => p.part(box(hx - 6, hy - tall, hx + 6, hy, 2), c).part(box(hx - 10, hy - 1, hx + 10, hy + 1.6, 1), c);
    hat(28 + x + lean, 10 + y, IRON, 9); hat(10 + x + lean, 15 + y, REDS, 6); hat(46 + x + lean, 15 + y, BRASS, 6);
    // Somebody's scarf, and somebody's coat, and it's in the coat
    p.part(poly([17 + x, 30 + y], [38 + x, 28 + y], [42 + x, 56], [14 + x, 57]), CLOAK).part(box(24 + x, 26 + y, 34 + x, 32 + y, 2), REDS).px(26 + x, 32 + y, '#e8505a', 4, 14).px(27 + x, 45 + y, '#ffb0a0', 2, 2);
    eyes(p, pose, 22 + x, 33 + x, 39 + y, 2.6);
  }),
  seat: foe(48, 54, (p, pose, y) => {
    // One of those orange plastic ones, and it isn't bolted to the others any more
    const x = pose === 'attack' ? 5 : pose === 'hurt' ? -3 : 0, C: Ramp = ['#ffd0a0', '#f08040', '#b85428', '#6e3020'], shut = pose === 'attack' ? 12 : pose === 'idle1' ? 2 : 0;
    for (const [a, b] of [[14, 8], [34, 40], [20, 17], [30, 33]]) p.part(cap(a + x * 0.5, 36, b, 52, 1.4), IRON);
    p.part(poly([8 + x, 2 + y], [32 + x, 1 + y], [35 + x, 32 + y], [10 + x, 34 + y]), C).part(box(16 + x, 6 + y, 25 + x, 9 + y, 1.4), ['#7a3420', '#5a2418', '#44180f', '#44180f']);
    p.part(poly([9 + x, 33 + y], [36 + x, 31 + y], [45 + x, 36 + y - shut], [18 + x, 39 + y - shut]), C);
    for (let i = 0; i < 5; i++) p.part(poly([17 + i * 5.4 + x, 38 + y - shut], [21 + i * 5.4 + x, 37.6 + y - shut], [19 + i * 5.4 + x, 34 + y - shut]), PAPER, { line: false });
    eyes(p, pose, 18 + x, 28 + x, 17 + y, 3); p.px(30 + x, 26 + y, '#c8f0a0', 3, 2).px(31 + x, 28 + y, '#c8f0a0', 1, 2);
  }),
  blind: foe(62, 60, (p, pose, y) => {
    const x = pose === 'attack' ? 5 : pose === 'hurt' ? -4 : 0, W: Ramp = ['#c89878', '#8a5a44', '#5a3a34', '#38221f'], n = pose === 'attack' ? 9 : 6;
    p.part(box(5 + x, 3 + y, 55 + x, 57, 2), W).part(box(10 + x, 9 + y, 50 + x, 42 + y, 1), DARK);
    eyes(p, pose, 24 + x, 38 + x, 34 + y, 3.4);
    // A blind, and it's got the hang of using it
    for (let i = 0; i < n; i++) p.part(box(10 + x, 8 + i * 3.6 + y, 50 + x, 11 + i * 3.6 + y, 0.4), i % 2 ? PAPER : SHEET, { shade: 0.1 });
    p.part(box(18 + x, 11 + y, 43 + x, 21 + y, 1), PAPER).px(21 + x, 14 + y, '#b02838', 19, 2).px(24 + x, 17 + y, '#b02838', 13, 2);
    p.part(box(2 + x, 43 + y, 58 + x, 47 + y, 1), BRASS).line(48 + x, 11 + y, 51 + x, 30 + y, '#f0e0c0').part(ell(51 + x, 32 + y, 2), REDS);
    p.part(ell(10 + x, 41 + y, 4, 3), PAPER).part(ell(50 + x, 41 + y, 4, 3), PAPER);
  }),
  velvet: foe(64, 50, (p, pose, y) => {
    const x = pose === 'hurt' ? -3 : 0, a = pose === 'attack', post = (cx: number, h: number) => p.part(ell(cx, 46, 6.5, 2.6), BRASS).part(box(cx - 1.6, 48 - h, cx + 1.6, 46, 0.6), BRASS).part(ell(cx, 46 - h, 3.6), BRASS);
    post(11 + x, 33 + y); post(53 + x, 33 - y);
    // It goes up in the middle, and it's looking at you
    const top = a ? 4 : 24 + y * 2, q = (t: number): [number, number] => [11 + 42 * t + x, 16 + (a ? -1 : 1) * Math.sin(t * Math.PI) * (a ? 11 : 16) + (a ? 0 : y)];
    for (let i = 0; i < 12; i++) { const [ax, ay] = q(i / 12), [bx, by] = q((i + 1) / 12); p.part(cap(ax, ay, bx, by, 3.4), ['#ff9aa8', '#d0304a', '#8e1c38', '#541028'], { line: i % 11 === 0 }); }
    const [mx, my] = q(0.5); p.part(ell(mx, my, 9, 7), ['#ff9aa8', '#d0304a', '#8e1c38', '#541028']); eyes(p, pose, mx - 3, mx + 5, my - 1, 2.4); p.px(mx - 1, my + 3, K, 5, 1); void top;
  }),
  jobsworth: foe(84, 84, (p, pose, y) => {
    const x = pose === 'attack' ? 3 : pose === 'hurt' ? -3 : 0, W: Ramp = ['#d8b088', '#96684a', '#64443a', '#3c2824'], SUIT: Ramp = ['#8a94b8', '#565e84', '#3a4060', '#24283e'], SK: Ramp = ['#ffe0c8', '#e0b090', '#a87860', '#705048'];
    // A window, a grille, and somebody who's only ever been the top half of
    p.part(box(6, 6, 78, 82, 3), W).part(box(12, 13, 72, 54, 1), ['#3a3040', '#2a2230', '#1e1826', '#1e1826']).part(box(14, 0, 70, 9, 2), IRON).px(20, 3, '#ff7a5a', 6, 3, true).px(30, 3, '#ffd8a0', 32, 1).px(30, 5, '#ffd8a0', 24, 1);
    p.part(poly([22 + x, 55], [27 + x, 38 + y], [57 + x, 38 + y], [62 + x, 55]), SUIT).part(poly([38 + x, 38 + y], [46 + x, 38 + y], [42 + x, 52 + y]), PAPER).part(poly([41 + x, 40 + y], [44 + x, 40 + y], [44 + x, 51 + y], [42 + x, 54 + y], [40 + x, 51 + y]), REDS);
    p.part(ell(42 + x, 27 + y, 11, 12), SK).part(and(ell(42 + x, 24 + y, 11.6, 10), (_, yy) => yy < 19 + y), ['#a8a0b0', '#787084', '#544e60', '#383440']).part(cap(34 + x, 33.4 + y, 50 + x, 33.4 + y, 1.8, 1.2), ['#a8a0b0', '#787084', '#544e60', '#383440']);
    for (const e of [37, 48]) p.part(ell(e + x, 26 + y, 4), PAPER).px(e + 1 + x, 25 + y + (pose === 'hurt' ? 1 : 0), K, 2, pose === 'hurt' ? 1 : 3); p.line(33 + x, 20 + y, 39 + x, 22 + y, K).line(45 + x, 22 + y, 52 + x, 20 + y, K).px(42 + x, 26 + y, K, 2, 1);
    // The counter, a bell nobody's to ring, and a rubber stamp
    p.part(box(3, 54, 81, 61, 1.5), BRASS).part(box(11, 64, 39, 79, 1), W).part(box(45, 64, 73, 79, 1), W).part(ell(17, 52, 5, 3.6), BRASS).px(16, 47, '#fff0b0', 2, 2);
    const [sx, sy] = pose === 'attack' ? [74, 50] : pose === 'wind' ? [62, 24] : [64, 40 + y]; p.part(cap(57 + x, 44 + y, sx, sy, 3.2, 2.6), SUIT).part(box(sx - 5, sy + 2, sx + 6, sy + 7, 1), BARK).part(ell(sx, sy - 1, 3.4, 4), REDS).px(sx - 4, sy + 7, '#e8505a', 9, 1);
    for (let i = 0; i < 4; i++) p.px(20 + i * 14, 14, '#c89a50', 1, 40);
  }),
  board: boards('4'), board5: boards('5'), board0: boards('0'),
  audit: foe(100, 92, (p, pose, y) => {
    const x = pose === 'hurt' ? -4 : 0, a = pose === 'attack', V: Ramp = ['#a0f0b8', '#3aa868', '#227048', '#12402e'], COVER: Ramp[] = [REDS, ['#a8c8ff', '#4a78c8', '#2e4e90', '#1c2c5a'], BRASS, V, CLOAK];
    // Ledgers, all the way down
    for (let i = 0; i < 5; i++) { const w = [34, 30, 32, 27, 29][i], yy = 80 - i * 10, dx = [0, 2, -2, 1, -1][i] + (i > 2 ? x : 0); p.part(box(46 - w + dx, yy, 46 + w + dx, yy + 9, 1.5), COVER[i]).part(box(48 - w + dx, yy + 2, 45 + w + dx, yy + 7, 0.5), PAPER).px(48 - w + dx, yy + 4, '#d8c8a8', w * 2 - 4, 1); }
    // An adding machine on the top of it, and everything it's added up so far
    p.part(box(20 + x, 14 + y, 72 + x, 42 + y, 4), IRON).part(box(25 + x, 32 + y, 67 + x, 40 + y, 1), DARK);
    for (let i = 0; i < 8; i++) p.part(ell(28.5 + i * 5 + x, 36 + y, 1.8), i === 7 ? REDS : PAPER, { line: false });
    p.part(poly([34 + x, 41 + y], [58 + x, 41 + y], [60 + x, 60 + (a ? 14 : 0)], [52 + x, 64 + (a ? 16 : 0)], [36 + x, 58 + (a ? 14 : 0)]), PAPER); for (let i = 0; i < 4 + (a ? 3 : 0); i++) p.px(39 + x, 45 + y + i * 4, i === 3 ? '#e8505a' : '#a08c78', 13 - (i % 3) * 3, 1);
    // A green eyeshade. It hasn't got a forehead, but it's got the shade
    if (pose === 'hurt') p.px(32 + x, 25 + y, '#ffc040', 8, 1, true).px(52 + x, 25 + y, '#ffc040', 8, 1, true); else p.part(ell(36 + x, 25 + y, 5, 4.4), EYE, { glow: true }).part(ell(56 + x, 25 + y, 5, 4.4), EYE, { glow: true }).px(36 + x, 24 + y, K, 3, 4).px(56 + x, 24 + y, K, 3, 4);
    p.part(poly([14 + x, 20 + y], [24 + x, 8 + y], [68 + x, 8 + y], [80 + x, 20 + y], [70 + x, 18 + y], [22 + x, 18 + y]), V, { glow: false }).px(22 + x, 6 + y, '#12402e', 49, 3);
    // One arm for the handle, and one for the pen
    p.part(cap(20 + x, 30 + y, 8 + x, 38 + y, 3), IRON).part(cap(8 + x, 38 + y, 6 + x, a ? 50 : 26 + y, 2.4), IRON).part(ell(6 + x, a ? 52 : 24 + y, 4), REDS);
    p.part(cap(72 + x, 28 + y, 84 + x, a ? 44 : 34 + y, 3), IRON).part(cap(84 + x, a ? 44 : 34 + y, a ? 97 : 90 + x, a ? 62 : 12 + y, 2.2), REDS).px(a ? 96 : 89 + x, a ? 62 : 9 + y, '#ffffff', 2, 3);
  }),
  circular: foe(46, 40, (p, pose, y) => {
    // Three leaflets, holding hands
    const x = pose === 'attack' ? 4 : pose === 'hurt' ? -3 : 0, f = pose === 'idle1' ? 3 : 0;
    const page = (cx: number, cy: number, t: number, c: Ramp) => p.part(poly([cx - 9 + x, cy - 7 + t + y], [cx + 8 + x, cy - 9 - t + y], [cx + 10 + x, cy + 7 - t + y], [cx - 7 + x, cy + 9 + t + y]), c);
    page(12, 24, f, ['#fff6a0', '#ffd84a', '#e0a830', '#a07020']); page(34, 25, -f, ['#ffc8e0', '#ff88b8', '#d05890', '#883060']); page(23, 15, f - 1, PAPER);
    p.px(16 + x, 9 + y, '#e8484a', 13, 3).px(17 + x, 22 + y, '#a08c78', 11, 1).px(6 + x, 27 + y, '#a07020', 9, 1).px(30 + x, 29 + y, '#883060', 9, 1);
    eyes(p, pose, 20 + x, 27 + x, 17 + y, 2.2);
  }),
  donotbend: foe(56, 52, (p, pose, y) => {
    const x = pose === 'attack' ? 4 : pose === 'hurt' ? -3 : 0, BOX: Ramp = ['#f0d0a0', '#c89860', '#946638', '#5c3c26'], s = pose === 'idle1' ? 2 : 0;
    p.part(box(10, 46, 18, 51, 1), BARK).part(box(36, 46, 44, 51, 1), BARK);
    p.part(poly([4 + x, 12 + y + s], [48 + x, 10 + y + s], [51 + x, 47], [3 + x, 47]), BOX);
    // String, tape, and somebody's tried to bend it
    p.px(26 + x, 11 + y + s, '#fff0c8', 3, 36 - y - s).line(4 + x, 29 + y, 50 + x, 28 + y, '#fff0c8').line(4 + x, 30 + y, 50 + x, 29 + y, '#946638').part(poly([20 + x, 12 + y + s], [27 + x, 3 + y + s], [35 + x, 12 + y + s], [28 + x, 9 + y + s]), PAPER);
    p.px(7 + x, 37 + y * 0.5, '#e8484a', 15, 2).px(7 + x, 41, '#e8484a', 11, 2).part(box(37 + x, 34, 47 + x, 43, 0.5), REDS);
    eyes(p, pose, 34 + x, 43 + x, 21 + y + s, 2.8);
    p.line(33 + x, 16 + y + s, 38 + x, 18 + y + s, K).line(40 + x, 18 + y + s, 46 + x, 15 + y + s, K);
  }),
  second: foe(42, 46, (p, pose, y) => {
    const x = pose === 'attack' ? 4 : pose === 'hurt' ? -3 : 0, B: Ramp = ['#b8d8ff', '#5a8ad8', '#38589c', '#203464'];
    // A stamp, on its perforations
    for (let i = 0; i < 6; i++) { p.part(ell(5 + i * 6 + x, 4 + y, 2.4), PAPER).part(ell(5 + i * 6 + x, 42, 2.4), PAPER); }
    p.part(box(2 + x, 4 + y, 38 + x, 42, 0.5), PAPER).part(box(6 + x, 8 + y, 34 + x, 37, 0.5), B);
    p.part(ell(20 + x, 21 + y, 8, 9), PAPER).part(poly([11 + x, 14 + y], [13 + x, 6 + y], [17 + x, 11 + y], [20 + x, 5 + y], [23 + x, 11 + y], [27 + x, 6 + y], [29 + x, 14 + y]), BRASS);
    eyes(p, pose, 18 + x, 24 + x, 20 + y, 1.9); p.px(8 + x, 32, '#ffffff', 3, 3).px(9 + x, 32, '#ffffff', 2, 4);
    if (pose === 'attack') p.part(cap(24 + x, 26 + y, 36 + x, 30 + y, 2.6, 2), PINK); else p.px(19 + x, 26 + y, K, 5, 1);
  }),
  franker: foe(104, 88, (p, pose, y) => {
    const x = pose === 'hurt' ? -3 : 0, down = pose === 'attack' ? 26 : pose === 'wind' ? -9 : pose === 'hurt' ? -4 : y * 3, G: Ramp = ['#b8d0b0', '#6e9478', '#486a5c', '#2a4040'];
    // A chapel of a thing: a bed, two pillars, and a roof on
    p.part(box(4, 70, 98, 86, 3), G).part(box(8 + x, 18, 24 + x, 72, 2), G).part(box(74 + x, 18, 92 + x, 72, 2), G).part(poly([4 + x, 22], [50 + x, 3], [96 + x, 22], [94 + x, 30], [6 + x, 30]), G).part(ell(50 + x, 19, 7, 6), BRASS).px(47 + x, 18, K, 7, 1).px(50 + x, 15, K, 1, 5);
    p.part(box(26 + x, 40, 72 + x, 70, 1), DARK);
    // What it looks at you with
    if (pose === 'hurt') p.px(33 + x, 37, '#ffc040', 8, 1, true).px(58 + x, 37, '#ffc040', 8, 1, true); else p.part(ell(37 + x, 36, 5, 4.6), EYE, { glow: true }).part(ell(62 + x, 36, 5, 4.6), EYE, { glow: true }).px(37 + x, 35, K, 3, 4).px(62 + x, 35, K, 3, 4);
    // The arm, and the stamp on the end of it
    p.part(box(45 + x, 28, 55 + x, 42 + down, 1), IRON).part(box(34 + x, 40 + down, 66 + x, 48 + down, 2), BARK).part(box(37 + x, 47 + down, 63 + x, 51 + down, 0.5), REDS, { glow: pose === 'attack' });
    // One in, one out, and an ink pad
    p.part(poly([26 + x, 72], [72 + x, 72], [66 + x, 78], [30 + x, 78]), PAPER).px(36 + x, 74, '#e8484a', 22, 2);
    p.part(poly([90 + x, 60], [103, 64], [102, 72], [90 + x, 70]), PAPER).part(poly([90 + x, 66], [102, 71], [100, 78], [90 + x, 74]), PAPER).px(94 + x, 68, '#e8484a', 5, 1);
    for (let i = 0; i < 4; i++) p.part(ell(16 + x, 30 + i * 10, 3, 3), i % 2 ? BRASS : REDS, { glow: pose === 'idle1' && i === 1 });
    p.part(cap(84 + x, 40, 95 + x, pose === 'attack' ? 58 : 32, 2.4), IRON).part(ell(96 + x, pose === 'attack' ? 60 : 30, 4), REDS);
  }),
  redpen: foe(64, 88, (p, pose, y) => {
    const x = pose === 'attack' ? 6 : pose === 'hurt' ? -4 : 0, lean = pose === 'attack' ? 10 : pose === 'wind' ? -7 : 0, RED: Ramp = ['#ff9a90', '#e83a40', '#a81c34', '#64102a'];
    // Stood on its point, with its lid pushed on the other end
    p.part(poly([24 + x + lean, 70], [38 + x + lean, 70], [31 + x + lean, 86]), BRASS).part(poly([29 + x + lean, 81], [33 + x + lean, 81], [31 + x + lean, 87]), REDS, { glow: true, line: false });
    p.part(poly([19 + x, 22 + y], [43 + x, 22 + y], [39 + x + lean, 71], [23 + x + lean, 71]), RED).part(box(17 + x, 4 + y, 45 + x, 24 + y, 4), RED).part(box(42 + x, 8 + y, 47 + x, 36 + y, 1.5), BRASS);
    p.line(24 + x, 28 + y, 26 + x + lean, 66, '#ffb8b0');
    // Half-moon glasses. It looks over them
    if (pose === 'hurt') p.px(24 + x, 38 + y, K, 5, 1).px(34 + x, 38 + y, K, 5, 1); else p.part(ell(27 + x, 36 + y, 3.4, 4), EYE, { glow: true }).part(ell(37 + x, 36 + y, 3.4, 4), EYE, { glow: true }).px(28 + x, 37 + y, K, 2, 3).px(38 + x, 37 + y, K, 2, 3);
    p.line(22 + x, 42 + y, 32 + x, 42 + y, '#fff0b0').line(33 + x, 42 + y, 43 + x, 42 + y, '#fff0b0').line(20 + x, 31 + y, 30 + x, 33 + y, K).line(34 + x, 33 + y, 43 + x, 30 + y, K);
    p.line(28 + x, 50 + y, 36 + x, 49 + y, K);
    if (pose === 'attack') for (let i = 0; i < 3; i++) p.line(44 + i * 3, 78 - i * 2, 60, 62 + i * 8, '#ff4048', true);
  }),
  stapler: foe(100, 60, (p, pose, y) => {
    const x = pose === 'attack' ? 4 : pose === 'hurt' ? -3 : 0, up = pose === 'attack' ? 3 : pose === 'wind' ? -24 : pose === 'hurt' ? 2 : -8 + y * 2;
    p.part(box(6, 48, 94, 57, 3), DARK).part(box(10 + x, 43, 90 + x, 50, 2), IRON);
    // Bottom teeth. One's missing
    for (let i = 0; i < 6; i++) if (i !== 3) p.part(poly([48 + i * 7 + x, 44], [51 + i * 7 + x, 36], [54 + i * 7 + x, 44]), PAPER);
    // And the top of its head, on a hinge
    p.part(poly([8 + x, 44], [8 + x, 26 + y], [20 + x, 18 + y], [88 + x, 24 + up], [94 + x, 32 + up], [88 + x, 38 + up], [24 + x, 42]), REDS).part(poly([26 + x, 36 + y], [86 + x, 35 + up], [86 + x, 39 + up], [26 + x, 42]), IRON).part(ell(15 + x, 38, 5, 5), BRASS);
    for (let i = 0; i < 6; i++) p.part(poly([48 + i * 7 + x, 38 + up * 0.85 - 2], [51 + i * 7 + x, 46 + up * 0.85 - 2], [54 + i * 7 + x, 38 + up * 0.85 - 2]), PAPER);
    if (pose === 'hurt') p.px(62 + x, 26 + up, '#ffd860', 6, 1, true); else p.part(ell(64 + x, 26 + up, 4, 4.4), EYE, { glow: true }).px(66 + x, 26 + up, K, 2, 4);
    p.line(26 + x, 24 + y, 56 + x, 24 + up * 0.7, '#ffb0a0');
  }),
  gnome: foe(34, 50, (p, pose, y) => {
    const x = pose === 'attack' ? 3 : pose === 'hurt' ? -2 : 0, BLUE: Ramp = ['#a8c8ff', '#4a78c8', '#2c4a88', '#1a2c58'];
    p.part(box(8 + x, 42, 14 + x, 49, 1.6), BARK).part(box(17 + x, 42, 23 + x, 49, 1.6), BARK);
    p.part(poly([6 + x, 44], [8 + x, 26 + y], [23 + x, 26 + y], [25 + x, 44]), BLUE).px(7 + x, 38 + y, '#5a3018', 17, 2).px(14 + x, 37 + y, '#ffd24a', 4, 4);
    p.part(ell(16 + x, 22 + y, 7, 6), ['#ffe0c8', '#f0b090', '#c07860', '#804838']);
    p.part(poly([9 + x, 22 + y], [23 + x, 22 + y], [22 + x, 30 + y], [16 + x, 37 + y], [10 + x, 30 + y]), PAPER).part(poly([7 + x, 19 + y], [16 + x, 1 + y], [25 + x, 19 + y]), REDS).part(ell(20 + x, 23 + y, 2.4, 2), ['#ffc8b0', '#f08870', '#b85048', '#803030']);
    if (pose === 'hurt') p.px(13 + x, 20 + y, K, 3, 1).px(20 + x, 20 + y, K, 3, 1); else p.px(14 + x, 19 + y, K, 2, 3).px(20 + x, 19 + y, K, 2, 3).px(14 + x, 19 + y, '#ffffff', 1, 1, true).px(20 + x, 19 + y, '#ffffff', 1, 1, true);
    // The rod. Nothing on it. There never has been
    const tip: [number, number] = pose === 'attack' ? [33, 20] : [31, 9 + y];
    p.line(18 + x, 34 + y, tip[0], tip[1], '#d8a060').line(19 + x, 34 + y, tip[0], tip[1] + 1, '#8a5a30').part(ell(20 + x, 33 + y, 2.4), ['#ffe0c8', '#f0b090', '#c07860', '#804838']).line(tip[0], tip[1], tip[0], pose === 'attack' ? 30 : 34, '#e8f0ff');
  }),
  grind: foe(84, 84, (p, pose, y) => {
    const x = pose === 'attack' ? 5 : pose === 'hurt' ? -3 : 0, a0 = pose === 'idle1' ? 0.13 : 0, cx = 40 + x, cy = 44 + y, GRIT: Ramp = ['#f4ecd8', '#c4b8a4', '#8e8478', '#585060'];
    p.part(box(8, 74, 76, 83, 2), BARK).part(box(16, 66, 24, 78, 1), BARK).part(box(58, 66, 66, 78, 1), BARK);
    p.part(ell(cx, cy, 35), GRIT);
    // Furrows, going round
    for (let k = 0; k < 14; k++) { const a = a0 + (k / 14) * 6.283; p.line(cx + Math.cos(a) * 17, cy + Math.sin(a) * 17, cx + Math.cos(a + 0.24) * 33, cy + Math.sin(a + 0.24) * 33, '#6a6060').line(cx + Math.cos(a) * 17 + 1, cy + Math.sin(a) * 17, cx + Math.cos(a + 0.24) * 33 + 1, cy + Math.sin(a + 0.24) * 33, '#e0d4c0'); }
    p.part(ell(cx, cy, 16), IRON).part(ell(cx + 2, cy, 13), DARK);
    if (pose === 'hurt') p.px(cx - 6, cy - 3, '#ffb040', 6, 2, true).px(cx + 5, cy - 3, '#ffb040', 6, 2, true);
    else p.part(ell(cx - 2, cy - 3, 3, 3.6), EYE, { glow: true, line: false }).part(ell(cx + 8, cy - 3, 2.8, 3.4), EYE, { glow: true, line: false }).px(cx - 6, cy - 8, IRON[1], 7, 2).px(cx + 5, cy - 8, IRON[1], 7, 2);
    // Teeth. It's what it does
    for (let i = 0; i < 6; i++) p.px(cx - 7 + i * 3, cy + 5 + (pose === 'attack' ? (i % 2) * 2 : i % 2), '#fff6e0', 2, 4);
    p.part(cap(cx - 34, cy - 24, cx - 22, cy - 36, 3), IRON).part(cap(cx + 24, cy - 36, cx + 34, cy - 26, 3), IRON);
  }),
  turnstile: foe(104, 96, (p, pose, y) => {
    const x = pose === 'attack' ? 4 : pose === 'hurt' ? -3 : 0;
    const arm = (a: number, far: boolean) => { const cx = 56 + x, cy = 50 + y, r = 34, ex = cx + Math.cos(a) * r * 1.25, ey = cy + Math.sin(a) * r * 0.8; p.part(cap(cx, cy, ex, ey, 3.4), far ? IRON : BRASS).part(ell(ex, ey, 5), far ? BRASS : REDS); };
    const a0 = pose === 'attack' ? 0.35 : pose === 'wind' ? -0.4 : pose === 'idle1' ? -0.05 : 0;
    arm(a0 - 2.4, true);
    // Two great stone feet, and a gatehouse on them
    p.part(box(18 + x * 0.3, 74, 42 + x * 0.3, 95, 4), STONE, { shade: 0.1 }).part(box(52, 74, 78, 95, 4), STONE);
    p.part(box(20 + x * 0.6, 28 + y, 76 + x * 0.6, 82 + y, 6), STONE);
    const r = seeded(9);
    for (let j = 0; j < 6; j++) for (let i = 0; i < 5; i++) { const bx = 22 + i * 12 + (j % 2) * 6 + x * 0.6, by = 34 + j * 8 + y; if (bx < 70) p.px(bx, by, '#565c70', 9, 1).px(bx + 9, by - 6, '#565c70', 1, 6); if (r() > 0.7) p.px(bx + 2, by - 3, '#8cc84a', 3, 2); }
    p.part(box(36 + x, 34 + y, 76 + x, 70 + y, 5), IRON).part(ell(56 + x, 51 + y, 15), BRASS).part(ell(56 + x, 51 + y, 10), IRON);
    // Head: a lamp that says STOP
    p.part(poly([22 + x, 30 + y], [28 + x, 6 + y], [68 + x, 6 + y], [76 + x, 30 + y]), STONE).part(box(24 + x, 2 + y, 74 + x, 9 + y, 2), BRASS);
    p.part(box(36 + x, 12 + y, 73 + x, 26 + y, 3), ['#241830', '#1c1228', '#140c20', '#140c20']);
    const ey = pose === 'hurt' ? REDS : FLAME;
    for (const ex of [46, 63]) p.part(pose === 'hurt' ? box(ex - 4 + x, 18 + y, ex + 4 + x, 20 + y, 0) : ell(ex + x, 19 + y, 4.6), ey, { glow: true, line: false });
    p.part(box(44 + x, -1 + y, 54 + x, 4 + y, 2), REDS, { glow: pose === 'attack' });
    // NOW SERVING
    p.part(box(47 + x, 46 + y, 66 + x, 57 + y, 1), ['#180c14', '#180c14', '#180c14', '#180c14']);
    const n = '#ff6a4a', dig = (dx: number, on: string) => { const g = [[0, 0, 3, 1], [0, 0, 1, 3], [2, 0, 1, 3], [0, 3, 3, 1], [0, 3, 1, 4], [2, 3, 1, 4], [0, 6, 3, 1]]; [...on].forEach((c) => { const [a, b, w, h] = g[+c]; p.px(dx + a + x, 48 + b + y, n, w, h, true); }); };
    dig(49, '012456'); dig(54, '012456'); dig(59, '25');
    arm(a0 - 0.35, false); arm(a0 + 1.75, false);
    p.part(ell(56 + x, 64 + y, 0.1), BRASS);
    for (const [mx, my, w] of [[20, 28, 10], [66, 80, 12], [22, 74, 9]]) p.part(not(ell(mx + x * 0.5, my + y, w * 0.7, 3), box(0, my + 2 + y, 104, 99, 0)), MOSS);
  }),
};
