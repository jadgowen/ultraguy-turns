// BOSSES: how they turn up, and how they go down. Nobody that size just stands there.
import * as THREE from 'three';
import type { Player, Stagehand } from './duets';
import type { FoeId } from './game/data';

/** Falls out of the sky; comes up through the floor; skids in; rolls in; opens out like a pop-up; comes on like a bad bulb; blows together from bits; or was there all along. */
type In = 'drop' | 'rise' | 'slide' | 'roll' | 'unfold' | 'flicker' | 'gather' | 'stand';
/** Goes over; folds up; bursts; spins down to nothing; or just sits down, and you feel a bit bad about it. */
type Out = 'topple' | 'crumple' | 'pop' | 'shrink' | 'sit';
export const BOSSES: Partial<Record<FoeId, readonly [how: In, goes: Out, line: string, dust?: readonly string[]]>> = {
  headtout: ['slide', 'topple', 'ALL SALES FINAL'], grind: ['drop', 'topple', 'THE SAME AGAIN, PLEASE', ['#f4ecdc', '#d8ccb0']], firstcome: ['slide', 'topple', 'AFTER ME'], firstserved: ['slide', 'topple', 'I WAS ABOUT TO BE HERE'],
  turnstile: ['drop', 'topple', 'COUNTS THEM IN'], fingerpost: ['unfold', 'topple', 'IT’S THAT WAY. NO. THAT WAY'],
  answerphone: ['flicker', 'topple', 'AT THE TONE'], operator: ['rise', 'sit', 'PLEASE HOLD', ['#c8a0ff', '#ffd070']], fret: ['gather', 'pop', 'WHAT IF IT’S ALREADY TOO LATE?', ['#d8ecf4', '#a8c8d8']],
  cuckoo: ['drop', 'topple', 'ABOUT TEN MINUTES EARLY', ['#f0d8a0', '#a8e0f0']], tick: ['stand', 'sit', 'HAS NEVER ONCE BEEN LATE'], leaves: ['gather', 'pop', 'CANCELLED UNTIL FURTHER NOTICE', ['#f0a040', '#d06030', '#a84828']],
  redpen: ['drop', 'topple', 'SEE ME', ['#ff6060', '#ffb0b0']], stapler: ['slide', 'topple', 'HOLDS IT ALL TOGETHER', ['#d8e0f0', '#a0a8c0']], backlog: ['rise', 'crumple', 'EVERYTHING ANYBODY EVER PUT OFF', ['#fff4d8', '#e0d0a8']],
  writersblock: ['drop', 'crumple', 'NOTHING COMES TO MIND', ['#ffffff', '#e0e0e8']], spiderplant: ['drop', 'pop', 'WANTS A BIGGER POT', ['#80d070', '#a86840']], next: ['stand', 'sit', 'IS IT MY TURN?'],
  chainletter: ['slide', 'crumple', 'PASS IT ON', ['#fff4d8', '#c0c8d8']], temper: ['gather', 'pop', 'NOT CROSS. NOT CROSS AT ALL', ['#ff6040', '#ffb040']], franker: ['slide', 'topple', 'INSUFFICIENT POSTAGE'],
  audit: ['rise', 'crumple', 'IT HAS TO ADD UP', ['#fff4d8', '#ff7070']], vending: ['flicker', 'topple', 'EXACT MONEY ONLY'], jobsworth: ['rise', 'topple', 'BACK IN FIVE MINUTES'], board: ['flicker', 'topple', 'NOW SERVING'],
  bagforlife: ['slide', 'crumple', 'ALWAYS ROOM FOR ONE MORE TIN'], seal: ['slide', 'topple', 'KEEPS IT SHUT', ['#ff8080', '#d83040']], guy: ['stand', 'sit', 'NUMBER FOUR'], fullstop: ['roll', 'shrink', 'THAT’S THAT'], ending: ['unfold', 'crumple', 'IT’S VERY LATE', ['#ffffff', '#d8d0c0']],
  bigmarrow: ['roll', 'pop', 'FIRST PRIZE, THREE YEARS RUNNING', ['#80c060', '#e8f0a0']], gotaway: ['slide', 'pop', 'IT WAS THIS BIG', ['#a0e0ff', '#ffffff']], revolving: ['unfold', 'topple', 'IN. AND OUT. AND IN'], hoover: ['slide', 'topple', 'ON SETTING NINE', ['#d8ccb8', '#a89880']],
};
const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z), R = (k = 1) => (Math.random() - 0.5) * 2 * k, DUST = ['#e8dcc8', '#c8b898', '#a89878'];
type Skip = () => boolean;
/** However tall it is, you want to see its face. */
const fit = (a: Player, zoom: number): number => Math.min(1, zoom * Math.max(1, a.s.height / 3.3));
const over = async (h: Stagehand, ms: number, f: (k: number) => void, skip: Skip = () => false): Promise<void> => { const t0 = performance.now(); for (;;) { const k = skip() ? 1 : Math.min(1, (performance.now() - t0) / ms); f(k); if (k >= 1) return; await h.sleep(12); } };
const bounce = (k: number): number => 1 - Math.cos(k * Math.PI * 2.6) * (1 - k) ** 2;
/** Dust, out along the floor both ways. */
const thump = (h: Stagehand, a: Player, c: readonly string[], hard = 1): void => {
  h.fx.shake = 1.5 * hard; h.noise('quake', 0.75, 0.9 * hard); h.noise('explode', 0.55, 0.7 * hard); h.fx.ring(a.home, c[0], 5 * hard, 0.7); h.fx.flash(a.home, c[0], 70);
  for (let i = 0; i < 40 * hard; i++) h.fx.bit(a.home.clone().add(V(R(0.8), 0.15, R(0.4))), V(R(7), Math.random() * 2.4, R(1.6)), c[i % c.length], { life: 0.8, size: 0.34, drag: 2.4, g: 1.5, glow: 0.3 });
};
const still = (a: Player): void => { const o = a.s.hold; o.position.set(0, 0, 0); o.rotation.z = 0; o.scale.set(1, 1, 1); a.s.fx.uGone.value = 0; a.s.root.visible = true; };

/** Out of sight, before anybody's had a look. */
export function offstage(a: Player): void {
  const how = BOSSES[a.u.key as FoeId]?.[0], o = a.s.hold;
  if (how === 'drop') o.position.y = 14; else if (how === 'rise') o.position.y = -a.s.height - 0.6; else if (how === 'slide' || how === 'roll') o.position.x = -13; else if (how === 'unfold') o.scale.y = 0.01; else if (how === 'flicker') a.s.root.visible = false; else if (how === 'gather') a.s.fx.uGone.value = 1;
  a.s.blob.visible = how === 'stand' || how === 'unfold';
}
/** `skip`: they've seen it, and they'd like to get on. */
export async function arrives(h: Stagehand, a: Player, skip: Skip): Promise<void> {
  const [how, , , dust = DUST] = BOSSES[a.u.key as FoeId] ?? ['stand', 'topple', ''], o = a.s.hold, tall = a.s.height;
  h.shot(a.home.clone().add(V(1.2, 0, 0)), 0.9, 0.06);
  if (how === 'drop') {
    h.noise('whoosh', 0.5); await over(h, 620, (k) => { a.s.blob.visible = true; o.position.y = 14 * (1 - k * k); }, skip);
    thump(h, a, dust); await over(h, 420, (k) => { const b = 1 - bounce(k); o.scale.set(1 + b * 0.25, 1 - b * 0.32, 1); }, skip);
  } else if (how === 'rise') {
    await over(h, 1150, (k) => { o.position.y = -(tall + 0.6) * (1 - k) ** 1.5; o.position.x = R(0.05) * (1 - k); h.fx.shake = 0.55; if (Math.random() < 0.6) h.fx.bit(a.home.clone().add(V(R(1.6), 0.1, 0.5)), V(R(1.6), 2 + Math.random() * 2.4, R(0.5)), dust[Math.floor(Math.random() * dust.length)], { life: 0.9, size: 0.3, g: 6, glow: 0.3 }); if (Math.random() < 0.08) h.noise('crumble', 0.6 + Math.random() * 0.3, 0.7); }, skip);
    a.s.blob.visible = true; thump(h, a, dust, 0.7);
  } else if (how === 'slide') {
    h.noise('whoosh', 0.6); a.s.blob.visible = false;
    await over(h, 560, (k) => { const e = 1 - (1 - k) ** 2.4; o.position.x = -13 * (1 - e); o.rotation.z = 0.24 * Math.sin(k * Math.PI); h.fx.bit(a.home.clone().add(V(o.position.x - 0.6, 0.1, 0.3)), V(-2 - Math.random() * 2, 1 + Math.random(), 0), dust[0], { life: 0.5, size: 0.3, glow: 0.3 }); }, skip);
    a.s.blob.visible = true; h.fx.shake = 0.8; h.noise('punch', 0.6); h.fx.burst(a.home.clone().add(V(1, 0.3, 0.3)), dust, { n: 26, speed: 5, up: 1.5 }); await over(h, 360, (k) => { o.rotation.z = -0.16 * Math.sin(k * Math.PI * 2) * (1 - k); }, skip);
  } else if (how === 'roll') {
    const r = tall * 0.5; h.noise('quake', 0.6);
    await over(h, 1150, (k) => { const x = -13 * (1 - k) ** 1.3, t = -x / r; o.position.set(x + Math.sin(t) * r, Math.abs(Math.sin(k * 11)) * 0.16 + r - Math.cos(t) * r, 0); o.rotation.z = t; h.fx.shake = 0.5 * k; }, skip);
    o.position.set(0, 0, 0); o.rotation.z = 0; a.s.blob.visible = true; thump(h, a, dust, 0.8);
  } else if (how === 'unfold') {
    h.noise('whoosh', 0.8); await over(h, 260, (k) => { o.scale.set(1.25 - k * 0.2, 0.02 + k * 0.05, 1); }, skip); h.noise('crumble', 1.5, 0.8);
    await over(h, 760, (k) => { const b = bounce(k); o.scale.set(2 - b, Math.max(0.02, b), 1); }, skip); h.fx.shake = 0.7; h.noise('deflect', 0.5, 0.7); h.fx.burst(h.mid(a), dust, { n: 30, speed: 5 });
  } else if (how === 'flicker') {
    for (const [on, ms] of [[1, 60], [0, 190], [1, 110], [0, 90], [1, 50], [0, 260], [1, 0]] as const) { if (skip()) break; a.s.root.visible = !!on; if (on) { h.noise('zap', 0.5 + Math.random() * 0.5, 0.5); h.fx.flash(h.mid(a), '#ffe0a0', 60); a.s.flash('#ffffff', 0.7); } await h.sleep(ms); }
    a.s.root.visible = a.s.blob.visible = true; h.noise('bell', 0.5, 0.8); h.fx.shake = 0.5; h.fx.ring(a.home, '#ffe0a0', 4);
  } else if (how === 'gather') {
    h.noise('wind', 0.8); await over(h, 1150, (k) => { a.s.fx.uGone.value = 1 - k; o.scale.setScalar(0.5 + k * 0.5); for (let i = 0; i < 3; i++) { const t = Math.random() * 7, r = (1 - k) * 5 + 0.8, p = h.mid(a).add(V(Math.cos(t) * r, Math.sin(t) * r * 0.7, 0.3)); h.fx.bit(p, h.mid(a).sub(p).multiplyScalar(2.2).add(V(-Math.sin(t) * 3, Math.cos(t) * 3, 0)), dust[i % dust.length], { life: 0.5, size: 0.28, g: 0 }); } }, skip);
    a.s.blob.visible = true; h.noise('explode', 0.8, 0.6); h.fx.shake = 0.8; h.fx.burst(h.mid(a), dust, { n: 46, speed: 8 });
  } else { h.shot(a.home, fit(a, 0.62)); h.noise('bell', 0.4, 0.8); a.s.flash('#08061a', 1); await over(h, 900, (k) => a.s.flash('#08061a', 1 - k), skip); }
  still(a);
  h.shot(a.home.clone().add(V(how === 'stand' ? 0.4 : 1, 0, 0)), fit(a, how === 'stand' ? 0.6 : 0.74), -0.1);
}
/** Down it goes. */
export async function falls(h: Stagehand, a: Player): Promise<void> {
  const [, how, , dust = DUST] = BOSSES[a.u.key as FoeId] ?? ['stand', 'topple', ''], o = a.s.hold, tall = a.s.height, hot = ['#ffffff', '#ffe080', '#ff9050'];
  a.s.set('hurt'); h.shot(a.home.clone().add(V(how === 'topple' ? 1.6 : 0.6, 0, 0)), fit(a, 0.78), 0.1);
  if (how === 'sit') {
    // (It's not that sort of winning)
    h.noise('powerDown', 0.7, 0.8); await over(h, 1100, (k) => { o.scale.set(1 + k * 0.06, 1 - k * 0.2, 1); o.rotation.z = Math.sin(k * 9) * 0.02 * (1 - k); if (Math.random() < 0.3) h.fx.bit(h.mid(a).add(V(R(1), R(1), 0.3)), V(R(0.4), 1 + Math.random(), 0), '#fff0c0', { life: 1.1, size: 0.14, g: -0.6 }); });
    h.shot(a.home, fit(a, 0.6)); await h.sleep(500);
  } else {
    for (let i = 0; i < 6; i++) { a.s.flash('#ffffff', 0.9); o.position.x = (i % 2 ? 1 : -1) * 0.14; h.noise(i % 2 ? 'rpgHit' : 'explode', 1 - i * 0.07, 0.55); h.fx.shake = 0.5 + i * 0.1; h.fx.burst(h.mid(a).add(V(R(tall * 0.3), R(tall * 0.3), 0.3)), hot, { n: 14, speed: 6 }); await h.sleep(70); a.s.fx.uFlash.value.w = 0; await h.sleep(140 - i * 18); }
    o.position.x = 0; await h.sleep(260);
    if (how === 'topple') { h.noise('crumble', 0.6); await over(h, 760, (k) => { o.rotation.z = -(k ** 3) * 1.42; o.position.y = k * 0.1; }); thump(h, a, dust); await over(h, 260, (k) => { o.rotation.z = -1.42 + Math.sin(k * Math.PI) * 0.1; }); }
    else if (how === 'crumple') { for (const [y, x] of [[0.72, 1.1], [0.46, 1.22], [0.2, 1.34]]) { const from = o.scale.clone(); h.noise('crumble', 1.1 + Math.random() * 0.4, 0.8); await over(h, 170, (k) => o.scale.set(from.x + (x - from.x) * k, from.y + (y - from.y) * k, 1)); h.fx.burst(a.home.clone().add(V(0, tall * y, 0.3)), dust, { n: 22, speed: 5, up: 2 }); h.fx.shake = 0.6; await h.sleep(150); } thump(h, a, dust, 0.6); }
    else if (how === 'shrink') { h.noise('powerDown', 0.5); await over(h, 1200, (k) => { const s = 1 - k * 0.88; o.scale.set(s, s, 1); o.position.x = Math.sin(k * 26) * 0.5 * (1 - k); o.position.y = Math.abs(Math.sin(k * 13)) * (1 - k) * 0.7; h.fx.shake = 0.5 * (1 - k); }); h.noise('select', 0.5); }
    else { h.noise('powerUp', 0.7); await over(h, 620, (k) => { const s = 1 + k * 0.4 + Math.sin(k * 40) * 0.03; o.scale.set(s, s, 1); a.s.flash('#ffffff', k); }); h.fx.shake = 1.5; h.noise('explode', 0.8); h.fx.flash(h.mid(a), dust[0], 130); h.fx.ring(a.home, dust[0], 7, 0.8); h.fx.burst(h.mid(a), dust, { n: 120, speed: 12, up: 2, size: 0.3 }); }
  }
}
