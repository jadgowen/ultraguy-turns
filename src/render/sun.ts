// What's behind it, at the end: a full stop as big as the sky, with a light round the edge, and everywhere you've been going round it.
import * as THREE from 'three';
import { bits } from '../art/scenery';
import { canvas, seeded } from '../art/pix';
import { Sprite, tex } from './sprite';
import { train } from './train';

const LINES = ['BACK IN A MINUTE', 'TAKE ONE', 'PLEASE WAIT HERE', 'WILL CALL AGAIN', 'MIND THE STEP', 'AND ANOTHER THING', 'HAVE LOOKED EVERYWHERE', 'YOUR GO AGAIN', 'ALL ABOARD', 'NOT YET', 'IT’S TEN TO', 'RING HER BACK', 'GOOD BOY', 'AFTER YOU'];
/** `all`: with everything going round it. */
export function sun(R: number, all: boolean): { o: THREE.Group; tick(t: number): void } {
  const o = new THREE.Group(), r = seeded(77), uT = { value: 0 };
  const disc = new THREE.Mesh(new THREE.PlaneGeometry(R * 4.4, R * 4.4), new THREE.ShaderMaterial({
    transparent: true, depthWrite: false, uniforms: { uT },
    vertexShader: 'varying vec2 v; void main(){ v=(uv-.5)*4.4; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }',
    fragmentShader: `varying vec2 v; uniform float uT;
      float h(vec2 p){ return fract(sin(dot(p,vec2(12.99,78.23)))*43758.5); }
      float n(vec2 p){ vec2 i=floor(p),f=fract(p); f=f*f*(3.-2.*f); return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y); }
      void main(){
        // (In squares, like everything else)
        vec2 p=floor(v*46.)/46.; float d=length(p),a=atan(p.y,p.x);
        float ray=n(vec2(a*5.,uT*.25))*.6+n(vec2(a*13.+4.,-uT*.4))*.4;
        float cor=smoothstep(2.1,1.,d)*(.35+ray*.9); cor*=cor; float ring=smoothstep(.05,0.,abs(d-1.02));
        vec3 hot=mix(vec3(1.,.42,.2),vec3(1.,.86,.55),smoothstep(1.5,1.,d));
        float sw=n(vec2(a*2.5+d*7.-uT*.3,d*9.));
        vec3 ink=mix(vec3(.02,.02,.06),vec3(.12,.11,.3),step(.63,sw)*smoothstep(1.,.2,d));
        gl_FragColor=d<1.?vec4(ink+ring*hot*1.5,1.):vec4(hot*(cor*1.5+ring*2.2),clamp(cor*1.5+ring,0.,1.));
      }`,
  }));
  disc.renderOrder = -5; o.add(disc);
  // Things people have said, going round
  const rings: { g: THREE.Object3D; k: number }[] = [];
  for (let i = 0; i < (all ? 3 : 1); i++) {
    const g = new THREE.Group(), far = R * (1.18 + i * 0.24); let a = i * 0.8;
    for (let j = 0; a < i * 0.8 + 6.0; j++) {
      const s = LINES[(j * 3 + i * 5) % LINES.length], [c, q] = canvas(s.length * 7 + 4, 13); q.font = 'bold 11px monospace'; q.fillStyle = i === 1 ? '#a8b0ff' : '#ffe6b0'; q.fillText(s, 2, 10);
      const h = R * 0.085, w = (h * c.width) / 13, m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ map: tex(c), transparent: true, depthWrite: false, fog: false, opacity: 0.85 - i * 0.18, side: THREE.DoubleSide })), mid = a + w / far / 2;
      m.position.set(Math.sin(mid) * far, Math.cos(mid) * far, 0.1 + i * 0.05); m.rotation.z = -mid; m.renderOrder = -4; g.add(m); a += w / far + 0.12;
    }
    g.position.z = 0.1; o.add(g); rings.push({ g, k: (i % 2 ? -1 : 1) * (0.05 - i * 0.012) });
  }
  const round: { s: THREE.Object3D; a: number; far: number; y: number; k: number; spin: number }[] = [];
  let steam: ((t: number) => void) | null = null;
  if (all) {
    const names = ['phone', 'lamp', 'bench', 'postbox', 'sign', 'clockcase', 'brollies', 'chest0', 'barrel', 'sack', 'takeone', 'easel', 'tuba', 'marrow', 'scarecrow', 'crate', 'nought', 'cross', 'pot', 'papers', 'horn', 'phone', 'lamp', 'crate'], sheet = bits();
    names.forEach((n, i) => { const s = new Sprite(sheet, 1.18, 1.4); s.set(n); s.blob.visible = false; s.fx.uRim.value.set('#ffd8a0'); s.size(0.9 + r() * 0.8); const g = new THREE.Group(); s.root.position.y = -1; g.add(s.root); o.add(g); round.push({ s: g, a: (i / names.length) * 6.283 + r() * 0.3, far: R * (1.1 + r() * 0.75), y: (r() - 0.5) * 3, k: 0.07 + r() * 0.03, spin: (r() - 0.5) * 0.7 }); });
    // The 5:04's still going. It'd take more than that
    const tr = train(), g = new THREE.Group(); tr.o.scale.setScalar(0.62); g.add(tr.o); o.add(g); steam = tr.tick; round.push({ s: g, a: 2.2, far: R * 1.42, y: 1, k: 0.11, spin: 0 });
  }
  return { o, tick: (t) => { uT.value = t; steam?.(t); for (const { g, k } of rings) g.rotation.z = t * k; for (const x of round) { const a = x.a + t * x.k; x.s.position.set(Math.sin(a) * x.far * 1.25, Math.cos(a) * x.far * 0.8 + x.y, 2 + Math.cos(a) * 1.5); x.s.rotation.z = x.spin ? x.spin * t + x.a : -a + Math.PI; } } };
}
