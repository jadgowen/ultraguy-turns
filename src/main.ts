// ULTRAGUY: TAKING TURNS. Starts it all up, and says what comes after what.
import '@fontsource/jersey-15/400.css';
import './style.css';
import { kept, wear } from './ui/look';
import { FOLK, cull, dash, guy, pip, rivet, stile, tock } from './art/cast';
import { KINDS, hero, wearing } from './art/ug';
import { hand } from './art/hand';
import { FOE_ART, nextDone } from './art/foes';
import { plainly, type On } from './art/worn';
import { gearShows } from './prefs';
import type { Sheet } from './art/pix';
import { BattleScene } from './battleScene';
import { Field } from './field';
import { type GearId, FOES, HARDLY, ODDS, GEAR, HEROES, ITEMS, PACKS, gearDoes, type FoeId, type HeroId, type ItemId, type PackId, type SkillId } from './game/data';
import { HAD, getMap, hasMap } from './game/maps';
import { award } from './game/trophies';
import { again, bestow, count, gain, join, lately, level, newGame, rest, xpFor, type Game } from './game/party';
import { HOW_NAMES } from './game/tough';
import { hold, gone, PUZZLES, padded, pitch, pull, puzzleOf } from './game/puzzles';
import { lift, listen, pollPad, press, touchPads } from './input';
import { key } from './ui/keys';
import { GRADES, Stage } from './render/stage';
import { Rehearsal } from './rehearsal';
import { SLOTS, latest, load, save as write, taken, useSlot } from './save';
import { hush, noise, play, type Tune } from './sound';
import { rumble } from './rumble';
import { CHESTS, ENTER, FINDS, KEYS, NOTES, SOLVED, SPOTS, TALK, THINGS, goal } from './story';
import { HOLDS } from './story/nine';
import { saying } from './story/fires';
import { ODD_AT, jobs } from './story/odd';
import { ROUTES, roads } from './story/roads';
import { SHOPS } from './story/shops';
import { Cue, Lost, type Scene, type Theatre } from './story/cue';
import { AGAIN, opening } from './story/one';
import { beginning } from './art/pictures';
import { ending } from './art/endings';
import { bringIn, copyOut } from './ui/backup';
import { CUP, openMenu } from './ui/menu';
import { pictures } from './ui/pictures';
import { openShop } from './ui/shop';
import { VOICES, stagehand, anyKey, ask, choose, clock, el, face, place, say, sleep } from './ui/ui';
hand();
wear(kept());

const stage = new Stage(document.getElementById('stage')!);
let field: Field | null = null, fight: BattleScene | null = null, g: Game = newGame();
/** Something's going on: no menu, no walking off. */
let busy = false;

// Pictures of everybody, drawn once each
const drawn = new Map<string, Sheet>();
const ug = () => KINDS[(import.meta.env.DEV && (new URLSearchParams(location.search).get('ug') as keyof typeof KINDS | null)) || wearing()];
const CAST: Record<string, () => Sheet> = { ...FOLK, ...FOE_ART, guy: () => guy(ug()), guy_red: () => guy(ug(), '#d8384a'), guy_blue: () => guy(ug(), '#3a78e0'), guy_green: () => guy(ug(), '#3aa060'), guy_yellow: () => guy(ug(), '#f0c030'),
  next_orange: nextDone(['#ffe8b0', '#ffb84a', '#f28c28', '#a8501c']), next_blue: nextDone(['#d8f4ff', '#78c0f8', '#4088d8', '#285090']), next_green: nextDone(['#e8ffd0', '#98e080', '#50a860', '#2c6848']), next_pink: nextDone(['#ffe8f4', '#ffa8d0', '#e068a8', '#904070']) };
/** Everybody who gets changed. */
const WARDROBE: Record<HeroId, (on: On) => Sheet> = { ultraguy: (on) => hero(ug(), undefined, on), rivet, pip, cull, tock, dash, stile };
/** What they've got on, or would have. */
const outfit = (id: string, on = g.on): On => (gearShows.is() === 'SHOWS' ? plainly(on[id as HeroId]) : {});
const art = (id: string, on?: Game['on']): Sheet => {
  const hero_ = Object.hasOwn(WARDROBE, id), o = hero_ ? outfit(id, on) : {}, k = hero_ ? `${id} ${o.hands ?? ''} ${o.body ?? ''} ${o.extra ?? ''}` : id;
  if (!drawn.has(k)) drawn.set(k, hero_ ? WARDROBE[id as HeroId](o) : CAST[id]());
  return drawn.get(k)!;
};
const VOICE: Record<string, [name: string, pitch: number, cls?: string, pic?: string]> = {
  rivet: ['RIVET', 330], pip: ['PIP', 880], pipstill: ['PIP', 880], cull: ['CULL', 130, 'cull'], tock: ['TOCK', 520], tick: ['TICK', 660], mayor: ['THE MAYOR', 210], dot: ['DOT', 400], percy: ['PERCY', 280], plum: ['PLUM', 420], wick: ['WICK', 170], miles: ['MILES', 190], reed: ['REED', 230],
  bram: ['BRAM', 160], agnes: ['AGNES', 350], pike: ['PIKE', 240], june: ['JUNE', 440, '', 'twin'], hob: ['HOB', 175], hob2: ['HOB', 175, '', 'hob'], nan: ['NAN', 390], mo: ['MO', 620], flo: ['FLO', 680], beryl: ['BERYL', 310], touter: ['TICKET TOUT', 270, '', 'tout'], grind: ['THE DAILY GRIND', 70, 'cull'], horn: ['THE LOUDSPEAKER', 90, 'cull', 'none'], firstcome: ['FIRST COME', 300], firstserved: ['FIRST SERVED', 285],
  guy: ['GUY', 230], nought: ['NOUGHT', 380], cross: ['CROSS', 290], shopping: ['A SHOPPING LIST', 360], lady: ['A LADY ON A STAMP', 420], moggy: ['HALF A CAT', 610], seal: ['THE SEAL', 180], fullstop: ['THE FULL STOP', 60, 'cull'], ending: ['THE END', 42, 'cull'], comma: ['THE COMMA', 300],
  fingerpost: ['THE FINGERPOST', 310], fret: ['THE SEA FRET', 540], leaves: ['LEAVES ON THE LINE', 430], writersblock: ['WRITER’S BLOCK', 105, 'cull'], spiderplant: ['THE SPIDER PLANT', 240], chainletter: ['THE CHAIN LETTER', 88, 'cull'], temper: ['LOST TEMPER', 460], vending: ['THE VENDING MACHINE', 120, 'cull'], bagforlife: ['BAG FOR LIFE', 135, 'cull'], bigmarrow: ['THE MARROW', 140], gotaway: ['THE ONE THAT GOT AWAY', 200], revolving: ['THE REVOLVING DOOR', 510], hoover: ['THE HOOVER', 78, 'cull'], gnome: ['A GNOME', 340],
  stile: ['STILE', 600], ogden: ['OGDEN', 165], ida: ['IDA', 370], tuppence: ['TUPPENCE', 720], maude: ['MAUDE', 340], bert: ['BERT', 200], des: ['DES', 250], fern: ['FERN', 410], board: ['THE BOARD', 95, 'cull'], jobsworth: ['WINDOW NINE', 150, 'cull'], misslay: ['MISS LAY', 330], bill: ['BILL', 700], audit: ['THE AUDIT', 85, 'cull'], dash: ['DASH', 560], franker: ['THE FRANKER', 75, 'cull'], headtout: ['HEAD TOUT', 260], turnstile: ['TURNSTILE', 80, 'cull'], voice: ['A VOICE', 480, 'phone', 'none'], operator: ['THE OPERATOR', 480, 'phone'], nextv: ['', 700, 'small', 'none'], next: ['NEXT', 700, 'small'], idea: ['SOMEBODY WAITING', 600], backlog: ['THE BACKLOG', 200], joy: ['JOY', 480], major: ['THE MAJOR', 330], norm: ['NORM', 180], vi: ['VI', 460], salt: ['SALT', 150], bea: ['BEA', 380], april: ['APRIL', 430, '', 'twin'], tarry: ['CAPTAIN TARRY', 155], edie: ['EDIE', 400], redpen: ['THE RED PEN', 170], stapler: ['THE STAPLER', 120, 'cull'], drafta: ['GO NUMBER TWO', 300], draftb: ['GO NUMBER FIVE', 220], draftc: ['GO NUMBER SEVEN', 340], grandson: ['SOMEBODY’S GRANDSON', 520], cuckoo: ['THE CUCKOO', 640], answerphone: ['THE ANSWERPHONE', 140, 'cull'], tape: ['ON THE TAPE', 300, 'phone', 'none'], hetty: ['HETTY', 340], ollie: ['OLLIE', 620], brew: ['BREW', 300], gus: ['GUS', 170],
};
stagehand.speaks = (who, mood, act) => { if (!fight) field?.speaks(who, mood, act); };
/** Them talking. (Drawn when they first do) */
const feelings = new WeakMap<Sheet, Sheet>();
for (const [id, [name, pitch, cls, pic]] of Object.entries(VOICE)) { const key = pic ?? (id === 'pipstill' ? 'pip' : id); VOICES[id] = { name, pitch, cls: cls ?? '', art: key === 'none' ? undefined : (mood, open) => { const s = art(id === 'next' ? ['orange', 'blue', 'green', 'pink'].map((k) => `next_${k}`).find((k) => g.flags[k]) ?? key : id === 'guy' ? ['red', 'blue', 'green', 'yellow'].filter((k) => g.flags[`scarf_${k}`]).map((k) => `guy_${k}`)[0] ?? key : key), foe = !('s0' in s.names); if (s.moods) { if (!feelings.has(s)) feelings.set(s, s.moods()); return face(feelings.get(s)!, `${mood ?? 'calm'}${+!!open}`, key === 'pip' || foe); } return face(s, foe ? 'idle0' : 's0', foe || key === 'pip'); } }; }

const over = async (ms: number, f: (k: number) => void): Promise<void> => { const t0 = performance.now(); for (;;) { const k = Math.min(1, (performance.now() - t0) / ms); f(k); if (k >= 1) return; await sleep(12); } };
const dark = (ms = 320): Promise<void> => over(ms, (k) => { stage.fade = k; });
const light = (ms = 450): Promise<void> => over(ms, (k) => { stage.fade = 1 - k; });

function enter(map: string, x: number, z: number, way: 's' | 'n'): void {
  field?.dispose();
  Object.assign(g, { map, x, z });
  if (!(g.been ??= []).includes(map)) g.been.push(map);
  const m = getMap(map);
  field = new Field(m, g, art, { fight: (k) => void bump(k, m.arena ?? 'wood'), exit: (to, ex, ez, f) => void go(to, ex, ez, f), moved: pushed }, way);
  field.free = false;
  field.snap();
  stage.grade(GRADES[m.mood]);
  tune();
}
// Nobody ever has to think about saving ------------------------------------------------------------------------------------------
/** `playing`: there's a game to keep (there isn't, on the title). `scenes`: how many deep in one. */
let playing = false, scenes = 0, marked = '', due = 0, asked = false;
/** Keeps it. The little sign only comes up when there's something new worth keeping. */
const news = (): string => `${g.xp} ${Object.keys(g.flags).length} ${JSON.stringify(g.fire)}`;
function keep(): boolean {
  if (!playing) return true;
  const ok = write(g), now = news();
  if (ok && now !== marked) { marked = now; due = 1; }
  // Browsers have a clear out now and then. This asks them not to. (Firefox makes a song and dance of it, so it isn't asked)
  if (ok && !asked && !/firefox/i.test(navigator.userAgent)) { asked = true; void navigator.storage?.persist?.().catch(() => false); }
  return ok;
}
/** Once there's nothing in the way of it. */
function sign(): void {
  if (!due || busy || !field?.free) return;
  due = 0;
  document.querySelector('.kept')?.remove();
  const s = el('kept', 'SAVED'); setTimeout(() => s.remove(), 1900);
}
// Shutting the lid, or going to look at something else. (Half way through a scene or a fight, what's kept already is what counts.)
const away = (): void => { if (playing && !scenes && !fight && field && (field.free || document.querySelector('.full'))) { field.keep(); keep(); } };
addEventListener('pagehide', away);
document.addEventListener('visibilitychange', () => { if (document.hidden) away(); });

/** What it sounds like where you are. */
const tune = (): void => play(field!.map.music as Tune, true, field!.still);
const free = (): void => { field!.free = true; busy = false; fresh(); };
/** Somebody's got changed since they were last drawn. */
function fresh(): void { if (field!.party.some((s, i) => s.sheet !== art(i ? 'pip' : 'ultraguy'))) { field!.gather(); field!.snap(); } }
async function go(map: string, x: number, z: number, way: 's' | 'n'): Promise<void> {
  busy = true;
  noise('door', 0.9, 0.5);
  await dark();
  enter(map, x, z, way);
  keep();
  await sleep(120);
  // A new chapter puts its own lights up
  if (!['harbour', 'junction', 'back', 'desk'].includes(map) || g.flags[map]) { void light(); place(getMap(map).name); }
  for (const f of ENTER(map)) await scene(f);
  free();
}

/** Something's bumped into you. Nearly always, it's one of the usual. */
async function bump(k: PackId, where: string): Promise<void> {
  const rare = HARDLY[k], odd = rare && !g.flags[`rare:${rare}`] && Math.random() < ODDS, how = await battle(odd ? [rare] : PACKS[k][Math.floor(Math.random() * PACKS[k].length)], where, { bump: true });
  if (how !== 'lost') void light(300);
  if (odd && how === 'won') { g.flags[`rare:${rare}`] = true; await scene((c) => c.got(`It left something behind: ${pocket({ gear: FOES[rare].prize })}`)); keep(); }
  free();
}
// Trophies ------------------------------------------------------------------------------------------------------------------------
/** How long he's been stood there, and where. */
let stood = 0, spot = '';
/** Looks once a second, and only when there's nothing else on. One at a time: they're worth a look. */
setInterval(() => {
  if (!playing || busy || fight || scenes || !field?.free || document.hidden || document.querySelector('.trophy')) return;
  const here = `${g.map} ${field.pos.x.toFixed(2)} ${field.pos.z.toFixed(2)}`;
  stood = here === spot ? stood + 1 : 0; spot = here;
  if (stood === 120) count(g, 'still');
  prizes.push(...award(g));
  const t = prizes.shift();
  if (!t) return;
  noise('clear', 1.15, 0.6); rumble(0.4, 160);
  const w = el('win trophy', `<i>${CUP}</i><div><small>A TROPHY</small><b>${t.name}</b><p>${t.text}</p></div>`);
  setTimeout(() => w.classList.add('off'), 5200); setTimeout(() => w.remove(), 5600);
  keep();
}, 1000);
const prizes: ReturnType<typeof award> = [];

/** A fight. Leaves it dark, and whoever asked for it puts the lights back on. */
async function battle(foes: readonly FoeId[], where: string, o: Parameters<Theatre['fight']>[2] & { bump?: boolean } = {}): Promise<'won' | 'lost' | 'fled'> {
  busy = true;
  document.body.classList.remove('scene');
  field!.free = false; field!.hide(); field!.keep();
  // Later on, they've all got bigger ideas
  const ch = field!.map.ch;
  play(foes.some((k) => FOES[k].off) ? 'rare' : o.tune === 'boss' && ch > 5 ? 'boss2' : o.tune ?? (ch > 6 ? 'battle3' : ch > 3 ? 'battle2' : 'battle'));
  noise('encounter', 1, 0.9);
  await over(130, (k) => { stage.flash = Math.sin(k * Math.PI) * 0.8; });
  await over(720, (k) => { stage.swirl = k * k; stage.flash = Math.max(0, k - 0.75) * 4; });
  const mood = getMap(`arena_${where}`).mood;
  fight = new BattleScene(g, foes, where, art, o);
  if (import.meta.env.DEV) fight.b.only = (new URLSearchParams(location.search).get('move') as SkillId | null);
  stage.grade(GRADES[mood]);
  // (Having another go starts in the dark)
  stage.swirl = stage.fade = 0;
  void over(480, (k) => { stage.flash = 1 - k; });
  const how = await fight.fight();
  await dark(350);
  fight.dispose(); fight = null;
  stage.grade(GRADES[field!.map.mood]);
  tune();
  field!.reset();
  // Whoever turned up to help hasn't yet, if it all went wrong
  if (how === 'lost' && o.rescue) g.party = g.party.filter((m) => !o.rescue!.includes(m.id));
  if (how === 'lost' && o.boss) { const i = await ask('That didn’t go well.', [{ text: 'HAVE ANOTHER GO' }, { text: 'BACK TO THE LAST FIRE' }]); if (i !== 1) { rest(g); return battle(foes, where, o); } }
  if (how === 'lost') {
    // No going back to a save: back to the last fire, and nothing lost
    rest(g);
    const f = g.fire;
    enter(f.map, f.x, f.z, 's');
    await light();
    await say(g.party.length > 1 ? [['', 'Everybody wakes up by the fire. Somebody’s put a blanket over them.'], ['pip', 'bwee.']] : [['', 'He wakes up back where he last sat down. Everything’s where he left it. It would be.']]);
  }
  // (A story one's kept by whoever asked for it, once it's written down who won)
  if (!scenes || how === 'lost') keep();
  return how;
}

// Scenes, talking to people, and opening things --------------------------------------------------------------------------------
const theatre: Theatre = {
  travel: (map, x, z, way) => go(map, x, z, way),
  get g() { return g; }, art, field: () => field!, dark, light, go: enter, save: keep, ending: () => ended(g), again: () => { afresh = true; },
  flash: () => void over(500, (k) => { stage.flash = 1 - k; }),
  async fight(foes, where, o) {
    // Won it, and then went off before the end of the scene: nobody has to do that twice
    const beat = `beat:${g.map}:${foes.join('+')}`;
    if (g.flags[beat]) { await dark(300); await light(500); return true; }
    const how = await battle(foes, where, o);
    if (how === 'lost') return false;
    g.flags[beat] = true; keep();
    if (!foes.some((f) => FOES[f].boss)) await light(300); else { stage.fade = 1; void sleep(60).then(() => { if (stage.fade === 1) void light(600); }); }
    document.body.classList.add('scene');
    return true;
  },
};
/** Somebody's said AND. */
let afresh = false;
const cue = new Cue(theatre);
async function scene(f: Scene): Promise<void> {
  busy = true; scenes++; field!.free = false; field!.hide();
  document.body.classList.add('scene');
  try { await f(cue); } catch (e) { if (!(e instanceof Lost)) throw e; } finally {
    scenes--;
    document.body.classList.remove('scene');
    field!.shot = null; field!.loose = false;
    if (stage.fade > 0) await light(300);
    field!.keep(); keep();
  }
}

async function use(): Promise<void> {
  const f = field!, n = f.near;
  if (!n || busy) return;
  busy = true; f.free = false; f.hide();
  noise('move');
  // An odd job, if there's one going
  const odd = ODD_AT[n.kind === 'npc' ? n.npc.id : n.id]?.(g);
  if (odd) { if (n.kind === 'npc') f.turn(n.npc.id); await scene(odd); if (afresh) { afresh = false; await dark(1200); g = again(g); return begin(); } keep(); free(); return; }
  if (n.kind === 'npc') {
    f.turn(n.npc.id); const four = !!g.flags.four;
    await scene(TALK[n.npc.id] ?? (async () => undefined));
    // (Not straight after she's found the ticket. It isn't the moment)
    if (SHOPS[n.npc.id] && four === !!g.flags.four) await openShop(g, SHOPS[n.npc.id], f.map.ch, art);
  } else if (CHESTS[n.id]) await chest(n.id);
  else if ((n.what === 'switch' || n.what === 'drawer') && puzzleOf(n.id)) await lever(n.id);
  else if (n.what === 'fire') { await camp('Sat by the fire. Everybody’s mended.'); await round(); }
  else if (n.what === 'hauler') await (HAD(g.flags) ? scene(THINGS.hauler6) : g.flags.ch2 ? drive() : scene(THINGS.hauler));
  else if (BEDS.has(n.id)) { const was = g.map; if (THINGS[n.id]) await scene(THINGS[n.id]); if (g.map === was) await camp('Had a lie down. Everybody’s mended.'); }
  else if (FINDS[n.id]) await search(n.id);
  else if (n.what === 'door' && !THINGS[n.id]) { noise('deflect', 0.6, 0.4); await scene((c) => c.say(['', NOBODY[knocks++ % NOBODY.length]])); }
  else if (SHOPS[n.id]) await openShop(g, SHOPS[n.id], f.map.ch, art);
  else await scene(THINGS[n.id] ?? (async () => undefined));
  keep();
  free();
}
const BEDS = new Set(['inn_bed', 'inn_bed2', 'n_bed', 'bb_bed', 'th_bed1', 'th_bed2', 'bt_bed', 'lw_bed', 'lw_bed2', 'gy_bed']);
/** Doors that don't open. */
const NOBODY = ['It’s locked. There’s a light on, but it’s been on a while.', 'Knock knock. Nobody.', 'It’s locked. Somebody’s left their boots out, so somebody’s in, or somebody’s cold.'];
let knocks = 0;
/** One of a set, and what it opens. */
async function lever(id: string): Promise<void> {
  const p = puzzleOf(id)!, f = field!;
  if (p.how === 'hold') return handle(id);
  const r = pull(g, id);
  if (r.how === 'already') { noise('deflect', 0.7, 0.4); await scene((c) => c.say(['', g.flags[p.id] ? 'It’s done what it’s for.' : 'That one’s down already.'])); return; }
  if (p.how === 'gates') return rolls(id);
  if (p.how === 'tune') {
    f.world.flip(id, true); noise('bell', pitch(p, id), 0.8); await sleep(240); if (r.how !== 'done') f.world.flip(id, false);
    if (r.how === 'on') return;
  }
  if (p.look) { f.world.flip(id, true); noise('door', 1.6, 0.6); await sleep(320); await scene((c) => c.say(['', p.look![id]])); }
  for (const s of r.moved) f.world.flip(s, !!g.flags[`on:${s}`] || (p.how === 'tune' && r.how === 'done'));
  f.lines();
  noise('door', 1.5, 0.7); if (r.how !== 'wrong' && p.how !== 'tune') noise('select', 1 + p.of.indexOf(id) * 0.12, 0.6);
  await sleep(260);
  if (r.how === 'wrong') { noise('powerDown', 1.2, 0.6); f.shake = 0.3; await scene((c) => c.say(['', p.wrong ?? 'Clunk. They’ve all gone back.'])); }
  if (r.how === 'done') await opened(p.id);
}
/** Somebody's got to stop there, and keep hold of it. And somebody's got to come back for them. */
async function handle(id: string): Promise<void> {
  const h = hold(g, id), f = field!;
  if (!h) { noise('deflect', 0.7, 0.4); return scene((c) => c.say(['', 'There’s nobody left to ask. It’ll have to be somebody who’s already holding something.'])); }
  if (h.on) f.holding(id, h.who);
  await scene((c) => HOLDS(c, h.who, h.on));
  if (!h.on) f.holding(id);
  await rolls(id);
}
/** Shelves on wheels: whatever that handle does, one after the other, so you can see. */
async function rolls(id: string): Promise<void> {
  const f = field!, on = !!g.flags[`on:${id}`], of = f.map.things.filter((t) => t.kind === 'roller' && t.until!.split('|').some((u) => u.endsWith(`on:${id}`))), st = f.map.things.filter((t) => t.turns === `on:${id}`);
  f.world.flip(id, on); noise('door', 1.3, 0.7); await sleep(300);
  await scene(async (c) => {
    for (const t of of.filter((t) => f.world.rolled(t.id!) !== gone(g.flags, t.until!))) { c.look(t.x + t.h! / 2, t.z + 1, 0.95); await sleep(380); noise('crumble', 1.5, 0.45); await f.world.roll(t.id!, gone(g.flags, t.until!)); noise('deflect', 0.7, 0.4); c.shake(0.15); await sleep(180); }
    for (const t of st) { c.look(t.x + 1, t.z + 1, 0.95); await sleep(420); noise('door', 1.8, 0.6); await f.world.face(t, g.flags); noise('deflect', 1.1, 0.4); await sleep(200); }
    c.look();
  });
}
/** Whatever was in the way isn't. */
async function opened(id: string): Promise<void> {
  await scene(async (c) => {
    noise('perfect'); await sleep(350);
    for (const t of field!.map.things.filter((t) => t.until === id)) { c.look(t.x + (t.h ?? 1) / 2, t.z, 0.85); await sleep(650); noise('crumble', 0.8, 0.7); c.shake(0.4); await field!.world.sink(t.id!); await sleep(300); }
    c.look();
    await SOLVED[id]?.(c);
  });
}
/** Something's been pushed. Is that all of them? */
function pushed(): void {
  const f = field!, p = PUZZLES.find((x) => x.how === 'pads' && x.map === f.map.id && !g.flags[x.id]), at = [...f.blocks.values()];
  if (!p) return;
  const plates = p.of.map((id) => f.map.things.find((t) => t.id === id)!);
  if (plates.some((t) => at.some((b) => b.x === t.x && b.z === t.z))) noise('select', 1.2, 0.5);
  if (!padded(plates, at) || busy) return;
  g.flags[p.id] = true;
  void opened(p.id).then(free);
}
/** Puts it all in the bag, and says what it came to. */
function pocket(c: { bag?: Partial<Game['bag']>; bolts?: number; gear?: GearId }): string {
  const what: string[] = [];
  for (const [i, k] of Object.entries(c.bag ?? {})) { g.bag[i as ItemId] += k!; what.push(`${ITEMS[i as ItemId].name}${k! > 1 ? ` ×${k}` : ''}`); }
  if (c.bolts) { g.bolts += c.bolts; what.push(`${c.bolts} BOLTS`); }
  if (c.gear) { const who = bestow(g, c.gear), id = lately(g, c.gear), { name, who: whose } = GEAR[id]; what.push(name); return `${what.join(', ')}. (${gearDoes(id)}.) ${who ? `${HEROES[who].name}’s put it on.` : whose === 'any' ? 'Anybody could have it on: it’s in the menu, under EQUIP.' : `It’s for ${HEROES[whose].name}.`}`; }
  return `${what.join(', ')}.`;
}
/** Having a look in a pot. */
async function search(id: string): Promise<void> {
  const o = FINDS[id], was = `got:${id}`, some = o.bag || o.bolts || o.gear;
  if (g.flags[was]) return scene((c) => c.say(['', o.again ?? o.look]));
  await scene(async (c) => { await c.say(['', o.look]); if (some || o.again) g.flags[was] = true; if (some) await c.got(`Got ${pocket(o)}`); });
}
async function chest(id: string): Promise<void> {
  const c = CHESTS[id];
  field!.open(id); g.flags[id] = true;
  await sleep(250);
  if (c.bag || c.bolts || c.gear) await cue.got(`Inside: ${pocket(c)}`);
  if (c.note) { if (!g.notes.includes(c.note)) g.notes.push(c.note); await cue.got('There’s a bit of paper as well, screwed up, and smoothed out again.'); await note(c.note); }
}
async function note(n: number): Promise<void> { const w = el('note', `<b>${NOTES[n].name}</b>${NOTES[n].text}`); await sleep(200); await anyKey(); w.remove(); }
async function camp(text: string): Promise<void> { await dark(500); rest(g); count(g, 'fire'); noise('rest'); field!.keep(); g.fire = { map: g.map, x: g.x, z: g.z }; keep(); await sleep(350); await light(600); await say([['', text]]); }
/** Somebody's got something to say, and there's nothing else to do. */
async function round(): Promise<void> {
  const x = saying(g), who = x?.who.find((w) => w !== 'ultraguy');
  if (!x || !who) return;
  if ((await ask(x.who.length > 3 ? 'Nobody’s in a hurry to get up.' : `${HEROES[who].name}’s got something to say.`, [{ text: 'STAY A BIT' }, { text: 'GET GOING' }])) !== 0) return;
  await scene(async (c) => { await c.out('s'); await c.wait(250); const all = ['ultraguy', 'pip', ...g.party.map((m) => m.id)]; c.all('sit', ...all); await c.wait(350); await c.say(...x.say.map(([w, t, mood, act]) => [w, t, mood, act ?? 'sit'] as const)); c.all(null, ...all); g.flags[`fire:${x.id}`] = true; await c.in(); });
}
async function drive(): Promise<void> {
  const to = ROUTES.filter(([f, m]) => (!f || g.flags[f]) && hasMap(m) && getMap(m).stop);
  if (!g.party.some((m) => m.id === 'rivet')) { await say([['', 'RIVET’s got the keys.']]); return; }
  if (to.length < 2) { await say([['rivet', 'She’s ticking over nicely. Nowhere to be just yet, mind.']]); return; }
  const i = await ask('Where to, love?', to.map(([, m]) => ({ text: getMap(m).name, no: m === g.map })));
  if (i < 0) return;
  const m = getMap(to[i][1]);
  await go(m.id, m.stop![0], m.stop![1], 'n');
}

// The menu ----------------------------------------------------------------------------------------------------------
/** Somewhere to go through a thing, in the menu. Whoever asks for it says when they've done. */
let rehearsal: Rehearsal | null = null;
function rehearse(): Rehearsal {
  const r = (rehearsal = new Rehearsal(g, field!.map.arena ?? 'wood', art, stage)), { stop } = r;
  r.stop = () => { stop.call(r); rehearsal = null; stage.grade(GRADES[field!.map.mood]); stage.still = field!.still ? 1 : 0; };
  return r;
}
/** ULTRAGUY's got something else on. So has GUY, since he's him. */
function changed(look = true): void { if (look) count(g, 'dress'); for (const k of [...drawn.keys()]) if (/^(ultraguy|guy)/.test(k)) drawn.delete(k); field!.gather(); field!.snap(); }
async function menu(): Promise<void> {
  if (busy || !field?.free) return;
  busy = true; field.free = false; field.hide();
  noise('select');
  const how = await openMenu(g, { art, place: field.map.name, goal: goal(g), notes: g.notes.map((n) => NOTES[n]), keys: KEYS(g.flags), jobs: jobs(g), rehearse, changed, roads: () => roads(g, { map: g.map, x: field!.pos.x, z: field!.pos.z }, SPOTS, ENTER), save: () => { field!.keep(); return keep(); } });
  if (typeof how === 'object') { noise('whoosh', 0.8, 0.7); count(g, 'trip'); return go(how.map, how.x, how.z, how.face); }
  if (how === 'title' && (keep() || (await ask('It can’t save in this window. It’ll all go.', [{ text: 'STAY' }, { text: 'GO ANYWAY' }])) === 1)) { playing = false; await dark(); void title(); return; }
  free();
}

/** All three of them, and who's in each. */
const which = (title: string, all: readonly (Game | null)[], ok: (i: number) => boolean, at: number): Promise<number> => ask(title, all.map((s, i) => {
  const c = document.createElement('div');
  c.className = 'save';
  c.innerHTML = `<b>GAME ${i + 1}</b><span>${s ? getMap(s.map).name : taken(i) ? 'SOMETHING. IT WON’T OPEN' : 'NOBODY YET'}</span><small>${s ? `LEVEL ${level(s)} · ${clock(s.secs)}${s.round ? ` · TIME ROUND ${s.round + 1}` : ''}${s.how ? ` · ${HOW_NAMES[s.how]}` : ''}${s.flags.finished ? ' · FINISHED' : ''}` : ''}</small>`;
  const who = document.createElement('div');
  who.className = 'crew'; who.append(...(s?.party ?? []).map((m) => face(art(m.id, s!.on), 's0', true)));
  c.append(who);
  return { text: '', el: c, no: !ok(i) };
}), true, at, 'saves');

// The beginning --------------------------------------------------------------------------------------------------------------------
/** How it started. They only get it by itself the once. */
let seen = false;
async function start(): Promise<void> {
  seen = true; play('tender');
  await pictures(beginning(art), { on: (i) => { if (i === 1) noise('select', 0.6, 0.5); else if (i === 3) setTimeout(() => noise('powerUp', 1, 0.7), 3000); else if (i === 4) noise('whoosh', 0.7, 0.8); else if (i === 5) setTimeout(() => noise('bell', 0.5, 0.6), 900); } });
  hush(1);
}
/** How it ended, for whoever it was: it's not quite the same for everybody. */
async function ended(of: Game): Promise<void> {
  const all = jobs(of);
  await pictures(ending(art, of.flags, (name) => !!all.find((j) => j.name === name)?.done), { on: (i) => { if (i) noise('select', 0.6, 0.4); } });
}
/** Nobody's been here before: so start at the start. (It wants a button pressing first, or there's no music) */
async function first(): Promise<void> {
  if (Array.from({ length: SLOTS }, (_, k) => taken(k)).some(Boolean)) return title();
  const w = el('crawl', `<p style="animation: none">SOMEBODY’S LEFT A LAMP ON.</p><p class="go"><span class="hands">${key('ok')}</span><span class="thumbs">Tap</span></p>`);
  await anyKey(); w.remove(); await start(); await title();
}
async function title(): Promise<void> {
  busy = true; playing = false; due = 0;
  const all = Array.from({ length: SLOTS }, (_, k) => load(k)), at = latest(all), was = all[at] ?? null, more = all.some((s) => s?.flags.finished);
  g = newGame(); g.flags.gate = g.flags.pip = true; join(g, 'pip');
  enter('halfway', 19, 18.2, 's');
  play('title');
  void light(1200);
  const t = el('title', `<h1>ULTRAGUY<span>TAKING TURNS</span></h1><div class="win pick"></div><div class="foot"><span class="thumbs">Tap to pick. Your left thumb walks.</span><span class="hands">${key('walk')} to walk · ${key('ok')} picks · ${key('back')} backs out · ${key('menu')} menu</span></div>`);
  const pick = t.querySelector<HTMLElement>('.pick')!, some = all.filter(Boolean).length;
  for (;;) {
    const opts = [...(was ? [{ text: 'CONTINUE', side: some > 1 ? `GAME ${at + 1}` : undefined }] : []), ...(some > 1 ? [{ text: 'LOAD GAME' }] : []), ...(more ? [{ text: 'ANOTHER GO' }] : []), { text: 'NEW GAME' }, { text: 'HOW IT STARTED' }, ...(more ? [{ text: 'HOW IT ENDED' }] : []), { text: some ? 'BACK UP' : 'BRING A GAME IN' }], what = opts[await choose(pick, opts, { back: false })].text;
    pick.hidden = true;
    let i = at, old: Game | null = null, hard: Game['how'];
    if (what === 'HOW IT STARTED') { await dark(500); t.hidden = true; await start(); t.hidden = false; play('title'); void light(900); i = -1; }
    else if (what === 'HOW IT ENDED') { await dark(500); t.hidden = true; play('ending'); await ended(all[at]?.flags.finished ? all[at]! : all.find((s) => s?.flags.finished)!); t.hidden = false; play('title'); void light(900); i = -1; }
    else if (what === 'LOAD GAME') i = await which('Which one?', all, (k) => !!all[k], at);
    else if (what === 'ANOTHER GO') {
      const done = all.flatMap((s, k) => (s?.flags.finished ? [k] : []));
      i = done.length > 1 ? await which('Go round again with which?', all, (k) => done.includes(k), done.includes(at) ? at : done[0]) : done[0];
      if (i >= 0 && (await ask('Go round again? You keep your level and all your things. Everybody else has been practising.', [{ text: 'NOT JUST YET' }, { text: 'ANOTHER GO' }])) !== 1) i = -1;
      old = all[i] ?? null;
    } else if (what === 'NEW GAME') {
      const free = all.findIndex((_, k) => !taken(k));
      i = all.some((_, k) => taken(k)) ? await which('Where’s it going?', all, () => true, Math.max(0, free)) : 0;
      if (i >= 0 && taken(i) && (await ask(`Start again in GAME ${i + 1}? The old one goes.`, [{ text: 'KEEP IT' }, { text: 'START AGAIN' }])) !== 1) i = -1;
      if (i >= 0) { const h = await ask('How hard would you like it? (There’s no wrong answer, and you can change your mind in OPTIONS.)', [{ text: 'GENTLE', side: 'Here for the story' }, { text: 'NORMAL', side: 'As it comes' }, { text: 'HARD', side: 'They mean it' }], true, 1); if (h < 0) i = -1; else hard = ([ 'gentle', undefined, 'hard'] as const)[h]; }
    } else if (what === 'BACK UP' || what === 'BRING A GAME IN') {
      const how = some ? await ask('Keep a copy somewhere safe, or fetch one from somewhere else.', [{ text: 'COPY A GAME OUT' }, { text: 'BRING ONE IN' }]) : 1;
      if (how === 0) { const k = some > 1 ? await which('Which one?', all, (n) => !!all[n], at) : at; if (all[k]) await copyOut(all[k], `taking turns game ${k + 1}`); }
      else if (how === 1) {
        const got = await bringIn(), free = all.findIndex((_, k) => !taken(k)), k = !got ? -1 : await which(`Found it: ${getMap(got.map).name}, LEVEL ${level(got)}, ${clock(got.secs)}. Where’s it going?`, all, () => true, Math.max(0, free));
        if (got && k >= 0 && (!taken(k) || (await ask(`Put it in GAME ${k + 1}? What’s there now goes.`, [{ text: 'KEEP WHAT’S THERE' }, { text: 'PUT IT THERE' }])) === 1)) {
          useSlot(k);
          if (write(got)) { noise('checkpoint'); t.remove(); return title(); }
          useSlot(at); await ask('It can’t save in this window. It’s not gone in.', [{ text: 'OH' }]);
        }
      }
      i = -1;
    }
    pick.hidden = false;
    if (i < 0) continue;
    useSlot(i);
    await dark(500);
    t.remove();
    if (what === 'CONTINUE' || what === 'LOAD GAME') { g = all[i]!; playing = true; marked = news(); enter(g.map, g.x, g.z, 's'); await light(); place(field!.map.name); field!.free = true; busy = false; return; }
    g = old ? again(old) : newGame();
    if (!old && hard) g.how = hard;
    break;
  }
  await begin();
}
/** From the top. */
async function begin(): Promise<void> {
  busy = true; playing = false; marked = '';
  if (g.round) await recap(); else { if (!seen) await start(); await cue.card('CHAPTER ONE', 'THE LONG WAY ROUND'); }
  enter('halfway', g.x, g.z, 's'); hush(0.1);
  playing = true;
  await scene(opening);
  tune();
  place('HALFWAY');
  free();
}
/** You've been here before. */
async function recap(): Promise<void> {
  const c = el('crawl');
  let skip = false;
  const off = listen(() => { skip = true; }), tap = () => { skip = true; };
  addEventListener('pointerdown', tap);
  hush(2);
  for (const l of AGAIN) { if (skip) break; const p = document.createElement('p'); p.textContent = l; c.append(p); for (let k = 0; k < 20 && !skip; k++) await sleep(100); }
  for (let k = 0; k < 14 && !skip; k++) await sleep(100);
  off(); removeEventListener('pointerdown', tap);
  c.remove();
  if (!skip) await cue.card('CHAPTER ONE, AGAIN', 'THE LONG WAY ROUND');
}

// Round and round ----------------------------------------------------------------------------------------------------------------------
let last = performance.now();
function frame(now: number): void {
  requestAnimationFrame(frame);
  tick(now);
}
function tick(now: number): void {
  const raw = Math.max(0, now - last) / 1000, dt = Math.min(0.05, raw);
  last = now;
  pollPad(dt);
  g.secs += field?.free ? dt : 0;
  sign();
  stage.still += ((field?.still && !fight ? 1 : 0) - stage.still) * (1 - Math.exp(-dt * 2));
  if (!busy && field?.free) { const { x, z } = field.pos, s = SPOTS.find((o) => o.map === g.map && x >= o.x0 && x <= o.x1 && z >= o.z0 && z <= o.z1 && o.when(g.flags)); if (s) void scene(s.run).then(free); }
  if (rehearsal?.on) rehearsal.draw(dt, raw);
  else if (fight) { fight.update(dt); stage.focus = { at: fight.focus, range: 2.6, soft: 7 }; stage.render(fight.world.scene, fight.cam, raw); }
  else if (field) { field.update(dt); stage.focus = field.map.room ? { at: field.focus, range: 5, soft: 16 } : { at: field.focus, range: 2.2, soft: 9 }; stage.render(field.world.scene, field.cam, raw); }
}

listen((b) => { if (b === 'ok') void use(); else if (b === 'menu' || b === 'back') void menu(); });
touchPads(() => !!field?.free);
addEventListener('pointerdown', (e) => { if (!busy && field?.near && e.pointerType === 'mouse' && !(e.target as HTMLElement).closest('.win')) void use(); });

await document.fonts.load("20px 'Jersey 15'").catch(() => undefined);
// While it's being made: ?at=wood,16,60 starts there, ?fight=tout,moth or ?fight=turnstile starts that, ?lv=4
const q = new URLSearchParams(location.search);
if (import.meta.env.DEV && (q.has('at') || q.has('fight'))) {
  const [map, x, z] = (q.get('at') ?? 'wood,16,60').split(',');
  for (const f of (q.get('flags') ?? '').split(',')) if (f) g.flags[f] = true;
  if (q.has('round')) g.round = +q.get('round')!;
  if (q.has('lv')) gain(g, xpFor(+q.get('lv')!));
  for (const id of (q.get('party') ?? '').split(',')) if (id) join(g, id as HeroId);
  playing = true; rest(g); g.once = +(q.get('once') ?? 0);
  enter(map, +x, +z, 'n'); stage.fade = 0;
  if (q.has('fight')) { const f = q.get('fight')!.split(',') as FoeId[]; void battle(f, q.get('in') ?? 'wood', { tune: FOES[f[0]].boss ? 'boss' : 'battle', bump: q.has('bump'), rescue: q.get('rescue')?.split(',') as HeroId[] | undefined }).then(() => light()).then(free); } else field!.free = true;
} else void first();
if (import.meta.env.DEV) Object.assign(window, { ug: { get field() { return field; }, get fight() { return fight; }, get g() { return g; }, stage, press, lift, tick, scene, art } });
requestAnimationFrame(frame);
