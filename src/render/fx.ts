// Sparks, rings, beams and flashes: little square pixels, brighter than white where it counts. And things (src/art/stuff.ts), which aren't made of light.
import * as THREE from 'three';
import { rumble } from '../rumble';
import { soft } from '../prefs';
import { mark, stuff, type Mark, type Stuff } from '../art/stuff';

interface Bit { p: THREE.Vector3; v: THREE.Vector3; c: THREE.Color; s: number; life: number; max: number; g: number; drag: number }
interface Shape { o: THREE.Mesh<THREE.BufferGeometry, THREE.MeshBasicMaterial>; t: number; max: number; step(k: number, o: THREE.Mesh): void; /** There till nearly the end, and then not. (Light fades all the way) */ solid?: number }
export interface Burst { n?: number; speed?: number; up?: number; g?: number; life?: number; size?: number; spread?: number; drag?: number; glow?: number }
export interface Flying { v?: THREE.Vector3; g?: number; /** Gets there, instead of going `v`; and how far up it goes on the way. */ to?: THREE.Vector3; arc?: number; turn?: number; spin?: number; life?: number; size?: number; /** From this big to that big, on top. */ grow?: readonly [number, number]; flip?: boolean; tint?: string; alpha?: number; glow?: number; /** Stops when it gets to the floor. */ lands?: boolean; /** In front, or behind. */ z?: number; fade?: number }
const skins = new Map<string, THREE.CanvasTexture>(), square = new THREE.PlaneGeometry(1, 1);
const skin = (k: string, c: () => HTMLCanvasElement): THREE.CanvasTexture => { let t = skins.get(k); if (!t) { t = new THREE.CanvasTexture(c()); t.magFilter = t.minFilter = THREE.NearestFilter; t.generateMipmaps = false; t.colorSpace = THREE.SRGBColorSpace; skins.set(k, t); } return t; };
const DOT = 1 / 16, MAX = 1400;
const R = (a = 1) => (Math.random() * 2 - 1) * a;

export class Fx {
  private bits: Bit[] = [];
  private shapes: Shape[] = [];
  private readonly mesh: THREE.InstancedMesh;
  private readonly light = new THREE.PointLight('#fff', 0, 16, 1.2);
  private lit = 0;
  private rock = 0;
  /** It's only for show, so nobody's hands need to know. */
  quiet = false;
  get shake(): number { return this.rock; }
  /** (Whatever shakes the picture shakes the pad as well) */
  set shake(k: number) { if (k > this.rock + 0.05 && !this.quiet) rumble(k * 0.8); this.rock = k; }
  /** `pale`: it's all white in here, and you can't see light against white. So it's paint instead. */
  constructor(readonly scene: THREE.Scene, private readonly pale = false) {
    this.mesh = new THREE.InstancedMesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ transparent: true, blending: this.blend, depthWrite: false, fog: false }), MAX);
    this.mesh.setColorAt(0, new THREE.Color());
    this.mesh.count = 0; this.mesh.frustumCulled = false; this.mesh.renderOrder = 8;
    scene.add(this.mesh, this.light);
  }
  private get blend(): THREE.Blending { return this.pale ? THREE.NormalBlending : THREE.AdditiveBlending; }
  private hue(c: THREE.ColorRepresentation, glow: number): THREE.Color {
    const k = new THREE.Color(c);
    if (!this.pale) return k.multiplyScalar(glow * (soft() ? 0.55 : 1));
    const h = { h: 0, s: 0, l: 0 }; k.getHSL(h);
    return h.s < 0.12 ? k.setHSL(0.64, 0.42, Math.min(0.5, h.l * 0.62)) : k.setHSL(h.h, Math.min(1, h.s * 1.1), Math.min(h.l, 0.5));
  }
  /** One thing, going somewhere. */
  thing(k: Stuff, at: THREE.Vector3, o: Flying = {}): THREE.Mesh {
    const c = stuff(k), life = o.life ?? 0.6, size = (o.size ?? 1) * DOT, a = at.clone(), v = o.v ?? new THREE.Vector3(), g = o.g ?? 0, [g0, g1] = o.grow ?? [1, 1], w = c.width * size, h = c.height * size;
    const m = new THREE.Mesh(square, new THREE.MeshBasicMaterial({ map: skin(k, () => stuff(k)), color: new THREE.Color(o.tint ?? '#ffffff').multiplyScalar(o.glow ?? 1), transparent: true, depthWrite: false, side: THREE.DoubleSide, fog: false, opacity: o.alpha ?? 1, alphaTest: 0.02 }));
    m.renderOrder = o.z !== undefined && o.z < 0 ? 0 : 9; m.position.copy(at); m.scale.set(0.001, 0.001, 1); this.scene.add(m);
    let down = 0;
    this.shapes.push({ o: m, t: 0, max: life, solid: o.alpha ?? 1, step: (q) => {
      const t = q * life, s = g0 + (g1 - g0) * (1 - (1 - q) ** 2);
      if (o.to) { m.position.lerpVectors(a, o.to, q); m.position.y += Math.sin(q * Math.PI) * (o.arc ?? 0); } else if (!down) { m.position.copy(a).addScaledVector(v, t); m.position.y -= (g * t * t) / 2; if (o.lands && m.position.y < h * 0.4) { m.position.y = h * 0.4; down = t || 1e-3; } }
      m.position.z += o.z ?? 0; if (down && !o.to) m.position.z = a.z + v.z * down + (o.z ?? 0);
      m.rotation.z = (o.turn ?? 0) + (o.spin ?? 0) * (down || t); m.scale.set((o.flip ? -w : w) * s, h * s, 1);
      if (o.fade !== undefined) m.material.opacity = (o.alpha ?? 1) * Math.min(1, (1 - q) / Math.max(0.01, o.fade));
    } });
    if (o.fade !== undefined) this.shapes[this.shapes.length - 1].solid = -1;
    return m;
  }
  /** One thing, for whoever asked for it to look after. */
  prop(k: Stuff, tint = '#ffffff', size = 1): THREE.Mesh { const c = stuff(k), m = new THREE.Mesh(square, new THREE.MeshBasicMaterial({ map: skin(k, () => stuff(k)), color: this.pale ? this.hue(tint, 1) : tint, transparent: true, depthWrite: false, fog: false })); m.renderOrder = 9; m.scale.set(c.width * size * DOT, c.height * size * DOT, 1); this.scene.add(m); return m; }
  /** Lots of something, all going off at once. */
  spray(k: Stuff | readonly Stuff[], at: THREE.Vector3, n: number, o: Flying & { speed?: number; up?: number; wide?: number } = {}): void {
    const of = typeof k === 'string' ? [k] : k;
    for (let i = 0; i < n; i++) { const a = Math.random() * Math.PI * 2, s = (o.speed ?? 4) * (0.5 + Math.random() * 0.6); this.thing(of[i % of.length], at.clone().add(new THREE.Vector3(R(o.wide ?? 0.2), R(o.wide ?? 0.2), R(0.2))), { g: 11, spin: R(12), turn: R(3), ...o, v: new THREE.Vector3(Math.cos(a) * s, Math.sin(a) * s * 0.6 + (o.up ?? 3), R(1)), life: (o.life ?? 0.7) * (0.75 + Math.random() * 0.5), size: (o.size ?? 1) * (0.7 + Math.random() * 0.5) }); }
  }
  /** Smoke, or dust: it's in the way of things. */
  puff(at: THREE.Vector3, c = '#ffffff', n = 5, size = 1, o: Flying & { wide?: number } = {}): void {
    for (let i = 0; i < n; i++) this.thing('puff', at.clone().add(new THREE.Vector3(R(o.wide ?? 0.5), R(0.25), R(0.3))), { v: new THREE.Vector3(R(1.6), 0.5 + Math.random() * 1.2, R(0.5)), turn: Math.floor(Math.random() * 4) * 1.57, life: 0.5 + Math.random() * 0.45, grow: [0.45, 1.25], tint: c, alpha: 0.85, fade: 0.6, ...o, size: size * (0.7 + Math.random() * 0.5) });
  }
  /** On the floor, for a bit. */
  mark(k: Mark, at: THREE.Vector3, r = 1.6, max = 1.5, c = '#ffffff', spin = 0): void {
    const light = k === 'circle' && !this.pale, o = new THREE.Mesh(square, new THREE.MeshBasicMaterial({ map: skin(`mark ${k}`, () => mark(k)), color: light ? this.hue(c, 1.7) : new THREE.Color(c), transparent: true, depthWrite: false, side: THREE.DoubleSide, fog: false, blending: light ? THREE.AdditiveBlending : THREE.NormalBlending, polygonOffset: true, polygonOffsetFactor: -4 }));
    o.rotation.x = -Math.PI / 2; o.position.copy(at); o.position.y += 0.045 + Math.random() * 0.01; o.renderOrder = 1; this.scene.add(o);
    this.shapes.push({ o, t: 0, max, solid: -1, step: (q) => { const s = r * 2 * Math.min(1, 0.25 + q * max * 5); o.scale.set(s, s, 1); o.rotation.z = q * max * spin; o.material.opacity = Math.min(1, (1 - q) / 0.35); } });
  }
  /** What's left in the air when something's been swung: thick in the middle, and gone. */
  arc(at: THREE.Vector3, c: string, turn = 0, size = 1, max = 0.26, flip = false): void {
    for (const [z, col, k] of [[0.45, c, 1.12], [0.5, this.pale ? c : '#ffffff', 0.94]] as const) (this.thing('arc', at, { z, tint: col, size: size * k, turn, spin: (flip ? 1 : -1) * 4.5, life: max, flip, grow: [0.8, 1.1], fade: 0.7, glow: this.pale ? 1 : 1.5 }).material as THREE.Material).depthTest = false;
  }
  bit(p: THREE.Vector3, v: THREE.Vector3, c: THREE.ColorRepresentation, o: Burst = {}): void {
    if (this.bits.length < MAX) this.bits.push({ p: p.clone(), v, c: this.hue(c, o.glow ?? 2), s: (o.size ?? 0.1) * (0.6 + Math.random() * 0.8), life: 0, max: (o.life ?? 0.6) * (0.6 + Math.random() * 0.8), g: o.g ?? 0, drag: o.drag ?? 1.5 });
  }
  burst(at: THREE.Vector3, colours: readonly string[], o: Burst = {}): void {
    const sp = o.speed ?? 4;
    for (let i = 0; i < (o.n ?? 24); i++) {
      const v = new THREE.Vector3(R(), R(), R(0.6)).normalize().multiplyScalar(sp * (0.3 + Math.random() * 0.7));
      v.y += o.up ?? 0;
      this.bit(at.clone().add(new THREE.Vector3(R(o.spread ?? 0.1), R(o.spread ?? 0.1), R(0.1))), v, colours[Math.floor(Math.random() * colours.length)], o);
    }
  }
  flash(at: THREE.Vector3, c: string, k = 60): void { this.light.position.copy(at).add(new THREE.Vector3(0, 0.6, 1)); this.light.color.set(c); this.lit = soft() ? Math.min(k * 0.2, 14) : k; }
  private shape(g: THREE.BufferGeometry, c: string, glow: number, max: number, step: Shape['step']): THREE.Mesh {
    const o = new THREE.Mesh(g, new THREE.MeshBasicMaterial({ color: this.hue(c, glow), transparent: true, blending: this.blend, depthWrite: false, side: THREE.DoubleSide, fog: false }));
    o.renderOrder = 7;
    this.scene.add(o);
    this.shapes.push({ o, t: 0, max, step });
    return o;
  }
  ring(at: THREE.Vector3, c: string, r = 2, max = 0.5, flat = true): void {
    const o = this.shape(new THREE.RingGeometry(0.86, 1, 28), c, 2.4, max, (k, m) => m.scale.setScalar(0.1 + r * (1 - (1 - k) ** 2)));
    if (flat) o.rotation.x = -Math.PI / 2;
    o.position.copy(at); o.position.y += flat ? 0.06 : 0;
  }
  beam(a: THREE.Vector3, b: THREE.Vector3, c: string, w = 0.12, max = 0.22): void {
    const d = b.clone().sub(a), o = this.shape(new THREE.PlaneGeometry(1, 1), c, 3.4, max, (k, m) => { m.scale.y = w * (1 - k); });
    o.position.copy(a).addScaledVector(d, 0.5); o.scale.set(d.length(), w, 1); o.rotation.z = Math.atan2(d.y, Math.hypot(d.x, d.z) * Math.sign(d.x || 1)); if (d.x < 0) o.rotation.z = Math.atan2(-d.y, -d.x);
  }
  bolt(a: THREE.Vector3, b: THREE.Vector3, c: string): void {
    let p = a.clone();
    for (let i = 1; i <= 7; i++) { const q = a.clone().lerp(b, i / 7); if (i < 7) q.add(new THREE.Vector3(R(0.35), R(0.3), 0)); this.beam(p, q, c, 0.11, 0.26); p = q; }
  }
  slash(at: THREE.Vector3, c: string, turn = 0.7, len = 3.2): void {
    const o = this.shape(new THREE.CircleGeometry(1, 4), c, 3.2, 0.24, (k, m) => { m.scale.set(len * 0.5 * Math.min(1, k * 3), 0.11 * (1 - k), 1); });
    o.position.copy(at); o.position.z += 0.4; o.rotation.z = turn;
  }
  /** A box closing on something: how CULL crops. */
  frame(at: THREE.Vector3, c: string, w: number, h: number, max = 0.5): void {
    for (const [x, y, sx, sy] of [[0, 1, 1, 0], [0, -1, 1, 0], [1, 0, 0, 1], [-1, 0, 0, 1]]) {
      const o = this.shape(new THREE.PlaneGeometry(1, 1), c, 2.6, max, (k, m) => { const e = 1.9 - 0.9 * Math.min(1, k * 1.8); m.position.set(at.x + x * w * 0.5 * e, at.y + y * h * 0.5 * e, at.z + 0.5); m.scale.set(sx ? w * e : 0.07, sy ? h * e : 0.07, 1); });
      o.position.copy(at);
    }
  }
  update(dt: number): void {
    const m = new THREE.Matrix4();
    this.bits = this.bits.filter((b) => (b.life += dt) < b.max);
    this.bits.forEach((b, i) => {
      b.v.y -= b.g * dt; b.v.multiplyScalar(Math.max(0, 1 - b.drag * dt)); b.p.addScaledVector(b.v, dt);
      const k = b.life / b.max; let s = b.s * (k > 0.6 ? 0.6 : 1);
      if (this.pale) s *= 1 - k * k;
      m.makeScale(s, s, s).setPosition(b.p);
      this.mesh.setMatrixAt(i, m); this.mesh.setColorAt(i, this.pale ? b.c : b.c.clone().multiplyScalar(1 - k * k));
    });
    this.mesh.count = this.bits.length;
    this.mesh.instanceMatrix.needsUpdate = true; this.mesh.instanceColor!.needsUpdate = true;
    this.shapes = this.shapes.filter((s) => {
      s.t += dt;
      const k = Math.min(1, s.t / s.max);
      s.step(k, s.o); if (s.solid === undefined) s.o.material.opacity = 1 - k * k; else if (s.solid >= 0) s.o.material.opacity = s.solid * Math.min(1, (1 - k) / 0.15);
      if (k < 1) return true;
      s.o.removeFromParent(); if (s.o.geometry !== square) s.o.geometry.dispose(); s.o.material.dispose();
      return false;
    });
    this.lit = Math.max(0, this.lit - this.lit * 6 * dt - dt * 4); this.light.intensity = this.lit;
    this.rock = Math.max(0, this.rock - dt * 1.6);
  }
}
