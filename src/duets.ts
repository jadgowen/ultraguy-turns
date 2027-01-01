// The big ones: what two of you do together, and the best thing each of you can do. Each has its own bit of business, with the camera in on it.
// (src/battleScene.ts hands over what it needs, so these are only ever about who goes where, and what it looks like)
import * as THREE from 'three';
import { HEROES, type HeroId, type SkillId } from './game/data';
import type { Fx } from './render/fx';
import type { Sprite } from './render/sprite';
import type { Noise } from './sound';

export interface Player { s: Sprite; home: THREE.Vector3; pose: string | null; u: { key: string }; lift?: number; /** How far round it's gone, and how much of it there is (from a long way off). */ spin?: number; small?: number }
export interface Stagehand {
  fx: Fx;
  sleep(ms: number): Promise<void>;
  noise(n: Noise, rate?: number, vol?: number): void;
  slide(a: Player, to: THREE.Vector3, ms: number, hop?: number): Promise<void>;
  mid(a: Player): THREE.Vector3;
  muzzle(a: Player): THREE.Vector3;
  /** Where it's looking, how close, how far round, and how much over on one side. */
  shot(at: THREE.Vector3 | null, zoom?: number, yaw?: number, roll?: number): void;
}
type Bit = (h: Stagehand, me: Player, pal: Player, at: readonly Player[]) => Promise<void>;
const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z), R = (k = 1) => (Math.random() - 0.5) * 2 * k;
/** The middle of all of them. */
const amid = (at: readonly Player[]): THREE.Vector3 => at.reduce((v, t) => v.add(t.home), V()).multiplyScalar(1 / Math.max(1, at.length));
const colour = (a: Player): string => HEROES[a.u.key as HeroId]?.colour ?? '#ffffff';
/** Lights running into somewhere. */
async function gather(h: Stagehand, p: () => THREE.Vector3, c: readonly string[], n = 20, gap = 22): Promise<void> {
  for (let i = 0; i < n; i++) { const o = V(R(1.8), R(1.8), 0); h.fx.bit(p().add(o), o.clone().multiplyScalar(-3.2), c[i % c.length], { life: 0.34, drag: 0 }); if (i % 5 === 0) h.fx.flash(p(), c[0], 20 + i * 4); await h.sleep(gap); }
}
function bang(h: Stagehand, at: readonly Player[], c: readonly string[], k = 1): void {
  for (const t of at) { const p = h.mid(t); h.fx.burst(p, c, { n: Math.round(50 / Math.sqrt(at.length)), speed: 9 * k, size: 0.17 }); h.fx.ring(t.home, c[0], 4 * k, 0.55); h.fx.ring(p, '#ffffff', 2.4 * k, 0.35, false); h.fx.flash(p, c[0], 150); }
  h.fx.shake = 1.05 * k;
}
/** Over in front of them. */
const upTo = async (h: Stagehand, a: Player, t: Player, gap = 1.6, ms = 260, hop = 0.8, dz = 0.2): Promise<void> => { a.pose = 'wind'; await h.slide(a, t.home.clone().add(V(gap + (t.s.mesh.scale.x + a.s.mesh.scale.x) * 0.16, 0, dz)), ms, hop); a.pose = 'attack'; };
const back = (h: Stagehand, ...of: Player[]): Promise<unknown> => Promise.all(of.map((a) => { a.pose = null; return h.slide(a, a.home, 260, 0.6); }));
const sort = (a: Player, b: Player, id: string): [Player, Player] => (a.u.key === id ? [a, b] : [b, a]);

export const DUETS: Partial<Record<SkillId, Bit>> = {
  // In it goes. It's been looking forward to this
  pipshot: async (h, a, b, at) => {
    const [ug, pip] = sort(a, b, 'ultraguy'), t = at[0], m = () => h.muzzle(ug);
    ug.pose = 'cast'; pip.pose = 'win'; h.shot(ug.home, 0.6, 0.3); h.noise('pip_trill', 1.1);
    await h.slide(pip, m().add(V(0, -0.5, 0)), 380, 1.4);
    pip.s.root.visible = false; h.noise('door', 1.8, 0.7); ug.pose = 'attack'; h.noise('powerUp', 1, 0.7);
    await gather(h, m, ['#7af0c0', '#ffd27a'], 20);
    h.shot(t.home, 0.7, -0.28); h.noise('chargeShot'); h.noise('pip_chirp', 1.5);
    pip.s.root.visible = true; pip.pose = 'attack'; h.fx.beam(m(), h.mid(t), '#7af0c0', 0.5, 0.3);
    await h.slide(pip, h.mid(t).add(V(0.3, -0.5, 0.2)), 150);
    bang(h, at, ['#7af0c0', '#ffee60', '#ffffff']); h.noise('explode', 1.2, 0.8); h.noise('zap', 0.8);
    for (let i = 0; i < 5; i++) { h.fx.bolt(h.mid(t).add(V(R(1.6), 2.6, 0)), h.mid(t), i % 2 ? '#ffee60' : '#7af0c0'); await h.sleep(45); }
    void back(h, pip);
  },
  // She gives the back of it a clout
  overtime: async (h, a, b, at) => {
    const [ug, riv] = sort(a, b, 'ultraguy');
    ug.pose = 'attack'; h.shot(ug.home, 0.66, 0.3);
    await h.slide(riv, ug.home.clone().add(V(1.35, 0, 0.15)), 260, 0.5);
    for (let i = 0; i < 3; i++) { riv.pose = 'attack'; h.noise('punch', 1 + i * 0.15); h.fx.burst(h.mid(ug), ['#ffe0a0', '#ffffff'], { n: 14 + i * 8, speed: 5 }); h.fx.shake = 0.3 + i * 0.15; await h.sleep(110); riv.pose = null; await h.sleep(110 - i * 25); }
    h.shot(amid(at), 0.85, -0.2); h.noise('chargeShot', 0.8);
    for (let i = 0; i < 8; i++) { for (const t of at) h.fx.beam(h.muzzle(ug), h.mid(t).add(V(R(0.4), R(0.5), 0)), i % 2 ? '#ffc060' : '#c8d0e0', 0.4, 0.2); h.noise('shoot', 0.8 + i * 0.07, 0.6); h.fx.shake = 0.5; await h.sleep(55); }
    bang(h, at, ['#ffc060', '#c8d0e0', '#ffffff'], 0.9); h.noise('explode', 1); void back(h, riv);
  },
  // Tea, and something to have with it
  flasktoast: async (h, a, b, at) => {
    a.pose = b.pose = 'cast'; h.shot(a.home.clone().lerp(b.home, 0.5), 0.72, 0.24); h.noise('rest', 1.2, 0.8);
    for (let i = 0; i < 16; i++) { for (const p of [a, b]) h.fx.bit(h.mid(p).add(V(R(0.3), 0.5, 0)), V(R(0.4), 1.6, 0), i % 2 ? '#ffffff' : '#ffd8a0', { life: 0.9, size: 0.16, drag: 0.2 }); await h.sleep(36); }
    h.shot(null); h.noise('checkpoint', 1);
    for (const t of at) { h.fx.burst(h.mid(t), ['#80ffa0', '#ffe080', '#ffffff'], { n: 34, up: 2.6, speed: 1.6, g: -2, life: 1 }); h.fx.ring(t.home, '#80ffa0', 1.9); h.fx.ring(h.mid(t), '#90d0ff', 1.3, 0.7, false); t.s.flash('#ffe0a0', 0.6); await h.sleep(70); }
    a.pose = b.pose = 'win'; await h.sleep(260);
  },
  // There's a dotted line. He follows it
  cutout: async (h, a, b, at) => {
    const [ug, cull] = sort(a, b, 'ultraguy');
    cull.pose = 'cast'; h.shot(amid(at), 0.76, 0.26); h.noise('rpgSpell', 0.8, 0.5);
    for (const t of at) { h.fx.frame(h.mid(t), '#ff9ad0', t.s.mesh.scale.x * 0.9, t.s.height, 1.1); h.noise('select', 1.2, 0.5); await h.sleep(90); }
    ug.pose = 'attack'; await gather(h, () => h.muzzle(ug), ['#ffd27a', '#ff9ad0'], 12);
    for (const t of at) { const p = h.mid(t), w = t.s.mesh.scale.x * 0.5, y = t.s.height * 0.5; h.noise('laser', 1.1, 0.7); for (const [x0, y0, x1, y1] of [[-w, y, w, y], [w, y, w, -y], [w, -y, -w, -y], [-w, -y, -w, y]]) { h.fx.beam(p.clone().add(V(x0, y0)), p.clone().add(V(x1, y1)), '#ffe0a0', 0.2, 0.4); h.fx.beam(h.muzzle(ug), p.clone().add(V(x1, y1)), '#ffc060', 0.12, 0.12); h.fx.shake = 0.4; await h.sleep(46); } }
    bang(h, at, ['#ff9ad0', '#ffd27a', '#ffffff'], 0.9); h.noise('explode', 1.2, 0.8);
  },
  // Smile
  flashbulb: async (h, a, b, at) => {
    const [pip, cull] = sort(a, b, 'pip');
    cull.pose = 'cast'; pip.pose = 'win'; h.shot(cull.home, 0.62, 0.3); void h.slide(pip, cull.home.clone().add(V(-0.1, cull.s.height * 0.86, 0.1)), 340, 0.6);
    h.noise('pip_chirp', 1); await h.sleep(360); h.noise('pip_chirp', 1.15); await h.sleep(260); h.noise('pip_chirp', 1.3); await gather(h, () => h.mid(pip), ['#ffffff', '#ffee60'], 10);
    h.shot(amid(at), 0.8, -0.24); h.noise('perfect', 0.8); h.noise('zap', 1.3);
    for (const t of at) { t.s.flash('#ffffff', 1); h.fx.flash(h.mid(t), '#ffffff', 260); h.fx.frame(h.mid(t), '#ffffff', t.s.mesh.scale.x, t.s.height, 0.7); }
    await h.sleep(240); bang(h, at, ['#ffffff', '#ffee60', '#ff9ad0'], 0.8); h.noise('deflect', 1.4); void back(h, pip);
  },
  // Measure twice
  measure: async (h, a, b, at) => {
    const [riv, cull] = sort(a, b, 'rivet'), t = at[0], p = h.mid(t);
    cull.pose = 'cast'; h.shot(t.home, 0.68, 0.26);
    for (let i = 0; i < 2; i++) { h.noise('select', 1 + i * 0.2, 0.7); h.fx.frame(p, i ? '#ff9ad0' : '#c8d0e0', t.s.mesh.scale.x * (1 - i * 0.25), t.s.height * (1 - i * 0.2), 0.5); await h.sleep(300); }
    await upTo(h, riv, t, 1.1, 200); riv.pose = 'attack'; h.noise('punch', 0.9); h.fx.burst(p, ['#ffe0a0', '#ffffff'], { n: 26, speed: 7 }); h.fx.shake = 0.6; await h.sleep(120);
    h.noise('whoosh', 1.5); h.fx.slash(p, '#ff9ad0', 0, 6); h.fx.slash(p, '#ffffff', 1.57, 4); await h.sleep(110); bang(h, at, ['#ff9ad0', '#c8d0e0', '#ffffff']); h.noise('explode', 1.1, 0.8); void back(h, riv);
  },
  // Round, and round, and round, and let go
  woundup: async (h, a, b, at) => {
    const [riv, tock] = sort(a, b, 'rivet'), t = at[0];
    h.shot(tock.home, 0.62, 0.3); riv.pose = 'cast'; await h.slide(riv, tock.home.clone().add(V(1.1, 0, 0.1)), 240, 0.4);
    for (let i = 0; i < 9; i++) { h.noise('select', 0.7 + i * 0.12, 0.7); tock.s.mesh.scale.x *= -1; h.fx.ring(h.mid(tock), i % 2 ? '#ffe080' : '#ffffff', 0.7 + i * 0.13, 0.3, false); await h.sleep(105 - i * 7); }
    tock.s.mesh.scale.x = Math.abs(tock.s.mesh.scale.x);
    h.shot(t.home, 0.7, -0.26); tock.pose = 'attack'; h.noise('whoosh', 1.4); await upTo(h, tock, t, 0.9, 190, 0.3);
    for (let i = 0; i < 6; i++) { h.noise('bell', 0.9 + i * 0.12, 0.8); h.fx.ring(h.mid(t), '#ffe080', 1.4 + i * 0.4, 0.35, false); h.fx.burst(h.mid(t), ['#ffe080', '#ffffff'], { n: 12, speed: 7 }); h.fx.shake = 0.5; t.s.flash('#ffffff', 0.6); await h.sleep(72); }
    bang(h, at, ['#ffe080', '#c8d0e0', '#ffffff']); void back(h, riv, tock);
  },
  // He fires. Nothing happens. He looks at TOCK
  anyminute: async (h, a, b, at) => {
    const [ug, tock] = sort(a, b, 'ultraguy'), t = at[0];
    ug.pose = 'attack'; h.shot(ug.home, 0.66, 0.24); h.noise('powerUp', 0.9, 0.7); await gather(h, () => h.muzzle(ug), ['#80e8ff', '#ffe080'], 16);
    h.noise('deflect', 0.6, 0.5); h.fx.burst(h.muzzle(ug), ['#888888'], { n: 5, speed: 1 }); ug.pose = 'wait'; await h.sleep(520);
    h.shot(tock.home, 0.6, -0.2); tock.pose = 'win'; h.noise('bell', 1.8, 0.4); await h.sleep(620);
    h.shot(t.home, 0.74, -0.28); h.noise('bell', 0.6); h.noise('chargeShot', 0.7);
    for (let i = 0; i < 9; i++) { const p = h.mid(t); h.fx.beam(p.clone().add(V(9, 0.4 + R(0.3), 0)), p, i % 2 ? '#80e8ff' : '#ffffff', 1.1 - i * 0.08, 0.24); h.fx.flash(p, '#80e8ff', 180); h.fx.shake = 0.9; await h.sleep(46); }
    bang(h, at, ['#80e8ff', '#ffe080', '#ffffff'], 1.2); h.noise('explode', 0.8);
  },
  // From the top. Everybody
  encore: async (h, a, b, at) => {
    a.pose = b.pose = 'cast'; h.shot(a.home.clone().lerp(b.home, 0.5), 0.7, 0.22);
    for (let i = 0; i < 3; i++) { h.noise('pip_chirp', 1 + i * 0.12); h.fx.ring(h.mid(sort(a, b, 'pip')[0]), '#7af0c0', 1.2, 0.4, false); await h.sleep(170); }
    await h.sleep(420); h.noise('bell', 1.2); h.noise('whoosh', 0.6); h.shot(null);
    for (const t of at) { for (let i = 0; i < 26; i++) { const w = (i / 26) * 6.3, o = V(Math.cos(w) * 1.5, Math.sin(w) * 1.5, 0.2); h.fx.bit(h.mid(t).add(o), V(-o.y * 4, o.x * 4, 0), i % 2 ? '#c0d8ff' : '#7af0c0', { life: 0.7, drag: 0.4 }); } t.s.flash('#c0ffe0', 0.8); h.noise('checkpoint', 0.9 + at.indexOf(t) * 0.12, 0.6); await h.sleep(110); }
  },
  // Somebody's got to
  express: async (h, a, b, at) => {
    const [ug, dash] = sort(a, b, 'ultraguy'), t = at[0], p = () => h.mid(t);
    dash.pose = 'cast'; h.shot(dash.home, 0.64, 0.28); await h.slide(ug, dash.home.clone().add(V(-0.9, 0.2, 0.1)), 200, 0.8); h.noise('punch', 1.4, 0.7); h.fx.ring(h.mid(ug), '#ff5a5a', 0.9, 0.35, false); ug.pose = 'win'; await h.sleep(330);
    dash.pose = 'attack'; ug.pose = 'attack'; h.noise('whoosh', 1.5); h.shot(t.home, 0.7, -0.26);
    await h.slide(ug, t.home.clone().add(V(1.3, 0, 0.2)), 170, 1.6); h.noise('chargeShot', 1.3);
    for (let i = 0; i < 4; i++) { h.fx.beam(h.muzzle(ug), p(), '#ffc060', 0.6, 0.16); h.fx.burst(p(), ['#f0c890', '#ffffff'], { n: 16, speed: 7 }); h.fx.shake = 0.6; h.noise('shoot', 1 + i * 0.1, 0.7); await h.sleep(58); }
    bang(h, at, ['#ffc060', '#ff8a7a', '#ffffff']); h.noise('explode', 1.2, 0.8); void back(h, ug);
  },
  // Down goes the flap. Along comes the stamp
  signed: async (h, a, b, at) => {
    const [cull, dash] = sort(a, b, 'cull'), t = at[0], p = h.mid(t);
    cull.pose = 'cast'; h.shot(t.home, 0.7, 0.26); for (let i = 0; i < 4; i++) { h.fx.slash(p.clone().add(V(R(0.5), -0.5 + i * 0.3, 0.2)), '#ff9ad0', 0.15 * (i % 2 ? 1 : -1), 2.4); h.noise('whoosh', 1.6 + i * 0.1, 0.5); await h.sleep(80); }
    dash.pose = 'attack'; await upTo(h, dash, t, 1.1, 170, 1.8); h.noise('explode', 1.4, 0.7); h.noise('punch', 0.7); h.fx.ring(p, '#ff5050', 2, 0.6, false); h.fx.ring(p, '#ff5050', 1.5, 0.6, false); bang(h, at, ['#ff5050', '#ff9ad0', '#ffffff']); void back(h, dash);
  },
  // This way, please! All of you!
  queuehere: async (h, a, b, at) => {
    const mid = amid(at); a.pose = b.pose = 'cast'; h.shot(mid, 0.86, 0.24); h.noise('bell', 1.3);
    for (let i = 0; i < 18; i++) { const x = at[i % at.length], p = h.mid(x); for (let k = 0; k < 7; k++) h.fx.bit(p.clone().add(V(R(1.2), 4.5 - k * 0.5, 0)), V(0, -9, 0), i % 2 ? '#d8a868' : '#9ad84a', { life: 0.35, size: 0.34, drag: 0 }); h.fx.burst(p, ['#f0c890', '#9ad84a'], { n: 6, speed: 5 }); h.fx.shake = 0.45; h.noise(i % 3 ? 'punch' : 'select', 0.9 + (i % 5) * 0.1, 0.5); await h.sleep(44); }
    bang(h, at, ['#9ad84a', '#f0c890', '#ffffff'], 0.85); h.noise('explode', 1.1, 0.7);
  },
  // It could go on all day
  noafteryou: async (h, a, b, at) => {
    h.shot(a.home.clone().lerp(b.home, 0.5), 0.68, 0.22); for (let i = 0; i < 4; i++) { const x = i % 2 ? a : b, y = i % 2 ? b : a; x.pose = 'cast'; y.pose = null; h.noise('select', 1 + i * 0.12, 0.7); h.fx.ring(x.home, colour(x), 1.5, 0.4); await h.sleep(210 - i * 25); }
    a.pose = b.pose = 'win'; h.shot(null); h.noise('pip_trill', 0.9, 0.6); h.noise('checkpoint', 1.2);
    for (const t of at) { h.fx.burst(h.mid(t), ['#ffd86a', '#9ad84a', '#ffffff'], { n: 26, up: 2.4, speed: 2 }); h.fx.ring(h.mid(t), '#90d0ff', 1.3, 0.6, false); t.s.flash('#ffd86a', 0.9); await h.sleep(70); }
  },
};
/** The best thing each of them can do. */
export const SOLOS: Partial<Record<SkillId, Bit>> = {
  ultra: async (h, a, _b, at) => {
    const t = at[0], m = () => h.muzzle(a); a.pose = 'attack'; h.noise('powerUp', 0.7, 0.9); await gather(h, m, ['#80e8ff', '#ffc060', '#ffffff'], 30, 24);
    h.shot(t.home, 0.72, -0.3, 0.04); h.noise('chargeShot', 0.7); h.noise('explode', 0.8, 0.8);
    for (let i = 0; i < 16; i++) { const p = h.mid(t); h.fx.beam(m(), p, i % 2 ? '#80e8ff' : '#ffc060', 1.5 - i * 0.04, 0.2); h.fx.beam(m(), p, '#ffffff', 0.6, 0.16); h.fx.burst(p, ['#a0f0ff', '#ffe0a0', '#ffffff'], { n: 14, speed: 10 }); h.fx.flash(i % 2 ? p : m(), '#90e8ff', 190); h.fx.shake = 0.85; await h.sleep(42); }
    bang(h, at, ['#80e8ff', '#ffc060', '#ffffff'], 1.3);
  },
  volley: async (h, a, _b, at) => {
    const m = () => h.muzzle(a); a.pose = 'attack'; h.noise('powerUp', 0.8, 0.9); await gather(h, m, ['#ffc060', '#ffffff'], 22, 24); h.shot(amid(at), 0.86, -0.28, -0.03);
    for (let i = 0; i < 20; i++) { const t = at[i % at.length], p = h.mid(t).add(V(R(0.5), R(0.6), 0)); h.fx.beam(m(), p, i % 3 ? '#ffc060' : '#ffffff', 0.4, 0.16); h.fx.burst(p, ['#ffd27a', '#ffffff'], { n: 10, speed: 8 }); h.noise('shoot', 0.8 + (i % 6) * 0.08, 0.7); h.fx.shake = 0.6; await h.sleep(40); }
    bang(h, at, ['#ffc060', '#ff7a3a', '#ffffff'], 1.1); h.noise('explode', 0.9);
  },
  wallop: async (h, a, _b, at) => {
    const t = at[0]; a.pose = 'cast'; h.noise('powerUp', 0.8, 0.8); await gather(h, () => h.mid(a).add(V(0, 0.7, 0)), ['#4ab8a8', '#ffe0a0'], 16); h.shot(t.home, 0.7, -0.28);
    for (let i = 0; i < 3; i++) { a.pose = 'attack'; h.noise('whoosh', 0.9 + i * 0.1); await upTo(h, a, t, 0.9 + (i % 2) * 0.3, 230, 2.4 + i * 1.1); a.pose = null; h.noise('punch', 0.9 - i * 0.12); h.noise('bell', 0.7 + i * 0.1, 0.4); h.fx.burst(h.mid(t), ['#ffe0a0', '#ffffff', '#4ab8a8'], { n: 22 + i * 10, speed: 7 + i }); h.fx.ring(t.home, '#ffe0a0', 2 + i, 0.4); h.fx.shake = 0.6 + i * 0.2; t.s.flash('#ffffff', 0.7); await h.sleep(70); }
    h.noise('quake'); bang(h, at, ['#ffe0a0', '#4ab8a8', '#ffffff'], 1.2);
  },
  chorus: async (h, a, _b, at) => {
    a.pose = 'cast'; for (let i = 0; i < 3; i++) { h.noise('pip_chirp', 0.9 + i * 0.12, 0.8); h.fx.ring(h.mid(a), '#7af0c0', 1 + i * 0.4, 0.4, false); await h.sleep(190); }
    a.pose = 'attack'; h.shot(null, 0.95, -0.12); h.noise('pip_trill', 0.7, 1); h.noise('powerUp', 1.2, 0.6);
    for (let i = 0; i < 9; i++) { h.fx.ring(h.mid(a), ['#7af0c0', '#90d0ff', '#ffffff'][i % 3], 2 + i * 0.9, 0.6, false); h.fx.shake = 0.35; await h.sleep(62); }
    for (const t of at) { t.pose = 'win'; h.fx.ring(h.mid(t), '#90d0ff', 1.5, 0.8, false); h.fx.burst(h.mid(t), ['#90d0ff', '#ffffff'], { n: 22, up: 1.5, speed: 2.4, g: -1 }); t.s.flash('#80c0ff', 0.9); } await h.sleep(330); for (const t of at) t.pose = null;
  },
  delete: async (h, a, _b, at) => {
    const t = at[0], p = () => h.mid(t); a.pose = 'cast'; h.noise('rpgSpell', 0.6, 0.8); await h.sleep(260); h.shot(t.home, 0.62, 0.3, 0.05);
    for (let i = 0; i < 4; i++) { h.noise('select', 1.6 - i * 0.25, 0.8); h.fx.frame(p(), i % 2 ? '#ffffff' : '#d0b0ff', t.s.mesh.scale.x * (1.5 - i * 0.28), t.s.height * (1.4 - i * 0.24), 0.8); await h.sleep(170); }
    h.shot(t.home, 0.7, -0.26, -0.05);
    for (let i = 0; i < 22; i++) { h.fx.slash(p().add(V(R(0.8), R(0.8), 0.2)), i % 2 ? '#c0a0ff' : '#ffffff', Math.random() * 3, 3.4); t.s.flash('#1a0830', (i % 3) / 2); if (i % 4 === 0) { h.fx.flash(p(), '#a070ff', 130); h.noise('laser', 1.4 - i * 0.03, 0.5); } h.fx.shake = 0.45; await h.sleep(32); }
    bang(h, at, ['#c0a0ff', '#ffffff', '#6030c0'], 1.2); h.noise('powerDown', 0.8, 0.8); h.noise('explode', 0.9, 0.8);
  },
  // Bong. (And so on)
  strike: async (h, a, _b, at) => {
    const t = at[0], p = h.mid(t).add(V(0, 0.3, -0.3)), r = Math.max(2.1, t.s.height * 0.75); a.pose = 'cast'; h.noise('door', 1.2, 0.5); await h.sleep(240); h.shot(t.home, 0.78, -0.2); a.pose = 'attack';
    for (let i = 0; i < 12; i++) { const w = (i / 12) * Math.PI * 2, e = p.clone().add(V(Math.sin(w) * r, Math.cos(w) * r, 0)); h.noise('bell', 0.62 + i * 0.02, 0.9); h.fx.beam(p, e, '#ffe080', 0.2, 0.3); h.fx.burst(e, ['#ffe080', '#ffffff'], { n: 9, speed: 3 }); h.fx.ring(p, '#ffd86a', r * 1.05, 0.3, false); t.s.flash('#ffe080', 0.4); h.fx.shake = 0.3 + i * 0.05; await h.sleep(112 - i * 5); }
    h.noise('bell', 0.45); bang(h, at, ['#ffe080', '#ffffff', '#ffb040'], 1.35); h.noise('explode', 0.8, 0.8);
  },
  xmas: async (h, a, _b, at) => {
    a.pose = 'win'; h.noise('bell', 1.6, 0.6); await h.sleep(160); h.noise('bell', 1.9, 0.6); await gather(h, () => h.mid(a).add(V(0, 0.8, 0)), ['#ff5a5a', '#ffffff', '#60d070'], 12); a.pose = 'attack'; h.shot(amid(at), 0.92, -0.22);
    for (let i = 0; i < 30; i++) { const t = at[i % at.length], x = R(1.4), p = h.mid(t).add(V(x, 0, 0)), c = ['#e8504a', '#50b860', '#f0c890', '#6a9aff'][i % 4]; for (let k = 0; k < 6; k++) h.fx.bit(p.clone().add(V(-x * 0.2 * k, 1 + k * 0.7, 0)), V(0, -8, 0), k ? c : '#ffffff', { life: 0.32, size: 0.36, drag: 0 }); h.fx.burst(p, [c, '#ffffff'], { n: 8, speed: 6 }); h.noise(i % 4 ? 'punch' : 'bell', 1 + (i % 6) * 0.12, 0.45); h.fx.shake = 0.5; await h.sleep(36); }
    bang(h, at, ['#e8504a', '#50b860', '#ffffff'], 1.1); h.noise('explode', 1, 0.8);
  },
  allround: async (h, a, _b, at) => {
    const mid = amid(at), w0 = Math.abs(a.s.mesh.scale.x); a.pose = 'attack'; h.noise('whoosh', 0.7); h.shot(a.home, 0.64, 0.28);
    for (let i = 0; i < 8; i++) { a.s.mesh.scale.x = w0 * (i % 2 ? -1 : 1); h.fx.slash(h.mid(a), i % 2 ? '#9ad84a' : '#ffffff', i * 0.7, 3); if (i % 2) h.noise('select', 0.9 + i * 0.1, 0.6); await h.sleep(80 - i * 5); }
    h.shot(mid, 0.84, -0.26); void h.slide(a, mid.clone().add(V(1.1, 0, 0.8)), 380, 0.4);
    for (let i = 0; i < 18; i++) { a.s.mesh.scale.x = w0 * (i % 2 ? -1 : 1); const k = (i / 18) * Math.PI * 5, p = h.mid(a); h.fx.slash(p.clone().add(V(Math.cos(k) * 1.6, Math.sin(k) * 0.5, 0.2)), i % 2 ? '#9ad84a' : '#ffe080', k, 5); for (const t of at) if (i % at.length === at.indexOf(t)) { h.fx.burst(h.mid(t), ['#9ad84a', '#ffffff'], { n: 14, speed: 7 }); t.s.flash('#ffffff', 0.5); } h.fx.shake = 0.6; if (i % 3 === 0) h.noise('whoosh', 0.9 + i * 0.04, 0.8); await h.sleep(42); }
    a.s.mesh.scale.x = w0; bang(h, at, ['#9ad84a', '#ffe080', '#ffffff'], 1.1); h.noise('quake', 1.1, 0.8); void back(h, a);
  },
};
