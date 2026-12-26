// What's in the wood. Facing right, as everybody is; two frames of standing about, one of having a go, and one of being hit.
import type { FoeId } from '../game/data';
import { K, Pix, and, box, cap, ell, not, poly, seeded, sheet, type Ramp, type Sheet } from './pix';

const MOSS: Ramp = ['#d8f08a', '#8cc84a', '#4e8c38', '#2a5a34'], STONE: Ramp = ['#d0d4d8', '#9aa0a8', '#6a7080', '#454a5e'], BARK: Ramp = ['#d8a878', '#a87048', '#74462e', '#46281e'];
const PAPER: Ramp = ['#ffffff', '#f6efdc', '#d8c8a8', '#a08c78'], CLOAK: Ramp = ['#b088e0', '#7a50b8', '#4c2f86', '#2e1c58'], BRASS: Ramp = ['#fff0b0', '#f0c050', '#b88028', '#74481c'], IRON: Ramp = ['#a8b0c8', '#6a7290', '#444a68', '#282c46'];
const EYE: Ramp = ['#fff8c0', '#ffe14a', '#ffc040', '#ff9a20'], FLAME: Ramp = ['#ffffff', '#fff1a0', '#ffb040', '#ff7a20'], REDS: Ramp = ['#ffb0a0', '#e8505a', '#b02838', '#701828'];

type D = (p: Pix, pose: string, y: number) => void;
const foe = (w: number, h: number, d: D) => (): Sheet => sheet(w, h, Object.fromEntries(['idle0', 'idle1', 'attack', 'hurt'].map((pose) => [pose, (p: Pix) => { d(p, pose, pose === 'idle1' ? 1 : 0); p.outline(); }])));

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

export const FOE_ART: Record<FoeId, () => Sheet> = {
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
  turnstile: foe(104, 96, (p, pose, y) => {
    const x = pose === 'attack' ? 4 : pose === 'hurt' ? -3 : 0;
    const arm = (a: number, far: boolean) => { const cx = 56 + x, cy = 50 + y, r = 34, ex = cx + Math.cos(a) * r * 1.25, ey = cy + Math.sin(a) * r * 0.8; p.part(cap(cx, cy, ex, ey, 3.4), far ? IRON : BRASS).part(ell(ex, ey, 5), far ? BRASS : REDS); };
    const a0 = pose === 'attack' ? 0.35 : pose === 'idle1' ? -0.05 : 0;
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
