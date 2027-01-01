// Somebody flat, standing in somewhere that isn't. A plane that's lit like everything else, throws a shadow, and catches a rim
// of light along its top edge.
import * as THREE from 'three';
import type { Sheet } from '../art/pix';
import { soft } from '../prefs';

export const PX = 1 / 16;
export function tex(c: HTMLCanvasElement, repeat = false): THREE.CanvasTexture {
  const t = new THREE.CanvasTexture(c);
  t.magFilter = THREE.NearestFilter;
  t.minFilter = THREE.LinearFilter;
  t.generateMipmaps = false;
  t.colorSpace = THREE.SRGBColorSpace;
  if (repeat) t.wrapS = t.wrapT = THREE.RepeatWrapping;
  return t;
}
const sheets = new Map<Sheet, [THREE.Texture, THREE.Texture]>();
const plane = new THREE.PlaneGeometry(1, 1);
plane.translate(0, 0.5, 0);
// Lit as if it leaned back a bit, so the sky gets it as well as the sun
plane.setAttribute('normal', new THREE.BufferAttribute(new Float32Array([0, 0.5, 0.87, 0, 0.5, 0.87, 0, 0.5, 0.87, 0, 0.5, 0.87]), 3));

const blobTex = (() => {
  const c = document.createElement('canvas'); c.width = c.height = 32;
  const g = c.getContext('2d')!, r = g.createRadialGradient(16, 16, 2, 16, 16, 16);
  r.addColorStop(0, 'rgba(0,0,0,.55)'); r.addColorStop(0.6, 'rgba(0,0,0,.3)'); r.addColorStop(1, 'rgba(0,0,0,0)');
  g.fillStyle = r; g.fillRect(0, 0, 32, 32);
  return new THREE.CanvasTexture(c);
})();
const blobGeo = new THREE.PlaneGeometry(1, 1).rotateX(-Math.PI / 2);
const blobMat = new THREE.MeshBasicMaterial({ map: blobTex, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2 });

export class Sprite {
  readonly root = new THREE.Group();
  readonly mesh: THREE.Mesh<THREE.PlaneGeometry, THREE.MeshLambertMaterial>;
  /** What the mesh stands in, for jumping about and being squashed without anybody else having to know. */
  readonly hold = new THREE.Group();
  readonly blob = new THREE.Mesh(blobGeo, blobMat);
  readonly fx = { uFlash: { value: new THREE.Vector4(1, 1, 1, 0) }, uGone: { value: 0 }, uRim: { value: new THREE.Color('#ffc890') }, uPx: { value: new THREE.Vector2() }, uFlip: { value: 1 } };
  private readonly map: THREE.Texture;
  private readonly glow: THREE.Texture;
  private k = 1;
  frame = '';
  flip = false;
  /** `stand`: makes up for being looked down on, so they're not squashed (1 / cos of how far down). */
  constructor(readonly sheet: Sheet, stand = 1.18, glow = 1.7) {
    let s = sheets.get(sheet);
    if (!s) sheets.set(sheet, (s = [tex(sheet.canvas), tex(sheet.glow)]));
    this.map = s[0].clone(); this.glow = s[1].clone();
    this.map.repeat.x = this.glow.repeat.x = 1 / sheet.n;
    const m = new THREE.MeshLambertMaterial({ map: this.map, emissiveMap: this.glow, emissive: new THREE.Color(glow, glow, glow), alphaTest: 0.5, side: THREE.DoubleSide });
    this.fx.uPx.value.set(1 / sheet.canvas.width, 1 / sheet.h);
    m.onBeforeCompile = (sh) => {
      Object.assign(sh.uniforms, this.fx);
      sh.fragmentShader = sh.fragmentShader.replace('#include <common>', `#include <common>
        uniform vec4 uFlash; uniform float uGone; uniform vec3 uRim; uniform vec2 uPx; uniform float uFlip;
        float cell(vec2 p){ return fract(sin(dot(floor(p),vec2(12.9898,78.233)))*43758.5453); }`)
        .replace('#include <opaque_fragment>', `#include <opaque_fragment>
        float up=texture2D(map,vMapUv+vec2(0.,uPx.y)).a*texture2D(map,vMapUv+vec2(-uPx.x*uFlip,uPx.y)).a;
        gl_FragColor.rgb+=uRim*(1.-up)*.5;
        gl_FragColor.rgb=mix(gl_FragColor.rgb,uFlash.rgb,uFlash.a);
        if(uGone>0.){ float n=cell(vMapUv/uPx)*.55+(1.-vMapUv.y)*.45; if(n<uGone*1.05) discard; if(n<uGone*1.05+.12) gl_FragColor.rgb=vec3(1.8,.7,2.4); }`);
    };
    this.mesh = new THREE.Mesh(plane, m);
    this.mesh.castShadow = true;
    const z = sheet.scale ?? 1;
    this.mesh.scale.set(sheet.w * PX * z, sheet.h * PX * stand * z, 1);
    this.blob.scale.set((sheet.w - (sheet.spare ?? 0) * 2) * PX * 0.72 * z, 1, 0.55 * z);
    this.blob.position.y = 0.02;
    this.blob.renderOrder = 1;
    this.hold.add(this.mesh); this.root.add(this.hold, this.blob);
    this.set(Object.keys(sheet.names)[0]);
  }
  /** Bigger than it's drawn. */
  size(k: number): this { this.mesh.scale.multiplyScalar(k / this.k); this.blob.scale.multiplyScalar(k / this.k); this.k = k; return this; }
  set(frame: string, flip = this.flip): this {
    if (frame === this.frame && flip === this.flip) return this;
    const i = this.sheet.names[frame];
    if (i === undefined) return this;
    this.frame = frame; this.flip = flip;
    for (const t of [this.map, this.glow]) { t.repeat.x = (flip ? -1 : 1) / this.sheet.n; t.offset.x = (flip ? i + 1 : i) / this.sheet.n; }
    this.fx.uFlip.value = flip ? -1 : 1;
    return this;
  }
  flash(c: THREE.ColorRepresentation, a: number): void { const k = new THREE.Color(c); this.fx.uFlash.value.set(k.r, k.g, k.b, soft() ? a * 0.3 : a); }
  get height(): number { return this.mesh.scale.y; }
  get pos(): THREE.Vector3 { return this.root.position; }
  dispose(): void { this.root.removeFromParent(); this.mesh.material.dispose(); this.map.dispose(); this.glow.dispose(); }
}
