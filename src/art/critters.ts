// Whatever else lives there. Not very big, and none of it wants a fight. (`a`: sat about. `b`: going somewhere)
import { K, box, cap, ell, poly, sheet, type Pix, type Ramp, type Sheet } from './pix';

const GREY: Ramp = ['#ffffff', '#e0e4f0', '#a8b0c8', '#707890'], BROWN: Ramp = ['#e8c090', '#b07c50', '#805438', '#543426'], FAWN: Ramp = ['#f8e0b8', '#d0a878', '#a07c54', '#6c5038'], GINGER: Ramp = ['#ffd098', '#f09840', '#c06c28', '#7c401c'], RED: Ramp = ['#ffa088', '#e8503c', '#b0302c', '#701c24'], TIN: Ramp = ['#ffffff', '#b8c0d8', '#7c84a4', '#484e6c'], PAPER: Ramp = ['#ffffff', '#fff8e8', '#e0d4bc', '#b0a088'], FISH: Ramp = ['#ffffff', '#a8dcf0', '#5898c8', '#305c90'];
type F = (p: Pix) => void;
/** They all look right: it's easier that way. */
const bird = (body: Ramp, front: Ramp, beak: string, k = 0): Record<string, F> => {
  const sat = (peck: boolean): F => (p) => { const h = peck ? 5 : 0; p.part(poly([1, 7], [6, 8], [5, 11], [1, 9]), body).part(ell(8, 10, 4.6 + k, 3.4 + k * 0.6), body).part(ell(10, 11, 2.6 + k * 0.5, 2.3), front, { line: false }).part(ell(11.5 + (peck ? 1 : 0), 6.5 + h, 2.7), body).px(12 + (peck ? 1 : 0), 6 + h, K).px(14 + (peck ? 0 : 0), 7 + h, beak, 2, 1).px(7, 13, beak, 1, 2).px(10, 13, beak, 1, 2).outline(); };
  const fly = (up: boolean): F => (p) => { p.part(poly([1, 6], [5, 8], [4, 10]), body).part(ell(8, 9, 4.6 + k, 2.6), body).part(ell(12, 7.5, 2.5), body).px(13, 7, K).px(15, 8, beak, 1, 1).part(up ? poly([5, 8], [3, 1], [8, 1], [10, 8]) : poly([5, 9], [2, 14], [7, 14], [10, 9]), body).outline(); };
  return { a0: sat(false), a1: sat(true), b0: fly(true), b1: fly(false) };
};
const CRITTERS = {
  sparrow: () => sheet(18, 16, bird(BROWN, FAWN, '#f0b040')),
  robin: () => sheet(18, 16, bird(BROWN, RED, '#f0b040')),
  gull: () => sheet(18, 16, bird(GREY, ['#ffffff', '#ffffff', '#f0f0f8', '#d0d4e0'], '#f0a030', 0.8)),
  crow: () => sheet(18, 16, bird(['#8088b0', '#484c70', '#2c2e4c', '#181a30'], ['#8088b0', '#484c70', '#2c2e4c', '#181a30'], '#c8a860', 0.6)),
  // Somebody folded it
  paperbird: () => { const f = (wing: number): F => (p) => { p.part(poly([1, 5], [8, 9], [13, 5], [17, 6], [12, 12], [6, 13]), PAPER).part(poly([5, 10], [6 - wing, 9 - wing * 4], [11, 9]), PAPER).outline('#6870a8'); }; return sheet(18, 16, { a0: f(0.6), a1: f(0.9), b0: f(2), b1: f(-1) }); },
  rabbit: () => {
    const sat = (ear: number): F => (p) => { p.part(ell(3, 12, 2), PAPER).part(ell(7, 11, 5, 4), FAWN).part(cap(11, 6, 10 - ear, 1, 1.3), FAWN).part(cap(13, 6, 13, 1 + ear, 1.3), FAWN).part(ell(12, 8, 3.1, 2.8), FAWN).px(13, 7, K, 1, 2).px(15, 9, '#e89090').outline(); };
    const go = (out: boolean): F => (p) => { p.part(ell(2, 9, 1.8), PAPER).part(ell(8, 9, 5.6, 3), FAWN).part(cap(11, 6, 7, 3, 1.3), FAWN).part(ell(13, 8, 2.9, 2.5), FAWN).part(out ? cap(4, 11, 1, 13, 1.4) : cap(6, 12, 9, 14, 1.4), FAWN).part(out ? cap(12, 11, 16, 13, 1.2) : cap(11, 12, 8, 14, 1.2), FAWN).px(14, 7, K, 1, 2).outline(); };
    return sheet(18, 16, { a0: sat(0), a1: sat(1), b0: go(true), b1: go(false) });
  },
  crab: () => { const f = (k: number, up: number): F => (p) => { for (const s of [-1, 1]) { for (let i = 0; i < 3; i++) p.line(9 + s * 4, 10, 9 + s * (6 + i * 1.3), 14 - ((i + k) % 2), '#b0302c'); p.part(ell(9 + s * 6.4, 6 - up, 2.1), RED).px(9 + s * 6, 4 - up, K); } p.part(ell(9, 10, 5, 3.2), RED).px(7, 6, K, 1, 2).px(10, 6, K, 1, 2).outline(); }; return sheet(18, 16, { a0: f(0, 0), a1: f(0, 2), b0: f(0, 1), b1: f(1, 1) }); },
  // You wind it up. (It isn't clear who does)
  mouse: () => { const f = (k: number): F => (p) => { p.line(3, 12, 0, 10 - k, '#e07898').part(ell(8, 11, 4.6, 3), TIN).part(poly([10, 8], [16, 12], [10, 13]), TIN).part(ell(10, 8, 1.8), TIN).px(13, 10, K).px(7, 14, '#484e6c', 2, 1).px(11, 14, '#484e6c', 2, 1).part(box(6, 4, 7, 9, 0), ['#ffe89a', '#e0a840', '#a87028', '#6a4018']); if (k % 2) p.part(box(4, 3, 9, 5, 0), ['#ffe89a', '#e0a840', '#a87028', '#6a4018']); else p.part(box(6, 2, 7, 6, 0), ['#ffe89a', '#e0a840', '#a87028', '#6a4018']); p.outline(); }; return sheet(18, 16, { a0: f(0), a1: f(0), b0: f(0), b1: f(1) }); },
  cat: () => {
    const sat = (tail: number, love = false): F => (p) => { p.part(cap(6, 19, 2, 17 - tail, 1.3), GINGER).part(ell(9, 16, 4.6, 5), GINGER).part(ell(11, 18, 2, 3), PAPER, { line: false }).part(poly([8, 7], [8, 3], [11, 6]), GINGER).part(poly([13, 6], [16, 3], [16, 8]), GINGER).part(ell(12, 9, 4.2, 3.5), GINGER); if (love) p.px(10, 9, K, 2, 1).px(14, 9, K, 2, 1); else p.px(11, 8, K, 1, 2).px(14, 8, K, 1, 2); p.px(13, 10, '#e07880').px(7, 13, '#c06c28', 3, 1).px(6, 16, '#c06c28', 3, 1).outline(); if (love) p.px(17, 0, '#ff6080', 2, 2).px(20, 0, '#ff6080', 2, 2).px(17, 2, '#ff6080', 5, 1).px(18, 3, '#ff6080', 3, 1).px(19, 4, '#ff6080'); };
    const go = (k: number): F => (p) => { p.part(cap(4, 13, 1, 7, 1.2), GINGER); for (const [x, d] of [[5, k], [8, -k], [13, k], [15, -k]]) p.part(cap(x, 15, x + d * 1.4, 20, 1.1), GINGER); p.part(ell(9, 14, 6, 3.3), GINGER).part(poly([14, 9], [14, 5], [17, 8]), GINGER).part(poly([18, 8], [21, 5], [21, 10]), GINGER).part(ell(17, 11, 3.8, 3.2), GINGER).px(17, 10, K, 1, 2).px(20, 10, K, 1, 2).px(7, 11, '#c06c28', 1, 4).px(10, 11, '#c06c28', 1, 4).outline(); };
    return sheet(24, 22, { a0: sat(0), a1: sat(3), love: sat(3, true), b0: go(1), b1: go(-1) });
  },
  butterfly: () => { const f = (k: number, c: Ramp): F => (p) => { for (const s of [-1, 1]) p.part(ell(5 + s * k, 3.6, Math.max(0.8, k), 2.6), c, { line: false }).part(ell(5 + s * k * 0.8, 6.6, Math.max(0.6, k * 0.7), 1.8), c, { line: false }); p.px(5, 2, K, 1, 6); }; return sheet(11, 10, { a0: f(1, GINGER), a1: f(2.4, GINGER), b0: f(2.4, GINGER), b1: f(0.8, GINGER) }); },
  fish: () => { const f = (k: number): F => (p) => { p.part(poly([1, 4 + k], [6, 8], [1, 12 - k]), FISH).part(ell(10, 8, 5.4, 3), FISH).px(13, 7, K).outline('#24406c'); }; return sheet(18, 16, { a0: f(0), a1: f(1), b0: f(0), b1: f(2) }); },
} satisfies Record<string, () => Sheet>;
export type CritterId = keyof typeof CRITTERS;
const had = new Map<CritterId, Sheet>();
export const critter = (k: CritterId): Sheet => { let s = had.get(k); if (!s) had.set(k, (s = CRITTERS[k]())); return s; };
