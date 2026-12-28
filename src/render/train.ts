// THE 5:04. It's only been pencilled in, but somebody's gone over it since, and coloured most of it, and drawn everybody's hats.
import * as THREE from 'three';
import { canvas, noise, seeded } from '../art/pix';
import { tex } from './sprite';

const PAPER = '#fbf8f4', LEAD = '#39406c', SOFT = '#8088b4', RED = ['#d8564c', '#e87c6c', '#b83c44'], BLUE = ['#5a7cc8', '#7e9ce0', '#4460a8'], GOLD = ['#e8b048', '#f4cc74', '#c08830'], COAL = ['#4a4c70', '#62648c', '#363858'], GREEN = ['#5a9c78', '#7cba94', '#407c5c'];
type Pen = { r(c: string, x: number, y: number, w: number, h: number): void; lit(c: string, x: number, y: number, w: number, h: number): void; g: CanvasRenderingContext2D; W: number; H: number };
/** Coloured in, going the one way, and not quite up to the lines. */
function crayon(w: number, h: number, c: readonly string[], draw?: (p: Pen) => void, seed = 1): THREE.MeshLambertMaterial {
  const W = Math.max(4, Math.round(w * 16)), H = Math.max(4, Math.round(h * 16)), [m, g] = canvas(W, H), [l, q] = canvas(W, H);
  const r = (k: string, x: number, y: number, a: number, b: number) => { g.fillStyle = k; g.fillRect(Math.round(x), Math.round(y), Math.round(a), Math.round(b)); };
  const lit = (k: string, x: number, y: number, a: number, b: number) => { q.fillStyle = k; q.fillRect(Math.round(x), Math.round(y), Math.round(a), Math.round(b)); };
  r(PAPER, 0, 0, W, H); lit('#30303c', 0, 0, W, H);
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const n = noise((x + y) / 1.6, (x - y) / 14, seed * 7), far = Math.min(x, y, W - 1 - x, H - 1 - y); if (n > 0.3 + (far < 2 ? 0.22 : 0)) r(n > 0.72 ? c[2] : n > 0.5 ? c[0] : c[1], x, y, 1, 1); }
  draw?.({ r, lit, g, W, H });
  // Round the outside twice, because the first go wasn't straight
  for (let i = 0; i < W; i++) { r(LEAD, i, 0, 1, 1); r(LEAD, i, H - 1, 1, 1); if (noise(i / 5, 3, seed) > 0.5) { r(SOFT, i, 1, 1, 1); r(SOFT, i, H - 2, 1, 1); } }
  for (let j = 0; j < H; j++) { r(LEAD, 0, j, 1, 1); r(LEAD, W - 1, j, 1, 1); }
  return new THREE.MeshLambertMaterial({ map: tex(m), emissive: '#ffffff', emissiveMap: tex(l) });
}
/** Warm in there. There's somebody in some of them. */
function pane(p: Pen, x: number, y: number, w: number, h: number, who = 0): void {
  p.r(LEAD, x - 1, y - 1, w + 2, h + 2); p.r('#ffdf98', x, y, w, h); p.r('#fff4cc', x, y, w, 2); p.lit('#c89850', x, y, w, h);
  if (who) { const c = x + w / 2, dark = (a: number, b: number, d: number, e: number) => { p.r('#5a4468', a, b, d, e); p.lit('#30202c', a, b, d, e); }; dark(c - 3, y + h - 3, 6, 3); dark(c - 2, y + h - 6, 4, 3); if (who === 1) { dark(c - 4, y + h - 7, 8, 1); dark(c - 2, y + h - 9, 4, 2); } else if (who === 2) dark(c - 2, y + h - 7, 5, 1); else dark(c - 1, y + h - 8, 2, 2); }
  p.r('#d8564c', x, y, 1, h - 2); p.r('#d8564c', x + w - 1, y, 1, h - 2);
}
/** Spokes and all, with holes in between. */
function wheel(R: number, spokes: number): THREE.Mesh {
  const n = Math.round(R * 32), [c, g] = canvas(n, n), m = (n - 1) / 2;
  for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) {
    const d = Math.hypot(i - m, j - m), a = Math.atan2(j - m, i - m), rim = d > m - 2.6, hub = d < 2.4, sp = Math.abs(Math.sin((a * spokes) / 2)) * d < 0.95;
    if (d > m + 0.3 || !(rim || hub || sp)) continue;
    g.fillStyle = d > m - 0.8 ? LEAD : rim ? RED[(i + j) % 3 ? 0 : 1] : hub ? GOLD[0] : LEAD; g.fillRect(i, j, 1, 1);
  }
  const o = new THREE.Mesh(new THREE.PlaneGeometry(R * 2, R * 2), new THREE.MeshLambertMaterial({ map: tex(c), alphaTest: 0.5, side: THREE.DoubleSide, emissive: '#26263a' })); o.castShadow = true;
  return o;
}

/** All of it: the engine's the end on the left. It's stood at (0, 0, 0), about half way along. */
export function train(): { o: THREE.Group; tick(t: number): void } {
  const o = new THREE.Group(), r = seeded(504), add = (g: THREE.BufferGeometry, m: THREE.Material | THREE.Material[], x: number, y: number, z = 0) => { const a = new THREE.Mesh(g, m); a.position.set(x, y, z); a.castShadow = a.receiveShadow = true; o.add(a); return a; };
  const slab = (w: number, h: number, d: number, x: number, y: number, z: number, c: readonly string[], side?: (p: Pen) => void, seed = 1) => { const s = crayon(w, h, c, side, seed), e = crayon(d, h, c, undefined, seed + 1), t = crayon(w, d, c, undefined, seed + 2); return add(new THREE.BoxGeometry(w, h, d), [e, e, t, t, s, s], x, y, z); };
  const drum = (R: number, L: number, x: number, y: number, c: readonly string[], draw?: (p: Pen) => void) => add(new THREE.CylinderGeometry(R, R, L, 18).rotateZ(Math.PI / 2), [crayon(6.283 * R, L, c, draw, 9), crayon(R * 2, R * 2, c, undefined, 10), crayon(R * 2, R * 2, c, undefined, 10)], x, y);
  // The boiler, with bands round it, and the front end that's always black
  drum(0.92, 3.1, -4.55, 2.1, GREEN, (p) => { for (const f of [0.14, 0.5, 0.86]) { p.r(GOLD[0], 0, p.H * f, p.W, 2); p.r(LEAD, 0, p.H * f + 2, p.W, 1); } });
  drum(0.98, 0.95, -6.5, 2.1, COAL); drum(0.72, 0.16, -7.05, 2.1, COAL);
  const [nc, ng] = canvas(24, 24); for (let j = 0; j < 24; j++) for (let i = 0; i < 24; i++) { const d = Math.hypot(i - 11.5, j - 11.5); if (d < 11.6) { ng.fillStyle = d > 10 ? LEAD : d > 8.5 ? GOLD[0] : PAPER; ng.fillRect(i, j, 1, 1); } } ng.fillStyle = LEAD; ng.font = 'bold 9px monospace'; ng.textAlign = 'center'; ng.fillText('504', 12, 15);
  const plate = (x: number, y: number, z: number, R: number) => add(new THREE.PlaneGeometry(R, R), new THREE.MeshLambertMaterial({ map: tex(nc), alphaTest: 0.5, emissive: '#404048' }), x, y, z);
  plate(-6.5, 2.05, 1.0, 0.95);
  // Funnel, dome, and the whistle
  add(new THREE.LatheGeometry([[0.26, 0], [0.24, 0.5], [0.3, 0.95], [0.46, 1.1], [0.46, 1.24], [0.32, 1.24]].map(([a, b]) => new THREE.Vector2(a, b)), 14), crayon(2, 1.2, COAL, (p) => p.r(GOLD[0], 0, 1, p.W, 3)), -6.5, 2.95);
  add(new THREE.SphereGeometry(0.44, 14, 10), crayon(2, 1.4, GOLD), -4.75, 3.05); add(new THREE.CylinderGeometry(0.08, 0.08, 0.5, 8), crayon(0.5, 0.5, GOLD), -3.6, 3.2);
  // What it all sits on, and the bit for cows
  slab(6.1, 0.2, 2.1, -4.45, 1.14, 0, RED, undefined, 3); slab(5.7, 0.42, 1.3, -4.4, 0.85, 0, COAL, undefined, 4); slab(0.2, 0.6, 2.1, -7.45, 0.95, 0, RED, undefined, 5);
  for (let i = 0; i < 5; i++) { const b = slab(0.1, 0.95, 0.16, -7.7 - (2 - Math.abs(i - 2)) * 0.12, 0.45, -0.8 + i * 0.4, GOLD, undefined, 6 + i); b.rotation.z = -0.5; }
  // Where the driver stands. There's a kettle on
  slab(1.75, 2.25, 1.95, -2.35, 2.35, 0, GREEN, (p) => { pane(p, 5, 6, 9, 12, 2); pane(p, 17, 6, 7, 12); p.r(GOLD[0], 3, 22, p.W - 6, 1); p.r(GOLD[0], 3, p.H - 4, p.W - 6, 1); p.r(GOLD[0], 3, 22, 1, p.H - 26); p.r(GOLD[0], p.W - 4, 22, 1, p.H - 26); }, 12);
  slab(2.15, 0.16, 2.3, -2.4, 3.55, 0, COAL, undefined, 13); plate(-2.35, 1.68, 0.99, 0.62);
  const front = new THREE.MeshBasicMaterial({ color: new THREE.Color(3.2, 2.6, 1.6) }); slab(0.34, 0.42, 0.42, -7.0, 3.2, 0, GOLD, undefined, 14); add(new THREE.CircleGeometry(0.15, 12), front, -7.0, 3.2, 0.215); add(new THREE.CircleGeometry(0.15, 12).rotateY(-Math.PI / 2), front, -7.18, 3.2);
  const turning: { m: THREE.Mesh; R: number }[] = [], put = (R: number, x: number, n = 8) => { for (const z of [1.02, -1.02]) { const w = wheel(R, n); w.position.set(x, R, z); o.add(w); turning.push({ m: w, R }); } };
  for (const x of [-5.5, -4.15, -2.8]) put(0.62, x, 10); put(0.38, -6.75, 6);
  slab(3.1, 0.12, 0.08, -4.15, 0.5, 1.1, GOLD, undefined, 15); slab(1.1, 0.42, 0.3, -6.2, 0.82, 1.02, RED, undefined, 16);
  // Two carriages. Everybody's got a window seat
  [1.45, 7.05].forEach((x, n) => {
    slab(5.1, 2.1, 1.9, x, 2.15, 0, n ? BLUE : RED, (p) => {
      const cream = 17; for (let j = 3; j < cream; j++) for (let i = 2; i < p.W - 2; i++) if (noise((i + j) / 1.6, (i - j) / 14, 5) > 0.24) p.r(noise(i / 3, j / 3, 4) > 0.5 ? '#f8ecd0' : '#eedcb8', i, j, 1, 1);
      p.r(GOLD[0], 2, cream, p.W - 4, 1); p.r(LEAD, 2, cream + 1, p.W - 4, 1);
      for (const d of [2, p.W - 14]) { p.r(LEAD, d, 3, 1, p.H - 5); p.r(LEAD, d + 11, 3, 1, p.H - 5); p.r(LEAD, d, 3, 12, 1); pane(p, d + 3, 6, 6, 9); p.r(GOLD[0], d + 9, 20, 1, 3); }
      for (let i = 0; i < 4; i++) pane(p, 18 + i * 12, 5, 9, 11, [[1, 2, 1, 3], [2, 1, 0, 1]][n][i]);
    }, 21 + n);
    const top = new THREE.CylinderGeometry(1.08, 1.08, 5.35, 14, 1, false, Math.PI * 1.5, Math.PI).rotateX(Math.PI / 2).rotateY(Math.PI / 2); top.scale(1, 0.4, 1);
    add(top, crayon(3.4, 5.3, COAL, undefined, 31 + n), x, 3.18); for (const a of [-1.5, 0, 1.5]) slab(0.36, 0.2, 0.36, x + a, 3.66, 0, GOLD, undefined, 33);
    slab(5.2, 0.26, 1.5, x, 0.98, 0, COAL, undefined, 35 + n); for (const a of [-1.9, -1.05, 1.05, 1.9]) put(0.4, x + a, 6);
  });
  for (const x of [-1.3, 4.25]) slab(0.62, 0.16, 0.3, x, 0.95, 0, COAL, undefined, 40);
  // Steam, which is only a scribble
  const puffs = Array.from({ length: 5 }, (_, i) => { const [c, g] = canvas(26, 26); g.fillStyle = LEAD; for (let a = 0; a < 24; a += 0.045) { const d = 1 + a * 0.46 + Math.sin(a * 3 + i) * 0.8; g.globalAlpha = 0.85; g.fillRect(Math.round(12.5 + Math.cos(a + i) * d), Math.round(12.5 + Math.sin(a + i) * d * 0.86), 1, 1); } const m = new THREE.MeshBasicMaterial({ map: tex(c), transparent: true, depthWrite: false }), p = new THREE.Mesh(new THREE.PlaneGeometry(1.5, 1.5), m); p.rotation.z = r() * 6; o.add(p); return { p, m }; });
  return { o, tick: (t) => { puffs.forEach(({ p, m }, i) => { const k = (t * 0.22 + i / 5) % 1; p.position.set(-6.5 + k * k * 2.6, 4.4 + k * 2.6, 0.1 + i * 0.02); p.scale.setScalar(0.35 + k * 1.1); m.opacity = Math.min(1, k * 6) * (1 - k); }); o.position.y = Math.sin(t * 9) * 0.008; } };
}
