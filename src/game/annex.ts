// One more place in every chapter, each with something to work out and somebody in the way at the end of it. What's said there's in
// src/story/more.ts. (Only functions out here: maps.ts and this have hold of each other.)
import { Land, STILL, THREE_, TWO, drawn, lampAt, make, racked, type GameMap, type Key, type Thing } from './maps';
import type { Kind } from '../art/scenery';

/** Rooms in rows, with a way through here and there, and doors that slide. `beside`: '=' where you can walk from one to the next along.
 *  `between`: what's in the wall between a row and the one below it: '#' wall, 'o' a gap, '+a' open while that handle's on, '-a' while it's off. */
function warren(l: Land, o: { x: number; z: number; w: number; h: number; kind: Kind; beside: readonly string[]; between: readonly (readonly string[])[]; done: string; of: Record<string, readonly [id: string, colour: string]>; name: string }): Thing[] {
  const out: Thing[] = [], open = (x0: number, z0: number, x1: number, z1: number) => l.rect(x0, z0, x1, z1, (c) => { c.tree = c.solid = false; c.kind = o.kind; c.h = 0; });
  o.beside.forEach((row, r) => { const z = o.z + r * (o.h + 1); for (let c = 0; c <= row.length; c++) { const x = o.x + c * (o.w + 1); open(x, z, x + o.w - 1, z + o.h - 1); if (row[c] === '=') open(x + o.w, z + 1, x + o.w, z + o.h - 2); } });
  o.between.forEach((row, r) => row.forEach((d, c) => {
    if (d === '#') return;
    const x = o.x + c * (o.w + 1) + Math.floor((o.w - 3) / 2), z = o.z + r * (o.h + 1) + o.h;
    open(x, z, x + 2, z);
    if (d !== 'o') { const [id, colour] = o.of[d[1]]; out.push({ kind: 'roller', x, z, h: 3, id: `${o.name}_${r}${c}`, until: `${d[0] === '-' ? '!' : ''}on:${id}|${o.done}`, colour }); }
  }));
  return out;
}
const pull = (id: string, colour: string) => (x: number, z: number): Thing => ({ kind: 'switch', x, z, id, colour });
const thing = (kind: Thing['kind'], id: string, more: Partial<Thing> = {}) => (x: number, z: number): Thing => ({ kind, x, z, id, ...more });
const way = (l: Land, x0: number, z0: number, x1: number, z1: number, kind: Kind): Land => l.rect(x0, z0, x1, z1, (c) => { c.tree = c.solid = false; c.kind = kind; });

// ONE
/** Somebody planted a maze, and put up a signpost, and never said where anything was. */
export function short(): GameMap {
  const l = new Land(29, 28, 23), R = '#e8505a', B = '#4a90e8', Y = '#f0c040';
  const hedges = warren(l, { x: 3, z: 5, w: 7, h: 4, kind: 'path', name: 'sh', done: 'short', of: { a: ['sp_red', R], b: ['sp_blue', B], c: ['sp_yellow', Y] }, beside: ['==', ' =', '= ', '=='], between: [['-a', '-c', '#'], ['-c', '-a', '-b'], ['+a', '+c', '#']] });
  way(l, 13, 24, 15, 27, 'path'); way(l, 13, 0, 15, 4, 'path');
  return make('short', 'THE SHORT CUT', l, { season: 'deep', mood: 'wood', music: 'wood', ch: 1, still: STILL, arena: 'wood', calm: 2, houses: [],
    things: [...hedges, { kind: 'bars', x: 13, z: 3, h: 3, id: 'sh_bars', until: 'short', colour: '#8a6a48' }, pull('sp_red', R)(4, 16), pull('sp_yellow', Y)(4, 21), pull('sp_blue', B)(23, 21), { kind: 'sign', x: 12, z: 22, id: 'sign_short' },
      { kind: 'chest', x: 24, z: 10, id: 'c_short' }, { kind: 'sack', x: 8, z: 10, id: 'sh_sack' }, { kind: 'bench', x: 20, z: 15, id: 'sh_bench' }, { kind: 'barrel', x: 16, z: 15, id: 'sh_barrel' }, { kind: 'lamp', x: 17, z: 20 }, { kind: 'lamp', x: 9, z: 15 }, { kind: 'lamp', x: 25, z: 5 }, { kind: 'lamp', x: 3, z: 5 }, { kind: 'lamp', x: 12, z: 10 }],
    npcs: [{ who: 'fingerpost', x: 14.5, z: 5.9, id: 'fingerpost', awake: true, size: 0.8, when: (f) => !f.short }],
    exits: [{ x0: 12, z0: 26.9, x1: 17, z1: 28, to: 'deep', x: 18, z: 2.6, face: 's' }, { x0: 12, z0: 0, x1: 17, z1: 0.9, to: 'gate', x: 17.5, z: 35, face: 'n' }],
    danger: (_x, z) => (z > 23 || z < 9.5 ? null : 'deep') });
}

// TWO
/** Nobody's ever come to say it could stop. */
export function light(): GameMap {
  const { l, things, npcs } = drawn([
    '                          ',
    '       WWWWWWWWWWWW       ',
    '     WWW__________WWW     ',
    '    W________________W    ',
    '    W_h____________k_W    ',
    '    W________________W    ',
    '    W________________W    ',
    '    wwwwwwwX__wwwwwwww    ',
    '    w________________w    ',
    '    w_l____________l_w    ',
    '    w___1___2__3___4_w    ',
    '    w________________w    ',
    '    w______s_________w    ',
    '    w_c_r________b_t_w    ',
    '     ww____________ww     ',
    '       wwwww__wwwww       ',
    '            __            ',
    '            __            ',
  ], 'floor', { l: lampAt, X: (x, z) => ({ kind: 'bars', x, z, h: 3, id: 'li_bars', until: 'lamps', colour: '#ffd24a' }), 1: pull('lt_a', '#e8505a'), 2: pull('lt_b', '#4a90e8'), 3: pull('lt_c', '#5cc870'), 4: pull('lt_d', '#f0c040'), s: thing('sign', 'sign_lamps'),
    h: thing('trunk', 'li_trunk'), k: thing('chest', 'c_light'), c: thing('stove', 'li_stove'), b: thing('barrel', 'li_barrel'), t: thing('papers', 'li_log'), r: thing('hatch', 'li_rope') });
  return make('light', 'THE LIGHTHOUSE', l, { season: 'home', mood: 'storm', music: 'cliff', ch: 2, still: TWO, arena: 'light', houses: [], things, danger: () => null,
    npcs: [...npcs, { who: 'fret', x: 13, z: 4, id: 'fret', awake: true, size: 0.8, when: (f) => !f.lit }],
    exits: [{ x0: 11, z0: 16.4, x1: 15, z1: 18, to: 'lightup', x: 10.5, z: 7.8, face: 's' }] });
}

// THREE
/** Where they put the wagons, till they're wanted. They've not been wanted. */
export function sidings(): GameMap {
  const l = new Land(33, 29, 41), R = '#e8505a', B = '#4a90e8', Y = '#f0c040';
  const wagons = warren(l, { x: 3, z: 6, w: 6, h: 4, kind: 'path', name: 'sd', done: 'signal', of: { a: ['pt_red', R], b: ['pt_blue', B], c: ['pt_yellow', Y] }, beside: ['= =', ' = ', '===', '==='], between: [['#', '+c', '#', '-a'], ['-a', '#', 'o', '-b'], ['#', '+b', '#', '+a']] });
  way(l, 18, 25, 20, 28, 'path');
  return make('sidings', 'THE SIDINGS', l, { season: 'snow', mood: 'snow', music: 'station', ch: 3, still: THREE_, arena: 'lineside', calm: 2, houses: [],
    things: [...wagons, pull('pt_red', R)(28, 22), pull('pt_blue', B)(4, 7), pull('pt_yellow', Y)(4, 17), { kind: 'sign', x: 17, z: 23, id: 'sign_points' }, { kind: 'chest', x: 29, z: 12, id: 'c_sidings' }, { kind: 'crate', x: 14, z: 12, id: 'sd_crate' }, { kind: 'trunk', x: 5, z: 12, id: 'sd_trunk' }, { kind: 'barrel', x: 13, z: 7, id: 'sd_barrel' },
      { kind: 'lamp', x: 29, z: 6 }, { kind: 'lamp', x: 17, z: 6 }, { kind: 'lamp', x: 17, z: 16 }, { kind: 'lamp', x: 8, z: 21 }, { kind: 'lamp', x: 3, z: 14 }],
    npcs: [{ who: 'leaves', x: 19.8, z: 6.9, id: 'leaves', awake: true, size: 0.8, when: (f) => !f.signal }],
    exits: [{ x0: 17, z0: 27.9, x1: 22, z1: 29, to: 'junction', x: 3.6, z: 11.5, face: 's' }], danger: (_x, z) => (z > 21 || z < 10.5 ? null : 'high') });
}

// FOUR
/** Half of every poem anybody ever started. */
export function verse(): GameMap {
  const box = (id: string) => (x: number, z: number): Thing => ({ kind: 'drawer', x, z, id, colour: '#ff9a4a' });
  const { l, things, npcs } = drawn([
    '                            ',
    '    ____________________    ',
    '   ______________________   ',
    '   __k________________q__   ',
    '   ______________________   ',
    '   ______________________   ',
    '   ______________________   ',
    '   wwwwwwwwwX__wwwwwwwwww   ',
    '   ______________________   ',
    '   ___1____2____3____4___   ',
    '   ______________________   ',
    '   _p____________________   ',
    '   ___5____6____7____8___   ',
    '   ______________________   ',
    '   ______o________s____j_   ',
    '   ______________________   ',
    '    ____________________    ',
    '           ______           ',
    '           ______           ',
    '           ______           ',
    '           ______           ',
  ], 'path', { X: (x, z) => ({ kind: 'bars', x, z, h: 3, id: 'vs_bars', until: 'rhymes', colour: '#ff9a4a' }), 1: box('vs_moon'), 2: box('vs_clock'), 3: box('vs_nettle'), 4: box('vs_bear'), 5: box('vs_sock'), 6: box('vs_chair'), 7: box('vs_kettle'), 8: box('vs_spoon'),
    o: thing('press', 'vs_orange'), s: thing('sign', 'sign_verse'), k: thing('chest', 'c_verse'), q: thing('papers', 'vs_haiku'), p: thing('papers', 'vs_ode'), j: thing('jar', 'vs_jar') });
  things.push({ kind: 'pencil', x: 4, z: 5, h: 2.4 }, { kind: 'pencil', x: 22, z: 5, h: 3 }, { kind: 'pencil', x: 5, z: 16, h: 2 });
  return make('verse', 'RHYMES', l, { season: 'blank', mood: 'blank', music: 'back', ch: 4, arena: 'blank', houses: [], things, danger: () => null,
    npcs: [...npcs, { who: 'writersblock', x: 14, z: 3.6, id: 'writersblock', size: 0.8, when: (f) => !f.rhymed }],
    exits: [{ x0: 11, z0: 19.8, x1: 17, z1: 21, to: 'back', x: 29.5, z: 38.6, face: 's' }] });
}

// FIVE
/** It's sunny up here. Something's got very big, and very dry. */
export function sill(): GameMap {
  const saucer = (id: string) => (x: number, z: number): Thing => ({ kind: 'block', x, z, id, colour: '#e8f0ff' }), drip = (id: string) => (x: number, z: number): Thing => ({ kind: 'plate', x, z, id, colour: '#5ab8e8' });
  const { l, things, npcs } = drawn([
    '                              ',
    '  WWWWWWWWWWWWWWWWWWWWWWWWWW  ',
    '  W========================W  ',
    '  W=k====================f=W  ',
    '  W========================W  ',
    '  W========================W  ',
    '  W========================W  ',
    '  wwwwwwwwwwwX==wwwwwwwwwwww  ',
    '  w========================w  ',
    '  w==A=====c=====B=======C=w  ',
    '  w========================w  ',
    '  w====cc========c===cc====w  ',
    '  w====a=========b=====d===w  ',
    '  w========================w  ',
    '  w====c======s======c=====w  ',
    '  w=p==================j===w  ',
    '  w========================w  ',
    '  wwwwwwwwwww====wwwwwwwwwww  ',
    '             ====             ',
    '             ====             ',
    '             ====             ',
  ], 'plank', { X: (x, z) => ({ kind: 'bars', x, z, h: 3, id: 'sl_bars', until: 'drips', colour: '#5ab04a' }), A: drip('dr_a'), B: drip('dr_b'), C: drip('dr_c'), a: saucer('sc_a'), b: saucer('sc_b'), d: saucer('sc_c'), c: (x, z) => ({ kind: 'plant', x, z }),
    s: thing('sign', 'sign_sill'), k: thing('chest', 'c_sill'), f: thing('jar', 'sl_fly'), p: thing('pot', 'sl_cactus'), j: thing('jar', 'sl_can') });
  return make('sill', 'THE WINDOW SILL', l, { season: 'home', mood: 'desk', music: 'tender', ch: 4, arena: 'sill', houses: [], things, danger: () => null,
    npcs: [...npcs, { who: 'spiderplant', x: 14, z: 4, id: 'spiderplant', size: 0.8, when: (f) => !f.watered }],
    exits: [{ x0: 12, z0: 19.9, x1: 18, z1: 21, to: 'shelf', x: 19, z: 2.8, face: 's' }] });
}

// SIX
/** Everything anybody couldn't find the house for. */
export function dead(): GameMap {
  const hole = (id: string, colour: string) => pull(id, colour);
  const { l, things, npcs } = drawn([
    '                            ',
    '  WWWWWWWWWWWWWWWWWWWWWWWW  ',
    '  W______________________W  ',
    '  Wrrrr______________rrrrW  ',
    '  W______________________W  ',
    '  W__k_________________b_W  ',
    '  W______________________W  ',
    '  W______________________W  ',
    '  wwwwwwwwwwX__wwwwwwwwwww  ',
    '  w______________________w  ',
    '  w__1____2____3____4____w  ',
    '  w______________________w  ',
    '  w____5____l____6_______w  ',
    '  w______________________w  ',
    '  wrrrr_______s______rrrrw  ',
    '  w______________________w  ',
    '  w_t__________________p_w  ',
    '  w______________________w  ',
    '  wwwwwwwwww____wwwwwwwwww  ',
    '            ____            ',
    '            ____            ',
    '            ____            ',
  ], 'floor', { l: lampAt, X: (x, z) => ({ kind: 'bars', x, z, h: 3, id: 'dl_bars', until: 'address', colour: '#b8484a' }), 1: hole('ad_world', '#4a90e8'), 2: hole('ad_mo', '#f0c040'), 3: hole('ad_wood', '#4e8c38'), 4: hole('ad_house', '#d08a3a'), 5: hole('ad_universe', '#8a60d8'), 6: hole('ad_nearly', '#e8505a'),
    s: thing('sign', 'sign_dead'), k: thing('chest', 'c_dead'), b: thing('jar', 'dl_bottle'), t: thing('sack', 'dl_santa'), p: thing('papers', 'dl_bones') });
  racked(['', '', '', '  Wrrrr______________rrrrW  ', '', '', '', '', '', '', '', '', '', '', '  wrrrr_______s______rrrrw  '], l, things);
  return make('dead', 'THE DEAD LETTER OFFICE', l, { season: 'home', mood: 'works', music: 'dead', ch: 6, arena: 'office', houses: [], things, danger: () => null,
    npcs: [...npcs, { who: 'chainletter', x: 13.5, z: 4.4, id: 'chainletter', size: 0.8, when: (f) => !f.chain }],
    exits: [{ x0: 11, z0: 20.9, x1: 17, z1: 22, to: 'lastpost', x: 17, z: 2.8, face: 's' }] });
}

/** A floor that things roll on, and holes for them to go down: nothing stops till something stops it. */
function alley(rows: readonly string[], way: { up: number; kind: 'marble' | 'egg'; balls: readonly [id: string, colour: string][]; holes: readonly string[]; hole: string; bars: string; until: string; colour: string }, above: readonly string[], below: readonly string[], key: Key) {
  const W = rows[0].length, w = W + 4, line = (c: string, gap: number, n: number) => `  ${[...c.repeat(W + 2)].map((k, i) => (i >= gap && i < gap + n ? '_' : k)).join('')}  `.slice(1, -1);
  const pic = [' '.repeat(w), ...above, line('w', way.up, 3), ...rows.map((r) => ` w${[...r].map((k) => (k === '#' ? 'x' : k === '.' ? ':' : k)).join('')}w `), line('w', Math.floor(W / 2), 3), ...below];
  const made = drawn(pic, 'tile', { ...key, x: (x, z) => ({ kind: 'crate', x, z }),
    ...Object.fromEntries(way.balls.map(([id, colour], i) => [String(i + 1), (x: number, z: number): Thing => ({ kind: 'block', x, z, id, colour, rolls: way.kind })])),
    ...Object.fromEntries(way.holes.map((id, i) => ['ABC'[i], (x: number, z: number): Thing => ({ kind: 'plate', x, z, id, colour: way.hole })])) });
  made.things.push({ kind: 'bars', x: way.up + 1, z: above.length + 1, h: 3, id: way.bars, until: way.until, colour: way.colour });
  return made;
}
// SEVEN
/** They'd been looking for them for ages. */
export function marbles(): GameMap {
  const { l, things, npcs } = alley(['.#.A.........', '...#...#.....', '...#.......#.', '......B......', '.....#...2...', '........###1.', '.............', '.............'],
    { up: 8, kind: 'marble', balls: [['mb_1', '#4a90e8'], ['mb_2', '#e8505a']], holes: ['mb_h1', 'mb_h2'], hole: '#f0c040', bars: 'mb_bars', until: 'marbles', colour: '#e8505a' },
    [' WWWWWWWWWWWWWWW ', ' W_____________W ', ' W_k________b__W ', ' W_____________W ', ' W_____________W ', ' W_____________W ', ' W_____________W '],
    [' w_____________w ', ' w_s_________j_w ', ' w_____________w ', ' wwwwww____wwwww ', '       ____      ', '       ____      ', '       ____      '],
    { k: thing('chest', 'c_marbles'), b: thing('trunk', 'mb_patience'), s: thing('sign', 'sign_shove'), j: thing('jar', 'mb_jar') });
  return make('marbles', 'LOST MARBLES', l, { season: 'home', mood: 'home', music: 'lost', ch: 7, arena: 'stacks', houses: [], things, danger: () => null,
    npcs: [...npcs, { who: 'temper', x: 8.5, z: 3.6, id: 'temper', size: 1, when: (f) => !f.temper }],
    exits: [{ x0: 6, z0: 23, x1: 12, z1: 25, to: 'stacks', x: 33, z: 5.4, face: 's' }] });
}
// NINE
/** Milk. Eggs. Bread. It never got crossed off. */
export function basket(): GameMap {
  const { l, things, npcs } = alley(['............#.', '.#..3.........', '#........#...#', '..#...........', '#...........A.', '.........1..##', '..B2......C...', '...##.....#..#', '..............'],
    { up: 7, kind: 'egg', balls: [['eg_1', '#f0d8b8'], ['eg_2', '#fff4e4'], ['eg_3', '#d8a878']], holes: ['eg_h1', 'eg_h2', 'eg_h3'], hole: '#a8b4e0', bars: 'bk9_bars', until: 'eggs', colour: '#e0b040' },
    [' ______________', ' ______________ ', ' _k_________m__ ', ' ______________ ', ' ______________ ', ' ______________ ', ' ______________ '].map((r) => ` ${r.trim().padEnd(14, '_')}   `.padStart(18)),
    ['  ______________  ', '  _s___________b  ', '  ______________  ', '  ______________  ', '        ____      ', '        ____      ', '        ____      '],
    { k: thing('chest', 'c_basket'), m: thing('jar', 'bk_milk'), s: thing('sign', 'sign_eggs'), b: thing('sack', 'bk_bread') });
  l.rect(7, 0, 10, 1, (c) => { Object.assign(c, { kind: 'floor', solid: false, tree: false, h: 0, bare: true }); });
  return make('basket', 'THE SHOPPING', l, { season: 'manila', mood: 'paper', music: 'farend', ch: 9, arena: 'basket', houses: [], things, danger: () => null,
    npcs: [...npcs, { who: 'bagforlife', x: 9, z: 4, id: 'bagforlife', size: 0.8, when: (f) => !f.bagged }],
    exits: [{ x0: 7, z0: 0, x1: 11, z1: 0.8, to: 'fold', x: 16, z: 25.6, face: 'n' }, { x0: 7, z0: 24.9, x1: 13, z1: 27, to: 'sums', x: 18, z: 2.8, face: 's' }] });
}

// EIGHT
/** Refreshments are available. */
export function canteen(): GameMap {
  const { l, things, npcs } = drawn([
    '                            ',
    '   WWWWWWWWWWWWWWWWWWWWWW   ',
    '   W::::::::::::::::::::W   ',
    '   W::k:::::::::::::::u:W   ',
    '   W::::::::::::::::::::W   ',
    '   W:::1:::2:::::3:::4::W   ',
    '   W::::::::::::::::::::W   ',
    '   w:::::::::s::::::::::w   ',
    '   w::::::::::::::::::::w   ',
    '   w::T:::::T:::::T:::::w   ',
    '   w::::::::::::::::::::w   ',
    '   w:l::::::::::::::::l:w   ',
    '   w:::T:::::T:::::T::::w   ',
    '   w::::::::::::::::::::w   ',
    '   w:b::::::::::::::::h:w   ',
    '   w::::::::::::::::::::w   ',
    '   wwwwwwwww::::wwwwwwwww   ',
    '            ::::            ',
    '            ::::            ',
    '            ::::            ',
  ], 'tile', { l: lampAt, T: (x, z) => ({ kind: 'table', x, z }), 1: pull('vn_a', '#e8505a'), 2: pull('vn_b', '#4a90e8'), 3: pull('vn_c', '#5cc870'), 4: pull('vn_d', '#f0c040'), s: thing('sign', 'sign_menu'),
    k: thing('chest', 'c_canteen'), u: thing('stove', 'cn_urn'), b: thing('pot', 'cn_bin'), h: thing('papers', 'cn_rota') });
  return make('canteen', 'THE CANTEEN', l, { season: 'home', mood: 'works', music: 'snug', ch: 8, arena: 'hall', houses: [], things, danger: () => null,
    npcs: [...npcs, { who: 'vending', x: 14, z: 3, id: 'vending', size: 0.8, face: 's' }],
    exits: [{ x0: 11, z0: 18.9, x1: 17, z1: 20, to: 'windows', x: 31.4, z: 23.4, face: 's' }] });
}

// AND, DOWN THE BACK OF THE SOFA
/** Where everything went. */
export function sofa(): GameMap {
  const l = new Land(29, 34, 61), R = '#e8505a', B = '#4a90e8', Y = '#f0c040';
  const seats = warren(l, { x: 3, z: 6, w: 5, h: 4, kind: 'rug', name: 'sf', done: 'hoovered', of: { a: ['sf_red', R], b: ['sf_blue', B], c: ['sf_yellow', Y] }, beside: ['===', ' = ', ' = ', '===', '==='], between: [['+a', '#', '#', '+a'], ['-c', '-a', '#', '#'], ['-b', '+c', 'o', '+a'], ['#', '+c', '+b', '#']] });
  way(l, 16, 30, 18, 33, 'rug');
  l.each((c) => { if (c.tree) Object.assign(c, { tree: false, solid: true, bare: true, h: 1.5, kind: 'soil' }); });
  return make('sofa', 'DOWN THE BACK OF THE SOFA', l, { season: 'home', mood: 'works', music: 'lost', ch: 9, arena: 'sofa', calm: 1.6, houses: [],
    things: [...seats, pull('sf_red', R)(3, 21), pull('sf_blue', B)(15, 16), pull('sf_yellow', Y)(3, 26), { kind: 'sign', x: 20, z: 28, id: 'sign_sofa' }, { kind: 'chest', x: 24, z: 17, id: 'c_sofa1' }, { kind: 'chest', x: 23, z: 12, id: 'c_sofa2' }, { kind: 'jar', x: 25, z: 22, id: 'sf_jar' }, { kind: 'papers', x: 13, z: 11, id: 'sf_papers' }, { kind: 'sack', x: 25, z: 28, id: 'sf_sack' }, { kind: 'pot', x: 4, z: 16, id: 'sf_pot' },
      { kind: 'lamp', x: 9, z: 26 }, { kind: 'lamp', x: 21, z: 21 }, { kind: 'lamp', x: 9, z: 16 }, { kind: 'lamp', x: 3, z: 6 }, { kind: 'lamp', x: 25, z: 6 }, { kind: 'lamp', x: 7, z: 11 }],
    npcs: [{ who: 'hoover', x: 14.5, z: 6.9, id: 'hoover', awake: true, size: 0.8, when: (f) => !f.hoovered }],
    exits: [{ x0: 15, z0: 32.9, x1: 20, z1: 34, to: 'nans', x: 14.6, z: 12.2, face: 's' }],
    danger: (_x, z) => (z > 25.5 || z < 10.5 ? null : 'sofa') });
}
