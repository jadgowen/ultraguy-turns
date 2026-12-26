// ULTRAGUY: TAKING TURNS. Starts it all up, and says what comes after what.
import '@fontsource/jersey-15/400.css';
import './style.css';
import { FOLK, cull, pip, rivet, ultraguy, type FolkId } from './art/cast';
import { FOE_ART } from './art/foes';
import type { Sheet } from './art/pix';
import { BattleScene } from './battleScene';
import { Field } from './field';
import { GEAR, GEAR_IDS, HEROES, ITEMS, ITEM_IDS, PACKS, SKILLS, type FoeId, type HeroId, type ItemId } from './game/data';
import { getMap } from './game/maps';
import { gain, join, level, newGame, rest, skillsOf, stats, xpFor, type Game } from './game/party';
import { listen, pollPad, press, touch, touchPads } from './input';
import { GRADES, Stage } from './render/stage';
import { load, save } from './save';
import { noise, play, soundOn, toggleSound } from './sound';
import * as S from './story';
import { VOICES, ask, choose, el, face, place, say, sleep, toast, type Line } from './ui/ui';

const stage = new Stage(document.getElementById('stage')!);
let field: Field | null = null, fight: BattleScene | null = null, g: Game = newGame();
/** Something's going on: no menu, no walking off. */
let busy = false;

// Pictures of everybody, drawn once each
const drawn = new Map<string, Sheet>();
const HERO: Record<Exclude<HeroId, 'ultraguy'>, () => Sheet> = { rivet, pip, cull };
const art = (id: string): Sheet => { if (!drawn.has(id)) drawn.set(id, id in HERO ? HERO[id as 'rivet']() : id in FOLK ? FOLK[id as FolkId]() : FOE_ART[id as FoeId]()); return drawn.get(id)!; };
for (const [id, name, pitch] of [['rivet', 'RIVET', 330], ['pip', 'PIP', 880], ['cull', 'CULL', 130], ['ultraguy', 'ULTRAGUY', 220], ['mayor', 'THE MAYOR', 210], ['dot', 'DOT', 400], ['percy', 'PERCY', 280], ['plum', 'PLUM', 420], ['wick', 'WICK', 170], ['miles', 'MILES', 190], ['reed', 'REED', 230], ['turnstile', 'TURNSTILE', 80]] as const)
  VOICES[id] = { name, pitch, art: () => face(art(id), id === 'turnstile' ? 'idle0' : 's0', id === 'turnstile' || id === 'pip'), cls: id === 'cull' || id === 'turnstile' ? 'cull' : '' };

const over = async (ms: number, f: (k: number) => void): Promise<void> => { const t0 = performance.now(); for (;;) { const k = Math.min(1, (performance.now() - t0) / ms); f(k); if (k >= 1) return; await sleep(12); } };
const dark = (ms = 320): Promise<void> => over(ms, (k) => { stage.fade = k; });
const light = (ms = 450): Promise<void> => over(ms, (k) => { stage.fade = 1 - k; });

function enter(map: string, x: number, z: number, way: 's' | 'n'): void {
  field?.dispose();
  Object.assign(g, { map, x, z });
  const m = getMap(map);
  field = new Field(m, g, art, { fight: (k) => void battle(PACKS[k][Math.floor(Math.random() * PACKS[k].length)], 'wood'), exit: (to, ex, ez, f) => void go(to, ex, ez, f) }, way);
  field.free = false;
  field.snap();
  stage.grade(GRADES[m.mood]);
  play(m.music as 'shop');
}
async function go(map: string, x: number, z: number, way: 's' | 'n'): Promise<void> {
  busy = true;
  noise('door', 0.9, 0.5);
  await dark();
  enter(map, x, z, way);
  save(g);
  await sleep(120);
  void light();
  place(getMap(map).name);
  if (map === 'wood' && !g.flags.wood) { g.flags.wood = true; await sleep(900); await say(S.WOOD_IN); }
  field!.free = true;
  busy = false;
}

async function battle(foes: readonly FoeId[], where: 'wood' | 'ruin', boss = false): Promise<'won' | 'lost' | 'fled'> {
  busy = true;
  field!.free = false; field!.hide(); field!.keep();
  play(boss ? 'finalboss' : 'rpg');
  noise('glitch', 1.2, 0.7);
  await over(130, (k) => { stage.flash = Math.sin(k * Math.PI) * 0.8; });
  await over(720, (k) => { stage.swirl = k * k; stage.flash = Math.max(0, k - 0.75) * 4; });
  fight = new BattleScene(g, foes, where, art);
  stage.grade(GRADES[where]);
  stage.swirl = 0;
  void over(480, (k) => { stage.flash = 1 - k; });
  const how = await fight.fight();
  await dark(350);
  fight.dispose(); fight = null;
  stage.grade(GRADES[field!.map.mood]);
  play(field!.map.music as 'shop');
  field!.reset();
  if (how === 'lost') {
    // No going back to a save: back to the fire (or the inn), and nothing lost
    rest(g);
    const deep = field!.map.id === 'wood' && g.flags.cull;
    if (deep) enter('wood', 22.6, 25.6, 'n'); else enter('halfway', 8.5, 15, 's');
    await light();
    await say(boss ? S.GATE_LOST : [['rivet', "There you are. You went down like a sack of spanners. Everybody's mended. Off we go again."]]);
  } else if (!boss) await light(300);
  field!.free = true;
  busy = false;
  save(g);
  return how;
}

// Talking to people, and opening things ----------------------------------------------------------------------------------------
const got = async (text: string): Promise<void> => { noise('pickup'); await say([['', text]]); };
const CHESTS: Record<string, { bag?: Partial<Record<ItemId, number>>; bolts?: number }> = { c_town: { bag: { orange: 2 }, bolts: 20 }, c_wood1: { bag: { orange: 2, crisps: 1 } }, c_wood2: { bag: { fuse: 1 }, bolts: 60 }, c_wood3: { bag: { crisps: 2, orange: 1 } } };

async function use(): Promise<void> {
  const f = field!, n = f.near;
  if (!n || busy) return;
  busy = true; f.free = false; f.hide();
  noise('select', 1.2, 0.5);
  if (n.kind === 'thing') {
    const c = CHESTS[n.id];
    if (c) {
      f.open(n.id); g.flags[n.id] = true;
      await sleep(250);
      const what: string[] = [];
      for (const [i, k] of Object.entries(c.bag ?? {})) { g.bag[i as ItemId] += k; what.push(`${ITEMS[i as ItemId].name}${k > 1 ? ` ×${k}` : ''}`); }
      if (c.bolts) { g.bolts += c.bolts; what.push(`${c.bolts} BOLTS`); }
      await got(`Inside: ${what.join(', ')}.`);
    } else if (n.what === 'fire') await camp('Sat by the fire. Everybody’s mended.');
    else await say(S.SIGNS[n.id] ?? []);
  } else await talk(n.npc.id);
  save(g);
  if (field) field.free = true;
  busy = false;
}
async function camp(text: string): Promise<void> { await dark(500); rest(g); noise('checkpoint'); field!.keep(); save(g); await sleep(350); await light(600); await say([['', `${text} (Saved.)`]]); }
const said: Record<string, number> = {};
async function talk(id: string): Promise<void> {
  const f = field!;
  f.turn(id);
  if (id === 'mayor') {
    if (g.flags.gate) await say(S.MAYOR3);
    else if (!g.flags.mayor) { await say(S.MAYOR1); g.flags.mayor = true; g.bag.orange += 3; await got('Got 3 ORANGES.'); }
    else await say(S.MAYOR2[(said[id] = (said[id] ?? -1) + 1) % S.MAYOR2.length]);
  } else if (id === 'dot') { await say(S.DOT); await shop(); }
  else if (id === 'cull') { await say(S.CULL_MEET); f.leave('cull'); g.flags.cull = true; join(g, 'cull'); f.gather(); noise('clear'); await got('CULL has joined the queue. (It is at the back. You can’t see it. It can see you.)'); }
  else if (id === 'turnstile') await gate();
  else { const t = S.TALK[id][g.flags.gate && S.TALK[id].after.length ? 'after' : 'before']; await say(t[(said[id] = (said[id] ?? -1) + 1) % t.length]); }
}
async function gate(): Promise<void> {
  if (!g.flags.cull) { await say([['turnstile', 'PARTIES OF FOUR ONLY.'], ['rivet', "Four? There's three of us. ...Who do we know that'd be stood about in a wood?"]]); return; }
  await say(S.GATE);
  if ((await battle(['turnstile'], 'ruin', true)) !== 'won') return;
  busy = true; field!.free = false;
  await light();
  play('memories');
  await say(S.GATE_WON);
  field!.leave('turnstile'); g.flags.gate = true; save(g);
  await dark(900);
  const c = el('crawl', '<p style="font-size:1.6em;color:#ffd86a">END OF THE FIRST TURN</p><p>To be continued. You’re next.</p>');
  await sleep(1200);
  await new Promise<void>((r) => { const off = listen(() => { off(); r(); }); addEventListener('pointerdown', () => { off(); r(); }, { once: true }); });
  c.remove();
  play('canopy'); await light();
}

// The shop, and the menu ----------------------------------------------------------------------------------------------------------
async function shop(): Promise<void> {
  const w = el('win sheet'), list = el('', '', w), side = el('', '', w), foot = el('foot', '', w);
  side.style.minWidth = '9em';
  let at = 0;
  for (;;) {
    const gear = GEAR_IDS.filter((x) => !g.gear.includes(x)), all = [...ITEM_IDS.map((id) => ({ ...ITEMS[id], id, gear: false })), ...gear.map((id) => ({ ...GEAR[id], id, gear: true }))];
    const show = (i: number) => { side.innerHTML = `<b style="color:#ffd86a">BOLTS</b><div style="font-size:1.6em">${g.bolts}</div><br>${ITEM_IDS.map((x) => `<div>${ITEMS[x].name} ×${g.bag[x]}</div>`).join('')}`; foot.textContent = all[i]?.text ?? ''; };
    const i = await choose(list, all.map((x) => ({ text: x.name, side: `${x.price}`, no: g.bolts < x.price })), { at, moved: show });
    if (i < 0) break;
    at = i;
    const x = all[i];
    g.bolts -= x.price; noise('pickup');
    if (x.gear) g.gear.push(x.id as (typeof GEAR_IDS)[number]); else g.bag[x.id as ItemId]++;
  }
  w.remove();
}
async function menu(): Promise<void> {
  if (busy || !field?.free) return;
  busy = true; field.free = false; field.hide();
  noise('select', 0.9);
  const w = el('win sheet'), left = el('', '', w), right = el('cards', '', w), foot = el('foot', '', w);
  const show = () => {
    const lv = level(g);
    right.replaceChildren();
    for (const m of g.party) {
      const s = stats(m.id, lv, g.gear), c = el('c', '', right), bar = (n: number, x: number, k: string) => `<div class="bar ${k === 'EN' ? 'en' : ''}"><span><small>${k}</small>${n}/${x}</span><i><u style="width:${(100 * n) / x}%"></u></i></div>`;
      c.append(face(art(m.id), 's0', m.id === 'pip'));
      el('', `<div><b>${HEROES[m.id].name}</b> <small>${HEROES[m.id].job} · ATK ${s.atk} MAG ${s.mag} DEF ${s.def} SPD ${s.spd}</small></div><div class="bars">${bar(m.hp, s.hp, 'HP')}${bar(m.en, s.en, 'EN')}</div><small>${skillsOf(m.id, lv).map((x) => SKILLS[x].name).join(' · ')}</small>`, c);
    }
    foot.innerHTML = `<span>LEVEL ${lv} · next in ${Math.max(0, xpFor(lv + 1) - g.xp)}</span><span>${ITEM_IDS.map((x) => `${ITEMS[x].name} ×${g.bag[x]}`).join(' · ')}</span><span>${g.bolts} BOLTS</span>`;
  };
  show();
  let at = 0, quit = false;
  for (;;) {
    at = await choose(left, [{ text: 'ITEM' }, { text: 'SAVE' }, { text: soundOn() ? 'SOUND: ON' : 'SOUND: OFF' }, { text: 'TITLE' }, { text: 'CLOSE' }], { at });
    if (at < 0 || at === 4) break;
    if (at === 0) {
      const have = (['orange', 'crisps'] as const).filter((x) => g.bag[x] > 0);
      if (!have.length) { toast('Nothing in the bag.'); continue; }
      const i = await choose(left, have.map((x) => ({ text: ITEMS[x].name, side: `×${g.bag[x]}` })));
      if (i < 0) continue;
      const who = await choose(left, g.party.map((m) => ({ text: HEROES[m.id].name })));
      if (who < 0) continue;
      const m = g.party[who], s = stats(m.id, level(g), g.gear), full = have[i] === 'orange' ? m.hp >= s.hp : m.en >= s.en;
      if (full) { toast('Full up already.'); continue; }
      g.bag[have[i]]--; noise('checkpoint');
      if (have[i] === 'orange') m.hp = Math.min(s.hp, m.hp + ITEMS.orange.heal); else m.en = Math.min(s.en, m.en + ITEMS.crisps.en);
      show();
    } else if (at === 1) { field.keep(); save(g); noise('checkpoint'); toast('Saved.'); }
    else if (at === 2) toggleSound();
    else if (at === 3) { field.keep(); save(g); quit = true; break; }
  }
  w.remove();
  if (quit) { await dark(); void title(); return; }
  field.free = true; busy = false;
}

// The beginning --------------------------------------------------------------------------------------------------------------------
async function title(): Promise<void> {
  busy = true;
  const was = load();
  g = newGame(); g.flags.cull = true; join(g, 'cull');
  enter('halfway', 19, 18.2, 's');
  play('title');
  void light(1200);
  const t = el('title', `<h1>ULTRAGUY<span>TAKING TURNS</span></h1><div class="win pick"></div><div class="foot">${touch ? 'Tap to pick. Your left thumb walks.' : 'ARROWS or WASD · ENTER picks · ESC backs out · M menu · game pads work too'}</div>`);
  const i = await choose(t.querySelector<HTMLElement>('.pick')!, [...(was ? [{ text: 'CONTINUE' }] : []), { text: 'NEW GAME' }], { back: false });
  if (was && i === 1 && (await ask('Start again? The old one goes.', [{ text: 'KEEP IT' }, { text: 'START AGAIN' }])) !== 1) { t.remove(); void title(); return; }
  await dark(500);
  t.remove();
  if (was && i === 0) { g = was; enter(g.map, g.x, g.z, 's'); await light(); place(field!.map.name); field!.free = true; busy = false; return; }
  g = newGame();
  const c = el('crawl');
  let skip = false;
  const off = listen(() => { skip = true; }), tap = () => { skip = true; };
  addEventListener('pointerdown', tap);
  for (const l of S.CRAWL) { if (skip) break; const p = document.createElement('p'); p.textContent = l; c.append(p); for (let k = 0; k < 20 && !skip; k++) await sleep(100); }
  for (let k = 0; k < 14 && !skip; k++) await sleep(100);
  off(); removeEventListener('pointerdown', tap);
  c.remove();
  enter('halfway', g.x, g.z, 'n');
  await light(900);
  place('HALFWAY');
  await sleep(700);
  await say(S.START as Line[]);
  save(g);
  field!.free = true; busy = false;
}

// Round and round ----------------------------------------------------------------------------------------------------------------------
let last = performance.now();
function frame(now: number): void {
  requestAnimationFrame(frame);
  tick(now);
}
function tick(now: number): void {
  const raw = (now - last) / 1000, dt = Math.min(0.05, raw);
  last = now;
  pollPad(dt);
  g.secs += field?.free ? dt : 0;
  if (fight) { fight.update(dt); stage.focus = { at: fight.focus, range: 2.6, soft: 7 }; stage.render(fight.world.scene, fight.cam, raw); }
  else if (field) { field.update(dt); stage.focus = { at: field.focus, range: 2.2, soft: 9 }; stage.render(field.world.scene, field.cam, raw); }
}

listen((b) => { if (b === 'ok') void use(); else if (b === 'menu' || b === 'back') void menu(); });
touchPads(() => !!field?.free);
addEventListener('pointerdown', (e) => { if (!busy && field?.near && e.pointerType === 'mouse' && !(e.target as HTMLElement).closest('.win')) void use(); });

drawn.set('ultraguy', await ultraguy(`${import.meta.env.BASE_URL}assets/hero.png`));
await document.fonts.load("20px 'Jersey 15'").catch(() => undefined);
// While it's being made: ?at=wood,16,60 starts there, ?fight=tout,moth or ?fight=turnstile starts that, ?lv=4
const q = new URLSearchParams(location.search);
if (import.meta.env.DEV && (q.has('at') || q.has('fight'))) {
  const [map, x, z] = (q.get('at') ?? 'wood,16,60').split(',');
  if (q.has('lv')) { gain(g, xpFor(+q.get('lv')!)); join(g, 'cull'); g.flags.cull = true; }
  Object.assign(g.flags, { wood: true, mayor: true }); rest(g);
  enter(map, +x, +z, 'n'); stage.fade = 0;
  if (q.has('fight')) { const f = q.get('fight')!.split(',') as FoeId[]; void battle(f, f[0] === 'turnstile' ? 'ruin' : 'wood', f[0] === 'turnstile'); } else field!.free = true;
} else void title();
if (import.meta.env.DEV) Object.assign(window, { ug: { get field() { return field; }, get fight() { return fight; }, get g() { return g; }, stage, press, tick } });
requestAnimationFrame(frame);
