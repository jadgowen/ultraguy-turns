// Walking about: you, PIP at your shoulder, and whoever and whatever's there. (The others are with you. They'd only be in the way:
// from up here, a line of people behind you is a line of people in front of you.)
import * as THREE from 'three';
import { shaky } from './prefs';
import { rumble } from './rumble';
import { ACTS, type Act, type Sheet } from './art/pix';
import type { Mood } from './art/moods';
import type { PackId } from './game/data';
import { BIG, HAD, HOLD_AT, inStile, nearest, type GameMap, type Near, type Npc } from './game/maps';
import { FACE } from './game/grip';
import type { Game } from './game/party';
import { held as holds, holder, PUZZLES, gone, isOn } from './game/puzzles';
import { held, stick } from './input';
import { noise } from './sound';
import { Sprite } from './render/sprite';
import { World } from './render/world';
import { key } from './ui/keys';
import { el, sleep } from './ui/ui';

const SPEED = 5.2, PITCH = 0.6, DIST = 19.5;
export type Way = 's' | 'n' | 'e' | 'w';

interface Someone { n: Npc; s: Sprite; x: number; z: number; tx: number; tz: number; wait: number; busy: boolean }
/** The look of somebody who's stopped. */
const STOPPED = new THREE.Vector4(0.1, 0.16, 0.3, 0.42);

export class Field {
  readonly world: World;
  readonly cam = new THREE.PerspectiveCamera(27, 1, 1, 90);
  readonly party: Sprite[] = [];
  readonly npcs = new Map<string, Someone>();
  /** Whoever's only here for a scene. */
  private readonly extras = new Map<string, Someone>();
  /** The camera's looking at this instead. */
  shot: { x: number; z: number; near: number; up?: number } | null = null;
  private close = 1;
  private rock = 0;
  get shake(): number { return this.rock; }
  set shake(k: number) { if (k > this.rock + 0.05) rumble(k * 0.8); this.rock = k; }
  /** Everything's stopped. */
  still = false;
  /** PIP goes where a scene says, rather than following. */
  loose = false;
  pos: THREE.Vector3;
  face: Way = 's';
  private pip = new THREE.Vector3();
  private pipFace: Way = 's';
  private stepping: number | null = null;
  private stepT = 0;
  private toFight = 0;
  private readonly look = new THREE.Vector3();
  private readonly prompt = el('prompt');
  private blink = 0;
  /** Off while people are talking. */
  free = true;
  near: Near | null = null;

  constructor(readonly map: GameMap, readonly g: Game, private art: (id: string) => Sheet, private on: { fight(kind: PackId): void; exit(to: string, x: number, z: number, face: 's' | 'n'): void; /** Something's been pushed. */ moved?(): void }, face: 's' | 'n' = 'n') {
    this.world = new World(map, 1 / Math.cos(PITCH), g.flags);
    this.pos = new THREE.Vector3(g.x, map.height(g.x, g.z), g.z);
    this.face = face;
    this.gather();
    this.still = !!map.still?.(g.flags);
    for (const n of map.npcs) if (!n.when || n.when(g.flags)) this.npcs.set(n.id, this.make(n));
    for (const t of map.things) if (t.kind === 'chest' && g.flags[t.id!]) this.world.sprites.get(t.id!)?.set('chest1');
    for (const t of map.things) {
      if (t.kind === 'switch' || t.kind === 'drawer') this.world.flip(t.id!, isOn(g.flags, t.id!));
      if (t.kind === 'roller') void this.world.roll(t.id!, gone(g.flags, t.until!), 0);
      if (t.kind === 'stile') void this.world.face(t, g.flags, 0);
      if (t.kind === 'block' && (!t.when || t.when(g.flags))) this.blocks.set(t.id!, { x: t.x, z: t.z, x0: t.x, z0: t.z });
    }
    this.lines();
    for (const s of holds(g.flags)) if (map.things.some((t) => t.id === s)) this.holding(s, holder(g.flags, s));
    // All done: they're where they ought to be
    for (const p of PUZZLES) if (p.map === map.id && p.how === 'pads' && g.flags[p.id] && this.blocks.size) { const at = [...this.blocks]; p.of.forEach((id, i) => { const t = map.things.find((x) => x.id === id)!, [b, o] = at[i]; o.x = t.x; o.z = t.z; this.world.shift(b, t.x - o.x0, t.z - o.z0); }); }
    this.look.copy(this.pos);
    this.reset();
  }
  private make(n: Npc): Someone {
    const s = new Sprite(this.art(n.who), this.world.stand);
    s.fx.uRim.value.set(this.world.rim);
    s.set(n.act ?? this.stood(s, n.face ?? 's'), n.face === 'w');
    s.pos.set(n.x, this.map.height(n.x, n.z), n.z);
    s.mesh.position.y = n.up ?? 0; if ((n.up ?? 0) > 2) this.hang(s, n.x);
    if (n.size) s.size(n.size);
    if (this.still && !this.up(n)) s.fx.uFlash.value.copy(STOPPED);
    this.world.scene.add(s.root);
    return { n, s, x: n.x, z: n.z, tx: n.x, tz: n.z, wait: 2, busy: false };
  }
  /** Whether they're still going, when nothing else is. */
  private up(n: Npc): boolean { if (HAD(this.g.flags) && !n.id.endsWith('6') && this.map.npcs.includes(n)) return false; return typeof n.awake === 'function' ? n.awake(this.g.flags) : !!n.awake; }
  /** (Foes only face one way) */
  private stood(s: Sprite, w: Way): string { return 's0' in s.sheet.names ? `${w === 'w' ? 'e' : w}0` : 'idle0'; }

  // Acting -------------------------------------------------------------------------------------------------------------------
  /** What they're in the middle of: see ACTS in pix.ts. It lasts till they walk off, turn round, or the scene's over. */
  private readonly acts = new Map<string, { what: Act; flip: boolean; t0: number; ms: number; was: string; wasFlip: boolean }>();
  act(id: string, what: Act | null, ms = Infinity): void {
    const s = this.who(id), now = this.acts.get(id);
    if (now) { this.acts.delete(id); if (s && !what) s.set(now.was, now.wasFlip); }
    if (s && what && what in s.sheet.names) this.acts.set(id, { what, flip: ACTS[what].dir === 'e' && (what === 'point' && this.shot && Math.abs(this.shot.x - s.pos.x) > 1 ? this.shot.x < s.pos.x : this.faces(id, s)), t0: performance.now(), ms, was: now?.was ?? s.frame, wasFlip: now?.wasFlip ?? s.flip });
  }
  /** Whether that's to the left. */
  private faces(id: string, s: Sprite): boolean { return id === 'ultraguy' ? this.face === 'w' : id === 'pip' && this.party[1] ? this.pipFace === 'w' : s.flip; }
  /** A little jump, or a shiver, when they say something. */
  private readonly jolts = new Map<Sprite, { mood?: Mood; t0: number }>();
  speaks(who: string, mood?: Mood, act?: Act): void {
    const id = who === 'pipstill' ? 'pip' : who, s = this.who(id) ?? [...this.extras.values(), ...this.npcs.values()].find((p) => (p.n.who === id || p.n.who.startsWith(`${id}_`)) && (!this.still || this.up(p.n)))?.s;
    if (!s || !s.blob.visible) return;
    this.jolts.set(s, { mood, t0: performance.now() });
    // (Nobody talks to the back of the stage: they turn side on, so you can see their face)
    if (this.who(id) === s && !this.free && /^n\d$/.test(s.frame) && !this.acts.has(id)) { const mid = this.shot && Math.abs(this.shot.x - s.pos.x) > 0.3 ? this.shot.x : id === 'ultraguy' ? s.pos.x + 1 : this.pos.x + 0.01; this.turnTo(id, mid > s.pos.x ? 'e' : 'w'); }
    const key = this.who(id) === s ? id : null, at = key && this.acts.get(key);
    if (key && at && at.ms < Infinity) this.act(key, null);
    if (key && act) { this.act(key, act, 60000); return; }
    // (If they're stood there doing nothing, and you can see their face)
    if (key && !this.acts.has(key) && /^([se]|idle)\d$/.test(s.frame) && !this.free) { if (mood === 'shock') this.act(key, 'gasp', 650); else if (mood === 'sad') this.act(key, 'slump', 1500); }
  }
  /** Black along the top and the bottom, when it matters. */
  wide(on: boolean): void { document.body.classList.toggle('wide', on); }
  private acting(): void {
    const now = performance.now();
    if (this.free) this.wide(false);
    if (this.free && this.acts.size) for (const id of [...this.acts.keys()]) this.act(id, null);
    for (const [id, a] of this.acts) { const s = this.who(id), t = now - a.t0; if (!s) this.acts.delete(id); else if (t > a.ms) this.act(id, null); else s.set(a.what === 'laugh' && Math.floor(t / 150) % 2 ? 'laugh2' : a.what, a.flip); }
    for (const [s, j] of this.jolts) {
      const t = (now - j.t0) / 1000, hop = (at: number, long: number, up: number) => (t > at && t < at + long ? Math.sin(((t - at) / long) * Math.PI) * up : 0), m = j.mood, h = s.hold;
      h.position.y = m === 'shock' ? hop(0, 0.26, 0.34) : m === 'glad' ? hop(0, 0.18, 0.15) + hop(0.2, 0.18, 0.1) : m === 'cross' ? hop(0, 0.14, 0.09) : m === 'sad' ? 0 : hop(0, 0.16, 0.07);
      h.position.x = (m === 'cross' && t < 0.35 ? Math.sin(t * 70) * 0.04 : m === 'worried' && t < 0.5 ? Math.sin(t * 55) * 0.018 : 0) * shaky();
      h.scale.y = m === 'sad' ? 1 - 0.06 * Math.min(1, t * 3) * Math.max(0, Math.min(1, (2.2 - t) * 2)) : m === 'shock' ? 1 + hop(0, 0.2, 0.1) : 1;
      if (t > 2.3) { h.position.set(0, 0, 0); h.scale.y = 1; this.jolts.delete(s); }
    }
  }

  // For scenes ----------------------------------------------------------------------------------------------------------------
  who(id: string): Sprite | null { return id === 'ultraguy' ? this.party[0] : id === 'pip' && this.party[1] ? this.party[1] : (this.extras.get(id) ?? this.npcs.get(id))?.s ?? null; }
  add(id: string, who: string, x: number, z: number, way: Way): void { this.leave(id); this.extras.set(id, this.make({ who: who as Npc['who'], id, x, z, face: way, awake: true })); }
  /** Hanging on to the clock: whichever side they're on, they're leaning back off it. */
  private hang(s: Sprite, x: number): void { const r = x > FACE.x; s.set('cast', r); s.mesh.rotation.z = r ? -0.2 : 0.2; s.blob.visible = false; }
  /** Up onto something, or down off it. */
  async leap(id: string, x: number, z: number, up: number, ms = 620, over = 1.4): Promise<void> {
    const s = this.who(id), [x0, z0] = this.where(id), t0 = performance.now(), y0 = s?.mesh.position.y ?? 0;
    if (!s) return;
    this.turnTo(id, x > x0 ? 'e' : 'w'); s.blob.visible = up < 1;
    for (;;) { const k = Math.min(1, (performance.now() - t0) / ms); this.put(id, x0 + (x - x0) * k, z0 + (z - z0) * k); s.mesh.position.y = y0 + (up - y0) * k + Math.sin(k * Math.PI) * over; if (k >= 1) break; await sleep(12); }
    if (up > 2) this.hang(s, x);
  }
  /** Up in the air, and down where they were. */
  async hop(id: string, up = 0.6, ms = 380): Promise<void> {
    const s = this.who(id), t0 = performance.now();
    if (!s) return;
    for (;;) { const k = Math.min(1, (performance.now() - t0) / ms); s.hold.position.y = Math.sin(k * Math.PI) * up; if (k >= 1) break; await sleep(12); }
  }
  /** Knocked back, still looking at whatever did it. */
  async fling(id: string, dx: number, dz: number, ms = 460, over = 0.9): Promise<void> {
    const s = this.who(id), [x0, z0] = this.where(id), [x1, z1] = this.near_(x0 + dx, z0 + dz), t0 = performance.now();
    if (!s) return;
    this.act(id, 'gasp', ms + 500);
    for (;;) { const k = Math.min(1, (performance.now() - t0) / ms), e = 1 - (1 - k) ** 2; this.put(id, x0 + (x1 - x0) * e, z0 + (z1 - z0) * e); s.hold.position.y = Math.sin(k * Math.PI) * over; if (k >= 1) break; await sleep(12); }
  }
  /** Whoever a scene's brought on, they live here now: you can go and talk to them. */
  stay(id: string): void { const n = this.map.npcs.find((o) => o.id === id); this.leave(id); if (n) this.npcs.set(id, this.make(n)); }
  put(id: string, x: number, z: number): void {
    if (id === 'ultraguy') { this.pos.set(x, this.map.height(x, z), z); return; }
    if (id === 'pip' && this.party[1]) { this.pip.set(x, this.map.height(x, z), z); return; }
    const p = this.extras.get(id) ?? this.npcs.get(id);
    if (p) { p.x = p.tx = x; p.z = p.tz = z; p.s.pos.set(x, this.map.height(x, z), z); }
  }
  /** Where somebody is. */
  spot(id: string): [number, number] { return this.where(id); }
  private where(id: string): [number, number] { if (id === 'ultraguy') return [this.pos.x, this.pos.z]; if (id === 'pip' && this.party[1]) return [this.pip.x, this.pip.z]; const p = this.extras.get(id) ?? this.npcs.get(id); return p ? [p.x, p.z] : [this.pos.x, this.pos.z]; }
  turnTo(id: string, w: Way): void {
    this.acts.delete(id);
    if (id === 'ultraguy') { this.face = w; return; }
    if (id === 'pip' && this.party[1]) { this.pipFace = w; return; }
    const s = this.who(id);
    s?.set(this.stood(s, w), w === 'w');
  }
  /** Somebody's stood by that, keeping hold of it. Or they aren't, now. */
  holding(sw: string, who?: string): void { const t = this.map.things.find((x) => x.id === sw)!; if (who) this.add(`hold_${sw}`, who, t.x + HOLD_AT[0], t.z + HOLD_AT[1], 'w'); else this.leave(`hold_${sw}`); }
  /** In a straight line, whatever's in the way. */
  async walk(id: string, x: number, z: number, speed: number): Promise<void> {
    const s = this.who(id), [x0, z0] = this.where(id), d = Math.hypot(x - x0, z - z0), t0 = performance.now(), p = this.extras.get(id) ?? this.npcs.get(id);
    if (!s || d < 0.03) return;
    if (p) p.busy = true;
    const w: Way = Math.abs(x - x0) > Math.abs(z - z0) ? (x > x0 ? 'e' : 'w') : z > z0 ? 's' : 'n';
    this.turnTo(id, w);
    for (;;) {
      const k = Math.min(1, ((performance.now() - t0) / 1000) * speed / d), step = Math.floor((k * d) / 0.42) % 4;
      this.put(id, x0 + (x - x0) * k, z0 + (z - z0) * k);
      if (id === 'ultraguy') this.stepping = k < 1 ? step : 0; else if (id !== 'pip' && 's0' in s.sheet.names) s.set(`${w === 'w' ? 'e' : w}${k < 1 ? step : 0}`, w === 'w');
      if (k >= 1) break;
      await sleep(12);
    }
    if (p) p.busy = false;
  }
  /** Somewhere to stand, near there: not in a wall. */
  near_(x: number, z: number): [number, number] { const c = this.map.at(x, z); return c && !c.solid && Math.abs(this.map.height(x, z) - this.pos.y) < 0.6 ? [x, z] : [this.pos.x + (x - this.pos.x) * 0.45, this.pos.z + (z - this.pos.z) * 0.45]; }
  async emote(id: string, what: string, ms: number): Promise<void> { const b = { id, e: el('emote', what) }; this.bubbles.add(b); this.float(); await sleep(ms); b.e.remove(); this.bubbles.delete(b); }
  private readonly bubbles = new Set<{ id: string; e: HTMLElement }>();
  private float(): void { for (const b of this.bubbles) { const s = this.who(b.id); if (!s) continue; const v = s.pos.clone(); v.y += s.height + s.mesh.position.y + 0.15; v.project(this.cam); b.e.style.left = `${(v.x * 0.5 + 0.5) * innerWidth}px`; b.e.style.top = `${(0.5 - v.y * 0.5) * innerHeight}px`; } }
  async fadeOut(id: string, ms = 1300): Promise<void> { const s = this.who(id), t0 = performance.now(); if (!s) return; s.blob.visible = false; for (;;) { const k = (performance.now() - t0) / ms; if (k >= 1) break; s.fx.uGone.value = k; await sleep(16); } this.leave(id); }
  /** Somebody gets their go, or it's over. */
  thaw(id: string, on: boolean): void { const s = this.who(id); if (s) { if (on) s.fx.uFlash.value.w = 0; else s.fx.uFlash.value.copy(STOPPED); } }
  /** Everything starts again. */
  wake(): void { this.still = false; for (const p of this.npcs.values()) p.s.fx.uFlash.value.w = 0; }

  /** Whoever you can see of you. */
  gather(): void {
    for (const s of this.party) s.dispose();
    this.party.length = 0;
    for (const id of this.g.party.some((m) => m.id === 'pip') ? ['ultraguy', 'pip'] : ['ultraguy']) { const s = new Sprite(this.art(id), this.world.stand); s.fx.uRim.value.set(this.world.rim); this.world.scene.add(s.root); this.party.push(s); }
    this.pip.copy(this.pos).add(new THREE.Vector3(-0.9, 0, 0));
    this.line(false);
  }
  /** How far till something jumps out. */
  reset(): void { this.toFight = (13 + Math.random() * 17) * (this.map.calm ?? 1); }

  private free_(x: number, z: number): boolean {
    const r = 0.3, y = this.map.height(this.pos.x, this.pos.z);
    for (const [a, b] of [[-r, -r * 0.6], [r, -r * 0.6], [-r, r * 0.6], [r, r * 0.6]]) { const c = this.map.at(x + a, z + b); if (!c || c.solid || this.map.barred?.(this.pos.x + a, this.pos.z + b, x + a, z + b, this.g.flags) || this.map.shut?.(x + a, z + b, this.g.flags) || this.blockAt(x + a, z + b) || Math.abs(this.map.height(x + a, z + b) - y) > 0.42) return false; }
    for (const n of this.npcs.values()) { if ((n.n.up ?? 0) > 2) continue; const wide = n.n.who in BIG ? 2.6 : 0.75, now = Math.hypot(n.x - this.pos.x, n.z - this.pos.z), then = Math.hypot(n.x - x, n.z - z); if (then < wide && then < now) return false; }
    return true;
  }

  /** Left somewhere he can't move from (by a scene, or an old save): over to the nearest bit he can. */
  private unstick(): void {
    const { x, z } = this.pos, d = 0.08;
    if ([[0, 0], [d, 0], [-d, 0], [0, d], [0, -d]].some(([a, b]) => this.free_(x + a, z + b))) return;
    for (let r = 0.1; r < 3; r += 0.1) for (let i = 0; i < 16; i++) { const u = x + Math.sin((i / 8) * Math.PI) * r, v = z + Math.cos((i / 8) * Math.PI) * r; if (this.free_(u, v)) { this.pos.x = u; this.pos.z = v; return; } }
  }

  // Things you can lean on till they move ---------------------------------------------------------------------------------------
  /** Where each of them's got to. (Come back in, and they're where they were; unless you'd finished) */
  readonly blocks = new Map<string, { x: number; z: number; x0: number; z0: number }>();
  private lean = 0;
  /** The turnstile he's in the middle of. */
  private through?: string;
  private blockAt(x: number, z: number, but?: string): string | null { for (const [id, b] of this.blocks) if (id !== but && Math.floor(x) === b.x && Math.floor(z) === b.z) return id; return null; }
  /** Whatever's been joined up so far. */
  lines(): void {
    for (const p of PUZZLES) if (p.line && p.map === this.map.id) { const at = p.of.filter((s) => isOn(this.g.flags, s)).map((s) => this.map.things.find((t) => t.id === s)!); this.world.join(this.g.flags[p.id] ? [...at, at[0]] : at); }
  }
  private async shove(id: string, dx: number, dz: number): Promise<void> {
    const b = this.blocks.get(id)!, x = b.x + dx + 0.5, z = b.z + dz + 0.5, c = this.map.at(x, z);
    if (!c || c.solid || c.kind === 'stairs' || this.map.shut?.(x, z, this.g.flags) || this.blockAt(x, z) || [...this.npcs.values()].some((n) => Math.hypot(n.x - x, n.z - z) < 0.8)) return;
    // Some of them only go the once you push them. Some of them go on going
    const rolls = this.map.things.find((t) => t.id === id)?.rolls, hole = (u: number, v: number) => this.map.things.some((t) => t.kind === 'plate' && t.x === u && t.z === v);
    if (rolls && (c.kind !== 'tile' || hole(b.x, b.z))) return;
    let n = 1;
    if (rolls) while (!hole(b.x + dx * n, b.z + dz * n)) { const u = b.x + dx * (n + 1), v = b.z + dz * (n + 1), o = this.map.at(u, v); if (!o || o.solid || o.kind !== 'tile' || this.blockAt(u + 0.5, v + 0.5)) break; n++; }
    b.x += dx * n; b.z += dz * n; noise('move', rolls ? 1.3 : 0.6, 1);
    const t0 = performance.now(), ms = rolls ? 60 + n * 85 : 190;
    for (;;) { const k = Math.min(1, (performance.now() - t0) / ms); this.world.shift(id, b.x - b.x0 - dx * n * (1 - k), b.z - b.z0 - dz * n * (1 - k)); if (k >= 1) break; await sleep(12); }
    if (rolls) noise(hole(b.x, b.z) ? 'pickup' : 'deflect', 1.2, 0.5);
    this.on.moved?.();
  }

  update(dt: number, moving = true): void {
    let x = stick.x || (held.has('right') ? 1 : 0) - (held.has('left') ? 1 : 0), z = stick.y || (held.has('down') ? 1 : 0) - (held.has('up') ? 1 : 0);
    if (!this.free || !moving) x = z = 0;
    const l = Math.hypot(x, z), going = l > 0.1;
    if (going) this.unstick();
    if (going) {
      const k = (SPEED * dt * Math.min(1, l)) / l, dx = x * k, dz = z * k, ox = this.pos.x, oz = this.pos.z;
      this.face = Math.abs(x) > Math.abs(z) * 1.05 ? (x > 0 ? 'e' : 'w') : z > 0 ? 's' : 'n';
      if (this.free_(this.pos.x + dx, this.pos.z)) this.pos.x += dx;
      if (this.free_(this.pos.x, this.pos.z + dz)) this.pos.z += dz;
      const way = Math.abs(dx) > Math.abs(dz) ? [Math.sign(dx), 0] : [0, Math.sign(dz)], leant = this.blocks.size ? this.blockAt(this.pos.x + way[0] * 0.55, this.pos.z + way[1] * 0.5) : null;
      if (leant && (this.lean += dt) > 0.24) { this.lean = -0.12; void this.shove(leant, way[0], way[1]); } else if (!leant) this.lean = 0;
      const d = Math.hypot(this.pos.x - ox, this.pos.z - oz);
      this.stepT += d;
      const st = this.map.barred && this.map.things.find((t) => t.kind === 'stile' && inStile(t, this.pos.x, this.pos.z));
      if (st && st.id !== this.through) { noise('select', 0.6, 0.7); noise('door', 2, 0.5); void this.world.click(st.id!); }
      this.through = st?.id;
      const kind = this.map.danger(this.pos.x, this.pos.z, this.g.flags);
      if (kind && (this.toFight -= d) < 0) { this.reset(); this.on.fight(kind); }
      for (const e of this.map.exits) if ((!e.when || e.when(this.g.flags)) && (!e.need || (this.face === e.need && z < -0.1)) && this.pos.x >= e.x0 && this.pos.x <= e.x1 && this.pos.z >= e.z0 && this.pos.z <= e.z1 && this.free) { this.free = false; this.on.exit(e.to, e.x, e.z, e.face); break; }
    }
    else this.lean = 0;
    this.pos.y = this.map.height(this.pos.x, this.pos.z);
    this.line(going);
    this.people(dt); this.gossip(dt);
    this.acting();
    this.find();
    // The camera, keeping off the edges of the world
    const m = this.map, o = this.shot ?? this.pos, tx = Math.max(10.5, Math.min(m.w - 10.5, o.x)), tz = Math.max(4, Math.min(m.h - 5.8, o.z)), k = 1 - Math.exp(-dt * (this.shot ? 2.6 : 6));
    this.close += ((this.shot?.near ?? 1) - this.close) * (1 - Math.exp(-dt * 2.6)); this.rock = Math.max(0, this.rock - dt * 1.4);
    this.look.x += (tx - this.look.x) * k; this.look.y += ((this.shot ? m.height(this.shot.x, this.shot.z) + (this.shot.up ?? 0) : this.pos.y) - this.look.y) * k; this.look.z += (tz - this.look.z) * k;
    this.aim();
    this.world.update(dt, this.look, this.cam, this.pos, this.still);
    this.point(); this.float();
  }
  snap(): void { const o = this.shot ?? this.pos; this.look.set(Math.max(10.5, Math.min(this.map.w - 10.5, o.x)), this.shot ? this.map.height(o.x, o.z) + (this.shot.up ?? 0) : this.pos.y, Math.max(4, Math.min(this.map.h - 5.8, o.z))); if (this.shot) this.close = this.shot.near; this.aim(); }
  private aim(): void {
    // Narrow screens stand further back
    const d = this.focus, j = () => (Math.random() - 0.5) * this.shake * shaky() * 0.4;
    this.cam.position.set(this.look.x + j(), this.look.y + j() + 0.9 + Math.sin(PITCH) * d, this.look.z + Math.cos(PITCH) * d);
    this.cam.lookAt(this.look.x, this.look.y + 0.9, this.look.z);
    this.cam.updateMatrixWorld();
  }
  get focus(): number { return DIST * this.close * Math.max(1, Math.min(1.5, 1.35 / this.cam.aspect)); }

  private line(going: boolean): void {
    this.blink += 1 / 60;
    const [you, pip] = this.party, f = this.face, look = (w: typeof f) => (w === 'w' ? 'e' : w);
    you.set(!going && !this.stepping && f === 's' && this.blink % 4 < 0.12 ? 'blink' : `${look(f)}${going ? Math.floor(this.stepT / 0.42) % 4 : this.stepping ?? 0}`, f === 'w');
    you.pos.copy(this.pos);
    if (!pip) return;
    // It hangs back a bit, and catches up
    const to = new THREE.Vector3(this.pos.x + (f === 'e' ? -0.95 : f === 'w' ? 0.95 : f === 'n' ? 0.95 : -0.95), this.pos.y, this.pos.z + (f === 'n' ? 0.05 : -0.1));
    if (!this.loose) { if (this.pip.distanceTo(to) > 6) this.pip.copy(to); this.pip.lerp(to, 0.075); this.pipFace = f; }
    pip.pos.copy(this.pip); pip.pos.y = Math.max(this.pip.y, this.map.height(this.pip.x, this.pip.z), this.pos.y);
    pip.set(`${look(this.pipFace)}${Math.floor(this.blink * 6) % 4}`, this.pipFace === 'w');
    pip.mesh.position.y = 0.95 + Math.sin(this.blink * 3) * 0.1;
  }
  private people(dt: number): void {
    for (const p of this.npcs.values()) {
      // Hanging on
      if ((p.n.up ?? 0) > 2) p.s.mesh.position.y = p.n.up! + Math.max(0, Math.sin(this.blink * 2.3)) * Math.sin(this.blink * 17 + p.x) * 0.05;
      if (this.still && !this.up(p.n)) continue;
      if ('idle0' in p.s.sheet.names && !('s0' in p.s.sheet.names)) { p.s.set(Math.sin(this.blink * 2) > 0 ? 'idle0' : 'idle1'); continue; }
      if (!p.n.wander || !this.free || p.busy) continue;
      const dx = p.tx - p.x, dz = p.tz - p.z, d = Math.hypot(dx, dz);
      if (d < 0.05) { p.s.set('s0', false); if ((p.wait -= dt) < 0) { p.wait = 1.5 + Math.random() * 3; const far = Math.random() < 0.4, x = p.n.x + (Math.random() * 2 - 1) * (far ? 4.5 : 1.6), z = p.n.z + (Math.random() * 2 - 1) * (far ? 2 : 0.8); if (far ? this.strolls(p, x, z) : this.map.at(x, z) && !this.map.at(x, z)!.solid) { p.tx = x; p.tz = z; } } continue; }
      const k = Math.min(1, (1.6 * dt) / d), x = p.x + dx * k, z = p.z + dz * k;
      if (Math.hypot(x - this.pos.x, z - this.pos.z) < 0.9) continue;
      p.x = x; p.z = z;
      const side = Math.abs(dx) > Math.abs(dz), step = Math.floor(this.blink * 6) % 4;
      p.s.set(`${side ? 'e' : dz > 0 ? 's' : 'n'}${step}`, side && dx < 0);
      p.s.pos.set(x, this.map.height(x, z), z);
    }
  }
  /** Whether they can get there from here without going round anything. */
  private strolls(p: Someone, x: number, z: number): boolean {
    for (let i = 1; i <= 10; i++) { const a = p.x + ((x - p.x) * i) / 10, b = p.z + ((z - p.z) * i) / 10, c = this.map.at(a, b); if (!c || c.solid || Math.abs(this.map.height(a, b) - this.map.height(p.x, p.z)) > 0.1 || this.map.danger(a, b, this.g.flags) || this.map.exits.some((e) => a > e.x0 - 1 && a < e.x1 + 1 && b > e.z0 - 1 && b < e.z1 + 1)) return false; }
    return true;
  }
  /** What people do when nobody's talking to them: have a look about, or have a word with whoever's next to them. */
  private readonly idling = new Map<Someone, { to: string; flip: boolean; was: string; wasFlip: boolean; from: number; till: number }>();
  private nextIdle = 2;
  private gossip(dt: number): void {
    const now = performance.now();
    for (const [p, i] of this.idling) {
      const doing = [i.to, 'laugh2'].includes(p.s.frame);
      if (!this.free || p.busy || now > i.till) { if (doing) p.s.set(i.was, i.wasFlip); this.idling.delete(p); } else if (now > i.from) { if (!doing && p.s.frame !== i.was) this.idling.delete(p); else p.s.set(i.to === 'laugh' && Math.floor(now / 150) % 2 ? 'laugh2' : i.to, i.flip); }
    }
    if (!this.free || (this.nextIdle -= dt) > 0) return;
    this.nextIdle = 1.6 + Math.random() * 2.6;
    const all = [...this.npcs.values()].filter((p) => !p.busy && !p.n.act && !p.n.up && !this.idling.has(p) && 'point' in p.s.sheet.names && /^[se]0$/.test(p.s.frame) && p.tx === p.x && p.tz === p.z && !(this.still && !this.up(p.n)) && Math.abs(p.x - this.pos.x) < 10 && Math.abs(p.z - this.pos.z) < 7 && Math.hypot(p.x - this.pos.x, p.z - this.pos.z) > 1.7), a = all[Math.floor(Math.random() * all.length)];
    if (!a) return;
    const b = all.find((p) => p !== a && Math.hypot(p.x - a.x, p.z - a.z) < 3), put = (p: Someone, to: string, flip: boolean, wait: number, ms: number) => void this.idling.set(p, { to, flip, was: p.s.frame, wasFlip: p.s.flip, from: now + wait, till: now + wait + ms }), one = <T>(of: readonly T[]): T => of[Math.floor(Math.random() * of.length)];
    if (b) { put(a, one(['point', 'e0', 'up']), b.x < a.x, 0, 1700); put(b, this.map.season === 'gold' || this.map.season === 'coast' ? one(['laugh', 'e0', 'up']) : 'e0', a.x < b.x, 450, 1700); } else put(a, one(['e0', 'e0', 'up', 'blink']), Math.random() < 0.5, 0, 900 + Math.random() * 900);
  }
  /** Turns to look at you. */
  turn(id: string): void {
    const p = this.npcs.get(id); if (p) this.idling.delete(p);
    if (!p || p.n.act || (p.n.up ?? 0) > 2 || !('s0' in p.s.sheet.names) || (this.still && !this.up(p.n))) return;
    const dx = this.pos.x - p.x, dz = this.pos.z - p.z, side = Math.abs(dx) > Math.abs(dz);
    p.s.set(`${side ? 'e' : dz > 0 ? 's' : 'n'}0`, side && dx < 0);
  }
  private find(): void {
    this.near = nearest(this.map, [...this.npcs.values()], this.pos.x, this.pos.z, this.face, this.g.flags);
  }
  private point(): void {
    const n = this.near, show = !!n && this.free;
    this.prompt.style.display = show ? '' : 'none';
    if (!show) return;
    const at = n.kind === 'npc' ? this.npcs.get(n.npc.id)!.s : this.world.sprites.get(n.id), v = at ? at.pos.clone() : new THREE.Vector3(this.pos.x, this.pos.y, this.pos.z);
    v.y += (at?.height ?? 1.6) * (n.kind === 'npc' ? 1 : 0.8) + 0.25; v.project(this.cam);
    this.prompt.style.left = `${(v.x * 0.5 + 0.5) * innerWidth}px`; this.prompt.style.top = `${(0.5 - v.y * 0.5) * innerHeight}px`;
    this.prompt.innerHTML = `${key('ok')} ${n.kind === 'npc' ? 'TALK' : n.what === 'chest' || n.what === 'drawer' ? 'OPEN' : n.what === 'fire' ? 'SIT' : n.what === 'hauler' ? 'DRIVE' : n.what === 'switch' ? 'PULL' : n.what === 'sign' ? 'READ' : n.what === 'takeone' ? 'TAKE ONE' : n.what === 'door' ? 'KNOCK' : n.what === 'bed' ? 'LIE DOWN' : n.what === 'honesty' ? 'SHOP' : 'LOOK'}`;
  }
  open(id: string): void { this.world.sprites.get(id)?.set('chest1'); noise('door', 1.5); }
  hide(): void { this.prompt.style.display = 'none'; }
  leave(id: string): void { for (const m of [this.extras, this.npcs]) { m.get(id)?.s.dispose(); m.delete(id); } }
  keep(): void { this.g.map = this.map.id; this.g.x = this.pos.x; this.g.z = this.pos.z; }
  dispose(): void { this.prompt.remove(); for (const b of this.bubbles) b.e.remove(); for (const p of this.extras.values()) p.s.dispose(); for (const s of this.party) s.dispose(); for (const n of this.npcs.values()) n.s.dispose(); for (const s of this.world.sprites.values()) s.dispose(); this.world.dispose(); }
}
