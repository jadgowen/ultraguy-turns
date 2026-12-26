// Builds a map: the ground and its banks, trees, houses, water, lamps, and the light on all of it.
import * as THREE from 'three';
import { Reflector } from 'three/addons/objects/Reflector.js';
import { canvas, noise, seeded } from '../art/pix';
import { bits, bush, cliff, ground, props, shingles, tree, wall, type HouseLook, type Season } from '../art/scenery';
import type { GameMap, House, Mood, Thing } from '../game/maps';
import { PX, Sprite, tex } from './sprite';

const MOODS: Record<Mood, { sun: string; sunK: number; from: readonly number[]; sky: string; earth: string; skyK: number; fog: string; near: number; far: number; rim: string; mote: string; shafts?: string }> = {
  dusk: { sun: '#ffb070', sunK: 3.1, from: [-9, 11, 8], sky: '#a898e0', earth: '#7a5a58', skyK: 1.9, fog: '#7a5a8a', near: 20, far: 52, rim: '#ffb070', mote: '#ffc060' },
  wood: { sun: '#b8e0ff', sunK: 3, from: [7, 13, 5], sky: '#5a98b8', earth: '#1e4a4a', skyK: 2.6, fog: '#123c50', near: 17, far: 40, rim: '#90e0ff', mote: '#a0ffb0', shafts: '#a0f0e0' },
  ruin: { sun: '#ffd0a0', sunK: 3.1, from: [-7, 12, 6], sky: '#6a78c8', earth: '#2a3050', skyK: 2.5, fog: '#2c2658', near: 17, far: 42, rim: '#ffc890', mote: '#ffb0e0', shafts: '#ffc8a0' },
  sea: { sun: '#ffe8c0', sunK: 3.3, from: [-6, 12, 9], sky: '#a0d8f0', earth: '#7a8a80', skyK: 2, fog: '#a8d0dc', near: 22, far: 58, rim: '#fff0d0', mote: '#ffffff' },
  storm: { sun: '#c8c0ff', sunK: 2.8, from: [8, 12, 6], sky: '#6a80b8', earth: '#3a4058', skyK: 2.3, fog: '#4a5478', near: 19, far: 46, rim: '#d0c8ff', mote: '#ffd890' },
  snow: { sun: '#ffc8a0', sunK: 2.2, from: [-9, 10, 7], sky: '#7a8ad8', earth: '#5a6088', skyK: 1.7, fog: '#5c64a0', near: 19, far: 50, rim: '#ffd8b8', mote: '#ffffff' },
  works: { sun: '#ffc888', sunK: 3, from: [6, 13, 6], sky: '#b07870', earth: '#4a2a38', skyK: 2, fog: '#3a2030', near: 17, far: 42, rim: '#ffd090', mote: '#ffc860', shafts: '#ffb870' },
  blank: { sun: '#fff8f0', sunK: 1.9, from: [-7, 13, 7], sky: '#e8ecff', earth: '#c8cce4', skyK: 1.6, fog: '#e4e6f4', near: 20, far: 50, rim: '#ffffff', mote: '#c0c8f0' },
  desk: { sun: '#ffd8a0', sunK: 3, from: [9, 13, 4], sky: '#5a5a90', earth: '#403858', skyK: 1.2, fog: '#1c1830', near: 18, far: 42, rim: '#ffe0b0', mote: '#ffe0a0', shafts: '#ffd8a0' },
};
export const time = { value: 0 };
/** Where the hero is on the screen, and how far off: trees in front of him thin out. */
const hero = { value: new THREE.Vector3(0, 0, -1) };

const memo = <T>(f: (k: string) => T) => { const m = new Map<string, T>(); return (k: string): T => { if (!m.has(k)) m.set(k, f(k)); return m.get(k)!; }; };
const TREES = 5;
const treeTex = memo((k) => { const [s, i] = k.split(':'), p = +i >= TREES ? bush(s as Season, +i) : tree(s as Season, +i), [c, g] = canvas(p.w, p.h); p.to(g, 0, 0); return tex(c); });
const propSheet = memo((k) => props(k as Season));
const cliffTex = memo((k) => tex(cliff(k as Season), true));
let bitSheet: ReturnType<typeof bits> | null = null;
export const getBits = () => (bitSheet ??= bits());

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
        ${cut ? `if(uHero.z>0. && vClip.w<uHero.z-.7){ vec2 d=(vClip.xy/vClip.w-uHero.xy)*vec2(1.7,1.); float k=smoothstep(.24,.62,length(d)); vec2 q=mod(floor(gl_FragCoord.xy/2.),4.); float b=fract(dot(q,vec2(.25,.0625))+mod(q.x*q.y,3.)*.33); if(b>k*1.02) discard; }` : ''}`);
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
  private t = 0;

  constructor(readonly map: GameMap, readonly stand = 1.18, flags: Record<string, boolean> = {}) {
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
    for (const t of map.things) if (!t.when || t.when(flags)) this.thing(t);
    if (m.shafts) this.beams(m.shafts);
    this.motes = this.dust(m.mote);
  }

  private land(): void {
    const { map } = this, top = new Mesher(), side = new Mesher(), { w, h } = map;
    const bank = (x0: number, z0: number, x1: number, z1: number, hi: number, lo: number, n: number[]) => {
      if (hi - lo < 0.01) return;
      const u0 = (n[0] ? z0 : x0) / 4, u1 = u0 + Math.hypot(x1 - x0, z1 - z0) / 4 * (n[0] ? Math.sign(z1 - z0) : Math.sign(x1 - x0));
      side.quad([x0, hi, z0], [x1, hi, z1], [x1, lo, z1], [x0, lo, z0], n, [u0, 1], [u1, 1 - (hi - lo) / 2]);
    };
    for (let z = 0; z < h; z++) for (let x = 0; x < w; x++) {
      const c = map.at(x, z)!, H = c.kind === 'plank' ? 0 : c.h, uv = (a: number, b: number) => [a / w, 1 - b / h];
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
    const wood = new THREE.MeshLambertMaterial({ color: ({ gold: '#8a5a3c', coast: '#a08a78', snow: '#584a5c', works: '#8a5a38', blank: '#dfe2f0' } as Record<string, string>)[map.season] ?? '#5a4a44' });
    const planks = map.cells.flatMap((c, i) => (c.kind === 'plank' ? [[i % w, Math.floor(i / w)]] : []));
    if (planks.length) {
      const xs = planks.map(([x]) => x), zs = planks.map(([, z]) => z), z0 = Math.min(...zs), z1 = Math.max(...zs) + 1;
      for (const X of [Math.min(...xs) + 0.06, Math.max(...xs) + 0.94]) {
        this.box(0.12, 0.12, z1 - z0, X, 0.8, (z0 + z1) / 2, wood);
        for (let z = z0; z <= z1; z += (z1 - z0) / 4) this.box(0.2, 1.5, 0.2, X, 0.25, z, wood);
      }
    }
  }
  private box(w: number, h: number, d: number, x: number, y: number, z: number, m: THREE.Material | THREE.Material[]): THREE.Mesh {
    const o = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m);
    o.position.set(x, y, z); o.castShadow = o.receiveShadow = true;
    this.scene.add(o);
    return o;
  }

  private trees(): void {
    const { map } = this, r = seeded(77), arena = map.id.startsWith('arena'), spots: THREE.Matrix4[][] = Array.from({ length: TREES * 2 }, () => []);
    const put = (i: number, x: number, z: number, w: number, h: number) => spots[i].push(new THREE.Matrix4().compose(new THREE.Vector3(x, map.at(x, z)!.h, z), new THREE.Quaternion(), new THREE.Vector3(w * PX * (r() < 0.5 ? -1 : 1), h * PX * this.stand, 1)));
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
      const o = new THREE.InstancedMesh(g, leafy(new THREE.MeshLambertMaterial({ map: treeTex(`${map.season}:${i}`), alphaTest: 0.5, side: THREE.DoubleSide }), 0.018, i < TREES), at.length);
      at.forEach((mx, k) => o.setMatrixAt(k, mx));
      o.castShadow = true; o.frustumCulled = false;
      this.scene.add(o);
    });
  }
  private tufts(): void {
    const { map } = this, sh = propSheet(map.season), r = seeded(33), spots: Record<string, THREE.Matrix4[]> = {}, t = tex(sh.canvas);
    const put = (n: string, x: number, z: number, k: number) => (spots[n] ??= []).push(new THREE.Matrix4().compose(new THREE.Vector3(x, map.height(x, z), z), new THREE.Quaternion(), new THREE.Vector3(2 * k * (r() < 0.5 ? -1 : 1), 1.5 * k * this.stand, 1)));
    for (let z = 0; z < map.h; z++) for (let x = 0; x < map.w; x++) {
      const c = map.at(x, z)!;
      if (c.kind !== 'grass' || c.bare || ((map.season === 'snow' || map.season === 'blank' || map.season === 'works') && !c.tree && r() < 0.72)) continue;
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
    const mat = (w: number, door?: number, look: HouseLook = h) => { const t = wall(w, h.h, look, door); return new THREE.MeshLambertMaterial({ map: tex(t.map), emissiveMap: tex(t.glow), emissive: new THREE.Color(2.1, 1.7, 1.2) }); };
    const side = mat(h.d, undefined, { ...h, sign: undefined }), plain = new THREE.MeshLambertMaterial({ color: '#3a2a30' });
    this.box(h.w, h.h, h.d, X, y + h.h / 2, Z, [side, side, plain, plain, mat(h.w, h.door), side]);
    // A pitched roof, hanging over a bit
    const o = 0.55, rise = h.d * 0.62, top = y + h.h, len = Math.hypot(h.d / 2 + o, rise + o * 0.75), k = new Mesher(), x0 = h.x - o, x1 = h.x + h.w + o, eave = top - o * 0.8, ridge = top + rise, u = (x1 - x0) / 4, v = len / 4, ny = (h.d / 2 + o) / len, nz = (ridge - eave) / len;
    k.quad([x0, ridge, Z], [x1, ridge, Z], [x1, eave, h.z + h.d + o], [x0, eave, h.z + h.d + o], [0, ny, nz], [0, v], [u, 0]);
    k.quad([x1, ridge, Z], [x0, ridge, Z], [x0, eave, h.z - o], [x1, eave, h.z - o], [0, ny, -nz], [0, v], [u, 0]);
    const roof = tex(shingles(h.roof), true), rm = new THREE.MeshLambertMaterial({ map: roof, side: THREE.DoubleSide });
    this.scene.add(k.mesh(rm));
    const gable = new THREE.BufferGeometry(), gx = [h.x + 0.01, h.x + h.w - 0.01];
    gable.setAttribute('position', new THREE.Float32BufferAttribute(gx.flatMap((x) => [x, top, h.z, x, top, h.z + h.d, x, ridge - 0.1, Z]), 3)); gable.computeVertexNormals();
    this.scene.add(new THREE.Mesh(gable, new THREE.MeshLambertMaterial({ color: h.colour, side: THREE.DoubleSide })));
    const beam = new THREE.MeshLambertMaterial({ color: '#5a3828' });
    this.box(x1 - x0, 0.16, 0.16, X, ridge, Z, beam); this.box(x1 - x0, 0.14, 0.14, X, eave, h.z + h.d + o, beam);
    const st = tex(wall(1, 2, { wall: 'stone', colour: '#8a8088', roof: '' }).map);
    this.box(0.8, 2, 0.8, h.x + h.w * 0.78, ridge - 0.1, Z - 0.3, new THREE.MeshLambertMaterial({ map: st }));
    if (h.door !== undefined) this.lamp(h.x + h.door, y + 1.5, h.z + h.d + 0.9, '#ffb860', 7, 5);
  }
  lamp(x: number, y: number, z: number, c: string, k: number, far: number): THREE.PointLight {
    const l = new THREE.PointLight(c, k, far, 1.5);
    l.position.set(x, y, z);
    this.scene.add(l);
    this.flicker.push({ l, k, s: Math.random() * 99 });
    return l;
  }

  private thing(t: Thing): void {
    const x = t.x + 0.5, z = t.z + 0.5, y = this.map.at(t.x, t.z)!.h, sprite = (frame: string, glow?: number) => { const s = new Sprite(getBits(), this.stand, glow); s.set(frame); s.pos.set(x, y, z); s.fx.uRim.value.set(this.rim); this.scene.add(s.root); if (t.id) this.sprites.set(t.id, s); return s; };
    const stone = (w: number, h: number) => new THREE.MeshLambertMaterial({ map: tex(wall(Math.max(1, Math.round(w)), Math.max(1, Math.round(h)), { wall: 'stone', colour: '#7a86a0', roof: '' }).map) });
    const flat = (c: string) => new THREE.MeshLambertMaterial({ color: c });
    if (t.kind === 'boat') { const hull = flat('#e8e4d8'), red = flat('#c04038'); this.box(5, 0.8, 1.9, x, y + 0.7, z, red); this.box(5.4, 0.35, 2.1, x, y + 1.25, z, hull); this.box(1.8, 1.3, 1.4, x - 0.9, y + 2, z, hull); this.box(2, 0.2, 1.6, x - 0.9, y + 2.7, z, flat('#3a6a8a')); this.box(0.14, 4, 0.14, x + 1.2, y + 3.2, z, flat('#6a5048')); this.lamp(x - 0.9, y + 2.2, z + 1.2, '#ffc870', 6, 5); return; }
    if (t.kind === 'clock') {
      const m = stone(4, 7), roof = flat('#3a4478'), [c, g] = canvas(32, 32), px = (f: string, a: number, b: number, w: number, h: number) => { g.fillStyle = f; g.fillRect(a, b, w, h); };
      for (let j = 0; j < 32; j++) for (let i = 0; i < 32; i++) { const d = Math.hypot(i - 15.5, j - 15.5); if (d < 15.6) px(d > 13.6 ? '#b88028' : '#fff6e0', i, j, 1, 1); }
      for (let i = 0; i < 12; i++) px('#3a2c3a', Math.round(15 + Math.sin(i * 0.5236) * 11), Math.round(15 - Math.cos(i * 0.5236) * 11), 2, 2);
      // Four minutes past five
      const hand = (a: number, l: number, w: number) => { for (let i = 0; i < l; i++) px('#1a1428', Math.round(15.5 + Math.sin(a) * i - w / 2), Math.round(15.5 - Math.cos(a) * i - w / 2), w, w); };
      hand(((5 + 4 / 60) / 12) * 6.283, 7, 3); hand((4 / 60) * 6.283, 11, 2);
      const dial = new THREE.MeshLambertMaterial({ map: tex(c), transparent: true, emissive: '#ffe0a0', emissiveIntensity: 0.55, emissiveMap: tex(c) });
      this.box(4, 9, 3, x, y + 4.5, z, m); this.box(4.6, 0.4, 3.5, x, y + 5.4, z, flat('#8088a8')); this.box(4.6, 0.5, 3.5, x, y + 9, z, flat('#8088a8'));
      const cone = new THREE.Mesh(new THREE.ConeGeometry(3.1, 3, 4).rotateY(Math.PI / 4), roof); cone.position.set(x, y + 10.7, z); cone.scale.z = 0.8; cone.castShadow = true; this.scene.add(cone);
      const o = new THREE.Mesh(new THREE.PlaneGeometry(3, 3), dial); o.position.set(x, y + 7.2, z + 1.52); this.scene.add(o);
      this.box(1.3, 2.1, 0.1, x, y + 1.05, z + 1.53, flat('#40283a')); this.box(1.6, 0.2, 0.3, x, y + 2.2, z + 1.55, flat('#b88028'));
      this.lamp(x, y + 2.8, z + 2.4, '#ffc870', 10, 7); this.lamp(x, y + 7.2, z + 3, '#ffe0a0', 9, 6);
      return;
    }
    if (t.kind === 'train') {
      // Only pencilled in
      const paper = new THREE.MeshLambertMaterial({ color: '#f6f6ff', emissive: '#5a6088' }), lead = new THREE.LineBasicMaterial({ color: '#5a6498' }), part = (w: number, h: number, d: number, X: number, Y: number, Z: number) => { const o = this.box(w, h, d, X, Y, Z, paper); for (let k = 0; k < 2; k++) { const e = new THREE.LineSegments(new THREE.EdgesGeometry(o.geometry), lead); e.position.copy(o.position).addScalar(k * 0.04); e.scale.setScalar(1.01 + k * 0.012); this.scene.add(e); } };
      part(3.6, 1.7, 1.7, x - 5, y + 1.6, z); part(1.8, 2.7, 1.9, x - 2.6, y + 2, z); part(0.5, 1.2, 0.5, x - 6, y + 3, z);
      for (const X of [1.4, 7]) { part(5, 2.4, 1.9, x + X, y + 1.9, z); for (let i = 0; i < 3; i++) part(0.9, 0.9, 0.08, x + X - 1.6 + i * 1.6, y + 2.2, z + 0.98); }
      for (const X of [-6.2, -4.6, -2.6, 0, 2.8, 5.6, 8.4]) { const w = new THREE.Mesh(new THREE.CylinderGeometry(0.5, 0.5, 2, 10).rotateX(Math.PI / 2), paper); w.position.set(x + X, y + 0.5, z); this.scene.add(w); }
      this.lamp(x, y + 2.4, z + 2, '#d0d8ff', 14, 12);
      return;
    }
    if (t.kind === 'rail') { for (const d of [0, 1]) this.box(t.h!, 0.12, 0.12, x + t.h! / 2, y + 0.14, z + d, flat('#a8b0c8')); for (let i = 0; i < t.h!; i += 0.9) this.box(0.3, 0.08, 1.8, x + i, y + 0.05, z + 0.5, flat('#4a3a44')); return; }
    if (t.kind === 'lamp') { sprite('lamp', 1.5); this.lamp(x, y + 2.6, z + 0.35, '#ffb050', 15, 8.5); }
    else if (t.kind === 'phone') { sprite('phone', 1.3).size(1.1); this.lamp(x, y + 1.6, z + 0.9, '#ffd890', 7, 5); }
    else if (t.kind === 'pencil') sprite('pencil').size(t.h ?? 1.6);
    else if (t.kind === 'fire') { this.fires.push(sprite('fire0', 1.9).size(1.25)); this.lamp(x, y + 1.1, z + 0.4, '#ff8030', 26, 11); }
    else if (t.kind === 'shroom') { const s = new Sprite(propSheet(this.map.season), this.stand, 1.6); s.set('shroom', t.x % 2 === 0); s.pos.set(x, y, z); s.size(0.75); this.scene.add(s.root); }
    else if (t.kind === 'pillar') { const h = t.h!; this.box(1.2, 0.4, 1.2, x, y + 0.2, z, stone(1, 1)); this.box(0.85, h, 0.85, x, y + 0.4 + h / 2, z, stone(1, h)); if (h > 3) this.box(1.25, 0.35, 1.25, x, y + h + 0.5, z, stone(1, 1)); }
    else if (t.kind === 'arch') { for (const s of [-2, 2]) { this.box(1.3, 0.5, 1.3, x + s, y + 0.25, z, stone(1, 1)); this.box(0.95, 4, 0.95, x + s, y + 2.4, z, stone(1, 4)); } this.box(6, 0.8, 1.2, x, y + 4.7, z, stone(6, 1)); this.box(3, 0.5, 1, x, y + 5.3, z, stone(3, 1)); }
    else if (t.kind === 'well') { const g = new THREE.CylinderGeometry(1, 1.05, 0.9, 10, 1, true), m = stone(4, 1); m.side = THREE.DoubleSide; const o = new THREE.Mesh(g, m); o.position.set(t.x, y + 0.45, t.z); o.castShadow = o.receiveShadow = true; const w = new THREE.Mesh(new THREE.CircleGeometry(0.98, 12).rotateX(-Math.PI / 2), new THREE.MeshLambertMaterial({ color: '#1a3050' })); w.position.set(t.x, y + 0.6, t.z); this.scene.add(o, w); const b = new THREE.MeshLambertMaterial({ color: '#6a4230' }); for (const s of [-0.9, 0.9]) this.box(0.14, 2.2, 0.14, t.x + s, y + 1.1, t.z, b); const r = tex(shingles('#a8432e'), true), rm = new THREE.MeshLambertMaterial({ map: r }); for (const s of [-1, 1]) { const p = this.box(2.5, 0.1, 1.15, t.x, y + 2.35, t.z + s * 0.48, rm); p.rotation.x = s * 0.62; } }
    else if (t.kind === 'stall') this.stall(x, y, z);
    else if (t.kind === 'hauler') this.hauler(x, y, z);
    else sprite(t.kind === 'chest' ? 'chest0' : t.kind).size(t.kind === 'chest' ? 0.8 : 0.85);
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
  /** Rivet's truck, parked. */
  private hauler(x: number, y: number, z: number): void {
    const [c, g] = canvas(56, 32), q = (f: string, a: number, b: number, w: number, h: number) => { g.fillStyle = f; g.fillRect(a, b, w, h); };
    q('#e8dcc0', 0, 0, 56, 32); q('#2e8a84', 0, 18, 56, 14); q('#4ab8a8', 0, 18, 56, 1); q('#1e5a5a', 0, 30, 56, 2); for (let i = 0; i < 56; i += 8) q('rgba(60,40,60,.18)', i, 0, 1, 32); g.font = 'bold 11px monospace'; g.fillStyle = '#b82a3a'; g.fillText("RIVET'S", 5, 13);
    const teal = new THREE.MeshLambertMaterial({ color: '#2e8a84' }), body = new THREE.MeshLambertMaterial({ map: tex(c) }), dark = new THREE.MeshLambertMaterial({ color: '#241e34' }), glass = new THREE.MeshLambertMaterial({ color: '#9ae0f0', emissive: '#2a5a6a' });
    this.box(3.4, 1.9, 1.6, x - 0.7, y + 1.45, z - 0.3, [teal, teal, new THREE.MeshLambertMaterial({ color: '#d8ccb0' }), dark, body, body]);
    this.box(1.3, 1.4, 1.5, x + 1.75, y + 1.15, z - 0.3, teal); this.box(0.7, 0.6, 1.52, x + 1.9, y + 1.45, z - 0.3, glass); this.box(0.7, 0.7, 1.4, x + 2.55, y + 0.8, z - 0.3, teal);
    for (const wx of [-1.7, -0.6, 2.2]) { const w = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.42, 1.75, 10).rotateX(Math.PI / 2), dark); w.position.set(x + wx, y + 0.42, z - 0.3); w.castShadow = true; this.scene.add(w); }
    this.box(0.12, 0.2, 0.3, x + 2.92, y + 0.85, z + 0.1, new THREE.MeshBasicMaterial({ color: new THREE.Color(3, 2.4, 1.4) }));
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
    for (const f of this.fires) f.set(`fire${Math.floor(this.t * 8) % 3}`);
    this.motes.uniforms.at.value.copy(at); this.motes.uniforms.px.value = innerHeight / 500 * Math.min(2, devicePixelRatio);
    if (who) { const v = who.clone(); v.y += 0.9; const d = v.clone().applyMatrix4(cam.matrixWorldInverse); v.project(cam); hero.value.set(v.x, v.y, -d.z); } else hero.value.z = -1;
  }
  dispose(): void {
    this.scene.traverse((o) => { if (o instanceof Reflector) o.dispose(); if (o instanceof THREE.Mesh || o instanceof THREE.Points) { o.geometry.dispose?.(); for (const m of [o.material].flat()) m.dispose(); } });
    this.sun.shadow.map?.dispose();
  }
}
