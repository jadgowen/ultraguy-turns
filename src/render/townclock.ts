// The clock on the roof of RIVET's workshop. She did the works, CULL did the face, and it's only supposed to go up to twelve.
import * as THREE from 'three';
import { STUCK } from '../game/grip';
import { canvas } from '../art/pix';
import { tex } from './sprite';

/** `runs`: all right. `stuck`: at thirteen, with somebody on each hand. `bare`: he's gone off with the minute hand. `mended`: that's a wooden spoon. */
export type Going = 'runs' | 'stuck' | 'bare' | 'mended';
export const R = 2;
export class TownClock {
  readonly o = new THREE.Group();
  private readonly long = new THREE.Group();
  private readonly spoon = new THREE.Group();
  private readonly short = new THREE.Group();
  private readonly bell = new THREE.Group();
  private readonly extra: THREE.Mesh;
  private hour = 0; private minute = 0;
  private from = { hour: 0, minute: 0 }; private to = { hour: 0, minute: 0 }; private k = 1; private ms = 1;
  private ring = 0; private jolt = 0; private out = 0; private was = 0;
  constructor(private going: Going, box: (w: number, h: number, d: number, x: number, y: number, z: number, m: THREE.Material) => THREE.Mesh) {
    const flat = (color: string) => new THREE.MeshLambertMaterial({ color }), put = (w: number, h: number, d: number, x: number, y: number, z: number, c: string, into: THREE.Object3D = this.o) => { const m = box(w, h, d, x, y, z, flat(c)); into.add(m); return m; };
    // What it's all in, which has come up through the roof
    put(4.5, 5.2, 2.2, 0, -0.1, -1.24, '#c89a68'); for (const s of [-1, 1]) put(0.34, 5.3, 2.36, s * 2.2, -0.1, -1.2, '#6a4030');
    put(5.1, 0.3, 2.7, 0, 2.62, -1.2, '#6a4030'); put(4.7, 0.24, 2.4, 0, -2.3, -1.2, '#6a4030');
    // Two little doors, for if anybody's ever got a minute
    for (const s of [-1, 1]) { put(0.56, 0.62, 0.06, s * 1.75, -1.86, -0.12, s < 0 ? '#c84848' : '#4a78b8'); put(0.09, 0.09, 0.08, s * 1.92, -1.9, -0.06, '#f0c050'); }
    // And a bell on the top, under a roof of its own
    for (const s of [-1, 1]) put(0.18, 1.3, 0.18, s * 0.85, 3.4, -1.2, '#6a4030');
    const roof = new THREE.Mesh(new THREE.ConeGeometry(1.7, 1.2, 4).rotateY(Math.PI / 4), flat('#b8662e')); roof.position.set(0, 4.62, -1.2); roof.castShadow = true; this.o.add(roof);
    const gold = new THREE.MeshLambertMaterial({ color: '#f0b848', emissive: '#7a4a10' }), cup = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.5, 0.72, 12), gold); cup.position.y = -0.46; cup.castShadow = true;
    const knob = new THREE.Mesh(new THREE.SphereGeometry(0.14, 8, 6), flat('#8a5a28')); knob.position.y = -0.88; this.bell.add(cup, knob); this.bell.position.set(0, 3.98, -1.2); this.o.add(this.bell);
    // The face
    const [c, q] = canvas(160, 160); q.translate(80, 80);
    const disc = (r: number, s: string) => { q.fillStyle = s; q.beginPath(); q.arc(0, 0, r, 0, 7); q.fill(); };
    disc(79, '#5a3424'); disc(74, '#e0a848'); disc(70, '#fff0cc'); disc(44, '#f4d898'); disc(42, '#fff0cc');
    q.fillStyle = '#43263a'; q.font = 'bold 17px serif'; q.textAlign = 'center'; q.textBaseline = 'middle';
    ['XII', 'I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX', 'X', 'XI'].forEach((s, i) => { const a = i / 12 * 6.2832; q.fillText(s, Math.sin(a) * 56, 1 - Math.cos(a) * 56); });
    for (let i = 0; i < 60; i++) { q.save(); q.rotate((i / 60) * 6.2832); q.fillRect(-1, -70, 2, i % 5 ? 3 : 6); q.restore(); }
    const face = new THREE.Mesh(new THREE.CircleGeometry(R, 40), new THREE.MeshBasicMaterial({ map: tex(c), color: '#f6e6cc' })); this.o.add(face);
    // The one there isn't
    const [xc, x] = canvas(44, 24); x.fillStyle = '#5a1420'; x.fillRect(0, 0, 44, 24); x.fillStyle = '#e8404e'; x.fillRect(2, 2, 40, 20); x.fillStyle = '#fff4dc'; x.font = 'bold 17px serif'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText('XIII', 22, 13);
    this.extra = new THREE.Mesh(new THREE.PlaneGeometry(1.15, 0.62), new THREE.MeshBasicMaterial({ map: tex(xc) })); this.extra.position.set(1.32, 1.55, 0.34); this.extra.rotation.z = -0.3; this.o.add(this.extra);
    const hand = (g: THREE.Group, len: number, wide: number, z: number) => { put(wide, len, 0.1, 0, len / 2 - 0.22, 0, '#3a2030', g); const tip = new THREE.Mesh(new THREE.ConeGeometry(wide * 1.15, 0.36, 4), flat('#3a2030')); tip.position.y = len - 0.1; g.add(tip); g.position.z = z; this.o.add(g); };
    hand(this.long, 1.5, 0.17, 0.2); hand(this.short, 1.05, 0.25, 0.1);
    // (It's got a bit of jam on)
    put(0.15, 1.3, 0.1, 0, 0.4, 0, '#c8905c', this.spoon); const bowl = new THREE.Mesh(new THREE.SphereGeometry(0.27, 12, 8), flat('#d8a470')), jam = new THREE.Mesh(new THREE.SphereGeometry(0.17, 10, 6), flat('#c83a58')); bowl.scale.set(1, 1.35, 0.4); bowl.position.y = 1.28; jam.scale.set(1, 1.2, 0.3); jam.position.set(0, 1.28, 0.08); this.spoon.add(bowl, jam); this.spoon.position.z = 0.2; this.o.add(this.spoon);
    const pin = new THREE.Mesh(new THREE.CylinderGeometry(0.17, 0.17, 0.2, 10).rotateX(Math.PI / 2), gold); pin.position.z = 0.28; this.o.add(pin);
    this.show(going);
  }
  show(going: Going): void {
    this.going = going; this.out = going === 'stuck' ? 1 : 0; this.long.visible = going === 'runs' || going === 'stuck'; this.spoon.visible = going === 'mended'; this.k = 1;
    [this.hour, this.minute] = going === 'stuck' ? [STUCK.hour, STUCK.minute] : [2.55, 5.5]; this.draw();
  }
  /** Puts the hands there, however long it takes. */
  turn(hour: number, minute: number, ms = 0): void { this.from = { hour: this.hour, minute: this.minute }; this.to = { hour, minute }; this.ms = Math.max(1, ms); this.k = 0; }
  strike(k = 1): void { this.ring = k; this.jolt = 0.25 * k; }
  /** Out it comes. */
  thirteen(): void { this.going = 'stuck'; this.jolt = 1; }
  tick(t: number, stopped: boolean): void {
    const dt = Math.min(0.05, Math.max(0, t - this.was)); this.was = t;
    if (this.k < 1) { this.k = Math.min(1, this.k + dt * 1000 / this.ms); const e = this.k < 0.5 ? 2 * this.k * this.k : 1 - (2 - 2 * this.k) ** 2 / 2; this.hour = this.from.hour + (this.to.hour - this.from.hour) * e; this.minute = this.from.minute + (this.to.minute - this.from.minute) * e; }
    else if (this.going !== 'stuck' && !stopped) { this.minute += dt * 0.012; this.hour += dt * 0.001; }
    this.ring = Math.max(0, this.ring - dt * 0.7); this.jolt = Math.max(0, this.jolt - dt * 1.3);
    if (this.going === 'stuck' && this.out < 1) this.out = Math.min(1, this.out + dt * 3.2);
    this.bell.rotation.z = Math.sin(t * 9) * this.ring * 0.7; this.draw(t);
  }
  private draw(t = 0): void {
    // (Stuck, it's still trying)
    const pull = this.going === 'stuck' && this.k >= 1 ? Math.max(0, Math.sin(t * 2.3)) * Math.sin(t * 34) * 0.018 : 0, s = this.out, pop = s <= 0 ? 0 : 1 + Math.sin(s * Math.PI) * 0.7;
    this.long.rotation.z = this.spoon.rotation.z = -this.minute + pull; this.short.rotation.z = -this.hour - pull;
    this.o.rotation.z = Math.sin(t * 40) * this.jolt * 0.012; this.extra.visible = s > 0; this.extra.scale.setScalar(Math.max(0.01, pop));
  }
}
