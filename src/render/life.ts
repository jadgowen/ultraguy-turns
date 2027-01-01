// What goes on whether you're there or not: weather, puddles, fog, smoke out of chimneys, somebody going past a window, and whatever lives there.
// None of it's any use, and it all stops when everything else does.
import * as THREE from 'three';
import { critter, type CritterId } from '../art/critters';
import { canvas } from '../art/pix';
import { stuff } from '../art/stuff';
import type { Season } from '../art/scenery';
import type { GameMap } from '../game/maps';
import { noise } from '../sound';
import { Sprite, tex } from './sprite';

/** Going grey: see STOPPED in src/field.ts. */
const GREY = new THREE.Vector4(0.1, 0.16, 0.3, 0.42), R = (k = 1): number => (Math.random() * 2 - 1) * k;
const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z), quad = new THREE.PlaneGeometry(1, 1);

interface Fall { n: number; v: readonly [number, number, number]; size: readonly [number, number]; c: readonly [string, string, string]; a: number; spin: number; sway: number }
const FALLS = {
  leaves: { n: 44, v: [0.9, -0.75, 0.2], size: [0.2, 0.13], c: ['#f0a840', '#d0682c', '#d8c850'], a: 1, spin: 1.6, sway: 0.7 },
  green: { n: 30, v: [0.5, -0.55, 0.15], size: [0.17, 0.1], c: ['#80d098', '#4a9a78', '#b0e8a8'], a: 0.95, spin: 1.2, sway: 0.8 },
  rain: { n: 300, v: [-2.6, -15, 0], size: [0.035, 0.75], c: ['#d8e4ff', '#a8bcf0', '#ffffff'], a: 0.4, spin: 0, sway: 0 },
  drizzle: { n: 170, v: [-1.4, -12, 0], size: [0.03, 0.5], c: ['#e8f0ff', '#c0d0f0', '#ffffff'], a: 0.36, spin: 0, sway: 0 },
  snow: { n: 260, v: [0.35, -0.85, 0.1], size: [0.09, 0.09], c: ['#ffffff', '#e0e8ff', '#ffffff'], a: 0.95, spin: 0, sway: 0.5 },
  sparks: { n: 34, v: [0.25, 0.8, 0], size: [0.07, 0.07], c: ['#ffb040', '#ff7030', '#ffe080'], a: 0.95, spin: 0, sway: 0.5 },
  scraps: { n: 24, v: [1.1, -0.4, 0.15], size: [0.22, 0.16], c: ['#fff8e4', '#f8e0b0', '#b8c0e8'], a: 1, spin: 1.3, sway: 0.9 },
  shavings: { n: 20, v: [0.3, -0.35, 0.1], size: [0.16, 0.09], c: ['#e8c890', '#a8a4c0', '#d0cce0'], a: 0.9, spin: 1.1, sway: 0.6 },
} satisfies Record<string, Fall>;
type Falling = keyof typeof FALLS;
const USUAL: Partial<Record<Season, Falling>> = { gold: 'leaves', deep: 'green', snow: 'snow', works: 'sparks', blank: 'shavings', manila: 'scraps' };
const WILD: Partial<Record<Season, readonly CritterId[]>> = { gold: ['sparrow', 'rabbit', 'sparrow'], deep: ['crow', 'rabbit', 'sparrow'], coast: ['gull', 'crab', 'gull'], snow: ['robin'], works: ['mouse'], blank: ['paperbird'], manila: ['paperbird'] };
/** Somewhere with a cat. */
const CAT: Record<string, readonly [number, number]> = { halfway: [13, 16.4], nearly: [18, 20], harbour: [20, 20], overflow: [20, 12], lost: [14, 9] };
/** Indoors, but mice. */
const MICE = ['stacks', 'count', 'sorting', 'windows', 'weights'];
/** It's come on to rain, since you got here. (So it's raining on the fight as well) */
let wet = false;
/** For trying things: always, or never. */
export const sky: { rain?: boolean } = {};

interface Beast { k: CritterId; s: Sprite; home: THREE.Vector3; how: 'sat' | 'off' | 'gone' | 'back' | 'run'; t: number; v: THREE.Vector3; to?: THREE.Vector3; seed: number; near: number }
interface Pane { g: CanvasRenderingContext2D; t: THREE.CanvasTexture; off: boolean; wait: number; by: number; x: number }

export class Life {
  private readonly tick: ((dt: number, t: number, at: THREE.Vector3) => void)[] = [];
  private readonly beasts: Beast[] = [];
  private readonly puddles: [x: number, z: number, rx: number, rz: number][] = [];
  private readonly panes: Pane[] = [];
  private readonly drops: { o: THREE.Mesh; v: THREE.Vector3; t: number }[] = [];
  private splash = 0;
  private was = V();
  private frozen: boolean | null = null;
  /** How much of the sun there is, for having clouds in front of it. */
  dim = 1;

  constructor(private readonly scene: THREE.Scene, private readonly map: GameMap, private readonly stand: number, private readonly rim: string, private readonly time: { value: number }, fog: string, private readonly aside: <T extends THREE.Material>(m: T) => T, flags: Record<string, boolean>) {
    const arena = map.id.startsWith('arena'), out = map.season !== 'home', still = !!map.still?.(flags);
    if (!arena) wet = sky.rain ?? (['gold', 'coast'].includes(map.season) && map.mood !== 'ruin' && !still && Math.random() < 0.22);
    const pours = out && map.mood === 'storm', showers = out && !pours && wet && ['gold', 'coast'].includes(map.season) && map.mood !== 'ruin';
    const f = pours ? 'rain' : showers ? 'drizzle' : map.mood === 'ruin' && map.season === 'coast' ? null : map.mood === 'end' ? null : USUAL[map.season];
    if (f) this.falls(FALLS[f]);
    if (showers) this.dim = 0.72;
    if (pours || showers) this.pools(1); else if (map.season === 'coast') this.pools(0.35);
    if (['wood', 'ruin', 'storm', 'blank'].includes(map.mood)) this.banks(fog, arena ? 4 : 7);
    if (arena) return;
    if (out) for (const h of map.houses) this.house(h);
    this.stock(still);
  }

  /** Comes down, and when it gets to the bottom it starts again at the top. There's only ever as much as you can see. */
  private falls(f: Fall): void {
    const g = new THREE.InstancedBufferGeometry(), k = new Float32Array(f.n * 4); g.index = quad.index; g.setAttribute('position', quad.getAttribute('position')); g.instanceCount = f.n;
    for (let i = 0; i < k.length; i++) k[i] = Math.random();
    g.setAttribute('k', new THREE.InstancedBufferAttribute(k, 4));
    const c = f.c.map((x) => new THREE.Color(x)), m = new THREE.ShaderMaterial({
      transparent: true, depthWrite: false, uniforms: { uT: this.time, at: { value: V() }, v: { value: V(...f.v) }, size: { value: new THREE.Vector2(...f.size) }, c0: { value: c[0] }, c1: { value: c[1] }, c2: { value: c[2] }, a: { value: f.a }, spin: { value: f.spin }, sway: { value: f.sway } },
      vertexShader: 'attribute vec4 k; uniform float uT,spin,sway; uniform vec3 at,v,c0,c1,c2; uniform vec2 size; varying vec3 vC; varying float vA; void main(){ vec3 b=vec3(30.,10.,24.); float T=uT+40.; vec3 p=k.xyz*b+v*T*(.75+k.w*.5)+vec3(sin(T*1.1+k.w*50.)*sway,0.,cos(T*.9+k.w*70.)*sway*.5); p=mod(p-at+b*.5,b)-b*.5+at; p.y+=3.4; vec4 q=modelViewMatrix*vec4(p,1.); float w=spin>0.?k.w*6.28+T*spin*(.6+k.x):v.x*-.055; vec2 o=position.xy*size*(.75+k.x*.5); if(spin>0.) o.y*=.35+.65*abs(sin(T*2.2+k.y*9.)); q.xy+=vec2(o.x*cos(w)-o.y*sin(w),o.x*sin(w)+o.y*cos(w)); vC=k.z<.4?c0:k.z<.75?c1:c2; vA=smoothstep(4.,8.,-q.z)*smoothstep(34.,20.,-q.z); gl_Position=projectionMatrix*q; }',
      fragmentShader: 'uniform float a; varying vec3 vC; varying float vA; void main(){ gl_FragColor=vec4(vC,a*vA); }',
    }), o = new THREE.Mesh(g, m);
    o.frustumCulled = false; o.renderOrder = 6; this.scene.add(o);
    this.tick.push((_dt, _t, at) => m.uniforms.at.value.copy(at));
  }

  /** Where it's collected. */
  private pools(k: number): void {
    const { map } = this, spots: [number, number, number][] = [];
    for (let z = 2; z < map.h - 2; z++) for (let x = 2; x < map.w - 2; x++) {
      const c = map.at(x, z)!; if (c.solid || c.tree || !['path', 'stone', 'soil'].includes(c.kind) || Math.random() > 0.09 * k || spots.some(([a, , b]) => Math.hypot(a - x, b - z) < 4)) continue;
      if ([[1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [-1, 1], [1, -1], [-1, -1]].every(([a, b]) => { const o = map.at(x + a, z + b); return o && o.h === c.h && !['water', 'stairs', 'plank', 'void'].includes(o.kind); })) spots.push([x + 0.5, c.h, z + 0.5]);
    }
    if (!spots.length) return;
    const rain = { value: k === 1 ? 1 : 0 };
    for (const [x, y, z] of spots.slice(0, 40)) {
      const rx = 0.8 + Math.random() * 0.7, rz = 0.45 + Math.random() * 0.3, m = new THREE.ShaderMaterial({
        transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -3, uniforms: { uT: this.time, rain, seed: { value: Math.random() * 90 }, size: { value: new THREE.Vector2(rx * 2, rz * 2) }, c: { value: new THREE.Color(this.rim).lerp(new THREE.Color('#8cb0e8'), 0.72) } },
        vertexShader: 'varying vec2 vP; uniform vec2 size; void main(){ vP=position.xy*size; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }',
        fragmentShader: 'uniform vec2 size; uniform vec3 c; uniform float uT,seed,rain; varying vec2 vP; float h(vec2 p){ return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453); } void main(){ vec2 p=floor(vP*16.)/16.; vec2 e=p/(size*.5); float w=atan(e.y,e.x), d=length(e)+.13*sin(w*3.+seed)+.08*sin(w*5.+seed*2.); if(d>.88) discard; float glint=step(.93,sin(p.x*5.+p.y*19.+seed+uT*.7)); float ring=0.; for(int i=0;i<3;i++){ float q=uT*1.7+float(i)*.37+seed, n=floor(q), f=fract(q); vec2 o=(vec2(h(vec2(n,float(i)+seed)),h(vec2(float(i),n+seed)))-.5)*size*.7; ring+=step(abs(length((p-o)*vec2(1.,1.4))-f*.34),.035)*(1.-f); } vec3 k=c*(d>.74?.42:.72)+glint*.3+ring*rain*.55; gl_FragColor=vec4(k,d>.74?.5:.62); }',
      }), o = new THREE.Mesh(quad, m);
      o.rotation.x = -Math.PI / 2; o.scale.set(rx * 2, rz * 2, 1); o.position.set(x, y + 0.03, z); o.renderOrder = 1; this.scene.add(o); this.puddles.push([x, z, rx * 0.8, rz * 0.8]);
    }
  }

  /** Fog, going past. */
  private banks(colour: string, n: number): void {
    const c = new THREE.Color(colour).lerp(new THREE.Color('#e8f0ff'), 0.42);
    for (let i = 0; i < n; i++) {
      const m = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: { uT: this.time, c: { value: c }, seed: { value: i * 7.3 } }, vertexShader: 'varying vec2 vUv; void main(){ vUv=uv; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }',
        fragmentShader: 'uniform float uT,seed; uniform vec3 c; varying vec2 vUv; float h(vec2 p){ return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453); } float n(vec2 p){ vec2 i=floor(p),f=fract(p); f=f*f*(3.-2.*f); return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y); } void main(){ vec2 p=floor(vUv*vec2(150.,26.))/vec2(150.,26.); float a=n(p*vec2(5.,1.6)+vec2(uT*.05+seed,seed))*.65+n(p*vec2(12.,4.)+vec2(-uT*.07,seed))*.35; a=smoothstep(.34,.8,a)*smoothstep(0.,.25,p.x)*smoothstep(1.,.75,p.x)*smoothstep(0.,.3,p.y)*smoothstep(1.,.35,p.y); gl_FragColor=vec4(c,floor(a*6.+.5)/6.*.34); }' });
      const o = new THREE.Mesh(quad, m), x = Math.random() * 34, z = (i + 0.5) * (22 / n), v = 0.22 + Math.random() * 0.25; o.scale.set(15, 2.6, 1); o.renderOrder = 4; this.scene.add(o);
      const wrap = (k: number, by: number): number => ((k % by) + by) % by;
      this.tick.push((_dt, t, at) => { const X = at.x + wrap(x + t * v - at.x, 34) - 17, Z = at.z + wrap(z - at.z, 22) - 15, y = this.map.at(Math.round(X), Math.round(Z))?.h ?? 0; o.position.set(X, Math.min(y, at.y) + 1, Z); });
    }
  }

  private house(h: GameMap['houses'][number]): void {
    const y = this.map.at(h.x, h.z + h.d)?.h ?? 0, ridge = y + h.h + h.d * 0.62, at = V(h.x + h.w * 0.78, ridge + 0.95, h.z + h.d / 2 - 0.3), puff = tex(stuff('puff'));
    if (h.door !== undefined) for (let i = 0; i < 5; i++) {
      const m = this.aside(new THREE.MeshBasicMaterial({ map: puff, color: '#c8bcd0', transparent: true, depthWrite: false, alphaTest: 0.01 })), o = new THREE.Mesh(quad, m); o.renderOrder = 3; this.scene.add(o);
      this.tick.push((_dt, t) => { const k = (t * 0.17 + i / 5 + h.x * 0.13) % 1, s = 0.35 + k * 1.15; o.position.set(at.x + k * 1.5 + Math.sin(k * 6 + i) * 0.16, at.y + k * 2.5, at.z); o.scale.set(s, s, 1); m.opacity = Math.sin(Math.min(1, k * 1.15) * Math.PI) * 0.55; });
    }
    // Whether anybody's in. (The same places as in `wall`, in src/art/scenery.ts)
    const W = h.w * 16, H = h.h * 16, dx = h.door === undefined ? -99 : h.door * 16, z = h.z + h.d + 0.015;
    const pane = (px: number, py: number): void => {
      const [c, g] = canvas(12, 14), t = tex(c), o = new THREE.Mesh(quad, this.aside(new THREE.MeshBasicMaterial({ map: t, transparent: true, depthWrite: false }))); o.scale.set(12 / 16, 14 / 16, 1); o.position.set(h.x + (px + 6) / 16, y + h.h - (py + 7) / 16, z); this.scene.add(o);
      const p: Pane = { g, t, off: Math.random() < 0.22, wait: 1 + Math.random() * 16, by: 0, x: 99 }; this.panes.push(p); this.shade(p);
    };
    for (let x = 14; x < W - 18; x += 32) { if (Math.abs(x + 6 - dx) > 17) pane(x, H - 32); if (h.h > 3) pane(x, 10); }
  }
  /** The light's off, or there's somebody in the way of it. */
  private shade(p: Pane): void {
    const { g } = p; g.clearRect(0, 0, 12, 14);
    const into = (f: () => void): void => { g.save(); g.beginPath(); for (const [x, y] of [[1, 1], [7, 1], [1, 8], [7, 8]]) g.rect(x, y, 4, 5); g.clip(); f(); g.restore(); };
    if (p.off) into(() => { g.fillStyle = '#242844'; g.fillRect(0, 0, 12, 14); g.fillStyle = '#4a5278'; g.fillRect(1, 1, 2, 2); g.fillRect(7, 1, 2, 2); });
    else if (Math.abs(p.x) < 14) into(() => { const x = Math.round(p.x); g.fillStyle = '#7c4428'; g.fillRect(x + 4, 3, 5, 5); g.fillRect(x + 3, 4, 7, 3); g.fillRect(x + 2, 9, 9, 5); g.fillRect(x + 5, 8, 3, 1); });
    p.t.needsUpdate = true;
  }
  private windows(dt: number): void {
    for (const p of this.panes) {
      if (p.by) { const was = Math.round(p.x); p.x += p.by * dt * 7; if (Math.round(p.x) !== was) this.shade(p); if (Math.abs(p.x) > 13) { p.by = 0; p.wait = 6 + Math.random() * 18; } continue; }
      if ((p.wait -= dt) > 0) continue;
      if (p.off || Math.random() < 0.3) { p.off = !p.off; p.wait = 8 + Math.random() * 22; this.shade(p); } else { p.by = Math.random() < 0.5 ? 1 : -1; p.x = -12.9 * p.by; }
    }
  }

  // Whatever lives there -------------------------------------------------------------------------------------------------------
  private open(x: number, z: number): boolean { const c = this.map.at(Math.floor(x), Math.floor(z)); return !!c && !c.solid && !c.tree && !['water', 'plank', 'void', 'stairs'].includes(c.kind) && !this.map.things.some((t) => Math.hypot(t.x + 0.5 - x, t.z + 0.5 - z) < 1); }
  private put(k: CritterId, x: number, z: number, near = 2.4): Beast {
    const s = new Sprite(critter(k), this.stand, 0), y = this.map.height(x, z); s.fx.uRim.value.set(this.rim); s.pos.set(x, y, z); s.set('a0', Math.random() < 0.5); this.scene.add(s.root);
    const b: Beast = { k, s, home: V(x, y, z), how: 'sat', t: Math.random() * 4, v: V(), seed: Math.random() * 99, near: near + Math.random() * 0.7 }; this.beasts.push(b); return b;
  }
  private stock(still: boolean): void {
    const { map } = this, of = WILD[map.season] ?? (MICE.includes(map.id) ? ['mouse' as const] : []), spot = (): [number, number] | null => { for (let i = 0; i < 40; i++) { const x = 2 + Math.random() * (map.w - 4), z = 3 + Math.random() * (map.h - 6); if (this.open(x, z) && !map.npcs.some((n) => Math.hypot(n.x - x, n.z - z) < 1.6) && !this.beasts.some((b) => Math.hypot(b.home.x - x, b.home.z - z) < 6)) return [x, z]; } return null; };
    if (of.length && map.mood !== 'end' && map.mood !== 'desk') for (let i = 0, n = Math.max(2, Math.min(7, Math.round((map.w * map.h) / 330))); i < n; i++) {
      const at = spot(), k = of[i % of.length]; if (!at) continue;
      const flies = ['sparrow', 'robin', 'gull', 'crow', 'paperbird'].includes(k), many = flies ? 2 + Math.floor(Math.random() * 3) : k === 'crab' ? 2 : 1;
      for (let j = 0; j < many; j++) { const x = at[0] + (j ? R(1.5) : 0), z = at[1] + (j ? R(0.8) : 0); if (!this.open(x, z)) continue; const b = this.put(k, x, z); if (still && flies && Math.random() < 0.5) { b.s.pos.y += 1.2 + Math.random() * 1.5; b.s.set('b0'); } }
    }
    if ((map.season === 'gold' || map.season === 'deep') && map.mood !== 'ruin' && !wet) for (let i = 0; i < 6; i++) { const at = spot(); if (at) { const b = this.put('butterfly', at[0], at[1], 0); b.s.blob.visible = false; b.s.pos.y += 0.8; } }
    const cat = CAT[map.id]; if (cat && this.open(...cat)) this.put('cat', cat[0], cat[1], 1.5);
    const water = map.cells.flatMap((c, i) => (c.kind === 'water' ? [[(i % map.w) + 0.5, Math.floor(i / map.w) + 0.5]] : [])); if (water.length > 24 && map.season !== 'blank') this.fish(water);
  }
  /** Every so often, for no reason. */
  private fish(of: number[][]): void {
    const s = new Sprite(critter('fish'), this.stand, 0), at = V(); let wait = 3, go = -1, way = 1; s.root.visible = s.blob.visible = false; this.scene.add(s.root);
    this.tick.push((dt, _t, look) => {
      if (this.frozen) return;
      if (go < 0) { if ((wait -= dt) > 0) return; wait = 5 + Math.random() * 9; const seen = of.filter(([x, z]) => Math.abs(x - look.x) < 9 && Math.abs(z - look.z) < 6); if (!seen.length) return; const [x, z] = seen[Math.floor(Math.random() * seen.length)]; at.set(x, -0.5, z); way = Math.random() < 0.5 ? 1 : -1; go = 0; this.spit(at, 4); }
      go += dt / 0.85; s.root.visible = go < 1; s.pos.set(at.x + (go - 0.5) * 1.3 * way, at.y + Math.sin(go * Math.PI) * 1.3, at.z); s.set(Math.floor(go * 12) % 2 ? 'b0' : 'b1', way < 0); s.mesh.rotation.z = (0.5 - go) * 1.7 * way; if (go >= 1) { go = -1; this.spit(s.pos, 5); }
    });
  }
  private spit(p: THREE.Vector3, n: number): void {
    for (let i = 0; i < n; i++) { const o = new THREE.Mesh(quad, new THREE.MeshBasicMaterial({ color: i % 2 ? '#d8f0ff' : '#90c0f0', transparent: true })); o.scale.setScalar(0.09); o.position.copy(p).add(V(R(0.2), 0.05, R(0.12))); this.scene.add(o); this.drops.push({ o, v: V(R(1.3), 1.6 + Math.random() * 1.3, R(0.5)), t: 0 }); }
  }
  private live(b: Beast, dt: number, t: number, who: THREE.Vector3 | undefined): void {
    const { s } = b, p = s.pos, far = who ? Math.hypot(who.x - p.x, who.z - p.z) : 99, flap = Math.floor(t * 11 + b.seed) % 2 ? 'b0' : 'b1';
    if (b.k === 'butterfly') { const w = t * 0.9 + b.seed, x = b.home.x + Math.sin(w) * 1.6 + Math.sin(w * 2.3) * 0.5; s.set(Math.floor(t * 9 + b.seed) % 2 ? 'b0' : 'b1', x < p.x); p.set(x, b.home.y + 0.9 + Math.sin(w * 3.1) * 0.3, b.home.z + Math.cos(w * 0.8) * 0.9); return; }
    if (b.k === 'cat') return this.cat(b, dt, t, far);
    const flies = b.k !== 'rabbit' && b.k !== 'crab' && b.k !== 'mouse'; b.t -= dt;
    if (b.how === 'sat') {
      if (who && far < b.near) { const x = p.x - who.x, d = Math.max(0.2, far); b.v.set((x / d) * 2.4 + Math.sign(x || R()) * 1.6, 2.8 + Math.random(), -0.9 + R(0.4)); b.how = flies ? 'off' : 'run'; b.t = flies ? 3 : 1.4; if (flies) noise('whoosh', 1.9 + R(0.2), 0.07); else if (b.k === 'mouse') noise('select', 2, 0.1); b.to = undefined; return; }
      const q = (t * 0.8 + b.seed) % 5; s.set(q < 0.35 || (q > 0.6 && q < 0.9) ? 'a1' : 'a0'); s.hold.position.y = 0;
      // A bit further along. It's probably better there
      if (b.t < 0) { b.t = 1.5 + Math.random() * 4; if (Math.random() < 0.6) { const x = b.home.x + R(1.3), z = b.home.z + R(0.7); if (this.open(x, z)) { b.to = V(x, this.map.height(x, z), z); s.flip = false; s.frame = ''; s.set('a0', x < p.x); } } }
      if (b.to) { const d = b.to.clone().sub(p), l = d.length(); if (l < 0.05) b.to = undefined; else { p.addScaledVector(d, Math.min(1, (1.5 * dt) / l)); s.hold.position.y = Math.abs(Math.sin(t * 13)) * (b.k === 'crab' || b.k === 'mouse' ? 0 : 0.12); if (!flies) s.set(flap, s.flip); } }
    } else if (b.how === 'run') {
      // Away, as far as there is
      const w = who ? Math.atan2(p.z - who.z, p.x - who.x) : 0; for (const k of [0, 0.7, -0.7, 1.4, -1.4]) { const x = p.x + Math.cos(w + k) * 5.4 * dt, z = p.z + Math.sin(w + k) * 5.4 * dt; if (this.open(x, z) && Math.abs(this.map.height(x, z) - p.y) < 0.3) { s.set(flap, x < p.x); p.set(x, this.map.height(x, z), z); break; } }
      s.hold.position.y = b.k === 'rabbit' ? Math.abs(Math.sin(t * 12)) * 0.3 : 0; if (b.t < 0 && far > 3.4) { b.how = 'sat'; b.home.copy(p); b.t = 2; s.hold.position.y = 0; }
    } else if (b.how === 'off') { s.hold.position.y = 0; p.addScaledVector(b.v, dt); s.blob.visible = false; s.set(flap, b.v.x < 0); if (b.t < 0) { b.how = 'gone'; b.t = 9 + Math.random() * 12; s.root.visible = false; } }
    else if (b.how === 'gone') { if (b.t < 0) { if (who && Math.hypot(who.x - b.home.x, who.z - b.home.z) < 6) { b.t = 3; return; } b.how = 'back'; b.t = 0; b.v.set(R(5) + 3, 6.5, -2); s.root.visible = true; } }
    else { b.t += dt * 2; const k = Math.min(1, b.t / 2.2), e = (1 - k) ** 2; p.set(b.home.x + b.v.x * e, b.home.y + b.v.y * e, b.home.z + b.v.z * e); s.set(flap, b.v.x > 0); if (k >= 1) { b.how = 'sat'; b.t = 1; s.blob.visible = true; } }
  }
  /** It's got its own things to do. But you can stop and say hello. */
  private cat(b: Beast, dt: number, t: number, far: number): void {
    const { s } = b, p = s.pos; b.t -= dt;
    if (far < b.near) { b.to = undefined; if (s.frame !== 'love' && Math.random() < 0.02) noise('pip_trill', 0.45, 0.12); s.set('love'); b.t = 2; return; }
    if (!b.to) { s.set(Math.floor(t * 1.3 + b.seed) % 3 ? 'a0' : 'a1'); if (b.t < 0) { b.t = 4 + Math.random() * 8; const x = b.home.x + R(4), z = b.home.z + R(1.8); let ok = true; for (let i = 1; i <= 8; i++) { const q = i / 8, X = p.x + (x - p.x) * q, Z = p.z + (z - p.z) * q; if (!this.open(X, Z) || Math.abs(this.map.height(X, Z) - p.y) > 0.1) ok = false; } if (ok) b.to = V(x, p.y, z); } return; }
    const d = b.to.clone().sub(p), l = d.length(); if (l < 0.06) { b.to = undefined; return; } p.addScaledVector(d, Math.min(1, (1.3 * dt) / l)); s.set(Math.floor(t * 6) % 2 ? 'b0' : 'b1', d.x < 0);
  }

  update(dt: number, at: THREE.Vector3, who: THREE.Vector3 | undefined, still: boolean): void {
    if (still !== this.frozen) { this.frozen = still; for (const b of this.beasts) { b.s.fx.uFlash.value.copy(GREY); if (!still) { b.s.fx.uFlash.value.w = 0; if (b.how === 'sat' && b.k !== 'butterfly') b.s.pos.y = b.home.y; } } }
    for (const f of this.tick) f(dt, this.time.value, at);
    for (const d of [...this.drops]) { d.t += dt; d.v.y -= 9 * dt; d.o.position.addScaledVector(d.v, dt); if (d.t > 0.5) { d.o.removeFromParent(); (d.o.material as THREE.Material).dispose(); this.drops.splice(this.drops.indexOf(d), 1); } }
    if (still) return;
    for (const b of this.beasts) if (Math.abs(b.s.pos.x - at.x) < 18 && Math.abs(b.home.z - at.z) < 18) this.live(b, dt, this.time.value, who);
    this.windows(dt);
    if (who) { const going = this.was.distanceTo(who) > 0.01; this.was.copy(who); if (going && (this.splash -= dt) < 0 && this.puddles.some(([x, z, a, b]) => ((who.x - x) / a) ** 2 + ((who.z - z) / b) ** 2 < 1)) { this.splash = 0.24; this.spit(who, 6); noise('splash', 2, 0.1); } }
  }
  dispose(): void { for (const b of this.beasts) b.s.dispose(); }
}
