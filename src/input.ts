// Keys, pads and thumbs, all as the same few buttons. Whoever's on top of the stack hears a press; `held` is for walking.
import { USUAL, assign, sort, sound, type Button, type By, type Keys } from './pads';
export type { Button } from './pads';
const fetch_ = (k: 'keys' | 'pad'): Keys => { try { return sound(JSON.parse(localStorage.getItem(`ug-turns-${k}`) ?? 'null'), USUAL[k]); } catch { return USUAL[k]; } };
/** What does what, on each. */
const now: Record<'keys' | 'pad', Keys> = { keys: fetch_('keys'), pad: fetch_('pad') };
export const does = (b: By): Keys => now[b === 'keys' || b === 'touch' ? 'keys' : 'pad'];
function settle(k: 'keys' | 'pad', to: Keys): void { now[k] = to; try { if (to === USUAL[k]) localStorage.removeItem(`ug-turns-${k}`); else localStorage.setItem(`ug-turns-${k}`, JSON.stringify(to)); } catch { /* Till you shut it, then */ } for (const f of swaps) f(); }
export const give = (k: 'keys' | 'pad', code: string, to: Button): void => settle(k, assign(now[k], code, to));
/** All of them, back to how they were. */
export function usual(): void { settle('keys', USUAL.keys); settle('pad', USUAL.pad); }
type Catch = (k: 'keys' | 'pad', code: string) => void;
let catching: Catch | null = null;
/** Hears about the very next thing you press, whatever it is, and nobody else does. Hands back how to stop. */
export function catchOne(f: Catch): () => void { held.clear(); catching = f; return () => { if (catching === f) catching = null; }; }

// What you're using: whatever you touched last ------------------------------------------------------------------------------------
export const touch = matchMedia('(pointer: coarse)').matches;
const idle: By = touch ? 'touch' : 'keys', swaps: (() => void)[] = [];
let using: By = idle;
export const by = (): By => using;
/** Hears about it when you pick something else up. */
export function swapped(f: () => void): void { swaps.push(f); }
function use(b: By): void { document.body.dataset.by = b; if (b === using) return; using = b; for (const f of swaps) f(); }
use(idle);
addEventListener('pointerdown', (e) => use(e.pointerType === 'touch' ? 'touch' : 'keys'), true);
// (A browser only owns up to a pad once you've pressed something on it)
addEventListener('gamepadconnected', (e) => use(sort(e.gamepad.id)));
addEventListener('gamepaddisconnected', () => { if (!navigator.getGamepads().some((g) => g?.connected) && using !== 'keys' && using !== 'touch') use(idle); });

export const held = new Set<Button>();
/** Which way a stick (or a thumb) is pushed, for walking at any angle. */
export const stick = { x: 0, y: 0 };
type Hear = (b: Button) => void;
const stack: Hear[] = [];
/** Listens until you call what it hands back. */
export function listen(f: Hear): () => void { stack.push(f); return () => { const i = stack.indexOf(f); if (i >= 0) stack.splice(i, 1); }; }
export function press(b: Button): void { stack[stack.length - 1]?.(b); }
/** Somebody letting go of the button. */
const lifts = new Set<() => void>();
export function lift(): void { for (const f of [...lifts]) f(); }
/** For timing things: hears the button go down, and come `up`, whether it's a key, a pad, a mouse, or a thumb anywhere at all. */
export function tapped(f: (up: boolean) => void): () => void {
  const off = listen((b) => { if (b === 'ok' || b === 'back') f(false); }), down = (e: PointerEvent) => { if (e.isPrimary && !e.button) f(false); }, up = () => f(true);
  lifts.add(up);
  addEventListener('pointerdown', down); addEventListener('pointerup', up); addEventListener('pointercancel', up);
  return () => { off(); lifts.delete(up); removeEventListener('pointerdown', down); removeEventListener('pointerup', up); removeEventListener('pointercancel', up); };
}
export const listening = (): number => stack.length;

const down = new Set<string>();
/** The one that's just been caught: it doesn't do anything else till it's been let go. */
let spent = '';
addEventListener('keydown', (e) => {
  if (catching && !e.metaKey && !e.ctrlKey && !e.altKey) { e.preventDefault(); if (e.repeat) return; const f = catching; catching = null; spent = e.code; use('keys'); f('keys', e.code); return; }
  if (e.code === spent) { e.preventDefault(); return; }
  const b = now.keys.map[e.code];
  if (!b || e.metaKey || e.ctrlKey || e.altKey) return;
  e.preventDefault();
  use('keys');
  down.add(e.code); held.add(b);
  if (!e.repeat || ['up', 'down', 'left', 'right'].includes(b)) press(b);
});
addEventListener('keyup', (e) => { if (e.code === spent) spent = ''; down.delete(e.code); const b = now.keys.map[e.code]; if (b && ![...down].some((k) => now.keys.map[k] === b)) { held.delete(b); if (b === 'ok' || b === 'back') lift(); } });
addEventListener('blur', () => { spent = ''; down.clear(); held.clear(); stick.x = stick.y = 0; lift(); });
// A long press is a long press, not a menu
addEventListener('contextmenu', (e) => { if (lifts.size) e.preventDefault(); });

const was = new Set<Button>();
let wait = 0, padded = false, rawWas = new Set<number>(), deaf = false;
export function pollPad(dt: number): void {
  const p = navigator.getGamepads?.().find((g) => g?.connected);
  // A pad's heard by every window there is. If you're off looking at another one, it isn't meant for this
  if (!p || !document.hasFocus()) { if (was.size || padded) { was.forEach((b) => held.delete(b)); was.clear(); stick.x = stick.y = 0; padded = false; } return; }
  const raw = new Set(p.buttons.flatMap((b, i) => (b.pressed ? [i] : [])));
  if (catching || deaf) {
    const one = [...raw].find((i) => !rawWas.has(i));
    if (catching && one !== undefined) { const f = catching; catching = null; deaf = true; use(sort(p.id)); f('pad', `${one}`); } else if (!catching && !raw.size) deaf = false;
    rawWas = raw; was.clear(); return;
  }
  rawWas = raw;
  const on = new Set<Button>();
  for (const i of raw) if (now.pad.map[i]) on.add(now.pad.map[i]);
  const [x, y] = p.axes, live = Math.hypot(x, y) > 0.3;
  if (live) { stick.x = x; stick.y = y; padded = true; } else if (padded) { stick.x = stick.y = 0; padded = false; }
  if (y < -0.6) on.add('up'); if (y > 0.6) on.add('down'); if (x < -0.6) on.add('left'); if (x > 0.6) on.add('right');
  if (live || [...on].some((b) => !was.has(b))) use(sort(p.id));
  wait -= dt;
  for (const b of on) {
    const way = b === 'up' || b === 'down' || b === 'left' || b === 'right';
    if (!was.has(b)) { press(b); held.add(b); if (way) wait = 0.35; } else if (way && wait <= 0) { press(b); wait = 0.12; }
  }
  for (const b of was) if (!on.has(b)) { held.delete(b); if (b === 'ok' || b === 'back') lift(); }
  was.clear(); on.forEach((b) => was.add(b));
}

/** A stick wherever your left thumb lands, and two buttons. */
export function touchPads(on: () => boolean): void {
  if (!touch) return;
  document.body.classList.add('touch');
  const el = document.createElement('div');
  el.id = 'pads';
  el.innerHTML = '<div class="nub"></div><button data-b="back">B</button><button data-b="ok">A</button><button data-b="menu">≡</button>';
  document.body.append(el);
  const nub = el.querySelector<HTMLElement>('.nub')!;
  let id = -1, ox = 0, oy = 0;
  const end = (e: PointerEvent) => { if (e.pointerId === id) { id = -1; stick.x = stick.y = 0; nub.style.opacity = '0'; } };
  addEventListener('pointerdown', (e) => { if (id < 0 && on() && e.clientX < innerWidth * 0.55 && !(e.target as HTMLElement).closest('button,.win')) { id = e.pointerId; ox = e.clientX; oy = e.clientY; nub.style.cssText = `opacity:1;left:${ox}px;top:${oy}px`; } });
  addEventListener('pointermove', (e) => { if (e.pointerId !== id) return; const x = (e.clientX - ox) / 50, y = (e.clientY - oy) / 50, l = Math.max(1, Math.hypot(x, y)); stick.x = Math.abs(x) < 0.15 && Math.abs(y) < 0.15 ? 0 : x / l; stick.y = stick.x === 0 && Math.abs(y) < 0.15 ? 0 : y / l; });
  addEventListener('pointerup', end); addEventListener('pointercancel', end);
  el.querySelectorAll('button').forEach((b) => b.addEventListener('pointerdown', (e) => { e.preventDefault(); e.stopPropagation(); press(b.dataset.b as Button); }));
}
