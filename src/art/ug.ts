// ULTRAGUY. There are four of him, all drawn by the same hand: LOOK says which one's in the game, till somebody picks another (OPTIONS, in the menu).
// (To try one on while it's being made: ?ug=traveller)
import { K, Pix, and, box, cap, ell, not, poly, sheet, type Ramp, type Sheet } from './pix';
const ORANGE: Ramp = ['#ffe4b0', '#ffae4c', '#ee8226', '#a84e1c'], DORANGE: Ramp = ['#ffb868', '#e07c28', '#b0561c', '#743612'], SUIT: Ramp = ['#8c84b4', '#564e7c', '#3a3358', '#241f3c'], STEEL: Ramp = ['#eef2fa', '#b8c0d0', '#8a8fa8', '#55607a'];
const VISOR: Ramp = ['#e8fff8', '#8cf8dc', '#4ee0ba', '#2aa088'], CLOAK: Ramp = ['#9ad0e8', '#4a84b4', '#2f5a8c', '#1e3860'], ROLL: Ramp = ['#fff4d8', '#e4cc98', '#b8945c', '#7c5c38'], RED: Ramp = ['#ff9a8a', '#e84a44', '#b02c3a', '#701c30'];
export interface Kind { w: number; h: number; /** Half the helmet, across and down, and how round. */ hx: number; hy: number; hr: number; /** Half the chest, how long, how long his legs are. */ bx: number; by: number; leg: number; foot: number; stride: number; /** How thick his arms are. */ arm: number; cloak?: boolean; crest?: boolean; pads?: boolean }
/** `scarf`: somebody else's. GUY's got one (cast.ts). */
export function hero(o: Kind, scarf?: Ramp): Sheet {
  const f: Record<string, (p: Pix) => void> = {};
  for (const dir of ['s', 'n', 'e'] as const) for (let step = 0; step < 4; step++) f[`${dir}${step}`] = (p) => draw(p, dir, step);
  f.blink = (p) => draw(p, 's', 0, undefined, true);
  for (const pose of ['idle0', 'idle1', 'attack', 'cast', 'hurt', 'wait', 'win', 'down']) f[pose] = (p) => draw(p, 'e', 0, pose);
  // Where a shot comes out, when he's pointing it
  return { ...sheet(o.w, o.h, f), muzzle: [o.arm + 10.5, o.leg + o.by - 3.4], close: Math.round(Math.max(o.h * 0.66, o.hx * 2 + 5) / 2) * 2 };
  function draw(p: Pix, dir: 's' | 'n' | 'e', step: number, pose?: string, blink = false): void {
    const { hx, hy, hr, bx, by } = o, cx = o.w / 2 - (dir === 'e' ? 1 : 0), ground = o.h - 1, side = dir === 'e', V = VISOR;
    if (pose === 'down') {
      const g = ground - hy;
      p.part(box(2, ground - 6, 7, ground - 0.5, 1.5), ORANGE).part(box(6, ground - bx * 1.5, 7 + by, ground, 2.5), SUIT).part(box(8, ground - bx * 1.7, 8 + by, ground, 3), ORANGE);
      if (o.cloak) p.part(poly([4, ground - 4], [10 + by, ground - bx * 1.8], [11 + by, ground], [2, ground]), CLOAK);
      p.part(box(8 + by, g - hy + 0.5, Math.min(o.w - 1, 8 + by + hx * 1.8), ground, hr), ORANGE).part(box(11 + by, g - hy * 0.55, 8 + by + hx * 1.5, g + hy * 0.7, 2), ['#3c8c80', '#2a7068', '#1e5450', '#143c3c']).outline();
      return;
    }
    const wait = pose === 'wait' ? 3 : 0, dip = pose === 'idle1' || step % 2 ? 1 : 0, lean = pose === 'attack' ? 1.5 : pose === 'hurt' ? -2.5 : 0;
    const y = dip + wait, hip = ground - o.leg + y * 0.6, top = ground - o.leg - by + y, head = top - hy + 1.6, x = cx + lean, sw = step === 1 ? o.stride : step === 3 ? -o.stride : 0, F = o.foot;
    const limb = (ax: number, ay: number, bx2: number, by2: number, r: Ramp = SUIT, k = o.arm) => p.part(cap(ax, ay, bx2, by2, k), r);
    const glove = (gx: number, gy: number, r: Ramp = ORANGE) => p.part(ell(gx, gy, o.arm + 0.7), r);
    /** What he's got for a right hand. */
    const gun = (ax: number, ay: number, dx: number, dy: number, lit = false) => {
      const n = Math.hypot(dx, dy), u = dx / n, v = dy / n, L = o.arm + 6;
      p.part(cap(ax, ay, ax + u * (L - 2), ay + v * (L - 2), o.arm + 1, o.arm + 1.4), ORANGE).part(cap(ax + u * (L - 1.5), ay + v * (L - 1.5), ax + u * L, ay + v * L, o.arm + 1.1), STEEL);
      p.part(ell(ax + u * (L + 1), ay + v * (L + 1), lit ? o.arm + 0.4 : o.arm - 0.7), lit ? ['#ffffff', '#d8fff4', '#8cf8dc', '#4ee0ba'] : V, { glow: true, line: false });
    };
    const shoulder = top + 3, reach = by - 0.5;
    // Legs. One goes forward as the other goes back, by the same amount
    const boot = (bx0: number, up: number, r: Ramp) => p.part(side ? box(bx0 - F * 0.75, ground - F * 1.15 - up, bx0 + F * 1.05, ground - up, 1.6) : box(bx0 - F * 0.75, ground - F * 1.15 - up, bx0 + F * 0.75, ground - up, 1.6), r);
    const cloakSide = () => { const s = dip * 1.2 + (pose === 'attack' ? -3 : 0) - Math.abs(sw) * 0.5; p.part(poly([x + 2, top + 0.5], [x - bx + 1, top + 1], [x - bx - 3 + s, ground - 4 - dip], [x - 1 + s * 0.4, ground - 3.5 - dip], [x + 1, hip]), CLOAK); };
    if (side) {
      const rest = step === 0 ? -1.2 : step === 2 ? 1.2 : 0, far = pose ? 3.4 : -sw - rest, near = pose ? -3 : sw + rest, upF = pose ? 0 : step === 1 ? 1 : 0, upN = pose ? 0 : step === 3 ? 1 : 0;
      // The far arm
      if (pose === 'win') { limb(x + 2, shoulder, x + 6, head - 2, SUIT); glove(x + 6.5, head - 3.5, DORANGE); }
      else if (pose === 'cast') { limb(x + 2, shoulder + 1, x + 7, shoulder - 1, SUIT); glove(x + 8, shoulder - 2, DORANGE); }
      else if (pose === 'attack' || pose === 'wait') { limb(x + 2, shoulder + 1, x + 6, shoulder + 3, SUIT); glove(x + 6.5, shoulder + 3, DORANGE); }
      else { limb(x + 1, shoulder + 1, x + 2 + (pose ? 3 : sw * 0.8), top + reach, SUIT); glove(x + 2.4 + (pose ? 3 : sw * 0.9), top + reach + 1, DORANGE); }
      limb(cx + 0.5, hip, cx + 0.5 + far, ground - 3 - upF, SUIT, 2); boot(cx + 0.5 + far, upF, DORANGE);
      limb(cx - 0.5, hip, cx - 0.5 + near, ground - 3 - upN, SUIT, 2.2); boot(cx - 0.5 + near, upN, ORANGE);
      if (o.cloak) { p.part(cap(x - bx + 0.5, top - 0.2, x - bx + 0.5, top + 0.4, 2.6), ROLL); }
      else p.part(box(x - bx - 2.6, top + 1, x - bx + 3, top + by - 2.5, 1.5), STEEL);
      p.part(box(x - bx + 1.2, top + by * 0.45, x + bx - 1.2, hip + 1.6, 1.5), SUIT).part(box(x - bx + 0.8, top, x + bx - 0.6, top + by * 0.72, 2.4), ORANGE);
      p.part(ell(x + bx - 2, top + by * 0.38, 1.3, 1.6), V, { glow: true });
      if (o.cloak) cloakSide();
    } else {
      const l = step === 1 ? 2.4 : 0, r = step === 3 ? 2.4 : 0, gap = Math.max(F * 0.8, bx * 0.55), gs = dir === 's' ? -1 : 1;
      limb(cx - gap, hip, cx - gap, ground - 3 - l, SUIT, 2.2); limb(cx + gap, hip, cx + gap, ground - 3 - r, SUIT, 2.2); boot(cx - gap, l, ORANGE); boot(cx + gap, r, ORANGE);
      const swing = (s: number) => (s < 0 ? r : l) * 0.9;
      if (o.cloak && dir === 's') p.part(poly([cx - bx, top + 1], [cx + bx, top + 1], [cx + bx + 5, ground - 3.4 + dip], [cx - bx - 5, ground - 3.4 + dip]), [CLOAK[2], CLOAK[2], CLOAK[3], CLOAK[3]]);
      p.part(box(cx - bx + 1.2, top + by * 0.45, cx + bx - 1.2, hip + 1.6, 1.5), SUIT).part(box(cx - bx + 0.4, top, cx + bx - 0.4, top + by * 0.72, 2.4), ORANGE);
      for (const s of [-1, 1]) {
        const ax = cx + s * (bx + o.arm * 0.5), ay = shoulder - 0.4;
        if (s === gs) gun(ax + s * 0.6, ay + 1.5 - swing(s) * 0.4, s * 0.8, 6 - swing(s) * 0.5); else { limb(ax, ay, ax + s * 1.2, top + reach - swing(s)); glove(ax + s * 1.4, top + reach + 1 - swing(s)); }
        p.part(ell(ax - s * 0.4, ay, o.pads ? 3.3 : 2.4, o.pads ? 2.8 : 2.4), ORANGE);
      }
      if (dir === 's') { p.part(ell(cx, top + by * 0.4, 1.9, 1.9), V, { glow: true }); if (o.cloak) p.part(not(box(cx - bx - 0.6, top - 1, cx + bx + 0.6, top + 2.6, 1.4), ell(cx, top + by * 0.42, 2.4)), CLOAK); }
      else if (o.cloak) { const w = step === 1 ? 1 : step === 3 ? -1 : 0; p.part(poly([cx - bx, top], [cx + bx, top], [cx + bx + 3.4 + w, ground - 3.4 + dip], [cx - bx - 3.4 + w, ground - 3.4 + dip]), CLOAK).line(cx - 2, top + 5, cx - 3 + w, ground - 6, CLOAK[3]).line(cx + 2, top + 5, cx + 3 + w, ground - 6, CLOAK[3]).part(cap(cx - bx + 0.6, top + 1.6, cx + bx - 0.6, top + 1.6, 2), ROLL).px(cx - 3, top, ROLL[3], 1, 4).px(cx + 2, top, ROLL[3], 1, 4); }
      else p.part(box(cx - bx + 2, top + 1, cx + bx - 2, top + by * 0.8, 1.5), STEEL).px(cx - 2, top + 3, V[2], 4, 1, true);
    }
    // His head. It's mostly helmet: nobody's ever asked
    const X = x + (side ? 0.6 : 0);
    if (o.crest) p.part(side ? poly([X - hx + 1, head + 2], [X - hx - 4 + dip, head + 1 - dip], [X - hx - 3, head - hy], [X - 2, head - hy - 3.4], [X + 4, head - hy - 2.4], [X + 5, head - hy + 2]) : box(X - 1.6, head - hy - 3.4, X + 1.6, head - hy + (dir === 'n' ? 9 : 4), 1.4), RED);
    p.part(box(X - hx, head - hy, X + hx, head + hy, hr), ORANGE);
    p.part(and(box(X - hx, head - hy, X + hx, head + hy, hr), (_, yy) => yy > head + hy - 2.2), DORANGE);
    if (dir !== 'n') {
      const v0 = side ? X - hx * 0.15 : X - hx + 1.8, v1 = side ? X + hx + 0.4 : X + hx - 1.8, a = head - hy * 0.28, b = head + hy * 0.52;
      p.part(box(v0 - 1, a - 1, v1 + (side ? 0 : 1), b + 1, 2.4), [SUIT[3], SUIT[3], K, K], { line: false });
      if (blink || pose === 'hurt') p.part(box(v0, (a + b) / 2 - 0.6, v1, (a + b) / 2 + 1, 0.4), V, { glow: true, line: false });
      else { p.part(box(v0, a, v1, b, 1.8), V, { glow: true, line: false }); if (b - a > 4.4) p.px(v0 + 1.4, a + 1, '#ffffff', 2, 1, true).px(v0 + 1.4, a + 2, '#ffffff', 1, 1, true); }
    } else if (o.crest) p.part(box(X - 1.6, head - hy - 3, X + 1.6, head + 3, 1.4), RED); else p.px(X - 2, head + hy * 0.3, DORANGE[3], 4, 1).px(X - 2, head + hy * 0.3 + 2, DORANGE[3], 4, 1);
    if (side) p.part(ell(X - hx * 0.42, head + 0.8, hy * 0.32), STEEL); else for (const s of [-1, 1]) p.part(box(X + s * hx - 1.2, head - 1.6, X + s * hx + 1.2, head + 2.6, 1), STEEL);
    if (scarf) {
      if (side) p.part(poly([x - bx + 2, top], [x - bx - 5, top + 1.5 + dip], [x - bx - 6, top + 5.5 - dip], [x - bx + 2, top + 3.4]), scarf);
      p.part(box(x - bx + 0.2, top, x + bx - 0.2, top + 3.6, 1.6), scarf);
      if (dir === 's') p.part(box(cx - bx + 1.4, top + 2, cx - bx + 5, top + by - 0.6 + dip * 0.6, 1), scarf);
    }
    if (side) {
      const ax = x - 1, ay = shoulder;
      if (pose === 'attack') { limb(ax, ay + 1, ax + 3, ay + 1.4); gun(ax + 4, ay + 1.4, 1, 0, true); }
      else if (pose === 'cast') gun(ax + 1, ay + 2, 5, 3); else if (pose === 'win') { limb(ax, ay, ax - 4, ay - 3); gun(ax - 5, ay - 4, -1.2, -6, true); }
      else if (pose === 'wait') gun(ax + 1, ay + 1, 5, -2); else if (pose === 'hurt') gun(ax - 1, ay + 1, -3, 4);
      else if (pose) gun(ax + 0.5, ay + 1.5, 4, 3.4); else gun(ax, ay + 1, -sw * 0.75 + 0.6, 6);
      p.part(ell(ax, ay, o.pads ? 3.3 : 2.3, o.pads ? 2.9 : 2.3), ORANGE);
    }
    p.outline();
  }
}
export const KINDS = {
  /** Him as he's always been. */
  classic: { w: 32, h: 34, hx: 8, hy: 7, hr: 4.5, bx: 7, by: 10, leg: 9, foot: 4.2, stride: 4, arm: 2 },
  /** Rounder and shorter, and nearly all visor. */
  helmet: { w: 32, h: 32, hx: 10.5, hy: 9, hr: 8, bx: 5.6, by: 8, leg: 6.5, foot: 4, stride: 3, arm: 1.8 },
  /** A blue cloak and a bedroll. */
  traveller: { w: 34, h: 35, hx: 8, hy: 7, hr: 5.5, bx: 6.6, by: 10, leg: 10, foot: 4, stride: 4, arm: 1.9, cloak: true },
  /** Long legs, shoulder pads and a plume. */
  knight: { w: 34, h: 40, hx: 6.6, hy: 6.2, hr: 3.6, bx: 6.6, by: 11.5, leg: 13, foot: 4, stride: 5, arm: 1.9, crest: true, pads: true },
} satisfies Record<string, Kind>;
export type KindId = keyof typeof KINDS;
export const LOOK: KindId = 'helmet';
const KEY = 'ug-turns-ug';
/** Which one it is, on this machine. */
export const wearing = (): KindId => { let k: string | null = null; try { k = localStorage.getItem(KEY); } catch { /* The usual, then */ } return k && Object.hasOwn(KINDS, k) ? (k as KindId) : LOOK; };
export function dress(k: KindId): void { try { localStorage.setItem(KEY, k); } catch { /* It'll have forgotten by next time */ } }
