// Builds a map: the ground and its banks, trees, houses, water, lamps, and the light on all of it.
import * as THREE from 'three';
import { Reflector } from 'three/addons/objects/Reflector.js';
import { FOLK, pip } from '../art/cast';
import { canvas, noise, seeded, type Sheet } from '../art/pix';
import { bits, bush, cliff, front, ground, inside, props, shingles, tree, wall, type Front, type Grove, type HouseLook, type Season } from '../art/scenery';
import { LITTER, grove } from '../art/groves';
import { middle, wayOf, type GameMap, type House, type Mood, type Thing } from '../game/maps';
import { skin } from './skin';
import { PX, Sprite, tex } from './sprite';
import { sun } from './sun';
import { FACE } from '../game/grip';
import { Life } from './life';
import { TownClock } from './townclock';
import { train } from './train';

const MOODS: Record<Mood, { sun: string; sunK: number; from: readonly number[]; sky: string; earth: string; skyK: number; fog: string; near: number; far: number; rim: string; mote: string; shafts?: string }> = {
  dusk: { sun: '#ffb070', sunK: 3.1, from: [-9, 11, 8], sky: '#a898e0', earth: '#7a5a58', skyK: 1.9, fog: '#7a5a8a', near: 20, far: 52, rim: '#ffb070', mote: '#ffc060' },
  wood: { sun: '#b8e0ff', sunK: 3, from: [7, 13, 5], sky: '#5a98b8', earth: '#1e4a4a', skyK: 2.6, fog: '#123c50', near: 17, far: 40, rim: '#90e0ff', mote: '#a0ffb0', shafts: '#a0f0e0' },
  ruin: { sun: '#ffd0a0', sunK: 3.1, from: [-7, 12, 6], sky: '#6a78c8', earth: '#2a3050', skyK: 2.5, fog: '#2c2658', near: 17, far: 42, rim: '#ffc890', mote: '#ffb0e0', shafts: '#ffc8a0' },
  sea: { sun: '#ffe8c0', sunK: 3.3, from: [-6, 12, 9], sky: '#a0d8f0', earth: '#7a8a80', skyK: 2, fog: '#a8d0dc', near: 22, far: 58, rim: '#fff0d0', mote: '#ffffff' },
  storm: { sun: '#c8c0ff', sunK: 2.8, from: [8, 12, 6], sky: '#6a80b8', earth: '#3a4058', skyK: 2.3, fog: '#4a5478', near: 19, far: 46, rim: '#d0c8ff', mote: '#ffd890' },
  snow: { sun: '#ffc8a0', sunK: 2.2, from: [-9, 10, 7], sky: '#7a8ad8', earth: '#5a6088', skyK: 1.7, fog: '#5c64a0', near: 19, far: 50, rim: '#ffd8b8', mote: '#ffffff' },
  works: { sun: '#ffc888', sunK: 3, from: [6, 13, 6], sky: '#b07870', earth: '#4a2a38', skyK: 2, fog: '#3a2030', near: 17, far: 42, rim: '#ffd090', mote: '#ffc860', shafts: '#ffb870' },
  blank: { sun: '#fff8f0', sunK: 1.9, from: [-7, 13, 7], sky: '#e8ecff', earth: '#c8cce4', skyK: 1.6, fog: '#e4e6f4', near: 20, far: 50, rim: '#ffffff', mote: '#c0c8f0' },
  end: { sun: '#ffd0a0', sunK: 2.6, from: [-8, 11, 5], sky: '#6a70d8', earth: '#40305c', skyK: 1.7, fog: '#0c0b22', near: 24, far: 60, rim: '#ffe0b0', mote: '#c8d0ff' },
  paper: { sun: '#ffe0b0', sunK: 2.5, from: [-9, 11, 6], sky: '#d8d0f0', earth: '#c89c70', skyK: 1.5, fog: '#d8b890', near: 21, far: 52, rim: '#fff0d0', mote: '#8c9cd8' },
  home: { sun: '#ffd8a8', sunK: 1.7, from: [-5, 14, 8], sky: '#d8b8a0', earth: '#5a3c40', skyK: 1.9, fog: '#100a12', near: 26, far: 60, rim: '#ffd8a0', mote: '#8a6a40' },
  desk: { sun: '#ffd8a0', sunK: 3, from: [9, 13, 4], sky: '#5a5a90', earth: '#403858', skyK: 1.2, fog: '#1c1830', near: 18, far: 42, rim: '#ffe0b0', mote: '#ffe0a0', shafts: '#ffd8a0' },
};
export const time = { value: 0 };
/** Where the hero is on the screen, and how far off: trees in front of him thin out. */
const hero = { value: new THREE.Vector3(0, 0, -1) };

const memo = <T>(f: (k: string) => T) => { const m = new Map<string, T>(); return (k: string): T => { if (!m.has(k)) m.set(k, f(k)); return m.get(k)!; }; };
const TREES = 5;
/** (There's no wind gets through a front door) */
const STIFF: readonly Grove[] = ['books', 'doors', 'files', 'sums'];
const treeTex = memo((k) => { const [s, i, of] = k.split(':'), p = of ? grove(of as Grove, +i < TREES, +i) : +i >= TREES ? bush(s as Season, +i) : tree(s as Season, +i), [c, g] = canvas(p.w, p.h); p.to(g, 0, 0); return tex(c); });
const propSheet = memo((k) => { const [s, of] = k.split(':'); return props(s as Season, LITTER[of as Grove]); });
const cliffTex = memo((k) => tex(cliff(k as Season), true));
let bitSheet: ReturnType<typeof bits> | null = null;
export const getBits = () => (bitSheet ??= bits());
/** Somebody who's gone over: the same, only stone, and there's moss on the bits that face up. */
const stoned = memo((who: string): Sheet & object => {
  const s = who === 'pip' ? pip() : FOLK[who as keyof typeof FOLK](), [c, g] = canvas(s.canvas.width, s.canvas.height), [lit] = canvas(s.canvas.width, s.canvas.height), R = [[46, 48, 66], [84, 88, 108], [122, 128, 144], [158, 164, 176], [200, 204, 208]];
  g.drawImage(s.canvas, 0, 0);
  const im = g.getImageData(0, 0, c.width, c.height), d = im.data, had = d.slice();
  for (let i = 0; i < d.length; i += 4) if (d[i + 3]) {
    const x = (i / 4) % c.width, y = Math.floor(i / 4 / c.width), v = (had[i] * 0.35 + had[i + 1] * 0.5 + had[i + 2] * 0.15) / 255 + (noise(x / 2, y / 2, 9) - 0.5) * 0.16, q = R[Math.max(0, Math.min(4, Math.floor(v * 5.4)))], up = y > 1 && !had[i - c.width * 8 + 3], moss = up && noise(x / 2.6, y / 2.6, 5) > 0.5;
    [d[i], d[i + 1], d[i + 2]] = moss ? (v > 0.5 ? [140, 190, 84] : [82, 132, 66]) : q;
  }
  g.putImageData(im, 0, 0);
  return { ...s, canvas: c, glow: lit };
});

const CUT = 'if(uHero.z>0. && vClip.w<uHero.z-.7){ vec2 d=(vClip.xy/vClip.w-uHero.xy)*vec2(1.7,1.); float k=smoothstep(.24,.62,length(d)); vec2 q=mod(floor(gl_FragCoord.xy/2.),4.); float b=fract(dot(q,vec2(.25,.0625))+mod(q.x*q.y,3.)*.33); if(b>k*1.02) discard; }';
/** A house does the same, so nobody's ever lost behind a roof. */
function aside<T extends THREE.Material>(m: T): T {
  m.onBeforeCompile = (s) => {
    s.uniforms.uHero = hero;
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec4 vClip;').replace('#include <project_vertex>', '#include <project_vertex>\nvClip=gl_Position;');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nuniform vec3 uHero; varying vec4 vClip;').replace('#include <alphatest_fragment>', `#include <alphatest_fragment>\n${CUT}`);
  };
  return m;
}

/** Leaves that stir, and get out of the way of whoever's behind them. */
function leafy(m: THREE.MeshLambertMaterial, sway: number, cut: boolean): THREE.MeshLambertMaterial {
  m.onBeforeCompile = (s) => {
    s.uniforms.uT = time; s.uniforms.uHero = hero;
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nuniform float uT; varying vec4 vClip;')
      .replace('#include <begin_vertex>', `#include <begin_vertex>
        vec4 wp=instanceMatrix*vec4(0.,0.,0.,1.); float bend=uv.y*uv.y*${sway.toFixed(3)};
        transformed.x+=(sin(uT*1.3+wp.x*.7+wp.z*.4)+.5*sin(uT*2.9+wp.x*1.7))*bend;`)
      .replace('#include <project_vertex>', '#include <project_vertex>\nvClip=gl_Position;');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nuniform vec3 uHero; varying vec4 vClip;')
      .replace('#include <alphatest_fragment>', `#include <alphatest_fragment>
        ${cut ? CUT : ''}`);
  };
  return m;
}
const leanNormals = (g: THREE.BufferGeometry, y: number, z: number) => { const n = g.attributes.normal; for (let i = 0; i < n.count; i++) n.setXYZ(i, 0, y, z); return g; };

class Mesher {
  p: number[] = []; n: number[] = []; t: number[] = [];
  /** Four corners, round from the top left as you look at it. */
  quad(a: number[], b: number[], c: number[], d: number[], n: number[], ta: number[], tc: number[]): void {
    for (const v of [a, d, c, a, c, b]) this.p.push(...v);
    for (let i = 0; i < 6; i++) this.n.push(...n);
    const [u0, v0] = ta, [u1, v1] = tc;
    this.t.push(u0, v0, u0, v1, u1, v1, u0, v0, u1, v1, u1, v0);
  }
  mesh(m: THREE.Material): THREE.Mesh {
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(this.p, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(this.n, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(this.t, 2));
    const o = new THREE.Mesh(g, m);
    o.castShadow = o.receiveShadow = true;
    return o;
  }
}

export class World {
  readonly scene = new THREE.Scene();
  readonly sun: THREE.DirectionalLight;
  readonly rim: string;
  readonly sprites = new Map<string, Sprite>();
  private readonly flicker: { l: THREE.PointLight; k: number; s: number }[] = [];
  private readonly from: THREE.Vector3;
  private readonly fires: Sprite[] = [];
  private readonly shafts = new THREE.Group();
  private readonly motes: THREE.ShaderMaterial;
  private readonly life: Life;
  private t = 0;
  /** What's being built goes in here. */
  private into: THREE.Object3D = this.scene;
  private readonly pieces = new Map<string, THREE.Object3D>();

  constructor(readonly map: GameMap, readonly stand = 1.18, private readonly flags: Record<string, boolean> = {}) {
    const m = MOODS[map.mood], s = this.scene;
    this.rim = m.rim;
    s.background = new THREE.Color(m.fog);
    s.fog = new THREE.Fog(m.fog, m.near, m.far);
    s.add(new THREE.HemisphereLight(m.sky, m.earth, m.skyK));
    this.sun = new THREE.DirectionalLight(m.sun, m.sunK);
    this.from = new THREE.Vector3(...m.from).multiplyScalar(2);
    this.sun.castShadow = true;
    this.sun.shadow.mapSize.set(2048, 2048);
    Object.assign(this.sun.shadow.camera, { left: -19, right: 19, top: 17, bottom: -17, near: 1, far: 70 });
    this.sun.shadow.bias = -0.0006; this.sun.shadow.normalBias = 0.03; this.sun.shadow.radius = 2.5;
    s.add(this.sun, this.sun.target);
    this.land(); this.trees(); this.tufts(); this.water();
    for (const h of map.houses) this.house(h);
    if (map.room) this.walls(map.room);
    for (const t of map.things) if ((!t.when || t.when(flags)) && !(t.until && t.kind !== 'roller' && flags[t.until])) { this.into = new THREE.Group(); s.add(this.into); this.lot.push([this.into, t.x + 0.5, t.z + 0.5]); this.thing(t); if (t.id) this.pieces.set(t.id, this.into); this.into = s; }
    if (m.shafts) this.beams(m.shafts);
    this.motes = this.dust(m.mote);
    this.turning = !!flags.grind;
    this.life = new Life(s, map, stand, m.rim, time, m.fog, aside, flags); this.sun.intensity *= this.life.dim;
  }

  private land(): void {
    const { map } = this, top = new Mesher(), side = new Mesher(), { w, h } = map;
    const bank = (x0: number, z0: number, x1: number, z1: number, hi: number, lo: number, n: number[]) => {
      if (hi - lo < 0.01) return;
      const u0 = (n[0] ? z0 : x0) / 4, u1 = u0 + Math.hypot(x1 - x0, z1 - z0) / 4 * (n[0] ? Math.sign(z1 - z0) : Math.sign(x1 - x0));
      side.quad([x0, hi, z0], [x1, hi, z1], [x1, lo, z1], [x0, lo, z0], n, [u0, 1], [u1, 1 - (hi - lo) / 2]);
    };
    for (let z = 0; z < h; z++) for (let x = 0; x < w; x++) {
      const c = map.at(x, z)!, H = c.kind === 'plank' ? 0 : c.h; if (c.kind === 'void') continue; const uv = (a: number, b: number) => [a / w, 1 - b / h];
      if (c.kind === 'stairs') {
        for (let i = 0; i < 2; i++) {
          const z0 = z + i / 2, z1 = z0 + 0.5, y = map.height(x + 0.5, z0 + 0.001), y1 = map.height(x + 0.5, Math.min(z1 + 0.001, h - 0.01));
          top.quad([x, y, z0], [x + 1, y, z0], [x + 1, y, z1], [x, y, z1], [0, 1, 0], uv(x, z0), uv(x + 1, z1));
          top.quad([x, y, z1], [x + 1, y, z1], [x + 1, Math.min(y, y1), z1], [x, Math.min(y, y1), z1], [0, 0, 1], uv(x, z0), uv(x + 1, z0 + 0.2));
          for (const s of [-1, 1]) if (map.at(x + s, z)?.kind !== 'stairs') { const X = s < 0 ? x : x + 1; s < 0 ? bank(X, z0, X, z1, y, c.h, [-1, 0, 0]) : bank(X, z1, X, z0, y, c.h, [1, 0, 0]); }
        }
        continue;
      }
      top.quad([x, H, z], [x + 1, H, z], [x + 1, H, z + 1], [x, H, z + 1], [0, 1, 0], uv(x, z), uv(x + 1, z + 1));
      const lo = (dx: number, dz: number) => { const o = map.at(x + dx, z + dz); return !o ? H : o.kind === 'stairs' ? Math.min(H, o.h) : o.h; };
      bank(x, z + 1, x + 1, z + 1, H, lo(0, 1), [0, 0, 1]);
      bank(x + 1, z + 1, x + 1, z, H, lo(1, 0), [1, 0, 0]);
      bank(x, z, x, z + 1, H, lo(-1, 0), [-1, 0, 0]);
      bank(x + 1, z, x, z, H, lo(0, -1), [0, 0, -1]);
    }
    const floor = tex(ground(w, h, map.season, (x, z) => map.at(x, z)));
    this.scene.add(top.mesh(new THREE.MeshLambertMaterial({ map: floor })), side.mesh(new THREE.MeshLambertMaterial({ map: cliffTex(map.season) })));
    // Rails along a bridge
    const wood = new THREE.MeshLambertMaterial({ color: ({ gold: '#8a5a3c', coast: '#a08a78', snow: '#584a5c', works: '#8a5a38', blank: '#dfe2f0', manila: '#c89c60' } as Record<string, string>)[map.season] ?? '#5a4a44' });
    const planks = map.cells.flatMap((c, i) => (c.kind === 'plank' ? [[i % w, Math.floor(i / w)]] : []));
    if (planks.length) {
      const xs = planks.map(([x]) => x), zs = planks.map(([, z]) => z), z0 = Math.min(...zs), z1 = Math.max(...zs) + 1;
      for (const X of [Math.min(...xs) + 0.06, Math.max(...xs) + 0.94]) {
        this.box(0.12, 0.12, z1 - z0, X, 0.8, (z0 + z1) / 2, wood);
        for (let z = z0; z <= z1; z += (z1 - z0) / 4) this.box(0.2, 1.5, 0.2, X, 0.25, z, wood);
      }
    }
  }
  /** What's being built now's tall, so it thins out if he's behind it. */
  private fading = false;
  private readonly lot: [THREE.Object3D, number, number][] = [];
  /** Everything within that far gets pulled in to there, and rolled up small, and gone. */
  async roll_(x: number, z: number, far: number, ms: number): Promise<void> {
    const of = this.lot.filter(([o, a, b]) => o.visible && Math.hypot(a - x, b - z) < far), t0 = performance.now();
    for (;;) {
      const all = Math.min(1, (performance.now() - t0) / ms);
      for (const [o, a, b] of of) { const d = Math.hypot(a - x, b - z), k = Math.max(0, Math.min(1, (all - (d / (far + 0.01)) * 0.45) / 0.55)), e = k * k, q = 1 - e * 0.97, turn = Math.atan2(b - z, a - x) + e * 2.4, r = d * (1 - e); o.scale.setScalar(q); o.position.set(x + Math.cos(turn) * r - a * q, Math.sin(k * Math.PI) * 1.6, z + Math.sin(turn) * r - b * q); if (k >= 1) o.visible = false; }
      if (all >= 1) return;
      await new Promise((r) => setTimeout(r, 14));
    }
  }
  /** The one on RIVET's roof, if this is where it is. */
  clock?: TownClock;
  private stopped = true;
  private readonly alive: ((t: number) => void)[] = [];
  private box(w: number, h: number, d: number, x: number, y: number, z: number, m: THREE.Material | THREE.Material[]): THREE.Mesh {
    // Anything that's only been given a colour gets painted properly. (Unless it lights up)
    let g: THREE.BufferGeometry | undefined;
    if (m instanceof THREE.MeshLambertMaterial && !m.map && !m.emissive.getHex() && !m.transparent) { const p = skin(m.color, w, h, d), fade = this.fading; g = p.g; m = new THREE.MeshLambertMaterial({ map: p.map }); if (fade) aside(m); }
    const o = new THREE.Mesh(g ?? new THREE.BoxGeometry(w, h, d), m);
    o.position.set(x, y, z); o.castShadow = o.receiveShadow = true;
    this.into.add(o);
    return o;
  }

  private trees(): void {
    const { map } = this, r = seeded(77), arena = map.id.startsWith('arena'), spots: THREE.Matrix4[][] = Array.from({ length: TREES * 2 }, () => []);
    const put = (i: number, x: number, z: number, w: number, h: number) => spots[i].push(new THREE.Matrix4().compose(new THREE.Vector3(x, map.at(x, z)!.h, z), new THREE.Quaternion(), new THREE.Vector3(w * PX * (r() < 0.5 && map.grove !== 'sums' ? -1 : 1), h * PX * this.stand, 1)));
    for (let z = 0; z < map.h; z++) for (let x = 0; x < map.w; x++) {
      const c = map.at(x, z)!;
      if (!c.tree) continue;
      // You look over these at whatever's behind them, so nothing's taller than there's room for
      let room = 9;
      if (!arena) for (let k = 1; k < 9 && room === 9; k++) for (const dx of [-1, 0, 1]) { const o = map.at(x + dx, z - k); if (o && !o.tree) { room = k + (c.h - o.h) * -1.4; break; } }
      const tall = room * 0.62 + 0.5, kind = Math.floor(noise(x / 5, z / 5, 9) * 3.2 + r() * 1.8) % TREES, X = x + 0.2 + r() * 0.6, Z = z + 0.2 + r() * 0.6;
      if (tall < 4.4) { if (r() < 0.62) { const k = 0.7 + r() * 0.35; put(TREES + kind, X, Z, 48 * k, 32 * Math.min(k, Math.max(0.55, tall / 2.2))); } }
      else if (r() < 0.5) { const k = Math.min(0.8 + r() * 0.45, tall / 5.4); put(kind, X, Z, 72 * k, 88 * k); }
    }
    const g = leanNormals(new THREE.PlaneGeometry(1, 1).translate(0, 0.5, 0), 0.62, 0.78);
    spots.forEach((at, i) => {
      if (!at.length) return;
      const o = new THREE.InstancedMesh(g, leafy(new THREE.MeshLambertMaterial({ map: treeTex(`${map.season}:${i}${map.grove ? `:${map.grove}` : ''}`), alphaTest: 0.5, side: THREE.DoubleSide }), map.grove && STIFF.includes(map.grove) ? 0 : 0.018, i < TREES), at.length);
      at.forEach((mx, k) => o.setMatrixAt(k, mx));
      o.castShadow = true; o.frustumCulled = false;
      this.scene.add(o);
    });
  }
  private tufts(): void {
    const { map } = this, sh = propSheet(`${map.season}:${map.grove ?? ''}`), r = seeded(33), spots: Record<string, THREE.Matrix4[]> = {}, t = tex(sh.canvas);
    const put = (n: string, x: number, z: number, k: number) => (spots[n] ??= []).push(new THREE.Matrix4().compose(new THREE.Vector3(x, map.height(x, z), z), new THREE.Quaternion(), new THREE.Vector3(2 * k * (r() < 0.5 ? -1 : 1), 1.5 * k * this.stand, 1)));
    for (let z = 0; z < map.h; z++) for (let x = 0; x < map.w; x++) {
      const c = map.at(x, z)!;
      if (c.kind !== 'grass' || c.bare || ((map.season === 'snow' || map.season === 'blank' || map.season === 'manila' || map.season === 'works') && !c.tree && r() < 0.72)) continue;
      const lush = noise(x / 4, z / 4, 12);
      for (let i = 0; i < (c.tree ? 1 : lush > 0.55 ? 3 : 1); i++) { const q = r(); put(q < 0.36 ? 'tuft0' : q < 0.62 ? 'tuft1' : q < 0.82 ? 'tuft2' : c.tree ? 'fern' : q < 0.89 ? 'flower0' : q < 0.95 ? 'flower1' : 'fern', x + r(), z + 0.1 + r() * 0.8, 0.6 + r() * 0.3); }
      if (c.tree && r() < 0.05) put('rock', x + 0.5, z + 0.5, 0.8 + r() * 0.5);
    }
    for (const [n, at] of Object.entries(spots)) {
      const g = leanNormals(new THREE.PlaneGeometry(1, 1).translate(0, 0.5, 0), 0.85, 0.5), uv = g.attributes.uv, k = sh.names[n];
      for (let i = 0; i < uv.count; i++) uv.setX(i, (uv.getX(i) + k) / sh.n);
      const o = new THREE.InstancedMesh(g, leafy(new THREE.MeshLambertMaterial({ map: t, alphaTest: 0.5, side: THREE.DoubleSide }), n === 'rock' ? 0 : 0.05, false), at.length);
      at.forEach((mx, i) => o.setMatrixAt(i, mx));
      o.receiveShadow = true; o.frustumCulled = false;
      this.scene.add(o);
    }
  }

  private water(): void {
    const { map } = this, wet = map.cells.flatMap((c, i) => (c.kind === 'water' || c.kind === 'plank' ? [Math.floor(i / map.w)] : []));
    if (!wet.length) return;
    const z0 = Math.min(...wet), z1 = Math.max(...wet) + 1, d = z1 - z0, data = new Uint8Array(map.w * map.h * 4);
    map.cells.forEach((c, i) => { data[i * 4] = c.kind === 'water' || c.kind === 'plank' ? 255 : 0; data[i * 4 + 3] = 255; });
    const mask = new THREE.DataTexture(data, map.w, map.h);
    mask.magFilter = mask.minFilter = THREE.LinearFilter; mask.needsUpdate = true;
    const m = MOODS[map.mood], o = new Reflector(new THREE.PlaneGeometry(map.w, d), {
      textureWidth: 768, textureHeight: 512, clipBias: 0.002, multisample: 0,
      shader: {
        name: 'Water',
        uniforms: { color: { value: null }, tDiffuse: { value: null }, textureMatrix: { value: null }, uT: time, mask: { value: mask }, size: { value: new THREE.Vector2(map.w, map.h) }, deep: { value: new THREE.Color(({ gold: '#2a4a78', coast: '#1c6c88', snow: '#5a78b0', blank: '#c8d0f0' } as Record<string, string>)[map.season] ?? '#0c4458') }, sun: { value: new THREE.Color(m.sun) }, fogC: { value: new THREE.Color(m.fog) }, fogR: { value: new THREE.Vector2(m.near, m.far) } },
        vertexShader: 'uniform mat4 textureMatrix; varying vec4 vP; varying vec3 vW; varying float vD; void main(){ vP=textureMatrix*vec4(position,1.); vW=(modelMatrix*vec4(position,1.)).xyz; vec4 q=modelViewMatrix*vec4(position,1.); vD=-q.z; gl_Position=projectionMatrix*q; }',
        fragmentShader: `uniform sampler2D tDiffuse,mask; uniform vec2 size,fogR; uniform vec3 deep,sun,fogC,color; uniform float uT; varying vec4 vP; varying vec3 vW; varying float vD;
          float h(vec2 p){ return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453); }
          float n(vec2 p){ vec2 i=floor(p),f=fract(p); f=f*f*(3.-2.*f); return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y); }
          void main(){ vec2 w=floor(vW.xz*16.)/16.; float a=n(vec2(w.x*1.3-uT*.7,w.y*4.+uT*.25)), b=n(vec2(w.x*2.7-uT*1.1,w.y*8.-uT*.3));
            vec2 o=vec2(a-.5,b-.5)*vec2(.035,.05); vec3 r=texture2D(tDiffuse,vP.xy/vP.w+o).rgb;
            float edge=texture2D(mask,w/size).r; vec3 c=mix(deep*(.5+a*.4),r,.62);
            c+=sun*smoothstep(.74,.86,a*.55+b*.5)*.55;
            c=mix(c,mix(sun,vec3(.8,.9,1.),.6)*.7,smoothstep(.66,.58,edge+(b-.5)*.3)*.35);
            c=mix(c,fogC,smoothstep(fogR.x,fogR.y,vD)); gl_FragColor=vec4(c+color*0.,1.); }`,
      },
    });
    // (It makes copies of what it's given)
    const uni = (o.material as THREE.ShaderMaterial).uniforms;
    uni.uT = time; uni.mask.value = mask;
    o.rotateX(-Math.PI / 2);
    o.position.set(map.w / 2, -0.34, z0 + d / 2);
    this.scene.add(o);
  }

  private house(h: House): void {
    const y = this.map.at(h.x, h.z + h.d)?.h ?? 0, X = h.x + h.w / 2, Z = h.z + h.d / 2;
    const mat = (w: number, door?: number, look: HouseLook = h) => { const t = wall(w, h.h, look, door); return aside(new THREE.MeshLambertMaterial({ map: tex(t.map), emissiveMap: tex(t.glow), emissive: new THREE.Color(2.1, 1.7, 1.2) })); };
    const side = mat(h.d, undefined, { ...h, sign: undefined }), plain = aside(new THREE.MeshLambertMaterial({ color: '#3a2a30' }));
    this.box(h.w, h.h, h.d, X, y + h.h / 2, Z, [side, side, plain, plain, mat(h.w, h.door), side]);
    // A pitched roof, hanging over a bit
    const o = 0.55, rise = h.d * 0.62, top = y + h.h, len = Math.hypot(h.d / 2 + o, rise + o * 0.75), k = new Mesher(), x0 = h.x - o, x1 = h.x + h.w + o, eave = top - o * 0.8, ridge = top + rise, u = (x1 - x0) / 4, v = len / 4, ny = (h.d / 2 + o) / len, nz = (ridge - eave) / len;
    k.quad([x0, ridge, Z], [x1, ridge, Z], [x1, eave, h.z + h.d + o], [x0, eave, h.z + h.d + o], [0, ny, nz], [0, v], [u, 0]);
    k.quad([x1, ridge, Z], [x0, ridge, Z], [x0, eave, h.z - o], [x1, eave, h.z - o], [0, ny, -nz], [0, v], [u, 0]);
    const roof = tex(shingles(h.roof), true), rm = aside(new THREE.MeshLambertMaterial({ map: roof, side: THREE.DoubleSide }));
    this.scene.add(k.mesh(rm));
    const gable = new THREE.BufferGeometry(), gx = [h.x + 0.01, h.x + h.w - 0.01];
    gable.setAttribute('position', new THREE.Float32BufferAttribute(gx.flatMap((x) => [x, top, h.z, x, top, h.z + h.d, x, ridge - 0.1, Z]), 3)); gable.computeVertexNormals();
    this.scene.add(new THREE.Mesh(gable, aside(new THREE.MeshLambertMaterial({ color: h.colour, side: THREE.DoubleSide }))));
    const beam = aside(new THREE.MeshLambertMaterial({ color: '#5a3828' }));
    this.box(x1 - x0, 0.16, 0.16, X, ridge, Z, beam); this.box(x1 - x0, 0.14, 0.14, X, eave, h.z + h.d + o, beam);
    const st = tex(wall(1, 2, { wall: 'stone', colour: '#8a8088', roof: '' }).map);
    this.box(0.8, 2, 0.8, h.x + h.w * 0.78, ridge - 0.1, Z - 0.3, aside(new THREE.MeshLambertMaterial({ map: st })));
    if (h.door !== undefined) this.lamp(h.x + h.door, y + 1.5, h.z + h.d + 0.9, '#ffb860', 7, 5);
  }
  /** A room, with the front off it. */
  private walls(r: NonNullable<GameMap['room']>): void {
    const w = r.x1 - r.x0, d = r.z1 - r.z0, H = 3, edge = new THREE.MeshLambertMaterial({ color: '#2c1c24' }), mat = (n: number, win?: readonly number[]) => { const t = inside(n, H, r.paper, win); return new THREE.MeshLambertMaterial({ map: tex(t.map), emissiveMap: tex(t.glow), emissive: new THREE.Color(1.5, 1.4, 1.2) }); };
    this.box(w, H, 0.4, r.x0 + w / 2, H / 2, r.z0 - 0.2, [edge, edge, edge, edge, mat(w, r.windows), edge]);
    const side = mat(d);
    for (const s of [-1, 1]) this.box(0.4, H, d + 0.4, s < 0 ? r.x0 - 0.2 : r.x1 + 0.2, H / 2, r.z0 + d / 2 - 0.2, s < 0 ? [side, edge, edge, edge, edge, edge] : [edge, side, edge, edge, edge, edge]);
    // The front of it, only as high as the skirting, and the step
    for (const s of [-1, 1]) this.box(w / 2 - 1 + 0.4, 0.3, 0.3, r.x0 + w / 2 + s * (w / 4 + 0.7), 0.15, r.z1 + 0.15, edge);
    this.lamp(r.x0 + w * 0.3, 2.3, r.z0 + d * 0.55, '#ffc070', 9, 9); this.lamp(r.x0 + w * 0.75, 2.3, r.z0 + d * 0.55, '#ffc070', 9, 9);
  }
  /** Takes something away: a gate that's been opened. */
  drop(id: string): void { this.pieces.get(id)?.removeFromParent(); this.pieces.delete(id); }
  /** Tables, chairs, and what's on them. */
  private furniture(t: Thing, y: number): boolean {
    const [x, z] = middle(t), seed = t.x + t.z, flat = (c: string) => new THREE.MeshLambertMaterial({ color: c }), pic = (k: Front, w: number, h: number) => new THREE.MeshLambertMaterial({ map: tex(front(k, w, h, seed)) }), wood = flat('#8e5c3c'), top = flat('#b07c54'), dark = flat('#5a3828');
    const stand = (k: Front, w: number, h: number, d: number, m = wood) => this.box(w, h, d, x, y + h / 2, z - (1 - d) / 2, [m, m, top, m, pic(k, w, h), m]);
    const legs = (w: number, d: number, h: number) => { for (const a of [-1, 1]) for (const b of [-1, 1]) this.box(0.14, h, 0.14, x + a * (w / 2 - 0.12), y + h / 2, z + b * (d / 2 - 0.12), dark); };
    if (t.kind === 'shelf') stand('shelf', 1.9, 2.2, 0.5);
    else if (t.kind === 'dresser') stand('dresser', 1.9, 2.1, 0.55);
    else if (t.kind === 'cupboard') stand('cupboard', 0.95, 1.9, 0.6);
    else if (t.kind === 'press') stand('press', 1, 1.25, 0.7, flat('#5a7a8a'));
    else if (t.kind === 'trunk') { stand('chest', 1.5, 0.75, 0.8); this.box(1.55, 0.14, 0.85, x, y + 0.8, z - 0.1, dark); }
    else if (t.kind === 'stove') { stand('stove', 1, 1.05, 0.8, flat('#4a4658')); this.box(0.22, 2, 0.22, x + 0.25, y + 2, z - 0.3, flat('#3a3648')); this.box(0.4, 0.34, 0.4, x - 0.18, y + 1.24, z - 0.1, flat('#c86a48')); this.lamp(x, y + 0.7, z + 0.9, '#ff9040', 9, 5); }
    else if (t.kind === 'hearth') { const m = new THREE.MeshLambertMaterial({ map: tex(wall(2, 2, { wall: 'stone', colour: '#8a8088', roof: '' }).map) }); this.box(2.1, 2, 0.6, x, y + 1, z - 0.2, m); this.box(1.2, 1.05, 0.1, x, y + 0.53, z + 0.12, flat('#140c14')); this.box(2.4, 0.18, 0.8, x, y + 2.05, z - 0.15, dark); this.box(0.95, 3, 0.5, x, y + 3.4, z - 0.3, m); const f = new Sprite(getBits(), this.stand, 1.9); f.set('fire0'); f.pos.set(x, y, z + 0.25); f.size(0.72); this.into.add(f.root); this.fires.push(f); this.lamp(x, y + 0.8, z + 0.9, '#ff8030', 20, 8); }
    else if (t.kind === 'sofa') { const c = flat('#7a4a6a'), d = flat('#8e5a7c'), leg = flat('#4a2c20'); this.box(2.1, 0.34, 0.95, x, y + 0.27, z + 0.05, c); this.box(2.1, 0.8, 0.26, x, y + 0.72, z - 0.36, c); for (const s of [-1, 1]) { this.box(0.26, 0.62, 1, x + s * 1.04, y + 0.45, z + 0.05, d); this.box(0.86, 0.16, 0.72, x + s * 0.45, y + 0.51, z + 0.12, d); this.box(0.1, 0.12, 0.1, x + s * 1, y + 0.06, z + 0.45, leg); } this.box(0.4, 0.34, 0.14, x - 0.55, y + 0.74, z - 0.12, flat('#e0a848')).rotation.z = 0.2; }
    else if (t.kind === 'bed') { this.box(1.1, 0.5, 2, x, y + 0.25, z + 0.5, dark); this.box(1.02, 0.2, 1.9, x, y + 0.55, z + 0.52, flat('#f4ecdc')); const q = new THREE.MeshLambertMaterial({ map: tex(front('quilt', 1.1, 1.35, seed)) }); this.box(1.1, 0.24, 1.3, x, y + 0.57, z + 0.82, q); this.box(0.78, 0.18, 0.42, x, y + 0.7, z - 0.15, flat('#ffffff')); this.box(1.15, 1.1, 0.12, x, y + 0.55, z - 0.48, wood); }
    else if (t.kind === 'table') { this.box(1.9, 0.12, 1, x, y + 0.82, z, top); legs(1.9, 1, 0.78); this.box(1, 0.02, 0.98, x, y + 0.89, z, flat('#e8dcc8')); for (const [a, b, c] of [[-0.6, 0.1, '#c86a48'], [0.15, -0.15, '#78a8bc'], [0.6, 0.15, '#e0b060']] as const) this.box(0.2, 0.24, 0.2, x + a, y + 1.01, z + b, flat(c)); }
    else if (t.kind === 'desk') { this.box(1.9, 0.12, 0.9, x, y + 0.88, z, top); this.box(0.6, 0.82, 0.8, x + 0.6, y + 0.41, z, [wood, wood, wood, wood, pic('cupboard', 0.6, 0.82), wood]); legs(1.9, 0.9, 0.84); for (let i = 0; i < 3; i++) this.box(0.34, 0.03, 0.44, x - 0.55 + i * 0.42, y + 0.96 + i * 0.01, z + (i % 2) * 0.1, flat('#fff8e8')).rotation.y = i * 0.5 - 0.4; this.box(0.14, 0.3, 0.14, x + 0.75, y + 1.09, z - 0.2, flat('#5a88c0')); }
    else if (t.kind === 'counter') { this.box(3, 1, 0.7, x, y + 0.5, z, [wood, wood, top, wood, pic('bench', 3, 1), wood]); this.box(3.1, 0.12, 0.85, x, y + 1.03, z, top); for (let i = 0; i < 4; i++) this.box(0.18, 0.3, 0.18, x - 1.1 + i * 0.5, y + 1.24, z, flat(i % 2 ? '#f0c050' : '#e8f0f8')); }
    else if (t.kind === 'hatch') { this.box(1.5, 2.1, 0.2, x, y + 1.05, z - 0.45, dark); this.box(1.1, 1.8, 0.1, x, y + 0.9, z - 0.32, flat('#0c0810')); for (let i = 0; i < 3; i++) this.box(1.05, 0.08, 0.16, x, y + 0.3 - i * 0.12, z - 0.25 + i * 0.1, top); }
    else if (t.kind === 'gate') { const n = t.h ?? 4; for (let i = 0; i < n * 2; i++) this.box(0.2, 1.25 + (i % 2) * 0.12, 0.1, t.x + 0.25 + i * 0.5, y + 0.65, z, wood); for (const h of [0.4, 1]) this.box(n, 0.14, 0.14, x, y + h, z + 0.08, dark); this.box(0.3, 0.34, 0.16, x, y + 0.8, z + 0.18, flat('#f0c050')); }
    else if (t.kind === 'ropes') {
      // A post at both ends, however long it is, and the rest shared out in between
      const long = t.h! - 0.4, gaps = Math.round(long / 2), gap = long / gaps, red = flat('#b82a3a');
      for (let i = 0; i <= gaps; i++) {
        const x = t.x + 0.2 + i * gap, s = new Sprite(getBits(), this.stand); s.set('post2'); s.size(0.6); s.pos.set(x, y, z); this.into.add(s.root);
        if (i < gaps) for (let k = 0; k < 6; k++) this.box(gap / 6 + 0.03, 0.09, 0.09, x + ((k + 0.5) * gap) / 6, y + 0.72 - Math.sin(((k + 0.5) / 6) * Math.PI) * 0.2, z, red);
      }
    }
    else if (t.kind === 'drawbridge') { const o = this.box(3, 4.4, 0.2, x, y + 2, z - 0.8, new THREE.MeshLambertMaterial({ map: tex(wall(3, 4, { wall: 'timber', colour: '#a87850', roof: '' }).map) })); o.rotation.x = 0.16; for (const s of [-1.7, 1.7]) { this.box(0.3, 3.4, 0.3, x + s, y + 1.7, z + 0.4, dark); this.box(0.06, 0.06, 2, x + s, y + 3.5, z - 0.3, flat('#8a8fa8')); } }
    else if (t.kind === 'deck') { const n = t.h!, m = new THREE.MeshLambertMaterial({ map: tex(wall(3, 1, { wall: 'timber', colour: '#a87850', roof: '' }).map) }); for (let i = 0; i < n * 2; i++) this.box(3, 0.14, 0.46, x, 0.0 - 0.07 + 0.02, t.z + 0.25 + i * 0.5, m); for (const s of [-1.5, 1.5]) { this.box(0.12, 0.12, n, x + s, 0.75, t.z + n / 2, wood); for (let i = 0; i <= 4; i++) this.box(0.16, 0.95, 0.16, x + s, 0.35, t.z + (i * n) / 4, dark); } }
    else if (t.kind === 'windlass') { this.box(0.2, 1.1, 0.2, x - 0.45, y + 0.55, z, dark); this.box(0.2, 1.1, 0.2, x + 0.45, y + 0.55, z, dark); const c = new THREE.Mesh(new THREE.CylinderGeometry(0.26, 0.26, 0.8, 10).rotateZ(Math.PI / 2), wood); c.position.set(x, y + 0.95, z); c.castShadow = true; this.into.add(c); this.box(0.1, 0.5, 0.1, x - 0.62, y + 1.15, z, flat('#8a8fa8')); }
    else if (t.kind === 'wheel') { const R = t.h ?? 2.4, g = new THREE.Group(), add = (m: THREE.Mesh) => { m.castShadow = true; g.add(m); }; for (const s of [-0.4, 0.4]) { const o = new THREE.Mesh(new THREE.TorusGeometry(R, 0.12, 4, 20), wood); o.position.z = s; add(o); } for (let i = 0; i < 12; i++) { const a = (i / 12) * 6.283, b = new THREE.Mesh(new THREE.BoxGeometry(0.7, 0.1, 1), top); b.position.set(Math.cos(a) * R, Math.sin(a) * R, 0); b.rotation.z = a; add(b); if (i < 3) { const p = new THREE.Mesh(new THREE.BoxGeometry(R * 2, 0.14, 0.14), dark); p.rotation.z = a * 2; add(p); } } g.position.set(x, y + R * 0.72, z); this.into.add(g); this.wheels.push(g); }
    else if (t.kind === 'switch') {
      const c = t.colour ?? '#ffd24a', lever = new THREE.Group(), stick = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.7, 0.1), flat('#b8c0d0')), knob = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.28, 0.28), new THREE.MeshLambertMaterial({ color: c, emissive: c }));
      this.box(0.8, 0.36, 0.6, x, y + 0.18, z, dark); this.box(0.7, 0.08, 0.5, x, y + 0.4, z, flat(c)); this.box(0.12, 0.12, 0.44, x, y + 0.46, z, flat('#241e34'));
      stick.position.y = 0.35; knob.position.y = 0.78; stick.castShadow = knob.castShadow = true;
      lever.add(stick, knob); lever.position.set(x, y + 0.42, z); this.into.add(lever);
      this.levers.set(t.id!, { lever, knob: knob.material, l: this.lamp(x, y + 1.3, z + 0.7, c, 0, 5) });
    }
    else if (t.kind === 'bars') { const n = t.h ?? 3, iron = flat(t.colour ?? '#6a6f88'); for (let i = 0; i < n * 2; i++) this.box(0.13, 1.7 + (i % 2) * 0.14, 0.13, t.x + 0.25 + i * 0.5, y + 0.85, z, iron); for (const h of [0.35, 1.45]) this.box(n, 0.13, 0.17, x, y + h, z, iron); }
    else if (t.kind === 'rack' || t.kind === 'roller') {
      const n = t.h ?? 1, roll = t.kind === 'roller', h = roll ? 1.24 : 1.35, d = roll ? 0.72 : 0.94, w = n - (roll ? 0.06 : 0);
      const hedge = roll && this.map.season === 'deep', wagon = roll && this.map.season === 'snow', seat = roll && this.map.id === 'sofa';
      if (hedge) { const m = new THREE.MeshLambertMaterial({ map: tex(wall(3, 1, { wall: 'timber', colour: '#3f7a48', roof: '' }).map) }); this.box(w, h, d, x, y + h / 2, z, m); for (let i = 0; i < 9; i++) this.box(0.42, 0.34, d + 0.12, t.x + 0.25 + i * 0.31, y + 0.35 + ((i * 5) % 4) * 0.28, z, flat(i % 3 ? '#4f9450' : '#6cb458')); }
      else if (wagon) { this.box(w, 0.2, d, x, y + 0.42, z, dark); this.box(w, 0.86, d, x, y + 0.92, z, flat('#8a4a3c')); for (let i = 0; i < 6; i++) this.box(0.06, 0.86, d + 0.05, t.x + 0.28 + i * 0.49, y + 0.92, z, dark); for (const s of [0.6, 2.4]) for (const b of [-0.3, 0.3]) this.box(0.5, 0.5, 0.12, t.x + s, y + 0.25, z + b, flat('#3a3648')); }
      else if (seat) { const c = flat('#7a4a6a'), pad = flat('#94608a'); this.box(w, h * 0.86, d, x, y + h * 0.45, z, c); for (const s of [0.78, 2.22]) this.box(1.3, 0.94, d + 0.14, t.x + s, y + 0.62, z, pad); for (const s of [0.78, 2.22]) this.box(0.14, 0.14, d + 0.2, t.x + s, y + 0.64, z, flat('#e0a848')); }
      else { const card = flat('#ecd4a8'); this.box(w, h, d, x, y + h / 2, z, this.map.season === 'manila' ? [card, card, flat('#fff0d0'), card, card, card] : [dark, dark, top, dark, pic('lost', w, h), wood]); }
      if (roll) { const c = t.colour!, m = new THREE.MeshLambertMaterial({ color: c, emissive: c, emissiveIntensity: 0.45 }); this.box(w, 0.1, d + 0.04, x, y + h + 0.03, z, m); this.box(0.42, 0.42, 0.06, x, y + 0.74, z + d / 2 + 0.03, m); this.box(w, 0.05, 0.1, x, y + 0.03, z + d / 2 + 0.08, flat('#c8ccd8')); this.rollers.set(t.id!, { o: this.into, n }); }
      else for (let i = 0; i < n; i++) if ((seed * 7 + i * 5) % 3 === 0) this.box(0.4, 0.26, 0.4, t.x + i + 0.5, y + h + 0.13, z - 0.05, flat(['#b84848', '#4a78a8', '#d0a040', '#d8c8a8'][(seed + i) % 4])).rotation.y = ((seed + i) % 5) * 0.2;
    }
    else if (t.kind === 'drawer') {
      const c = t.colour!, front = new THREE.Group(), knob = new THREE.Mesh(new THREE.BoxGeometry(0.2, 0.12, 0.1), new THREE.MeshLambertMaterial({ color: '#f0c050', emissive: '#f0c050', emissiveIntensity: 0.1 })), face = new THREE.Mesh(new THREE.BoxGeometry(0.8, 0.4, 0.5), flat(c));
      this.box(0.96, 1, 0.7, x, y + 0.5, z - 0.12, wood); this.box(1.02, 0.08, 0.78, x, y + 1.03, z - 0.1, top); this.box(0.8, 0.34, 0.04, x, y + 0.24, z + 0.24, flat(c));
      knob.position.z = 0.3; face.castShadow = true; front.add(face, knob); front.position.set(x, y + 0.68, z + 0.01); this.into.add(front);
      this.levers.set(t.id!, { lever: front, knob: knob.material, l: this.lamp(x, y + 1.2, z + 0.9, '#ffe0a0', 0, 4), out: z + 0.01 });
    }
    else if (t.kind === 'stile') {
      const g = new THREE.Group(), arms = new THREE.Group(), steel = flat('#a8b0c8'), c = new THREE.MeshLambertMaterial({ color: t.colour, emissive: t.colour, emissiveIntensity: 0.4 }), up = t.way === 'n' || t.way === 's', put = (o: THREE.Object3D, m: THREE.Mesh, a: number, b: number, d: number) => { m.position.set(a, b, d); m.castShadow = true; o.add(m); return m; }, bx = (w: number, h: number, d: number, m: THREE.Material) => new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m);
      for (const a of [-0.92, 0, 0.92]) { put(g, bx(0.2, 0.92, 0.62, steel), a, 0.46, 0); put(g, bx(0.24, 0.1, 0.66, c), a, 0.96, 0); }
      // Three arms each side, and an arrow on the floor
      for (const a of [-0.46, 0.46]) { for (let i = 0; i < 3; i++) { const m = put(arms, bx(0.62, 0.07, 0.07, i ? steel : c), a, Math.sin(i * 2.094 + 0.5) * 0.3, Math.cos(i * 2.094 + 0.5) * 0.3); m.castShadow = false; } for (const s of [-1, 1]) { const m = put(g, bx(0.36, 0.05, 0.1, c), a + s * 0.12, 0.04, -0.62); m.rotation.y = s * -0.8; m.castShadow = false; } }
      arms.position.y = 0.68; g.add(arms); g.position.set(up ? t.x + 1 : t.x + 0.5, y, up ? t.z + 0.5 : t.z + 1); this.into.add(g);
      this.stiles.set(t.id!, { g, arms }); this.lamp(g.position.x, y + 1.1, g.position.z + 0.3, t.colour!, 3, 4);
    }
    else if (t.kind === 'booth') {
      const [c, g] = canvas(48, 34), q = (f: string, a: number, b: number, w: number, h: number) => { g.fillStyle = f; g.fillRect(a, b, w, h); };
      q('#5a3a34', 0, 0, 48, 34); q('#8a5a44', 1, 1, 46, 1); q('#1c2030', 4, 5, 40, 17); q('#3a2620', 0, 24, 48, 10); q('#70483a', 2, 26, 21, 6); q('#70483a', 25, 26, 21, 6); q('#c8a058', 0, 22, 48, 2);
      // The blind's down. It's always down
      const shut = seed % 5 !== 0; if (shut) for (let i = 0; i < 8; i++) { q(i % 2 ? '#c8c0a0' : '#e8e0c4', 5, 5 + i * 2, 38, 2); } else { q('#ffe0a0', 5, 6, 38, 15); q('#fff4d0', 8, 8, 14, 9); }
      if (shut) { q('#f8f4e8', 13, 10, 22, 7); q('#b02838', 15, 12, 18, 1); q('#b02838', 17, 14, 14, 1); }
      const m = new THREE.MeshLambertMaterial({ map: tex(c), emissive: '#ffffff', emissiveMap: tex(c), emissiveIntensity: shut ? 0.08 : 0.5 }), side = flat('#4a302c');
      this.box(2.96, 2.1, 0.6, x, y + 1.05, z - 0.18, [side, side, side, side, m, side]); this.box(3, 0.14, 0.86, x, y + 0.72, z - 0.04, flat('#a87850')); this.box(0.9, 0.36, 0.1, x, y + 2.3, z + 0.05, flat('#2a2440')); this.box(0.5, 0.18, 0.04, x, y + 2.3, z + 0.12, new THREE.MeshLambertMaterial({ color: '#ff7a5a', emissive: '#ff5a3a' }));
    }
    else if (t.kind === 'nought' || t.kind === 'cross' || (t.kind === 'block' && t.mark)) { const s = new Sprite(getBits(), this.stand, 0); s.set(t.mark ?? t.kind); s.fx.uRim.value.set(this.rim); s.pos.set(x, y, z); s.size(0.95); this.into.add(s.root); if (t.mark) this.box(0.86, 0.06, 0.86, x, y + 0.03, z, flat('#8ea0f0')); }
    else if (t.kind === 'cup') {
      // Somebody's made a cup of tea. It's about as big as a shed, from down here
      const lathe = (pts: [number, number][], c: string) => { const o = new THREE.Mesh(new THREE.LatheGeometry(pts.map(([a, b]) => new THREE.Vector2(a, b)), 28), new THREE.MeshLambertMaterial({ color: c, side: THREE.DoubleSide })); o.position.set(x, y, z); o.castShadow = o.receiveShadow = true; this.into.add(o); return o; };
      lathe([[0, 0.06], [1.1, 0.06], [2.3, 0.3], [2.36, 0.36], [1.1, 0.16], [0, 0.16]], '#f4ece0');
      lathe([[0, 0.2], [0.9, 0.2], [1.22, 0.6], [1.4, 1.3], [1.46, 2.1], [1.38, 2.1], [1.3, 1.3], [1.1, 0.6]], '#fff8ee'); lathe([[1.41, 1.35], [1.45, 1.62]], '#f28c28');
      lathe([[0, 1.86], [1.36, 1.86]], '#a8622c');
      const h = new THREE.Mesh(new THREE.TorusGeometry(0.52, 0.13, 8, 20), new THREE.MeshLambertMaterial({ color: '#fff8ee' })); h.position.set(x + 1.72, y + 1.18, z); h.castShadow = true; this.into.add(h);
      const c = document.createElement('canvas'); c.width = 24; c.height = 40; const g = c.getContext('2d')!; for (let j = 0; j < 40; j++) for (const [o, w] of [[6, 2], [15, 3]]) { g.fillStyle = `rgba(255,250,240,${0.42 * Math.sin((j / 40) * Math.PI)})`; g.fillRect(Math.round(o + Math.sin(j / 5 + o) * 2.4), j, w, 1); }
      const s = new THREE.Mesh(new THREE.PlaneGeometry(1.7, 2.8), new THREE.MeshBasicMaterial({ map: tex(c), transparent: true, depthWrite: false })); s.position.set(x, y + 3.2, z + 0.2); this.into.add(s);
    }
    else if (t.kind === 'oxo' && t.mark) {
      const c = document.createElement('canvas'); c.width = c.height = 18; const g = c.getContext('2d')!, R = t.mark === 'nought' ? ['#4050a0', '#6478d0'] : ['#a83450', '#e0586c'];
      for (let i = 0; i < 18; i++) for (let j = 0; j < 18; j++) { const a = Math.hypot(i - 8.5, j - 8.5), on = t.mark === 'nought' ? a > 5 && a < 8.2 : Math.min(Math.abs(i - j), Math.abs(17 - i - j)) < 2 && i > 1 && i < 16; if (on && (i * 7 + j * 5) % 11) { g.fillStyle = R[(i + j * 3) % 5 ? 0 : 1]; g.fillRect(i, j, 1, 1); } }
      const o = new THREE.Mesh(new THREE.PlaneGeometry(0.86, 0.86), new THREE.MeshLambertMaterial({ map: tex(c), alphaTest: 0.5 })); o.rotation.x = -Math.PI / 2; o.position.set(t.x + 0.5, y + 0.035, t.z + 0.5); this.into.add(o);
    }
    else if (t.kind === 'oxo') { const pen = flat('#4c5cac'); for (const i of [1, 2]) { this.box(0.09, 0.03, 3.3, t.x + i, y + 0.015, t.z + 1.5, pen); this.box(3.3, 0.03, 0.09, t.x + 1.5, y + 0.015, t.z + i, pen); } }
    else if (t.kind === 'plate') { this.box(0.96, 0.06, 0.96, x, y + 0.02, z, dark); this.box(0.78, 0.07, 0.78, x, y + 0.04, z, new THREE.MeshLambertMaterial({ color: t.colour ?? '#c8a050', emissive: t.colour ?? '#c8a050', emissiveIntensity: 0.35 })); }
    else if (t.kind === 'block' && t.rolls) { const egg = t.rolls === 'egg', m = new THREE.Mesh(new THREE.SphereGeometry(0.42, 16, 12), new THREE.MeshLambertMaterial({ color: t.colour ?? '#f0e0c8', emissive: t.colour ?? '#f0e0c8', emissiveIntensity: egg ? 0.08 : 0.25 })); m.scale.set(egg ? 0.92 : 1, egg ? 1.2 : 1, egg ? 0.92 : 1); m.position.set(x, y + (egg ? 0.5 : 0.42), z); m.castShadow = true; this.into.add(m); if (!egg) this.box(0.16, 0.16, 0.05, x - 0.14, y + 0.6, z + 0.36, flat('#ffffff')); }
    else if (t.kind === 'block' && t.whose) { const s = new Sprite(stoned(t.whose), this.stand, 0); s.set('s0'); s.fx.uRim.value.set(this.rim); s.pos.set(x, y + 0.12, z); s.size(1.2); this.into.add(s.root); this.box(0.8, 0.14, 0.7, x, y + 0.07, z, flat('#8a90a0')); }
    else if (t.kind === 'block') { const m = new THREE.MeshLambertMaterial({ map: tex(wall(1, 1, { wall: 'timber', colour: t.colour ?? '#c89868', roof: '' }).map) }), s = flat('#f4ead0'); this.box(0.92, 0.86, 0.92, x, y + 0.43, z, m); this.box(0.95, 0.89, 0.1, x, y + 0.44, z, s); this.box(0.1, 0.89, 0.95, x, y + 0.44, z, s); }
    else return false;
    return true;
  }
  private readonly levers = new Map<string, { lever: THREE.Object3D; knob: THREE.MeshLambertMaterial; l: THREE.PointLight; /** A drawer: it doesn't go over, it comes out. */ out?: number }>();
  private readonly stiles = new Map<string, { g: THREE.Object3D; arms: THREE.Object3D }>();
  /** Turns a turnstile to face the way it goes. */
  async face(t: Thing, f: Record<string, boolean>, ms = 420): Promise<void> { const o = this.stiles.get(t.id!)?.g, a = { n: 0, w: 1, s: 2, e: 3 }[wayOf(t, f)] * (Math.PI / 2), t0 = performance.now(); if (!o) return; const was = o.rotation.y; for (;;) { const k = ms ? Math.min(1, (performance.now() - t0) / ms) : 1; o.rotation.y = was + (a - was) * k * k * (3 - 2 * k); if (k >= 1) return; await new Promise((r) => setTimeout(r, 14)); } }
  /** Somebody's gone through. */
  async click(id: string): Promise<void> { const o = this.stiles.get(id)?.arms, t0 = performance.now(); if (!o) return; for (;;) { const k = Math.min(1, (performance.now() - t0) / 300); o.rotation.x = -k * 2.094; if (k >= 1) { o.rotation.x = 0; return; } await new Promise((r) => setTimeout(r, 14)); } }
  private readonly rollers = new Map<string, { o: THREE.Object3D; n: number }>();
  /** Whether it's out of the way. */
  rolled(id: string): boolean { return (this.rollers.get(id)?.o.position.x ?? 0) > 0; }
  /** Shelves on wheels: along, in behind the next lot, or back. */
  async roll(id: string, open: boolean, ms = 520): Promise<void> { const r = this.rollers.get(id), t0 = performance.now(); if (!r) return; const a = r.o.position.x, b = open ? r.n : 0; if (a === b) return; for (;;) { const k = ms ? Math.min(1, (performance.now() - t0) / ms) : 1; r.o.position.x = a + (b - a) * k * k * (3 - 2 * k); if (k >= 1) return; await new Promise((f) => setTimeout(f, 14)); } }
  /** Up or down, and lit or not. */
  flip(id: string, on: boolean): void { const o = this.levers.get(id); if (!o) return; if (o.out !== undefined) o.lever.position.z = o.out + (on ? 0.34 : 0); else o.lever.rotation.z = on ? -0.6 : 0.6; o.knob.emissiveIntensity = on ? 1.7 : 0.12; const f = this.flicker.find((x) => x.l === o.l); if (f) f.k = on ? 9 : 0; }
  private joined: THREE.Mesh[] = [];
  /** A line on the ground, from each of these to the next. */
  join(pts: readonly { x: number; z: number }[], colour = ['#4a56b8', '#3a48d0']): void {
    for (const o of this.joined) o.parent?.remove(o);
    const ink = new THREE.MeshLambertMaterial({ color: colour[0], emissive: colour[1], emissiveIntensity: 0.7 });
    this.joined = pts.slice(1).map((b, i) => { const a = pts[i], o = this.box(Math.hypot(b.x - a.x, b.z - a.z), 0.05, 0.16, (a.x + b.x) / 2 + 0.5, 0.06, (a.z + b.z) / 2 + 0.5, ink); o.rotation.y = -Math.atan2(b.z - a.z, b.x - a.x); o.castShadow = false; return o; });
  }
  /** Moves something along: this far from where it was put. */
  shift(id: string, dx: number, dz: number): void { this.pieces.get(id)?.position.set(dx, 0, dz); }
  /** Into the floor. */
  async sink(id: string): Promise<void> { const o = this.pieces.get(id), t0 = performance.now(); if (!o) return; for (;;) { const k = Math.min(1, (performance.now() - t0) / 900); o.position.y = -2 * k * k; if (k >= 1) break; await new Promise((r) => setTimeout(r, 14)); } this.drop(id); }
  private readonly wheels: THREE.Object3D[] = [];
  /** The mill's going, whatever else isn't. */
  private turning = false;
  lamp(x: number, y: number, z: number, c: string, k: number, far: number): THREE.PointLight {
    const l = new THREE.PointLight(c, k, far, 1.5);
    l.position.set(x, y, z);
    this.scene.add(l);
    this.flicker.push({ l, k, s: Math.random() * 99 });
    return l;
  }

  private thing(t: Thing): void {
    const x = t.x + 0.5, z = t.z + 0.5, y = this.map.at(t.x, t.z)?.h ?? 0, sprite = (frame: string, glow?: number) => { const s = new Sprite(getBits(), this.stand, glow); s.set(frame); s.pos.set(x, y, z); s.fx.uRim.value.set(this.rim); this.into.add(s.root); if (t.id) this.sprites.set(t.id, s); return s; };
    const stone = (w: number, h: number) => new THREE.MeshLambertMaterial({ map: tex(wall(Math.max(1, Math.round(w)), Math.max(1, Math.round(h)), { wall: 'stone', colour: '#7a86a0', roof: '' }).map) });
    const flat = (c: string) => new THREE.MeshLambertMaterial({ color: c });
    if (t.kind === 'door') return;
    if (this.furniture(t, y)) return;
    if (t.kind === 'statue') { const s = new Sprite(stoned(t.whose!), this.stand, 0); s.set(['s0', 'n0', 'e0', 'n0'][(t.x * 3 + t.z) % 4], (t.x + t.z) % 2 === 0); s.pos.set(x, y, z); s.fx.uRim.value.set(this.rim); this.into.add(s.root); if (t.id) this.sprites.set(t.id, s); return; }
    if (t.kind === 'boat') { this.boat(x, y, z); return; }
    if (t.kind === 'clock') {
      const m = stone(4, 9), [c, g] = canvas(32, 32), px = (f: string, a: number, b: number, w: number, h: number) => { g.fillStyle = f; g.fillRect(a, b, w, h); };
      for (let j = 0; j < 32; j++) for (let i = 0; i < 32; i++) { const d = Math.hypot(i - 15.5, j - 15.5); if (d < 15.6) px(d > 13.6 ? '#b88028' : '#fff6e0', i, j, 1, 1); }
      for (let i = 0; i < 12; i++) px('#3a2c3a', Math.round(15 + Math.sin(i * 0.5236) * 11), Math.round(15 - Math.cos(i * 0.5236) * 11), 2, 2);
      // Four minutes past five
      const hand = (a: number, l: number, w: number) => { for (let i = 0; i < l; i++) px('#1a1428', Math.round(15.5 + Math.sin(a) * i - w / 2), Math.round(15.5 - Math.cos(a) * i - w / 2), w, w); };
      hand(((5 + 4 / 60) / 12) * 6.283, 7, 3); hand((4 / 60) * 6.283, 11, 2);
      const dial = new THREE.MeshLambertMaterial({ map: tex(c), transparent: true, emissive: '#ffe0a0', emissiveIntensity: 0.55, emissiveMap: tex(c) });
      this.fading = true; aside(m); aside(dial); const trim = '#98a0bc', gold = '#c89038', put = (g: THREE.BufferGeometry, k: THREE.Material, a: number, b: number, d: number) => { const o = new THREE.Mesh(g, k); o.position.set(a, b, d); o.castShadow = true; this.into.add(o); return o; }, tiles = (n: number) => { const t = tex(shingles('#3a4a88'), true); t.repeat.set(n, n * 0.6); return aside(new THREE.MeshLambertMaterial({ map: t })); };
      this.box(4, 9, 3, x, y + 4.5, z, m);
      // Bigger stones up the corners, a ledge where the clock starts, and another where it stops
      for (const s of [-1, 1]) for (let i = 0; i < 12; i++) this.box(i % 2 ? 0.5 : 0.74, 0.62, 0.3, x + s * (2.02 - (i % 2 ? 0.25 : 0.37)), y + 0.4 + i * 0.73, z + 1.42, flat(i % 3 ? '#a8aec4' : '#8e96b0'));
      this.box(4.5, 0.55, 3.4, x, y + 0.28, z, flat('#7078a0')); this.box(4.7, 0.3, 3.6, x, y + 5.45, z, flat(trim)); this.box(4.4, 0.24, 3.3, x, y + 5.2, z, flat('#7880a0')); this.box(4.8, 0.34, 3.7, x, y + 9.05, z, flat(trim)); for (let i = 0; i < 7; i++) this.box(0.28, 0.32, 0.3, x - 2.1 + i * 0.7, y + 8.76, z + 1.62, flat('#7880a0'));
      for (const s of [-1, 1]) for (const d of [-1, 1]) { this.box(0.62, 1.1, 0.62, x + s * 2, y + 9.7, z + d * 1.45, flat(trim)); put(new THREE.ConeGeometry(0.5, 1.1, 4).rotateY(Math.PI / 4), tiles(1), x + s * 2, y + 10.8, z + d * 1.45); }
      const cone = put(new THREE.ConeGeometry(2.7, 4.2, 4).rotateY(Math.PI / 4), tiles(3), x, y + 11.3, z); cone.scale.z = 0.8;
      this.box(0.1, 1.5, 0.1, x, y + 14, z, flat(gold)); this.box(1.1, 0.1, 0.1, x, y + 14.2, z, flat(gold)); this.box(0.3, 0.36, 0.1, x + 0.5, y + 14.36, z, flat(gold)); put(new THREE.SphereGeometry(0.2, 10, 8), aside(new THREE.MeshLambertMaterial({ color: gold })), x, y + 13.4, z);
      // A slit or two, with somebody's lamp on up there
      for (const s of [-1.1, 1.1]) { this.box(0.5, 1.3, 0.1, x + s, y + 3.9, z + 1.5, flat('#5a6080')); this.box(0.26, 1.02, 0.12, x + s, y + 3.9, z + 1.51, aside(new THREE.MeshLambertMaterial({ color: '#ffc870', emissive: '#c88030' }))); }
      put(new THREE.TorusGeometry(1.56, 0.13, 6, 28), aside(new THREE.MeshLambertMaterial({ color: gold })), x, y + 7.2, z + 1.56);
      const o = new THREE.Mesh(new THREE.PlaneGeometry(3, 3), dial); o.position.set(x, y + 7.2, z + 1.54); this.into.add(o);
      // The way in, up a step
      this.box(2.5, 2.5, 0.2, x, y + 1.35, z + 1.5, flat('#a8aec4')); this.box(1.3, 2.1, 0.1, x, y + 1.2, z + 1.6, flat('#6a4034')); this.box(0.1, 0.1, 0.1, x + 0.42, y + 1.2, z + 1.68, flat(gold)); this.box(2.3, 0.2, 0.5, x, y + 2.66, z + 1.62, flat(gold)); this.box(1.9, 0.18, 0.5, x, y + 0.09, z + 1.85, flat('#8e96b0'));
      this.fading = false;
      this.lamp(x, y + 2.8, z + 2.4, '#ffc870', 10, 7); this.lamp(x, y + 7.2, z + 3, '#ffe0a0', 9, 6);
      return;
    }
    if (t.kind === 'train') {
      const { o, tick } = train(); const at = new THREE.Group(); at.position.set(x, y + 0.2, z + 0.5); at.add(o); this.into.add(at); this.alive.push(tick);
      this.lamp(x + 1.5, y + 2.4, z + 2.6, '#ffd8a0', 12, 9); this.lamp(x - 7.6, y + 3, z + 1.6, '#ffe8b0', 12, 8);
      return;
    }
    if (t.kind === 'cog') {
      // Flat to the wall behind it, and some of it's down through the floor
      const R = t.h!, c = [['#c89040', '#8a5a28'], ['#a8683c', '#5a3420'], ['#8a90a8', '#4a5068']][(t.x * 2 + t.z) % 3 | 0], teeth = Math.round(R * 7), pts: THREE.Vector2[] = [];
      for (let i = 0; i < teeth * 4; i++) { const a = (i / (teeth * 4)) * 6.2832, q = i % 4 < 2 ? R : R - 0.3; pts.push(new THREE.Vector2(Math.cos(a) * q, Math.sin(a) * q)); }
      const sh = new THREE.Shape(pts); for (let i = 0; i < 5; i++) { const a = (i / 5) * 6.2832, h = new THREE.Path(); h.absarc(Math.cos(a) * R * 0.52, Math.sin(a) * R * 0.52, R * 0.2, 0, 6.2832, true); sh.holes.push(h); }
      const o = new THREE.Mesh(new THREE.ExtrudeGeometry(sh, { depth: 0.22, bevelEnabled: false, curveSegments: 6 }), [flat(c[0]), flat(c[1])]), hub = new THREE.Mesh(new THREE.CylinderGeometry(R * 0.2, R * 0.2, 0.5, 8).rotateX(Math.PI / 2), flat(c[1]));
      o.add(hub); o.castShadow = o.receiveShadow = true; o.position.set(x, Math.max(0, this.map.at(t.x, t.z + 1)?.h ?? 0) + R * 0.62, t.z + 0.03 + ((t.x * 3) % 2) * 0.1); o.rotation.z = t.x; this.into.add(o); this.wheels.push(o); return;
    }
    if (t.kind === 'pane') { const g = new THREE.MeshBasicMaterial({ color: '#9cc4ff' }), Y = (this.map.at(t.x, t.z)?.h ?? 0) + 1.7, Z = t.z + 0.04; this.box(1.7, 2, 0.12, x, Y, Z, flat('#4a3028')); this.box(1.36, 1.66, 0.1, x, Y, Z + 0.05, g); this.box(0.1, 1.7, 0.12, x, Y, Z + 0.08, flat('#4a3028')); this.box(1.4, 0.1, 0.12, x, Y + 0.15, Z + 0.08, flat('#4a3028')); this.lamp(x, Y - 0.4, Z + 1.2, '#8ab8ff', 5, 6); return; }
    if (t.kind === 'pendulum' || t.kind === 'chain') {
      const h = t.h!, Y = Math.max(0, this.map.height(this.map.w / 2, z)), g = new THREE.Group(), add = (m: THREE.Mesh, px: number, py: number) => { m.position.set(px, py, 0); m.castShadow = true; g.add(m); };
      if (t.kind === 'pendulum') { add(new THREE.Mesh(new THREE.BoxGeometry(0.16, h, 0.16), flat('#8a5a38')), 0, -h / 2); add(new THREE.Mesh(new THREE.CylinderGeometry(1.35, 1.35, 0.4, 20).rotateX(Math.PI / 2), new THREE.MeshLambertMaterial({ color: '#e8b04a', emissive: '#6a3c10' })), 0, -h); add(new THREE.Mesh(new THREE.CylinderGeometry(0.9, 0.9, 0.46, 16).rotateX(Math.PI / 2), flat('#a86c28')), 0, -h); }
      else { for (let i = 0; i < h * 2; i++) add(new THREE.Mesh(new THREE.BoxGeometry(i % 2 ? 0.08 : 0.22, 0.42, i % 2 ? 0.22 : 0.08), flat('#6a7088')), 0, -i * 0.5); add(new THREE.Mesh(new THREE.CylinderGeometry(0.75, 0.75, 2.4, 12), flat('#4a5068')), 0, -h - 1); add(new THREE.Mesh(new THREE.CylinderGeometry(0.8, 0.8, 0.3, 12), flat('#c89040')), 0, -h - 0.2); }
      const top = Y + h + 0.6; g.position.set(x, top, z); this.into.add(g); let go = 0, was = 0;
      // (Stopped, they've all stopped where they were: half way through it)
      const at = () => { if (t.kind === 'pendulum') g.rotation.z = Math.sin(go * 1.7 + 0.9 + t.z) * 0.2; else g.position.y = top + Math.sin(go * 0.4 + t.x + t.z) * 1.6; };
      at(); this.alive.push((n) => { if (!this.stopped) { go += Math.min(0.1, n - was); at(); } was = n; }); return;
    }
    if (t.kind === 'dial') {
      const R = t.h!, [c, q] = canvas(192, 192), m = 96; q.fillStyle = '#5a3a24'; q.beginPath(); q.arc(m, m, 95, 0, 7); q.fill(); q.fillStyle = '#ffedc0'; q.beginPath(); q.arc(m, m, 87, 0, 7); q.fill(); q.fillStyle = '#f4d490'; q.beginPath(); q.arc(m, m, 52, 0, 7); q.fill(); q.fillStyle = '#ffedc0'; q.beginPath(); q.arc(m, m, 49, 0, 7); q.fill();
      // From round the back: it's all the wrong way about
      q.translate(m, m); q.scale(-1, 1); q.fillStyle = '#4a2c20'; q.font = 'bold 19px serif'; q.textAlign = 'center'; q.textBaseline = 'middle';
      ['XII', 'I', 'II', 'III', 'IIII', 'V', 'VI', 'VII', 'VIII', 'IX', 'X', 'XI'].forEach((s, i) => { q.save(); q.rotate((i / 12) * 6.2832); q.translate(0, -68); q.fillText(s, 0, 0); q.restore(); });
      for (let i = 0; i < 60; i++) { q.save(); q.rotate((i / 60) * 6.2832); q.fillRect(-1, -85, i % 5 ? 1.5 : 3, i % 5 ? 4 : 7); q.restore(); }
      const g = new THREE.Group(), face = new THREE.Mesh(new THREE.CircleGeometry(R, 48), new THREE.MeshBasicMaterial({ map: tex(c), fog: false })), hand = (len: number, wide: number, a: number) => { const o = new THREE.Group(), b = new THREE.Mesh(new THREE.BoxGeometry(wide, len, 0.12), flat('#2c1a18')); b.position.y = len / 2 - 0.5; o.add(b); o.rotation.z = a; o.position.z = 0.3; g.add(o); return o; };
      g.add(face); const long = hand(R * 0.86, 0.26, (4 / 60) * 6.2832), short = hand(R * 0.56, 0.4, (5.07 / 12) * 6.2832); let go = 0, was = 0;
      for (let i = 0; i < 4; i++) { const a = (i / 4) * Math.PI, b = new THREE.Mesh(new THREE.BoxGeometry(R * 2, 0.14, 0.1), flat('#5a3a24')); b.rotation.z = a; b.position.z = 0.12; g.add(b); }
      g.position.set(x, R * 0.74, t.z + 0.4); this.into.add(g); this.lamp(x, 3, t.z + 3.4, '#ffdc98', 26, 18);
      this.alive.push((n) => { if (!this.stopped) { go += Math.min(0.1, n - was); long.rotation.z = (4 / 60) * 6.2832 + go * 0.1; short.rotation.z = (5.07 / 12) * 6.2832 + go * 0.1 / 12; } was = n; }); return;
    }
    if (t.kind === 'townclock') { const f = this.flags, c = this.clock = new TownClock(f.finished ? 'mended' : f.again || f.tockback ? 'bare' : f.six ? 'stuck' : 'runs', (w, h, d, a, b, e, m) => this.box(w, h, d, a, b, e, m)); c.o.position.set(FACE.x, y + FACE.y, FACE.z); this.into.add(c.o); this.lamp(FACE.x, y + FACE.y + 0.4, FACE.z + 2.4, '#ffd890', 12, 7); this.alive.push((n) => c.tick(n, this.stopped)); return; }
    if (t.kind === 'sun') { const R = t.h!, { o, tick } = sun(R, this.map.id === 'arena_theend'); o.position.set(x, R * 0.72, z); this.into.add(o); this.alive.push(tick); return; }
    if (t.kind === 'rail') { for (const d of [0, 1]) this.box(t.h!, 0.12, 0.12, x + t.h! / 2, y + 0.14, z + d, flat('#a8b0c8')); for (let i = 0; i < t.h!; i += 0.9) this.box(0.3, 0.08, 1.8, x + i, y + 0.05, z + 0.5, flat('#4a3a44')); return; }
    if (t.kind === 'lamp') { sprite('lamp', 1.5); this.lamp(x, y + 2.6, z + 0.35, '#ffb050', 15, 8.5); }
    else if (t.kind === 'phone') { sprite('phone', 1.3).size(1.1); this.lamp(x, y + 1.6, z + 0.9, '#ffd890', 7, 5); }
    else if (t.kind === 'pencil') sprite('pencil').size(t.h ?? 1.6);
    else if (t.kind === 'fire') { this.fires.push(sprite('fire0', 1.9).size(1.25)); this.lamp(x, y + 1.1, z + 0.4, '#ff8030', 26, 11); }
    else if (t.kind === 'shroom') { const s = new Sprite(propSheet(this.map.season), this.stand, 1.6); s.set('shroom', t.x % 2 === 0); s.pos.set(x, y, z); s.size(0.75); this.into.add(s.root); }
    else if (t.kind === 'pillar') { const h = t.h!; this.box(1.2, 0.4, 1.2, x, y + 0.2, z, stone(1, 1)); this.box(0.85, h, 0.85, x, y + 0.4 + h / 2, z, stone(1, h)); if (h > 3) this.box(1.25, 0.35, 1.25, x, y + h + 0.5, z, stone(1, 1)); }
    else if (t.kind === 'arch') { for (const s of [-2, 2]) { this.box(1.3, 0.5, 1.3, x + s, y + 0.25, z, stone(1, 1)); this.box(0.95, 4, 0.95, x + s, y + 2.4, z, stone(1, 4)); } this.box(6, 0.8, 1.2, x, y + 4.7, z, stone(6, 1)); this.box(3, 0.5, 1, x, y + 5.3, z, stone(3, 1)); }
    else if (t.kind === 'well') { const g = new THREE.CylinderGeometry(1, 1.05, 0.9, 10, 1, true), m = stone(4, 1); m.side = THREE.DoubleSide; const o = new THREE.Mesh(g, m); o.position.set(t.x, y + 0.45, t.z); o.castShadow = o.receiveShadow = true; const w = new THREE.Mesh(new THREE.CircleGeometry(0.98, 12).rotateX(-Math.PI / 2), new THREE.MeshLambertMaterial({ color: '#1a3050' })); w.position.set(t.x, y + 0.6, t.z); this.into.add(o, w); const b = new THREE.MeshLambertMaterial({ color: '#6a4230' }); for (const s of [-0.9, 0.9]) this.box(0.14, 2.2, 0.14, t.x + s, y + 1.1, t.z, b); const r = tex(shingles('#a8432e'), true), rm = new THREE.MeshLambertMaterial({ map: r }); for (const s of [-1, 1]) { const p = this.box(2.5, 0.1, 1.15, t.x, y + 2.35, t.z + s * 0.48, rm); p.rotation.x = s * 0.62; } }
    else if (t.kind === 'stall') this.stall(x, y, z);
    else if (t.kind === 'hauler') this.hauler(x, y, z);
    else sprite(t.kind === 'chest' ? 'chest0' : t.kind).size(t.kind === 'chest' ? 0.8 : t.kind === 'pot' || t.kind === 'jar' ? 0.62 : t.kind === 'scarecrow' || t.kind === 'clockcase' ? 1.05 : 0.85);
  }
  private stall(x: number, y: number, z: number): void {
    const [c, g] = canvas(48, 16);
    for (let i = 0; i < 48; i++) { g.fillStyle = Math.floor(i / 6) % 2 ? '#f4ead0' : '#c8323a'; g.fillRect(i, 0, 1, 16); g.fillStyle = 'rgba(40,16,40,.25)'; g.fillRect(i, 13 + (Math.floor(i / 3) % 2), 1, 3); }
    const wood = new THREE.MeshLambertMaterial({ map: tex(wall(3, 1, { wall: 'timber', colour: '#a87850', roof: '' }).map) }), post = new THREE.MeshLambertMaterial({ color: '#6a4230' });
    this.box(3, 0.95, 0.9, x, y + 0.48, z, wood);
    for (const s of [-1.45, 1.45]) this.box(0.12, 2.6, 0.12, x + s, y + 1.3, z - 0.9, post);
    this.box(3.4, 0.08, 2, x, y + 2.75, z - 0.75, new THREE.MeshLambertMaterial({ map: tex(c) })).rotation.x = 0.3;
    const goods = ['#ff9a30', '#ff9a30', '#ffc040', '#58b058', '#e8505a', '#5a9ae8'];
    goods.forEach((k, i) => this.box(0.26, 0.26, 0.26, x - 1.15 + i * 0.46, y + 1.08, z + 0.1 + (i % 2) * 0.18, new THREE.MeshLambertMaterial({ color: k })));
  }
  /** Somebody's fishing boat: planks, a wheelhouse, and tyres down the side. */
  private boat(x: number, y: number, z: number): void {
    const flat = (c: string) => new THREE.MeshLambertMaterial({ color: c }), W = 104, H = 40, [c, g] = canvas(W, H), q = (f: string, a: number, b: number, w: number, h: number) => { g.fillStyle = f; g.fillRect(a, b, w, h); };
    for (let j = 0; j < H; j++) for (let i = 0; i < W; i++) { const n = noise(i / 11, j / 1.4, 17), band = j < 9 ? ['#f4ecd8', '#dccfb4'] : j < 11 ? ['#c89038', '#a87028'] : j < 25 ? ['#3a7a9a', '#2c6484'] : ['#c04a3c', '#983430']; q(j % 6 === 5 ? (j < 9 ? '#b8a888' : j < 25 ? '#1e4a68' : '#702428') : band[n > 0.5 ? 0 : 1], i, j, 1, 1); }
    g.font = 'bold 8px monospace'; g.fillStyle = '#fff4dc'; g.fillText('NO HURRY', 56, 21);
    // The sides of it lean out, and the front of it comes to a point
    const plan: [number, number][] = [[-2.7, 0.75], [-2.8, 0], [-2.7, -0.75], [-1, -1.05], [1.2, -1], [2.5, -0.5], [3.2, 0], [2.5, 0.5], [1.2, 1], [-1, 1.05]], pos: number[] = [], uv: number[] = [], n = plan.length;
    const low = ([a, b]: [number, number]) => [a * 0.86, 0.1, b * 0.72], high = ([a, b]: [number, number]) => [a, 1.35 + (a > 1.2 ? (a - 1.2) * 0.3 : 0), b];
    plan.forEach((p, i) => { const r = plan[(i + 1) % n], A = low(p), B = low(r), C = high(p), D = high(r), u = (v: number[]) => (v[0] + 2.9) / 6.2; pos.push(...A, ...D, ...B, ...A, ...C, ...D); uv.push(u(A), 0, u(D), 1, u(B), 0, u(A), 0, u(C), 1, u(D), 1); });
    const hull = new THREE.BufferGeometry(); hull.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); hull.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); hull.computeVertexNormals();
    const o = new THREE.Mesh(hull, new THREE.MeshLambertMaterial({ map: tex(c), side: THREE.DoubleSide })); o.position.set(x, y, z); o.castShadow = o.receiveShadow = true; this.into.add(o);
    plan.forEach((p, i) => { const r = plan[(i + 1) % n], C = high(p), D = high(r), b = this.box(Math.hypot(D[0] - C[0], D[2] - C[2]) + 0.1, 0.14, 0.16, x + (C[0] + D[0]) / 2, y + (C[1] + D[1]) / 2 + 0.05, z + (C[2] + D[2]) / 2, flat('#8e5c3c')); b.rotation.y = -Math.atan2(D[2] - C[2], D[0] - C[0]); });
    this.box(4.6, 0.12, 1.5, x - 0.2, y + 1.1, z, flat('#b88858'));
    const lit = new THREE.MeshLambertMaterial({ color: '#ffd890', emissive: '#c88838' });
    this.box(1.8, 1.4, 1.3, x - 1.2, y + 1.85, z, flat('#ece0c4')); this.box(2.1, 0.16, 1.6, x - 1.2, y + 2.62, z, flat('#3a7a9a')); for (const a of [-0.5, 0, 0.5]) { this.box(0.42, 0.52, 0.06, x - 1.2 + a, y + 2.08, z + 0.65, flat('#7a4a34')); this.box(0.3, 0.4, 0.08, x - 1.2 + a, y + 2.08, z + 0.65, lit); } this.box(0.3, 0.7, 0.3, x - 1.8, y + 3, z - 0.3, flat('#c04a3c'));
    this.box(0.14, 3.6, 0.14, x + 0.9, y + 2.8, z, flat('#6a4a38')); this.box(1.9, 0.1, 0.1, x + 0.2, y + 3.5, z, flat('#6a4a38')).rotation.z = 0.3; const flag = this.box(0.6, 0.36, 0.04, x + 1.24, y + 4.4, z, flat('#ff8a30')); flag.rotation.y = 0.3;
    for (const [a, b] of [[0.9, 4.5], [0.9, 4.5]]) for (const [e, f] of [[3, 1.9], [-2.5, 1.5]]) { const l = Math.hypot(e - a, b - f), r = this.box(l, 0.035, 0.035, x + (a + e) / 2, y + (b + f) / 2, z, new THREE.MeshLambertMaterial({ color: '#d8c8a0', emissive: '#201808' })); r.rotation.z = Math.atan2(f - b, e - a); }
    const ring = (a: number, b: number, d: number, R: number, k: string) => { const m = new THREE.Mesh(new THREE.TorusGeometry(R, R * 0.38, 6, 14), new THREE.MeshLambertMaterial({ color: k })); m.position.set(x + a, y + b, z + d); m.castShadow = true; this.into.add(m); };
    for (const a of [-1.9, -0.4, 1.1]) ring(a, 0.95, 1.06, 0.24, '#2c2838'); ring(-0.05, 1.75, 0.5, 0.25, '#ff8a40'); this.box(0.6, 0.45, 0.6, x + 1.7, y + 1.4, z, flat('#a87850'));
    this.lamp(x - 0.9, y + 2.2, z + 1.2, '#ffc870', 6, 5);
  }
  /** Rivet's truck, parked. */
  private hauler(x: number, y: number, z: number): void {
    const [c, g] = canvas(56, 32), q = (f: string, a: number, b: number, w: number, h: number) => { g.fillStyle = f; g.fillRect(a, b, w, h); };
    q('#e8dcc0', 0, 0, 56, 32); q('#2e8a84', 0, 18, 56, 14); q('#4ab8a8', 0, 18, 56, 1); q('#1e5a5a', 0, 30, 56, 2); for (let i = 0; i < 56; i += 8) q('rgba(60,40,60,.18)', i, 0, 1, 32); g.font = 'bold 11px monospace'; g.fillStyle = '#b82a3a'; g.fillText("RIVET'S", 5, 13);
    const teal = new THREE.MeshLambertMaterial({ color: '#2e8a84' }), body = new THREE.MeshLambertMaterial({ map: tex(c) }), dark = new THREE.MeshLambertMaterial({ color: '#241e34' }), glass = new THREE.MeshLambertMaterial({ color: '#9ae0f0', emissive: '#2a5a6a' });
    const flat = (k: string) => new THREE.MeshLambertMaterial({ color: k }), Z = z - 0.3, cream = '#e8dcc0', chrome = '#b8c0d0';
    this.box(3.4, 1.9, 1.6, x - 0.7, y + 1.45, Z, [teal, teal, new THREE.MeshLambertMaterial({ color: '#d8ccb0' }), dark, body, body]);
    // A canvas top with hoops in it, everything he might need roped on the roof, and a cab with a proper bonnet
    const tilt = new THREE.CylinderGeometry(0.86, 0.86, 3.5, 14, 1, false, Math.PI * 1.5, Math.PI).rotateX(Math.PI / 2).rotateY(Math.PI / 2); tilt.scale(1, 0.5, 1); const tm = new THREE.Mesh(tilt, flat(cream)); tm.position.set(x - 0.7, y + 2.4, Z); tm.castShadow = true; this.into.add(tm);
    for (const a of [-2.35, -1.25, -0.15, 0.95]) this.box(0.08, 0.1, 1.76, x + a, y + 2.42, Z, flat('#8e5c3c'));
    this.box(0.9, 0.34, 0.6, x - 1.6, y + 2.96, Z, flat('#a86a44')); this.box(0.7, 0.26, 0.5, x - 0.6, y + 2.92, Z, flat('#b84848')); this.box(1.5, 0.12, 0.12, x + 0.1, y + 2.9, Z + 0.2, flat(chrome));
    this.box(1.25, 0.95, 1.5, x + 1.72, y + 1.05, Z, flat('#2e8a84')); this.box(1.1, 0.85, 1.42, x + 1.68, y + 1.9, Z, flat('#3a9a92')); this.box(1.35, 0.14, 1.62, x + 1.68, y + 2.38, Z, flat(cream));
    this.box(0.62, 0.56, 0.04, x + 1.7, y + 1.95, Z + 0.72, glass); this.box(0.04, 0.56, 1.1, x + 2.25, y + 1.95, Z, glass); this.box(0.05, 0.8, 0.04, x + 1.28, y + 1.05, Z + 0.76, dark); this.box(0.2, 0.07, 0.06, x + 1.45, y + 1.3, Z + 0.78, flat(chrome));
    this.box(0.85, 0.62, 1.3, x + 2.7, y + 0.95, Z, flat('#2e8a84')); this.box(0.08, 0.5, 0.9, x + 3.14, y + 0.95, Z, flat(chrome)); this.box(0.14, 0.18, 1.7, x + 3.2, y + 0.52, Z, flat(chrome)); this.box(5.6, 0.16, 1.3, x + 0.3, y + 0.5, Z, dark);
    for (const wx of [-1.7, -0.6, 2.45]) { const g = new THREE.CylinderGeometry(0.44, 0.44, 0.34, 14).rotateX(Math.PI / 2); for (const s of [-0.72, 0.72]) { const w = new THREE.Mesh(g, dark); w.position.set(x + wx, y + 0.44, Z + s); w.castShadow = true; this.into.add(w); } const h = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.2, 0.36, 10).rotateX(Math.PI / 2), flat(cream)); h.position.set(x + wx, y + 0.44, Z + 0.73); this.into.add(h); this.box(1.05, 0.12, 0.4, x + wx, y + 0.94, Z + 0.74, flat('#1e6a68')); }
    for (const d of [-0.42, 0.42]) this.box(0.14, 0.24, 0.24, x + 3.18, y + 1.02, Z + d, new THREE.MeshBasicMaterial({ color: new THREE.Color(3, 2.4, 1.4) }));
    this.lamp(x + 3.5, y + 0.9, z, '#ffd890', 6, 5);
  }

  /** Light coming down through the leaves. */
  private beams(colour: string): void {
    const { map } = this, r = seeded(21), mat = new THREE.ShaderMaterial({
      transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide, uniforms: { uT: time, c: { value: new THREE.Color(colour) } },
      vertexShader: 'varying vec2 vUv; varying float vS; void main(){ vUv=uv; vS=modelMatrix[3].x*1.7+modelMatrix[3].z; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }',
      fragmentShader: 'uniform vec3 c; uniform float uT; varying vec2 vUv; varying float vS; void main(){ float e=smoothstep(0.,.4,vUv.x)*smoothstep(1.,.6,vUv.x); float a=e*smoothstep(0.,.35,vUv.y)*smoothstep(1.,.55,vUv.y); gl_FragColor=vec4(c*a*(.13+.05*sin(uT*.5+vS)),1.); }',
    });
    const g = new THREE.PlaneGeometry(1, 1);
    for (let z = 0; z < map.h; z++) for (let x = 0; x < map.w; x++) {
      const c = map.at(x, z)!;
      const ring = map.id.startsWith('arena');
      if (c.tree || r() > (ring ? 0.045 : 0.04) || (ring && z > 9)) continue;
      const b = new THREE.Mesh(g, mat);
      b.scale.set(1.2 + r() * 2.2, 11, 1); b.position.set(x + 1.5, c.h + 4.6, z); b.rotation.z = -0.32; b.renderOrder = 5;
      this.shafts.add(b);
    }
    this.scene.add(this.shafts);
  }
  /** Fireflies, or leaves, or whatever's in the air. */
  private dust(colour: string): THREE.ShaderMaterial {
    const n = 150, p = new Float32Array(n * 3), k = new Float32Array(n), r = seeded(61);
    for (let i = 0; i < n; i++) { p.set([r() * 30, r() * 7, r() * 24], i * 3); k[i] = r(); }
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.BufferAttribute(p, 3)); g.setAttribute('k', new THREE.BufferAttribute(k, 1));
    const m = new THREE.ShaderMaterial({
      transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, uniforms: { uT: time, c: { value: new THREE.Color(colour) }, at: { value: new THREE.Vector3() }, px: { value: 1 } },
      vertexShader: 'attribute float k; uniform float uT,px; uniform vec3 at; varying float a; void main(){ vec3 b=vec3(30.,7.,24.); vec3 p=position+vec3(uT*(.2+k*.4)+sin(uT*.8+k*40.),-uT*.12*(k-.3)+sin(uT*.6+k*60.)*.4,cos(uT*.5+k*30.)); p=mod(p-at+b*.5,b)-b*.5+at; p.y=mod(position.y+sin(uT*.6+k*60.)*.5-uT*.15*k,7.)+at.y; a=pow(.5+.5*sin(uT*(1.+k*2.)+k*90.),2.); vec4 q=modelViewMatrix*vec4(p,1.); gl_PointSize=px*(1.+k)*24./-q.z; gl_Position=projectionMatrix*q; }',
      fragmentShader: 'uniform vec3 c; varying float a; void main(){ gl_FragColor=vec4(c*a*1.5,1.); }',
    });
    const o = new THREE.Points(g, m);
    o.frustumCulled = false;
    this.scene.add(o);
    return m;
  }

  /** `at`: what's being looked at. `who`: the hero, if trees should get out of his way. */
  update(dt: number, at: THREE.Vector3, cam: THREE.PerspectiveCamera, who?: THREE.Vector3, still = false): void {
    // When a place has stopped, everything has but the fires
    if (!still) time.value += dt;
    this.t += dt;
    // Kept to whole shadow pixels, or the edges crawl
    const s = 38 / 2048 * 8, x = Math.round(at.x / s) * s, z = Math.round(at.z / s) * s;
    this.sun.target.position.set(x, 0, z - 2);
    this.sun.position.copy(this.sun.target.position).add(this.from);
    for (const f of this.flicker) f.l.intensity = f.k * (0.9 + 0.1 * Math.sin(this.t * 7 + f.s) * Math.sin(this.t * 3.1 + f.s * 2));
    if (!still || this.turning) for (const w of this.wheels) w.rotation.z -= dt * 0.5;
    this.stopped = still; this.life.update(dt, at, who, still);
    for (const f of this.alive) f(this.t);
    for (const f of this.fires) f.set(`fire${Math.floor(this.t * 8) % 3}`);
    this.motes.uniforms.at.value.copy(at); this.motes.uniforms.px.value = innerHeight / 500 * Math.min(2, devicePixelRatio);
    if (who) { const v = who.clone(); v.y += 0.9; const d = v.clone().applyMatrix4(cam.matrixWorldInverse); v.project(cam); hero.value.set(v.x, v.y, -d.z); } else hero.value.z = -1;
  }
  dispose(): void {
    this.life.dispose();
    this.scene.traverse((o) => { if (o instanceof Reflector) o.dispose(); if (o instanceof THREE.Mesh || o instanceof THREE.Points) { o.geometry.dispose?.(); for (const m of [o.material].flat()) m.dispose(); } });
    this.sun.shadow.map?.dispose();
  }
}
