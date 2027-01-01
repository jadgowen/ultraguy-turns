// Stage directions. A scene's an ordinary async function that's handed one of these: people walk on, turn round, say things.
import { GEAR, GEAR_IDS } from '../game/data';
import { lately } from '../game/party';
import { FACE } from '../game/grip';
import type { Act } from '../art/pix';
import type { Art } from '../art/pictures';
import type { Field, Way } from '../field';
import type { TownClock } from '../render/townclock';
import type { FoeId, HeroId } from '../game/data';
import type { Game } from '../game/party';
import { hush, noise, play, type Noise, type Tune } from '../sound';
import { ask, el, say, sleep, type Line } from '../ui/ui';
import { pictures } from '../ui/pictures';
import { CHAPTERS, opener } from '../art/openers';

export interface Theatre {
  g: Game;
  field(): Field;
  dark(ms?: number): Promise<void>;
  light(ms?: number): Promise<void>;
  flash(): void;
  go(map: string, x: number, z: number, way: 's' | 'n'): void;
  /** A fight, and how it went. Losing one puts you back by the last fire, so whatever scene it's in stops there. */
  fight(foes: readonly FoeId[], where: string, o?: { boss?: boolean; rescue?: readonly HeroId[]; tune?: Tune; lines?: Record<string, readonly Line[]> }): Promise<boolean>;
  save(): void;
  art: Art;
  /** Where everybody got to. */
  ending(): Promise<void>;
  /** From the top, once this is over. */
  again(): void;
  /** Off somewhere else, properly: whatever happens there on arriving, happens. */
  travel(map: string, x: number, z: number, way: 's' | 'n'): Promise<void>;
}
const BIT_OF: Partial<Record<Tune, Tune>> = { windows: 'muzak', stacks: 'lost', dead: 'post', corner: 'farend', caves: 'ruin' };
/** Thrown when a fight's lost in the middle of a scene: there's no rest of it. */
export class Lost extends Error {}

export class Cue {
  constructor(readonly t: Theatre) {}
  get g(): Game { return this.t.g; }
  get f(): Field { return this.t.field(); }
  /** Where he's standing. */
  get at(): { x: number; z: number } { return this.f.pos; }
  is(flag: string): boolean { return !!this.g.flags[flag]; }
  set(...flags: string[]): void { for (const k of flags) this.g.flags[k] = true; }

  say = (...lines: Line[]): Promise<void> => say(lines);
  wait = sleep;
  noise(n: Noise, rate = 1, vol = 1): void { noise(n, rate, vol); }
  /** (Asking for the tune of somewhere gets you the one for whichever bit of it you're in.) */
  tune(t: Tune | null): void { const here = this.f.map.music as Tune; if (t && BIT_OF[here] === t) t = here; if (t) play(t, true, this.f.still && t === here); else hush(); }
  async pick(title: string, ...options: string[]): Promise<number> { return ask(title, options.map((text) => ({ text })), false); }

  /** Everybody who's with you steps out from behind him, for a talk. */
  async out(way: Way = 'n'): Promise<void> {
    const { x, z } = this.at, side = way === 'n' || way === 's', spots = [[-1.35, 0.35], [1.35, 0.35], [-2.5, 0.75], [2.5, 0.75], [-3.6, 1.2], [3.6, 1.2]];
    const list = this.g.party.map((m) => m.id).filter((id) => id !== 'ultraguy');
    this.f.face = way;
    await Promise.all(list.map(async (id, i) => {
      const [a, b] = spots[i], k = way === 's' ? -1 : 1;
      if (id === 'pip') this.f.loose = true; else this.f.add(id, id, x, z + 0.02, way);
      const to = side ? this.f.near_(x + a, z + b * k) : this.f.near_(x + (way === 'e' ? -b : b) * 1.6, z + a * 0.7);
      await this.f.walk(id, to[0], to[1], 4);
      this.f.turnTo(id, way);
    }));
  }
  /** And back in. */
  async in(): Promise<void> {
    const { x, z } = this.at;
    await Promise.all(this.g.party.filter((m) => m.id !== 'ultraguy').map(async ({ id }) => { if (!this.f.who(id)) return; await this.f.walk(id, x, z, 5); if (id !== 'pip') this.f.leave(id); }));
    this.f.loose = false;
  }
  walk(id: string, x: number, z: number, speed = 3): Promise<void> { return this.f.walk(id, x, z, speed); }
  face(id: string, way: Way): void { this.f.turnTo(id, way); }
  /** Acting: sitting, pointing, laughing and so on, till they move or you say `null` (or for so long). */
  act(id: string, what: Act | null, ms?: number): void { this.f.act(id, what, ms); }
  /** Two of them, and however far apart they are. The first one goes to the other, and holds on. */
  async hug(a: string, b: string, ms = 1300): Promise<void> {
    const [x, z] = this.f.spot(a), [u, v] = this.f.spot(b), s = x < u ? -1 : 1;
    if (Math.abs(Math.hypot(x - u, z - v) - 0.95) > 0.12) await this.f.walk(a, u + s * 0.95, v + 0.03, 4.5);
    this.f.turnTo(a, s < 0 ? 'e' : 'w'); this.f.turnTo(b, s < 0 ? 'w' : 'e'); this.f.act(a, 'hug'); this.f.act(b, 'hug'); noise('pickup', 0.7, 0.5);
    await sleep(ms);
  }
  /** A little jump, so many times. */
  async hop(id: string, n = 1, up = 0.6): Promise<void> { for (let i = 0; i < n; i++) await this.f.hop(id, up); }
  /** Everybody gets knocked back from there. */
  async blast(x: number, z: number, far: number, ...ids: string[]): Promise<void> { this.shake(1.3); noise('explode', 0.6, 0.8); await Promise.all(ids.map((id) => { const [u, v] = this.f.spot(id), d = Math.hypot(u - x, v - z) || 1; return this.f.fling(id, ((u - x) / d) * far, ((v - z) / d) * far); })); }
  /** Black along the top and the bottom: this is a big one. (It goes by itself at the end) */
  wide(on = true): void { this.f.wide(on); }
  /** Just next to them: that far off, to the right. */
  beside(id: string, dx: number): [number, number] { const [x, z] = this.f.spot(id); return [x + dx, z + 0.08]; }
  /** Everybody here, at once. */
  all(what: Act | null, ...ids: string[]): void { for (const id of ids) this.f.act(id, what); }
  add(id: string, who: string, x: number, z: number, way: Way = 's'): void { this.f.add(id, who, x, z, way); }
  gone(id: string): void { this.f.leave(id); }
  emote(id: string, what: string, ms = 900): Promise<void> { noise('select', what === '!' ? 1.25 : 0.9, 0.8); return this.f.emote(id, what, ms); }
  /** The camera goes and looks at something. No arguments: back to him. */
  look(x?: number, z?: number, near = 1, up = 0): void { this.f.shot = x === undefined || z === undefined ? null : { x, z, near, up }; }
  /** Up at the clock on RIVET's roof. */
  clockwards(near = 0.8, up = FACE.y - 1): void { this.look(FACE.x, FACE.z, near, up); }
  get clock(): TownClock | undefined { return this.f.world.clock; }
  shake(k = 1): void { this.f.shake = Math.max(this.f.shake, k); }

  /** NOW SERVING. */
  async serving(n: string, ms = 1900): Promise<void> { noise('bell'); const w = el('serving', `<small>NOW SERVING</small>${n}`); await sleep(ms); w.remove(); }
  /** The name of a chapter, under a picture of it. (Or on black, if there isn't one) */
  async card(over: string, name: string): Promise<void> {
    await this.t.dark(700);
    const n = CHAPTERS[over];
    if (n !== undefined) { noise('bell', 0.6); await pictures([opener(n, this.t.art, this.g.party.map((m) => m.id), over, name)], { foot: false }); return; }
    const w = el('crawl card', `<p>${over}</p><p class="big">${name}</p>`);
    noise('bell', 0.6);
    await sleep(3000);
    w.remove();
  }
  async crawl(lines: readonly string[]): Promise<void> {
    const c = el('crawl');
    for (const l of lines) { const p = document.createElement('p'); p.textContent = l; c.append(p); await sleep(1900); }
    await sleep(1400);
    c.remove();
  }
  async got(text: string): Promise<void> { noise('pickup'); await say([['', this.g.round && !text.startsWith('ODD JOB') ? GEAR_IDS.reduce((t, id) => t.replace(new RegExp(`${GEAR[id].name.replace(/^(A|THE) /, '')}(?!\\+|\\w)`), GEAR[lately(this.g, id)].name.replace(/^(A|THE) /, '')), text) : text]]); }
  async fight(...a: Parameters<Theatre['fight']>): Promise<void> { if (!(await this.t.fight(...a))) throw new Lost(); }
}

export type Scene = (c: Cue) => Promise<void>;
/** Somewhere that starts something when you walk into it. */
export interface Spot { map: string; x0: number; z0: number; x1: number; z1: number; when(f: Record<string, boolean>): boolean; run: Scene }
export interface Chapter {
  talk: Record<string, Scene>;
  things?: Record<string, Scene>;
  spots?: readonly Spot[];
  /** On coming into a place. */
  enter?: Record<string, Scene>;
  chests: Record<string, { bag?: Partial<Game['bag']>; bolts?: number; note?: number; gear?: Game['gear'][number] }>;
  /** What happens when a puzzle's done (src/game/puzzles.ts), once whatever was in the way's gone. */
  solved?: Record<string, Scene>;
  /** What's in the pots, and what there is to say about them, and about them after. */
  finds?: Record<string, { look: string; bag?: Partial<Game['bag']>; bolts?: number; gear?: Game['gear'][number]; again?: string }>;
  /** What you're carrying that isn't for using, from when to when. */
  keys?: readonly { when(f: Record<string, boolean>): boolean; name: string; text: string }[];
  /** What you're meant to be doing. The first that's true. */
  goals: readonly (readonly [(f: Record<string, boolean>) => boolean, string])[];
}
/** Says the next of these each time you ask. */
const said: Record<string, number> = {};
export const chat = (id: string, of: readonly (readonly Line[])[]): Promise<void> => say(of[(said[id] = (said[id] ?? -1) + 1) % of.length]);
