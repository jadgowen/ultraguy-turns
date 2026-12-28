// The picture: draws a scene, then does to it what makes it look like a model on a table: blurs what's nearer or further than
// what you're looking at, lets the bright bits bleed, and grades the colour. (The battle swirl's in here too.)
import * as THREE from 'three';
import { soft } from '../prefs';
import type { Mood } from '../game/maps';

export interface Grade { shadows: THREE.ColorRepresentation; lights: THREE.ColorRepresentation; bloom: number; sat: number; exposure: number }
export const GRADES: Record<Mood, Grade> = {
  dusk: { shadows: '#6a4a9a', lights: '#ffd8a8', bloom: 0.75, sat: 1.12, exposure: 1.12 },
  wood: { shadows: '#1e5a80', lights: '#d8ffe0', bloom: 0.95, sat: 1.1, exposure: 1.2 },
  ruin: { shadows: '#4a3a90', lights: '#ffe0b8', bloom: 1, sat: 1.1, exposure: 1.18 },
  sea: { shadows: '#4a78b0', lights: '#fff4d8', bloom: 0.5, sat: 1.14, exposure: 1.02 },
  storm: { shadows: '#4a4a98', lights: '#ffe8d0', bloom: 0.9, sat: 1.1, exposure: 1.2 },
  snow: { shadows: '#5a58b0', lights: '#ffe8d8', bloom: 0.6, sat: 1.12, exposure: 1.02 },
  works: { shadows: '#6a3060', lights: '#ffe0b0', bloom: 1, sat: 1.12, exposure: 1.18 },
  blank: { shadows: '#a0a8d8', lights: '#ffffff', bloom: 0.2, sat: 1.05, exposure: 0.98 },
  home: { shadows: '#5a3a70', lights: '#ffe0b0', bloom: 0.8, sat: 1.14, exposure: 1.16 },
  paper: { shadows: '#8a6aa0', lights: '#fff0d0', bloom: 0.45, sat: 1.06, exposure: 1.16 },
  end: { shadows: '#4a40a8', lights: '#ffe6c0', bloom: 1, sat: 1.14, exposure: 1.15 },
  desk: { shadows: '#50408a', lights: '#ffe8c0', bloom: 0.8, sat: 1.1, exposure: 1.15 },
};

const VERT = 'varying vec2 vUv; void main(){ vUv=uv; gl_Position=vec4(position.xy,0.,1.); }';
const pass = (frag: string, uniforms: Record<string, THREE.IUniform>) => new THREE.ShaderMaterial({ vertexShader: VERT, fragmentShader: `varying vec2 vUv;\n${frag}`, uniforms, depthTest: false, depthWrite: false });
const u = <T>(value: T): THREE.IUniform<T> => ({ value });

const COC = `
uniform sampler2D tDepth; uniform float near, far, focus, range, soft;
float coc(vec2 uv){ float z=texture2D(tDepth,uv).x; float d=near*far/(far-z*(far-near)); return clamp((abs(d-focus)-range)/soft,0.,1.); }
`;

export class Stage {
  readonly gl: THREE.WebGLRenderer;
  private scene!: THREE.WebGLRenderTarget;
  private half!: THREE.WebGLRenderTarget;
  private levels: THREE.WebGLRenderTarget[] = [];
  private ups: THREE.WebGLRenderTarget[] = [];
  private readonly quad = new THREE.Mesh(new THREE.PlaneGeometry(2, 2));
  private readonly flat = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);
  private readonly dof = pass(`${COC} uniform sampler2D tMap; uniform vec2 px;
    void main(){ float me=coc(vUv); vec3 sum=texture2D(tMap,vUv).rgb; float n=1.; float r=me*11.;
      for(int i=1;i<30;i++){ float f=float(i); float a=f*2.39996; float d=sqrt(f/30.); vec2 o=vec2(cos(a),sin(a))*d*r*px; vec2 q=vUv+o; float c=coc(q);
        // Something sharp doesn't bleed into the blur behind it
        float w=smoothstep(0.,.35,c)+.002; vec3 s=min(texture2D(tMap,q).rgb,vec3(6.)); w*=1.+dot(s,vec3(.3))*.6; sum+=s*w; n+=w; }
      gl_FragColor=vec4(sum/n,me); }`, { tMap: u(null), tDepth: u(null), px: u(new THREE.Vector2()), near: u(1), far: u(100), focus: u(10), range: u(2), soft: u(8) });
  private readonly bright = pass(`uniform sampler2D tMap; void main(){ vec3 c=min(texture2D(tMap,vUv).rgb,vec3(8.)); float l=max(c.r,max(c.g,c.b)); gl_FragColor=vec4(c*smoothstep(.72,1.5,l),1.); }`, { tMap: u(null) });
  private readonly down = pass(`uniform sampler2D tMap; uniform vec2 px; void main(){ vec3 c=texture2D(tMap,vUv).rgb*4.; c+=texture2D(tMap,vUv+px*vec2(1.,1.)).rgb+texture2D(tMap,vUv+px*vec2(-1.,1.)).rgb+texture2D(tMap,vUv+px*vec2(1.,-1.)).rgb+texture2D(tMap,vUv+px*vec2(-1.,-1.)).rgb; gl_FragColor=vec4(c/8.,1.); }`, { tMap: u(null), px: u(new THREE.Vector2()) });
  private readonly up = pass(`uniform sampler2D tMap,tAdd; uniform vec2 px; void main(){ vec3 c=vec3(0.); for(int i=0;i<8;i++){ float a=float(i)*.7854; c+=texture2D(tMap,vUv+px*vec2(cos(a),sin(a))*1.4).rgb; } gl_FragColor=vec4(c/8.+texture2D(tAdd,vUv).rgb,1.); }`, { tMap: u(null), tAdd: u(null), px: u(new THREE.Vector2()) });
  private readonly last = pass(`uniform sampler2D tMap,tDof,tBloom; uniform vec3 shadows,lights; uniform float bloom,sat,exposure,swirl,flash,fade,time,aspect;
    // Too bright goes towards white, rather than off to one side
    vec3 shoulder(vec3 c){ float m=max(c.r,max(c.g,c.b)); if(m<=.7) return c; float k=.7+.3*(1.-exp(-(m-.7)/.3*.6)); return mix(c*(k/m),vec3(k),smoothstep(1.,5.,m)*.75); }
    void main(){ vec2 uv=vUv; vec2 p=(uv-.5)*vec2(aspect,1.); float r=length(p);
      if(swirl>0.){ float a=swirl*swirl*7.*(1.-smoothstep(0.,1.1,r)); float s=sin(a),c=cos(a); p=mat2(c,-s,s,c)*p*(1.-swirl*.55); uv=p/vec2(aspect,1.)+.5; }
      vec4 d=texture2D(tDof,uv); vec3 col=mix(texture2D(tMap,uv).rgb,d.rgb,smoothstep(.02,.3,d.a));
      if(swirl>0.) for(int i=1;i<9;i++) col=max(col,texture2D(tDof,.5+(uv-.5)*(1.-float(i)*.045*swirl)).rgb*(1.-float(i)*.08));
      col+=texture2D(tBloom,uv).rgb*bloom*.3; col*=exposure;
      float l=dot(col,vec3(.3,.59,.11)); col=mix(vec3(l),col,sat);
      col*=mix(mix(vec3(1.),shadows*1.9,.42),mix(vec3(1.),lights,.7),smoothstep(0.,.55,l));
      col*=1.-smoothstep(.45,1.15,r)*.55; col=shoulder(col);
      col=mix(col,vec3(1.),flash); col*=1.-fade;
      col=mix(col*12.92,1.055*pow(max(col,0.),vec3(1./2.4))-.055,step(.0031308,col));
      col+=(fract(sin(dot(gl_FragCoord.xy+time,vec2(12.9898,78.233)))*43758.5453)-.5)/160.;
      gl_FragColor=vec4(col,1.); }`, { tMap: u(null), tDof: u(null), tBloom: u(null), shadows: u(new THREE.Color()), lights: u(new THREE.Color()), bloom: u(1), sat: u(1), exposure: u(1), swirl: u(0), flash: u(0), fade: u(1), time: u(0), aspect: u(1) });

  /** What's in focus: how far off, how deep a slice of it is sharp, and how quickly the rest goes. */
  focus = { at: 14, range: 2.4, soft: 9 };
  /** 0 to 1: into a battle, a flash of white, and black. */
  swirl = 0; flash = 0; fade = 1;
  /** Pixels to a point: comes down by itself if it's slow. */
  private ratio = Math.min(devicePixelRatio, 2);
  private slow = 0;

  constructor(readonly el: HTMLElement) {
    this.gl = new THREE.WebGLRenderer({ antialias: false, powerPreference: 'high-performance' });
    this.gl.shadowMap.enabled = true;
    this.gl.shadowMap.type = THREE.PCFShadowMap;
    this.gl.setClearColor(0x000000);
    el.append(this.gl.domElement);
    this.size();
    addEventListener('resize', () => this.size());
  }
  get aspect(): number { return innerWidth / Math.max(1, innerHeight); }
  private size(): void {
    const w = Math.max(2, innerWidth), h = Math.max(2, innerHeight);
    this.gl.setPixelRatio(this.ratio);
    this.gl.setSize(w, h);
    const W = Math.round(w * this.ratio), H = Math.round(h * this.ratio), o = { type: THREE.HalfFloatType, depthBuffer: false } as const;
    for (const t of [this.scene, this.half, ...this.levels, ...this.ups]) t?.dispose();
    this.scene = new THREE.WebGLRenderTarget(W, H, { type: THREE.HalfFloatType, samples: 4, depthTexture: new THREE.DepthTexture(W, H) });
    this.half = new THREE.WebGLRenderTarget(W >> 1, H >> 1, o);
    this.levels = [1, 2, 3, 4, 5].map((k) => new THREE.WebGLRenderTarget(Math.max(1, W >> k), Math.max(1, H >> k), o));
    this.ups = [1, 2, 3, 4].map((k) => new THREE.WebGLRenderTarget(Math.max(1, W >> k), Math.max(1, H >> k), o));
  }
  private blit(m: THREE.ShaderMaterial, to: THREE.WebGLRenderTarget | null): void {
    this.quad.material = m;
    this.gl.setRenderTarget(to);
    this.gl.render(this.quad, this.flat);
  }
  /** 1: stopped. The colour goes out of it. */
  still = 0;
  /** How dark it's gone instead of flashing. It takes its time, so a quick one's hardly there. */
  private dim = 0;
  private sat = 1;
  grade(g: Grade): void {
    this.sat = g.sat;
    const k = this.last.uniforms;
    k.shadows.value.set(g.shadows); k.lights.value.set(g.lights);
    k.bloom.value = g.bloom; k.sat.value = g.sat; k.exposure.value = g.exposure;
  }
  render(scene: THREE.Scene, cam: THREE.PerspectiveCamera, dt: number): void {
    // A steady run of slow frames, and it's drawn a bit smaller
    this.slow = dt > 0.026 && dt < 0.2 ? this.slow + 1 : Math.max(0, this.slow - 2);
    if (this.slow > 50 && this.ratio > 0.8 && !document.hidden) { this.ratio = Math.max(0.75, this.ratio * 0.8); this.slow = 0; this.size(); }
    // (A phone held upright gets a wider lens, or there's nobody in it but him)
    cam.aspect = this.aspect; cam.fov = 2 * THREE.MathUtils.RAD2DEG * Math.atan(Math.tan(27 / 2 * THREE.MathUtils.DEG2RAD) * Math.max(1, Math.min(1.65, 0.94 / this.aspect)));
    cam.updateProjectionMatrix();
    this.gl.setRenderTarget(this.scene);
    this.gl.render(scene, cam);
    const d = this.dof.uniforms;
    d.tMap.value = this.scene.texture; d.tDepth.value = this.scene.depthTexture; d.px.value.set(1 / this.half.width, 1 / this.half.height).multiplyScalar(this.half.height / 540);
    d.near.value = cam.near; d.far.value = cam.far; d.focus.value = this.focus.at; d.range.value = this.focus.range; d.soft.value = this.focus.soft;
    this.blit(this.dof, this.half);
    this.bright.uniforms.tMap.value = this.half.texture;
    this.blit(this.bright, this.levels[0]);
    for (let i = 1; i < this.levels.length; i++) { const a = this.levels[i - 1]; this.down.uniforms.tMap.value = a.texture; this.down.uniforms.px.value.set(1 / a.width, 1 / a.height); this.blit(this.down, this.levels[i]); }
    let from = this.levels[4];
    for (let i = 3; i >= 0; i--) { this.up.uniforms.tMap.value = from.texture; this.up.uniforms.tAdd.value = this.levels[i].texture; this.up.uniforms.px.value.set(1 / from.width, 1 / from.height); this.blit(this.up, this.ups[i]); from = this.ups[i]; }
    const l = this.last.uniforms;
    l.tMap.value = this.scene.texture; l.tDof.value = this.half.texture; l.tBloom.value = from.texture;
    // (Softer: it goes dark and comes back, with no white and no spinning)
    const calm = soft(); l.swirl.value = calm ? 0 : this.swirl; l.flash.value = calm ? 0 : this.flash; const dim = Math.min(1, Math.max(this.flash, this.swirl)); this.dim += Math.max(-dt * 2.4, Math.min(dt * 2.4, dim - this.dim)); l.fade.value = calm ? Math.max(this.fade, this.dim) : this.fade; l.aspect.value = this.aspect; l.time.value = (l.time.value + 1) % 97; l.sat.value = this.sat * (1 - this.still * 0.62);
    this.blit(this.last, null);
  }
}
