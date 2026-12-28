// THE LAST PAGE: everything there's been, rolled up, and a way up through the middle of it. Nothing jumps out. It's all stopped.
// What happens on it's in src/story/last.ts.
import { Land, make, stairs, type GameMap, type Npc, type Thing } from './maps';

/** Where each step of it stops, how high it is, and where the stairs come up. */
const STEPS: readonly (readonly [to: number, h: number, x: number])[] = [[17, 9.8, 0], [32, 8.2, 25], [47, 6.7, 10], [62, 5.1, 28], [77, 3.6, 11], [92, 1.7, 26], [999, 0, 19]];
/** Who's on the way up, and where. (They're the ones who turn up, after: `friends`, in data.ts) */
export const ONWAY: readonly (readonly [who: Npc['who'], x: number, z: number, face: 's' | 'e' | 'w'])[] = [['hob', 18, 81.6, 'e'], ['tarry', 22, 66.4, 'w'], ['hetty', 21, 52, 'w'], ['edie', 14.6, 50.6, 'e'], ['misslay', 16.6, 37, 'e'], ['des', 21.6, 36.6, 'w'], ['seal', 19, 21.6, 'e'], ['mayor', 15.4, 24.4, 'e']];

export function lastpage(): GameMap {
  const l = new Land(38, 108, 97), t = (kind: Thing['kind'], x: number, z: number, h?: number): Thing => ({ kind, x, z, h }), flat = (x0: number, z0: number, x1: number, z1: number) => l.rect(x0, z0, x1, z1, (c) => Object.assign(c, { tree: false, solid: true, bare: true }));
  l.each((c, _x, z) => { c.h = STEPS.find(([to]) => z < to)![1]; });
  l.clear(18, 101, 8, 5).road([[19, 104], [19, 97], [26, 95], [26, 86], [18, 84], [11, 82], [11, 73], [18, 68], [28, 67], [28, 58], [20, 53], [10, 53], [10, 43], [18, 38], [25, 37], [25, 28], [18, 23], [14, 23]], 2.8, 'path', 1.3)
    .clear(18, 82, 8, 4.4).clear(21, 68, 9, 4.6).clear(17, 53, 9, 4.6).clear(19, 38, 9, 4.6).clear(18, 23, 9, 4.6).clear(17.4, 7.6, 11, 7);
  // The last flight's a wide one
  l.road([[17, 24], [17, 10]], 3.4, 'path', 1);
  const up = (x: number, z: number, wide = 1) => { l.rect(x - wide - 1, z - 3, x + wide + 1, z + 5, (c) => { c.tree = c.solid = false; }); stairs(l, x - wide, x + wide, z, z + 3); };
  for (const [i, [to]] of STEPS.entries()) if (i < STEPS.length - 1) up(i ? STEPS[i][2] : 17, to, i ? 1 : 2);
  // Off the edge of it, both sides, there isn't anything
  l.each((c, x, z) => { const w = 3.4 + Math.sin(z / 5) * 1.3 + Math.sin(z / 2.3) * 0.5; if (x < w || x > 36.6 - w) Object.assign(c, { kind: 'void', h: -8, tree: false, solid: true, bare: true }); });
  flat(8, 63, 13, 65); flat(11, 48, 28, 49);
  const things: Thing[] = [
    { kind: 'fire', x: 15, z: 100, id: 'fire' }, { kind: 'fire', x: 12, z: 12, id: 'fire2' }, { kind: 'sun', x: 17, z: -9, h: 9 }, { kind: 'sign', x: 21, z: 98, id: 'sign_last9' }, t('papers', 12, 101), t('pencil', 24, 103, 2.6), t('pencil', 9, 97, 3),
    // ONE, and then all the rest of it
    t('lamp', 14, 79), t('sack', 23, 80), t('sack', 24, 80), t('barrel', 14, 84), t('scarecrow', 24, 84), t('canes', 13, 80), t('marrow', 22, 85),
    t('phone', 16, 64), t('phone', 26, 65), t('boat', 11, 64), t('barrel', 19, 71), t('lamp', 25, 71),
    { kind: 'rail', x: 9, z: 48, h: 20 }, { kind: 'train', x: 17, z: 48 }, t('lamp', 12, 56), t('bench', 17, 50), t('clockcase', 25, 52), t('lamp', 24, 56),
    t('rack', 12, 34, 4), t('brollies', 11, 39), t('trunk', 15, 41), t('booth', 23, 34), t('ropes', 21, 41, 6), t('plant', 27, 39), t('lamp', 18, 34),
    t('postbox', 12, 20), t('nought', 24, 20), t('cross', 25, 21), t('sack', 11, 26), t('crate', 26, 25), t('lamp', 13, 18), t('lamp', 21, 18),
    t('pencil', 9, 5, 3), t('papers', 25, 9), t('pencil', 26, 5, 2.4), t('papers', 10, 10),
  ];
  return make('lastpage', 'THE LAST PAGE', l, { season: 'blank', mood: 'end', music: 'tender', ch: 9, still: (f) => !f.commaed, arena: 'lastpage', houses: [], things, danger: () => null,
    npcs: [...ONWAY.map(([who, x, z, face]): Npc => ({ who, x, z, face, id: `lp_${who}`, size: who === 'seal' ? 0.62 : undefined })), { who: 'shopping', x: 23.4, z: 100.4, id: 'shopping', face: 'w', awake: true }], exits: [] });
}
