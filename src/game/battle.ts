// A battle, a turn at a time. Pure: no drawing in here. Doing something hands back what happened, as a list of events, and
// src/battleScene.ts acts them out.
//
// THE QUEUE. Everybody has a time they're next up (`at`), and whoever's soonest goes. Hit a foe with something it's weak to
// and it's shoved back a bit. Do that as many times as it's got GRIP, and it LOSES ITS PLACE: back of the queue, whatever it
// was winding up to forgotten, and it takes half as much again until its turn comes round.
//
// AT ONCE. Weak hits and lost places fill a bar. When it's full, everybody who's up goes at the same time.
//
// GOES. WAIT and you take half, and save up a GO (three at most). Spend them on whatever you do next: a FIGHT hits once
// more for each, and anything else is that much stronger.
//
// FOUR AT A TIME. The first four of you are in it, and anybody else is on the `bench`. Whoever's up can SWAP: somebody comes off the
// bench in their place, and has that go instead. ULTRAGUY doesn't: he isn't in the queue to begin with.
//
// TWO OF YOU. Some things take two (`duo`, in data.ts). Whoever's up has the go, it costs both of them EN, and the other one's next go is
// half a go later than it would've been.
//
// TIMING. `act` takes how well you timed it (src/game/timing.ts), if it's a fight that has any: a better hit for us, and for
// them, whether you got out of the way, or PUSHED IN: it misses, you hit back, and you go next.
import { PAY, POCKETS } from './scarce';
import { AT, levelOf, pace, tough } from './tough';
import { FOES, HEROES, ITEMS, SKILLS, type El, type FoeId, type HeroId, type ItemId, type SkillId, type Friend, worthTo } from './data';
import { meet } from './book';
import { FRONT, duosOf, join, level, skillsOf, stats, type Game } from './party';
import { harder, type Guard, type Timing } from './timing';

export interface Unit {
  id: string;
  side: 'us' | 'them';
  key: HeroId | FoeId;
  name: string;
  hp: number; maxHp: number; en: number; maxEn: number;
  atk: number; mag: number; def: number; spd: number;
  /** When it's next up. */
  at: number;
  goes: number;
  waiting: boolean;
  barrier: number;
  exposed: number;
  turrets: number;
  weak: readonly El[];
  /** Weaknesses you've found out. */
  known: El[];
  grip: number; maxGrip: number;
  /** Lost its place. */
  lost: boolean;
  /** Winding up to something. */
  winding: SkillId | null;
  skills: SkillId[];
  fight: SkillId;
  turns: number;
  /** Somebody big against a lot of you: goes come round quicker (less than 1), and each one's softer. */
  pace: number;
  /** How far back it's been shoved since its last go. */
  budged: number;
  /** There's a full stop hanging over them. */
  dotted: boolean;
  /** Which of its goes it last didn't play fair on. */
  tricked: number;
}

export type Event =
  | { t: 'act'; who: string; skill: SkillId; at: string[]; goes: number; /** And who's in it with them. */ pal?: string }
  | { t: 'item'; who: string; item: ItemId; at: string[] }
  | { t: 'wait'; who: string }
  | { t: 'hit'; who: string; n: number; weak: boolean; crit: boolean; el?: El; halved: boolean; dodged?: boolean }
  | { t: 'push'; who: string; at: string; all: boolean }
  | { t: 'heal'; who: string; n: number }
  | { t: 'en'; who: string; n: number }
  | { t: 'shove'; who: string }
  | { t: 'lost'; who: string }
  | { t: 'back'; who: string }
  | { t: 'down'; who: string }
  | { t: 'up'; who: string }
  | { t: 'status'; who: string; what: 'barrier' | 'exposed' | 'hurry' | 'turret' | 'scan' | 'go' }
  | { t: 'turret'; who: string; at: string }
  | { t: 'rage'; who: string }
  | { t: 'join'; who: string; bench: boolean }
  | { t: 'swap'; out: string; who: string }
  | { t: 'in'; who: string }
  | { t: 'dot'; who: string }
  | { t: 'sealed'; who: string }
  | { t: 'nobody'; who: string }
  | { t: 'unsealed'; who: string[] }
  | { t: 'once'; who: string[]; at: string[] }
  | { t: 'trick'; what: NonNullable<(typeof SKILLS)[SkillId]['trick']>; who: string; at: string[] }
  | { t: 'friend'; f: Friend; at: string; on: string[]; n: number; done: boolean }
  | { t: 'off'; who: string }
  | { t: 'let'; who: string }
  | { t: 'cant'; who: string }
  | { t: 'fled'; ok: boolean };

export type Command = { do: 'skill'; skill: SkillId; at: string; goes: number } | { do: 'item'; item: ItemId; at: string } | { do: 'wait' } | { do: 'run' } | { do: 'off' } | { do: 'once'; at: string } | { do: 'swap'; out: string; who: string };

export const MAX_GOES = 3;
const SHOVE = 0.35;
/** What it costs whoever's helping. */
const HALF = 0.5;
/** How far back somebody big can be shoved between one go and the next, as a share of a go. Or it'd never get one. */
const BUDGE = 0.7;
export const delay = (u: Unit, weight = 1): number => (1000 / u.spd) * u.pace * weight;

const blank = () => ({ goes: 0, waiting: false, barrier: 0, exposed: 0, turrets: 0, known: [] as El[], lost: false, winding: null, turns: 0, pace: 1, budged: 0, dotted: false, tricked: -9 });

export class Battle {
  units: Unit[];
  /** Yours, and not in it just now. */
  bench: Unit[] = [];
  /** Yours, and finished off properly. (For now) */
  sealed: Unit[] = [];
  /** How many full stops it still owes you. */
  private due = 0;
  private stopped = 0;
  /** Whoever's only just come on: they can't go straight off again. */
  private fresh: string | null = null;
  now = 0;
  fled = false;
  /** You let it go first. */
  let = false;
  /** It got away. */
  away = false;
  /** How many goes of yours till you remember what anything's called. */
  hushed = 0;
  /** While it's being made: foes only do this. */
  only: SkillId | null = null;
  /** How many of you in a row have waited. */
  patience = 0;
  /** Whether there's any timing to it. (All of them, these days.) */
  readonly timed: boolean;
  /** The level it's as hard as: how quick everybody is goes by that. */
  private readonly hard: number;
  private well = 0;
  /** Dodging the blow that's landing now. */
  private dodging = false;
  private runs = 0;

  /** `rescue`: who turns up, once the boss is far enough down. */
  constructor(readonly g: Game, readonly foes: readonly FoeId[], readonly bag = g.bag, private rnd: () => number = Math.random, private rescue: readonly HeroId[] = []) {
    this.timed = foes.every((k) => FOES[k].timed);
    this.hard = Math.max(...foes.map((k) => levelOf(g, k)));
    const all = g.party.map((m) => this.hero(m.id)), us = all.slice(0, FRONT);
    this.bench = all.slice(FRONT);
    const them = foes.map((k, i): Unit => {
      const d = tough(g, k), same = foes.filter((x) => x === k).length > 1;
      return { ...blank(), id: `foe${i}`, side: 'them', key: k, name: d.name + (same ? ` ${'ABC'[foes.slice(0, i).filter((x) => x === k).length]}` : ''), hp: d.stats.hp, maxHp: d.stats.hp, en: 0, maxEn: 0, atk: d.stats.atk, mag: d.stats.mag, def: d.stats.def, spd: pace(d.stats.spd, this.hard, { lv: levelOf(g, k), id: k }), at: 0, weak: d.weak, grip: d.grip, maxGrip: d.grip, skills: d.moves.map(([s]) => s), fight: d.moves[0][0] };
    });
    this.units = [...us, ...them];
    // What you found out about a kind of foe last time, you still know
    for (const u of them) u.known = u.weak.filter((w) => g.flags[`weak:${u.key}:${w}`]);
    this.pace();
    for (const u of this.units) u.at = delay(u) * (0.5 + this.rnd() * 0.35) * (u.side === 'us' ? 0.85 : 1);
  }

  private hero(id: HeroId): Unit {
    const m = this.g.party.find((x) => x.id === id)!, lv = level(this.g), s = stats(id, lv, this.g.on);
    return { ...blank(), id, side: 'us', key: id, name: HEROES[id].name, hp: m.hp, maxHp: s.hp, en: m.en, maxEn: s.en, atk: s.atk, mag: s.mag, def: s.def, spd: pace(s.spd, this.hard), at: 0, weak: [], grip: 0, maxGrip: 0, skills: skillsOf(id, lv), fight: HEROES[id].fight };
  }
  unit(id: string): Unit { return [...this.units, ...this.bench, ...this.sealed].find((u) => u.id === id)!; }
  /** There's a gap, and somebody to go in it. */
  get short(): boolean { return this.ready.length > 0 && this.units.filter((u) => u.side === 'us').length < FRONT; }
  /** Whoever's on the bench, and fit to come on. */
  get ready(): Unit[] { return this.bench.filter((u) => u.hp > 0); }
  /** What whoever's up could do with somebody else, and who with. (They've both got to be up, and have the EN) */
  duos(u: Unit): { skill: SkillId; pal: Unit; ok: boolean }[] {
    return duosOf(this.alive('us').map((x) => x.key as HeroId), level(this.g)).filter((s) => SKILLS[s].duo!.includes(u.key as HeroId)).map((skill) => { const pal = this.pal(u, skill)!, { cost } = SKILLS[skill]; return { skill, pal, ok: u.en >= cost && pal.en >= cost }; });
  }
  private pal(u: Unit, id: SkillId): Unit | undefined { const other = SKILLS[id].duo?.find((x) => x !== u.key); return other && this.units.find((x) => x.side === 'us' && x.key === other); }
  /** Who could go off, while it's their go: them, or anybody who's down. */
  outs(u: Unit): Unit[] { return u.side === 'us' && this.ready.length ? this.units.filter((x) => x.side === 'us' && x.key !== 'ultraguy' && (x.hp <= 0 || (x === u && this.fresh !== u.id))) : []; }
  /** Into the gap. */
  bring(id: string): Event[] {
    const x = this.unit(id);
    this.bench = this.bench.filter((u) => u !== x); this.units.push(x);
    x.at = this.now + delay(x) * 0.35; this.pace();
    return [{ t: 'in', who: id }];
  }
  alive(side: 'us' | 'them'): Unit[] { return this.units.filter((u) => u.side === side && u.hp > 0); }
  get over(): 'won' | 'lost' | 'fled' | null {
    return this.fled || (this.away && !this.alive('them').length) ? 'fled' : this.let ? 'won' : !this.alive('us').length && !this.short ? 'lost' : !this.alive('them').length ? 'won' : null;
  }

  /** What somebody's ordinary go would do, on a bad day. */
  private least(u: Unit, t: Unit): number {
    const s = SKILLS[u.fight], stat = s.by === 'mag' ? u.mag : u.atk;
    return ((stat * stat) / (stat + t.def)) * 1.25 * (s.power ?? 1) * 0.92 * (s.el && t.weak.includes(s.el) ? 1.4 : 1);
  }
  /** Whether there's any point in having it. There isn't if the whole lot'd go down in a go each; or if you're miles past them, and it'd be two at the most.
   *  (Never anybody big, or anything that hardly ever turns up) */
  get walkover(): boolean {
    const us = this.alive('us'), them = this.alive('them'), lv = level(this.g);
    if (!us.length || !them.length || this.foes.some((k) => FOES[k].boss || FOES[k].off || FOES[k].grows)) return false;
    const goes = them.map((t) => t.hp / (us.reduce((n, u) => n + this.least(u, t), 0) / us.length));
    if (goes.every((n) => n <= 1) && them.length <= Math.max(2, us.length)) return true;
    return this.foes.every((k) => lv >= levelOf(this.g, k) + 15) && goes.reduce((n, x) => n + Math.ceil(x), 0) <= us.length * 2.2;
  }
  /** That was that. What each of them got. */
  flatten(): { who: string; n: number }[] {
    const us = this.alive('us');
    return this.alive('them').map((t, i) => { const n = Math.round(Math.max(t.hp, this.least(us[i % us.length], t)) * (1.05 + this.rnd() * 0.3)); t.hp = 0; if (us.length > 1) this.fill(2); return { who: t.id, n }; });
  }

  /** Back in the queue. How much of it took. */
  private back(t: Unit, by: number): number {
    const n = this.far(t, by);
    t.at += delay(t) * n; t.budged += n;
    return n;
  }
  private far(t: Unit, by: number): number { return t.side === 'them' && FOES[t.key as FoeId].boss ? Math.min(by, Math.max(0, BUDGE - t.budged)) : by; }
  /** The more of you there are, the oftener somebody big gets a go. */
  private pace(): void {
    const n = this.alive('us').length, big = this.alive('them').filter((t) => FOES[t.key as FoeId].boss);
    for (const t of big) t.pace = Math.min(1, Math.max(0.45, (2.3 * big.length) / n));
  }

  /** Whoever's up. */
  next(): { unit: Unit; events: Event[] } {
    const unit = this.first(this.units.filter((u) => u.hp > 0));
    this.now = unit.at; unit.budged = 0; this.fresh = null;
    this.pace();
    const events: Event[] = [];
    unit.waiting = false;
    if (unit.side === 'us' && this.hushed) this.hushed--;
    if (unit.lost) {
      unit.lost = false;
      // Somebody big won't fall for it as easily next time
      if (unit.side === 'them' && FOES[unit.key as FoeId].boss) unit.maxGrip = Math.min(9, unit.maxGrip + 1);
      unit.grip = unit.maxGrip;
      events.push({ t: 'back', who: unit.id });
    }
    return { unit, events };
  }
  private first(of: Unit[]): Unit { return of.reduce((a, b) => (b.at < a.at ? b : a)); }

  /** Who's coming up, soonest first. `as` says what you're thinking of doing, to see what it'd do to the queue. */
  order(n: number, as?: { who: string; weight: number; shoved?: { id: string; by: number }[]; hurried?: string }): string[] {
    const line = this.units.filter((u) => u.hp > 0).map((u) => ({ id: u.id, at: u.at, d: delay(u) })), out: string[] = [];
    if (as) {
      const me = line.find((l) => l.id === as.who)!;
      out.push(me.id);
      me.at += me.d * as.weight;
      for (const s of as.shoved ?? []) { const l = line.find((x) => x.id === s.id); if (l) l.at += l.d * s.by; }
      if (as.hurried) { const l = line.find((x) => x.id === as.hurried); if (l) l.at = this.now + 0.01; }
    }
    while (out.length < n) {
      const u = line.reduce((a, b) => (b.at < a.at ? b : a));
      out.push(u.id);
      u.at += u.d;
    }
    return out;
  }
  /** What a skill would do to the queue, for `order`. Only counts weaknesses you know about. */
  plan(u: Unit, id: SkillId, at: string, goes: number): Parameters<Battle['order']>[1] {
    const s = SKILLS[id], hits = id === u.fight ? 1 + goes : 1;
    const shoved = s.aim === 'foe' || s.aim === 'foes' ? this.targets(u, s.aim, at).map((t) => {
      const weak = s.el && t.known.includes(s.el) && !t.lost ? Math.min(hits, t.grip) : 0;
      return { id: t.id, by: this.far(t, weak * SHOVE + (s.shove ?? 0) * SHOVE) + (weak && weak >= t.grip ? 0.8 : 0) };
    }) : [];
    const pal = this.pal(u, id);
    if (pal) shoved.push({ id: pal.id, by: HALF });
    return { who: u.id, weight: s.weight ?? 1, shoved, hurried: s.hurry ? at : undefined };
  }

  targets(u: Unit, aim: string, at: string): Unit[] {
    const them = u.side === 'us' ? 'them' : 'us';
    if (aim === 'foes') return this.alive(them);
    if (aim === 'allies') return this.alive(u.side);
    if (aim === 'party') return this.units.filter((x) => x.side === u.side);
    if (aim === 'self') return [u];
    const t = this.unit(at);
    if (aim === 'fallen') return t.hp > 0 ? [] : [t];
    return t.hp > 0 ? [t] : [];
  }

  act(u: Unit, c: Command, how: Timing = {}): Event[] {
    const go = this.steps(u, c, how.well), g = how.guard;
    let r = go.next();
    for (let i = 0; !r.done; i++) r = go.next((typeof g === 'object' ? g?.[i] : g) ?? null);
    return r.value;
  }
  /** The same, but it stops before each blow of theirs lands, to be told what you did about it. What's happened so far is what it hands back. */
  *steps(u: Unit, c: Command, well = 0): Generator<Event[], Event[], Guard | null> {
    const ev: Event[] = [];
    let hit: Unit[] = [], pushed = 0, blows = 0, caught = false;
    this.well = this.timed ? well : 0;
    let weight = 1;
    if (c.do === 'swap') {
      // Whoever comes on has the go that's going. (If it's for somebody who's down, it takes a bit of yours to fetch them)
      const out = this.unit(c.out), x = this.unit(c.who), i = this.units.indexOf(out);
      this.units[i] = x; this.bench = this.bench.map((b) => (b === x ? out : b));
      Object.assign(out, { waiting: false, turrets: 0, barrier: 0, exposed: 0 });
      if (out === u) { x.at = this.now; this.fresh = x.id; } else { x.at = this.now + delay(x) * 0.35; u.at = this.now + delay(u, 0.5); }
      this.pace();
      return [{ t: 'swap', out: out.id, who: x.id }];
    }
    u.turns++;
    if (c.do === 'off') { this.away = true; u.hp = 0; return [{ t: 'off', who: u.id }]; }
    if (c.do === 'wait') {
      u.waiting = true;
      u.goes = Math.min(MAX_GOES, u.goes + 1);
      weight = 0.8;
      ev.push({ t: 'wait', who: u.id });
      const last = this.alive('them').find((x) => FOES[x.key as FoeId].yields && x.hp <= x.maxHp / 2);
      if (last && u.side === 'us' && ++this.patience >= this.alive('us').length) { this.let = true; ev.push({ t: 'let', who: last.id }); }
    } else if (c.do === 'once') {
      // Everybody at the same time. (It isn't allowed)
      const all = this.alive('us');
      this.g.once = 0;
      ev.push({ t: 'once', who: all.map((x) => x.id), at: this.alive('them').map((x) => x.id) });
      for (const x of all) for (const t of this.alive('them')) if (t.hp > 0) this.hurt(x, t, Math.max(x.atk, x.mag), 0.75 + 0.2 * all.length, SKILLS[x.fight].el, ev, true);
      for (const x of all) if (x !== u) x.at = Math.max(this.now, x.at - delay(x) * 0.5);
    } else if (c.do === 'run') {
      const ok = !this.units.some((x) => x.side === 'them' && FOES[x.key as FoeId].boss) && this.rnd() < 0.55 + 0.25 * this.runs++;
      this.fled = ok;
      ev.push({ t: 'fled', ok });
    } else if (c.do === 'item') {
      const it = ITEMS[c.item], t = this.unit(c.at);
      this.bag[c.item]--;
      weight = 0.8;
      ev.push({ t: 'item', who: u.id, item: c.item, at: this.targets(u, it.aim, t.id).map((x) => x.id) });
      if ('revive' in it) this.raise(t, Math.round(t.maxHp * it.revive), ev);
      if ('heal' in it) for (const x of this.targets(u, it.aim, t.id)) this.mend(x, worthTo(c.item, x.maxHp), ev);
      if ('en' in it) { const n = Math.min(worthTo(c.item, t.maxEn), t.maxEn - t.en); t.en += n; ev.push({ t: 'en', who: t.id, n }); }
    } else {
      const s = SKILLS[c.skill], goes = Math.min(c.goes, u.goes), at = s.seals && c.at === u.id ? [] : this.targets(u, s.aim, c.at);
      u.en -= u.side === 'us' ? s.cost : 0;
      u.goes -= goes;
      weight = s.weight ?? 1;
      const pal = this.pal(u, c.skill);
      if (pal) { pal.en -= s.cost; pal.at += delay(pal, HALF); }
      ev.push({ t: 'act', who: u.id, skill: c.skill, at: at.map((t) => t.id), goes, ...(pal && { pal: pal.id }) });
      if (u.side === 'them' && s.power) {
        hit = at;
        for (blows = 0; blows < 1 + (s.beats?.length ?? 0) && at.some((t) => t.hp > 0); blows++) {
          const guard = this.timed ? yield ev : null;
          if (!guard) caught = true;
          if (guard === 'push') pushed++; else this.blow(u, c.skill, at, guard, ev);
        }
      }
      this.use(u, c.skill, at, goes, ev);
      if (s.seals && !at.length) { this.due--; this.stopped++; ev.push({ t: 'nobody', who: u.id }); }
      if (s.seals) for (const x of [...this.units, ...this.bench]) x.dotted = false;
      u.winding = s.winds ? (s.winds as SkillId) : null;
    }
    u.at = this.now + delay(u, weight);
    if (c.do === 'skill' && SKILLS[c.skill].hurry) {
      // Whoever's been hurried goes next, ahead of everybody
      const t = this.unit(SKILLS[c.skill].aim === 'self' ? u.id : c.at);
      t.at = t === u ? u.at : Math.min(...this.units.filter((x) => x.hp > 0).map((x) => x.at)) - 0.01;
      this.now = Math.min(this.now, t.at);
    }
    hit = hit.filter((t) => t.hp > 0);
    if (pushed && hit.length) this.pushIn(this.first(hit), u, pushed / blows, ev);
    if (caught && c.do === 'skill' && SKILLS[c.skill].trick) this.cheat(u, SKILLS[c.skill].trick!, hit, ev);
    this.well = 0;
    if (u.exposed > 0) u.exposed--;
    if (u.turrets > 0) for (let i = 0; i < u.turrets; i++) {
      const at = this.pick(this.alive(u.side === 'us' ? 'them' : 'us'));
      if (!at) break;
      ev.push({ t: 'turret', who: u.id, at: at.id });
      this.hurt(u, at, u.mag, 0.45, 'shot', ev);
    }
    return ev;
  }

  /** It's not playing fair. */
  private cheat(u: Unit, what: NonNullable<(typeof SKILLS)[SkillId]['trick']>, at: Unit[], ev: Event[]): void {
    const all = this.units.filter((x) => x.hp > 0);
    u.tricked = u.turns;
    if (what === 'steals') { if (!at.length) return; at[0].at += delay(at[0]); u.at = Math.min(...all.map((x) => x.at)) - 0.01; }
    else if (what === 'takes') { at = at.filter((x) => x.goes > 0); for (const x of at) x.goes = 0; }
    else if (what === 'hides') this.hushed = 4;
    else {
      // The same goes, only not for the same people
      const line = [...all].sort((a, b) => a.at - b.at), when = line.map((x) => x.at), to = what === 'round' ? [...line].reverse() : line.map((x) => [this.rnd(), x] as const).sort((a, b) => a[0] - b[0]).map(([, x]) => x);
      to.forEach((x, i) => { x.at = when[i]; });
    }
    ev.push({ t: 'trick', what, who: u.id, at: at.map((x) => x.id) });
  }
  /** One blow of theirs. Dodging takes most of it off, and keeps your place. */
  private blow(u: Unit, id: SkillId, at: Unit[], guard: Guard | null, ev: Event[]): void {
    const s = SKILLS[id];
    this.dodging = guard === 'dodge';
    for (const t of at) if (t.hp > 0) {
      this.hurt(u, t, s.by === 'mag' ? u.mag : u.atk, s.power! * (guard ? 0.4 : 1), s.el, ev);
      if (s.shove && !guard && t.hp > 0) { this.back(t, SHOVE * s.shove); ev.push({ t: 'shove', who: t.id }); }
    }
    this.dodging = false;
  }
  /** It's missed, and whoever it was going for hits it back: as hard as how much of it (`share`) missed. All of it, and they go next. */
  private pushIn(t: Unit, foe: Unit, share: number, ev: Event[]): void {
    const s = SKILLS[t.fight];
    ev.push({ t: 'push', who: t.id, at: foe.id, all: share === 1 });
    this.hurt(t, foe, s.by === 'mag' ? t.mag : t.atk, (s.power ?? 1) * 0.7 * share, s.el, ev);
    if (share === 1) t.at = Math.min(...this.units.filter((x) => x.hp > 0).map((x) => x.at)) - 0.01;
  }

  private use(u: Unit, id: SkillId, at: Unit[], goes: number, ev: Event[]): void {
    const s = SKILLS[id], hits = id === u.fight ? 1 + goes : 1, more = id === u.fight ? 1 : 1 + goes * 0.6, well = this.well, pal = this.pal(u, id), knack = harder(pal ? 'both' : u.key, well), us = u.side === 'us';
    // Two of you: it's as good as the pair of you are, whatever each of you's good at
    const best = (x: Unit) => Math.max(x.atk, x.mag), hard = pal ? (best(u) + best(pal)) / 2 : s.by === 'mag' ? u.mag : u.atk, kind = pal ? hard : u.mag;
    if (s.turret) {
      u.turrets = Math.min(3, u.turrets + s.turret + goes);
      ev.push({ t: 'status', who: u.id, what: 'turret' });
    }
    for (const t of at) {
      if (s.dots) { t.dotted = true; ev.push({ t: 'dot', who: t.id }); }
      if (s.seals) this.seal(t, ev);
      if (s.scan) for (const w of t.weak) this.learn(t, w);
      if (s.scan) ev.push({ t: 'status', who: t.id, what: 'scan' });
      for (let i = 0; i < hits && us && s.power && t.hp > 0; i++) this.hurt(u, t, hard, s.power * more * knack, s.el, ev);
      if ((pal || u.key === 'rivet') && well >= 3 && s.power && t.hp > 0 && t.side === 'them' && !t.lost) this.loosen(t, ev);
      // CULL's got it dead in the middle, so everybody can see it. TOCK's made it as late as he is
      if (!pal && u.key === 'cull' && well >= 3 && s.power && t.hp > 0) { t.exposed = Math.max(t.exposed, 1); ev.push({ t: 'status', who: t.id, what: 'exposed' }); }
      if (!pal && u.key === 'tock' && well >= 3 && s.power && !s.shove && t.hp > 0 && !t.lost) { if (this.back(t, SHOVE * 0.3)) ev.push({ t: 'shove', who: t.id }); }
      if (s.shove && us && t.hp > 0 && !t.lost) { this.back(t, SHOVE * s.shove); ev.push({ t: 'shove', who: t.id }); }
      if (s.revive && t.hp <= 0) this.raise(t, Math.round(kind * (s.heal ?? 2) * more * (pal ? knack : 1)), ev);
      else if (s.heal) this.mend(t, Math.round(kind * s.heal * more * (pal ? knack : 1) * (0.95 + this.rnd() * 0.1)), ev);
      if (s.barrier) { t.barrier = Math.max(t.barrier, s.barrier + goes); ev.push({ t: 'status', who: t.id, what: 'barrier' }); }
      if (s.expose) { t.exposed = Math.max(t.exposed, s.expose + goes); ev.push({ t: 'status', who: t.id, what: 'exposed' }); }
      if (s.gives) { t.goes = Math.min(MAX_GOES, t.goes + s.gives); ev.push({ t: 'status', who: t.id, what: 'go' }); }
      if (s.hurry) ev.push({ t: 'status', who: t.id, what: 'hurry' });
    }
  }

  /** That's them finished. There's one less of you, till somebody comes on. */
  private seal(t: Unit, ev: Event[]): void {
    Object.assign(t, { dotted: false, waiting: false, turrets: 0, barrier: 0, exposed: 0, goes: 0 });
    this.units = this.units.filter((x) => x !== t); this.sealed.push(t);
    this.due--; this.stopped++; this.pace();
    ev.push({ t: 'sealed', who: t.id });
  }
  private learn(t: Unit, el: El): void {
    if (!t.known.includes(el)) t.known.push(el);
    if (t.side === 'them') {
      this.g.flags[`weak:${t.key}:${el}`] = true;
      for (const o of this.units) if (o.key === t.key && !o.known.includes(el)) o.known.push(el);
    }
  }

  private hurt(u: Unit, t: Unit, stat: number, power: number, el: El | undefined, ev: Event[], once = false): void {
    const weak = !!el && t.weak.includes(el), crit = u.side === 'us' && this.rnd() < 0.07, halved = t.waiting || t.barrier > 0;
    let n = ((stat * stat) / (stat + t.def)) * 1.25 * power * (0.92 + this.rnd() * 0.16);
    if (weak) n *= 1.4;
    if (crit) n *= 1.6;
    n *= u.pace ** 0.8;
    if (t.lost || t.exposed > 0) n *= 1.5;
    if (t.waiting) n *= 0.5;
    if (t.barrier > 0) { n *= 0.5; t.barrier--; }
    const dmg = Math.max(1, Math.round(n)), was = t.hp;
    t.hp = Math.max(t.side === 'them' && FOES[t.key as FoeId].yields ? 1 : 0, t.hp - dmg);
    if (u.side === 'us') this.patience = 0;
    ev.push({ t: 'hit', who: t.id, n: dmg, weak, crit, el, halved, dodged: this.dodging });
    if (weak) this.learn(t, el!);
    if (was === 1 && t.hp === 1) ev.push({ t: 'cant', who: t.id });
    if (!once && this.alive('us').length > 1) this.fill(t.side === 'us' ? 3 : weak ? 7 : 2);
    if (t.hp <= 0) {
      Object.assign(t, { goes: 0, waiting: false, barrier: 0, exposed: 0, turrets: 0, winding: null, lost: false });
      ev.push({ t: 'down', who: t.id });
      return;
    }
    if (weak && t.side === 'them' && !t.lost) this.loosen(t, ev, once);
    if (t.side === 'them' && FOES[t.key as FoeId].boss && was > t.maxHp / 2 && t.hp <= t.maxHp / 2) {
      t.spd *= 1.2;
      t.atk = Math.round(t.atk * 1.1);
      ev.push({ t: 'rage', who: t.id });
    }
    if (t.side === 'them') {
      const { seals, unseals } = FOES[t.key as FoeId], past = (k: number) => was > t.maxHp * k && t.hp <= t.maxHp * k;
      if (seals) this.due += seals.filter(past).length;
      // It can't keep hold of all of you
      if (unseals && past(unseals)) {
        this.due = 0; t.winding = null;
        for (const x of [...this.units, ...this.bench]) x.dotted = false;
        for (const x of this.sealed) { x.hp = Math.max(x.hp, Math.round(x.maxHp * 0.6)); x.goes = 1; }
        ev.push({ t: 'unsealed', who: this.sealed.map((x) => x.id) });
        this.bench.push(...this.sealed); this.sealed = []; this.g.once = 100;
      }
    }
    if (t.side === 'them') this.befriend(t, ev);
    // Never mind how far down it is: whoever's coming is coming
    if (this.rescue.length && t.side === 'them' && FOES[t.key as FoeId].boss && t.hp <= t.maxHp * (FOES[t.key as FoeId].helpAt ?? 0.5)) {
      for (const [i, id] of this.rescue.entries()) {
        join(this.g, id);
        const x = this.hero(id);
        x.at = this.now + 0.01 * (i + 1); x.goes = 1;
        const bench = this.units.filter((y) => y.side === 'us').length >= FRONT;
        (bench ? this.bench : this.units).push(x);
        ev.push({ t: 'join', who: id, bench });
      }
      this.rescue = [];
      this.g.once = 100;
    }
  }
  private friends = 0;
  /** Everybody else's go. It takes a bit off, but it never finishes it: that's for you to do. */
  private befriend(t: Unit, ev: Event[]): void {
    const all = FOES[t.key as FoeId].friends ?? [];
    for (let f = all[this.friends]; f && t.hp <= t.maxHp * f.at; f = all[this.friends]) {
      this.friends++;
      const us = this.alive('us'), e: Extract<Event, { t: 'friend' }> = { t: 'friend', f, at: t.id, on: us.map((u) => u.id), n: 0, done: false };
      if (f.does === 'hit') { e.n = Math.min(t.hp - 1, Math.round(t.maxHp * 0.045)); t.hp -= e.n; }
      ev.push(e);
      // (Nobody's left out, wherever they are in the queue, and whether they're up or not)
      if (f.does === 'mend') {
        for (const u of this.units) if (u.side === 'us') { if (u.hp <= 0) this.raise(u, Math.round(u.maxHp * 0.5), ev); else this.mend(u, Math.round(u.maxHp * 0.5), ev); }
        // (Whoever's sat out gets some as well. You don't see that)
        for (const u of this.bench) u.hp = Math.min(u.maxHp, Math.max(0, u.hp) + Math.round(u.maxHp * 0.5));
      }
      if (f.does === 'en') for (const u of us) { const n = Math.min(Math.round(u.maxEn * 0.5), u.maxEn - u.en); u.en += n; if (n) ev.push({ t: 'en', who: u.id, n }); }
      if (f.does === 'go') for (const u of us) { u.goes = Math.min(MAX_GOES, u.goes + 1); ev.push({ t: 'status', who: u.id, what: 'go' }); }
      if (f.does === 'guard') for (const u of us) { u.barrier = Math.max(u.barrier, 2); ev.push({ t: 'status', who: u.id, what: 'barrier' }); }
      if (f.does === 'grip' && !t.lost) { t.grip = 1; this.loosen(t, ev, true); }
    }
  }
  /** One less GRIP, and back a bit. None left, and it's lost its place. */
  private loosen(t: Unit, ev: Event[], once = false): void {
    t.grip--;
    this.back(t, SHOVE);
    if (t.grip > 0) { ev.push({ t: 'shove', who: t.id }); return; }
    t.lost = true; this.hushed = 0;
    t.winding = null;
    t.at += delay(t) * 0.8;
    if (!once) this.fill(12);
    ev.push({ t: 'lost', who: t.id });
  }
  private fill(n: number): void { this.g.once = Math.min(100, this.g.once + n); }
  private mend(t: Unit, n: number, ev: Event[]): void {
    if (t.hp <= 0) return;
    const got = Math.min(n, t.maxHp - t.hp);
    t.hp += got;
    ev.push({ t: 'heal', who: t.id, n: got });
  }
  private raise(t: Unit, hp: number, ev: Event[]): void {
    if (t.hp > 0) return;
    t.hp = Math.min(t.maxHp, hp);
    t.at = this.now + delay(t) * 0.7;
    ev.push({ t: 'up', who: t.id }, { t: 'heal', who: t.id, n: t.hp });
  }
  private pick<T>(of: T[]): T | undefined { return of[Math.floor(this.rnd() * of.length)]; }

  /** What a foe does with its turn. */
  think(u: Unit): Command {
    const us = this.alive('us'), d = FOES[u.key as FoeId];
    // It'll go for whoever's looking worst, some of the time
    const at = this.rnd() < 0.25 ? us.reduce((a, b) => (b.hp / b.maxHp < a.hp / a.maxHp ? b : a)) : this.pick(us)!;
    if (this.only) return { do: 'skill', skill: this.only, at: (us.find((x) => x.key !== 'ultraguy') ?? at).id, goes: 0 };
    // Finishing somebody off. The first one, there's no telling. After that there's a dot over them, and a go to do something about it
    const who = u.winding === 'stops' ? this.units.find((x) => x.dotted && x.hp > 0) : us.find((x) => x.dotted) ?? this.pick(us.filter((x) => x.key !== 'ultraguy'));
    if (u.winding === 'stops') return { do: 'skill', skill: 'stops', at: who?.id ?? u.id, goes: 0 };
    if (this.due > 0 && who) return { do: 'skill', skill: this.stopped ? 'dotsyou' : 'stops', at: who.id, goes: 0 };
    if (d.off && u.turns >= d.off) return { do: 'off' };
    if (u.winding) return { do: 'skill', skill: u.winding, at: at.id, goes: 0 };
    const moves = (d.later && u.hp <= u.maxHp / 2 ? d.later : d.moves).filter(([s]) => !(s === 'tuck' && u.barrier > 0) && !(s === 'root' && u.hp > u.maxHp * 0.7) && !(SKILLS[s].winds && u.turns < 2) && !(SKILLS[s].trick && (u.turns < 1 || u.turns - u.tricked < 3)));
    let r = this.rnd() * moves.reduce((n, [, w]) => n + w, 0);
    const skill = moves.find(([, w]) => (r -= w) <= 0)?.[0] ?? u.fight;
    return { do: 'skill', skill, at: SKILLS[skill].aim === 'self' ? u.id : at.id, goes: 0 };
  }

  /** Once it's over: puts everybody's life back in the game, and what you've won. */
  finish(): { xp: number; bolts: number; found: ItemId[] } {
    meet(this.g, this.foes, this.over === 'won');
    for (const m of this.g.party) { const u = this.unit(m.id); m.hp = Math.max(1, u.hp); m.en = u.en; }
    if (this.over !== 'won') return { xp: 0, bolts: 0, found: [] };
    const ds = this.foes.map((k) => tough(this.g, k));
    return { xp: ds.reduce((n, d) => n + d.xp, 0), bolts: Math.round(ds.reduce((n, d) => n + d.bolts, 0) * PAY(Math.max(...this.foes.map((k) => AT[k])))), found: ds.flatMap((d) => (d.drop && this.rnd() < d.drop[1] * POCKETS ? [d.drop[0]] : [])) };
  }
}
