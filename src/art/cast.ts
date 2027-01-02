// Everybody who's flat: the party, and the people of Halfway. (ULTRAGUY's in ug.ts: there are a few of him.)
import { features, lights, moodSheet, type Feeling, type Mood } from './moods';
import { hero, type Kind } from './ug';
import { R as MADE, charm, cullBody, cullPen, dashBag, pipAerials, pipBits, pipHat, rivetTool, room, tockHammer, type On } from './worn';
import { ACTS, BLUR, FIGHT, HANDS, K, Pix, and, arc, box, canvas, cap, ell, not, poly, sheet, type Ramp, type Sheet } from './pix';

/** Frames everybody has: s0-s3, n0-n3, e0-e3 (walking; 0's standing), and for a fight, all facing right: FIGHT, in pix.ts. */
export type Dir = 's' | 'n' | 'e';
type Draw = (p: Pix, o: { dir: Dir; step: number; pose?: string; blink?: boolean; /** Only when it's their face that matters. */ feel?: Feeling }) => void;
export function person(w: number, h: number, draw: Draw, more?: { top: number; side: number }): Sheet {
  const f: Record<string, (p: Pix) => void> = {};
  for (const dir of ['s', 'n', 'e'] as const) for (let step = 0; step < 4; step++) f[`${dir}${step}`] = (p) => draw(p, { dir, step });
  f.blink = (p) => draw(p, { dir: 's', step: 0, blink: true });
  for (const pose of FIGHT) f[pose] = (p) => draw(p, { dir: 'e', step: 0, pose });
  for (const [pose, a] of Object.entries(ACTS) as [string, { dir: 's' | 'e'; mood?: Mood; open?: boolean; lean?: readonly [number, number] }][]) f[pose] = (p) => { draw(p, { dir: a.dir, step: 0, pose, feel: a.mood && { mood: a.mood, open: a.open } }); if (a.lean) p.lean(...a.lean); };
  // (A bit of room either side, for swinging things about in)
  const was = more?.side ?? 0, side = Math.max(was, 5);
  return { ...sheet(w, h, f, { top: more?.top ?? 0, side }), airy: side - was, moods: () => moodSheet(w, h, (p, feel) => draw(p, { dir: 's', step: 0, feel }), more) };
}

// GUY ---------------------------------------------------------------------------------------------------------------------
/** The same fella as ULTRAGUY, on the back of an envelope, before they'd thought of any of it. Six lines, and a bit of shading where they'd
 *  got as far as thinking he might be orange. He had a scarf. `scarf`: what colour it got to be, in the end. */
export function guy(kind: Kind, scarf?: string): Sheet {
  // (The scarf's put on in colours nobody else has got, so it can be found again)
  const ug = hero(kind, ['#ff00f0', '#ff00f1', '#ff00f2', '#ff00f3']);
  return { ...biro(ug, scarf), moods: () => biro(ug.moods!(), scarf) };
}
function biro(ug: Sheet, scarf?: string): Sheet {
  const w = ug.canvas.width, h = ug.h, [c, g] = canvas(w, h), [gc, gg] = canvas(w, h);
  g.drawImage(ug.canvas, 0, 0);
  const d = g.getImageData(0, 0, w, h), p = d.data, was = p.slice(), glow = gg.createImageData(w, h), rgb = (x: string) => { const n = parseInt(x.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; };
  const LINE = rgb('#243074'), FAINT = rgb('#7c88c4'), PAPER = rgb('#fffef8'), DIM = rgb('#d4d6ec'), HATCH = rgb('#f49a44'), EYE = rgb('#b8ecdc'), S = scarf ? ramp(scarf).map(rgb) : [PAPER, PAPER, DIM, DIM];
  for (let i = 0; i < p.length; i += 4) {
    if (p[i + 3] < 128) continue;
    const x = (i / 4) % w, y = Math.floor(i / 4 / w), [R, G, B] = [was[i], was[i + 1], was[i + 2]], v = R * 0.35 + G * 0.5 + B * 0.15;
    const q = R === 255 && !G && B >= 240 ? S[B - 240] : G > 140 && R < 130 ? EYE : v < 48 ? LINE : R > B + 40 ? (v > 130 && (x + y * 2) % 4 === 0 ? HATCH : v < 110 ? DIM : PAPER) : v < 80 ? FAINT : DIM;
    [p[i], p[i + 1], p[i + 2]] = q;
    if (q === EYE) glow.data.set([90, 120, 110, 255], i);
  }
  g.putImageData(d, 0, 0); gg.putImageData(glow, 0, 0);
  return { ...ug, canvas: c, glow: gc };
}
/** Doodles: whatever else was on there. A pen that was nearly out. */
const doodle = (w: number, h: number, body: (p: Pix, o: { side: boolean; y: number; l: number; r: number; dir: Dir }) => void, line = '#283470') => (): Sheet => person(w, h, (p, { dir, step, blink, feel }) => {
  const y = step % 2 ? 0 : 1, side = dir === 'e', l = step === 1 ? 2 : 0, r = step === 3 ? 2 : 0;
  body(p, { side, y, l, r, dir });
  if (feel) features(p, Math.round(w / 2) - 4, Math.round(w / 2) + 3, Math.round(h * 0.42 + y), 3, Math.round(w / 2), Math.round(h * 0.42 + y) + 5, feel);
  else if (dir !== 'n') for (const e of side ? [w / 2 + 1, w / 2 + 5] : [w / 2 - 4, w / 2 + 2]) p.px(e, h * 0.42 + y + (blink ? 1 : 0), K, 2, blink ? 1 : 3);
  p.outline(line);
});
const BIRO: Ramp = ['#d0dcff', '#7088e0', '#4858b0', '#2c3878'], CARD: Ramp = ['#ffffff', '#fbf2dc', '#e4d2ac', '#b89c74'];

// RIVET -------------------------------------------------------------------------------------------------------------------
const TEAL: Ramp = ['#8ae8d0', '#4ab8a8', '#2e8a84', '#1e5a5a'], DTEAL: Ramp = ['#4ab8a8', '#2e8a84', '#1e5a5a', '#143c40'];
const RED: Ramp = ['#ff9a9a', '#e8505a', '#b82a3a', '#7a1a2a'], CREAM: Ramp = ['#ffffff', '#f4ead0', '#d8c8a0', '#a8987a'];
const AMBER: Ramp = ['#fff1a0', '#ffd24a', '#ffc040', '#c88a20'], STEEL: Ramp = ['#eef2fa', '#b8c0d0', '#8a8fa8', '#55607a'], BOOT: Ramp = ['#6a6a7a', '#55556a', '#3c3a50', '#28263a'];
export const rivet = (on: On = {}): Sheet => person(32, 34, (p, { dir, step, pose, blink, feel }) => {
  const SUIT = on.body === 'boiler' ? MADE.navy : TEAL, FAR = on.body === 'boiler' ? MADE.navy : DTEAL, BIB = on.extra === 'apron' ? MADE.lead : on.body === 'overalls' ? MADE.denim : on.body === 'boiler' ? MADE.navy : CREAM, legs = on.body === 'overalls';
  const up = step % 2 ? 1 : 0, l = step === 1 ? 2 : 0, r = step === 3 ? 2 : 0, side = dir === 'e';
  if (pose === 'down') {
    p.part(box(2, 23, 20, 33, 5), SUIT).part(box(6, 24, 16, 33, 2), BIB).part(ell(25, 27, 6, 5.5), TEAL).part(box(20, 21, 25, 32, 2), RED).px(26, 25, K, 3, 1).px(26, 29, K, 3, 1).outline();
    return;
  }
  const y = (pose === 'idle1' || up || pose === 'win2' || pose === 'swing' ? 1 : 0) + (pose === 'wait' || pose === 'after' ? 3 : pose === 'wind' ? 2 : pose === 'sit' ? 5 : 0), lean = { wind: -3, swing: 3, attack: 3, after: 4, hurt: -2 }[pose ?? ''] ?? 0, x = lean, [fa, fb] = ({ wind: [-2, 1], swing: [-2, 4], attack: [-2, 4], after: [-1, 4], hurt: [1, 1] } as Record<string, number[]>)[pose ?? ''] ?? [0, 0];
  const arm = (ax: number, ay: number, bx: number, by: number, ramp = SUIT) => p.part(cap(ax + x, ay + y, bx + x, by + y, 2.2), ramp).part(ell(bx + x, by + y, 2.4), STEEL);
  // Feet
  p.part(box(8 + fa, 29 - l, 14.5 + fa, 33 - l, 1.5), BOOT).part(box(17 + fb, 29 - r, 23.5 + fb, 33 - r, 1.5), BOOT);
  if (side) {
    // The far arm
    if (pose === 'win' || pose === 'win2') arm(22, 18, 26, pose === 'win' ? 8 : 11, FAR); else if (pose === 'cast' || pose === 'cast2') arm(21, 19, 28, pose === 'cast' ? 15 : 12, FAR); else if (pose === 'wind') arm(21, 19, 28, 17, FAR); else if (pose === 'swing' || pose === 'attack') arm(21, 20, 20, 25, FAR); else if (pose === 'wait') arm(21, 19, 26, 16, FAR); else if (pose === 'hug') arm(21, 19, 29, 15, FAR); else arm(22, 19, 24 - l, 24, FAR);
  } else if (!HANDS[pose ?? '']) {
    if (on.hands && dir === 's') rivetTool(p, on.hands, 5, 25 - r, 2.6, 17 - r);
    arm(7, 19, 5, 25 - r); arm(25, 19, 27, 25 - l); }
  p.part(box(7 + x, 15 + y, 25 + x, 31, 5), SUIT);
  if (legs) p.part(and(box(7 + x, 15 + y, 25 + x, 31, 5), (_, yy) => yy > 24), MADE.denim);
  if (dir === 's') p.part(on.extra === 'apron' ? box(9, 17 + y, 23, 32, 1.5) : box(10.5, 19 + y, 21.5, 30, 1.5), BIB).px(15, 22 + y, '#8a6a20', 2, 2).px(10, 28, '#6a3a1a', 12, 1);
  else if (side) p.part(on.extra === 'apron' ? box(14 + x, 17 + y, 26 + x, 32, 1.5) : box(16 + x, 18 + y, 25 + x, 30, 1.5), BIB).px(20 + x, 21 + y, '#8a6a20', 2, 2).px(8 + x, 28, '#6a3a1a', 17, 1);
  else p.px(9, 28, '#6a3a1a', 14, 1).px(11, 18 + y, '#d8c8a0', 1, 9).px(20, 18 + y, '#d8c8a0', 1, 9).px(11, 22 + y, '#d8c8a0', 10, 1);
  if (HANDS[pose ?? '']) { const [u, v] = HANDS[pose!]!; arm(7, 19, 7 - u, 19 + v); arm(25, 19, 25 + u, 19 + v); }
  if (pose === 'sit') p.part(box(7, 28, 14, 33.4, 2), BOOT).part(box(18, 28, 25, 33.4, 2), BOOT);
  if (on.body === 'boiler') { if (dir === 's') p.px(15.4, 18 + y, '#ffd24a', 1, 10).px(18, 21 + y, '#7a8ac8', 3, 1).px(11, 21 + y, '#7a8ac8', 3, 1); else if (side) p.px(23 + x, 18 + y, '#ffd24a', 1, 10).px(18 + x, 21 + y, '#7a8ac8', 3, 1); }
  if (on.body === 'belt') { const a = side ? 7 + x : 8, b = side ? 26 + x : 24; p.part(box(a, 26, b, 29, 0.6), MADE.leather).px(side ? 22 + x : 15, 26, '#ffd24a', 3, 3).part(box(a + 1, 27.4, a + 5, 31.6, 0.8), MADE.leather).part(box(b - 5.4, 27.4, b - 1.4, 31.6, 0.8), MADE.leather).px(a + 2, 25, '#d0d8e8', 1, 3).px(b - 3, 24, '#f0505a', 1, 4); }
  // Head, cap, aerial
  p.px(15 + x, y, '#ff6a5a', 2, 2, true).px(15 + x, 2 + y, '#55607a', 1, 3);
  p.part(box(8 + x, 6 + y, 24 + x, 17 + y, 3), TEAL);
  p.part(and(ell(16 + x, 9 + y, 9, 5.5), (_, yy) => yy < 9 + y), RED);
  if (dir === 's') p.part(box(8, 8 + y, 24, 10 + y, 1), RED, { shade: 0.3 });
  if (side) p.part(box(16 + x, 7.5 + y, 28 + x, 9.6 + y, 1), RED, { shade: 0.2 });
  const eyes = dir === 's' ? [12.5, 19.5] : side ? [17.5, 23] : [];
  for (const ex of eyes) {
    if (blink || pose === 'hurt') { p.px(ex - 2 + x, 12 + y, K, 4, 1); continue; }
    const wide = feel?.mood === 'shock';
    p.part(ell(ex + x, 12.5 + y, wide ? 3.3 : 2.6), AMBER, { glow: true }).px(ex - 0.5 + x, (feel?.mood === 'sad' ? 13 : 12) + y, '#5a3408', 1, wide ? 1 : 2);
    // Her goggles have got lids
    if (feel?.mood) {
      const s = ex < 16 ? 1 : -1, lid = (over: (u: number, v: number) => boolean) => p.part(and(ell(ex, 12.5 + y, 3), (xx, yy) => over((xx - ex) * s, yy - 12.5 - y)), feel.mood === 'glad' ? TEAL : RED, { shade: 0.3 });
      if (feel.mood === 'glad') lid((_, v) => v > 0.7); else if (feel.mood === 'cross') lid((u, v) => v < u * 0.75 - 0.4); else if (feel.mood === 'worried') lid((u, v) => v < -u * 0.7 - 1); else if (feel.mood === 'sad') lid((u, v) => v < -u * 0.5 - 0.2);
    }
  }
  if (feel) {
    const m = feel.mood, o = feel.open;
    if (m === 'glad') { p.px(13, 14 + y, K).px(18, 14 + y, K).px(13, 15 + y, K, 6, 1); if (o) p.px(14, 15 + y, '#8a2030', 4, 2); }
    else if (m === 'shock') p.px(15, 15 + y, K, 2, o ? 3 : 2);
    else if (m === 'cross') { p.px(14, 15, K, 4, o ? 2 : 1).px(13, 16, K).px(18, 16, K); if (o) p.px(14, 15, '#ffffff', 4, 1); }
    else if (m === 'sad' || m === 'worried') { if (o) p.px(15, 15, K, 2, 2); else p.px(13, 16, K).px(14, 15, K, 2, 1).px(16, m === 'sad' ? 15 : 16, K, 2, 1).px(18, m === 'sad' ? 16 : 15, K); if (m === 'sad') p.px(23, 14, '#ffe08a', 1, 2, true); }
    else p.px(14, 15, K, 4, o ? 2 : 1);
  } else if (dir !== 'n') p.px((side ? 18 : 14) + x, 15 + y, K, 4, 1);
  if (side) {
    // The near arm, and what's in it
    const tool = (hx: number, hy: number, tx: number, ty: number) => rivetTool(p, on.hands, hx + x, hy + y, tx + x, ty + y);
    if (pose === 'wind') { tool(7, 9, 2, 3); arm(12, 19, 8, 11); }
    else if (pose === 'swing') { p.part(arc(13 + x, 18 + y, 17, -2.1, 0.25, 7), BLUR, { glow: true, line: false }); tool(24, 20, 31, 22); arm(12, 19, 22, 20); }
    else if (pose === 'attack') { tool(24, 21, 31, 24); arm(12, 19, 22, 21); }
    else if (pose === 'after') { tool(20, 23, 26, 25); arm(12, 19, 19, 23); }
    else if (pose === 'win' || pose === 'win2') { const u = pose === 'win' ? 0 : 2; tool(8, 9 + u, 6 - u, 3 + u); arm(11, 19, 8, 10 + u); }
    else if (pose === 'cast') { tool(23, 16, 27, 8); arm(12, 19, 21, 17); }
    else if (pose === 'cast2') { tool(23, 14, 24, 5); arm(12, 19, 21, 15); }
    else if (pose === 'wait') arm(12, 20, 22, 17);
    else if (pose === 'point') arm(12, 19, 27, 16);
    else if (pose === 'hug') arm(12, 19, 27, 20);
    else if (pose === 'up') arm(12, 19, 11, 25);
    else if (pose) { tool(9, 25, 4, 19); arm(11, 19, 10, 25); }
    else arm(12, 19, 11 + l - r, 25);
  }
  charm(p, on.extra, { pin: dir === 's' ? [19.5, 23 + y] : side ? [21 + x, 25 + y] : undefined, hip: side ? [9 + x, 28] : [24, 27], crown: side ? [11 + x, 5 + y] : [22, 5 + y], feet: [[11.2, 29 - l], [20.2, 29 - r]] });
  p.outline();
}, room(on, { mallet: [3, 5], spanner2: [2, 3], torque: [3, 4], setsquare: [5, 5] }));

// PIP ---------------------------------------------------------------------------------------------------------------------
const MINT: Ramp = ['#d8fff0', '#8af0c8', '#4ab8a0', '#2a7a70'];
/** It'd fit in a rucksack. Smaller than ULTRAGUY, always. */
export const pip = (on: On = {}): Sheet => ({ ...pipDrawn(on), scale: 0.7 });
const pipDrawn = (on: On): Sheet => person(26, 26, (p, { dir, step, pose, blink, feel }) => {
  const flap = (step % 2 || pose === 'idle1' || pose === 'cast2' ? 2 : 0) + ({ win: -3, win2: 2, wind: 3, swing: -4, attack: -2, after: 1, cheer: -5, gasp: -4, slump: 4, sit: 3, laugh: -3, laugh2: 2, point: -1, hug: -2 }[pose ?? ''] ?? 0), cy = pose === 'down' ? 19 : pose === 'sit' ? 17 : 11 + ({ wind: 1.5, swing: -1, after: 1, win2: -1 }[pose ?? ''] ?? 0), cx = 13 + ({ wind: -3, swing: 4, attack: 2, after: -1, hurt: -2 }[pose ?? ''] ?? 0), thin = { wind: 0.9, swing: -0.8 }[pose ?? ''] ?? 0;
  if (pose !== 'down' && pose !== 'sit') p.part(poly([cx - 2.5, 19], [cx + 2.5, 19], [cx + ({ wind: 2, swing: -6, attack: -3 }[pose ?? ''] ?? 0), 24 + (step % 2)]), ['#ffffff', '#d8f8ff', '#8ae0ff', '#5ab0f0'], { glow: true, line: false }).part(box(cx - 3, 17, cx + 3, 20, 1), DTEAL);
  const blow = { wind: 2, swing: -3, attack: -1 }[pose ?? ''] ?? 0;
  p.line(cx - 4, cy - 8, cx - 6 + blow, cy - 10.5, '#8a8fa8').px(cx - 7 + blow, cy - 11, '#ffe14a', 2, 2, true).line(cx + 2, cy - 8, cx + 4 + blow, cy - 10, '#8a8fa8').px(cx + 4 + blow, cy - 11, '#2a7a70', 2, 2);
  const fin = (s: number) => p.part(poly([cx + s * 6, cy - 1], [cx + s * 12.5, cy - 2 + flap], [cx + s * 12.5, cy + 1 + flap], [cx + s * 6, cy + 2]), DTEAL);
  pipAerials(p, on.hands, cx, cy);
  if (on.extra === 'fin') p.part(dir === 'e' ? poly([cx - 1, cy - 6], [cx - 7, cy - 13], [cx - 9, cy - 7], [cx - 6, cy - 3]) : poly([cx - 3, cy - 6], [cx, cy - 14 + flap * 0.5], [cx + 3, cy - 6]), DTEAL);
  if (dir === 'e') { if (pose === 'swing') p.part(ell(cx - 5, cy, 8, 5.4), BLUR, { glow: true, line: false }); p.part(ell(cx, cy, 8 - thin, 7.8 + thin), MINT); fin(-1); if (pose === 'point' || pose === 'hug') fin(1); } else { fin(-1); fin(1); p.part(ell(cx, cy, 8, 7.8), MINT); }
  p.px(cx - 7, cy + 1, '#2a7a70', 14, 1);
  pipHat(p, on.body, cx, cy);
  if (dir !== 'n') {
    const fx = dir === 'e' ? cx + 3.5 : cx, w = '#ffffff';
    p.part(ell(fx, cy + 0.5, dir === 'e' ? 4.6 : 5.6, 4.8), ['#1c4a48', '#12302f', '#0c2524', '#0c2524'], { line: true });
    const [a, b] = dir === 'e' ? [fx - 1.8, fx + 1.4] : [fx - 3, fx + 1.6];
    if (feel) lights(p, a, b, cy - 2, fx, cy + 3, feel, w);
    else if (blink || pose === 'hurt' || pose === 'down' || pose === 'win2') p.px(a, cy, w, 2, 1, true).px(b, cy, w, 2, 1, true);
    else if (pose === 'wind' || pose === 'swing') p.px(a, cy - 1, w, 2, 2, true).px(b, cy - 1, w, 2, 2, true).px(a - 1, cy - 2, w, 1, 1, true).px(b + 2, cy - 2, w, 1, 1, true);
    else p.px(a, cy - 2, w, 2, 3, true).px(b, cy - 2, w, 2, 3, true);
    if (feel) { /* (That's its mouth done) */ } else if (pose === 'win' || pose === 'win2' || pose === 'cast' || pose === 'cast2' || pose === 'swing' || pose === 'attack') p.px(fx - 1, cy + 2, w, 3, 2, true); else if (pose !== 'hurt') p.px(fx - 1, cy + 3, w, 2, 1, true);
  }
  pipBits(p, on, cx, cy, dir);
  charm(p, on.extra, { pin: dir === 's' ? [cx + 5.5, cy + 5] : dir === 'e' ? [cx - 4.5, cy + 3] : [cx, cy + 3], hip: dir === 'e' ? [cx - 5, cy + 5] : [cx + 6, cy + 5], crown: [cx + (on.body === 'pointyhat' ? 5 : 1), cy - (on.body === 'pointyhat' ? 5 : 7)], feet: [[cx - 6, cy - 9], [cx + 4.6, cy - 8]] });
  p.outline();
}, room(on, { cosy: [1, 0], bobble: [4, 0], pointyhat: [7, 0], bulb: [5, 0], aerial: [9, 0], fin: [3, 0], balaclava: [0, 0], cord: [0, 1], beachball: [0, 1], cushion: [0, 1], nowaiting: [0, 1] }));

// CULL: a big camera with one eye, and (these days) a pencil ----------------------------------------------------------------
const SLATE: Ramp = ['#a8b4d0', '#6a7494', '#454c68', '#2a2e46'], DSLATE: Ramp = ['#6a7494', '#454c68', '#2a2e46', '#1e2036'], PALE: Ramp = ['#ffffff', '#f0ecff', '#cfc4f4', '#9a8ad0'], YEL: Ramp = ['#fff1a0', '#ffd24a', '#f0a830', '#b87820'];
export const cull = (on: On = {}): Sheet => person(40, 42, (p, { dir, step, pose, blink, feel }) => {
  const float = [0, 1, 2, 1][step] + (pose === 'idle1' || pose === 'cast2' ? 1 : pose === 'wind' || pose === 'after' ? 2 : pose === 'win2' ? 1 : 0), x = { wind: -3, swing: 4, attack: 3, after: 2, hurt: -2 }[pose ?? ''] ?? 0, y = pose === 'down' ? 9 : pose === 'sit' ? 6 : pose === 'wait' ? 3 : float, side = dir === 'e';
  // A long coat of segments, that doesn't touch the ground
  for (let i = 0; i < 3; i++) p.part(poly([13 + i * 1.5 + x * 0.6, 23 + y + i * 4], [27 - i * 1.5 + x * 0.6, 23 + y + i * 4], [25 - i * 2 + x * 0.3, 29 + y + i * 4], [15 + i * 2 + x * 0.3, 29 + y + i * 4]), i % 2 ? SLATE : DSLATE);
  const arm = (ax: number, ay: number, bx: number, by: number, r: Ramp) => p.part(cap(ax + x, ay + y, bx + x, by + y, 1.5), r).part(ell(bx + x, by + y, 2), PALE);
  const pencil = (hx: number, hy: number, tx: number, ty: number) => cullPen(p, on.hands, hx + x, hy + y, tx + x, ty + y) || p.part(cap(hx + x, hy + y, tx + x, ty + y, 1.3), YEL).px(tx + x, ty + y, '#2a2040', 2, 2).px(hx + x - 1, hy + y - 1, '#ff9ab0', 2, 2);
  if (side) { const [u, v] = ({ win: [30, 17], win2: [31, 20], cast: [29, 22], cast2: [30, 20], wind: [31, 23], swing: [24, 31], attack: [25, 30], after: [26, 30], hug: [34, 24] } as Record<string, number[]>)[pose ?? ''] ?? [29, 29]; arm(24, 25, u, v, DSLATE); } else if (!HANDS[pose ?? '']) { arm(13, 25, 9, 31, SLATE); arm(27, 25, 31, 31, SLATE); if (dir === 's') pencil(30, 33, 34, 26); }
  p.part(box(15 + x, 20 + y, 25 + x, 26 + y, 2), DSLATE);
  if (HANDS[pose ?? '']) { const [u, v] = HANDS[pose!]!, w = pose === 'gasp' || pose === 'cheer' || pose === 'lift' ? 9 : 1; arm(13, 25, 13 - u - w, 25 + v * 0.9, SLATE); arm(27, 25, 27 + u + w, 25 + v * 0.9, SLATE); }
  // The two reels, the body, and the red light
  p.part(ell(14 + x, 5.5 + y, 4.8), SLATE).part(ell(23 + x, 5 + y, 5), SLATE).px(13 + x, 5 + y, K, 2, 2).px(22 + x, 4 + y, K, 2, 2);
  const eye = (cx: number, cy: number, r: number) => {
    p.part(ell(cx + x, cy + y, r + 1.6), STEEL).part(ell(cx + x, cy + y, r), ['#3a2e5a', '#2a2048', '#1e1638', '#1e1638']);
    if (feel) {
      // One eye, so the lid has to do all of it
      const m = feel.mood, big = m === 'shock' ? 0.78 : m === 'worried' ? 0.42 : 0.58, down = m === 'sad' ? 1.6 : 0, LID: Ramp = ['#a8b4d0', '#6a7494', '#454c68', '#2a2e46'];
      p.part(ell(cx, cy + y + down, r * big), PALE, { glow: true }).px(cx - 1.5, cy - 2 + y + down, '#ffffff', 1, 1, true);
      if (m === 'shock') p.part(ell(cx, cy + y, 1), ['#3a2e5a', '#2a2048', '#1e1638', '#1e1638'], { line: false });
      const over = m === 'glad' ? (_: number, yy: number) => yy > cy + y + 1 : m === 'cross' ? (xx: number, yy: number) => yy < cy + y - 1.4 + (xx - cx) * 0.24 : m === 'worried' ? (xx: number, yy: number) => yy < cy + y - 2.8 + Math.abs(xx - cx) * 0.4 : m === 'sad' ? (xx: number, yy: number) => yy < cy + y - 0.4 - (xx - cx) * 0.16 : null;
      if (over) p.part(and(ell(cx, cy + y, r), over), LID);
    } else if (blink || pose === 'down' || pose === 'hurt') p.px(cx - 3 + x, cy + y, '#cfc4f4', 6, 1, true);
    else p.part(ell(cx + x + (side ? 0.8 : 0), cy + y, r * 0.58), PALE, { glow: true }).px(cx - 1.5 + x, cy - 2 + y, '#ffffff', 1, 1, true);
  };
  if (side) {
    p.part(box(9 + x, 9 + y, 27 + x, 22 + y, 2), SLATE).px(11 + x, 12 + y, '#2a2e46', 6, 1).px(11 + x, 14 + y, '#2a2e46', 6, 1).px(11 + x, 18 + y, '#ff5a5a', 2, 2, true);
    p.part(poly([26 + x, 9 + y], [35 + x, 5 + y], [36 + x, 7.5 + y], [28 + x, 12 + y]), DSLATE).part(poly([26 + x, 22 + y], [35 + x, 26 + y], [36 + x, 23.5 + y], [28 + x, 19 + y]), DSLATE);
    eye(28, 15.5, 5);
  } else {
    p.part(box(9, 9 + y, 31, 23 + y, 2.5), SLATE);
    if (dir === 's') { p.part(poly([9, 9 + y], [4, 7 + y], [4, 25 + y], [9, 22 + y]), DSLATE).part(poly([31, 9 + y], [36, 7 + y], [36, 25 + y], [31, 22 + y]), DSLATE); eye(20, 15.5, 5.6); p.px(28, 11 + y, feel?.open === false ? '#7a3040' : '#ff5a5a', 2, 2, feel?.open !== false); }
    else for (let i = 0; i < 4; i++) p.px(13, 12 + y + i * 2, '#2a2e46', 14, 1);
  }
  cullBody(p, on.body, x, y, dir);
  if (side) {
    if (pose === 'wind') { pencil(8, 20, 2, 13); arm(15, 25, 9, 21, SLATE); }
    else if (pose === 'swing') { p.part(arc(18 + x, 24 + y, 19, -1.15, 0.55, 6), ['#ffffff', '#ffe8f4', '#ffb8dc', '#ff9ad0'], { glow: true, line: false }); pencil(28, 27, 35, 30); arm(16, 25, 27, 27, SLATE); }
    else if (pose === 'attack') { pencil(27, 28, 35, 31); arm(16, 25, 27, 27, SLATE); }
    else if (pose === 'after') { pencil(22, 32, 27, 37); arm(16, 25, 21, 31, SLATE); }
    else if (pose === 'cast') { pencil(26, 21, 29, 12); arm(16, 25, 26, 22, SLATE); }
    else if (pose === 'cast2') { pencil(27, 22, 33, 14); arm(16, 25, 27, 23, SLATE); }
    else if (pose === 'win' || pose === 'win2') { const u = pose === 'win' ? 0 : 2; pencil(10, 13 + u, 7 - u, 6 + u); arm(15, 25, 10, 15 + u, SLATE); }
    else if (pose === 'wait') arm(16, 25, 26, 24, SLATE);
    else if (pose === 'point') { pencil(28, 24, 36, 21); arm(16, 25, 27, 24, SLATE); }
    else if (pose === 'hug') arm(16, 25, 32, 28, SLATE);
    else { pencil(16, 32, 23, 28); arm(15, 25, 15, 31, SLATE); }
  }
  charm(p, on.extra, { pin: dir === 's' ? [12.5, 19 + y] : side ? [17 + x, 17 + y] : undefined, hip: side ? [12 + x, 30 + y] : [25, 30 + y], crown: [18.5 + x, (on.body === 'sou' ? -2 : 2) + y], feet: [[17, 34 + y], [22, 34 + y]] });
  p.outline();
}, room(on, { sou: [3, 0], anchor: [0, 4], ink: [0, 2], pencil: [0, 1] }));

// TICK and TOCK: the two little figures off a station clock. Brass, painted, with a key in the back ----------------------------
const BRASS: Ramp = ['#fff4c0', '#f0c050', '#b88028', '#70481c'], ENAMEL: Ramp = ['#ffffff', '#fff6e4', '#e8d8b8', '#b09878'];
const figure = (coat: Ramp, dark: Ramp, tickish: boolean) => (on: On = {}): Sheet => person(26, 32, (p, { dir, step, pose, blink, feel }) => {
  const side = dir === 'e', l = step === 1 ? 1.5 : 0, r = step === 3 ? 1.5 : 0;
  if (pose === 'down') { p.part(box(3, 22, 17, 31, 4), coat).part(ell(20, 26, 5.4), ENAMEL).part(box(21, 21, 25, 31, 1), dark).px(19, 24, K, 3, 1).px(19, 28, K, 3, 1).outline(); return; }
  const y = (pose === 'idle1' || pose === 'win2' || step % 2 ? 1 : 0) + (pose === 'wait' || pose === 'after' ? 2 : pose === 'wind' ? 1 : pose === 'sit' ? 4 : 0), x = { wind: -3, swing: 3, attack: 2, after: 3, hurt: -2 }[pose ?? ''] ?? 0, hop = pose === 'swing' ? 2 : 0;
  // It goes round on a stand, so its feet are together
  p.part(box(7 - (x < 0 ? 1 : 0), 28 - l * 0.6, 12.4, 31 - l, 1), dark).part(box(13.4 + hop, 28 - r * 0.6, 19 + hop, 31 - r - hop * 0.5, 1), dark);
  if (side) p.part(box(3 + x, 17 + y, 7 + x, 18.6 + y, 0.4), BRASS).part(not(ell(2.6 + x, 17.8 + y, 2.6, 3), ell(2.6 + x, 17.8 + y, 1.1, 1.4)), BRASS);
  const arm = (ax: number, ay: number, bx: number, by: number) => p.part(cap(ax + x, ay + y, bx + x, by + y, 1.9), coat).part(ell(bx + x, by + y, 1.9), ENAMEL);
  if (on.hands && dir === 's') tockHammer(p, on.hands, 5, 22 - r, 2.6, 13 - r);
  if (!side && !HANDS[pose ?? '']) { arm(6.5, 17, 5, 22 - r); arm(19.5, 17, 21, 22 - l); }
  // A long coat, belling out, with buttons
  p.part(poly([7.5 + x, 14 + y], [18.5 + x, 14 + y], [21 + x * 0.4, 29], [5 + x * 0.4, 29]), coat).px(5.6, 27, '#f0c050', 15, 1);
  if (dir === 's') for (let i = 0; i < 3; i++) p.px(12.4, 17 + i * 3 + y, '#fff0b0', 2, 1);
  if (HANDS[pose ?? '']) { const [u, v] = HANDS[pose!]!; arm(6.5, 17, 6.5 - u, 17 + v * 0.8); arm(19.5, 17, 19.5 + u, 17 + v * 0.8); }
  if (pose === 'sit') p.part(box(6, 27, 12, 31.4, 1.4), dark).part(box(14, 27, 20, 31.4, 1.4), dark);
  if (dir === 'n') p.part(not(ell(13, 19 + y, 4, 3), box(11.6, 18 + y, 14.4, 20 + y, 0)), BRASS);
  p.part(ell(13 + x, 9.4 + y, 6, 5.8), ENAMEL);
  if (dir !== 'n') {
    const [a, b] = side ? [14.4, 17.4] : [10.4, 14.6];
    if (feel) features(p, 10, 15, 9 + y, 2, 13, 13 + y, feel); else if (blink || pose === 'hurt') p.px(a + x, 10 + y, K, 2, 1).px(b + x, 10 + y, K, 2, 1); else p.px(a + x, 8.4 + y, K, 1, 3).px(b + x, 8.4 + y, K, 1, 3);
    p.px(a - 1 + x, 12 + y, '#f09a90', 2, 1).px(b + 1 + x, 12 + y, '#f09a90', side ? 1 : 2, 1);
    if (!feel) p.px((a + b) / 2 + x, 13 + y, '#8a3a40', tickish ? 2 : 1, 1);
  }
  // A station cap: TICK's straight, TOCK's on the back of his head
  const t = tickish ? 0 : -1.4;
  p.part(and(ell(13 + x + t, 6 + y, 6.6, 5.4), (_, yy) => yy < 6 + y), dark).part(box(6.6 + x + t, 4.6 + y, 19.4 + x + t, 6.6 + y, 0.6), coat);
  if (dir !== 'n') p.part(box(side ? 14 + x + t : 8 + x, 6.2 + y, side ? 22 + x + t : 18 + x, 7.6 + y, 0.6), [K, K, K, K], { flat: true }).px((side ? 16 : 12) + x + t, 3.4 + y, '#ffe48a', 2, 2);
  if (side) {
    const mallet = (hx: number, hy: number, tx: number, ty: number) => { if (!tockHammer(p, on.hands, hx + x, hy + y, tx + x, ty + y)) p.part(cap(hx + x, hy + y, tx + x, ty + y, 0.8), BRASS).part(box(tx + x - 3, ty + y - 2, tx + x + 3, ty + y + 2, 1), ENAMEL); };
    if (pose === 'wind') { mallet(7, 11, 2, 5); arm(11, 17, 7, 12); }
    else if (pose === 'swing') { p.part(arc(11 + x, 17 + y, 16, -2.3, 0.3, 7), BLUR, { glow: true, line: false }); mallet(19, 19, 25, 21); arm(11, 17, 18, 19); }
    else if (pose === 'attack') { mallet(19, 20, 25, 23); arm(11, 17, 18, 19); }
    else if (pose === 'after') { mallet(16, 23, 21, 26); arm(11, 17, 16, 22); }
    else if (pose === 'cast') { mallet(17, 13, 19, 4); arm(11, 17, 17, 13); }
    else if (pose === 'cast2') { mallet(17, 11, 15, 2); arm(11, 17, 17, 12); }
    else if (pose === 'win' || pose === 'win2') { const u = pose === 'win' ? 0 : 2; mallet(8, 10 + u, 6 - u, 4 + u); arm(11, 17, 8, 11 + u); }
    else if (pose === 'wait') arm(11, 17, 17, 18);
    else if (pose === 'point') arm(11, 17, 23, 15);
    else if (pose === 'hug') { arm(15, 17, 24, 14); arm(11, 17, 22, 19); }
    else if (pose === 'up') arm(11, 17, 11, 22);
    else if (pose) { mallet(12, 24, 17, 27); arm(11, 17, 12, 23); }
    else arm(11, 17, 11 + l - r, 22);
  }
  charm(p, on.extra, { pin: dir === 's' ? [9.6, 20 + y] : side ? [16 + x, 20 + y] : undefined, hip: side ? [7.5 + x, 25] : [19, 25], crown: side ? [9 + x, 2 + y] : [15.5, 2 + y], feet: [[9.7, 28], [16.2, 28]] });
  p.outline();
}, room(on, { hammer: [2, 4], minutehand: [6, 6] }));
export const tock = figure(['#a8d0ff', '#4a80d0', '#2e5298', '#1c3060'], ['#7a8ab8', '#46548a', '#2c3660', '#1a2040'], false);
export const tick = figure(['#ffb0a0', '#e0484c', '#a82838', '#661828'], ['#b86a70', '#7c3444', '#52202e', '#30121e'], true);

// DASH: a postie. She's leaning forward, and she isn't even going anywhere yet ------------------------------------------------
const POST: Ramp = ['#ffa898', '#e8484a', '#b02c40', '#701c34'], NAVY: Ramp = ['#7a8ac8', '#3c4a88', '#28305e', '#181c3c'], SKIN: Ramp = ['#ffd8b8', '#d89a70', '#a86848', '#6c3c30'], HAIR: Ramp = ['#8a5a3c', '#54301f', '#3a2018', '#281410'], CANVAS: Ramp = ['#fff0c8', '#d8b878', '#a08048', '#685030'];
export const dash = (on: On = {}): Sheet => person(30, 36, (p, { dir, step, pose, blink, feel }) => {
  const side = dir === 'e', l = step === 1 ? 3 : 0, r = step === 3 ? 3 : 0;
  if (pose === 'down') { p.part(box(2, 27, 18, 34, 3), POST).part(box(1, 28, 5, 34, 1), NAVY).part(ell(22, 28, 5.6), SKIN).part(box(23, 22, 28, 32, 2), NAVY).px(21, 27, K, 3, 1).px(21, 30, K, 3, 1).outline(); return; }
  const TOP = on.body === 'windowed' ? MADE.paper : POST, SHORTS = on.body === 'shorts';
  const y = (pose === 'idle1' || step % 2 || pose === 'win2' ? 1 : 0) + (pose === 'wait' ? 3 : pose === 'sit' ? 6 : pose === 'wind' || pose === 'after' ? 2 : 0), x = { wind: -3, swing: 4, attack: 3, after: 4, hurt: -3 }[pose ?? ''] ?? (side ? 1 : 0), go = pose === 'swing' || pose === 'attack' || pose === 'after';
  const arm = (ax: number, ay: number, bx: number, by: number) => p.part(cap(ax + x, ay + y, bx + x, by + y, 2), TOP).part(ell(bx + x, by + y, 1.9), SKIN);
  // Bare knees, whatever the weather, and big trainers
  const leg = (cx: number, up: number, on_: number) => { p.part(box(cx - 1.4 + on_, 25, cx + 1.6 + on_, 32 - up, 0.6), SKIN).part(box(cx - 2 + on_, 31 - up, cx + (side ? 4 : 2.4) + on_, 34.6 - up, 1.2), ['#ffffff', '#f4f0ff', '#c0bcd8', '#8480a0']);
    if (on.body === 'gaiters') p.part(box(cx - 2.2 + on_, 27.4 - up, cx + 2.4 + on_, 32 - up, 0.6), MADE.black).px(cx - 1 + on_, 28 - up, '#ffffff', 1, 3); };
  if (side) { const run = go ? 4 : pose === 'wind' ? 1.5 : step === 1 ? 3 : step === 3 ? -3 : 0; leg(11, l || pose === 'swing' ? 1.5 : 0, -run); leg(15, r || pose === 'wind' ? 1.5 : 0, run); } else { leg(11, l, 0); leg(18, r, 0); }
  if (!side && !HANDS[pose ?? '']) { arm(8, 17, 6.4, 23 - r); arm(22, 17, 23.6, 23 - l); }
  p.part(box(8.4, 22 + y * 0.5, 21.4, SHORTS ? 30 : 28, 1), SHORTS ? MADE.khaki : NAVY).part(box(8 + x, 14 + y, 22 + x, 24 + y, 3), TOP);
  if (SHORTS) p.px(14.4, 27, K, 1, 3).px(9, 29, '#fff0b8', 5, 1).px(16, 29, '#fff0b8', 5, 1);
  if (on.body === 'windowed' && dir !== 'n') p.part(box((side ? 14 : 11) + x, 17 + y, 20 + x, 22 + y, 1), MADE.glass);
  // The strap, and the bag on the end of it
  if (dir === 's') p.line(10, 14 + y, 21, 23 + y, '#fff0c8').line(10, 15 + y, 20, 23 + y, '#a08048'), dashBag(p, on.hands, 18, 20 + y, 26, 28 + y, CANVAS);
  else if (dir === 'n') p.line(20, 14 + y, 9, 23 + y, '#a08048'), dashBag(p, on.hands, 5, 19 + y, 15, 28 + y, CANVAS);
  else p.line(18 + x, 14 + y, 8 + x, 21 + y, '#fff0c8'), dashBag(p, on.hands, 2 + x, 19 + y, 11 + x, 28 + y, CANVAS);
  if (HANDS[pose ?? '']) { const [u, v] = HANDS[pose!]!; arm(8, 17, 8 - u, 17 + v * 0.9); arm(22, 17, 22 + u, 17 + v * 0.9); }
  if (pose === 'sit') { const w: Ramp = ['#ffffff', '#f4f0ff', '#c0bcd8', '#8480a0']; for (const q of [6, 17]) p.part(box(q + 1, 26, q + 5, 31, 1), SKIN).part(box(q, 30, q + 6, 35, 1.4), w); }
  // Her head, and a ponytail that's always just behind
  if (side) p.part(cap(9 + x, 8 + y, (go ? 0 : pose === 'wind' ? 5 : 3) + x, (step % 2 ? 7 : 10) + y, 2.6, 1.2), HAIR); else if (dir === 'n') p.part(cap(15, 9 + y, 15 + (step === 1 ? 2 : step === 3 ? -2 : 0), 18 + y, 2.6, 1.3), HAIR);
  p.part(ell(15 + x, 8.6 + y, 6.4, 6), dir === 'n' ? HAIR : SKIN);
  if (dir !== 'n') {
    p.part(and(ell(15 + x, 8 + y, 6.8, 6.2), (xx, yy) => yy < 5 + y || (side && xx < 11 + x)), HAIR);
    const [a, b] = side ? [16.4, 19.4] : [12, 17];
    if (feel) features(p, 12, 18, 8 + y, 2, 15, 12 + y, feel); else if (blink || pose === 'hurt') p.px(a + x, 9 + y, K, 2, 1).px(b + x, 9 + y, K, 2, 1); else p.px(a + x, 7.6 + y, K, 1.6, 3).px(b + x, 7.6 + y, K, 1.6, 3);
    p.px(a - 1 + x, 11 + y, '#f08a78', 2, 1).px(b + 1 + x, 11 + y, '#f08a78', 1, 1); if (!feel) p.px((a + b) / 2 + x, 12 + y, '#8a3a40', 2, 1);
  }
  // A cap, with a badge on. The peak goes first
  p.part(and(ell(15 + x, 5.4 + y, 7.2, 5.4), (_, yy) => yy < 5 + y), NAVY);
  if (dir !== 'n') p.part(box(side ? 15 + x : 9, 4 + y, side ? 25 + x : 21, 6 + y, 0.8), [K, K, K, K], { flat: true }).px((side ? 17 : 14) + x, 1.6 + y, '#ffe48a', 2, 2);
  if (side) {
    const letter = (hx: number, hy: number) => p.part(poly([hx + x - 1, hy + y - 4], [hx + x + 6, hy + y - 3], [hx + x + 5, hy + y + 2], [hx + x - 2, hy + y + 1]), ['#ffffff', '#fff6e4', '#e8d8b8', '#b09878']).px(hx + x + 3, hy + y - 2, '#e8484a', 1, 1);
    if (pose === 'wind') { letter(3, 9); arm(13, 17, 5, 11); }
    else if (pose === 'swing') { p.part(arc(12 + x, 17 + y, 16, -2.2, 0, 6), BLUR, { glow: true, line: false }); letter(23, 17); arm(13, 17, 21, 17); }
    else if (pose === 'attack') { letter(21, 16); arm(13, 17, 20, 17); }
    else if (pose === 'after') arm(13, 17, 19, 23);
    else if (pose === 'cast') { letter(18, 8); arm(13, 17, 18, 10); }
    else if (pose === 'cast2') { letter(20, 10); arm(13, 17, 19, 12); }
    else if (pose === 'win' || pose === 'win2') { const u = pose === 'win' ? 0 : 2; letter(18 + u, 1 + u); arm(13, 17, 18 + u, 5 + u); }
    else if (pose === 'wait') arm(13, 17, 19, 15);
    else if (pose === 'point') arm(13, 17, 26, 14);
    else if (pose === 'hug') { arm(17, 17, 27, 13); arm(13, 17, 25, 19); }
    else if (pose === 'up') arm(13, 17, 13, 23);
    else if (pose) { letter(18, 22); arm(13, 17, 17, 22); }
    else arm(13, 17, 13 + (l - r) * 1.4, 22);
  }
  charm(p, on.extra, { pin: dir === 's' ? [12, 20.5 + y] : side ? [17 + x, 21 + y] : undefined, hip: side ? [19 + x, 25 + y] : [9.5, 25 + y], crown: side ? [12 + x, 2 + y] : [20, 2 + y], feet: [[11.1, 30.5], [18.1, 30.5]] });
  p.outline();
}, room(on, { firstclass: [0, 2] }));

// STILE: a small turnstile, that's ever so pleased to see you ----------------------------------------------------------------
const LIME: Ramp = ['#eaffb0', '#9ad84a', '#5ca038', '#2f6034'], CHROME: Ramp = ['#ffffff', '#c8d0e4', '#8a94b0', '#525a78'], FACE: Ramp = ['#2a3a40', '#1c2a30', '#142024', '#142024'];
export const stile = (on: On = {}): Sheet => person(32, 34, (p, { dir, step, pose, blink, feel }) => {
  const ARMS = on.hands === 'goldarms' ? BRASS : on.hands === 'newarms' ? MADE.glass : CHROME, KNOB: Ramp = on.hands === 'goldarms' ? MADE.white : on.hands === 'newarms' ? MADE.blue : ['#ffd0c0', '#f0705a', '#c04038', '#7a2028'], thick = on.hands ? 1.9 : 1.5;
  const side = dir === 'e', down = pose === 'down', l = step === 1 ? 2 : 0, r = step === 3 ? 2 : 0, y = down ? 7 : (pose === 'idle1' || step % 2 || pose === 'cast2' ? 1 : 0) + ({ wait: 3, win: -2, wind: 2, after: 1, sit: 6, cheer: -1 }[pose ?? ''] ?? 0), x = { wind: -3, swing: 4, attack: 3, after: 2, hurt: -3 }[pose ?? ''] ?? 0;
  // Four bolts' worth of feet. It's still getting used to them
  for (const [fx, up] of side ? [[11 - l, l], [19 + r - l, r]] : [[11, l], [21, r]]) p.part(box(fx - 3, 29 - up, fx + 3, 33 - up, 1.2), CHROME);
  // The arms go round. There's always one of them pointing at you
  const turn = step * 0.52 + ({ wind: -0.6, swing: 0.3, attack: 0.9, after: 1.5, cast: 1.6, cast2: 2.2, win: 2.4, win2: 2.9, idle1: 0.12, cheer: 1.6, laugh: 0.4, laugh2: 0.8, gasp: 2.6, slump: 0.5, point: 1.05 }[pose ?? ''] ?? 0), hx = side ? 24 + x : 27, hy = 20 + y, arm = (a: number) => p.part(cap(hx, hy, hx + Math.cos(a) * (side ? 7.5 : 4.5), hy + Math.sin(a) * 9, thick), ARMS).part(ell(hx + Math.cos(a) * (side ? 7.5 : 4.5), hy + Math.sin(a) * 9, thick + 0.5), KNOB);
  if (dir === 'n') for (let i = 0; i < 3; i++) arm(turn + i * 2.094);
  p.part(box(6 + x, 11 + y, 24 + x, 30 + (down ? 2 : y * 0.4), 3), LIME).part(box(4.6 + x, 9 + y, 25.4 + x, 13 + y, 2), CHROME);
  if (dir !== 'n') {
    const fx = side ? 17 + x : 15;
    p.part(box(fx - 7, 14.6 + y, fx + 6, 23.4 + y, 2), FACE);
    const g = '#c8ff8a', shut = blink || pose === 'hurt' || down;
    if (feel) lights(p, fx - 4, fx + 2, 16 + y, fx, 21 + y, feel, feel.mood === 'cross' ? '#ffb070' : g); else for (const e of [fx - 3.4, fx + 1.8]) if (shut) p.px(e, 19 + y, g, 2, 1, true); else p.px(e, 17 + y, g, 2, 3, true);
    if (!shut && !feel) p.px(fx - 2, 21.4 + y, g, 3, 1, true);
    p.px(9 + x, 26 + y * 0.6, '#eaffb0', 9, 1);
    // It's wearing the mat
    if (on.body === 'doormat' || on.body === 'welcomemat') { const Y = 24.6 + y * 0.6, red = on.body === 'welcomemat'; p.part(box(fx - 8, Y, fx + 6.4, Y + 6.4, 0.6), red ? MADE.green : MADE.wood).px(fx - 6, Y + 2, red ? '#fff6e4' : '#3a2010', 11, 1); for (let i = 0; i < 5; i++) p.px(fx - 6 + i * 2.4, Y + 3.6, red ? '#fff6e4' : '#3a2010', 1, 2); }
  } else p.px(10, 17 + y, '#5ca038', 10, 1).px(10, 20 + y, '#5ca038', 10, 1).px(10, 23 + y, '#5ca038', 10, 1);
  // A green light on top. It's always been green. It never got to turn it on
  p.part(box(12 + x, 6.6 + y, 18 + x, 10 + y, 1), CHROME).part(ell(15 + x, 5.6 + y, 3, 2.8), down ? ['#8a94b0', '#6a7490', '#4a5470', '#3a4460'] : ['#ffffff', '#c8ff8a', '#7af05a', '#3ac04a'], { glow: !down });
  if (pose === 'swing') p.part(arc(hx, hy, 11.5, -2, 1.4, 6), ['#ffffff', '#f4ffd8', '#d8ff9a', '#b0f060'], { glow: true, line: false });
  if (dir !== 'n') { p.part(ell(hx, hy, 2.8), CHROME); for (let i = 0; i < 3; i++) arm(turn + i * 2.094); p.part(ell(hx, hy, 1.7), LIME); }
  charm(p, on.extra, { pin: dir === 'n' ? undefined : [(side ? 9 : 20) + x, 27 + y * 0.6], hip: [(side ? 8 : 9) + x, 26 + y * 0.6], crown: [(side ? 8 : 22) + x, 8 + y], feet: [[11, 29.5], [21, 29.5]] });
  p.outline();
}, room(on));

// THE PEOPLE OF HALFWAY ------------------------------------------------------------------------------------------------------
const ramp = (hex: string): Ramp => {
  const n = parseInt(hex.slice(1), 16), c = [n >> 16, (n >> 8) & 255, n & 255], mix = (to: readonly number[], t: number) => '#' + c.map((v, i) => Math.round(v + (to[i] - v) * t).toString(16).padStart(2, '0')).join('');
  return [mix([255, 250, 225], 0.5), mix([255, 240, 200], 0.24), hex, mix([30, 16, 60], 0.42)];
};
interface Look { skin: string; coat: string; legs: string; hair?: string; hat?: { kind: 'flat' | 'top' | 'rain' | 'hard' | 'beret' | 'goggles' | 'bun' | 'hood'; colour: string }; beard?: string; apron?: string; glasses?: boolean }
const folk = (k: Look) => (): Sheet => person(20, 30, (p, { dir, step, pose, blink, feel }) => {
  const l = step === 1 ? 2 : 0, r = step === 3 ? 2 : 0, y = pose === 'sit' ? 6 : step % 2 ? 0 : 1, side = dir === 'e', skin = ramp(k.skin), coat = ramp(k.coat);
  p.part(box(5.5, 22 - l * 0.5, 9.5, 29 - l, 1), ramp(k.legs)).part(box(10.5, 22 - r * 0.5, 14.5, 29 - r, 1), ramp(k.legs));
  const act = HANDS[pose ?? ''], arm = (ax: number, bx: number, by: number) => p.part(cap(ax, 16 + y, bx, by + y, 1.8), coat).px(bx - 1, by + y + (by < 16 ? -2 : 1), k.skin, 2, 2);
  if (!side && !act) for (const [ax, d] of [[4.5, r], [15.5, l]]) p.part(cap(ax, 16 + y, ax, 21 + y - d, 1.8), coat).px(ax - 1, 22 + y - d, k.skin, 2, 2);
  p.part(box(4.5, 13 + y, 15.5, 25, 2.5), coat);
  if (k.apron && dir !== 'n') p.part(box(side ? 9 : 6.5, 16 + y, side ? 15.5 : 13.5, 25, 1), ramp(k.apron));
  if (act) { arm(4.5, 4.5 - act[0], 16 + act[1] * 0.8); arm(15.5, 15.5 + act[0], 16 + act[1] * 0.8); }
  if (pose === 'sit') p.part(box(4.5, 24, 9.5, 29, 1.4), ramp(k.legs)).part(box(10.5, 24, 15.5, 29, 1.4), ramp(k.legs)).px(5, 28, K, 4, 1).px(11, 28, K, 4, 1);
  if (pose === 'point') p.part(cap(10, 16 + y, 19, 14 + y, 1.9), coat).px(20, 13 + y, k.skin, 2, 2);
  else if (pose === 'hug') p.part(cap(12, 15 + y, 19, 13 + y, 1.8), coat).px(20, 12 + y, k.skin, 2, 2).part(cap(10, 17 + y, 18, 18 + y, 1.9), coat).px(19, 17 + y, k.skin, 2, 2);
  else if (side) p.part(cap(10, 16 + y, 10 + l - r, 21 + y, 1.9), coat).px(9 + l - r, 22 + y, k.skin, 2, 2);
  p.part(ell(10, 8.5 + y, 6, 6), skin);
  if (k.hair) p.part(dir === 'n' ? ell(10, 8 + y, 6.4, 6.2) : and(ell(10, 8 + y, 6.4, 6.4), (x, yy) => yy < 6 + y || (side && x < 7.5)), ramp(k.hair));
  if (dir !== 'n') {
    const [a, b] = side ? [11, 14] : [7, 12];
    if (!feel) for (const ex of [a, b]) p.px(ex, 8 + y + (blink ? 1 : 0), K, 1, blink ? 1 : 2);
    if (k.glasses) p.px(a - 1, 7 + y, '#55607a', 3, 1).px(b - 1, 7 + y, '#55607a', 3, 1).px(a + 2, 8 + y, '#55607a');
    if (k.beard) p.part(and(ell(side ? 11.5 : 10, 12 + y, 4.6, 3.6), (_, yy) => yy > 10.4 + y), ramp(k.beard));
    if (feel) features(p, 7, 12, 8 + y, 2, 10, 12 + y, feel);
  }
  const h = k.hat;
  if (h) {
    const c = ramp(h.colour), top = (yy0: number): ((x: number, yy: number) => boolean) => and(ell(10, 7 + y, 6.8, 6.4), (_, yy) => yy < yy0 + y);
    if (h.kind === 'top') p.part(box(5.5, -1 + y, 14.5, 5 + y, 1), c).part(box(2.5, 4 + y, 17.5, 6 + y, 1), c).px(6, 3 + y, '#b82a3a', 8, 1);
    if (h.kind === 'flat') p.part(top(4.5), c).part(box(side ? 8 : 4, 3.6 + y, side ? 18 : 16, 5.6 + y, 1), c);
    if (h.kind === 'rain') p.part(top(4.5), c).part(ell(10, 5 + y, 9, 1.8), c);
    if (h.kind === 'hard') p.part(top(5), c).px(9, y, '#fff1a0', 2, 4);
    if (h.kind === 'beret') p.part(ell(9, 3 + y, 7, 2.8), c).px(9, y - 1, h.colour, 1, 2);
    if (h.kind === 'bun') p.part(ell(10, 1.8 + y, 2.8, 2.4), c);
    if (h.kind === 'goggles') p.part(box(4, 3 + y, 16, 6 + y, 1), c).px(6, 4 + y, '#bfefff', 3, 1).px(11, 4 + y, '#bfefff', 3, 1);
  }
  p.outline();
});
export const FOLK = {
  dot: folk({ skin: '#f0c8a8', coat: '#c8323a', legs: '#3a3a6a', hair: '#dcdce8', hat: { kind: 'bun', colour: '#dcdce8' }, apron: '#f4ead0', glasses: true }),
  mayor: folk({ skin: '#c89068', coat: '#4a2a5a', legs: '#2a2540', hair: '#3a2418', hat: { kind: 'top', colour: '#2a2438' }, beard: '#3a2418' }),
  reed: folk({ skin: '#b07850', coat: '#4a7a3a', legs: '#5a4630', hair: '#4a3020' }),
  wick: folk({ skin: '#e8b890', coat: '#f0c030', legs: '#c89020', hat: { kind: 'rain', colour: '#f0c030' }, beard: '#f0f0f8' }),
  miles: folk({ skin: '#6a4430', coat: '#2a3a7a', legs: '#1e2850', hat: { kind: 'flat', colour: '#1e2850' }, beard: '#e8e8f0' }),
  plum: folk({ skin: '#e0a880', coat: '#8a3aa8', legs: '#5a6080', hair: '#c85a20', hat: { kind: 'hard', colour: '#f8c820' } }),
  percy: folk({ skin: '#d8a078', coat: '#f0ece0', legs: '#8a7a68', hair: '#2a1a18', hat: { kind: 'beret', colour: '#c82838' } }),
  bram: folk({ skin: '#d89a78', coat: '#f0e4c8', legs: '#5a3a30', beard: '#a8522c', hair: '#a8522c', apron: '#7a3a34' }),
  agnes: folk({ skin: '#8a5a40', coat: '#5a7a9a', legs: '#3a3448', hair: '#e8e8f0', hat: { kind: 'flat', colour: '#4a5a7a' } }),
  pike: folk({ skin: '#e8b890', coat: '#7a8a4a', legs: '#4a4a3a', hat: { kind: 'flat', colour: '#8a6a40' }, glasses: true }),
  twin: folk({ skin: '#c88a64', coat: '#c86a8a', legs: '#4a3a5a', hair: '#2a1c20', hat: { kind: 'beret', colour: '#4a90a0' } }),
  // NEARLY
  hob: folk({ skin: '#a87048', coat: '#f4f0e4', legs: '#7a6a5a', hat: { kind: 'flat', colour: '#f4f0e4' }, beard: '#5a4638', apron: '#d8ccb0' }),
  nan: folk({ skin: '#f0d0b8', coat: '#8a5a9a', legs: '#4a3a5a', hair: '#f0f0f8', hat: { kind: 'bun', colour: '#f0f0f8' }, glasses: true }),
  mo: folk({ skin: '#7a4c34', coat: '#e0503c', legs: '#3a4a7a', hair: '#1c1420' }),
  flo: folk({ skin: '#f0c8a8', coat: '#3aa878', legs: '#5a4a48', hair: '#e8a040', hat: { kind: 'bun', colour: '#e8a040' } }),
  beryl: folk({ skin: '#c88a68', coat: '#4a8a5a', legs: '#5a4a3a', hat: { kind: 'rain', colour: '#d8b878' }, apron: '#8a9a5a' }),
  // HOLDING-ON-SEA
  major: folk({ skin: '#c89068', coat: '#a83a5a', legs: '#3a2a4a', hair: '#5a3a28', hat: { kind: 'top', colour: '#6a2a4a' }, glasses: true }),
  norm: folk({ skin: '#e0a888', coat: '#2a5a7a', legs: '#24344e', hat: { kind: 'flat', colour: '#f0f0f8' }, beard: '#b86a38' }),
  vi: folk({ skin: '#f0c8a8', coat: '#58b0a0', legs: '#3a4a6a', hair: '#f0c060', hat: { kind: 'bun', colour: '#f0c060' }, apron: '#ffffff' }),
  salt: folk({ skin: '#a86c4a', coat: '#38405a', legs: '#282c44', hat: { kind: 'rain', colour: '#3a6a5a' }, beard: '#d8dce8' }),
  bea: folk({ skin: '#8a5a3c', coat: '#e07a4a', legs: '#4a3a5a', hair: '#2a1a1c', glasses: true }),
  joy: folk({ skin: '#a87050', coat: '#7a5ab0', legs: '#3a2a5a', hair: '#4a3a6a', hat: { kind: 'bun', colour: '#4a3a6a' }, glasses: true }),
  ogden: folk({ skin: '#e0b090', coat: '#8a50b8', legs: '#3a3050', hat: { kind: 'flat', colour: '#5a3a78' }, beard: '#d8d8e4' }), ida: folk({ skin: '#a87048', coat: '#3a9a60', legs: '#2c4a40', hair: '#e4e0ec', hat: { kind: 'bun', colour: '#e4e0ec' }, glasses: true }),
  tuppence: folk({ skin: '#a87048', coat: '#f0c040', legs: '#c85a40', hair: '#2a1a18', hat: { kind: 'bun', colour: '#2a1a18' } }), maude: folk({ skin: '#f0c8a8', coat: '#3a78d0', legs: '#2a3a6a', hair: '#b8583a', hat: { kind: 'bun', colour: '#b8583a' }, apron: '#f4ead0' }),
  bert: folk({ skin: '#e8b890', coat: '#d8404a', legs: '#4a3a40', hair: '#8a6a50', glasses: true }), des: folk({ skin: '#c89068', coat: '#e8e0d0', legs: '#4a5a6a', hat: { kind: 'beret', colour: '#d86a40' }, apron: '#d86a40' }), fern: folk({ skin: '#6a4430', coat: '#4a6a60', legs: '#2a3040', hair: '#1c1418', hat: { kind: 'bun', colour: '#1c1418' }, apron: '#c8b890' }),
  misslay: folk({ skin: '#c89068', coat: '#4a7a70', legs: '#3a3048', hair: '#9a9ab0', hat: { kind: 'bun', colour: '#9a9ab0' }, glasses: true, apron: '#d8b878' }),
  // THE FAR END: what else there was on the envelope
  nought: doodle(24, 32, (p, { y, l, r }) => { p.part(box(6, 24 - l, 9, 31 - l, 1), BIRO).part(box(14, 24 - r, 17, 31 - r, 1), BIRO).part(ell(12, 14 + y, 10.5, 11.5), BIRO).part(ell(12, 14 + y, 6.6, 7.8), CARD); }),
  cross: doodle(24, 32, (p, { y, l, r }) => { const R: Ramp = ['#ffd0d0', '#f07888', '#b83c58', '#7a2040']; p.part(box(4, 25 - l, 7, 31 - l, 1), R).part(box(16, 25 - r, 19, 31 - r, 1), R).part(cap(3, 5 + y, 20, 25 + y, 3), R).part(cap(20, 5 + y, 3, 25 + y, 3), R).part(ell(12, 14.6 + y, 5.4, 5), CARD); }, '#701c34'),
  shopping: doodle(22, 34, (p, { y, l, r, dir }) => { p.part(box(5, 27 - l, 8, 33 - l, 1), BIRO).part(box(13, 27 - r, 16, 33 - r, 1), BIRO).part(poly([2, 2 + y], [19, 1 + y], [20, 28 + y], [3, 29 + y]), CARD); if (dir !== 'n') { p.px(5, 4 + y, '#6478d0', 9, 1).px(5, 7 + y, '#6478d0', 11, 1).px(3, 7 + y, '#e0586c', 15, 1).px(5, 10 + y, '#6478d0', 7, 1).px(5, 21 + y, '#6478d0', 10, 1).px(5, 24 + y, '#6478d0', 8, 1); } }),
  lady: folk({ skin: '#d8dcf4', coat: '#8494c8', legs: '#6474ac', hair: '#f4f6ff', hat: { kind: 'bun', colour: '#f0d060' } }),
  // They only did the front half
  moggy: (): Sheet => person(24, 20, (p, { dir, step, blink }) => {
    const y = step % 2 ? 0 : 1;
    p.part(box(8, 13, 11, 19, 1), CARD).part(box(13, 13, 16, 19, 1), CARD).part(box(4, 9 + y, 17, 16, 3), CARD).part(poly([8, 5 + y], [8, 0 + y], [12, 3 + y]), CARD).part(poly([15, 3 + y], [19, 0 + y], [19, 5 + y]), CARD).part(ell(13.5, 7 + y, 6.4, 5.4), CARD);
    if (dir !== 'n') { if (blink) p.px(10, 7 + y, K, 3, 1).px(16, 7 + y, K, 3, 1); else p.px(11, 6 + y, K, 1, 2).px(16, 6 + y, K, 1, 2); p.px(13, 9 + y, '#e0586c', 2, 1).px(5, 8 + y, '#4858b0', 3, 1).px(20, 8 + y, '#4858b0', 3, 1).px(5, 10 + y, '#4858b0', 3, 1).px(20, 10 + y, '#4858b0', 3, 1); }
    p.outline('#4858b0');
    // (And where the rest of it was going to go)
    for (let i = 0; i < 3; i++) p.px(3 - i, 10 + i * 3, '#98a4d4', 1, 1);
  }),
  comma: (): Sheet => person(20, 24, (p, { dir, step, blink }) => {
    const y = [0, -2, 0, -1][step], I: Ramp = ['#8a90c8', '#3a3c68', '#22223e', '#141428'];
    p.part(poly([13, 11 + y], [16.5, 12 + y], [12, 21 + y], [6, 23 + y], [9.6, 17 + y]), I).part(ell(10, 10 + y, 7.4, 7.2), I).part(ell(7.4, 6.6 + y, 2, 1.4), ['#ffffff', '#c8ccf0', '#8a90c8', '#8a90c8'], { line: false });
    if (dir !== 'n') for (const e of dir === 'e' ? [11, 15] : [7, 12]) if (blink) p.px(e, 11 + y, '#fff0b0', 2, 1, true); else p.px(e, 9 + y, '#fff0b0', 2, 4, true);
    p.outline('#0c0c1c');
  }),
  // BILL. There were eleven
  bill: (): Sheet => person(20, 18, (p, { dir, step, blink }) => {
    const y = step % 2 ? -1 : 0, W: Ramp = ['#ffffff', '#fbf4dc', '#e0d0a0', '#a89468'], B: Ramp = ['#ffe080', '#ffb030', '#e07820', '#98481c'];
    p.px(8, 15, '#ffb030', 2, 2).px(12, 15, '#ffb030', 2, 2);
    if (dir === 'e') { p.part(ell(9, 11 + y, 6.4, 4.4), W).part(poly([1, 6 + y], [6, 9 + y], [4, 12 + y]), W).part(ell(14, 5.4 + y, 3.6, 3.6), W).part(box(16.4, 5 + y, 19.6, 7 + y, 0.8), B).part(ell(8.6, 10.6 + y, 3.6, 2.4), W); if (blink) p.px(14, 5 + y, K, 2, 1); else p.px(15, 4 + y, K, 1, 2); }
    else { p.part(ell(10.5, 11 + y, 5.8, 4.6), W).part(ell(10.5, 5.2 + y, 4, 3.8), W); if (dir === 's') { p.part(box(8.4, 6 + y, 12.8, 8 + y, 0.8), B); if (blink) p.px(7, 5 + y, K, 2, 1).px(12, 5 + y, K, 2, 1); else p.px(8, 4 + y, K, 1, 2).px(12, 4 + y, K, 1, 2); } else p.part(poly([8, 8 + y], [13, 8 + y], [10.5, 4.6 + y]), W); }
    p.outline();
  }),
  tarry: folk({ skin: '#8a5a40', coat: '#2a3050', legs: '#c8bca8', hat: { kind: 'flat', colour: '#f0ece0' }, beard: '#c8ccd8' }),
  // SOMEWHERE JUNCTION
  hetty: folk({ skin: '#7a4c34', coat: '#a02a38', legs: '#2a2038', hair: '#1c1420', hat: { kind: 'flat', colour: '#a02a38' } }),
  ollie: folk({ skin: '#f0c4a0', coat: '#4a90d0', legs: '#5a4a48', hair: '#b85a28', hat: { kind: 'goggles', colour: '#3a4058' } }),
  // Goes at him that didn't come off
  drafta: folk({ skin: '#f0ece4', coat: '#c8d8c0', legs: '#c8c4d8', hair: '#a8acc0' }),
  draftb: folk({ skin: '#f0ece4', coat: '#e8d8c0', legs: '#c8c4d8', hair: '#a8acc0', beard: '#a8acc0' }),
  draftc: folk({ skin: '#f0ece4', coat: '#d8c8d8', legs: '#c8c4d8', hat: { kind: 'flat', colour: '#b8bccc' }, glasses: true }),
  grandson: folk({ skin: '#e8c0a0', coat: '#e8a040', legs: '#4a5a8a', hair: '#8a5a3a' }),
  edie: folk({ skin: '#e8c0a0', coat: '#3a7a6a', legs: '#3a3050', hair: '#f0ece8', hat: { kind: 'bun', colour: '#f0ece8' }, glasses: true }),
  brew: folk({ skin: '#d8a888', coat: '#8a5ab0', legs: '#3a3050', hair: '#c8ccd8', hat: { kind: 'bun', colour: '#c8ccd8' }, apron: '#f4ead0' }),
  gus: folk({ skin: '#e8b898', coat: '#6a7a48', legs: '#4a4038', hat: { kind: 'hard', colour: '#f08030' }, beard: '#8a5030' }),
} satisfies Record<string, () => Sheet>;
export type FolkId = keyof typeof FOLK;
