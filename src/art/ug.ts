// ULTRAGUY. There are four of him, all drawn by the same hand: LOOK says which one's in the game, till somebody picks another (OPTIONS, in the menu).
// (To try one on while it's being made: ?ug=traveller)
import { ACTS, FIGHT, HANDS, K, Pix, and, box, cap, ell, not, poly, sheet, type Ramp, type Sheet } from './pix';
import { moodSheet, type Feeling, type Mood } from './moods';
import { BARRELS, OUTFITS, charm, room, type On } from './worn';
const ORANGE: Ramp = ['#ffe4b0', '#ffae4c', '#ee8226', '#a84e1c'], DORANGE: Ramp = ['#ffb868', '#e07c28', '#b0561c', '#743612'], SUIT: Ramp = ['#8c84b4', '#564e7c', '#3a3358', '#241f3c'], STEEL: Ramp = ['#eef2fa', '#b8c0d0', '#8a8fa8', '#55607a'];
const VISOR: Ramp = ['#e8fff8', '#8cf8dc', '#4ee0ba', '#2aa088'], CLOAK: Ramp = ['#9ad0e8', '#4a84b4', '#2f5a8c', '#1e3860'], ROLL: Ramp = ['#fff4d8', '#e4cc98', '#b8945c', '#7c5c38'], RED: Ramp = ['#ff9a8a', '#e84a44', '#b02c3a', '#701c30'];
export interface Kind { w: number; h: number; /** Half the helmet, across and down, and how round. */ hx: number; hy: number; hr: number; /** Half the chest, how long, how long his legs are. */ bx: number; by: number; leg: number; foot: number; stride: number; /** How thick his arms are. */ arm: number; cloak?: boolean; crest?: boolean; pads?: boolean }
/** `scarf`: somebody else's. GUY's got one (cast.ts). `on`: what he's got on. */
export function hero(o: Kind, scarf?: Ramp, on: On = {}): Sheet {
  const B = on.hands && BARRELS[on.hands], W = (on.body && OUTFITS[on.body]) || {}, long = B?.long ?? 0, more = room(on), pad = { top: Math.max(more.top, W.hat ? 3 : 0), side: Math.max(3, Math.ceil(long + Math.max(0, B?.wide ?? 0))) };
  const f: Record<string, (p: Pix) => void> = {};
  for (const dir of ['s', 'n', 'e'] as const) for (let step = 0; step < 4; step++) f[`${dir}${step}`] = (p) => draw(p, dir, step);
  f.blink = (p) => draw(p, 's', 0, undefined, true);
  for (const pose of FIGHT) f[pose] = (p) => draw(p, 'e', 0, pose);
  for (const [pose, a] of Object.entries(ACTS) as [string, { dir: 's' | 'e'; mood?: Mood; open?: boolean; lean?: readonly [number, number] }][]) f[pose] = (p) => { draw(p, a.dir, 0, pose, false, a.mood && { mood: a.mood, open: a.open }); if (a.lean) p.lean(...a.lean); };
  // Where a shot comes out, when he's pointing it
  return { ...sheet(o.w, o.h, f, pad), airy: pad.side - Math.ceil(long + Math.max(0, B?.wide ?? 0)), muzzle: [o.arm + 10.5 + long, o.leg + o.by - 3.4], close: Math.round((Math.max(o.h * 0.66, o.hx * 2 + 5) + pad.top) / 2) * 2, moods: () => ({ ...moodSheet(o.w, o.h, (p, feel) => draw(p, 's', 0, undefined, false, feel), pad), close: Math.round((Math.max(o.h * 0.66, o.hx * 2 + 5) + pad.top) / 2) * 2 }) };
  function draw(p: Pix, dir: 's' | 'n' | 'e', step: number, pose?: string, blink = false, feel?: Feeling): void {
    const { hx, hy, hr, bx, by } = o, cx = o.w / 2 - (dir === 'e' ? 1 : 0), ground = o.h - 1, side = dir === 'e', V = VISOR, CHEST = W.chest ?? ORANGE, UNDER = W.under ?? SUIT, SLEEVE = W.sleeve ?? SUIT, PAD = W.shoulder ?? ORANGE;
    if (pose === 'down') {
      const g = ground - hy;
      p.part(box(2, ground - 6, 7, ground - 0.5, 1.5), W.boot ?? ORANGE).part(box(6, ground - bx * 1.5, 7 + by, ground, 2.5), UNDER).part(box(8, ground - bx * 1.7, 8 + by, ground, 3), CHEST);
      if (o.cloak) p.part(poly([4, ground - 4], [10 + by, ground - bx * 1.8], [11 + by, ground], [2, ground]), CLOAK);
      p.part(box(8 + by, g - hy + 0.5, Math.min(o.w - 1, 8 + by + hx * 1.8), ground, hr), ORANGE).part(box(11 + by, g - hy * 0.55, 8 + by + hx * 1.5, g + hy * 0.7, 2), ['#3c8c80', '#2a7068', '#1e5450', '#143c3c']).outline();
      return;
    }
    const wait = pose === 'sit' ? 5 : pose === 'wait' ? 3 : pose === 'wind' ? 2 : pose === 'after' ? 1 : 0, dip = pose === 'idle1' || pose === 'win2' || step % 2 ? 1 : 0, aim = pose === 'attack' || pose === 'swing', lean = { wind: -1.5, swing: 0.5, attack: 1.5, after: -2, hurt: -2.5 }[pose ?? ''] ?? 0;
    const y = dip + wait, hip = ground - o.leg + y * 0.6, top = ground - o.leg - by + y, head = top - hy + 1.6, x = cx + lean, sw = step === 1 ? o.stride : step === 3 ? -o.stride : 0, F = o.foot;
    const limb = (ax: number, ay: number, bx2: number, by2: number, r: Ramp = SLEEVE, k = o.arm) => p.part(cap(ax, ay, bx2, by2, k), r);
    const glove = (gx: number, gy: number, r: Ramp = ORANGE) => p.part(ell(gx, gy, o.arm + (W.glove ? 1.2 : 0.7)), W.glove ?? r);
    /** What he's got for a right hand. */
    const gun = (ax: number, ay: number, dx: number, dy: number, lit = false) => {
      const n = Math.hypot(dx, dy), u = dx / n, v = dy / n, L = o.arm + 6;
      const E = L + long, wide = B?.wide ?? 0, at = (k: number): [number, number] => [ax + u * k, ay + v * k];
      p.part(cap(ax, ay, ...at(L - 2), o.arm + 1, o.arm + 1.4), B?.tube ?? ORANGE).part(cap(...at(L - 1.5), ...at(E), o.arm + 1.1, o.arm + 1.1 + wide), B?.tip ?? STEEL);
      if (B?.rings) for (const k of [L - 4.5, L - 1.8, ...(long > 2 ? [E - 0.6] : [])]) { const [rx, ry] = at(k), r = o.arm + 1 + (k > L ? wide : 0); p.part(cap(rx - v * r, ry + u * r, rx + v * r, ry - u * r, 0.75), B.rings, { line: false }); }
      if (B?.sight) { const [rx, ry] = at(L - 3.4), q = o.arm + 2.4; p.part(cap(rx + v * q - u, ry - u * q - v, rx + v * q + u * 1.6, ry - u * q + v * 1.6, 1.2), ['#fff4c0', '#f0c050', '#b88028', '#70481c']); }
      if (B?.nib) { const [rx, ry] = at(L), [sx, sy] = at(E + 0.6); p.line(rx, ry, sx, sy, '#70481c'); }
      const lamp = B?.light ?? V;
      p.part(ell(...at(E + 1), Math.max(0.8, (lit ? o.arm + 0.4 : o.arm - 0.7) + wide * 0.6)), lit ? (B?.light ?? ['#ffffff', '#d8fff4', '#8cf8dc', '#4ee0ba']) : lamp, { glow: true, line: false });
    };
    let feet: [[number, number], [number, number]] = [[cx, ground], [cx, ground]];
    const shoulder = top + 3, reach = by - 0.5;
    // Legs. One goes forward as the other goes back, by the same amount
    const boot = (bx0: number, up: number, r: Ramp) => p.part(side ? box(bx0 - F * 0.75, ground - F * 1.15 - up, bx0 + F * 1.05, ground - up, 1.6) : box(bx0 - F * 0.75, ground - F * 1.15 - up, bx0 + F * 0.75, ground - up, 1.6), r);
    const cloakSide = () => { const s = dip * 1.2 + (aim ? -3 : pose === 'after' ? -5 : 0) - Math.abs(sw) * 0.5; p.part(poly([x + 2, top + 0.5], [x - bx + 1, top + 1], [x - bx - 3 + s, ground - 4 - dip], [x - 1 + s * 0.4, ground - 3.5 - dip], [x + 1, hip]), CLOAK); };
    if (side) {
      const rest = step === 0 ? -1.2 : step === 2 ? 1.2 : 0, far = aim || pose === 'after' ? 4.8 : pose ? 3.4 : -sw - rest, near = aim || pose === 'after' ? -4.4 : pose ? -3 : sw + rest, upF = pose ? 0 : step === 1 ? 1 : 0, upN = pose ? 0 : step === 3 ? 1 : 0;
      // The far arm
      if (pose === 'win' || pose === 'win2') { const u = pose === 'win' ? 0 : 3; limb(x + 2, shoulder, x + 6, head - 2 + u); glove(x + 6.5, head - 3.5 + u, DORANGE); }
      else if (pose === 'cast' || pose === 'cast2') { const u = pose === 'cast' ? 0 : 2.4; limb(x + 2, shoulder + 1, x + 7, shoulder - 1 - u); glove(x + 8, shoulder - 2 - u, DORANGE); }
      else if (aim || pose === 'wait' || pose === 'wind' || pose === 'after') { limb(x + 2, shoulder + 1, x + 6, shoulder + 3); glove(x + 6.5, shoulder + 3, DORANGE); }
      else if (pose === 'point' || pose === 'hug') { const v = pose === 'point' ? -1 : 1; limb(x + 2, shoulder + 1, x + 9, shoulder + v); glove(x + 10.5, shoulder + v - 0.4); }
      else { limb(x + 1, shoulder + 1, x + 2 + (pose ? 3 : sw * 0.8), top + reach); glove(x + 2.4 + (pose ? 3 : sw * 0.9), top + reach + 1, DORANGE); }
      limb(cx + 0.5, hip, cx + 0.5 + far, ground - 3 - upF, SUIT, 2); boot(cx + 0.5 + far, upF, W.boot ?? DORANGE);
      limb(cx - 0.5, hip, cx - 0.5 + near, ground - 3 - upN, SUIT, 2.2); boot(cx - 0.5 + near, upN, W.boot ?? ORANGE);
      feet = [[cx - 0.5 + near, ground - F * 1.15 - upN], [cx + 0.5 + far, ground - F * 1.15 - upF]];
      if (o.cloak) { p.part(cap(x - bx + 0.5, top - 0.2, x - bx + 0.5, top + 0.4, 2.6), ROLL); }
      else p.part(box(x - bx - 2.6, top + 1, x - bx + 3, top + by - 2.5, 1.5), STEEL);
      p.part(box(x - bx + 1.2, top + by * 0.45, x + bx - 1.2, hip + (W.long ? 3.6 : 1.6), 1.5), UNDER).part(box(x - bx + 0.8, top, x + bx - 0.6, W.chest ? hip + 0.8 : top + by * 0.72, 2.4), CHEST);
      W.mark?.(p, x, top + 1.4, bx, hip - top - 0.6, 'e');
      if (!W.over) p.part(ell(x + bx - 2, top + by * 0.38, 1.3, 1.6), V, { glow: true });
      if (o.cloak) cloakSide();
    } else {
      const l = step === 1 ? 2.4 : 0, r = step === 3 ? 2.4 : 0, gap = Math.max(F * 0.8, bx * 0.55), gs = dir === 's' ? -1 : 1;
      limb(cx - gap, hip, cx - gap, ground - 3 - l, SUIT, 2.2); limb(cx + gap, hip, cx + gap, ground - 3 - r, SUIT, 2.2); boot(cx - gap, l, W.boot ?? ORANGE); boot(cx + gap, r, W.boot ?? ORANGE);
      feet = [[cx - gap, ground - F * 1.15 - l], [cx + gap, ground - F * 1.15 - r]];
      const swing = (s: number) => (s < 0 ? r : l) * 0.9;
      if (o.cloak && dir === 's') p.part(poly([cx - bx, top + 1], [cx + bx, top + 1], [cx + bx + 5, ground - 3.4 + dip], [cx - bx - 5, ground - 3.4 + dip]), [CLOAK[2], CLOAK[2], CLOAK[3], CLOAK[3]]);
      p.part(box(cx - bx + 1.2, top + by * 0.45, cx + bx - 1.2, hip + (W.long ? 3.6 : 1.6), 1.5), UNDER).part(box(cx - bx + 0.4, top, cx + bx - 0.4, W.chest ? hip + 0.8 : top + by * 0.72, 2.4), CHEST);
      W.mark?.(p, cx, top + 1.4, bx, hip - top - 0.6, dir);
      for (const s of [-1, 1]) {
        const ax = cx + s * (bx + o.arm * 0.5), ay = shoulder - 0.4, act = HANDS[pose ?? ''];
        if (act) { const gx = ax + s * (act[0] + (act[1] < 0 ? 2.4 : 0)), gy = ay + act[1] * 0.85; if (s === gs) gun(ax + (gx - ax) * 0.4, ay + (gy - ay) * 0.4, gx - ax, gy - ay); else { limb(ax, ay, gx, gy); glove(gx, gy); } }
        else if (s === gs) gun(ax + s * 0.6, ay + 1.5 - swing(s) * 0.4, s * 0.8, 6 - swing(s) * 0.5); else { limb(ax, ay, ax + s * 1.2, top + reach - swing(s)); glove(ax + s * 1.4, top + reach + 1 - swing(s)); }
        p.part(ell(ax - s * 0.4, ay, o.pads ? 3.3 : 2.4, o.pads ? 2.8 : 2.4), PAD);
      }
      if (pose === 'sit') for (const s of [-1, 1]) p.part(box(cx + s * gap * 1.3 - F * 0.85, ground - F * 1.4, cx + s * gap * 1.3 + F * 0.85, ground, 2), W.boot ?? ORANGE);
      if (dir === 's') { if (!W.over) p.part(ell(cx, top + by * 0.4, 1.9, 1.9), V, { glow: true }); if (o.cloak) p.part(not(box(cx - bx - 0.6, top - 1, cx + bx + 0.6, top + 2.6, 1.4), ell(cx, top + by * 0.42, 2.4)), CLOAK); }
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
      if (feel?.mood) {
        // No mouth, no eyes. It's surprising what you can do with a visor
        const u = (x: number) => Math.abs(x - X) / (v1 - X), m = feel.mood, lo = feel.open ? 0.5 : 0;
        p.part(and(box(v0, m === 'shock' ? a - 1.4 : a, v1, m === 'shock' ? b + 1 : b, 1.8), (x, yy) => (m === 'glad' ? yy < b - 2.6 + u(x) * u(x) * 3.2 + lo : m === 'cross' ? yy > a + 2.6 - u(x) * 2.8 - lo : m === 'worried' ? yy > a + u(x) * 2.6 - lo : m === 'sad' ? yy > a + 2 + u(x) * 2.2 - lo : true)), V, { glow: true, line: false });
        if (m === 'sad') p.px(v1 - 1, b + 1, '#a8e8ff', 1, 2, true);
      } else if (blink || pose === 'hurt') p.part(box(v0, (a + b) / 2 - 0.6, v1, (a + b) / 2 + 1, 0.4), V, { glow: true, line: false });
      else { p.part(box(v0, a, v1, b, 1.8), V, { glow: true, line: false }); if (b - a > 4.4) p.px(v0 + 1.4, a + 1, '#ffffff', 2, 1, true).px(v0 + 1.4, a + 2, '#ffffff', 1, 1, true); }
    } else if (o.crest) p.part(box(X - 1.6, head - hy - 3, X + 1.6, head + 3, 1.4), RED); else p.px(X - 2, head + hy * 0.3, DORANGE[3], 4, 1).px(X - 2, head + hy * 0.3 + 2, DORANGE[3], 4, 1);
    if (side) p.part(ell(X - hx * 0.42, head + 0.8, hy * 0.32), STEEL); else for (const s of [-1, 1]) p.part(box(X + s * hx - 1.2, head - 1.6, X + s * hx + 1.2, head + 2.6, 1), STEEL);
    // Whatever's on top of that
    const lid = W.hood ?? W.hat;
    if (lid) {
      const brow = head - hy * (dir === 'n' ? -0.1 : 0.42), out = W.hat ? 0.4 : 0.9;
      p.part(and(box(X - hx - out, head - hy - out, X + hx + out, head + hy, hr), (_, yy) => yy < brow), lid);
      if (W.hat) p.part(box(X - 1.4, head - hy - 1.6, X + 1.4, brow - 1, 1), lid);
      if (dir !== 'n') p.part(side ? box(X - hx, brow - 1.4, X + hx + 3, brow + 0.6, 0.8) : box(X - hx - 1.6, brow - 1.4, X + hx + 1.6, brow + 0.6, 0.8), lid);
    }
    if (scarf) {
      if (side) p.part(poly([x - bx + 2, top], [x - bx - 5, top + 1.5 + dip], [x - bx - 6, top + 5.5 - dip], [x - bx + 2, top + 3.4]), scarf);
      p.part(box(x - bx + 0.2, top, x + bx - 0.2, top + 3.6, 1.6), scarf);
      if (dir === 's') p.part(box(cx - bx + 1.4, top + 2, cx - bx + 5, top + by - 0.6 + dip * 0.6, 1), scarf);
    }
    if (side) {
      const ax = x - 1, ay = shoulder;
      if (aim) { limb(ax, ay + 1, ax + 3, ay + 1.4); gun(ax + 4, ay + 1.4, 1, 0, true); }
      // Up by his ear, and then the kick of it
      else if (pose === 'wind') { limb(ax, ay + 1, ax + 1, ay + 3); gun(ax + 2, ay + 2.6, 3, -5); }
      else if (pose === 'after') { limb(ax, ay + 1, ax + 2, ay); gun(ax + 3, ay - 0.4, 5, -3.4, true); }
      else if (pose === 'cast') gun(ax + 1, ay + 2, 5, 3); else if (pose === 'cast2') gun(ax + 1, ay + 2, 5, 1.4, true); else if (pose === 'win' || pose === 'win2') { limb(ax, ay, ax - 4, ay - 3); gun(ax - 5, ay - 4, -1.2, -6, true); }
      else if (pose === 'wait') gun(ax + 1, ay + 1, 5, -2); else if (pose === 'hurt') gun(ax - 1, ay + 1, -3, 4);
      else if (pose) gun(ax + 0.5, ay + 1.5, 4, 3.4); else gun(ax, ay + 1, -sw * 0.75 + 0.6, 6);
      p.part(ell(ax, ay, o.pads ? 3.3 : 2.3, o.pads ? 2.9 : 2.3), PAD);
    }
    if (o.cloak) feet = [[feet[0][0], ground - 1.4], [feet[1][0], ground - 1.4]];
    const pack: [number, number] = [x - bx - 1, top + by * 0.55], brim = head - hy + (W.hat ? -1 : 0);
    charm(p, on.extra, side ? { pin: pack, hip: pack, crown: [X - hx * 0.4, brim], feet } : { pin: dir === 's' ? [cx - bx * 0.5, top + by * 0.42] : [cx, top + by * 0.5], hip: [cx + (dir === 's' ? bx * 0.8 : -bx * 0.8), hip], crown: [X + hx * 0.55, brim + 1], feet });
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
