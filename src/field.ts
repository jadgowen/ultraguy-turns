// Walking about: you, PIP at your shoulder, and whoever and whatever's there. (The others are with you. They'd only be in the way:
// from up here, a line of people behind you is a line of people in front of you.)
import * as THREE from 'three';
import type { Sheet } from './art/pix';
import type { HeroId } from './game/data';
import type { GameMap, Npc } from './game/maps';
import type { Game } from './game/party';
import { held, stick } from './input';
import { noise } from './sound';
import { Sprite } from './render/sprite';
import { World } from './render/world';
import { el } from './ui/ui';

const SPEED = 5.2, PITCH = 0.6, DIST = 19.5;
export type Near = { kind: 'npc'; npc: Npc } | { kind: 'thing'; id: string; what: string };

export class Field {
  readonly world: World;
  readonly cam = new THREE.PerspectiveCamera(27, 1, 1, 90);
  readonly party: Sprite[] = [];
  readonly npcs = new Map<string, { n: Npc; s: Sprite; x: number; z: number; tx: number; tz: number; wait: number }>();
  pos: THREE.Vector3;
  private face: 's' | 'n' | 'e' | 'w' = 's';
  private pip = new THREE.Vector3();
  private stepT = 0;
  private toFight = 0;
  private readonly look = new THREE.Vector3();
  private readonly prompt = el('prompt');
  private blink = 0;
  /** Off while people are talking. */
  free = true;
  near: Near | null = null;

  constructor(readonly map: GameMap, readonly g: Game, private art: (id: string) => Sheet, private on: { fight(kind: 'near' | 'deep'): void; exit(to: string, x: number, z: number, face: 's' | 'n'): void }, face: 's' | 'n' = 'n') {
    this.world = new World(map, 1 / Math.cos(PITCH));
    this.pos = new THREE.Vector3(g.x, map.height(g.x, g.z), g.z);
    this.face = face;
    this.gather();
    for (const n of map.npcs) {
      if ((n.id === 'cull' && g.flags.cull) || (n.id === 'turnstile' && g.flags.gate)) continue;
      const s = new Sprite(art(n.who), this.world.stand);
      s.fx.uRim.value.set(this.world.rim);
      s.set(n.who === 'turnstile' ? 'idle0' : n.face === 'w' ? 'e0' : `${n.face ?? 's'}0`, n.face === 'w');
      s.pos.set(n.x, map.height(n.x, n.z), n.z);
      this.world.scene.add(s.root);
      this.npcs.set(n.id, { n, s, x: n.x, z: n.z, tx: n.x, tz: n.z, wait: 2 });
    }
    for (const [id, s] of this.world.sprites) if (g.flags[id]) s.set('chest1');
    this.look.copy(this.pos);
    this.reset();
  }
  /** Whoever you can see of you. */
  gather(): void {
    for (const s of this.party) s.dispose();
    this.party.length = 0;
    for (const id of ['ultraguy', 'pip']) { const s = new Sprite(this.art(id), this.world.stand); s.fx.uRim.value.set(this.world.rim); this.world.scene.add(s.root); this.party.push(s); }
    this.pip.copy(this.pos).add(new THREE.Vector3(-0.9, 0, 0));
    this.line(false);
  }
  /** How far till something jumps out. */
  reset(): void { this.toFight = 13 + Math.random() * 17; }

  private free_(x: number, z: number): boolean {
    const r = 0.3, y = this.map.height(this.pos.x, this.pos.z);
    for (const [a, b] of [[-r, -r * 0.6], [r, -r * 0.6], [-r, r * 0.6], [r, r * 0.6]]) { const c = this.map.at(x + a, z + b); if (!c || c.solid || Math.abs(this.map.height(x + a, z + b) - y) > 0.42) return false; }
    for (const n of this.npcs.values()) { const wide = n.n.who === 'turnstile' ? 2.6 : 0.75, now = Math.hypot(n.x - this.pos.x, n.z - this.pos.z), then = Math.hypot(n.x - x, n.z - z); if (then < wide && then < now) return false; }
    return true;
  }

  update(dt: number, moving = true): void {
    let x = stick.x || (held.has('right') ? 1 : 0) - (held.has('left') ? 1 : 0), z = stick.y || (held.has('down') ? 1 : 0) - (held.has('up') ? 1 : 0);
    if (!this.free || !moving) x = z = 0;
    const l = Math.hypot(x, z), going = l > 0.1;
    if (going) {
      const k = (SPEED * dt * Math.min(1, l)) / l, dx = x * k, dz = z * k, ox = this.pos.x, oz = this.pos.z;
      this.face = Math.abs(x) > Math.abs(z) * 1.05 ? (x > 0 ? 'e' : 'w') : z > 0 ? 's' : 'n';
      if (this.free_(this.pos.x + dx, this.pos.z)) this.pos.x += dx;
      if (this.free_(this.pos.x, this.pos.z + dz)) this.pos.z += dz;
      const d = Math.hypot(this.pos.x - ox, this.pos.z - oz);
      this.stepT += d;
      const kind = this.map.danger(this.pos.x, this.pos.z);
      if (kind && (this.toFight -= d) < 0) { this.reset(); this.on.fight(kind); }
      for (const e of this.map.exits) if (this.pos.x >= e.x0 && this.pos.x <= e.x1 && this.pos.z >= e.z0 && this.pos.z <= e.z1 && this.free) { this.free = false; this.on.exit(e.to, e.x, e.z, e.face); break; }
    }
    this.pos.y = this.map.height(this.pos.x, this.pos.z);
    this.line(going);
    this.people(dt);
    this.find();
    // The camera, keeping off the edges of the world
    const m = this.map, tx = Math.max(10.5, Math.min(m.w - 10.5, this.pos.x)), tz = Math.max(4, Math.min(m.h - 4.2, this.pos.z)), k = 1 - Math.exp(-dt * 6);
    this.look.x += (tx - this.look.x) * k; this.look.y += (this.pos.y - this.look.y) * k; this.look.z += (tz - this.look.z) * k;
    this.aim();
    this.world.update(dt, this.look, this.cam, this.pos);
    this.point();
  }
  snap(): void { this.look.set(Math.max(10.5, Math.min(this.map.w - 10.5, this.pos.x)), this.pos.y, Math.max(4, Math.min(this.map.h - 4.2, this.pos.z))); this.aim(); }
  private aim(): void {
    // Narrow screens stand further back
    const d = DIST * Math.max(1, Math.min(1.5, 1.35 / this.cam.aspect));
    this.cam.position.set(this.look.x, this.look.y + 0.9 + Math.sin(PITCH) * d, this.look.z + Math.cos(PITCH) * d);
    this.cam.lookAt(this.look.x, this.look.y + 0.9, this.look.z);
    this.cam.updateMatrixWorld();
  }
  get focus(): number { return DIST * Math.max(1, Math.min(1.5, 1.35 / this.cam.aspect)); }

  private line(going: boolean): void {
    this.blink += 1 / 60;
    const [you, pip] = this.party, f = this.face, look = (w: typeof f) => (w === 'w' ? 'e' : w);
    you.set(!going && f === 's' && this.blink % 4 < 0.12 ? 'blink' : `${look(f)}${going ? Math.floor(this.stepT / 0.42) % 4 : 0}`, f === 'w');
    you.pos.copy(this.pos);
    // It hangs back a bit, and catches up
    const to = new THREE.Vector3(this.pos.x + (f === 'e' ? -0.95 : f === 'w' ? 0.95 : f === 'n' ? 0.95 : -0.95), this.pos.y, this.pos.z + (f === 'n' ? 0.05 : -0.1));
    if (this.pip.distanceTo(to) > 6) this.pip.copy(to);
    this.pip.lerp(to, 0.075);
    pip.pos.copy(this.pip); pip.pos.y = Math.max(this.pip.y, this.map.height(this.pip.x, this.pip.z), this.pos.y);
    pip.set(`${look(f)}${Math.floor(this.blink * 6) % 4}`, f === 'w');
    pip.mesh.position.y = 0.95 + Math.sin(this.blink * 3) * 0.1;
  }
  private people(dt: number): void {
    for (const p of this.npcs.values()) {
      if (p.n.who === 'turnstile') { p.s.set(Math.sin(this.blink * 2) > 0 ? 'idle0' : 'idle1'); continue; }
      if (!p.n.wander || !this.free) continue;
      const dx = p.tx - p.x, dz = p.tz - p.z, d = Math.hypot(dx, dz);
      if (d < 0.05) { p.s.set('s0', false); if ((p.wait -= dt) < 0) { p.wait = 1.5 + Math.random() * 3; const x = p.n.x + (Math.random() * 2 - 1) * 1.6, z = p.n.z + (Math.random() * 2 - 1) * 0.8; if (this.map.at(x, z) && !this.map.at(x, z)!.solid) { p.tx = x; p.tz = z; } } continue; }
      const k = Math.min(1, (1.6 * dt) / d), x = p.x + dx * k, z = p.z + dz * k;
      if (Math.hypot(x - this.pos.x, z - this.pos.z) < 0.9) continue;
      p.x = x; p.z = z;
      const side = Math.abs(dx) > Math.abs(dz), step = Math.floor(this.blink * 6) % 4;
      p.s.set(`${side ? 'e' : dz > 0 ? 's' : 'n'}${step}`, side && dx < 0);
      p.s.pos.set(x, this.map.height(x, z), z);
    }
  }
  /** Turns to look at you. */
  turn(id: string): void {
    const p = this.npcs.get(id);
    if (!p || p.n.who === 'turnstile') return;
    const dx = this.pos.x - p.x, dz = this.pos.z - p.z, side = Math.abs(dx) > Math.abs(dz);
    p.s.set(`${side ? 'e' : dz > 0 ? 's' : 'n'}0`, side && dx < 0);
  }
  private find(): void {
    const d = { s: [0, 1], n: [0, -1], e: [1, 0], w: [-1, 0] }[this.face], x = this.pos.x + d[0] * 0.8, z = this.pos.z + d[1] * 0.8;
    let best = 1.35;
    this.near = null;
    for (const p of this.npcs.values()) { const q = Math.hypot(p.x - x, p.z - z) - (p.n.who === 'turnstile' ? 2.2 : p.n.who === 'dot' ? 1.2 : 0); if (q < best) { best = q; this.near = { kind: 'npc', npc: p.n }; } }
    for (const t of this.map.things) if (t.id && t.kind !== 'stall' && !(t.kind === 'chest' && this.g.flags[t.id])) { const q = Math.hypot(t.x + 0.5 - x, t.z + 0.5 - z); if (q < best) { best = q; this.near = { kind: 'thing', id: t.id, what: t.kind }; } }
  }
  private point(): void {
    const n = this.near, show = !!n && this.free;
    this.prompt.style.display = show ? '' : 'none';
    if (!show) return;
    const at = n.kind === 'npc' ? this.npcs.get(n.npc.id)!.s : this.world.sprites.get(n.id)!, v = at.pos.clone();
    v.y += at.height * (n.kind === 'npc' ? 1 : 0.8) + 0.25; v.project(this.cam);
    this.prompt.style.left = `${(v.x * 0.5 + 0.5) * innerWidth}px`; this.prompt.style.top = `${(0.5 - v.y * 0.5) * innerHeight}px`;
    this.prompt.innerHTML = `<i>●</i> ${n.kind === 'npc' ? 'TALK' : n.what === 'chest' ? 'OPEN' : n.what === 'fire' ? 'SIT' : 'READ'}`;
  }
  open(id: string): void { this.world.sprites.get(id)?.set('chest1'); noise('door', 1.5); }
  hide(): void { this.prompt.style.display = 'none'; }
  leave(id: string): void { this.npcs.get(id)?.s.dispose(); this.npcs.delete(id); }
  has(id: HeroId): boolean { return this.g.party.some((m) => m.id === id); }
  keep(): void { this.g.map = this.map.id; this.g.x = this.pos.x; this.g.z = this.pos.z; }
  dispose(): void { this.prompt.remove(); for (const s of this.party) s.dispose(); for (const n of this.npcs.values()) n.s.dispose(); for (const s of this.world.sprites.values()) s.dispose(); this.world.dispose(); }
}
