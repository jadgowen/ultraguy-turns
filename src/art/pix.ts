// Drawing sprites as code, the way the 2D game does it: shapes filled with a light-to-dark ramp, lit from the top left, and
// outlined against whatever's behind them. What's drawn with `glow` lights itself (and blooms).

export type Inside = (x: number, y: number) => boolean;
/** Shine, light, base, dark. */
export type Ramp = readonly [string, string, string, string];
export const K = '#1a1428';

export const ell = (cx: number, cy: number, rx: number, ry = rx): Inside => (x, y) => ((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2 <= 1;
export const box = (x0: number, y0: number, x1: number, y1: number, r = 1): Inside => (x, y) => {
  if (x < x0 || x > x1 || y < y0 || y > y1) return false;
  const cx = Math.max(x0 + r, Math.min(x1 - r, x)), cy = Math.max(y0 + r, Math.min(y1 - r, y));
  return Math.hypot(x - cx, y - cy) <= r + 0.01;
};
export const cap = (ax: number, ay: number, bx: number, by: number, r: number, r2 = r): Inside => (x, y) => {
  const dx = bx - ax, dy = by - ay, t = Math.max(0, Math.min(1, ((x - ax) * dx + (y - ay) * dy) / (dx * dx + dy * dy || 1)));
  return Math.hypot(x - ax - dx * t, y - ay - dy * t) <= r + (r2 - r) * t;
};
export const poly = (...pts: readonly (readonly [number, number])[]): Inside => (x, y) => {
  let inside = false;
  for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
    const [xi, yi] = pts[i], [xj, yj] = pts[j];
    if (yi > y !== yj > y && x < ((xj - xi) * (y - yi)) / (yj - yi) + xi) inside = !inside;
  }
  return inside;
};
export const and = (a: Inside, b: Inside): Inside => (x, y) => a(x, y) && b(x, y);
export const not = (a: Inside, b: Inside): Inside => (x, y) => a(x, y) && !b(x, y);

const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map((n) => n / 16 - 0.47);

export class Pix {
  c: string[];
  lit: boolean[];
  /** Where nought is: there might be a hat on top. */
  dx = 0;
  dy = 0;
  constructor(readonly w: number, readonly h: number) {
    this.c = new Array(w * h).fill('');
    this.lit = new Array(w * h).fill(false);
  }
  part(inside: Inside, ramp: Ramp, o: { glow?: boolean; flat?: boolean; line?: boolean; shade?: number } = {}): this {
    const { w, h } = this, m = new Uint8Array(w * h);
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) if (inside(x + 0.5 - this.dx, y + 0.5 - this.dy)) m[y * w + x] = 1;
    const at = (x: number, y: number) => x >= 0 && y >= 0 && x < w && y < h && m[y * w + x] === 1;
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
      if (!at(x, y)) continue;
      if (o.line !== false) for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
        const nx = x + dx, ny = y + dy;
        if (nx >= 0 && ny >= 0 && nx < w && ny < h && !at(nx, ny) && this.c[ny * w + nx]) { this.c[ny * w + nx] = K; this.lit[ny * w + nx] = false; }
      }
      let k = 2;
      if (!o.flat) {
        // How far through the shape it is, along the light
        let a = 0, b = 0;
        while (a < 24 && at(Math.round(x - a * 0.55), y - a)) a++;
        while (b < 24 && at(Math.round(x + b * 0.55), y + b)) b++;
        const t = a / (a + b) + (o.shade ?? 0) + (a + b > 7 ? BAYER[(y % 4) * 4 + (x % 4)] * 0.13 : 0);
        k = t < 0.2 && a + b > 5 ? 0 : t < 0.42 ? 1 : t < 0.76 ? 2 : 3;
      }
      this.c[y * w + x] = ramp[k];
      this.lit[y * w + x] = !!o.glow;
    }
    return this;
  }
  /** Whether there's anything there. */
  has(x: number, y: number): boolean { const a = x + this.dx, b = y + this.dy; return a >= 0 && b >= 0 && a < this.w && b < this.h && !!this.c[b * this.w + a]; }
  px(x: number, y: number, c: string, w = 1, h = 1, glow = false): this {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) {
      const a = Math.round(x) + i + this.dx, b = Math.round(y) + j + this.dy;
      if (a >= 0 && b >= 0 && a < this.w && b < this.h) { this.c[b * this.w + a] = c; this.lit[b * this.w + a] = glow; }
    }
    return this;
  }
  line(x0: number, y0: number, x1: number, y1: number, c: string, glow = false): this {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) this.px(x0 + ((x1 - x0) * i) / n, y0 + ((y1 - y0) * i) / n, c, 1, 1, glow);
    return this;
  }
  grid(rows: readonly string[], ox: number, oy: number, pal: Record<string, string>, glow = ''): this {
    rows.forEach((r, y) => [...r].forEach((ch, x) => { if (ch !== '.') this.px(ox + x, oy + y, pal[ch], 1, 1, glow.includes(ch)); }));
    return this;
  }
  /** The whole of it leaning over, feet where they were: `by` dots at the top (less than nought's back), and `down` dots shorter. */
  lean(by: number, down = 0): this {
    const { w, h } = this, c = this.c.slice(), lit = this.lit.slice(), rows = [...Array(h).keys()].filter((y) => c.slice(y * w, y * w + w).some(Boolean)), top = rows[0] ?? 0, foot = rows[rows.length - 1] ?? h - 1, tall = Math.max(1, foot - top);
    this.c.fill(''); this.lit.fill(false);
    for (let y = Math.max(0, top + down); y <= foot; y++) {
      const k = (foot - y) / Math.max(1, tall - down), from = Math.round(foot - k * tall), dx = Math.round(by * k ** 1.3);
      for (let x = 0; x < w; x++) { const s = x - dx; if (s >= 0 && s < w) { this.c[y * w + x] = c[from * w + s]; this.lit[y * w + x] = lit[from * w + s]; } }
    }
    return this;
  }
  outline(c = K): this {
    const { w, h } = this, was = this.c.slice();
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
      if (was[y * w + x]) continue;
      if ([[1, 0], [-1, 0], [0, 1], [0, -1]].some(([dx, dy]) => { const a = x + dx, b = y + dy; return a >= 0 && b >= 0 && a < w && b < h && was[b * w + a] && was[b * w + a] !== c; })) this.c[y * w + x] = c;
    }
    return this;
  }
  to(ctx: CanvasRenderingContext2D, ox: number, oy: number, onlyLit = false): void {
    for (let y = 0; y < this.h; y++) for (let x = 0; x < this.w; x++) {
      const i = y * this.w + x;
      if (this.c[i] && (!onlyLit || this.lit[i])) { ctx.fillStyle = this.c[i]; ctx.fillRect(ox + x, oy + y, 1, 1); }
    }
  }
}

export function canvas(w: number, h: number): [HTMLCanvasElement, CanvasRenderingContext2D] {
  const c = document.createElement('canvas');
  c.width = w; c.height = h;
  const g = c.getContext('2d', { willReadFrequently: true })!;
  g.imageSmoothingEnabled = false;
  return [c, g];
}

/** A set of same-sized frames, side by side, and what of them glows. */
export interface Sheet { w: number; h: number; n: number; names: Record<string, number>; canvas: HTMLCanvasElement; glow: HTMLCanvasElement; /** Stands this much smaller than it's drawn. */ scale?: number; /** How much of it's only there to make room for whatever they're holding, either side. */ spare?: number; /** How much of that's only for swinging about in, so it's left off a picture of them. */ airy?: number; /** Them talking, every way they might be feeling about it (moods.ts). */ moods?: () => Sheet; /** Where a shot comes out: dots across from the middle, and up from the ground. */ muzzle?: [number, number]; /** How much of the top of them fits their head in, for a portrait. */ close?: number }
/** `top` and `side`: more room, for hats and things. */
export function sheet(w0: number, h0: number, frames: Record<string, (p: Pix) => void>, { top = 0, side = 0 } = {}): Sheet {
  const w = w0 + side * 2, h = h0 + top;
  const names = Object.keys(frames), [c, g] = canvas(w * names.length, h), [gc, gg] = canvas(w * names.length, h);
  names.forEach((name, i) => { const p = new Pix(w, h); p.dx = side; p.dy = top; frames[name](p); p.to(g, i * w, 0); p.to(gg, i * w, 0, true); });
  return { w, h, n: names.length, names: Object.fromEntries(names.map((x, i) => [x, i])), canvas: c, glow: gc, spare: side };
}

/** Having a go, a frame at a time: draw back, let go, hold it, and where it ends up. (`swing`'s only there for a blink: it's the one with the blur) */
export const FIGHT = ['idle0', 'idle1', 'wind', 'swing', 'attack', 'after', 'cast', 'cast2', 'hurt', 'wait', 'win', 'win2', 'down'] as const;
/** Acting, for scenes: which way they're facing for it, how they feel, and how far over (and how squashed). */
export const ACTS = {
  point: { dir: 'e' }, hug: { dir: 'e', lean: [3, 0] }, up: { dir: 'e', lean: [-4, 0] }, sit: { dir: 's' }, slump: { dir: 's', mood: 'sad', lean: [0, 3] }, gasp: { dir: 's', mood: 'shock' },
  lift: { dir: 's', mood: 'worried' }, cheer: { dir: 's', mood: 'glad', open: true }, laugh: { dir: 's', mood: 'glad', open: true }, laugh2: { dir: 's', mood: 'glad', lean: [0, 2] },
} as const satisfies Record<string, { dir: 's' | 'e'; mood?: 'glad' | 'shock' | 'sad' | 'worried'; open?: boolean; lean?: readonly [number, number] }>;
export type Act = Exclude<keyof typeof ACTS, 'laugh2'>;
/** Where a hand goes for it, from the shoulder: how far out, and how far down. */
export const HANDS: Partial<Record<string, readonly [number, number]>> = { sit: [-0.5, 7], slump: [-0.5, 8], gasp: [-1.6, -3.4], lift: [1.2, -10], cheer: [2.6, -9], laugh: [-3.6, 6], laugh2: [-3.6, 5] };
/** A bit of blur: a slice of a ring, from one angle round to another, thin at the end it came from. */
export const arc = (cx: number, cy: number, r: number, from: number, to: number, thick = 4): Inside => (x, y) => {
  let a = Math.atan2(y - cy, x - cx); while (a < from) a += Math.PI * 2;
  const k = (a - from) / (to - from), d = Math.hypot(x - cx, y - cy);
  return k >= 0 && k <= 1 && d <= r && d >= r - thick * k;
};
/** What the blur's made of. */
export const BLUR: Ramp = ['#ffffff', '#ffffff', '#fff4d0', '#ffe0a0'];

/** Chance you can count on: the same seed, the same tree. */
export function seeded(seed: number): () => number {
  return () => { seed = (seed + 0x6d2b79f5) | 0; let t = Math.imul(seed ^ (seed >>> 15), 1 | seed); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}
/** Smooth noise, 0 to 1. */
export function noise(x: number, y: number, seed = 0): number {
  const h = (a: number, b: number) => { let n = Math.imul(a, 374761393) + Math.imul(b, 668265263) + Math.imul(seed, 1442695041); n = Math.imul(n ^ (n >>> 13), 1274126177); return ((n ^ (n >>> 16)) >>> 0) / 4294967296; };
  const xi = Math.floor(x), yi = Math.floor(y), fx = x - xi, fy = y - yi, u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
  return (h(xi, yi) * (1 - u) + h(xi + 1, yi) * u) * (1 - v) + (h(xi, yi + 1) * (1 - u) + h(xi + 1, yi + 1) * u) * v;
}
