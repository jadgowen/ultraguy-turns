// The places: trees, houses, the ground. All painted here, sixteen pixels to a square, the same as the people.
import { K, Pix, box, canvas, cap, ell, noise, not, poly, seeded, sheet, type Ramp, type Sheet } from './pix';

export type Season = 'gold' | 'deep' | 'coast' | 'snow' | 'works' | 'blank' | 'home' | 'manila';
/** What grows somewhere, when it isn't trees. */
export type Grove = 'leads' | 'books' | 'doors' | 'tinsel' | 'brollies' | 'topiary' | 'files' | 'sums';
const LEAVES: Record<Season, Ramp[]> = {
  gold: [['#ffe890', '#f0b040', '#c87028', '#80381e'], ['#f8f0a0', '#c8c048', '#8a8a30', '#4a5028'], ['#ffc080', '#e87838', '#b0442a', '#6a2426'], ['#d8f0a0', '#90b850', '#527e3c', '#2c4e34']],
  deep: [['#a8f0c0', '#4aa888', '#23685e', '#123c42'], ['#c0f0a0', '#5aa05a', '#2a6444', '#143a34'], ['#90d8e8', '#3a88a0', '#20566e', '#122f48']],
  coast: [['#d8f0a8', '#88b868', '#4a8458', '#285048'], ['#c8f0c8', '#68b090', '#3a7c70', '#204c54'], ['#f0e8a0', '#b8b060', '#78803e', '#445030']],
  snow: [['#ffffff', '#e8f2ff', '#a8c4e4', '#5a78a4'], ['#ffffff', '#dcecfc', '#7ca4b8', '#36586c'], ['#ffffff', '#f0f6ff', '#b8cce8', '#6a84b0']],
  works: [['#ffe0c0', '#f0a068', '#b8683c', '#743a24'], ['#fff0b0', '#f0c050', '#b88028', '#74481c'], ['#c0c8dc', '#7e88a4', '#525a78', '#30364e']],
  home: [['#d8f0a0', '#90b850', '#527e3c', '#2c4e34']],
  manila: [['#fff4dc', '#f0d8ac', '#dcbc88', '#c09c6c'], ['#fff8e8', '#f4e0ba', '#e2c696', '#c8a678'], ['#e4ecff', '#b4c4e8', '#8498cc', '#5c6ca4']],
  blank: [['#ffffff', '#fcfbff', '#eeeef8', '#d8daea'], ['#ffffff', '#ffffff', '#f4f4fc', '#dfe1f0']],
};
const EDGE: Record<Season, string> = { gold: '#3a1c24', deep: '#0c1c2c', coast: '#1c2c3c', snow: '#24304c', works: '#201420', blank: '#7a84b0', home: '#201418', manila: '#4c5890' };
const TRUNK: Record<Season, Ramp> = { gold: ['#d8a878', '#a07048', '#6e4632', '#422822'], deep: ['#90a0a8', '#5e6a78', '#3e4658', '#24283c'], coast: ['#c8b098', '#8e7460', '#5e4c48', '#38303a'], snow: ['#a898a0', '#6e6070', '#483e54', '#2c263c'], works: ['#a8b0c8', '#6a7290', '#444a68', '#282c46'], blank: ['#ffffff', '#f4f4fc', '#dfe1f0', '#c4c8de'], home: ['#d8a878', '#a07048', '#6e4632', '#422822'], manila: ['#fff0d0', '#e8cc9c', '#c8a878', '#9c8060'] };

/** A tree, 72 by 88, standing on the bottom middle. */
export function tree(season: Season, seed: number): Pix {
  if (season === 'works') return cogs(72, 88, seed, 5);
  const p = new Pix(72, 88), r = seeded(seed * 31 + 7), leaf = LEAVES[season][seed % LEAVES[season].length], bark = TRUNK[season], lean = (r() - 0.5) * 8;
  p.part(poly([28, 88], [32, 78], [33 + lean * 0.5, 48], [41 + lean * 0.5, 48], [42, 78], [47, 88], [39, 84], [36, 88], [33, 84]), bark);
  p.part(cap(37 + lean * 0.4, 60, 22 + lean, 42, 2.4, 1.6), bark).part(cap(38 + lean * 0.4, 56, 52 + lean, 40, 2.4, 1.6), bark);
  for (let i = 0; i < 9; i++) p.px(34 + r() * 6, 54 + r() * 28, bark[3], 1, 3);
  // Leaves in clumps, the back ones first and darker
  const clumps: [number, number, number][] = [];
  for (let i = 0; i < 17; i++) { const a = r() * Math.PI * 2, d = Math.sqrt(r()); clumps.push([36 + lean + Math.cos(a) * d * 21, 28 + Math.sin(a) * d * 19, 8 + r() * 5]); }
  clumps.sort((a, b) => a[1] - b[1]);
  const shade: Ramp = [leaf[2], leaf[2], leaf[3], leaf[3]];
  for (const [x, y, s] of clumps) p.part(rag(x + 1, y + 5, s + 2, s * 0.85 + 2, seed), shade, { line: false });
  for (const [x, y, s] of clumps) p.part(rag(x, y, s, s * 0.82, seed), leaf, { line: false, shade: (y - 28) / 90 });
  for (let i = 0; i < 90; i++) { const x = Math.round(r() * 71), y = Math.round(r() * 58), c = p.c[y * 72 + x]; if (c === leaf[1] || c === leaf[2]) p.px(x, y, c === leaf[1] ? leaf[0] : leaf[1], 2, 1); }
  return p.outline(EDGE[season]);
}
/** A bush: the same leaves, with no trunk to speak of. 48 by 32. */
export function bush(season: Season, seed: number): Pix {
  if (season === 'works') return cogs(48, 32, seed, 3);
  const p = new Pix(48, 32), r = seeded(seed * 17 + 3), leaf = LEAVES[season][seed % LEAVES[season].length], at: [number, number, number][] = [];
  for (let i = 0; i < 9; i++) at.push([11 + r() * 26, 13 + r() * 11, 6 + r() * 4]);
  at.sort((a, b) => a[1] - b[1]);
  for (const [x, y, s] of at) p.part(rag(x + 1, y + 4, s + 1, s * 0.8 + 2, seed), [leaf[2], leaf[3], leaf[3], leaf[3]], { line: false });
  for (const [x, y, s] of at) p.part(rag(x, y, s, s * 0.8, seed), leaf, { line: false, shade: (y - 16) / 50 });
  for (let i = 0; i < 30; i++) { const x = Math.round(r() * 47), y = Math.round(r() * 28), c = p.c[y * 48 + x]; if (c === leaf[1] || c === leaf[2]) p.px(x, y, c === leaf[1] ? leaf[0] : leaf[1], 2, 1); }
  return p.outline(EDGE[season]);
}
/** What there is instead of trees, inside a clock: wheels, one in front of another. */
function cogs(w: number, h: number, seed: number, n: number): Pix {
  const p = new Pix(w, h), r = seeded(seed * 13 + 5);
  if (h > 50) p.part(box(w / 2 - 3, 20, w / 2 + 3, h, 1), TRUNK.works).part(box(w / 2 - 9, h - 6, w / 2 + 9, h, 1), TRUNK.works);
  for (let i = 0; i < n; i++) {
    const R = h > 50 ? 10 + r() * 9 : 7 + r() * 4, x = R + 3 + r() * (w - R * 2 - 6), y = h > 50 ? 20 + (i / n) * (h - 44) + r() * 8 : h - R - 1, c = LEAVES.works[Math.floor(r() * 3)], t = Math.round(R * 0.75), a0 = r() * 3;
    for (let k = 0; k < t; k++) { const a = a0 + (k / t) * 6.283; p.part(cap(x + Math.cos(a) * R * 0.8, y + Math.sin(a) * R * 0.8, x + Math.cos(a) * R, y + Math.sin(a) * R, 1.6), c); }
    p.part(ell(x, y, R * 0.84), c).part(ell(x, y, R * 0.5), [c[3], c[3], c[3], c[3]]).part(ell(x, y, R * 0.24), c);
    for (let k = 0; k < 3; k++) { const a = a0 + k * 2.094; p.part(cap(x, y, x + Math.cos(a) * R * 0.6, y + Math.sin(a) * R * 0.6, 1), c); }
  }
  return p.outline(EDGE.works);
}
const rag = (cx: number, cy: number, rx: number, ry: number, seed: number) => (x: number, y: number): boolean => {
  const a = Math.atan2((y - cy) / ry, (x - cx) / rx), d = Math.hypot((x - cx) / rx, (y - cy) / ry);
  return d <= 0.84 + noise(Math.cos(a) * 3 + cx, Math.sin(a) * 3 + cy, seed) * 0.34;
};

/** Things that stand about: tufts, ferns, flowers, mushrooms... */
export const props = (season: Season, litter?: Ramp): Sheet => {
  const G = litter ?? ({ gold: ['#e0e880', '#a0b048', '#687c38', '#3c5030'], deep: ['#a0e8b0', '#4a9a78', '#286258', '#163c40'], coast: ['#f4f0b8', '#c0c880', '#7c9a68', '#48685a'], snow: ['#ffffff', '#e0ecfc', '#a0b8d8', '#6880a8'], works: ['#ffe0a0', '#c89050', '#805030', '#4c2c28'], blank: ['#ffffff', '#c8cce4', '#a4aaca', '#8088b0'], home: ['#e0e880', '#a0b048', '#687c38', '#3c5030'], manila: ['#fff4dc', '#8c9cd0', '#5c6cac', '#404c84'] } as Record<Season, Ramp>)[season];
  const blade = (p: Pix, x: number, h: number, lean: number, c: string) => { for (let i = 0; i < h; i++) p.px(x + lean * (i / h) ** 2, 23 - i, i > h * 0.7 ? G[0] : c); };
  const tuft = (seed: number, n: number) => (p: Pix) => { const r = seeded(seed); for (let i = 0; i < n; i++) blade(p, 8 + r() * 16, 5 + r() * 9, (r() - 0.5) * 9, r() > 0.5 ? G[1] : G[2]); };
  const flower = (c: Ramp, seed: number) => (p: Pix) => { tuft(seed, 9)(p); const r = seeded(seed); for (let i = 0; i < 5; i++) { const x = 8 + r() * 15, y = 9 + r() * 8; p.px(x, y, c[1], 3, 3).px(x + 1, y, c[0], 1, 3).px(x + 1, y + 1, '#ffe14a').px(x + 1, y + 3, G[2], 1, 24 - y - 4); } };
  return sheet(32, 24, {
    tuft0: tuft(1, 14), tuft1: tuft(2, 20), tuft2: tuft(3, 9),
    flower0: flower(['#ffffff', '#ffd8e8', '#f0a0c0', '#c06090'], 4), flower1: flower(['#d8e8ff', '#8ab0ff', '#5a78d8', '#3a4a98'], 5),
    fern: (p) => { const r = seeded(8); for (let k = 0; k < 7; k++) { const a = -Math.PI * (0.12 + 0.76 * (k / 6)), l = 14 + r() * 5; for (let i = 2; i < l; i++) { const x = 16 + Math.cos(a) * i, y = 22 + Math.sin(a) * i + (i / l) ** 2 * 9; p.px(x, y, G[2]); if (i % 2) p.px(x - 1, y + 1, G[1], 1, 2).px(x + 1, y - 1, i > l * 0.6 ? G[0] : G[1], 1, 2); } } },
    shroom: (p) => { for (const [x, h, s] of [[10, 9, 1], [18, 14, 1.5], [25, 7, 0.9]]) p.part(box(x - 1, 23 - h, x + 1, 24, 0.5), ['#ffffff', '#e8f8ff', '#b0d0e0', '#7090b0']).part((xx, yy) => ell(x, 24 - h, 3.6 * s, 3.2 * s)(xx, yy) && yy < 24.6 - h, ['#e0ffff', '#70f0f0', '#38b8d8', '#2070b0'], { glow: true }); p.outline('#0c1c2c'); },
    rock: (p) => { p.part(poly([4, 24], [6, 14], [13, 8], [22, 10], [28, 17], [29, 24]), ['#d0d4d8', '#9aa0a8', '#6a7080', '#454a5e']).px(8, 13, G[1], 6, 2).px(15, 10, G[1], 4, 1).outline(); },
  });
};

const CLAY: Ramp = ['#ffc8a0', '#d88858', '#a05838', '#643424'];
export const bits = (): Sheet => sheet(32, 48, {
  chest0: (p) => { p.part(box(5, 30, 27, 47, 2), ['#ffd8a0', '#c88848', '#8e5528', '#5a3018']).part(box(4, 25, 28, 35, 4), ['#ffd8a0', '#c88848', '#8e5528', '#5a3018']); for (const x of [7, 23]) p.px(x, 26, '#f0c050', 2, 21); p.px(5, 34, K, 22, 1).part(box(13, 32, 19, 39, 1), ['#fff0b0', '#f0c050', '#b88028', '#74481c']).px(15, 35, K, 2, 2).outline(); },
  chest1: (p) => { p.part(box(4, 16, 28, 28, 4), ['#c88848', '#8e5528', '#5a3018', '#3a1c10']).part(box(5, 27, 27, 34, 1), ['#241018', '#241018', '#180a10', '#180a10']).part(box(5, 32, 27, 47, 2), ['#ffd8a0', '#c88848', '#8e5528', '#5a3018']); for (const x of [7, 23]) p.px(x, 33, '#f0c050', 2, 14); p.outline(); },
  lamp: (p) => { p.part(box(14.5, 18, 17.5, 47, 1), ['#8a8fa8', '#55607a', '#3a3f58', '#24263c']).part(box(12, 44, 20, 48, 1), ['#8a8fa8', '#55607a', '#3a3f58', '#24263c']).part(box(11, 6, 21, 18, 2), ['#ffffff', '#fff1a0', '#ffd060', '#ffb040'], { glow: true }).part(poly([9, 7], [16, 0], [23, 7]), ['#8a8fa8', '#55607a', '#3a3f58', '#24263c']).px(15, 7, '#55607a', 1, 11).outline(); },
  sign: (p) => { p.part(box(14, 26, 18, 48, 1), ['#d8a878', '#a07048', '#6e4632', '#422822']).part(poly([3, 18], [24, 18], [29, 23], [24, 29], [3, 29]), ['#ffe0b0', '#d8a060', '#a8743a', '#7a4a22']).px(7, 21, '#5a3018', 13, 1).px(7, 24, '#5a3018', 10, 1).outline(); },
  barrel: (p) => { p.part(box(7, 28, 25, 48, 4), ['#e8b888', '#b07848', '#7e4e30', '#4a2c20']).px(8, 33, '#55607a', 17, 2).px(8, 42, '#55607a', 17, 2).part(ell(16, 30, 8, 2.4), ['#c89060', '#a87048', '#7e4e30', '#4a2c20']).outline(); },
  nought: (p) => { const I: Ramp = ['#b8c8ff', '#6478d0', '#4050a0', '#283470']; p.part(not(ell(16, 31, 13, 15), ell(16, 31, 7, 9)), I); for (let i = 0; i < 9; i++) p.px(4 + i * 3, 45 - ((i * 5) % 26), '#8ea0f0', 2, 1); p.outline('#283470'); },
  cross: (p) => { const I: Ramp = ['#ffc0c0', '#e0586c', '#a83450', '#701c34']; p.part(cap(6, 19, 26, 44, 3.4), I).part(cap(26, 19, 6, 44, 3.4), I); p.outline('#701c34'); },
  crate: (p) => { p.part(box(5, 28, 27, 48, 0.5), ['#f0c890', '#c89058', '#98643a', '#5e3a24']).line(6, 47, 26, 29, '#5e3a24').line(6, 29, 26, 47, '#5e3a24').px(5, 28, '#f0c890', 22, 1).outline(); },
  fire0: (p) => fire(p, 0), fire1: (p) => fire(p, 1), fire2: (p) => fire(p, 2),
  pot: (p) => { p.part(ell(16, 38, 9, 9.4), CLAY).part(box(11, 26, 21, 31, 1), CLAY).part(box(9, 24, 23, 27.5, 1), CLAY).px(9, 36, '#f4d8a0', 15, 1).px(9, 39, '#f4d8a0', 15, 1).outline(); },
  jar: (p) => { p.part(box(9, 31, 23, 48, 3), ['#e8fbff', '#b0dce8', '#78a8bc', '#486c84']).part(box(10, 38, 22, 47, 2), ['#ffd080', '#f0a040', '#b86a24', '#743c18']).part(box(10, 27, 22, 32, 1), ['#e8b888', '#b07848', '#7e4e30', '#4a2c20']).px(12, 41, '#fff4d8', 8, 4).outline(); },
  sack: (p) => { p.part(poly([6, 48], [5, 38], [9, 30], [13, 27], [19, 27], [23, 30], [27, 38], [26, 48]), ['#fff0d0', '#d8bc90', '#a48660', '#6c543c']).part(poly([11, 28], [9, 22], [16, 24], [23, 22], [21, 28]), ['#fff0d0', '#d8bc90', '#a48660', '#6c543c']).px(11, 28, '#8a3a34', 11, 2).px(11, 37, '#8a7050', 10, 1).px(13, 39, '#8a7050', 6, 1).outline(); },
  plant: (p) => { const r = seeded(9); for (let k = 0; k < 9; k++) { const a = -Math.PI * (0.1 + 0.8 * (k / 8)), l = 11 + r() * 5; p.part(cap(16, 31, 16 + Math.cos(a) * l, 30 + Math.sin(a) * l, 1.8, 0.8), LEAVES.gold[3]); } p.part(poly([9, 34], [23, 34], [21, 48], [11, 48]), CLAY).part(box(8, 31, 24, 35, 1), CLAY).outline(); },
  easel: (p) => { p.part(cap(8, 48, 15, 10, 1.1), TRUNK.gold).part(cap(24, 48, 17, 10, 1.1), TRUNK.gold).part(box(5, 14, 27, 35, 0.5), ['#ffffff', '#fbf4e4', '#e0d4bc', '#b0a08c']).px(7, 17, '#8ab8d8', 18, 7).px(7, 24, '#e8b060', 18, 4).px(7, 28, '#5a88b0', 18, 5).px(10, 29, '#d8ecff', 6, 1).part(box(6, 35, 26, 37, 0.5), TRUNK.gold).outline(); },
  tuba: (p) => { const B: Ramp = ['#fff4c0', '#f0c050', '#b88028', '#70481c']; p.part(poly([8, 16], [24, 16], [19, 26], [13, 26]), B).part(ell(16, 15, 9, 3.4), B).part(ell(16, 15, 6, 1.8), ['#5a3414', '#4a2810', '#3a1c0c', '#3a1c0c']).part(box(8, 26, 24, 47, 6), B).part(box(12, 30, 20, 43, 3.5), ['#2a1a18', '#2a1a18', '#2a1a18', '#2a1a18']).part(box(13, 32, 15, 41, 0.6), B).part(box(17, 32, 19, 41, 0.6), B).outline(); },
  clockcase: (p) => { p.part(box(8, 14, 24, 48, 1), TRUNK.gold).part(poly([7, 14], [16, 4], [25, 14]), TRUNK.gold).part(ell(16, 19, 6), ['#ffffff', '#fff6e0', '#e8d8b8', '#b09878']).line(16, 19, 16, 15, K).line(16, 19, 18, 22, K).px(12, 28, '#2a1a18', 8, 15).part(ell(16, 39, 2.6), ['#fff4c0', '#f0c050', '#b88028', '#70481c']).px(15, 29, '#b88028', 1, 9).outline(); },
  horn: (p) => { p.part(box(14.5, 20, 17.5, 48, 1), TRUNK.deep).part(poly([14, 13], [26, 5], [28, 22], [14, 18]), ['#ffe0a0', '#e0a848', '#a06c2c', '#643c1c']).part(ell(27, 13.5, 2.6, 8.4), ['#5a3414', '#4a2810', '#3a1c0c', '#3a1c0c']).part(box(9, 12, 15, 19, 1), TRUNK.deep).outline(); },
  marrow: (p) => { p.part(cap(8, 42, 24, 41, 5.4, 6), ['#e8f8a8', '#90c050', '#4e8038', '#2a4c2c']).px(8, 39, '#e8f8a8', 14, 1).px(9, 43, '#d8f090', 14, 1).part(cap(27, 39, 30, 35, 1.2), LEAVES.gold[3]).outline(); },
  canes: (p) => { const r = seeded(3); for (const [a, b] of [[7, 15], [16, 16], [25, 17]]) p.part(cap(a, 48, b, 8, 0.8), TRUNK.gold); for (let i = 0; i < 26; i++) { const y = 12 + r() * 33, x = 16 + (r() - 0.5) * (y * 0.42); p.part(ell(x, y, 2.4, 2), LEAVES.gold[i % 5 ? 3 : 1], { line: false }); } for (let i = 0; i < 6; i++) p.px(10 + r() * 12, 20 + r() * 20, '#ff6a50', 2, 2); p.outline(); },
  scarecrow: (p) => { p.part(box(15, 24, 17, 48, 0.5), TRUNK.gold).part(cap(4, 22, 28, 22, 1.2), TRUNK.gold).part(poly([8, 19], [24, 19], [23, 35], [9, 35]), ['#c8b0e0', '#7a5a9a', '#4a3468', '#2e2044']).part(ell(16, 13, 5.4), ['#fff0d0', '#d8bc90', '#a48660', '#6c543c']).part(box(7, 7, 25, 9, 0.6), TRUNK.gold).part(box(11, 1, 21, 8, 1), TRUNK.gold).px(14, 12, K, 1, 2).px(18, 12, K, 1, 2).px(14, 16, K, 5, 1).outline(); },
  post2: (p) => { p.part(box(14.5, 22, 17.5, 47, 0.5), ['#fff4c0', '#f0c050', '#b88028', '#70481c']).part(ell(16, 21, 3), ['#fff4c0', '#f0c050', '#b88028', '#70481c']).part(box(10, 45, 22, 48, 1), ['#fff4c0', '#f0c050', '#b88028', '#70481c']).outline(); },
  honesty: (p) => { p.part(box(6, 30, 26, 48, 1), ['#f0c890', '#c89058', '#98643a', '#5e3a24']).part(poly([4, 30], [28, 30], [25, 24], [7, 24]), ['#a8d8a0', '#5a9a58', '#38683c', '#204028']).px(12, 33, K, 8, 2).px(9, 38, '#fff4d8', 14, 6).px(11, 40, '#8a3a34', 10, 1).px(11, 42, '#8a3a34', 7, 1).outline(); },
  ghost: (p) => { for (const [a, b, c, d] of [[8, 14, 16, 6], [16, 6, 24, 14], [24, 14, 24, 47], [24, 47, 8, 47], [8, 47, 8, 14]]) p.line(a, b, c, d, '#a8b0d0'); p.px(12, 20, '#a8b0d0', 2, 3).px(18, 20, '#a8b0d0', 2, 3); },
  phone: (p) => { const R: Ramp = ['#ffa090', '#e0383c', '#a82030', '#641420']; p.part(box(5, 3, 27, 48, 1.5), R).part(box(3, 1, 29, 7, 2), R).px(8, 3, '#fff1d0', 16, 2, true); for (let j = 0; j < 4; j++) for (let i = 0; i < 3; i++) p.px(8 + i * 6, 10 + j * 8, '#ffe8a0', 4, 6, true); p.px(15, 24, '#1a1428', 3, 8).outline(); },
  bench: (p) => { p.part(box(2, 30, 30, 34, 0.5), TRUNK.gold).part(box(1, 37, 31, 41, 0.5), TRUNK.gold).px(4, 41, '#24263c', 2, 7).px(26, 41, '#24263c', 2, 7).outline(); },
  post: (p) => { p.part(box(13, 20, 19, 48, 1), TRUNK.deep).part(ell(16, 21, 4.4, 2.4), TRUNK.deep).part(cap(11, 30, 21, 32, 1.5), ['#fff0d0', '#d8c098', '#a08860', '#6a5438']).outline(); },
  pencil: (p) => { p.part(box(12, 8, 20, 48, 0), ['#fff1a0', '#ffd24a', '#f0a830', '#b87820']).part(poly([12, 9], [16, 0], [20, 9]), ['#fff0d8', '#f0d0a0', '#d0a878', '#a87c54']).part(poly([14.6, 4], [16, 0], [17.4, 4]), [K, K, K, K]).px(14, 10, '#fff8d0', 1, 38).outline(); },
  papers: (p) => { const r = seeded(4); for (let i = 0; i < 12; i++) { const y = 46 - i * 1.9, x = 16 + (r() - 0.5) * 5; p.part(poly([x - 12, y - 2], [x + 11, y - 3], [x + 12, y + 1], [x - 11, y + 2]), i % 3 ? ['#ffffff', '#f6f4fc', '#dcdcec', '#a8acc8'] : ['#fff8d8', '#f4e8b0', '#d8c488', '#a08c58']); } p.outline('#5a6490'); },
  takeone: (p) => { const R: Ramp = ['#ffa898', '#e8484a', '#b02c40', '#701c34']; p.part(box(14, 30, 18, 47, 0.5), ['#c8ccd8', '#8a8fa8', '#5c6178', '#3a3e54']).part(box(9, 45, 23, 48, 1), ['#8a8fa8', '#5c6178', '#3a3e54', '#282a3c']).part(box(8, 13, 24, 32, 3), R).part(box(10, 15, 22, 21, 1), ['#fff8e0', '#f4ead0', '#d8c8a0', '#a08c68']).px(12, 17, '#b02c40', 8, 1).px(12, 19, '#b02c40', 6, 1).part(ell(16, 26, 3.4), ['#fff8a0', '#ffe14a', '#ffb030', '#d87820'], { glow: true }).px(14, 32, '#ffffff', 5, 5).px(15, 34, K, 3, 1).outline(); },
  brollies: (p) => { const T = (a: number, b: number, c: string, d: string) => p.line(16, 34, a, b, c).line(17, 34, a + 1, b, d); p.part(box(9, 28, 23, 46, 2), ['#d8a878', '#a87048', '#74462e', '#46281e']); T(6, 10, '#e8505a', '#a82838'); T(12, 5, '#4a90e8', '#2a5a9c'); T(18, 7, '#f0c040', '#b08020'); T(25, 11, '#5ab87a', '#2f7a4e'); for (const [x, y] of [[6, 10], [12, 5], [18, 7], [25, 11]]) p.px(x - 1, y - 3, '#d8a878', 1, 3).px(x, y - 4, '#d8a878', 3, 1).px(x + 2, y - 3, '#d8a878', 1, 2); p.part(box(9, 28, 23, 46, 2), ['#d8a878', '#a87048', '#74462e', '#46281e']).px(9, 33, '#f0c050', 15, 1).px(9, 42, '#f0c050', 15, 1).outline(); },
  postbox: (p) => { const R: Ramp = ['#ffa090', '#e0383c', '#a82030', '#641420']; p.part(box(8, 12, 24, 45, 1), R).part(box(6, 8, 26, 14, 3), R).part(box(7, 43, 25, 48, 1), ['#4a4a5e', '#33334a', '#24243a', '#181828']).px(10, 17, K, 12, 2).px(11, 22, '#fff4e0', 10, 7).px(13, 24, '#a82030', 6, 1).px(13, 26, '#a82030', 4, 1).px(9, 33, '#ffa090', 1, 8).outline(); },
  ticket: (p) => { p.part(box(6, 30, 26, 44, 1), ['#ffffff', '#fff1d0', '#f0d8a0', '#c8a060'], { glow: true }).px(9, 33, '#b02838', 14, 2).px(12, 37, '#1a1428', 2, 5).px(16, 37, '#1a1428', 2, 5).px(20, 37, '#1a1428', 1, 5).outline(); },
});
function fire(p: Pix, k: number): void {
  p.part(cap(6, 46, 25, 41, 2.2), TRUNK.gold).part(cap(26, 46, 7, 41, 2.2), TRUNK.gold);
  const w = [0, 1.5, -1.5][k], h = [0, -3, 2][k];
  p.part(poly([7, 42], [9 + w, 30 + h], [13, 34], [16 - w, 20 + h], [20, 32], [24 - w, 28 - h], [25, 42]), ['#ffd060', '#ff9a30', '#f86a20', '#d83a20'], { glow: true, line: false });
  p.part(poly([11, 43], [13 + w, 35 + h], [16 - w, 29 + h], [20, 36], [21, 43]), ['#ffffff', '#fff1a0', '#ffd24a', '#ffb040'], { glow: true, line: false });
}

// The ground ------------------------------------------------------------------------------------------------------------------
/** `void`: nothing there at all. The last few are indoors. */
export type Kind = 'grass' | 'path' | 'water' | 'plank' | 'stone' | 'stairs' | 'soil' | 'floor' | 'tile' | 'rug' | 'void';
const HARD = new Set<Kind>(['plank', 'stairs', 'soil', 'floor', 'tile', 'rug', 'void']);
const INSIDE = { floor: ['#4a2c22', '#7e5238', '#966646', '#ac7a54', '#c89a70'], tile: ['#4a4450', '#746c74', '#8c8488', '#a49c9c', '#c0b8b4'], rug: ['#5a1a2c', '#8a2c3c', '#a83c48', '#e0b060', '#f4dc98'], soil: ['#3a241e', '#543428', '#6c4634', '#845840', '#a07050'] };
const GROUND: Record<Season, Record<'grass' | 'path' | 'plank' | 'stone' | 'cliff', readonly string[]>> = {
  gold: { grass: ['#4c6234', '#5a743a', '#6c8640', '#8a9c4c', '#b0b45c'], path: ['#8a6448', '#a87c56', '#c09468', '#d4ac7c', '#e6c898'], plank: ['#4a2c20', '#7a4e34', '#986644', '#b48058', '#d0a074'], stone: ['#5e5a6c', '#7c7888', '#96929e', '#aeaab2', '#c8c4c8'], cliff: ['#54382e', '#74503c', '#92684a', '#b0845e', '#c8a078'] },
  deep: { grass: ['#1a4038', '#225042', '#2c6450', '#3a7c5c', '#5aa070'], path: ['#4c4844', '#62584e', '#786a5a', '#8e7e6a', '#a8987e'], plank: ['#38302e', '#544640', '#6c5a4e', '#88725e', '#a48c74'], stone: ['#3e4a5a', '#52606e', '#687884', '#80909a', '#a0b0b4'], cliff: ['#2a3040', '#3c4454', '#525c6a', '#6a7680', '#88949a'] },
  coast: { grass: ['#4c7058', '#5c8460', '#729a68', '#94b078', '#c0c890'], path: ['#b09468', '#ccb080', '#dcc494', '#ead6a8', '#f8ecc8'], plank: ['#4a4244', '#74645e', '#948074', '#b09c8a', '#ccbca6'], stone: ['#66707c', '#848e98', '#a0a8b0', '#bac0c4', '#d8dcdc'], cliff: ['#7c8088', '#a0a4a4', '#c0c0ba', '#dad8cc', '#f0ece0'] },
  snow: { grass: ['#a8bcdc', '#c4d4ec', '#dce8f8', '#ecf4ff', '#ffffff'], path: ['#7c80a0', '#9498b4', '#acb2ca', '#c4cade', '#e4ecf8'], plank: ['#3c3440', '#5e5060', '#786878', '#948494', '#b8aab8'], stone: ['#585c78', '#747a96', '#9096b0', '#acb2c8', '#dce4f4'], cliff: ['#4a5070', '#646c8c', '#828cac', '#a4b0cc', '#d0dcf0'] },
  works: { grass: ['#3a2a34', '#48343a', '#583e40', '#6a4c48', '#8a6450'], path: ['#7a4c30', '#9a6438', '#b87c44', '#d09858', '#f0c078'], plank: ['#40302c', '#604438', '#7c5a44', '#987252', '#b89068'], stone: ['#444660', '#5c607c', '#767c98', '#9098b2', '#b4bcd0'], cliff: ['#38283c', '#543a48', '#745050', '#96685a', '#c08c68'] },
  home: { grass: ['#2a1c20', '#34242a', '#402c30', '#4c363a', '#5a4244'], path: ['#6a4c3c', '#805e48', '#967056', '#ac8464', '#c89e78'], plank: ['#4a2c20', '#7a4e34', '#986644', '#b48058', '#d0a074'], stone: ['#4a4450', '#645c66', '#7c747a', '#948c8e', '#b0a8a4'], cliff: ['#241820', '#34242a', '#463234', '#58403e', '#705248'] },
  manila: { grass: ['#c8a474', '#d6b486', '#dfc094', '#e6caa0', '#f0dab6'], path: ['#7c88b8', '#e8d2ac', '#f2e2c2', '#f8ecd4', '#fff6e4'], plank: ['#8a6844', '#dcb070', '#e8c080', '#f0cc90', '#fae0b0'], stone: ['#4c5c94', '#6c7cb4', '#8494c8', '#a0b0dc', '#d8e0f8'], cliff: ['#8c6c4c', '#b08c60', '#c8a478', '#dcbc90', '#f0d8b4'] },
  blank: { grass: ['#dcdeee', '#eaebf6', '#f2f2fa', '#f6f6fc', '#ffffff'], path: ['#c4c8e0', '#d4d8ea', '#dfe2f0', '#e6e8f4', '#f0f2fa'], plank: ['#a8b0d0', '#dfe2f0', '#ebedf8', '#f2f3fb', '#ffffff'], stone: ['#a8b0d4', '#e4e6f4', '#eeeff9', '#f3f4fb', '#ffffff'], cliff: ['#a0a8cc', '#c8cce2', '#dfe2f0', '#ecedf7', '#ffffff'] },
};
/** The whole floor of a map as one picture: no tiles to see, and edges that wander. */
export function ground(w: number, h: number, season: Season, at: (x: number, z: number) => { kind: Kind; h: number; solid?: boolean } | undefined): HTMLCanvasElement {
  const S = 16, [c, g] = canvas(w * S, h * S), img = g.createImageData(w * S, h * S), pal = { ...GROUND[season], ...INSIDE };
  const rgb = Object.fromEntries(Object.entries(pal).map(([k, v]) => [k, v.map((x) => { const n = parseInt(x.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; })]));
  for (let y = 0; y < h * S; y++) for (let x = 0; x < w * S; x++) {
    const cx = Math.floor(x / S), cy = Math.floor(y / S), here = at(cx, cy)!;
    const wx = Math.floor((x + (noise(x / 5, y / 5, 1) - 0.5) * 11) / S), wy = Math.floor((y + (noise(x / 5, y / 5, 2) - 0.5) * 11) / S), near = at(wx, wy);
    // Edges wander, but only onto the same level
    const cell = near && near.h === here.h && near.kind !== 'water' && here.kind !== 'water' && !HARD.has(near.kind) && !HARD.has(here.kind) ? near : here;
    const n = noise(x / 9, y / 9, 3) * 0.55 + noise(x / 2.2, y / 2.2, 4) * 0.45;
    let k = Math.floor(n * 3.4 + 0.5), key: keyof typeof pal = 'grass';
    if (cell.kind === 'grass') { if (noise(x / 1.3, y / 2.6, 5) > 0.8) k++; if (noise(x / 40, y / 40, 6) < 0.4) k--; }
    else if (cell.kind === 'path') { key = 'path'; if (noise(x / 2, y / 2, 7) > 0.86) k = 4; if (noise(x / 3, y / 3, 8) > 0.88) k = 0; }
    else if (cell.kind === 'water') { key = 'cliff'; k = 1; }
    else if (cell.kind === 'plank') { key = 'plank'; const u = x % 6; k = u === 0 ? 0 : u === 1 ? 3 : 2 - (noise(x / 6, y / 1.5, Math.floor(x / 6)) > 0.7 ? 1 : 0); if ((y % 16 === 2 || y % 16 === 13) && u === 3) k = 0; }
    else if (cell.kind === 'floor') { key = 'floor'; const v = y % 8, row = Math.floor(y / 8), end = (x + row * 37) % 56 === 0; k = v === 0 || end ? 0 : v === 1 ? 3 : 2 - (noise(x / 9, row * 5 + y / 3, 12) > 0.62 ? 1 : 0) + (noise(row * 3, Math.floor((x + row * 37) / 56), 13) > 0.6 ? 1 : 0); }
    else if (cell.kind === 'tile') { key = 'tile'; const a = Math.floor(x / 16) + Math.floor(y / 16); k = x % 16 === 0 || y % 16 === 0 ? 0 : (a % 2 ? 1 : 3) + (noise(x / 3, y / 3, 14) > 0.75 ? 1 : 0) - (x % 16 === 15 || y % 16 === 15 ? 1 : 0); }
    else if (cell.kind === 'soil') { key = 'soil'; const v = y % 8; k = v < 2 ? 0 : v < 4 ? 1 : v < 6 ? 3 : 2; if (noise(x / 1.6, y / 1.6, 15) > 0.78) k = Math.min(4, k + 1); }
    else if (cell.kind === 'rug') {
      key = 'rug';
      const off = (dx: number, dy: number) => at(cx + dx, cy + dy)?.kind !== 'rug', ux = x % S, uy = y % S, d = Math.min(off(-1, 0) ? ux : 99, off(1, 0) ? S - 1 - ux : 99, off(0, -1) ? uy : 99, off(0, 1) ? S - 1 - uy : 99);
      k = d === 0 ? 0 : d === 2 || d === 3 ? 3 : d === 5 ? 4 : (Math.abs((x % 16) - 8) + Math.abs((y % 16) - 8)) % 8 < 2 && d > 6 ? 3 : (x + y) % 2 ? 1 : 2;
    }
    else {
      key = 'stone';
      const row = Math.floor(y / 8), sx = x + (row % 2) * 6, edge = y % 8 === 0 || sx % 12 === 0;
      k = edge ? 0 : (y % 8 === 1 || sx % 12 === 1 ? 4 : 2) + (noise(Math.floor(sx / 12) * 3, row * 3, 9) > 0.6 ? -1 : 0);
      if (cell.kind === 'stone' && season !== 'works' && season !== 'blank' && noise(x / 6, y / 6, 10) > (season === 'coast' ? 0.84 : 0.68)) { key = 'grass'; k = Math.floor(n * 4); }
    }
    let m = 1;
    // Darker in under a bank, and a lip along the top of one
    const S1 = S - 1, ux = x % S, uy = y % S, up = (dx: number, dy: number) => (at(cx + dx, cy + dy)?.h ?? here.h) - here.h;
    if (here.kind !== 'water' && here.kind !== 'stairs' && here.kind !== 'void') {
      if (up(0, -1) > 0.6) m *= 0.62 + 0.38 * Math.min(1, uy / 9);
      if (up(-1, 0) > 0.6) m *= 0.7 + 0.3 * Math.min(1, ux / 7);
      if (up(1, 0) > 0.6) m *= 0.7 + 0.3 * Math.min(1, (S1 - ux) / 7);
      if (up(0, 1) < -0.3 && uy > S1 - 2 - noise(x / 2, 0, 11) * 2) m *= 1.25;
    }
    if (here.solid && here.kind === 'grass') m *= 0.8;
    // Squared paper
    if (season === 'blank' && (x % 32 === 0 || y % 32 === 0) && here.kind !== 'stairs') m *= 0.93;
    const col = rgb[key][Math.max(0, Math.min(4, k))], i = (y * w * S + x) * 4;
    img.data[i] = Math.min(255, col[0] * m); img.data[i + 1] = Math.min(255, col[1] * m); img.data[i + 2] = Math.min(255, col[2] * m); img.data[i + 3] = 255;
  }
  g.putImageData(img, 0, 0);
  return c;
}
/** The side of a bank: grass hanging over the top, then earth and stones. 64 wide, repeats. */
export function cliff(season: Season): HTMLCanvasElement {
  const [c, g] = canvas(64, 32), pal = GROUND[season], wrap = (x: number, y: number, s: number, f: number) => { const t = x / 64; return noise(x / f, y / f, s) * (1 - t) + noise((x - 64) / f, y / f, s) * t; };
  for (let y = 0; y < 32; y++) for (let x = 0; x < 64; x++) {
    const over = y < 2 + wrap(x, 0, 21, 2) * 5, n = wrap(x, y, 22, 6) * 0.6 + wrap(x, y, 23, 2) * 0.4, seam = Math.abs(wrap(x, y * 1.6, 24, 9) - 0.5) < 0.03;
    g.fillStyle = over ? pal.grass[y < 1 ? 4 : 2] : pal.cliff[Math.max(0, Math.min(4, seam ? 0 : Math.floor(n * 5) - (y > 24 ? 1 : 0)))];
    g.fillRect(x, y, 1, 1);
  }
  return c;
}

// Houses ----------------------------------------------------------------------------------------------------------------------
export interface HouseLook { wall: 'timber' | 'stone'; colour: string; roof: string; sign?: string }
const shift = (hex: string, k: number): string => { const n = parseInt(hex.slice(1), 16); return `rgb(${[n >> 16, (n >> 8) & 255, n & 255].map((v) => Math.max(0, Math.min(255, Math.round(v * k)))).join()})`; };
/** One wall, w by h squares, and its lit windows. `door`: where the door goes (in squares along), if there is one. */
export function wall(w: number, h: number, o: HouseLook, door?: number): { map: HTMLCanvasElement; glow: HTMLCanvasElement } {
  const W = w * 16, H = h * 16, [map, g] = canvas(W, H), [glow, gg] = canvas(W, H);
  const r = (c: string, x: number, y: number, ww: number, hh: number, on = g) => { on.fillStyle = c; on.fillRect(Math.round(x), Math.round(y), ww, hh); };
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) r(shift(o.colour, 0.88 + noise(x / 3, y / 3, 31) * 0.2 - (y > H - 6 ? 0.12 : 0) - (y < 6 ? 0.18 : 0)), x, y, 1, 1);
  // Stones along the bottom, and all over if that's what it's made of
  for (let y = o.wall === 'stone' ? 0 : H - 10; y < H; y += 5) for (let x = -((y / 5) % 2) * 4; x < W; x += 9) { const k = 0.7 + noise(x, y, 32) * 0.4; r(shift('#8a8898', k * 0.6), x, y, 9, 5); r(shift('#9a98a6', k), x, y, 8, 4); r(shift('#c0bec8', k), x, y, 8, 1); }
  if (o.wall === 'timber') { const T = '#6a4230', D = '#42281e', L = '#94644a'; for (let x = 0; x < W; x += Math.max(24, Math.floor(W / Math.round(W / 32)))) { r(D, x, 0, 5, H); r(T, x, 0, 4, H); r(L, x, 0, 1, H); } r(D, W - 5, 0, 5, H); r(T, W - 4, 0, 4, H); for (const y of [0, Math.floor(H * 0.42)]) { r(T, 0, y, W, 4); r(L, 0, y, W, 1); r(D, 0, y + 4, W, 1); } }
  const window = (x: number, y: number) => {
    r('#3a221a', x - 2, y - 2, 16, 18); r('#a87850', x - 1, y - 1, 14, 16); r('#4a2c20', x, y, 12, 14);
    for (const [px, py] of [[1, 1], [7, 1], [1, 8], [7, 8]]) { r('#ffcf70', x + px, y + py, 4, 5); r('#fff0b0', x + px, y + py, 2, 2); r('#ffcf70', x + px, y + py, 4, 5, gg); r('#fff0b0', x + px, y + py, 2, 2, gg); }
    r('#c89068', x - 3, y + 15, 18, 2); for (let i = 0; i < 5; i++) r(['#e8505a', '#ffd24a', '#5a8a40'][i % 3], x - 2 + i * 3.4, y + 12 + (i % 2), 3, 3);
  };
  const dx = door === undefined ? -99 : door * 16;
  for (let x = 14; x < W - 18; x += 32) if (Math.abs(x + 6 - dx) > 17) window(x, H - 32);
  if (h > 3) for (let x = 14; x < W - 18; x += 32) window(x, 10);
  if (door !== undefined) { r('#2a1610', dx - 10, H - 29, 20, 29); r('#a87850', dx - 9, H - 28, 18, 28); r('#5a3424', dx - 7, H - 26, 14, 26); for (let i = 0; i < 4; i++) r('#74482e', dx - 6 + i * 3.5, H - 25, 2, 24); r('#f0c050', dx + 3, H - 13, 2, 2); r('#ffcf70', dx - 3, H - 23, 6, 4); r('#ffcf70', dx - 3, H - 23, 6, 4, gg); }
  if (o.sign) { g.font = 'bold 10px monospace'; const tw = Math.ceil(g.measureText(o.sign).width) + 8, sx = Math.round(W / 2 - tw / 2), sy = h > 3 ? H - 47 : 4; r('#2a1610', sx - 1, sy - 1, tw + 2, 14); r('#f4ead0', sx, sy, tw, 12); g.fillStyle = '#8a2430'; g.fillText(o.sign, sx + 4, sy + 9); }
  return { map, glow };
}
export function shingles(colour: string): HTMLCanvasElement {
  const [c, g] = canvas(64, 64);
  for (let y = 0; y < 64; y++) for (let x = 0; x < 64; x++) {
    const row = Math.floor(y / 8), u = (x + (row % 2) * 4) % 8, v = y % 8, id = noise(Math.floor(((x + (row % 2) * 4) % 64) / 8) * 7, row * 7, 41);
    g.fillStyle = shift(colour, (v === 0 ? 1.35 : v === 7 || (v === 6 && (u < 2 || u > 5)) ? 0.5 : u === 0 ? 0.62 : 1) * (0.82 + id * 0.36));
    g.fillRect(x, y, 1, 1);
  }
  return c;
}

// Indoors ---------------------------------------------------------------------------------------------------------------------
/** An inside wall: paper above, boards below, and the odd window. */
export function inside(w: number, h: number, paper: string, windows: readonly number[] = []): { map: HTMLCanvasElement; glow: HTMLCanvasElement } {
  const W = w * 16, H = h * 16, [map, g] = canvas(W, H), [glow, gg] = canvas(W, H), r = (c: string, x: number, y: number, ww: number, hh: number, on = g) => { on.fillStyle = c; on.fillRect(x, y, ww, hh); };
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const low = y > H - 17, d = Math.abs((x % 12) - 6) + Math.abs((y % 12) - 6); r(low ? shift('#8a5a3c', (x % 8 === 0 ? 0.6 : x % 8 === 1 ? 1.2 : 1) * (0.9 + noise(x / 5, y / 7, 51) * 0.2)) : shift(paper, (d < 2 ? 1.16 : x % 12 === 0 ? 0.93 : 1) * (0.94 + noise(x / 4, y / 4, 52) * 0.12) * (y < 8 ? 0.8 : 1)), x, y, 1, 1); }
  r('#c08a5c', 0, H - 18, W, 2); r('#4a2c20', 0, H - 16, W, 1); r('#4a2c20', 0, H - 3, W, 3); r('#5a3828', 0, 0, W, 4); r('#8a5a40', 0, 0, W, 1);
  for (const at of windows) { const x = Math.round(at * 16) - 10; r('#4a2c20', x - 2, 9, 24, 22); r('#b08058', x - 1, 10, 22, 20); for (const [a, b] of [[1, 12], [11, 12], [1, 21], [11, 21]]) for (const [on, c] of [[g, '#ffc070'], [gg, '#c87838']] as const) { r(c, x + a, b, 8, 8, on); r(on === g ? '#ffe4a8' : '#e0a050', x + a, b, 4, 3, on); } r('#c04a50', x - 4, 8, 5, 24); r('#c04a50', x + 19, 8, 5, 24); r('#e07a70', x - 4, 8, 1, 24); r('#e07a70', x + 19, 8, 1, 24); r('#7a4c34', x - 6, 6, 32, 2); }
  return { map, glow };
}
export type Front = 'shelf' | 'dresser' | 'cupboard' | 'stove' | 'bench' | 'chest' | 'quilt' | 'press' | 'lost';
/** The front of a bit of furniture. */
export function front(kind: Front, w: number, h: number, seed = 1): HTMLCanvasElement {
  const W = Math.round(w * 16), H = Math.round(h * 16), [c, g] = canvas(W, H), rnd = seeded(seed * 41 + W), r = (k: string, x: number, y: number, ww: number, hh: number) => { g.fillStyle = k; g.fillRect(Math.round(x), Math.round(y), ww, hh); };
  const wood = kind === 'stove' ? '#4a4658' : kind === 'press' ? '#5a7a8a' : '#8e5c3c';
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) r(kind === 'quilt' ? ['#c8505a', '#f0d8a8', '#4a88a0', '#e0a040', '#6a9a60'][(Math.floor(x / 6) * 2 + Math.floor(y / 6) * 3) % 5] : shift(wood, 0.86 + noise(x / 6, y / 2, 61) * 0.28), x, y, 1, 1);
  const dark = shift(wood, 0.42), light = shift(wood, 1.4);
  if (kind === 'quilt') { for (let x = 0; x < W; x += 6) r('rgba(40,16,40,.2)', x, 0, 1, H); for (let y = 0; y < H; y += 6) r('rgba(40,16,40,.2)', 0, y, W, 1); return c; }
  r(light, 0, 0, W, 1); r(dark, 0, H - 1, W, 1); r(dark, 0, 0, 1, H); r(dark, W - 1, 0, 1, H);
  if (kind === 'shelf' || kind === 'dresser') {
    const low = kind === 'dresser' ? H * 0.42 : 3, rows = kind === 'dresser' ? 2 : 3, rh = Math.floor((H - low - 3) / rows);
    for (let i = 0; i < rows; i++) {
      const y = 3 + i * rh; r('#2c1a1c', 2, y, W - 4, rh - 2); r(light, 1, y + rh - 2, W - 2, 1); r(dark, 1, y + rh - 1, W - 2, 1);
      if (kind === 'dresser') for (let x = 4; x + 7 < W; x += 8) { r('#e8f0f8', x, y + rh - 9, 6, 6); r('#5a88c0', x + 1, y + rh - 8, 4, 4); r('#ffffff', x + 2, y + rh - 7, 2, 2); }
      else for (let x = 3; x < W - 5; ) { const q = rnd(); if (q > 0.86) { x += 4; continue; } if (q < 0.14) { r(['#d88858', '#78a8bc', '#90c050'][Math.floor(rnd() * 3)], x, y + rh - 8, 5, 6); r('rgba(255,255,255,.35)', x, y + rh - 8, 1, 5); x += 6; continue; } const b = 2 + Math.floor(rnd() * 2), t = 6 + Math.floor(rnd() * (rh - 10)), k = ['#b84848', '#4a78a8', '#5a8a50', '#d0a040', '#7a5a9a', '#d8c8a8'][Math.floor(rnd() * 6)]; r(k, x, y + rh - 2 - t, b, t); r('rgba(255,255,255,.3)', x, y + rh - 2 - t, 1, t); x += b; }
    }
    if (kind === 'dresser') for (let x = 0; x < 2; x++) { const a = 2 + x * (W / 2 - 1), ww = Math.floor(W / 2) - 3; r(dark, a, H - low + 1, ww, low - 4); r(shift(wood, 1.1), a + 1, H - low + 2, ww - 2, low - 6); r('#f0c050', a + (x ? 2 : ww - 4), H - low / 2, 2, 2); }
  } else if (kind === 'lost') {
    // Two shelves, and one of everything
    const rh = Math.floor((H - 4) / 2), C = ['#e8505a', '#4a90e8', '#f0c040', '#5ab87a', '#b070d8', '#f0ece0', '#e88848'];
    for (let i = 0; i < 2; i++) {
      const y = 2 + i * rh, b = y + rh - 2; r('#22161c', 1, y, W - 2, rh - 2); r(light, 1, b, W - 2, 1); r(dark, 1, b + 1, W - 2, 1);
      for (let x = 2; x < W - 8; ) {
        const q = Math.floor(rnd() * 8), k = C[Math.floor(rnd() * C.length)], d = shift(k, 0.66);
        if (q === 0) { r(k, x, b - 6, 3, 4); r(k, x, b - 3, 7, 3); r(d, x, b - 1, 7, 1); x += 8; } // a boot
        else if (q === 1) { r(k, x + 1, b - 5, 5, 4); r(d, x + 1, b - 3, 5, 1); r(k, x - 0, b - 1, 7, 1); x += 8; } // a hat
        else if (q === 2) { r('#b07a4a', x + 1, b - 4, 5, 4); r('#c89060', x + 1, b - 7, 5, 4); r('#b07a4a', x, b - 8, 2, 2); r('#b07a4a', x + 5, b - 8, 2, 2); r(K, x + 2, b - 6, 1, 1); r(K, x + 4, b - 6, 1, 1); x += 8; } // a bear
        else if (q === 3) { r(k, x, b - 5, 5, 5); r('#ffffff', x + 1, b - 5, 1, 2); r(d, x, b - 1, 5, 1); x += 6; } // a ball
        else if (q === 4) { r('#f0c050', x + 1, b - 7, 4, 4); r('#f0c050', x, b - 6, 6, 1); r('#b88028', x + 2, b - 3, 2, 2); r('#6a4a30', x + 1, b - 1, 4, 1); x += 7; } // a cup, for second
        else if (q === 5) { for (let j = 0; j < 3; j++) r(C[(j * 2 + x) % 7], x, b - 2 - j * 2, 8, 2); x += 9; } // some jumpers
        else if (q === 6) { r(d, x, b - 8, 2, 8); r(k, x + 2, b - 7, 2, 7); r('#d8c8a8', x, b - 9, 3, 1); x += 5; } // brollies
        else x += 4; // whoever's was here came back for it
        if (rnd() > 0.6) r('#fff8e0', x - 4, b, 3, 2);
      }
    }
  } else if (kind === 'cupboard' || kind === 'chest' || kind === 'press') { const n = W > 20 ? 2 : 1, ww = Math.floor((W - 3) / n) - 1; for (let i = 0; i < n; i++) { const a = 2 + i * (ww + 1); r(dark, a, 3, ww, H - 7); r(shift(wood, 1.12), a + 1, 4, ww - 2, H - 9); r(dark, a + 3, 7, ww - 6, Math.floor(H * 0.36)); r(shift(wood, 0.92), a + 4, 8, ww - 8, Math.floor(H * 0.36) - 2); r('#f0c050', i || n === 1 ? a + 2 : a + ww - 4, Math.floor(H * 0.56), 2, 3); } }
  else if (kind === 'stove') { r('#241c28', 3, H * 0.4, W - 6, H * 0.4); for (let x = 4; x < W - 4; x += 2) { const t = 3 + rnd() * 4; r('#ff9a30', x, H * 0.8 - t, 2, t); r('#ffe080', x, H * 0.8 - t / 2, 1, t / 2); } r('#8a8fa8', 2, H * 0.4 - 1, W - 4, 1); r('#f0c050', 3, 4, 2, 2); r('#f0c050', W - 5, 4, 2, 2); }
  else { r(dark, 2, 4, W - 4, 1); for (let x = 6; x < W - 6; x += 12) { r(dark, x, 6, 9, Math.max(3, H - 10)); r(shift(wood, 1.15), x + 1, 7, 7, Math.max(1, H - 12)); r('#f0c050', x + 4, 8, 2, 1); } }
  return c;
}
