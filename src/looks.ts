// What every go looks like. A skill says which of these it is (`look`, in src/game/data.ts); who's doing it, and who to, is up to them.
// (The really big ones, and the ones for two, have each got a bit of business of their own: src/duets.ts)
import * as THREE from 'three';
import type { Look, SkillId } from './game/data';
import type { Player, Stagehand } from './duets';

export interface Doing extends Stagehand { /** Which one it is, exactly. */ what: SkillId | null; zoom(k: number): void; banner(text: string, ms: number): void }
const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z), R = (k = 1) => (Math.random() * 2 - 1) * k;
const TEA = ['boiler', 'elevenses', 'flasktoast'], UP = Math.PI / 2;

/** `us`: which way it's going. `again`: it's the same one over, so get on with it. */
export async function perform(h: Doing, look: Look, a: Player, at: readonly Player[], us: boolean, name: string, again = false): Promise<void> {
  const { fx, sleep, noise } = h, dir = us ? -1 : 1, t = at[0], to = t ? h.mid(t) : h.mid(a), rest = again ? 0.45 : 1, muzzle = h.muzzle(a), many = at.length > 1;
  const rush = async (gap = 1.5): Promise<void> => {
    a.pose = 'wind'; if (us && !again) await sleep(110);
    noise('whoosh', 1.1, 0.5); fx.puff(a.s.pos, '#e8dcc8', 3, 0.7);
    const p = t.home.clone(); p.x -= dir * (gap + (t.s.mesh.scale.x + a.s.mesh.scale.x) * 0.16); p.z += 0.2;
    if (a.s.pos.distanceTo(p) > 0.3) await h.slide(a, p, 230 * rest, us ? 0.4 : 0.25);
    a.pose = 'attack';
  };
  const cast = async (c: string, ms = 480): Promise<void> => {
    a.pose = 'cast'; noise('rpgSpell', 1.1, 0.5); fx.mark('circle', a.home, 1.5, (ms * rest) / 1000 + 0.45, c, 1.6); fx.flash(h.mid(a), c, 40);
    for (let i = 0; i < 6; i++) { fx.burst(a.home.clone().add(V(0, 0.2, 0.3)), [c, '#ffffff'], { n: 4, up: 3.4, speed: 1, spread: 0.6, life: 0.7 }); await sleep((ms * rest) / 6); }
  };
  const each = async (f: (x: Player, p: THREE.Vector3, i: number) => void, gap = 60): Promise<void> => { for (const [i, x] of at.entries()) { f(x, h.mid(x), i); await sleep(gap); } };
  /** It lands, and you know about it. */
  const pow = (p: THREE.Vector3, k = 1, tint?: string): void => { fx.thing('pow', p, { size: 0.9 * k, life: 0.17, grow: [0.5, 1.15], turn: R(0.5), z: 0.5, tint }); fx.burst(p, ['#ffffff', tint ?? '#ffe0a0'], { n: Math.round(14 * k), speed: 6 }); };
  const wide = (x: Player): number => Math.abs(x.s.mesh.scale.x);

  switch (look) {
    case 'shot': {
      a.pose = 'wind'; await sleep(70 * rest); a.pose = 'attack'; await sleep(60 * rest); noise('shoot');
      fx.thing('pow', muzzle, { size: 0.55, life: 0.1, grow: [0.6, 1.2], turn: R(1), z: 0.3 }); fx.beam(muzzle, to, '#ffc060', 0.16, 0.16); fx.burst(muzzle, ['#fff0b0', '#ffa040'], { n: 9, speed: 3 }); fx.flash(muzzle, '#ffb050', 34); fx.puff(muzzle, '#d8d0d8', 2, 0.45, { wide: 0.1 });
      await sleep(40); a.pose = 'after'; pow(to, 0.7); await sleep(20); break;
    }
    case 'charge': {
      a.pose = 'attack'; noise('powerUp', 0.9, 0.7); fx.thing('orb', muzzle, { life: 0.6, size: 1.1, grow: [0.05, 1.1], spin: 3, z: 0.35, glow: 1.5 });
      for (let i = 0; i < 22; i++) { const o = V(R(1.5), R(1.5)); fx.bit(muzzle.clone().add(o), o.clone().multiplyScalar(-3.2), i % 2 ? '#80f0ff' : '#ffffff', { life: 0.34, drag: 0 }); if (i % 6 === 0) { fx.flash(muzzle, '#80e0ff', 14 + i * 3); fx.ring(muzzle, '#80e8ff', 0.5 + i * 0.05, 0.25, false); } await sleep(26); }
      noise('chargeShot'); a.pose = 'after'; fx.beam(muzzle, to, '#80e8ff', 0.95, 0.46); fx.beam(muzzle, to, '#ffffff', 0.4, 0.4);
      for (let i = 0; i < 7; i++) fx.thing('orb', muzzle.clone().lerp(to, i / 7), { size: 0.5, life: 0.2 + i * 0.04, grow: [1.2, 0.1], v: V(0, R(1.4)), glow: 1.4 });
      fx.puff(a.home.clone().add(V(-dir * 0.5, 0.2)), '#e8dcc8', 5, 0.9); pow(to, 1.5, '#b0f0ff'); fx.burst(to, ['#a0f0ff', '#ffffff'], { n: 50, speed: 9 }); fx.ring(to, '#a0f0ff', 2.6, 0.45, false); fx.mark('scorch', t.home, 1.3, 1.6, '#90c0ff'); fx.flash(to, '#80e0ff', 120); fx.shake = 0.8; await sleep(110); break;
    }
    case 'flame': {
      a.pose = 'attack'; noise('flame');
      for (let i = 0; i < 16; i++) { const d = V(R(0.3), R(0.35)); fx.thing(i % 2 ? 'flame0' : 'flame1', muzzle, { to: to.clone().add(d), life: 0.34, size: 0.6, grow: [0.35, 1.25], turn: dir * -UP + R(0.3), spin: dir * 3, glow: 1.25, alpha: 0.95 }); fx.bit(muzzle, to.clone().sub(muzzle).multiplyScalar(2).add(V(0, R(1))), '#ffd040', { life: 0.45, size: 0.16, drag: 0.4 }); if (i % 4 === 0) { fx.flash(muzzle.clone().lerp(to, i / 16), '#ff7020', 70); } await sleep(22); }
      fx.mark('scorch', t.home, 1.5, 2.2);
      for (let i = 0; i < 9; i++) fx.thing(i % 2 ? 'flame0' : 'flame1', t.home.clone().add(V((i - 4) * 0.28, 0.7 + R(0.15), 0.35 + R(0.2))), { life: 0.4 + Math.random() * 0.3, size: 1.15, grow: [0.5, 1.5 - Math.abs(i - 4) * 0.17], v: V(0, 1.6 + Math.random()), flip: i % 3 === 0, glow: 1.25 });
      fx.burst(t.home, ['#ff6a20', '#ffd040', '#ff3010'], { n: 50, up: 5, speed: 2.4, spread: 0.6, size: 0.16, g: -3 }); fx.flash(to, '#ff7020', 130); fx.shake = 0.5; await sleep(150); fx.puff(to, '#6a5868', 5, 1); break;
    }
    case 'frost': {
      await cast('#8ae0ff', 330); noise('freeze'); fx.mark('frost', t.home, 1.9, 2.2);
      for (let i = 0; i < 7; i++) { const p = to.clone().add(V((i - 3) * 0.3, -0.1, 0.25 + R(0.2))); fx.thing('ice', p.clone().add(V(-dir * 2.4, 4.4)), { to: p, life: 0.2, size: 0.95, turn: -dir * 0.5 }); void sleep(190).then(() => { fx.spray('ice', p, 2, { size: 0.35, speed: 3, life: 0.5 }); fx.burst(p, ['#c0f4ff', '#ffffff'], { n: 7, speed: 3, g: 6 }); noise('deflect', 1.5 + R(0.2), 0.35); }); await sleep(45); }
      for (let i = 0; i < 3; i++) fx.thing('icicle', t.home.clone().add(V((i - 1) * 0.75, 0.8, 0.5)), { life: 0.75, size: 1.05 - Math.abs(i - 1) * 0.25, grow: [0.3, 1] }); t.s.flash('#a0e8ff', 1); fx.flash(to, '#80d8ff', 110); fx.shake = 0.5; await sleep(200); break;
    }
    case 'cold': {
      await cast('#a0e8ff', 320); noise('wind');
      for (let i = 0; i < 16; i++) { for (let k = 0; k < 4; k++) fx.bit(V(22 - dir * 5 + Math.random() * 3, 0.4 + Math.random() * 3.4, 9 + Math.random() * 6), V(dir * (13 + Math.random() * 7), -0.6), k % 2 ? '#c8f4ff' : '#ffffff', { life: 0.75, drag: 0.1, size: 0.13 }); fx.thing('flake', V(22 - dir * 6, 0.6 + Math.random() * 3, 10 + Math.random() * 5), { v: V(dir * (12 + Math.random() * 6), -0.5), spin: R(8), life: 0.8, size: 0.6 + Math.random() * 0.7 }); await sleep(28); }
      noise('freeze'); await each((x, p) => { fx.mark('frost', x.home, 1.3, 2); for (const s of [-1, 1]) fx.thing('icicle', x.home.clone().add(V(s * 0.5, 0.6, 0.45)), { life: 0.6, size: 0.75, grow: [0.3, 1], flip: s > 0 }); fx.burst(p, ['#a0ecff', '#ffffff'], { n: 14, speed: 4 }); x.s.flash('#a0e8ff', 0.8); fx.flash(p, '#90e0ff', 60); }, 30); await sleep(90); break;
    }
    case 'quake': {
      a.pose = 'wind'; await h.slide(a, a.home.clone().add(V(dir * 0.6)), 240, 1.7); a.pose = 'attack'; noise('quake'); fx.shake = 1; fx.mark('crack', a.home.clone().add(V(dir * 0.8)), 1.5, 2); fx.puff(a.home.clone().add(V(dir, 0.1)), '#d8b890', 6);
      for (let i = 0; i < 9; i++) { const x = a.home.x + dir * (1 + i * 1.05); for (const z of [10.4, 12, 13.8]) { const p = V(x + R(0.3), 0.1, z); if ((i + Math.round(z)) % 2) fx.mark('crack', p, 1, 1.5); fx.thing(i % 2 ? 'rock' : 'chip', p, { v: V(dir * 1.2 + R(1), 5.5 + Math.random() * 2), g: 15, spin: R(7), life: 0.95, size: 0.75 + Math.random() * 0.6, lands: true, fade: 0.3 }); fx.burst(p, ['#d0a070', '#ffd8a0', '#806050'], { n: 3, up: 4, speed: 1.6, g: 12, size: 0.14, glow: 1.2 }); } if (i % 2) fx.puff(V(x, 0.3, 12.4), '#c8a888', 2, 0.9); await sleep(32); } break;
    }
    case 'spanner': {
      await rush(1.1); noise('punch'); const p = to.clone().add(V(-dir * 0.2, 0.1)); fx.arc(p, '#a8f0e0', dir * 0.9, 0.95, 0.24, dir < 0); pow(p, 0.8); if (!again) fx.spray('nut', p, 3, { size: 0.55, speed: 3 }); await sleep(50); break;
    }
    case 'arm': {
      await rush(1.9); noise('punch', 0.75); noise('door', 1.5, 0.4); fx.arc(to.clone().add(V(-dir * 0.3)), '#ffc860', dir * UP * 0.4, 1.35, 0.3, dir < 0); pow(to, 1.05); fx.puff(t.home, '#e8dcc8', 3, 0.7); fx.shake = 0.8; await sleep(60); break;
    }
    case 'axe': {
      await rush(1.4); noise('punch', 0.7); fx.arc(to.clone().add(V(-dir * 0.2, 0.3)), '#ff9870', dir * 1.1, 1.25, 0.32, dir < 0); fx.slash(to, '#ffe0a0', -dir, 4); pow(to, 1.1); fx.mark('crack', t.home, 1.2, 1.4); fx.spray('chip', t.home.clone().add(V(0, 0.2)), 5, { size: 0.9 }); fx.shake = 0.9; await sleep(60); break;
    }
    case 'bump': {
      await rush(0.9); noise('punch', 0.75); pow(to, 0.8); fx.ring(to, '#ffffff', 1, 0.25, false); await sleep(50); break;
    }
    case 'stamp': {
      // It's been approved. Or it hasn't
      await rush(1.9); const p = t.home.clone().add(V(0, 1.1, 0.5)); fx.thing('stamp', p.clone().add(V(0, 3.4)), { to: p, life: 0.14, size: 1.5 }); await sleep(130 * (again ? 0.8 : 1)); noise('punch', 0.6); noise('quake', 1.6, 0.35);
      fx.thing('stamp', p, { life: 0.28, size: 1.5, v: V(0, 0.9) }); fx.thing('cross', to, { life: 0.55, size: 1, z: 0.45, turn: R(0.2), grow: [1.3, 1] }); fx.burst(to, ['#ff5060', '#ffffff'], { n: 16, speed: 6 }); fx.puff(t.home, '#e8dcc8', 4, 0.8); fx.ring(t.home, '#ff5050', 2, 0.35); fx.shake = 0.9; await sleep(60); break;
    }
    case 'turret': {
      a.pose = 'cast'; noise('door', 1.6); const p = a.home.clone().add(V(-1.1, 0.95, 0.6)); fx.thing('turret', p.clone().add(V(0, 4)), { to: p, life: 0.24, size: 0.95 }); await sleep(230); noise('punch', 0.7); fx.puff(p.clone().setY(0.1), '#e8dcc8', 5, 0.8); fx.shake = 0.3;
      fx.thing('turret', p, { life: 1, size: 0.95, fade: 0.2 }); for (let i = 0; i < 4; i++) { fx.spray(['nut', 'cog'], p, 1, { size: 0.5, speed: 2 }); fx.burst(p, ['#ffd860', '#80f0d8'], { n: 9, up: 2, speed: 2, g: 6 }); noise('deflect', 1 + i * 0.15, 0.35); await sleep(95); } break;
    }
    case 'oil': {
      await cast('#a080d0', 300); noise('whoosh', 0.7); await each((x) => { fx.thing('can', h.mid(a), { to: h.mid(x).add(V(0, 0.9)), arc: 1.6, spin: -dir * 9, life: 0.3, size: 0.9 }); }, 25); await sleep(260); noise('splash', 0.7, 0.6);
      await each((x) => { fx.mark('puddle', x.home, 1.7, 2.4); fx.spray('drop', x.home.clone().add(V(0, 0.9)), 6, { tint: '#9070d0', size: 0.7, speed: 3, up: 1.6, spin: 0 }); fx.burst(x.home, ['#604090', '#9070d0'], { n: 16, up: 1.6, speed: 3, g: 5, glow: 1 }); }, 40); await sleep(90); break;
    }
    case 'heal': {
      const tea = TEA.includes(h.what ?? ''); await cast(tea ? '#ffc890' : '#80ffa0', 380); noise('checkpoint', 1.1, 0.6);
      await each((x, p) => {
        fx.mark('circle', x.home, 1.1, 0.9, '#80ffa0', -2); fx.flash(p, '#80ff90', 45); fx.burst(p, ['#80ffa0', '#e0ffe0', '#ffe080'], { n: 18, up: 2.4, speed: 1.4, spread: 0.6, g: -2, life: 0.9 });
        if (tea) { const m = p.clone().add(V(0, x.s.height * 0.5 + 0.5)); fx.thing('mug', m.clone().add(V(0, 0.6)), { to: m, life: 0.8, size: 0.95, arc: -0.1 }); fx.puff(m.clone().add(V(0, 0.5)), '#fff8ec', 3, 0.4, { wide: 0.12 }); }
        for (let i = 0; i < (tea ? 3 : 6); i++) fx.thing('plus', x.home.clone().add(V((i / 5 - 0.5) * 1.5, 0.3 + Math.random() * 0.5, 0.5)), { v: V(0, 1.5 + Math.random() * 1.2), life: 0.7 + Math.random() * 0.35, size: 0.45 + Math.random() * 0.4, fade: 0.4, glow: 1.2 });
      }); await sleep(200); break;
    }
    case 'zap': {
      a.pose = 'wind'; noise('pip_chirp', 1, 0.6); await sleep(90 * rest); a.pose = 'attack'; noise('zap'); fx.bolt(muzzle, to, '#ffee60'); if (!again) fx.bolt(muzzle, to.clone().add(V(0, 0.5)), '#ffffff');
      fx.thing('glint', muzzle, { size: 0.9, life: 0.16, grow: [0.3, 1.3], tint: '#fff080', glow: 1.4, z: 0.3 }); fx.thing('glint', to, { size: 1.5, life: 0.22, grow: [0.4, 1.3], spin: 3, tint: '#fff080', glow: 1.5, z: 0.4 }); fx.burst(to, ['#ffee60', '#ffffff'], { n: 12, speed: 6 }); fx.flash(to, '#ffee80', 60); await sleep(50); break;
    }
    case 'storm': {
      await cast('#ffee60', 300); noise('wind', 0.6, 0.6); for (const [i, x] of at.entries()) for (let k = -1; k < 2; k++) fx.thing('cloud', x.home.clone().add(V(k * 1.2 + (i % 2) * 0.3, 4.1 + (k ? 0 : 0.35), 0.1 * k)), { v: V(R(0.25)), life: 1.15, size: 0.95, grow: [0.3, 1], fade: 0.25 }); await sleep(150); noise('zap', 0.8);
      for (let i = 0; i < 9; i++) { const x = at[i % at.length], p = h.mid(x), c = x.home.clone().add(V(R(1), 3.9)); fx.bolt(c, x.home.clone().add(V(R(0.5), 0.2, 0.2)), i % 2 ? '#ffee60' : '#c0e8ff'); fx.bolt(c, p.clone().add(V(R(1.6), 0.4)), '#ffffff'); fx.thing('glint', p, { size: 1.6, life: 0.16, tint: '#fff4a0', glow: 1.5, z: 0.4, turn: R(1) }); if (i < at.length) fx.mark('scorch', x.home, 1.1, 1.8); fx.flash(p, '#fff0a0', 120); fx.shake = 0.5; if (i % 3 === 0) noise('zap', 0.8 + i * 0.05, 0.7); await sleep(55); } break;
    }
    case 'barrier': {
      await cast('#80c0ff', 260); noise('powerUp', 1.2, 0.5); await each((x, p) => { fx.thing('shield', p, { life: 0.95, size: 1.15 * Math.max(1, x.s.height / 2.2), grow: [0.2, 1], fade: 0.45, alpha: 0.95, z: 0.5, glow: 1.2 }); fx.thing('glint', p.clone().add(V(0.35, 0.6)), { life: 0.4, size: 1, spin: 4, grow: [0.1, 1.2], z: 0.6 }); fx.ring(x.home, '#90d0ff', 1.3, 0.6); x.s.flash('#80c0ff', 0.8); }); noise('deflect', 1.4, 0.4); await sleep(240); break;
    }
    case 'hurry': {
      a.pose = us ? 'win' : 'cast'; noise(us ? 'pip_trill' : 'whoosh');
      await each((x, p) => { for (let i = 0; i < 20; i++) fx.bit(p.clone().add(V(2 + Math.random() * 2, R(0.8))), V(-9 - Math.random() * 5), '#ffe060', { life: 0.4, drag: 0 }); for (let i = 0; i < 3; i++) fx.thing('chevron', x.home.clone().add(V(0, 0.5 + i * 0.45, 0.5)), { v: V(0, 3.2), life: 0.5 + i * 0.1, size: 1.1 - i * 0.15, fade: 0.4, glow: 1.2 }); x.s.flash('#ffe060', 0.9); fx.puff(x.home, '#fff0c8', 3, 0.6); }); await sleep(320); break;
    }
    case 'snip': {
      await rush(1); noise('whoosh', 1.6); const p = to.clone().setZ(to.z + 0.3); for (const s of [1, -1]) fx.thing('blade', p.clone().add(V(-dir * 0.9, 0.18 * s)), { v: V(dir * 5), life: 0.17, size: 1, flip: dir > 0, turn: s * 0.55, spin: -s * 4.5 }); fx.arc(p, '#ff9ad0', 0.8, 1, 0.24); if (!again) fx.arc(p, '#ffc8e8', -0.9, 0.8, 0.24, true); fx.spray('paper', p, again ? 1 : 2, { size: 0.5, speed: 3, g: 5 }); await sleep(60); break;
    }
    case 'crop': {
      a.pose = 'cast'; noise('rpgSpell', 0.8, 0.5); await each((x, p) => { fx.frame(p, '#ff9ad0', wide(x) * 0.8, x.s.height, 0.55); for (const s of [-1, 1]) fx.thing('blade', p.clone().add(V(-2.4, s * x.s.height * 0.5, 0.5)), { v: V(9), life: 0.5, size: 0.8, flip: true }); }, 40);
      await sleep(330); noise('deflect', 1.4); fx.shake = 0.5; await each((_x, p) => { fx.slash(p, '#ffc0e8', 0, 4); fx.spray(['paper', 'scrap'], p, 6, { size: 0.7, speed: 4, g: 7, tint: '#ffe0f0' }); fx.burst(p, ['#ff9ad0', '#ffffff'], { n: 20, speed: 5 }); }, 20); break;
    }
    case 'delete': {
      a.pose = 'cast'; noise('glitch'); h.zoom(0.8); fx.frame(to, '#d0b0ff', t.s.mesh.scale.x, t.s.height, 0.9);
      for (let i = 0; i < 18; i++) { const o = V(R(0.9), R(0.9)); fx.beam(a.s.pos.clone().add(V(dir * 0.8, 1.6, 0.3)), to.clone().add(o), '#c0a0ff', 0.07, 0.14); fx.thing('square', to.clone().add(o), { v: V(-dir * (1 + Math.random() * 2), 2 + Math.random() * 2), life: 0.5, size: 0.5 + Math.random() * 0.8, grow: [1, 0.2], z: 0.4 }); t.s.flash('#1a0830', (i % 3) / 2); if (i % 5 === 0) fx.flash(to, '#a070ff', 70); await sleep(38); }
      fx.thing('cross', to, { size: 1.5, life: 0.35, grow: [1.6, 1], z: 0.5 }); fx.spray('square', to, 14, { size: 0.8, speed: 6, g: 3, spin: 0, turn: 0 }); fx.burst(to, ['#c0a0ff', '#ffffff', '#6030c0'], { n: 60, speed: 9, size: 0.2 }); fx.ring(to, '#c0a0ff', 3, 0.4, false); fx.shake = 1; noise('explode', 1.2); break;
    }
    case 'look': {
      a.pose = 'cast'; noise('perfect', 0.8, 0.5); await each((x, p) => { const w = wide(x) * 0.35; fx.thing('lens', p.clone().add(V(-w - 0.3, 0.4, 0.5)), { to: p.clone().add(V(w, 0.1, 0.5)), arc: 0.5, life: 0.6, size: 1.05 }); fx.frame(p, '#90ffe0', wide(x) * 0.7, x.s.height * 0.9, 0.7); fx.flash(p, '#90ffe0', 40); }); await sleep(470); await each((_x, p) => fx.thing('glint', p.clone().add(V(0.3, 0.4, 0.5)), { life: 0.3, size: 1.2, grow: [0.1, 1.3], spin: 4, tint: '#b0fff0' }), 10); break;
    }
    case 'spores': case 'dust': {
      a.pose = 'attack'; const [c, d] = look === 'spores' ? ['#b0f060', '#e8ff90'] : ['#f0e0c0', '#d8c098']; noise('whoosh', 0.7);
      for (let i = 0; i < 12; i++) { for (let k = 0; k < 2; k++) fx.thing('puff', h.mid(a), { v: V(dir * (5 + Math.random() * 6), R(1.1) + 0.3, R(2.6)), life: 0.75 + Math.random() * 0.35, size: 0.8 + Math.random() * 0.5, grow: [0.3, 1.5], tint: k ? c : d, alpha: 0.8, fade: 0.6, turn: k * UP }); for (let k = 0; k < 3; k++) fx.bit(h.mid(a), V(dir * (5 + Math.random() * 6), Math.random() * 2.4, R(2.5)), c, { life: 1, size: 0.11, g: 1.4, drag: 0.9, glow: 1.4 }); await sleep(36); }
      await each((x) => fx.puff(h.mid(x), c, 3, 0.9), 15); await sleep(130); break;
    }
    case 'ticket': {
      a.pose = 'attack'; noise('whoosh', 1.4); for (let i = 0; i < 6; i++) { const x = at[i % at.length], p = h.mid(x).add(V(0, R(0.45))); fx.thing('ticket', h.mid(a), { to: p, life: 0.17, size: 0.85, spin: dir * -16, arc: R(0.5) }); void sleep(150).then(() => { fx.burst(p, ['#fff0c0', '#ffc860'], { n: 6 }); fx.spray('ticket', p, 1, { size: 0.5, g: 5, speed: 2, life: 0.9 }); noise('punch', 1.5, 0.25); }); await sleep(42); } await sleep(110 * rest); break;
    }
    case 'parcel': {
      a.pose = 'attack'; const big = h.what === 'xmas' || h.what === 'special';
      for (let k = 0; k < (big ? 3 : 1); k++) {
        noise('whoosh', 1.2 + k * 0.1, 0.6); for (const x of at) fx.thing(h.what === 'xmas' && k % 2 === 0 ? 'present' : us ? 'parcel' : 'rock', h.mid(a), { to: h.mid(x), arc: 1.7, life: 0.2 * (rest + 0.1) + 0.02, size: big ? 1.15 : 0.95, spin: -dir * 9 }); await sleep((176 * (rest + 0.1)) + 20);
        await each((x, p) => { pow(p, 0.8); fx.spray(us ? ['scrap', 'envelope'] : ['chip', 'scrap'], p, big ? 5 : 4, { size: 0.75, speed: 4, lands: true }); if (big) fx.puff(x.home, '#f0e0c8', 2, 0.8); }, 12); noise('punch', 0.85 + k * 0.1, 0.8); fx.shake = big ? 0.7 : 0.4;
      } break;
    }
    case 'hold': {
      a.pose = 'attack'; noise('powerDown', 0.8); fx.flash(h.mid(a), '#ff4030', 110); fx.mark('circle', a.home, Math.max(1.6, wide(a) * 0.55), 1.5, '#ff5040', -2.4); h.banner(`${name} is winding up to something big`, 1700);
      for (let i = 0; i < 10; i++) { const w = i * 0.9, r = wide(a) * 0.5; fx.thing(i % 2 ? 'flame0' : 'flame1', a.home.clone().add(V(Math.cos(w) * r, 0.3, Math.sin(w) * 0.6)), { v: V(-Math.cos(w) * 0.8, 2.6), life: 0.55, size: 0.6, fade: 0.4, glow: 1.2, z: Math.sin(w) > 0 ? 0.5 : -0.3 }); if (i % 4 === 0) fx.ring(a.home, '#ff5040', 2 + i * 0.25, 0.5); fx.burst(h.mid(a), ['#ff6040', '#ffc060'], { n: 5, speed: 3, spread: 1.4, g: -3 }); await sleep(100); } break;
    }
    case 'toll': {
      const big = h.what === 'strike' && !again;
      if (many || big) { const c = V(t.home.x, 2.6, t.home.z - 1.2); fx.thing('clock', c, { life: big ? 1.15 : 0.7, size: big ? 1.7 : 1.35, grow: [0.3, 1], fade: 0.25, z: -0.1 }); fx.thing('hand', c.clone().add(V(0, 0, 0.1)), { life: big ? 1.15 : 0.7, size: big ? 1.7 : 1.35, spin: -9, fade: 0.2 }); }
      await rush(1.1);
      for (let i = 0; i < (big ? 5 : 1); i++) { noise('bell', big ? 0.7 + i * 0.05 : 1.5, big ? 1 : 0.7); for (const x of many ? at : [t]) { const p = h.mid(x); fx.thing('bell', p.clone().add(V(0, 0.9, 0.3)), { life: 0.2, size: big ? 1.2 : 0.8, turn: i % 2 ? 0.5 : -0.5, spin: i % 2 ? -5 : 5 }); fx.ring(p, '#ffe080', 1.6 + i * 0.6, 0.45, false); pow(p, big ? 1 : 0.7, '#ffe890'); } fx.shake = big ? 0.8 : 0.3; await sleep(big ? 170 : 60); } break;
    }
    case 'rewind': {
      await cast('#c0d8ff', 420); noise('whoosh', 0.6); await each((x, p) => { const o = { life: 0.75, size: 0.8, grow: [0.3, 1] as const, fade: 0.35, alpha: 0.95 }; fx.thing('clock', p.clone().add(V(0, 0, -0.5)), { ...o, size: 1.1 }); fx.thing('hand', p.clone().add(V(0, 0, 0.35)), { ...o, size: 1, spin: 17 }); for (let i = 0; i < 24; i++) { const w = (i / 24) * 6.3, d = V(Math.cos(w) * 1.5, Math.sin(w) * 1.5, 0.2); fx.bit(p.clone().add(d), V(-d.y * 4, d.x * 4), i % 2 ? '#c0d8ff' : '#ffffff', { life: 0.6, drag: 0.4 }); } x.s.flash('#c0d8ff', 0.8); }, 90); noise('checkpoint', 0.8); await sleep(300); break;
    }
    case 'ring': {
      a.pose = 'cast'; const m = h.mid(a); fx.thing(a.u.key === 'answerphone' || a.u.key === 'operator' ? 'phone' : 'bell', m.clone().add(V(0, a.s.height * 0.5 + 0.4)), { life: 0.5, size: 1, turn: -0.4, spin: 2 });
      await each((x, p) => { for (let i = 0; i < 3; i++) { fx.ring(p, i % 2 ? '#ffffff' : '#ffd86a', 1.1 + i * 0.7, 0.5 + i * 0.12, false); fx.thing('note', m, { to: p.clone().add(V(R(0.5), R(0.5), 0.4)), arc: 0.5 + i * 0.5, life: 0.3 + i * 0.1, size: 0.9, turn: R(0.4) }); } x.s.flash('#ffd86a', 0.6); }, 30); for (let i = 0; i < 4; i++) { noise('bell', i % 2 ? 1.9 : 1.6, 0.6); fx.shake = 0.25; await sleep(85); } break;
    }
    case 'peck': {
      await rush(0.8); for (let i = 0; i < 3; i++) { const p = to.clone().add(V(R(0.3), (i - 1) * 0.35)); pow(p, 0.5); fx.spray('feather', p, 1, { size: 0.8, g: 3, speed: 2, life: 0.9 }); noise('punch', 1.4 + i * 0.1, 0.5); await sleep(60); } break;
    }
    case 'wave': {
      a.pose = 'attack'; noise('splash'); const far = 13;
      for (const [i, z] of [9.8, 11.4, 13, 14.4].entries()) fx.thing('wave', V(a.home.x + dir * 0.6, 1.25, z), { v: V(dir * (far / 0.62)), life: 0.66 + i * 0.03, size: 1.15 + i * 0.06, grow: [0.5, 1.1], flip: dir < 0, fade: 0.2 });
      for (let i = 0; i < 16; i++) { const x = a.home.x + dir * (0.8 + i * 0.75); for (let z = 9; z < 15; z += 2) fx.burst(V(x, 0.2, z), ['#80d8ff', '#e0f8ff', '#40a0d0'], { n: 3, up: 4.6, speed: 1.4, g: 9, size: 0.18, glow: 1.4 }); if (i % 3 === 0) fx.spray('drop', V(x, 1, 12), 2, { tint: '#90d8ff', size: 0.8, spin: 0 }); await sleep(24); } for (const x of at) fx.mark('water', x.home, 1.2, 1.6); fx.shake = 0.8; break;
    }
    case 'cord': {
      a.pose = 'attack'; noise('whoosh', 0.8);
      for (let i = 0; i < 5; i++) { for (const x of at) { const p = h.mid(x), c = ['#e84c5c', '#e8a830', '#4a90e0'][i % 3]; for (let k = 0; k < 9; k++) { const f = k / 9; fx.thing('nut', muzzle.clone().lerp(p, f).add(V(0, Math.sin(f * 20 + i) * 0.22 + Math.sin(f * Math.PI) * (i - 2) * 0.35)), { life: 0.2, size: 0.55, tint: c }); } fx.bolt(muzzle.clone().add(V(0, (i - 2) * 0.3)), p, c); } if (i === 2) for (const x of at) fx.thing('phone', h.mid(a), { to: h.mid(x), life: 0.2, size: 0.9, spin: 14 }); noise('zap', 0.7 + i * 0.08, 0.5); fx.shake = 0.35; await sleep(62); } for (const x of at) fx.burst(h.mid(x), ['#ffd060', '#ffffff'], { n: 10 }); break;
    }
    case 'case': {
      await rush(1); noise('door', 0.8); for (const s of [1, -1]) fx.thing('lid', to.clone().add(V(0, s * 1.5, 0.5)), { to: to.clone().add(V(0, s * 0.34, 0.5)), life: 0.12, size: 1.1, turn: s > 0 ? 0 : Math.PI }); await sleep(110); for (const s of [1, -1]) fx.thing('lid', to.clone().add(V(0, s * 0.34, 0.5)), { life: 0.22, size: 1.1, turn: s > 0 ? 0 : Math.PI, v: V(0, s * 0.6) }); pow(to, 0.9); fx.shake = 0.6; noise('punch', 0.7); await sleep(60); break;
    }
    case 'scribble': {
      a.pose = 'attack'; noise('glitch', 1.5, 0.5); for (let i = 0; i < 9; i++) { for (const x of at) { const p = h.mid(x); if (i % 4 === 0) fx.thing('scrawl', p.clone().add(V(R(0.15), R(0.15), 0.4)), { life: 0.34, size: 0.9 * Math.max(1, x.s.height / 2.4), flip: i % 8 === 0, alpha: 0.8, turn: (i / 2) * UP, tint: i % 4 ? '#ffffff' : '#a0a8ff', glow: 1.3 }); fx.beam(p.clone().add(V(R(1), R(1), 0.2)), p.clone().add(V(R(1), R(1), 0.2)), i % 2 ? '#ffffff' : '#90a0ff', 0.07, 0.3); } await sleep(34); } fx.shake = 0.4; break;
    }
    case 'rub': {
      await rush(1); for (let i = 0; i < 6; i++) { const s = i % 2 ? 1 : -1; fx.thing('rubber', to.clone().add(V(-s * 0.55, 0.1, 0.5)), { v: V(s * 18), life: 0.075, size: 1.1, turn: 0.35 }); fx.puff(to, '#fff0f4', 1, 0.6); fx.spray('scrap', to, 2, { tint: '#ffb0c8', size: 0.4, speed: 3 }); if (i % 2) noise('whoosh', 1.5, 0.4); await sleep(50); } break;
    }
    case 'ink': {
      a.pose = 'attack'; noise('splash', 0.7); await each((x, p) => { for (let i = 0; i < 4; i++) fx.thing('drop', h.mid(a), { to: p.clone().add(V(R(0.4), R(0.4))), arc: 1 + i * 0.3, life: 0.16 + i * 0.03, size: 1.3, tint: '#5038c0', turn: -dir * UP }); void sleep(170).then(() => { fx.mark('splat', x.home, 1.5, 2.4); fx.spray('drop', p, 7, { tint: '#4830b0', size: 0.9, speed: 4, spin: 0 }); fx.burst(p, ['#6040ff', '#3020a0', '#a090ff'], { n: 20, speed: 6, g: 9, size: 0.18, glow: 1.1 }); x.s.flash('#281a70', 0.9); }); }, 45); await sleep(190); fx.shake = 0.5; break;
    }
    case 'copy': {
      await cast('#ffffff', 420); noise('laser'); for (let i = 0; i < 12; i++) { const x = at[i % at.length], p = h.mid(x), c = ['#ffffff', '#ffb0e0', '#a0ffe0', '#ffe080'][i % 4]; fx.beam(muzzle, p, c, 0.22, 0.2); fx.thing('paper', muzzle, { to: p, arc: R(0.8), life: 0.2, size: 1, spin: R(12), tint: c }); fx.burst(p, ['#ffffff', '#c0c8ff'], { n: 8, speed: 6 }); if (i % 3 === 0) { pow(p, 0.7, c); fx.flash(p, '#ffffff', 110); fx.shake = 0.6; } await sleep(42); } break;
    }
    case 'revolve': {
      a.pose = 'attack'; noise('whoosh', 0.6); for (let i = 0; i < 12; i++) { const p = h.mid(a).add(V(dir * i * 0.55)); fx.arc(p, i % 2 ? '#ffc040' : '#ff6040', i * 1.6, 1.05, 0.3, i % 2 === 0); if (i % 2) fx.puff(p.clone().setY(0.2), '#e8d8c0', 1, 0.9); a.s.mesh.scale.x = wide(a) * (i % 2 ? -1 : 1); fx.shake = 0.5; if (i % 3 === 0) noise('whoosh', 0.7 + i * 0.05); await sleep(52); } a.s.mesh.scale.x = wide(a); noise('quake'); fx.shake = 1.1; for (const x of at) pow(h.mid(x), 1); break;
    }
  }
}
