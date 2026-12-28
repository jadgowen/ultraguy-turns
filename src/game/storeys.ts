// Anywhere that goes UP: floors, one behind another and each a good bit higher, with stairs up the back wall of every one, and
// nothing either side but a long way down.
import { Land, stairs, type Exit, type Thing } from './maps';
import type { Kind } from '../art/scenery';

export interface Size { wide: number; floors: number; /** How far back a floor goes. */ deep: number; /** How much higher the next one is. */ up: number; /** How much nothing there is either side. */ side: number; seed: number; floor(x: number, z: number, n: number): Kind }
export class Storeys {
  readonly l: Land;
  readonly things: Thing[] = [];
  constructor(readonly s: Size) {
    this.l = new Land(s.wide, s.floors * s.deep + 9, s.seed);
    this.l.each((c, x, z) => {
      const n = this.on(z), out = x < s.side || x >= s.wide - s.side || z < 4 || z > s.floors * s.deep + 6;
      Object.assign(c, out ? { kind: 'void', h: -9, solid: true } : { kind: s.floor(x, z - this.back(n), n), h: n * s.up, solid: z === 4 }, { tree: false, bare: true });
    });
  }
  /** Where the back wall of a floor is. (The bottom one's 0) */
  back(n: number): number { return (this.s.floors - 1 - n) * this.s.deep + 5; }
  /** Which floor that's on. */
  on(z: number): number { return Math.max(0, Math.min(this.s.floors - 1, this.s.floors - 1 - Math.floor((z - 5) / this.s.deep))); }
  /** Something on floor `n`, that far out from the back wall. */
  put(kind: Thing['kind'], n: number, x: number, z: number, o: Partial<Thing> = {}): this { this.things.push({ kind, x, z: this.back(n) + z, ...o }); return this; }
  all(kind: Thing['kind'], ...of: (readonly [n: number, x: number, z: number, h?: number])[]): this { for (const [n, x, z, h] of of) this.put(kind, n, x, z, h ? { h } : {}); return this; }
  /** Up from floor `n`, at `x`. Three wide, and as long as it takes. */
  flight(n: number, x: number): this { const long = this.s.up * 2; stairs(this.l, x - 1, x + 1, this.back(n), this.back(n) + long - 1); return this; }
  /** Something solid, a bit higher than you are. */
  wall(n: number, x0: number, x1: number, z0: number, z1: number): this { this.l.rect(x0, this.back(n) + z0, x1, this.back(n) + z1, (c) => { c.solid = true; c.kind = 'stone'; c.h = n * this.s.up + 1.3; }); return this; }
  /** A way out of the back of the top floor, in the middle, under an arch. */
  door(to: string, tx: number, tz: number, x = Math.floor(this.s.wide / 2)): Exit {
    const n = this.s.floors - 1, z = this.back(n);
    this.put('arch', n, x, 0); this.l.rect(x - 1, z - 1, x + 1, z, (c) => { c.solid = false; c.kind = 'stone'; });
    return { x0: x - 1, z0: z - 1, x1: x + 2, z1: z + 0.3, to, x: tx, z: tz, face: 'n', need: 'n' };
  }
  /** And the way in, at the front of the bottom one. */
  foot(to: string, tx: number, tz: number, x = Math.floor(this.s.wide / 2)): Exit { const z = this.back(0) + this.s.deep; return { x0: x - 2, z0: z + 0.2, x1: x + 3, z1: z + 2, to, x: tx, z: tz, face: 's' }; }
}
