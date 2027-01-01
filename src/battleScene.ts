// A battle, acted out. src/game/battle.ts decides what happens; this is what it looks like, and where you say what to do.
import * as THREE from 'three';
import type { Sheet } from './art/pix';
import { Battle, type Command, type Event, type Unit } from './game/battle';
import { EL_INFO, FOES, HEROES, ITEMS, ITEM_IDS, SKILLS, type El, type FoeId, type HeroId, type Look, type SkillId } from './game/data';
import { getMap } from './game/maps';
import { FRONT, count, gain, type Game } from './game/party';
import { KNACK, LEAD, landings, type Guard, type Timing } from './game/timing';
import { by, listen } from './input';
import { KEY, key } from './ui/keys';
import { hush, bwee, noise as sound, play, type Noise } from './sound';
import { rumble } from './rumble';
import { DUETS, SOLOS, type Stagehand } from './duets';
import { shaky, soft, walkovers } from './prefs';
import { BOSSES, arrives, falls, offstage } from './bosses';
import { WALLOPS } from './wallop';
import { Fx } from './render/fx';
import { Sprite } from './render/sprite';
import { World } from './render/world';
import { blows, both, clearRings, drawRings, frame, guard, helped, hold, late, line, post, tune } from './ui/knack';
import { anyKey, moment, choose, el, face, say, sleep as nap, type Line, type Option } from './ui/ui';

const PITCH = 0.4, DIST = 25, MID = new THREE.Vector3(22, 0.1, 12);
const ICON: Record<El, string> = { shot: '•', clang: '⚒', spark: '⚡', fire: '♨', frost: '❄', cut: '✂' };
// In the menu, a thing's gone through over and over, till you look at another. Whatever was half way through then just never gets to
// the next bit; and it's only heard the once.
let turn = 0, loud = 1;
const sleep = (ms: number): Promise<void> => { const mine = turn; return new Promise((done) => { void nap(ms).then(() => { if (mine === turn) done(); }); }); };
const noise = (n: Noise, rate = 1, vol = 1): void => { if (loud) sound(n, rate, vol * loud); };
const V = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z);
/** Whose arrival they've sat through already. */
const met = new Set<string>();
/** How the last one went, so it isn't the same again. */
let lately: (typeof WALLOPS)[number] | null = null;
interface Actor { u: Unit; s: Sprite; home: THREE.Vector3; hp: number; en: number; pose: string | null; tag?: HTMLElement; row?: HTMLElement; k: number; gone: boolean; fly: boolean; slot: number; lift?: number; /** What it was doing the last time anybody looked, since when, and when it last stopped having a go. */ was?: string | null; since?: number; over?: number; fell?: number; /** Drawing back, nought to one; and less than nought's going for it. */ wind?: number; spin?: number; small?: number }

/** What it says, the first time, on whatever you're holding. */
const teach = (what: string): readonly Line[] => {
  const thumb = by() === 'touch', press = thumb ? 'Tap anywhere' : `Press ${KEY.ok}`;
  return ({
    duo: [['', 'Two of you can do something together now. It’s under TOGETHER, and there’s different ones for different pairs of you.'], ['', 'It costs both of you EN, and whoever’s helping has to wait a bit longer for their next go.']],
    both: [['', 'One ring round you. One ring round whoever’s helping. Then one more, for the pair of you.'], ['', `${press} each time one shuts. Get all three, and it knocks off one more bit of GRIP.`]],
    swap: [['', 'There’s more than four of you now, and four’s as many as get to go at once. Whoever’s left over is sat out, ready.'], ['', 'SWAP brings one of them on, and they have the go instead. It doesn’t cost anything. ULTRAGUY can’t: he’s always in it.'], ['', '(LINE-UP, in the menu, is who starts.)']],
    steals: [['', 'It’s had somebody’s go. It just TOOK it. They were about to use that.'], ['', 'Get out of the way when it tries that, and you keep it.']],
    shuffles: [['', 'That’s the queue all over the floor. It’s been picked up again, but not in the right order. Have a look along the top before you do anything.'], ['', 'Get out of the way next time, and it stays put.']],
    round: [['', 'The queue’s going the other way. Whoever was next is last, and whoever was last is next.'], ['', 'It only does it if it catches you. Get out of the way, and it keeps going the way it was.']],
    hides: [['', 'It was right on the tip of your tongue. What’s it called? The one with the... you know. The THING.'], ['', 'It’s all still there, in the same order it always was. It’ll come back to you in a few goes; or sooner, if it LOSES ITS PLACE.']],
    takes: [['', 'It’s taken all the GOES you’d saved up. It’s put them in a drawer. There’s a form.'], ['', 'Spend them before it asks for them, or get out of the way.']],
    dot: [['', 'There’s a full stop hanging over somebody. Next time it goes, that’s them finished.'], ['', 'SWAP them off before it does, and it’ll land on nobody. Or make it LOSE ITS PLACE, and it’ll have to start again.']],
    guard: [['', 'It’s about to have its go. There’s a ring closing in on you.'], ['', `${press} just before it shuts, and you’re out of the way. Mostly.`], ['', `${press} right as it shuts, and you PUSH IN: it misses, you hit it back, and it’s your go next.`]],
    ultraguy: [['', `${thumb ? 'Put a thumb down, anywhere, and hold it.' : `Hold ${KEY.ok} down.`} Let go as the ring shuts, and it’s a better shot.`], ['', 'Miss it, and it’s an ordinary shot. There’s nothing wrong with an ordinary shot. (TIMING, in the menu, if you’d like it easier.)']],
    pip: [['pip', 'bwee, bwee, bwee.'], ['', `PIP says it. Then you say it back: ${thumb ? 'tap' : KEY.ok}, three times, with the same gaps.`]],
    rivet: [['rivet', 'Three good ones with the hammer, love. Each a bit sooner than the last.'], ['', `${press} each time the ring shuts. Get all three, and it knocks off one more bit of GRIP.`]],
    cull: [['cull', 'I LINE THEM UP. THEY WILL NOT KEEP STILL. IT MAY BE ME THAT WILL NOT KEEP STILL.'], ['', `The frame swings across them, and back, and across. ${press} when it’s dead on. In the middle, everybody can see what it’s doing: it takes half as much again for a turn.`]],
    tock: [['tock', 'I’m a bit... it’ll be along. Only it’s a bit...'], ['', `His ring stops half way. It’s late. Wait for it. ${press} when it does get there, and whoever it hits is as late as he is.`]],
    dash: [['dash', 'Right— flap’s up— anything you’ve got— go go go—'], ['', `${thumb ? 'Tap' : `Press ${KEY.ok}`}, over and over, as fast as you like. Every one’s a letter through the box, and it comes down after a second and a half.`]],
    stile: [['stile', 'Tickets, please! Ooh, I’ve always wanted to say that and MEAN it!'], ['', `They come along in a line. ${press} as each one with a ticket gets to the gate. If they haven’t got one, leave it, and they’ll go by.`]],
  } as Record<string, readonly Line[]>)[what];
};

export class BattleScene {
  readonly world: World;
  readonly cam = new THREE.PerspectiveCamera(27, 1, 1, 90);
  b: Battle;
  readonly fx: Fx;
  private readonly actors = new Map<string, Actor>();
  private readonly hud: HTMLElement[] = [];
  private readonly queue: HTMLElement;
  private readonly party: HTMLElement;
  private readonly look = MID.clone();
  private aim = MID.clone();
  private zoom = 1;
  private zoomTo = 1;
  /** Round to one side, and leaning over. Only for the big ones. */
  private brisk = 5;
  private round = [0, 0]; private roundTo = [0, 0];
  private t = 0;
  private goes = 0;
  private now: SkillId | null = null;
  private up: string | null = null;
  private pointing: string[] = [];
  /** When somebody last pushed in. */
  private barged = -1e9;
  /** Who's stood where, of the four of you. */
  private readonly slots: (string | null)[] = [null, null, null, null];
  private wide: number;
  private readonly pics = new Map<string, HTMLCanvasElement>();

  private readonly gauge: HTMLElement;

  /** `lines`: what's said, at the `start`, at `half` way, when somebody turns up to help (`join`), and at the `end`. */
  constructor(readonly g: Game, private foes: readonly FoeId[], where: string, private art: (id: string) => Sheet, private o: { rescue?: readonly HeroId[]; lines?: Record<string, readonly Line[]>; /** It's only for show, in here. */ show?: HTMLElement; /** It's only something you bumped into, so it needn't be a fight if it isn't going to be one. */ bump?: boolean } = {}) {
    this.world = new World(getMap(`arena_${where}`), 1 / Math.cos(PITCH));
    // Stood further back than when you're walking about, so the mist is too
    Object.assign(this.world.scene.fog!, { near: 27, far: 54 });
    this.fx = new Fx(this.world.scene); this.fx.quiet = !!o.show;
    this.b = new Battle(g, foes, g.bag, Math.random, o.rescue ?? []);
    this.wide = Math.min(FRONT, g.party.length + (o.rescue ?? []).filter((id) => !g.party.some((m) => m.id === id)).length);
    for (const u of this.b.units) this.enter(u);
    this.hud.push((this.queue = el('queue')), (this.party = el('win party')));
    this.gauge = el('once', '', this.party);
    this.rows();
    this.sync();
    if (o.show) for (const h of this.hud) h.remove();
  }
  // Only for show ---------------------------------------------------------------------------------------------------------------
  /** Somebody else's go at it. */
  recast(g: Game): void {
    turn++;
    for (const a of this.actors.values()) { a.gone = true; a.s.dispose(); a.tag?.remove(); }
    this.actors.clear(); this.slots.fill(null);
    this.b = new Battle(g, this.foes, g.bag); this.wide = Math.min(FRONT, g.party.length);
    for (const u of this.b.units) this.enter(u).tag?.remove();
  }
  /** Goes through it, again and again. (Nothing: they stop where they are) */
  async rehearse(id: SkillId | null): Promise<void> {
    turn++; loud = id ? 0.7 : 1;
    this.o.show!.querySelectorAll('.num').forEach((n) => n.remove());
    const us = this.b.units.filter((u) => u.side === 'us'), them = this.b.units.filter((u) => u.side === 'them'), me = us[0], pal = us[1] ?? me, s = id && SKILLS[id];
    // Stuffed with straw. It can take it
    for (const u of them) Object.assign(u, { maxHp: 1e6, weak: [], known: [], maxGrip: 9, def: me.def });
    const set = () => {
      for (const u of this.b.units) Object.assign(u, { hp: u.side === 'us' && s && s.heal ? Math.ceil(u.maxHp * 0.4) : u.maxHp, en: u.maxEn, grip: u.maxGrip, goes: 0, barrier: 0, exposed: 0, turrets: 0, budged: 0, known: [], lost: false, waiting: false });
      if (s && (s.aim === 'fallen' || s.aim === 'party') && pal !== me) pal.hp = 0;
      for (const a of this.actors.values()) { Object.assign(a, { hp: a.u.hp, en: a.u.en, pose: null, wind: 0, lift: 0 }); a.s.pos.copy(a.home); a.s.mesh.scale.x = Math.abs(a.s.mesh.scale.x); }
      for (const a of this.actors.values()) a.s.root.visible = true;
      this.aim = MID.clone(); this.zoomTo = 1; this.roundTo = [0, 0];
    };
    set();
    if (!id || !s) return;
    const at = s.aim === 'foe' || s.aim === 'foes' ? them[1].id : s.aim === 'self' ? me.id : pal.id;
    for (;;) {
      await sleep(450);
      await this.act(this.b.act(me, { do: 'skill', skill: id, at, goes: 0 }));
      loud = 0;
      await sleep(1300);
      set();
    }
  }
  /** The bit of the picture with everybody in it, however close in it's gone. */
  crop(): { x: number; y: number; w: number; h: number } {
    const box = this.o.show!, a = this.screen(V(16, 0.1, 12)), b = this.screen(V(28, 0.1, 12)), w = ((b[0] - a[0]) / 12) * this.zoom * 12.4, h = (w * box.clientHeight) / Math.max(1, box.clientWidth);
    return { x: (innerWidth - w) / 2, y: innerHeight / 2 - h * 0.62, w, h };
  }
  /** Where they stand: us down the right, in the order we joined, and them wherever there's room. */
  private enter(u: Unit, slot = this.slots.indexOf(null)): Actor {
    const s = new Sprite(this.art(u.key), this.world.stand), us = u.side === 'us', d = us ? null : FOES[u.key as FoeId], n = this.foes.length;
    if (us) this.slots[slot] = u.id;
    const spots: Record<number, [number, number][]> = { 1: [[17.8, 11.6]], 2: [[15.8, 10.4], [18.6, 12.8]], 3: [[19.8, 9.2], [14.8, 10.6], [18, 12.8]] };
    // (For show, whoever it's about stands at the front, and everybody's a bit closer in)
    const [x, z] = this.o.show ? (us ? [[24.1, 12.9], [25.8, 11.2], [26.3, 14.1]][slot] : [[17.1, 11], [19, 12.9]][+u.id.slice(3)]) : us ? (this.wide === 1 ? [25.6, 12] : [24.2 + slot * 1.75, 10.6 + slot * 1.15]) : d!.boss && n === 1 ? [16.9, 11.2] : spots[n][+u.id.slice(3)];
    if (d?.size) s.size(d.size);
    s.fx.uRim.value.set(this.world.rim);
    s.set('idle0', us); s.pos.set(x, 0, z);
    this.world.scene.add(s.root);
    const a: Actor = { u, s, home: V(x, 0, z), hp: u.hp, en: u.en, pose: null, k: Math.random() * 9, gone: false, fly: !!d?.flies, slot };
    if (!us) this.hud.push((a.tag = el('tag')));
    this.actors.set(u.id, a);
    this.pics.set(u.key, face(this.art(u.key), us ? 's0' : 'idle0', !us));
    return a;
  }
  private rows(): void { for (const id of this.slots) { const a = id && this.actors.get(id); if (a) { a.row?.remove(); a.row = el('row', '', this.party); } } }
  /** Off they go. */
  private leave(a: Actor): void { a.gone = true; a.row?.remove(); a.s.dispose(); this.actors.delete(a.u.id); this.slots[a.slot] = null; }

  // Showing how things are ------------------------------------------------------------------------------------------------
  private sync(plan?: Parameters<Battle['order']>[1]): void {
    if (this.o.show) return;
    for (const a of this.actors.values()) {
      const { u } = a;
      if (a.row) {
        a.row.className = `row${this.up === u.id ? ' up' : ''}${a.hp <= 0 ? ' out' : a.hp < u.maxHp * 0.3 ? ' low' : ''}${this.pointing.includes(u.id) ? ' aim' : ''}`;
        const bar = (n: number, m: number, k: string, c = '') => `<div class="bar ${c}"><span><small>${k}</small>${n}</span><i><u style="width:${(100 * n) / m}%"></u></i></div>`;
        const use = this.up === u.id ? this.goes : 0;
        a.row.innerHTML = `<b>${u.name}${u.dotted ? '<i class="dot"></i>' : ''}</b>${bar(a.hp, u.maxHp, 'HP')}${bar(a.en, u.maxEn, 'EN', 'en')}<div class="goes">${[0, 1, 2].map((n) => `<u class="${n < use ? 'use' : n < u.goes ? 'on' : ''}"></u>`).join('')}</div>`;
      }
      if (a.tag) {
        a.tag.style.display = a.gone ? 'none' : '';
        a.tag.className = `tag${u.lost ? ' lost' : ''}${this.pointing.includes(u.id) ? ' aim' : ''}`;
        a.tag.innerHTML = `${this.leaving(u) ? `<div class="wind">${this.leaving(u)}</div>` : u.winding ? `<div class="wind">WINDING UP...</div>` : u.exposed ? '<div class="wind">SEEN</div>' : ''}<div>${u.name}</div><div class="grip">${u.lost ? 'LOST ITS PLACE' : '◆'.repeat(u.grip) + '◇'.repeat(u.maxGrip - u.grip)}</div><div class="els">${u.weak.map((w) => (u.known.includes(w) ? `<i style="color:${EL_INFO[w].colour};border-color:${EL_INFO[w].colour}">${ICON[w]}</i>` : '<i>?</i>')).join('')}</div>`;
      }
    }
    const full = this.g.once >= 100, n = this.b.alive('us').filter((u) => this.actors.has(u.id)).length;
    this.gauge.style.display = this.g.party.length > 1 ? '' : 'none';
    this.gauge.className = `once${full ? ' brim' : ''}`;
    this.gauge.innerHTML = `${n > 2 ? 'ALL AT ONCE' : 'BOTH AT ONCE'}<i><u style="width:${this.g.once}%"></u></i>`;
    this.queue.replaceChildren();
    if (this.b.over) return;
    const lab = document.createElement('div'); lab.className = 'lab'; lab.textContent = 'QUEUE';
    this.queue.append(lab);
    for (const id of this.b.order(9, plan)) {
      if (!this.actors.has(id)) continue; // On their way
      const u = this.b.unit(id), q = el(`q ${u.side}${this.pointing.includes(id) ? ' aim' : ''}`, '', this.queue), pic = this.pics.get(u.key)!, c = pic.cloneNode() as HTMLCanvasElement, m = /[ABC]$/.exec(u.side === 'them' && u.name.match(/ [ABC]$/) ? u.name : '');
      c.getContext('2d')!.drawImage(pic, 0, 0);
      q.append(c);
      const since = performance.now() - this.barged;
      if (since < 600) { const n = this.queue.querySelectorAll('.q').length; q.classList.add(n === 1 ? 'barge' : 'budge'); q.style.animationDelay = `${(n - 1) * 25 - since}ms`; }
      if (m) { const e = document.createElement('em'); e.textContent = m[0]; q.append(e); }
    }
  }
  /** If it's not stopping. */
  private leaving(u: Unit): string { const { off } = FOES[u.key as FoeId], n = (off ?? 0) - u.turns; return !off ? '' : n > 1 ? `OFF IN ${n}` : n ? 'NEARLY OFF' : 'JUST GOING'; }
  private screen(p: THREE.Vector3): [number, number] { const v = p.clone().project(this.cam); return [(v.x * 0.5 + 0.5) * innerWidth, (0.5 - v.y * 0.5) * innerHeight]; }
  private pop(a: Actor, text: string, cls: string): void {
    const [x, y] = this.screen(a.s.pos.clone().add(V(0, a.s.height * 0.62 + a.s.mesh.position.y, 0))), { show } = this.o, n = el(`num ${cls}`, text, show);
    if (show) { const c = this.crop(); n.style.left = `${((x - c.x) / c.w) * 100}%`; n.style.top = `${((y - c.y) / c.h) * 100}%`; } else {
      // However tall they are, it's got to be somewhere you can see it: under the queue (it hops up by a bit more than its own height), and not off the sides
      const w = n.offsetWidth / 2 + 8, h = n.offsetHeight, top = this.queue.getBoundingClientRect().bottom + h * 1.35 + 6;
      n.style.left = `${Math.max(w, Math.min(innerWidth - w, x + (Math.random() * 2 - 1) * 16))}px`; n.style.top = `${Math.max(top + Math.random() * 8, Math.min(innerHeight - h, y + (Math.random() * 2 - 1) * 8))}px`;
    }
    setTimeout(() => n.remove(), 900);
  }

  /** Which picture of them it is, this minute. A pose is what they're up to; this is how far through it they've got. */
  private frame(a: Actor, out: boolean, still: string): string {
    const has = (f: string) => f in a.s.sheet.names, t = this.t;
    if (a.pose !== a.was) { if (a.was === 'attack' && !a.pose) a.over = t; a.was = a.pose; a.since = t; }
    a.fell = out ? a.fell ?? t : undefined;
    const k = t - (a.since ?? 0), turnabout = (f: string, n: number) => (Math.floor(k * n) % 2 && has(`${f}2`) ? `${f}2` : f);
    const f = out ? (t - a.fell! < 0.16 ? 'hurt' : 'down') : a.pose === 'attack' ? (k < 0.1 ? 'swing' : 'attack') : a.pose === 'cast' ? turnabout('cast', 7) : a.pose === 'win' ? turnabout('win', 3.4) : a.pose ?? (t - (a.over ?? -9) < 0.18 ? 'after' : still);
    return has(f) ? f : ({ swing: 'attack', cast: 'wind', win: 'attack', wait: 'idle0', after: 'idle0', wind: 'idle1' } as Record<string, string>)[f] ?? 'idle0';
  }

  update(dt: number): void {
    this.t += dt;
    for (const a of this.actors.values()) {
      if (a.gone) continue;
      const u = a.u, us = u.side === 'us', out = us && a.hp <= 0, beat = Math.floor(this.t * (u.lost ? 1.2 : 2.6) + a.k) % 2;
      a.s.set(this.frame(a, out, us && (u.waiting || a.hp < u.maxHp * 0.25) ? 'wait' : `idle${beat}`), us);
      a.s.mesh.position.y = a.fly ? 1 + Math.sin(this.t * 2.6 + a.k) * 0.14 : u.key === 'pip' && !out ? 0.6 + Math.sin(this.t * 3) * 0.08 : u.key === 'cull' && !out ? 0.12 : 0;
      if (a.lift) a.s.mesh.position.y += a.lift;
      const w = a.wind ?? 0;
      a.s.mesh.rotation.z = (u.lost ? Math.sin(this.t * 3) * 0.05 : 0) + w * 0.13 + (w > 0.3 ? Math.sin(this.t * 60) * 0.014 * w : 0) + (a.spin ?? 0);
      const far = a.small ?? 1; a.s.root.scale.set((1 + w * 0.09) * far, (1 - w * 0.12) * far, 1);
      const f = a.s.fx.uFlash.value;
      if (f.w > 0 && !this.pointing.includes(u.id)) f.w = Math.max(0, f.w - dt * 4.5); else if (this.pointing.includes(u.id)) a.s.flash('#ffffff', 0.14 + 0.12 * Math.sin(this.t * 9));
    }
    this.fx.update(dt);
    const e = 1 - Math.exp(-dt * this.brisk), sh = this.fx.shake * this.fx.shake * 0.9 * shaky();
    this.look.lerp(this.aim, e); this.zoom += (this.zoomTo - this.zoom) * e; this.round = this.round.map((r, i) => r + (this.roundTo[i] - r) * e);
    const d = DIST * this.zoom * Math.max(1, Math.min(1.7, 1.6 / this.cam.aspect)), jx = (Math.random() - 0.5) * sh, jy = (Math.random() - 0.5) * sh, drift = Math.sin(this.t * 0.25) * 0.35;
    const [yaw, roll] = this.round, out = Math.cos(PITCH) * d;
    this.cam.position.set(this.look.x + drift + jx + Math.sin(yaw) * out, this.look.y + Math.sin(PITCH) * d + jy, this.look.z + Math.cos(yaw) * out);
    this.cam.lookAt(this.look.x + jx, this.look.y + jy, this.look.z);
    if (roll) this.cam.rotateZ(roll);
    this.cam.updateMatrixWorld();
    this.world.update(dt, V(22, 0, 12), this.cam);
    drawRings();
    for (const a of this.actors.values()) if (a.tag && !a.gone) { const [x, y] = this.screen(a.s.pos.clone().add(V(0, 0, 0.35))); a.tag.style.left = `${x}px`; a.tag.style.top = `${y}px`; }
  }
  get focus(): number { return DIST * this.zoom * Math.max(1, Math.min(1.7, 1.6 / this.cam.aspect)); }

  private async talk(when: string): Promise<void> { const l = this.o.lines?.[when]; if (!l) return; this.party.style.visibility = 'hidden'; await say(l); this.party.style.visibility = ''; }

  /** Somebody comes on from the side, says what they've come to say, has their go, and gets out of the way. */
  private async friend(e: Extract<Event, { t: 'friend' }>): Promise<void> {
    const { f } = e, sheet = this.art(f.who), s = new Sprite(sheet, this.world.stand), foe = this.actors.get(e.at)!, folk = 'e0' in sheet.names, frame = (n: number) => s.set(folk ? `e${n % 4}` : n % 2 ? 'attack' : 'idle0', true), here = V(21.6, 0, 13.6), warm = '#ffd86a';
    s.fx.uRim.value.set(this.world.rim); if (f.who === 'guy') s.size(1.25); else if (f.who === 'seal') s.size(0.8);
    this.world.scene.add(s.root); frame(0); s.pos.set(33, 0, 13.6);
    const go = async (to: THREE.Vector3, ms: number, hop = 0) => { const a = s.pos.clone(), t0 = performance.now(); for (;;) { const k = Math.min(1, (performance.now() - t0) / ms); s.pos.lerpVectors(a, to, k); s.mesh.position.y = Math.abs(Math.sin(k * Math.PI * (hop ? 1 : ms / 170))) * (hop || 0.14); frame(Math.floor((k * ms) / 110)); if (k >= 1) break; await sleep(14); } s.mesh.position.y = 0; frame(0); };
    for (const a of this.actors.values()) if (a.u.side === 'us' && a.hp > 0) a.pose = 'win';
    noise('bell', 1.2, 0.8); this.aim = MID.clone().lerp(here, 0.5); this.zoomTo = 0.8;
    await go(here, 620); this.fx.ring(here, warm, 2.2);
    this.banner(`${f.name}: “${f.say}”`, 2500); await sleep(1500);
    this.aim = MID.clone(); this.zoomTo = 1;
    const us = e.on.map((id) => this.actors.get(id)).filter((a): a is Actor => !!a);
    if (f.does === 'hit' || f.does === 'grip') {
      await go(foe.home.clone().add(V(2.4, 0, 0.4)), 380, f.who === 'guy' ? 5 : 2.4);
      noise('explode', 1.1); this.fx.shake = 1; this.fx.flash(this.mid(foe), '#ffffff', 130); this.fx.burst(this.mid(foe), [warm, '#ffffff', '#ff9a40'], { n: 60, speed: 8 }); foe.s.flash('#ffffff', 1); foe.pose = 'hurt';
      if (e.n) { foe.hp = Math.max(1, foe.hp - e.n); this.pop(foe, `${e.n}`, 'crit'); } else this.pop(foe, 'SHIFT!', 'crit');
      await sleep(520); foe.pose = null;
    } else {
      noise(f.does === 'go' ? 'checkpoint' : 'powerUp', 1.1);
      for (const a of us) { this.fx.ring(a.home, warm, 2); this.fx.burst(this.mid(a), [warm, '#fff0a0', '#ffffff'], { n: 22, up: 2.6, speed: 2, g: -1 }); a.s.flash(warm, 0.7); await sleep(70); }
      if (f.does === 'guard') for (const a of us) this.pop(a, 'FOUND', 'word');
      await sleep(260);
    }
    this.sync();
    for (const a of this.actors.values()) if (a.pose === 'win') a.pose = null;
    void go(V(34, 0, 14.4), 620).then(() => s.dispose());
    await sleep(260);
  }

  // The fight -----------------------------------------------------------------------------------------------------------------
  async fight(): Promise<'won' | 'lost' | 'fled'> {
    if (this.o.bump && walkovers.is() === 'DO THEMSELVES' && this.b.walkover) return this.wallop();
    const names = [...new Set([...this.b.alive('them')].map((u) => u.name.replace(/ [ABC]$/, '')))];
    const big = [...this.actors.values()].filter((a) => a.u.side === 'them' && FOES[a.u.key as FoeId].boss && BOSSES[a.u.key as FoeId]);
    if (big.length) { await this.entrance(big, names); } else {
    await sleep(500);
    this.banner(`${names.join(' and ')} ${this.b.alive('them').length > 1 ? 'want' : 'wants'} a go!`, 1300);
    // (Whoever's got something to say for themselves says it)
    await sleep(1100);
    }
    if (this.b.alive('them').some((u) => FOES[u.key as FoeId].off)) { noise('perfect', 1.2, 0.7); this.banner('You hardly ever see one of those! It won’t stop long.', 2100); await sleep(1900); }
    await this.talk('start');
    while (!this.b.over) {
      const nx = this.b.next(), { events } = nx;
      let { unit } = nx;
      this.up = unit.id; this.goes = 0;
      this.sync();
      if (events.length) await this.act(events);
      if (unit.side === 'us' && this.b.ready.length && helped() !== 'auto') await this.teach('swap');
      let c = unit.side === 'us' ? await this.command(unit) : (await sleep(260), this.b.think(unit));
      // Whoever's come on has the go
      if (c.do === 'swap' && c.out === unit.id) { const { who } = c; await this.act(this.b.act(unit, c)); unit = this.b.unit(who); this.up = who; this.goes = 0; this.sync(); c = await this.command(unit); }
      if (unit.side === 'them' && this.b.timed && c.do === 'skill' && SKILLS[c.skill].power) await this.act(await this.incoming(unit, c), true);
      else { if (c.do === 'skill' && (SKILLS[c.skill].duo || SOLOS[c.skill])) bwee(unit.key, 'big'); const { done, ...how } = await this.time(unit, c); if (how.well === 3 && helped() !== 'auto') count(this.g, 'spot'); if (c.do === 'wait') count(this.g, 'wait'); if (c.do === 'once') count(this.g, 'once'); await this.act(this.b.act(unit, c, how), done); }
      this.up = null; this.goes = 0;
      while (this.b.short && !this.b.fled) await this.act(this.b.bring(await this.pickNext()));
    }
    this.pointing = [];
    this.sync();
    this.queue.style.display = 'none';
    const over = this.b.over;
    if (over === 'won') { await this.talk('end'); await this.won(); } else { this.b.finish(); if (over === 'fled' && !this.b.away) count(this.g, 'fled'); if (over === 'lost') { count(this.g, 'lost'); hush(0.6); noise('lost'); this.banner('EVERYBODY’S HAD THEIR LAST GO', 2200); await sleep(2300); } }
    return over;
  }
  /** It isn't going to be one. Nobody has to press anything. */
  private async wallop(): Promise<'won'> {
    const A = (side: 'us' | 'them') => this.b.alive(side).map((u) => this.actors.get(u.id)!), us = A('us'), them = A('them'), all = WALLOPS.filter((w) => w !== lately && !(w.flickers && soft())), how = (lately = all[Math.floor(Math.random() * all.length)]);
    this.bars(true); await sleep(260);
    this.banner(how.name, 1300); bwee(us[Math.floor(Math.random() * us.length)].u.key, 'big');
    await sleep(380);
    const n = new Map(this.b.flatten().map((x) => [x.who, x.n]));
    await how.do(this.hand(), us, them, (t) => { const a = t as Actor; a.hp = 0; a.s.flash('#ffffff', 0.9); this.pop(a, `${n.get(a.u.id)}`, 'crit'); });
    for (const a of them) { a.gone = true; a.s.root.visible = false; }
    this.bars(false); this.queue.style.display = 'none'; this.sync();
    count(this.g, 'walk');
    await this.won(true);
    return 'won';
  }
  private banner(text: string, ms = 1000): void { if (this.o.show) return; for (const o of document.querySelectorAll('.banner')) o.remove(); const w = el('win banner'); w.textContent = text; setTimeout(() => w.remove(), ms); }

  // Timing --------------------------------------------------------------------------------------------------------------------------
  /** The first time there's a knack to something, it says what it is. (And goes easier on you.) */
  private async teach(what: string): Promise<number> {
    const k = `taught:${what}`;
    if (this.g.flags[k] || helped() === 'auto') return 1;
    this.g.flags[k] = true;
    this.party.style.visibility = 'hidden'; await say(teach(what)); this.party.style.visibility = '';
    await sleep(250);
    return 1.6;
  }
  /** Whatever your hands have to do with it, before it happens. `done`: it's been acted out already, all but the hitting. */
  private async time(u: Unit, c: Command): Promise<Timing & { done?: boolean }> {
    if (!this.b.timed || u.side === 'them' || c.do !== 'skill' || (!SKILLS[c.skill].power && !SKILLS[c.skill].duo)) return {};
    const s = SKILLS[c.skill], me = this.actors.get(u.id)!, at = this.b.targets(u, s.aim, c.at).map((t) => this.actors.get(t.id)!), auto = helped() === 'auto';
    if (!at.length || !KNACK.includes(u.key as HeroId)) return {};
    if (auto) return { well: 2 };
    const duo = s.duo && this.b.duos(u).find((x) => x.skill === c.skill), slack = await this.teach(duo ? 'both' : u.key), spots = at.map((a) => () => this.screen(this.mid(a)));
    this.aim = MID.clone().lerp(at[0].home, 0.12); this.zoomTo = 0.93;
    let well = 0, done = false;
    if (duo) {
      const pal = this.actors.get(duo.pal.id)!, two = [me, pal], gold = '#ffe080', c2 = two.map((a) => HEROES[a.u.key as HeroId].colour);
      this.aim = MID.clone(); this.zoomTo = 0.97;
      well = await both([...two.map((a) => [() => this.screen(this.mid(a))]), s.aim.startsWith('foe') ? spots : two.map((a) => () => this.screen(this.mid(a)))], [...c2, gold], slack, (i, hit) => {
        for (const [k, a] of two.entries()) if (i === 2 || i === k) { a.pose = i === 2 ? 'win' : 'cast'; if (hit) { this.fx.ring(a.home, i === 2 ? gold : c2[k], 1.8 + (i === 2 ? 1 : 0)); this.fx.burst(this.mid(a), [c2[k], '#ffffff'], { n: 14, speed: 4 }); a.s.flash(c2[k], 0.6); } }
        noise(hit ? 'select' : 'deflect', hit ? 0.9 + i * 0.25 : 0.7, 0.7);
      });
    } else if (u.key === 'ultraguy') {
      let on = false;
      const hum = async () => { for (let i = 0; on; i++) { const m = this.muzzle(me), o = V((Math.random() - 0.5) * 2.4, (Math.random() - 0.5) * 2.4, 0); this.fx.bit(m.clone().add(o), o.clone().multiplyScalar(-3.4), i % 2 ? '#ffd27a' : '#ffffff', { life: 0.3, drag: 0 }); if (i % 5 === 0) this.fx.flash(m, '#ffc060', Math.min(60, 10 + i * 2)); await sleep(24); } };
      well = await hold(spots, slack, () => { on = true; me.pose = 'attack'; noise('powerUp', 0.9, 0.6); void hum(); });
      on = false;
    } else if (u.key === 'rivet') {
      done = s.look === 'spanner' && !SOLOS[c.skill];
      if (done) { const p = at[0].home.clone(); p.x += 1.1 + (at[0].s.mesh.scale.x + me.s.mesh.scale.x) * 0.16; p.z += 0.2; me.pose = 'wind'; noise('whoosh', 1.1, 0.5); await this.slide(me, p, 220, 0.4); }
      well = await blows(spots, slack, (i, hit) => {
        me.pose = null; me.was = null; me.pose = 'attack'; setTimeout(() => { if (me.pose === 'attack' && i < 2) me.pose = 'wind'; }, 150);
        noise(hit ? 'punch' : 'deflect', 0.9 + i * 0.2, hit ? 0.8 : 0.3);
        if (hit) for (const a of at) { this.fx.burst(this.mid(a), ['#ffffff', '#ffe0a0'], { n: 8 + i * 6, speed: 4 + i * 2 }); a.s.flash('#ffffff', 0.4); this.fx.shake = 0.15 + i * 0.12; }
      });
    } else if (u.key === 'cull') {
      me.pose = 'cast'; noise('rpgSpell', 0.8, 0.4);
      well = await frame(spots, slack, (i) => noise('select', 0.8 + i * 0.2, 0.4));
      noise(well ? 'deflect' : 'select', 1.4, 0.6);
    } else if (u.key === 'tock') {
      me.pose = 'cast'; noise('door', 1.5, 0.4);
      well = await late(spots, slack, () => { noise('bell', 1.8, 0.35); });
      if (well) noise('bell', 1 + well * 0.12, 0.7);
    } else if (u.key === 'dash') {
      me.pose = 'cast';
      well = await post(() => this.screen(me.s.pos.clone().add(V(0, me.s.height * 1.1, 0))), slack, (n) => {
        me.pose = n % 2 ? 'attack' : 'cast'; noise('move', 1 + Math.min(n, 9) * 0.08, 0.7);
        const p = this.mid(at[n % at.length]), m = this.mid(me); this.fx.bit(m, p.clone().sub(m).multiplyScalar(2.4).add(V(0, 1.4 + Math.random(), 0)), n % 3 ? '#ffffff' : '#ffd0a0', { life: 0.42, size: 0.24, drag: 0.1 });
      });
    } else if (u.key === 'stile') {
      me.pose = 'cast';
      well = await line(() => this.screen(me.s.pos.clone().add(V(0, me.s.height * 1.15, 0))), slack, (i, ok, in_) => {
        if (in_) { me.pose = i % 2 ? 'cast' : 'win'; noise(ok ? 'select' : 'deflect', ok ? 1 + i * 0.12 : 0.6, 0.7); this.fx.burst(this.mid(me), [ok ? '#9ad84a' : '#ff5a6a', '#ffffff'], { n: 8, speed: 3 }); } else if (!ok) noise('deflect', 0.8, 0.3);
      });
    } else {
      well = await tune(() => this.screen(me.s.pos.clone().add(V(0, me.s.height * 1.15 + me.s.mesh.position.y, 0))), slack, (i, mine, ok) => {
        me.pose = 'attack'; setTimeout(() => { me.pose = null; }, 110);
        noise(ok ? 'pip_chirp' : 'deflect', (mine ? 1.15 : 0.95) + i * 0.12, ok ? 0.7 : 0.35);
        this.fx.burst(this.mid(me), [mine ? '#ffee60' : '#7af0c0', '#ffffff'], { n: mine && ok ? 12 : 5, speed: 3 });
      });
    }
    if (well) this.pop(me, ['', 'NEARLY', 'GOOD', 'SPOT ON!'][well], well > 2 ? 'crit' : 'word');
    if (well > 2) { noise('perfect', 1, 0.7); this.fx.shake = Math.max(this.fx.shake, 0.3); }
    return { well, done };
  }
  /** Something coming at us: it draws back, it comes, and each blow lands just as its ring shuts. Hands back whatever's left to act out. */
  private async incoming(u: Unit, c: Extract<Command, { do: 'skill' }>): Promise<Event[]> {
    const s = SKILLS[c.skill], me = this.actors.get(u.id)!, at = this.b.targets(u, s.aim, c.at).map((t) => this.actors.get(t.id)!), slack = await this.teach('guard');
    const lead = LEAD[s.look] ?? 230, back = s.back ?? 700, t0 = performance.now(), lands = landings(t0 + back + lead, s.beats), many = lands.length > 1;
    const steps = this.b.steps(u, c), rest: Event[] = [], shows: Promise<void>[] = [];
    let seen = 0, over = false;
    const take = (r: IteratorResult<Event[], Event[]>) => { const fresh = r.value.slice(seen); seen = r.value.length; return fresh; };
    rest.push(...take(steps.next()));
    this.now = c.skill;
    this.banner(s.name, lands[lands.length - 1] - t0 + 300);
    this.aim = MID.clone().lerp(at[0].home, 0.1); this.zoomTo = s.aim === 'foes' ? 1 : 0.93;
    const last = (i: number) => i === lands.length - 1;
    const hop = (i: number) => { for (const a of at) { a.pose = null; void this.slide(a, a.home.clone().add(V(0.95, 0, 0.1)), 120, 0.5); if (!last(i)) setTimeout(() => void this.slide(a, a.home, 90), 140); } };
    /** A blow, and then what came of it. The last one's left for `act`, with everything after it. */
    const land = (_i: number, g: Guard | null): boolean => {
      const r = steps.next(g), fresh = take(r);
      if (r.done) { rest.push(...fresh); over = true; return false; }
      for (const e of fresh) if (e.t === 'hit') this.flick(e); else rest.push(e);
      return true;
    };
    const on = (i: number, g: Guard | null) => {
      if (g) this.g.tally[g]++;
      if (g === 'push') { if (i === lands.length - 1) bwee(at[0].u.key, 'push'); rumble(0.9, 90, true); noise('push', 1 + i * 0.12, 1.4); noise('weakHit', 0.9, 0.5); if (many) for (const a of at) { this.pop(a, ['ONE!', 'TWO!', 'THREE!', 'FOUR!', 'FIVE!'][i] ?? 'AND!', 'weak'); a.s.flash('#ffe080', 0.7); this.fx.ring(this.mid(a), '#ffe080', 1.6, 0.25, false); this.fx.shake = 0.35; } }
      else if (g) { noise('dodge'); hop(i); for (const a of at) this.pop(a, 'DODGED', 'word'); }
      else { noise('deflect', 0.7, 0.35); this.pop(at[0], 'TOO SOON', 'word'); }
    };
    const hands = helped() === 'auto' ? (async () => { for (const [i, t] of lands.entries()) { await sleep(Math.max(0, t - 130 - performance.now())); hop(i); await sleep(Math.max(0, t - performance.now())); if (!land(i, 'dodge')) break; } })()
      : guard(at.map((a) => () => this.screen(this.mid(a))), lands, back + lead, slack, on, land);
    noise('whoosh', 0.6, 0.35);
    for (;;) { const k = (performance.now() - t0) / back; if (k >= 1) break; me.wind = 1 - (1 - k) ** 2; if (k > 0.25) me.pose = 'wind'; me.s.pos.x = me.home.x - 0.6 * me.wind; me.s.flash('#ff6048', 0.32 * k * k); await sleep(12); }
    me.wind = -0.7; setTimeout(() => { me.wind = 0; }, 190);
    shows.push(this.perform(s.look, me, at));
    // And again. Back a step, and in
    for (let i = 1; i < lands.length; i++) {
      await sleep(Math.max(0, lands[i - 1] + 60 - performance.now()));
      if (over) break;
      me.pose = 'wind';
      if (!LEAD[s.look]) { me.wind = 0.6; await this.slide(me, me.s.pos.clone().add(V(-0.85, 0, 0)), 90); }
      await sleep(Math.max(0, lands[i] - (LEAD[s.look] ?? 105) - performance.now()));
      if (over) break;
      me.wind = -0.6; setTimeout(() => { me.wind = 0; }, 130);
      shows.push(this.perform(s.look, me, at, true));
    }
    await hands;
    await Promise.all(shows);
    return rest;
  }
  /** One of several, landing: no hanging about, there's another coming. */
  private flick(e: Extract<Event, { t: 'hit' }>): void {
    const a = this.actors.get(e.who)!;
    a.hp = Math.max(0, a.hp - e.n);
    this.pop(a, `${e.n}${e.halved ? '<small>HALVED</small>' : ''}`, 'us');
    noise('hurt', e.dodged ? 1.3 : 1, e.dodged ? 0.4 : 1);
    if (!e.dodged) { bwee(a.u.key, 'hurt'); a.pose = 'hurt'; setTimeout(() => { if (a.pose === 'hurt') a.pose = null; }, 150); a.s.flash('#ffffff', 0.8); this.fx.burst(this.mid(a), ['#ffffff', '#ffc0a0'], { n: 10, speed: 4 }); this.fx.shake = Math.max(this.fx.shake, 0.4); }
    this.sync();
  }

  /** Who's coming on. */
  private bench(into: HTMLElement, hint: HTMLElement, back: boolean): Promise<number> {
    const of = this.b.ready;
    return choose(into, of.map((x) => ({ text: x.name, side: `${x.hp} HP` })), { back, moved: (i) => { const x = of[i]; hint.textContent = `${HEROES[x.key as HeroId].job}. ${x.hp}/${x.maxHp} HP, ${x.en}/${x.maxEn} EN${x.goes ? `, and ${x.goes} GO${x.goes > 1 ? 'ES' : ''} saved up` : ''}.`; } });
  }
  /** There's a gap. Somebody's got to go in it. */
  private async pickNext(): Promise<string> {
    const of = this.b.ready;
    if (of.length === 1) return of[0].id;
    const w = el('win cmd'); el('who', '<span>WHO’S NEXT?</span>', w);
    const body = el('', '', w), i = await this.bench(body, el('hint', '', w), false);
    w.remove();
    return of[i].id;
  }
  private async command(u: Unit): Promise<Command> {
    const a = this.actors.get(u.id)!;
    this.aim = MID.clone().lerp(a.home, 0.12); this.zoomTo = 0.97;
    a.s.pos.x = a.home.x - 0.5;
    noise('move', 1.2, 0.8);
    const def = HEROES[u.key as keyof typeof HEROES], w = el('win cmd'), who = el('who', '', w), body = el('', '', w), hint = el('hint', '', w);
    let showing: () => void = () => undefined;
    const head = () => { who.innerHTML = `<span>${u.name}</span><small>${u.goes ? `◀ ${key('less')} ${this.goes}/${u.goes} GO${u.goes > 1 ? 'ES' : ''} ${key('more')} ▶` : def.job}</small>`; };
    const spend = (n: number) => { const v = Math.max(0, Math.min(u.goes, this.goes + n)); if (v !== this.goes) { this.goes = v; noise(n > 0 ? 'powerUp' : 'select', 1 + v * 0.15, 0.35); if (n > 0) this.fx.burst(a.s.pos.clone().add(V(0, 0.8, 0.2)), ['#ffd86a', '#ff9a3a'], { n: 14, up: 2, speed: 2 }); } head(); showing(); };
    who.addEventListener('click', () => spend(this.goes >= u.goes ? -3 : 1));
    const other = (b: string) => { spend(b === 'less' || b === 'left' ? -1 : 1); };
    head();
    const done = (c: Command) => { w.remove(); this.pointing = []; a.s.pos.x = a.home.x; return c; };
    // It's all still there. It's just that nobody can think what any of it's called
    const lost = this.b.hushed > 0, un = <T extends Option>(of: T[]): T[] => (lost ? of.map((x) => ({ ...x, text: x.text.replace(/[^ ]/g, '.'), side: x.side && '?' })) : of), hinted = (t: string) => (lost ? 'It’s the one with the... oh, what’s it CALLED?' : t);
    const preview = (id: SkillId, at: string, text: string) => { showing = () => { hint.textContent = hinted(text); this.sync(this.b.plan(u, id, at, this.goes)); }; showing(); };
    let top = 0;
    const outs = this.b.outs(u), duos = this.b.duos(u);
    if (duos.length && helped() !== 'auto') { w.style.visibility = 'hidden'; await this.teach('duo'); w.style.visibility = ''; }
    for (;;) {
      this.pointing = [];
      const foe = this.b.alive('them')[0].id;
      const all = this.g.once >= 100 && this.b.alive('us').length > 1;
      const list: (Option & { n: number })[] = [{ n: 0, text: 'FIGHT' }, { n: 1, text: 'SKILL' }, ...(duos.length ? [{ n: 6, text: 'TOGETHER', no: !duos.some((d) => d.ok), cls: 'duo' }] : []), { n: 2, text: 'WAIT' }, { n: 3, text: 'ITEM', no: !ITEM_IDS.some((i) => this.g.bag[i] > 0) }, all ? { n: 4, text: this.b.alive('us').length > 2 ? 'ALL AT ONCE' : 'BOTH AT ONCE', cls: 'once-go' } : { n: 4, text: 'RUN' }, ...(this.b.bench.length ? [{ n: 5, text: 'SWAP', no: !outs.length }] : [])];
      const at_ = await choose(body, un(list), {
        at: top, back: false, other, moved: (k) => {
          const i = list[k].n;
          if (i === 0) preview(u.fight, foe, `${SKILLS[u.fight].text}${u.goes ? ' Each GO is another hit.' : ''}`);
          else { showing = () => { hint.textContent = lost ? hinted('') : ['', 'What only they can do. Each GO makes it stronger.', 'Take half until your next turn, and save up a GO.', 'Something out of the bag. It’s quick.', all ? 'Everybody goes at the same time. It isn’t allowed.' : 'Leg it.', outs.length ? 'Somebody off the bench has this go instead.' : u.key === 'ultraguy' ? 'Not him. He’s always in it.' : 'They’ve only just come on.', duos.some((d) => d.ok) ? 'Two of you, and one go between you.' : 'One or other of you hasn’t the EN for it.'][i]; this.sync(i === 1 || i > 4 ? undefined : { who: u.id, weight: i === 2 || i === 3 ? 0.8 : 1 }); }; showing(); }
        },
      });
      const pick = list[at_].n;
      top = at_;
      if (pick === 2) return done({ do: 'wait' });
      if (pick === 4) return done(all ? { do: 'once', at: foe } : { do: 'run' });
      if (pick === 5) {
        const i = await this.bench(body, hint, true);
        if (i < 0) continue;
        const who = this.b.ready[i].id;
        let out = outs[0].id;
        if (outs.length > 1) { const k = await choose(body, outs.map((x) => ({ text: x.name, side: x.hp > 0 ? '' : 'DOWN' })), { moved: () => { hint.textContent = 'Instead of who?'; } }); if (k < 0) continue; out = outs[k].id; }
        return done({ do: 'swap', out, who });
      }
      let id: SkillId = u.fight, item = null as (typeof ITEM_IDS)[number] | null;
      if (pick === 1) {
        const i = await choose(body, un(u.skills.map((s): Option => ({ text: SKILLS[s].name, side: `${SKILLS[s].el ? ICON[SKILLS[s].el!] + ' ' : ''}${SKILLS[s].cost}`, no: u.en < SKILLS[s].cost }))), { other, moved: (n) => preview(u.skills[n], SKILLS[u.skills[n]].aim.startsWith('foe') ? foe : u.id, SKILLS[u.skills[n]].text) });
        if (i < 0) continue;
        id = u.skills[i];
      } else if (pick === 6) {
        const i = await choose(body, un(duos.map((d): Option => ({ text: SKILLS[d.skill].name, side: `${SKILLS[d.skill].el ? ICON[SKILLS[d.skill].el!] + ' ' : ''}${SKILLS[d.skill].cost}`, no: !d.ok }))), { other, moved: (n) => { const { skill, pal } = duos[n]; this.pointing = [pal.id]; preview(skill, SKILLS[skill].aim.startsWith('foe') ? foe : u.id, `With ${pal.name}. ${SKILLS[skill].text}`); } });
        this.pointing = [];
        if (i < 0) continue;
        id = duos[i].skill;
      } else if (pick === 3) {
        const have = ITEM_IDS.filter((x) => this.g.bag[x] > 0), i = await choose(body, un(have.map((x) => ({ text: ITEMS[x].name, side: `×${this.g.bag[x]}` }))), { moved: (n) => { showing = () => { hint.textContent = hinted(ITEMS[have[n]].text); }; showing(); } });
        if (i < 0) continue;
        item = have[i];
      }
      const aim = item ? ITEMS[item].aim : SKILLS[id].aim;
      if (aim === 'fallen' && !this.b.units.some((x) => x.side === 'us' && x.hp <= 0)) { hint.textContent = 'Everybody’s up already.'; noise('deflect', 0.8, 0.4); await sleep(700); continue; }
      const at = await this.target(u, aim, (t) => { if (!item) preview(id, t, SKILLS[id].text); }, other);
      if (!at) continue;
      return done(item ? { do: 'item', item, at } : { do: 'skill', skill: id, at, goes: this.goes });
    }
  }
  private target(u: Unit, aim: string, moved: (id: string) => void, other: (b: string) => void): Promise<string | null> {
    const foes = aim.startsWith('foe'), all = aim === 'foes' || aim === 'allies' || aim === 'party', list = foes ? this.b.alive('them') : aim === 'fallen' ? this.b.units.filter((x) => x.side === 'us' && x.hp <= 0) : aim === 'self' ? [u] : this.b.alive('us');
    let i = aim === 'ally' ? Math.max(0, list.indexOf(u)) : 0;
    return new Promise((done) => {
      const show = () => { this.pointing = all ? list.map((x) => x.id) : [list[i].id]; this.sync(); moved(list[i].id); };
      const end = (id: string | null) => { off(); removeEventListener('pointerdown', tap); this.pointing = []; noise('select', id ? 1.35 : 0.7, 0.5); done(id); };
      const tap = (e: PointerEvent) => {
        if ((e.target as HTMLElement).closest('.win:not(.party), #pads button')) return;
        let best = 170, hit = -1;
        list.forEach((x, k) => { const a = this.actors.get(x.id)!, [sx, sy] = this.screen(a.s.pos.clone().add(V(0, a.s.height / 2, 0))), r = a.row?.getBoundingClientRect(), d = r && e.clientX > r.left && e.clientY > r.top && e.clientY < r.bottom ? 0 : Math.hypot(e.clientX - sx, e.clientY - sy); if (d < best) { best = d; hit = k; } });
        if (hit >= 0) end(list[hit].id);
      };
      const off = listen((b) => {
        if (b === 'ok') end(list[i].id); else if (b === 'back') end(null);
        else if (b === 'less' || b === 'more') { other(b); show(); }
        else if (b !== 'menu' && !all && list.length > 1) { i = (i + (b === 'down' || b === 'right' ? 1 : list.length - 1)) % list.length; noise('select', 1, 0.35); show(); }
      });
      setTimeout(() => addEventListener('pointerdown', tap), 50);
      show();
    });
  }

  // Acting it out -----------------------------------------------------------------------------------------------------------
  /** Where a shot comes out. */
  private muzzle(a: Actor): THREE.Vector3 { const { sheet, mesh, height } = a.s, [x, y] = sheet.muzzle ? [(sheet.muzzle[0] / sheet.w) * mesh.scale.x, sheet.muzzle[1] / sheet.h] : [0.75, 0.42]; return a.s.pos.clone().add(V(a.u.side === 'us' ? -x : x, height * y + mesh.position.y, 0.35)); }
  private mid(a: Actor): THREE.Vector3 { return a.s.pos.clone().add(V(0, a.s.height * 0.5 + a.s.mesh.position.y, 0.3)); }
  private async slide(a: Actor, to: THREE.Vector3, ms: number, hop = 0): Promise<void> {
    const from = a.s.pos.clone(), t0 = performance.now(), mine = turn;
    await new Promise<void>((done) => { const go = () => { if (mine !== turn) return; const k = Math.min(1, (performance.now() - t0) / ms), e = k * k * (3 - 2 * k); a.s.pos.lerpVectors(from, to, e); a.s.pos.y += Math.sin(k * Math.PI) * hop; if (k < 1) setTimeout(go, 12); else done(); }; go(); });
  }
  private async act(events: readonly Event[], done = false): Promise<void> {
    let skill: SkillId | null = null, me: Actor | null = null, hits = 0, first = true;
    const A = (id: string) => this.actors.get(id)!;
    for (let i = 0; i < events.length; i++) {
      const e = events[i];
      if (e.t === 'act') {
        me = A(e.who); skill = this.now = e.skill; hits = 0;
        if (e.pal && !this.o.show) this.g.flags[`did:${e.skill}`] = true;
        const s = SKILLS[e.skill];
        me.en = me.u.en;
        this.sync();
        // Seen that bit already, while you were timing it
        if (done) continue;
        if (e.skill !== me.u.fight || me.u.side === 'them') this.banner(s.name, 1150);
        const at = e.at.map(A);
        this.aim = MID.clone().lerp(at[0]?.home ?? me.home, 0.1); this.zoomTo = s.aim === 'foes' || s.aim === 'allies' || s.aim === 'party' ? 1 : 0.93;
        if (e.goes) { me.s.flash('#ffd86a', 0.9); this.fx.ring(me.home, '#ffc040', 2.4); noise('powerUp', 1.2, 0.5); await sleep(260); }
        const bit = e.pal ? DUETS[e.skill] : SOLOS[e.skill];
        if (bit) {
          const pal = e.pal ? A(e.pal) : me;
          pal.en = pal.u.en; this.sync();
          this.bars(true);
          const h = this.hand();
          // In close first. (Whoever they are, they've got a look on their face)
          h.shot(me.home.clone().lerp(pal.home, 0.5), pal === me ? 0.52 : 0.62, 0.34, pal === me ? 0.04 : 0);
          for (const a of new Set([me, pal])) { a.pose = 'cast'; a.s.flash(HEROES[a.u.key as HeroId].colour, 0.7); this.fx.ring(a.home, HEROES[a.u.key as HeroId].colour, 2.2, 0.6); }
          noise('powerUp', pal === me ? 0.75 : 1.1, 0.6);
          await sleep(pal === me ? 620 : 420);
          await bit(h, me, pal, at.length ? at : [me]);
          for (const a of [me, pal]) a.s.root.visible = true;
        } else await this.perform(s.look, me, at);
      } else if (e.t === 'hit') {
        const a = A(e.who), us = a.u.side === 'us';
        // Another go at it: do it again, quicker
        if (hits++ > 0 && skill && me && skill === me.u.fight && SKILLS[skill].aim === 'foe') await this.perform(SKILLS[skill].look, me, [a], true);
        a.hp = Math.max(0, a.hp - e.n);
        if (!us && !this.o.show) { this.g.odd = { ...this.g.odd, hit: Math.max(this.g.odd?.hit ?? 0, e.n) }; if (e.n < 10) count(this.g, 'tickle'); }
        if (e.dodged) { this.pop(a, `${e.n}`, 'us'); noise('hurt', 1.3, 0.4); this.sync(); void this.slide(a, a.home, 200); if (events[i + 1]?.t !== 'hit') await sleep(240); continue; }
        if (us && !this.o.show) bwee(a.u.key, 'hurt');
        a.pose = 'hurt'; a.s.flash(e.weak ? '#ffee90' : '#ffffff', 0.8);
        this.pop(a, `${e.n}${e.weak ? '<small>WEAK!</small>' : e.crit ? '<small>GOOD ONE!</small>' : e.halved ? '<small>HALVED</small>' : ''}`, e.crit ? 'crit' : e.weak ? 'weak' : us ? 'us' : '');
        noise(us ? 'hurt' : e.weak ? 'weakHit' : 'rpgHit', 0.95 + Math.random() * 0.1);
        this.fx.burst(this.mid(a), e.el ? [EL_INFO[e.el].colour, '#ffffff'] : ['#ffffff', '#ffc0a0'], { n: e.weak ? 26 : 12, speed: e.weak ? 6 : 4 });
        this.fx.shake = Math.max(this.fx.shake, e.weak || e.crit ? 0.55 : us ? 0.45 : 0.25);
        const push = us ? 0.3 : -0.3, home = a.home;
        a.s.pos.x = home.x + push; setTimeout(() => { if (!a.gone) a.s.pos.x = home.x; if (a.pose === 'hurt') a.pose = null; }, 240);
        this.sync();
        const more = events[i + 1];
        await sleep(more?.t === 'hit' && more.who !== e.who ? 70 : 150);
      } else if (e.t === 'push') {
        // Not today. A beat for it to sink in, then back where it came from
        const a = A(e.who), foe = A(e.at), p = this.mid(a);
        skill = null; hits = 0; if (e.all) this.barged = performance.now(); this.sync();
        this.fx.ring(p, '#ffe080', 2.4, 0.35, false); this.fx.burst(p, ['#ffe080', '#ffffff', '#8ab8ff'], { n: 40, speed: 8 }); this.fx.flash(p, '#ffe0a0', 110); this.fx.shake = 0.7;
        a.s.flash('#ffffff', 0.9); this.pop(a, e.all ? 'PUSHED IN!' : 'HIT BACK!', 'crit');
        await sleep(110);
        foe.pose = 'hurt'; noise('punch', 0.8);
        await this.slide(foe, foe.home, 170, 0.7);
        this.zoomTo = 0.88;
        await this.perform(SKILLS[a.u.fight].look, a, [foe], true);
      } else if (e.t === 'heal' || e.t === 'en') {
        const a = A(e.who);
        if (e.t === 'heal') a.hp = Math.min(a.u.maxHp, a.hp + e.n); else a.en += e.n;
        this.pop(a, `${e.n}`, e.t); this.sync();
        await sleep(110);
      } else if (e.t === 'shove') { if (events[i - 1]?.t !== 'shove') this.pop(A(e.who), 'SHOVED BACK', 'word'); this.sync(); await sleep(90); }
      else if (e.t === 'lost') {
        const a = A(e.who);
        this.sync();
        this.pop(a, 'LOST ITS PLACE!', 'crit'); noise('crumble'); noise('powerDown', 1.3, 0.6);
        this.fx.ring(a.home, '#ffd060', 3); this.fx.ring(this.mid(a), '#ffffff', 2.4, 0.4, false); this.fx.burst(this.mid(a), ['#ffd060', '#ffffff', '#80c0ff'], { n: 46, speed: 8 }); this.fx.shake = 0.9; this.fx.flash(this.mid(a), '#ffe0a0', 90);
        this.zoomTo = 0.86; this.aim = MID.clone().lerp(a.home, 0.25);
        await sleep(650);
      } else if (e.t === 'back') { this.banner(`${A(e.who).u.name} gets back in the queue`, 900); this.sync(); await sleep(500); }
      else if (e.t === 'down') {
        const a = A(e.who);
        if (a.u.side === 'us') { noise('die', 1, 0.6); bwee(a.u.key, 'down'); this.sync(); await sleep(350); }
        else { a.gone = true; a.s.set('hurt'); this.sync(); noise(FOES[a.u.key as FoeId].boss ? 'explode' : 'enemyDie'); await this.dissolve(a); }
      } else if (e.t === 'up') { noise('checkpoint'); this.fx.burst(this.mid(A(e.who)), ['#ffffff', '#ffe080'], { up: 3 }); this.sync(); }
      else if (e.t === 'wait') { me = A(e.who); this.banner('WAITS THEIR TURN', 800); noise('powerUp', 1.1, 0.4); this.fx.ring(me.home, '#8ab8ff', 1.7); me.s.flash('#8ab8ff', 0.8); this.sync(); await sleep(480); }
      else if (e.t === 'item') { me = A(e.who); this.banner(ITEMS[e.item].name, 900); me.pose = 'cast'; noise('pickup'); this.fx.burst(this.mid(A(e.at[0])), ['#ffb040', '#fff0a0', '#80ff90'], { n: 26, up: 2.4, speed: 2, g: -1 }); await sleep(420); }
      else if (e.t === 'turret') { const a = A(e.who), t = A(e.at); if (first) { await sleep(180); first = false; } const from = a.home.clone().add(V(-0.9, 0.7, 0.6)); hits = 0; noise('shoot', 1.3, 0.6); this.fx.beam(from, this.mid(t), '#ffd890', 0.09); this.fx.burst(from, ['#fff0b0'], { n: 5, speed: 2 }); await sleep(70); }
      else if (e.t === 'status') { const quiet = this.o.show && { hurry: 'GOES NEXT!', barrier: 'HALVED', turret: 'TURRET UP' }[e.what as string]; if (quiet) this.pop(A(e.who), quiet, 'word'); if (e.what === 'go') this.pop(A(e.who), 'A GO!', 'word'); if (e.what === 'exposed') this.pop(A(e.who), 'SEEN', 'word'); this.sync(); }
      else if (e.t === 'rage') { const cry = FOES[A(e.who).u.key as FoeId].cry; if (cry) this.banner(cry, 1700); noise('glitch'); this.fx.shake = 0.8; this.fx.flash(this.mid(A(e.who)), '#ff4030', 120); A(e.who).s.flash('#ff4030', 0.8); await sleep(1300); await this.talk('half'); }
      else if (e.t === 'friend') await this.friend(e);
      else if (e.t === 'cant') this.banner('It can’t be beaten. It hasn’t had its go.', 1700);
      else if (e.t === 'let') { const a = A(e.who); hush(1.2); this.banner('AFTER YOU.', 2600); this.fx.ring(a.home, '#ffffff', 5, 1.4); a.s.flash('#ffffff', 1); noise('checkpoint', 0.7); await sleep(2700); }
      else if (e.t === 'swap') {
        const a = A(e.out), { slot } = a, off = a.s.pos.clone().add(V(8, 0, 0));
        this.banner(`${this.b.unit(e.who).name}, instead of ${a.u.name}`, 900); noise('whoosh', 1.1, 0.6);
        await this.slide(a, off, 240, 0.4); this.leave(a);
        await this.arrive(e.who, slot);
      } else if (e.t === 'in') { this.banner(`${this.b.unit(e.who).name}’s next!`, 1000); await this.arrive(e.who); }
      else if (e.t === 'dot') { const a = A(e.who), p = this.mid(a).add(V(0, 1.3, 0)); this.banner(`There’s a full stop hanging over ${a.u.name}`, 1700); this.fx.burst(p, ['#ffd86a', '#ffffff'], { n: 26, speed: 3 }); this.pop(a, 'A DOT!', 'crit'); a.s.flash('#000000', 0.9); this.sync(); await sleep(700); if (helped() !== 'auto') await this.teach('dot'); }
      else if (e.t === 'sealed') {
        const a = A(e.who);
        noise('explode', 0.7); this.fx.shake = 1; this.fx.ring(a.home, '#000000', 3, 0.5); a.s.flash('#000000', 1); a.pose = 'hurt';
        this.aim = MID.clone().lerp(a.home, 0.4); this.zoomTo = 0.8;
        this.banner(`${a.u.name}. (THAT’S THEM FINISHED.)`, 1900); await sleep(500);
        a.row?.remove(); a.gone = true; noise('powerDown', 0.7); await this.dissolve(a, 1100); this.leave(a); this.sync(); await sleep(350);
        if (!this.g.flags['said:sealed']) { this.g.flags['said:sealed'] = true; await this.talk('sealed'); }
      } else if (e.t === 'trick') {
        const boss = A(e.who).u.name, at = e.at.map(A);
        if (e.what === 'steals') { this.pop(at[0], 'THAT WAS YOURS!', 'crit'); this.barged = performance.now(); this.banner(`${boss} has ${at[0].u.name}’s go`, 1500); }
        else if (e.what === 'takes') { for (const a of at) this.pop(a, 'GOES GONE', 'crit'); this.banner(at.length ? `${boss} has had your GOES` : `${boss} wants your GOES. You haven’t any!`, 1500); }
        else if (e.what === 'hides') this.banner('What was it called? It was RIGHT THERE.', 1600);
        else { this.queue.classList.add('jumble'); this.banner(e.what === 'round' ? 'The queue’s going the other way!' : 'The queue’s all over the place!', 1500); }
        noise(e.what === 'takes' ? 'pickup' : 'powerDown', 0.7, 0.8); noise('whoosh', 0.7); this.fx.shake = 0.5;
        if (e.what !== 'shuffles' && e.what !== 'round') this.sync();
        await sleep(520); this.sync(); await sleep(560); this.queue.classList.remove('jumble');
        if (helped() !== 'auto') await this.teach(e.what);
      } else if (e.t === 'off') { const a = A(e.who); a.gone = true; this.sync(); this.banner(`${a.u.name}’s off. You might see it again. You might not.`, 2300); noise('whoosh', 1.2); await this.slide(a, a.home.clone().add(V(-9, 0, 0)), 700, 1.2); a.s.root.visible = false; await sleep(1500);
      } else if (e.t === 'nobody') { count(this.g, 'nobody'); this.banner('It lands on nobody. There’s nobody there!', 1500); noise('quake', 1.3, 0.7); this.fx.shake = 0.6; await sleep(1100); }
      else if (e.t === 'unsealed') { if (e.who.length) { this.fx.shake = 0.6; noise('powerUp', 0.8); await sleep(300); await this.talk('unsealed'); this.banner('EVERYBODY’S BACK!', 1500); noise('checkpoint'); for (const x of this.actors.values()) if (x.u.side === 'us') this.fx.ring(x.home, '#ffd86a', 2.4); await sleep(900); } }
      else if (e.t === 'join' && e.bench) { this.banner(`${this.b.unit(e.who).name} turns up! They’re next in line.`, 1500); noise('whoosh', 0.8); await sleep(1500); if (events[i + 1]?.t !== 'join') await this.talk('join'); }
      else if (e.t === 'join') { const a = this.enter(this.b.unit(e.who)); this.rows(); a.s.pos.copy(a.home).add(V(9, 0, 0)); noise('whoosh', 0.8); this.fx.flash(this.mid(a), '#ffffff', 80); this.banner(`${a.u.name} turns up!`, 1500); await this.slide(a, a.home, 520, 1.6); noise('punch', 0.7); this.fx.shake = 0.7; this.fx.ring(a.home, '#ffd86a', 2.6); a.pose = 'win'; await sleep(this.o.rescue!.length > 1 ? 350 : 900); if (events[i + 1]?.t !== 'join') await this.talk('join'); a.pose = null; this.sync(); }
      else if (e.t === 'once') { await this.together(e.who.map(A), e.at.map(A)); first = false; }
      else if (e.t === 'fled') { this.banner(e.ok ? 'Legged it!' : 'They’re not having it!', 900); if (e.ok) { noise('whoosh'); await Promise.all([...this.actors.values()].filter((a) => a.u.side === 'us').map((a) => this.slide(a, a.home.clone().add(V(8, 0, 0)), 600))); } else await sleep(700); }
    }
    for (const a of this.actors.values()) { if (!a.gone) { a.pose = null; if (!this.b.fled) a.s.pos.copy(a.home); } a.hp = a.u.hp; a.en = a.u.en; }
    this.aim = MID.clone(); this.zoomTo = 1; this.roundTo = [0, 0]; this.brisk = 5; this.bars(false);
    this.sync();
    await sleep(170);
  }
  /** What src/duets.ts gets to play with. */
  private hand(): Stagehand {
    return { fx: this.fx, sleep, noise, slide: (a, to, ms, hop) => this.slide(a as Actor, to, ms, hop), mid: (a) => this.mid(a as Actor), muzzle: (a) => this.muzzle(a as Actor),
      shot: (at, zoom = 1, yaw = 0, roll = 0) => { const z = at ? zoom * (zoom < 0.8 ? 0.74 : 0.92) : zoom; this.aim = at ? MID.clone().lerp(at, 0.9).setY(0.1 + (1 - z) * 2.1) : MID.clone(); this.zoomTo = z; this.roundTo = [yaw, roll]; this.brisk = 9; } };
  }
  /** Black along the top and the bottom, and everything else out of the way: it's one of the big ones. */
  private bars(on: boolean): void { if (!this.o.show) document.body.classList.toggle('big', on); }
  /** Everybody, all at the same time. */
  private async together(us: Actor[], them: Actor[]): Promise<void> {
    const { fx } = this;
    this.banner(us.length > 2 ? 'ALL AT ONCE!' : 'BOTH AT ONCE!', 1900);
    noise('powerUp', 0.8); noise('bell', 1.3);
    this.queue.style.opacity = '0.15';
    for (const a of us) { a.pose = 'cast'; a.s.flash('#ffd86a', 0.9); fx.ring(a.home, HEROES[a.u.key as HeroId].colour, 2.6); }
    this.aim = V(25, 0.6, 12.4); this.zoomTo = 0.78;
    await sleep(800);
    this.aim = MID.clone(); this.zoomTo = 0.92; noise('whoosh', 0.7);
    const at = them.length ? them.reduce((v, t) => v.add(t.home), V(0, 0, 0)).multiplyScalar(1 / them.length) : MID.clone();
    await Promise.all(us.map((a, i) => { a.pose = 'wind'; return this.slide(a, at.clone().add(V(2.2 + (i % 2) * 0.9, 0, (i - (us.length - 1) / 2) * 0.95)), 340, 1.2 + i * 0.25); }));
    for (let i = 0; i < 7; i++) { for (const [n, a] of us.entries()) a.pose = (i + n) % 2 ? 'wind' : 'attack'; const c = HEROES[us[i % us.length].u.key as HeroId].colour; for (const t of them) { fx.slash(this.mid(t).add(V((Math.random() - 0.5) * 1.2, (Math.random() - 0.5) * 1.2, 0.2)), c, i * 1.3, 3.4); fx.burst(this.mid(t), [c, '#ffffff'], { n: 14, speed: 7 }); } fx.shake = 0.7; noise(i % 2 ? 'punch' : 'rpgHit', 0.8 + i * 0.07); await sleep(75); }
    for (const t of them) { fx.flash(this.mid(t), '#fff0c0', 140); fx.ring(t.home, '#ffe080', 5, 0.6); }
    noise('explode', 0.9); fx.shake = 1.2;
    void sleep(420).then(() => Promise.all(us.map((a) => this.slide(a, a.home, 380, 0.8))));
    this.queue.style.opacity = '';
  }
  private async arrive(id: string, slot?: number): Promise<void> {
    const a = this.enter(this.b.unit(id), slot);
    this.rows(); a.s.pos.copy(a.home).add(V(8, 0, 0)); this.sync();
    await this.slide(a, a.home, 300, 0.9); noise('punch', 0.9, 0.5); this.fx.ring(a.home, HEROES[a.u.key as HeroId].colour, 2);
  }
  /** It turns up, and you find out what it's called. */
  private async entrance(big: readonly Actor[], names: readonly string[]): Promise<void> {
    const h = this.hand(), key_ = names.join(), had = met.has(key_);
    let skip = false;
    const on = () => { skip = true; }, off = listen((b) => { if (b === 'ok' || b === 'back') on(); });
    addEventListener('pointerdown', on); met.add(key_);
    for (const a of big) { offstage(a); if (a.tag) a.tag.style.visibility = 'hidden'; }
    this.bars(true); this.queue.style.opacity = '0';
    await sleep(had ? 120 : 420);
    for (const a of big) await arrives(h, a, () => skip || had);
    const line = BOSSES[big[0].u.key as FoeId]![2], w = el('bossname', `<b>${names.join(big.length > 1 ? ', ' : '')}</b><small>${line}</small>`);
    noise('encounter', 0.6, 0.7); rumble(0.9, 320);
    for (let k = 0; k < (had ? 8 : 20) && !(skip && k > 7); k++) await sleep(100);
    w.classList.add('off'); setTimeout(() => w.remove(), 400);
    off(); removeEventListener('pointerdown', on);
    for (const a of big) if (a.tag) a.tag.style.visibility = '';
    this.bars(false); this.queue.style.opacity = ''; h.shot(null); this.brisk = 5;
    await sleep(350);
  }
  private async dissolve(a: Actor, long = 620): Promise<void> {
    const boss = a.u.side === 'them' && FOES[a.u.key as FoeId].boss, ms = boss ? 1500 : long;
    if (boss && !this.o.show) { this.bars(true); await falls(this.hand(), a); }
    const t0 = performance.now();
    a.s.blob.visible = false;
    for (;;) {
      const k = (performance.now() - t0) / ms;
      if (k >= 1) break;
      a.s.fx.uGone.value = k;
      if (Math.random() < (boss ? 0.8 : 0.5)) this.fx.burst(this.mid(a).add(V((Math.random() - 0.5) * a.s.height, (Math.random() - 0.5) * a.s.height, 0)), ['#c080ff', '#ffb0ff'], { n: 3, speed: 1.4, up: 1.6, g: -2 });
      if (boss && Math.random() < 0.12) { noise('explode', 0.8 + Math.random() * 0.5, 0.5); this.fx.shake = 0.6; this.fx.flash(this.mid(a), '#ffb080', 70); }
      await sleep(16);
    }
    a.s.root.visible = false;
  }

  private async perform(look: Look, a: Actor, at: Actor[], again = false): Promise<void> {
    const { fx } = this, us = a.u.side === 'us', dir = us ? -1 : 1, t = at[0], to = t ? this.mid(t) : this.mid(a), rest = again ? 0.45 : 1;
    const muzzle = this.muzzle(a);
    const rush = async (gap = 1.5) => { a.pose = 'wind'; if (us && !again) await sleep(110); noise('whoosh', 1.1, 0.5); const p = t.home.clone(); p.x -= dir * (gap + (t.s.mesh.scale.x + a.s.mesh.scale.x) * 0.16); p.z += 0.2; if (a.s.pos.distanceTo(p) > 0.3) await this.slide(a, p, 230 * rest, us ? 0.4 : 0.25); a.pose = 'attack'; };
    const cast = async (c: string, ms = 480) => { a.pose = 'cast'; noise('rpgSpell', 1.1, 0.5); fx.ring(a.home, c, 1.6, 0.6); fx.flash(this.mid(a), c, 40); for (let i = 0; i < 6; i++) { fx.burst(a.home.clone().add(V(0, 0.2, 0.3)), [c, '#ffffff'], { n: 4, up: 3.4, speed: 1, spread: 0.6, life: 0.7 }); await sleep((ms * rest) / 6); } };
    const each = async (f: (x: Actor, p: THREE.Vector3) => void, gap = 60) => { for (const x of at) { f(x, this.mid(x)); await sleep(gap); } };
    switch (look) {
      case 'shot': a.pose = 'wind'; await sleep(70 * rest); a.pose = 'attack'; await sleep(60 * rest); noise('shoot'); fx.beam(muzzle, to, '#ffc060', 0.14, 0.18); fx.burst(muzzle, ['#fff0b0', '#ffa040'], { n: 9, speed: 3 }); fx.flash(muzzle, '#ffb050', 34); await sleep(40); a.pose = 'after'; await sleep(20); break;
      case 'charge': a.pose = 'attack'; noise('powerUp', 0.9, 0.7); for (let i = 0; i < 22; i++) { const o = V((Math.random() - 0.5) * 3, (Math.random() - 0.5) * 3, 0); fx.bit(muzzle.clone().add(o), o.clone().multiplyScalar(-3.2), i % 2 ? '#80f0ff' : '#ffffff', { life: 0.34, drag: 0 }); if (i % 6 === 0) fx.flash(muzzle, '#80e0ff', 14 + i * 3); await sleep(26); } noise('chargeShot'); a.pose = 'after'; fx.beam(muzzle, to, '#80e8ff', 0.75, 0.42); fx.beam(muzzle, to, '#ffffff', 0.3, 0.36); fx.burst(to, ['#a0f0ff', '#ffffff'], { n: 50, speed: 9 }); fx.ring(to, '#a0f0ff', 2.2, 0.4, false); fx.flash(to, '#80e0ff', 120); fx.shake = 0.7; await sleep(110); break;
      case 'flame': a.pose = 'attack'; noise('flame'); for (let i = 0; i < 16; i++) { const d = to.clone().sub(muzzle).multiplyScalar(2.1).add(V(0, (Math.random() - 0.4) * 2, 0)); for (let k = 0; k < 3; k++) fx.bit(muzzle, d.clone().multiplyScalar(0.8 + Math.random() * 0.4), ['#ff7a20', '#ffd040', '#ff4018'][k], { life: 0.5, size: 0.26, drag: 0.4 }); if (i % 4 === 0) fx.flash(muzzle.clone().lerp(to, i / 16), '#ff7020', 70); await sleep(22); } fx.burst(t.home, ['#ff6a20', '#ffd040', '#ff3010'], { n: 60, up: 5, speed: 2.4, spread: 0.6, size: 0.2, g: -3 }); fx.flash(to, '#ff7020', 130); await sleep(120); break;
      case 'frost': await cast('#8ae0ff', 330); noise('freeze'); for (let i = 0; i < 6; i++) { const p = to.clone().add(V((Math.random() - 0.5) * 1.6, 0, 0)); fx.beam(p.clone().add(V(-dir * 1.4, 4, 0)), p, '#b0f0ff', 0.2, 0.26); fx.burst(p, ['#c0f4ff', '#ffffff'], { n: 9, speed: 3, g: 6 }); await sleep(45); } fx.ring(t.home, '#a0ecff', 2.2); fx.flash(to, '#80d8ff', 110); break;
      case 'quake': a.pose = 'wind'; await this.slide(a, a.home.clone().add(V(dir * 0.6, 0, 0)), 240, 1.7); a.pose = 'attack'; noise('quake'); fx.shake = 1; for (let i = 0; i < 9; i++) { const x = a.home.x + dir * (1 + i * 1.05); for (const z of [10.4, 12, 13.8]) fx.burst(V(x, 0.1, z), ['#d0a070', '#ffd8a0', '#806050'], { n: 6, up: 5, speed: 1.6, g: 12, size: 0.18, glow: 1.2 }); await sleep(32); } break;
      case 'spanner': case 'arm': case 'stamp': case 'axe': case 'bump': await rush(look === 'arm' || look === 'stamp' ? 1.9 : 1.1); noise('punch', look === 'spanner' ? 1 : 0.75); fx.burst(to, ['#ffffff', '#ffe0a0'], { n: 16, speed: 6 }); fx.ring(to, look === 'stamp' ? '#ff5050' : '#ffffff', look === 'bump' ? 1 : 1.5, 0.3, false); if (look !== 'spanner' && look !== 'bump') { fx.shake = 0.8; fx.slash(to, '#ffe0a0', -1, 3); } await sleep(50); break;
      case 'turret': a.pose = 'cast'; noise('door', 1.6); for (let i = 0; i < 4; i++) { fx.burst(a.home.clone().add(V(-0.9, 0.3, 0.6)), ['#ffd860', '#80f0d8'], { n: 10, up: 2, speed: 2, g: 6 }); await sleep(100); } break;
      case 'oil': await cast('#a080d0', 300); noise('whoosh', 0.7); await each((x) => { fx.ring(x.home, '#8060c0', 2, 0.6); fx.burst(x.home, ['#604090', '#9070d0'], { n: 26, up: 1.6, speed: 3, g: 5, glow: 1 }); }); break;
      case 'heal': await cast('#80ffa0', 380); noise('checkpoint', 1.1, 0.6); await each((x, p) => { fx.burst(p, ['#80ffa0', '#e0ffe0', '#ffe080'], { n: 26, up: 2.4, speed: 1.4, spread: 0.6, g: -2, life: 0.9 }); fx.ring(x.home, '#80ffa0', 1.6); fx.flash(p, '#80ff90', 45); }); await sleep(140); break;
      case 'zap': a.pose = 'wind'; noise('pip_chirp', 1, 0.6); await sleep(90 * rest); a.pose = 'attack'; noise('zap'); fx.bolt(muzzle, to, '#ffee60'); fx.flash(to, '#ffee80', 60); await sleep(50); break;
      case 'storm': await cast('#ffee60', 420); noise('zap', 0.8); for (let i = 0; i < 9; i++) { const x = at[i % at.length], p = this.mid(x); fx.bolt(p.clone().add(V((Math.random() - 0.5) * 2, 6, 0)), p, i % 2 ? '#ffee60' : '#c0e8ff'); fx.flash(p, '#fff0a0', 120); fx.shake = 0.5; if (i % 3 === 0) noise('zap', 0.8 + i * 0.05, 0.7); await sleep(55); } break;
      case 'barrier': await cast('#80c0ff', 260); noise('powerUp', 1.2, 0.5); await each((x, p) => { fx.ring(p, '#90d0ff', 1.3, 0.7, false); x.s.flash('#80c0ff', 0.8); }); await sleep(160); break;
      case 'hurry': a.pose = us ? 'win' : 'cast'; noise(us ? 'pip_trill' : 'whoosh'); await each((x, p) => { for (let i = 0; i < 26; i++) fx.bit(p.clone().add(V(2 + Math.random() * 2, (Math.random() - 0.5) * 1.6, 0)), V(-9 - Math.random() * 5, 0, 0), '#ffe060', { life: 0.4, drag: 0 }); x.s.flash('#ffe060', 0.9); }); await sleep(320); break;
      case 'snip': await rush(1); noise('whoosh', 1.6); fx.slash(to, '#ff9ad0', 0.8); fx.slash(to, '#ffffff', -0.7, 2.4); await sleep(50); break;
      case 'crop': a.pose = 'cast'; noise('rpgSpell', 0.8, 0.5); await each((x, p) => fx.frame(p, '#ff9ad0', x.s.mesh.scale.x * 0.8, x.s.height, 0.55), 40); await sleep(330); noise('deflect', 1.4); fx.shake = 0.5; await each((_x, p) => { fx.slash(p, '#ffc0e8', 0, 4); fx.burst(p, ['#ff9ad0', '#ffffff'], { n: 20, speed: 5 }); }, 20); break;
      case 'delete': a.pose = 'cast'; noise('glitch'); this.zoomTo = 0.8; fx.frame(to, '#d0b0ff', t.s.mesh.scale.x, t.s.height, 0.9); for (let i = 0; i < 18; i++) { fx.beam(a.s.pos.clone().add(V(dir * 0.8, 1.6, 0.3)), to.clone().add(V((Math.random() - 0.5) * 1.4, (Math.random() - 0.5) * 1.4, 0)), '#c0a0ff', 0.07, 0.14); t.s.flash('#1a0830', (i % 3) / 2); if (i % 5 === 0) fx.flash(to, '#a070ff', 70); await sleep(38); } fx.burst(to, ['#c0a0ff', '#ffffff', '#6030c0'], { n: 70, speed: 9, size: 0.2 }); fx.ring(to, '#c0a0ff', 3, 0.4, false); fx.shake = 1; noise('explode', 1.2); break;
      case 'look': a.pose = 'cast'; noise('perfect', 0.8, 0.5); await each((x, p) => { fx.frame(p, '#90ffe0', x.s.mesh.scale.x * 0.7, x.s.height * 0.9, 0.7); fx.flash(p, '#90ffe0', 40); }); await sleep(420); break;
      case 'spores': case 'dust': { a.pose = 'attack'; const c = look === 'spores' ? ['#b0f060', '#e8ff90'] : ['#fff0c0', '#e0c890']; noise('whoosh', 0.7); for (let i = 0; i < 12; i++) { for (let k = 0; k < 6; k++) fx.bit(this.mid(a), V(dir * (5 + Math.random() * 6), 1 + Math.random() * 2.4 - 0.8, (Math.random() - 0.5) * 5), c[k % 2], { life: 1, size: 0.13, g: 1.4, drag: 0.9, glow: 1.4 }); await sleep(36); } await sleep(160); break; }
      case 'ticket': a.pose = 'attack'; noise('whoosh', 1.4); for (let i = 0; i < 5; i++) { const p = this.mid(a); fx.beam(p, to.clone().add(V(0, (i - 2) * 0.2, 0)), '#ffe0a0', 0.1, 0.2); fx.burst(to, ['#fff0c0', '#ffc860'], { n: 6 }); await sleep(45); } break;
      case 'parcel': { a.pose = 'attack'; const big = this.now === 'xmas' || this.now === 'special', n = big ? 3 : 1; for (let k = 0; k < n; k++) { noise('whoosh', 1.2 + k * 0.1, 0.6); for (let i = 0; i < 8; i++) { const f = (i + 1) / 8; for (const x of at) { const p = this.mid(a).lerp(this.mid(x), f); p.y += Math.sin(f * Math.PI) * 1.5; fx.bit(p, V(0, 0, 0), i % 2 ? '#d8a868' : '#f0c890', { life: 0.16, size: 0.42, drag: 0 }); } await sleep(22 * rest); } await each((_x, p) => { fx.burst(p, ['#f0c890', '#ffffff', '#ff8a7a'], { n: big ? 20 : 14, speed: 6, g: 7 }); fx.ring(p, '#ffe0a0', 1.4, 0.3, false); }, 12); noise('punch', 0.85 + k * 0.1, 0.8); fx.shake = big ? 0.7 : 0.4; } break; }
      case 'hold': a.pose = 'attack'; noise('powerDown', 0.8); fx.flash(this.mid(a), '#ff4030', 110); fx.ring(a.home, '#ff5040', 5, 0.9); this.banner(`${a.u.name} is winding up to something big`, 1700); for (let i = 0; i < 10; i++) { fx.burst(this.mid(a), ['#ff6040', '#ffc060'], { n: 6, speed: 3, spread: 1.4, g: -3 }); await sleep(100); } break;
      case 'toll': { await rush(1.1); const big = !again && at.length === 1 && SKILLS.strike.look === look && this.now === 'strike'; for (let i = 0; i < (big ? 5 : 1); i++) { noise('bell', big ? 0.7 + i * 0.05 : 1.5, big ? 1 : 0.7); fx.ring(to, '#ffe080', 1.6 + i * 0.6, 0.45, false); fx.burst(to, ['#ffe080', '#ffffff'], { n: 14, speed: 6 }); fx.shake = big ? 0.8 : 0.25; await sleep(big ? 170 : 60); } break; }
      case 'rewind': await cast('#c0d8ff', 420); noise('whoosh', 0.6); await each((x, p) => { for (let i = 0; i < 24; i++) { const w = (i / 24) * 6.3, o = V(Math.cos(w) * 1.5, Math.sin(w) * 1.5, 0.2); fx.bit(p.clone().add(o), V(-o.y * 4, o.x * 4, 0), i % 2 ? '#c0d8ff' : '#ffffff', { life: 0.6, drag: 0.4 }); } fx.ring(p, '#c0d8ff', 1.5, 0.6, false); x.s.flash('#c0d8ff', 0.8); }, 90); noise('checkpoint', 0.8); await sleep(200); break;
      case 'cold': await cast('#a0e8ff', 320); noise('wind'); for (let i = 0; i < 16; i++) { for (let k = 0; k < 7; k++) fx.bit(V(MID.x - dir * 5 + Math.random() * 3, 0.4 + Math.random() * 3.4, 9 + Math.random() * 6), V(dir * (13 + Math.random() * 7), -0.6, 0), k % 2 ? '#c8f4ff' : '#ffffff', { life: 0.75, drag: 0.1, size: 0.13 }); await sleep(28); } noise('freeze'); await each((x, p) => { fx.burst(p, ['#a0ecff', '#ffffff'], { n: 18, speed: 4 }); x.s.flash('#a0e8ff', 0.8); fx.flash(p, '#90e0ff', 60); }, 30); break;
      case 'ring': a.pose = 'cast'; await each((x, p) => { for (let i = 0; i < 3; i++) fx.ring(p, i % 2 ? '#ffffff' : '#ffd86a', 1.1 + i * 0.7, 0.5 + i * 0.12, false); x.s.flash('#ffd86a', 0.6); }, 30); for (let i = 0; i < 4; i++) { noise('bell', i % 2 ? 1.9 : 1.6, 0.6); fx.shake = 0.25; await sleep(85); } break;
      case 'peck': await rush(0.8); for (let i = 0; i < 3; i++) { fx.burst(to.clone().add(V(0, (i - 1) * 0.3, 0)), ['#ffffff', '#ffe0a0'], { n: 7, speed: 4 }); noise('punch', 1.4 + i * 0.1, 0.5); await sleep(60); } break;
      case 'wave': a.pose = 'attack'; noise('splash'); for (let i = 0; i < 16; i++) { const x = a.home.x + dir * (0.8 + i * 0.75); for (let z = 9; z < 15; z += 1) fx.burst(V(x, 0.2, z), ['#80d8ff', '#e0f8ff', '#40a0d0'], { n: 3, up: 4.6, speed: 1.4, g: 9, size: 0.2, glow: 1.4 }); await sleep(24); } fx.shake = 0.8; break;
      case 'cord': a.pose = 'attack'; noise('whoosh', 0.8); for (let i = 0; i < 5; i++) { for (const x of at) fx.bolt(muzzle.clone().add(V(0, (i - 2) * 0.4, 0)), this.mid(x), ['#ff6a6a', '#ffd060', '#6ac0ff'][i % 3]); noise('zap', 0.7 + i * 0.08, 0.5); fx.shake = 0.35; await sleep(62); } break;
      case 'case': await rush(1); noise('door', 0.8); fx.slash(to, '#ffd0a0', 1.4, 3); fx.slash(to, '#ffd0a0', -1.4, 3); fx.shake = 0.5; noise('punch', 0.7); await sleep(70); break;
      case 'scribble': a.pose = 'attack'; noise('glitch', 1.5, 0.5); for (let i = 0; i < 9; i++) { for (const x of at) { const p = this.mid(x); fx.beam(p.clone().add(V((Math.random() - 0.5) * 2, (Math.random() - 0.5) * 2, 0.2)), p.clone().add(V((Math.random() - 0.5) * 2, (Math.random() - 0.5) * 2, 0.2)), i % 2 ? '#ffffff' : '#90a0ff', 0.07, 0.3); } await sleep(34); } fx.shake = 0.4; break;
      case 'rub': await rush(1); for (let i = 0; i < 6; i++) { fx.slash(to.clone().add(V((i % 2 ? 0.3 : -0.3), 0, 0)), '#ffb0c8', i % 2 ? 0.3 : -0.3, 2.6); fx.burst(to, ['#ffb0c8', '#ffffff'], { n: 6, g: 8, speed: 3 }); if (i % 2) noise('whoosh', 1.5, 0.4); await sleep(48); } break;
      case 'ink': a.pose = 'attack'; noise('splash', 0.7); await each((_x, p) => { fx.burst(p, ['#6040ff', '#3020a0', '#a090ff'], { n: 34, speed: 6, g: 9, size: 0.2, glow: 1.1 }); fx.ring(p, '#7060ff', 1.7, 0.4, false); }, 45); fx.shake = 0.5; break;
      case 'copy': await cast('#ffffff', 420); noise('laser'); for (let i = 0; i < 12; i++) { const x = at[i % at.length], p = this.mid(x); fx.beam(muzzle, p, ['#ffffff', '#ffb0e0', '#a0ffe0', '#ffe080'][i % 4], 0.22, 0.2); fx.burst(p, ['#ffffff', '#c0c8ff'], { n: 8, speed: 6 }); if (i % 3 === 0) { fx.flash(p, '#ffffff', 110); fx.shake = 0.6; } await sleep(42); } break;
      case 'revolve': a.pose = 'attack'; noise('whoosh', 0.6); for (let i = 0; i < 12; i++) { const p = this.mid(a); fx.slash(p.clone().add(V(dir * i * 0.55, 0, 0)), i % 2 ? '#ffc040' : '#ff6040', i * 0.7, 6); a.s.mesh.scale.x = Math.abs(a.s.mesh.scale.x) * (i % 2 ? -1 : 1); fx.shake = 0.5; if (i % 3 === 0) noise('whoosh', 0.7 + i * 0.05); await sleep(52); } a.s.mesh.scale.x = Math.abs(a.s.mesh.scale.x); noise('quake'); fx.shake = 1.1; for (const x of at) fx.burst(this.mid(x), ['#ffc040', '#ffffff'], { n: 16, speed: 7 }); break;
    }
  }

  /** `quick`: it wasn't much of a fight, so it isn't much of a fuss either. */
  private async won(quick = false): Promise<void> {
    play('won', false); this.g.tally.won++;
    // One of them's pleased about it
    const glad = this.b.alive('us').filter((u) => u.key !== 'ultraguy');
    if (glad.length) setTimeout(() => bwee(glad[Math.floor(Math.random() * glad.length)].key, 'win'), 650);
    for (const a of this.actors.values()) if (a.u.side === 'us' && a.u.hp > 0) a.pose = 'win';
    this.party.style.display = 'none';
    this.aim = V(26.6, 0, 13); this.zoomTo = 0.66;
    const w = this.b.finish(), up = gain(this.g, w.xp);
    this.g.bolts += w.bolts;
    for (const i of w.found) this.g.bag[i]++;
    await sleep(quick ? 160 : 500);
    const s = el('win spoils', `<b>THEIR TURN’S OVER</b><div>${w.xp} EXPERIENCE · ${w.bolts} BOLTS</div>${w.found.map((i) => `<div>Found: ${ITEMS[i].name}</div>`).join('')}`);
    await (quick ? moment(1500) : anyKey()); s.remove();
    if (up.to > up.from) {
      noise('clear');
      for (const a of this.actors.values()) if (a.u.side === 'us') this.fx.burst(this.mid(a), ['#ffe080', '#ffffff'], { n: 24, up: 3, speed: 2, g: -1 });
      const l = el('win spoils', `<b>LEVEL ${up.to}!</b><div>Everybody’s a bit better at it.</div>${up.learned.map((x) => `<div>${HEROES[x.who].name}${x.and ? ` and ${HEROES[x.and].name} worked out` : ' learned'} <span style="color:#ffd86a">${SKILLS[x.skill].name}</span></div>`).join('')}`);
      await sleep(250); await anyKey(); l.remove();
    }
  }
  dispose(): void { clearRings(); document.body.classList.remove('big'); for (const h of this.hud) h.remove(); document.querySelectorAll('.num,.banner').forEach((e) => e.remove()); for (const a of this.actors.values()) a.s.dispose(); for (const s of this.world.sprites.values()) s.dispose(); this.world.dispose(); }
}
