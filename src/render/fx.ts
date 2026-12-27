// Sparks, rings, beams and flashes. Everything's little square pixels, brighter than white where it counts.
import * as THREE from 'three';
import { rumble } from '../rumble';
import { soft } from '../prefs';

interface Bit { p: THREE.Vector3; v: THREE.Vector3; c: THREE.Color; s: number; life: number; max: number; g: number; drag: number }
interface Shape { o: THREE.Mesh<THREE.BufferGeometry, THREE.MeshBasicMaterial>; t: number; max: number; step(k: number, o: THREE.Mesh): void }
export interface Burst { n?: number; speed?: number; up?: number; g?: number; life?: number; size?: number; spread?: number; drag?: number; glow?: number }
const MAX = 1400;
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
  constructor(readonly scene: THREE.Scene) {
    this.mesh = new THREE.InstancedMesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, fog: false }), MAX);
    this.mesh.setColorAt(0, new THREE.Color());
    this.mesh.count = 0; this.mesh.frustumCulled = false; this.mesh.renderOrder = 8;
    scene.add(this.mesh, this.light);
  }
  bit(p: THREE.Vector3, v: THREE.Vector3, c: THREE.ColorRepresentation, o: Burst = {}): void {
    if (this.bits.length < MAX) this.bits.push({ p: p.clone(), v, c: new THREE.Color(c).multiplyScalar((o.glow ?? 2) * (soft() ? 0.55 : 1)), s: (o.size ?? 0.1) * (0.6 + Math.random() * 0.8), life: 0, max: (o.life ?? 0.6) * (0.6 + Math.random() * 0.8), g: o.g ?? 0, drag: o.drag ?? 1.5 });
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
    const o = new THREE.Mesh(g, new THREE.MeshBasicMaterial({ color: new THREE.Color(c).multiplyScalar(glow * (soft() ? 0.5 : 1)), transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide, fog: false }));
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
      const k = b.life / b.max, s = b.s * (k > 0.6 ? 0.6 : 1);
      m.makeScale(s, s, s).setPosition(b.p);
      this.mesh.setMatrixAt(i, m); this.mesh.setColorAt(i, b.c.clone().multiplyScalar(1 - k * k));
    });
    this.mesh.count = this.bits.length;
    this.mesh.instanceMatrix.needsUpdate = true; this.mesh.instanceColor!.needsUpdate = true;
    this.shapes = this.shapes.filter((s) => {
      s.t += dt;
      const k = Math.min(1, s.t / s.max);
      s.step(k, s.o); s.o.material.opacity = 1 - k * k;
      if (k < 1) return true;
      s.o.removeFromParent(); s.o.geometry.dispose(); s.o.material.dispose();
      return false;
    });
    this.lit = Math.max(0, this.lit - this.lit * 6 * dt - dt * 4); this.light.intensity = this.lit;
    this.rock = Math.max(0, this.rock - dt * 1.6);
  }
}
