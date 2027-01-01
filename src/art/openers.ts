// The front of each chapter: a pencil drawing, and then somebody goes over it with a crayon. Whoever's with you by then is in it.
import { Pix, ell, box, cap, not, poly, seeded, type Ramp } from './pix';
import { H, W, glow, paper, pencil, steam, wash, who, type Art, type Ctx, type Picture, type Pose } from './pictures';
import { cloud, coloured, hill, house, layer, meadow, mug, put, tick } from './endings';
import { bush, tree } from './scenery';

const WOOD: Ramp = ['#c88a54', '#a06438', '#7a4628', '#4e2a1c'], STONE: Ramp = ['#d8ccc0', '#a89c98', '#7c7078', '#50465a'], CREAM: Ramp = ['#ffffff', '#f4ead8', '#d8c8ac', '#a89478'], BRASS: Ramp = ['#ffe89a', '#e0a840', '#a87028', '#6a4018'], RED: Ramp = ['#ff9a80', '#d84a3c', '#a02c30', '#641a28'], TEAL: Ramp = ['#8ad8c8', '#3a9a90', '#246a6c', '#164248'], IRON: Ramp = ['#8a90b0', '#585e80', '#3a3e5c', '#22243c'], NIGHT: Ramp = ['#4a4880', '#343264', '#24224a', '#161430'], SNOW: Ramp = ['#ffffff', '#eef4ff', '#c8d8f0', '#94a8d0'], INK: Ramp = ['#4858b0', '#4858b0', '#38489a', '#28347a'];
const draw = (g: Ctx, f: (p: Pix) => void): void => { const p = new Pix(W, H); f(p); p.to(g, 0, 0); };
/** A bird, a long way off. */
const bird = (g: Ctx, x: number, y: number, s: number, c = '#4a3c60'): void => { g.fillStyle = c; const up = tick(s, 4) ? -1 : 1; g.fillRect(Math.round(x), Math.round(y), 2, 1); for (const d of [-1, 1]) { g.fillRect(Math.round(x + d * 2), Math.round(y - up), 2, 1); g.fillRect(Math.round(x + d * 4), Math.round(y - up * 2), 2, 1); } };
const clockface = (p: Pix, x: number, y: number, r: number, hour: number, min: number): void => {
  p.part(ell(x, y, r + 3), BRASS).part(ell(x, y, r), CREAM, { flat: true });
  for (let i = 0; i < 12; i++) { const a = (i / 12) * Math.PI * 2; p.px(Math.round(x - 0.5 + Math.sin(a) * (r - 3)), Math.round(y - 0.5 - Math.cos(a) * (r - 3)), '#4a3450', i % 3 ? 1 : 2, i % 3 ? 1 : 2); }
  for (const [turn, l, w] of [[hour / 12, 0.5, 1.5], [min / 60, 0.78, 1]] as const) p.part(cap(x, y, x + Math.sin(turn * Math.PI * 2) * r * l, y - Math.cos(turn * Math.PI * 2) * r * l, w), ['#4a3450', '#4a3450', '#382840', '#281c34'], { flat: true, line: false });
};
const booth = (p: Pix, x: number, foot: number): void => { p.part(box(x, foot - 46, x + 24, foot, 1), RED).part(box(x - 1, foot - 50, x + 25, foot - 44, 1), RED).px(x + 4, foot - 48, '#fff4d8', 16, 2); for (let j = 0; j < 4; j++) for (let i = 0; i < 2; i++) p.px(x + 4 + i * 9, foot - 41 + j * 9, '#a8e0e8', 7, 7); };
const phone = (p: Pix, x: number, y: number, up: number): void => { p.part(poly([x - 7, y], [x - 4, y - 7], [x + 4, y - 7], [x + 7, y]), RED).part(cap(x - 6, y - 9 - up, x + 6, y - 9 - up, 2), RED); };

/** `who`: who's with you, him first. `n`: which one. (0's the last page) */
export function opener(n: number, art: Art, party: readonly string[], over: string, name: string): Picture {
  const gang = (g: Ctx, x: number, y: number, gap: number, size: number, frame: string | ((id: string, i: number) => string), o: Pose = {}): void => { for (const back of [1, 0]) for (let i = back; i < party.length; i += 2) who(g, art, party[i], typeof frame === 'string' ? frame : frame(party[i], i), x + i * gap, Math.min(y, 172) - back * 3 * size, { size, ...o }); };
  const crayon = pencil([['#ffd090', '#ff8c30', '#d8601c', '#8a3814'], ['#b0e0ff', '#4a98e0', '#2c64a8', '#183c6c'], ['#c8f0a8', '#68b850', '#3c8038', '#204c24'], ['#ffc0d8', '#e868a0', '#a83c70', '#642040']][n % 4] as unknown as Ramp);
  const done = (paint: (g: Ctx, s: number) => void): Picture => ({ ...coloured(name, 6.4, paint, crayon, paper()), over });
  const r = seeded(n * 31 + 5);

  switch (n) {
    // It's a nice morning. It'll be a nice morning for a while
    case 1: {
      const back = layer((p, g) => {
        wash(g, 0, 0, W, 110, ['#4a88c0', '#88c0dc', '#ffe0b0', '#ffc888']); cloud(p, 60, 26); cloud(p, 236, 18, 0.8); hill(84, 15, 44, 1, ['#c88cac', '#a86c98', '#865484', '#64406c'])(p); hill(104, 8, 62, 2.6, ['#dcd068', '#aab04c', '#7e9044', '#566a3a'])(p); p.to(g, 0, 0);
        // Home's over there
        house(g, 196, 104, 24, 17, '#f4e4c8', '#b84838'); house(g, 246, 106, 26, 18, '#f8d8c0', '#6a4a88');
        draw(g, (q) => { q.part(box(226, 58, 244, 104, 0), ['#e8b880', '#c89a68', '#a07848', '#6a4830']).part(poly([223, 59], [235, 44], [247, 59]), RED); clockface(q, 235, 71, 5, 5.07, 4); hill(132, 7, 76, 4, ['#c8d068', '#94a848', '#688440', '#466038'])(q); });
        // All the way round
        draw(g, (q) => { const road: [number, number][] = [[232, 104], [214, 110], [246, 117], [176, 128], [74, 140], [128, 160], [176, 184]]; for (let i = 1; i < road.length; i++) q.part(cap(...road[i - 1], ...road[i], 1 + i * 1.5, 2.5 + i * 2.3), ['#f4d8a0', '#dcb47c', '#c09464', '#94704c'], { line: false, flat: true }); });
        put(g, tree('gold', 4), 296, 158); put(g, tree('gold', 7), 20, 152); put(g, bush('gold', 3), 262, 168); meadow(g, 142, 178, ['#c8c860', '#e0d878', '#627438', '#ffe080'], 5, 150);
        draw(g, (q) => { q.part(box(70, 116, 74, 168, 0), WOOD).part(poly([50, 120], [92, 120], [99, 126], [92, 132], [50, 132]), WOOD).part(poly([94, 136], [60, 136], [53, 141], [60, 147], [94, 147]), WOOD); for (const [x, y, w] of [[56, 125, 30], [64, 141, 24]]) q.px(x, y, '#ffe8b8', w, 2); });
      });
      return done((g, s) => { g.drawImage(back, 0, 0); for (let i = 0; i < 4; i++) bird(g, 110 + i * 11 + s * 9, 42 + Math.abs(i - 1.5) * 5 - s, s + i * 0.3); who(g, art, 'ultraguy', `n${Math.floor(s * 4) % 4}`, 148, 170 - s * 2, { size: 1.9 - s * 0.04 }); });
    }
    // Everybody's on the telephone
    case 2: {
      const back = layer((p, g) => {
        wash(g, 0, 0, W, 90, ['#4898c0', '#8cc8d8', '#d8ece0', '#fff0d0']); cloud(p, 70, 22); cloud(p, 252, 30, 0.9); p.part((_x, y) => y > 84 && y < 150, ['#70c8d8', '#3c98b8', '#2c7498', '#1c4c70'], { line: false, flat: true }); p.to(g, 0, 0);
        const q = seeded(4); for (let i = 0; i < 70; i++) { g.fillStyle = q() < 0.4 ? '#c8f4f0' : '#2c7ca0'; g.fillRect(Math.floor(q() * W), 86 + Math.floor(q() * 52), 4 + Math.floor(q() * 12), 1); }
        draw(g, (k) => { // A pier, and a wave that's been like that since Tuesday
          for (let i = 0; i < 9; i++) k.part(box(188 + i * 16, 86, 191 + i * 16, 118, 0), WOOD, { flat: true }); k.part(box(182, 80, W, 87, 0), WOOD).part(box(236, 56, 292, 80, 0), CREAM).part(poly([230, 57], [264, 36], [298, 57]), RED); for (let i = 0; i < 4; i++) k.px(242 + i * 13, 62, '#3a5a80', 7, 10);
          k.part(not(poly([0, 142], [14, 104], [46, 84], [82, 88], [98, 106], [84, 102], [72, 106], [72, 122], [96, 142]), ell(86, 114, 13, 9)), ['#b8f0f0', '#58b8d0', '#3088ac', '#1c5c84']).part(ell(92, 104, 7, 5), SNOW, { line: false }).part(ell(82, 93, 9, 5), SNOW, { line: false }).part(ell(64, 87, 11, 4), SNOW, { line: false }).part(ell(44, 88, 9, 3), SNOW, { line: false });
          k.part((_x, y) => y > 138, ['#f4e0b0', '#dcc08c', '#b89868', '#8c7050'], { shade: 0.06 }); booth(k, 228, 158); booth(k, 262, 156); booth(k, 296, 160); });
      });
      const folk = ['norm', 'vi', 'major', 'bea'];
      return done((g, s) => { g.drawImage(back, 0, 0); for (let i = 0; i < 3; i++) bird(g, 130 + i * 26 + Math.sin(s * 0.7 + i) * 9, 34 + i * 9 + Math.sin(s + i * 2) * 4, s + i, '#fdfdff');
        folk.forEach((id, i) => { const x = 132 + i * 30, y = 154 + (i % 2) * 5; who(g, art, id, tick(s, 1.1, i * 0.4) ? 's0' : 'blink', x, y, { size: 1.15 }); draw(g, (k) => { k.part(cap(x + 8, y - 24, x + 9, y - 17, 1.8), RED); for (let j = 0; j < 8; j++) k.px(x + 9 + Math.round(Math.sin(j * 2) * 2), y - 15 + j * 2, '#5a2038', 2, 1); }); });
        gang(g, 24, 176, 26, 1.55, (_id, i) => (i ? `e${tick(s, 1.3, i) ? 0 : 1}` : 'e0')); draw(g, (k) => phone(k, 200, 171, Math.abs(Math.sin(s * 30)) * (s % 2 < 1 ? 3 : 0))); });
    }
    // It's due
    case 3: {
      const back = layer((p, g) => {
        wash(g, 0, 0, W, 120, ['#28305c', '#4c5c94', '#8c98c8', '#e0c8d0']); p.part(ell(262, 30, 12), CREAM, { line: false }); hill(92, 16, 40, 2, ['#c8d4f0', '#98a8d8', '#7484b8', '#546094'])(p); hill(116, 6, 58, 0.5, SNOW)(p); p.to(g, 0, 0); put(g, tree('snow', 3), 292, 128); put(g, tree('snow', 6), 258, 122); put(g, tree('snow', 2), 136, 120);
        draw(g, (k) => { k.part((_x, y) => y > 148, ['#e8f0ff', '#c0cce8', '#98a4c8', '#6c7498'], { shade: 0.05 }); for (let i = 0; i < 24; i++) k.px(i * 15 - 4, 150, '#5a4038', 8, 8); k.px(0, 149, '#484e70', W, 2).px(0, 156, '#484e70', W, 2).part(box(0, 162, W, H, 0), STONE).px(0, 162, '#ffffff', W, 3);
          k.part(box(246, 54, 250, 162, 0), IRON).part(box(232, 62, 264, 66, 0), IRON); clockface(k, 248, 54, 15, 5.07, 4); });
      }), train = layer((p, g) => {
        p.part(box(14, 108, 92, 142, 4), TEAL).part(box(76, 92, 124, 144, 2), TEAL).part(box(70, 87, 130, 95, 2), RED).part(box(26, 88, 38, 110, 1), IRON).part(box(22, 84, 42, 91, 2), BRASS).part(ell(58, 106, 9, 8), BRASS).part(ell(12, 125, 7, 15), IRON).part(ell(6, 118, 5), BRASS).px(84, 101, '#ffe8a0', 12, 15).px(104, 101, '#ffe8a0', 12, 15).px(16, 126, '#f0c850', 60, 2);
        for (const [x, r0] of [[28, 11], [56, 11], [88, 13], [112, 9]]) p.part(ell(x, 153 - r0, r0), RED).part(ell(x, 153 - r0, r0 * 0.35), BRASS); p.part(cap(28, 144, 88, 144, 1.8), IRON); p.part(poly([2, 146], [12, 136], [12, 154], [-2, 154]), IRON);
        for (let c = 0; c < 2; c++) { const x = 140 + c * 112; p.part(box(x, 94, x + 102, 144, 3), RED).part(box(x - 2, 90, x + 104, 97, 2), CREAM); for (let i = 0; i < 4; i++) p.px(x + 9 + i * 24, 103, '#ffe8a0', 14, 15); for (const d of [20, 80]) p.part(ell(x + d, 145, 8), IRON); } p.to(g, 0, 0);
      }), flakes = Array.from({ length: 80 }, () => [r() * W, r() * 158, r() < 0.3 ? 2 : 1]);
      return done((g, s) => { g.drawImage(back, 0, 0); const x = Math.round(20 + 150 * Math.exp(-s * 0.9)); g.drawImage(train, x, tick(s, 6) && s < 3 ? 1 : 0); glow(g, x + 2, 118, 44, '#ffd070', 0.35); for (const k of [0, 0.7, 1.4]) steam(g, x + 32, 82, s * 1.6 + k, '#ffffff');
        // It's snowing. It was snowing
        g.fillStyle = '#ffffff'; for (const [a, b, w] of flakes) g.fillRect(a, b, w, w); gang(g, 168, 178, 27, 1.35, 'n0'); });
    }
    // Nobody got round to the colours
    case 4: {
      const ids = ['reed', 'plum', 'hob', 'mo', 'gus', 'joy', 'drafta', 'edie', 'bert', 'draftb', 'salt', 'flo', 'draftc', 'ogden', 'pike', 'twin'];
      const back = layer((p, g) => {
        wash(g, 0, 0, W, H, ['#e4e0ec', '#eceaf0', '#f4f0f0', '#e0dce6']); hill(70, 9, 50, 1, ['#dcd8e4', '#ccc8d8', '#bcb8cc', '#a8a4bc'])(p); p.to(g, 0, 0);
        draw(g, (k) => { k.part(poly([250, 74], [262, 74], [212, 180], [20, 180]), ['#f4f2f6', '#e8e4ee', '#d4d0de', '#b8b4c8'], { line: false, flat: true }); });
        // All the way back, and all of them being good about it
        for (let i = 34; i >= 0; i--) { const k = (1 - i / 35) ** 2, y = 78 + k * 80, x = 256 - k * 104 + Math.sin(i * 0.7) * 10 * k, id = ids[i % ids.length]; if (i > 24) { g.fillStyle = '#9a96ae'; g.fillRect(Math.round(x), Math.round(y - 4 - k * 20), 2, 4 + Math.round(k * 20)); } else who(g, art, id, 'n0', x, y, { size: 0.28 + k * 0.95, pencil: true }); }
      });
      return done((g, s) => { g.drawImage(back, 0, 0); gang(g, 60, 177, 25, 1.7, (_id, i) => (i === 1 && s > 4 ? 'gasp' : 'n0')); draw(g, (k) => { k.part(box(284, 96, 287, 168, 0), STONE).part(box(264, 92, 307, 114, 1), CREAM); for (const [x, y, w] of [[270, 97, 30], [274, 102, 22], [270, 107, 30]]) k.px(x, y, '#7c7890', w, 2); }); });
    }
    // They've left the light on
    case 5: {
      const back = layer((p, g) => {
        wash(g, 0, 0, W, H, ['#100c24', '#1c1638', '#2c2048', '#3a2850']); p.to(g, 0, 0);
        draw(g, (k) => { // An empty chair, a long way off
          k.part(box(20, 44, 82, 104, 6), NIGHT).part(box(28, 52, 74, 96, 4), ['#585090', '#403a74', '#2c2858', '#1c1838']).part(box(46, 104, 56, 128, 0), NIGHT);
          k.part((_x, y) => y > 124, ['#d89858', '#a86838', '#7c4828', '#50301c'], { shade: 0.05 }); for (let i = 0; i < 12; i++) k.px((i * 53) % 290, 132 + ((i * 17) % 44), '#8a5430', 30, 1);
          k.part(ell(276, 142, 36, 7), IRON).part(cap(276, 138, 292, 76, 3), IRON).part(cap(292, 76, 214, 26, 3), IRON).part(poly([196, 14], [224, 12], [238, 46], [170, 50]), TEAL).part(ell(204, 49, 20, 6), ['#fffce0', '#fff0a0', '#ffd860', '#f0b040'], { line: false });
          k.part(poly([92, 140], [176, 134], [190, 166], [84, 174]), CREAM).part(cap(38, 166, 84, 148, 4), ['#ffe080', '#f0b030', '#b87820', '#704410']).part(poly([82, 144], [95, 144], [85, 152]), CREAM); for (let i = 0; i < 4; i++) k.px(104 + i, 145 + i * 6, '#a8a0b8', 56 - i * 7, 1); });
      });
      return done((g, s) => { g.drawImage(back, 0, 0); g.save(); g.globalCompositeOperation = 'lighter'; g.globalAlpha = 0.16 + Math.sin(s * 9) * 0.008; g.fillStyle = '#ffd880'; g.beginPath(); g.moveTo(174, 50); g.lineTo(234, 47); g.lineTo(262, 176); g.lineTo(76, 176); g.fill(); g.restore(); glow(g, 204, 50, 60, '#ffd880', 0.4);
        gang(g, 112, 166, 16, 0.85, 'n0'); draw(g, (k) => { mug(k, 244, 158, RED); }); steam(g, 242, 148, s * 0.6); for (let i = 0; i < 14; i++) { g.fillStyle = '#fff0b0'; g.globalAlpha = 0.5; g.fillRect(Math.round(120 + ((i * 37) % 96) + Math.sin(s * 0.6 + i) * 6), Math.round(58 + ((i * 29 + s * 5) % 80)), 1, 1); } g.globalAlpha = 1; });
    }
    // Bong
    case 6: {
      const back = layer((p, g) => {
        wash(g, 0, 0, W, 140, ['#0c1030', '#1c2454', '#3c3c78', '#74588c']); const q = seeded(3); for (let i = 0; i < 70; i++) { g.fillStyle = q() < 0.3 ? '#ffe8b0' : '#a8b4e0'; g.fillRect(Math.floor(q() * W), Math.floor(q() * 84), 1, 1); } hill(116, 10, 48, 1, NIGHT)(p); p.to(g, 0, 0);
        house(g, 14, 146, 62, 42, '#6c6a98', '#50305c'); house(g, 244, 146, 62, 42, '#746890', '#3c3468');
        draw(g, (k) => { k.part(box(124, 46, 196, 146, 0), ['#8c7498', '#6c5880', '#504068', '#342a4c']).part(poly([116, 48], [160, 10], [204, 48]), ['#a84858', '#803448', '#5c2438', '#3c1828']); clockface(k, 160, 78, 25, 1, 0); k.part(box(150, 120, 170, 146, 2), WOOD); k.part((_x, y) => y > 144, ['#585880', '#444468', '#323250', '#22223c'], { shade: 0.05 }); });
      }), post = Array.from({ length: 16 }, () => [r() * W, r() * 200, 0.6 + r() * 0.8, r() * 6]);
      return done((g, s) => { g.drawImage(back, 0, 0); glow(g, 160, 78, 48 + (s % 1 < 0.2 ? 16 : 0), '#ffd880', 0.4);
        draw(g, (k) => { const a = Math.sin(s * 5) * 0.35; k.part(box(148, 24, 172, 27, 0), WOOD).part(poly([160 - 6 + a * 8, 28], [160 + 6 + a * 8, 28], [169 + a * 22, 42], [151 + a * 22, 42]), BRASS);
          for (const [x, y, v, o] of post) { const yy = ((y + s * 17 * v) % 196) - 12, xx = x + Math.sin(s * 1.4 + o) * 9, t = Math.sin(s * 2 + o) * 3; k.part(poly([xx - 8, yy - 4 + t], [xx + 8, yy - 4 - t], [xx + 8, yy + 6 - t], [xx - 8, yy + 6 + t]), CREAM).line(xx - 7, yy - 3 + t, xx, yy + 2, '#a89478').line(xx + 7, yy - 3 - t, xx, yy + 2, '#a89478'); } });
        gang(g, 64, 176, 29, 1.5, (_i, i) => (tick(s, 0.7, i * 0.3) ? 'n0' : 'gasp')); });
    }
    // To be called for
    case 7: {
      const back = layer((p, g) => {
        wash(g, 0, 0, W, H, ['#302844', '#483850', '#64505c', '#54404c']); p.to(g, 0, 0); const q = seeded(21), C: Ramp[] = [RED, TEAL, BRASS, CREAM, ['#c8b0f0', '#8c68c0', '#604490', '#3c2860'], WOOD];
        draw(g, (k) => { for (let b = 0; b < 4; b++) { const x = b * 82 - 4; k.part(box(x, -4, x + 5, 142, 0), WOOD); for (let j = 0; j < 4; j++) { const y = 30 + j * 33; k.part(box(x, y, x + 82, y + 4, 0), WOOD);
          for (let i = 0; i < 4; i++) { const u = x + 15 + i * 18, c = C[Math.floor(q() * 6)], what = Math.floor(q() * 7); if (what === 0) k.part(cap(u, y - 3, u + 5, y - 22, 2.6), c).part(cap(u - 2, y - 2, u, y - 1, 1), WOOD); else if (what === 1) k.part(ell(u, y - 3, 9, 3), c).part(box(u - 5, y - 12, u + 5, y - 2, 2), c); else if (what === 2) k.part(box(u - 8, y - 13, u + 8, y, 1), c).part(box(u - 3, y - 16, u + 3, y - 12, 1), WOOD); else if (what === 3) k.part(ell(u - 4, y - 16, 2.4), WOOD).part(ell(u + 4, y - 16, 2.4), WOOD).part(ell(u, y - 5, 5.5, 5), WOOD).part(ell(u, y - 13, 5, 4.5), WOOD).px(u - 3, y - 14, '#1a1428').px(u + 2, y - 14, '#1a1428'); else if (what === 4) k.part(ell(u, y - 8, 8), c).part(ell(u, y - 8, 3), CREAM); else if (what === 5) k.part(poly([u - 6, y], [u - 4, y - 14], [u + 3, y - 14], [u + 4, y - 6], [u + 9, y - 4], [u + 9, y]), c); else k.part(box(u - 6, y - 18, u + 6, y, 0), c).px(u - 4, y - 15, '#fff4d8', 8, 3); } } }
          k.part(box(178, 116, W, 150, 0), WOOD).part(box(172, 110, W, 118, 1), WOOD).part((_x, y) => y > 148, ['#b89078', '#947060', '#70544c', '#4c383c'], { shade: 0.05 }); });
      });
      return done((g, s) => { g.drawImage(back, 0, 0); g.save(); g.beginPath(); g.rect(0, 0, W, 110); g.clip(); who(g, art, 'misslay', s % 3 > 2.4 ? 'blink' : s > 3.4 ? 'laugh' : 's0', 252, 129, { size: 1.9 }); g.restore();
        draw(g, (k) => { const hit = s % 2.2 < 0.15 ? 1 : 0; k.part(ell(206, 110 + hit, 8, 7), BRASS).part(box(197, 109, 215, 112, 1), IRON).part(box(204, 101 + hit, 208, 104 + hit, 0), IRON).part(poly([286, 109], [290, 103], [306, 103], [310, 109]), CREAM); }); glow(g, 252, 40, 90, '#ffd080', 0.25);
        gang(g, 36, 177, 29, 1.6, 'n0'); });
    }
    // Everybody takes a ticket
    case 8: {
      const back = layer((p, g) => {
        wash(g, 0, 0, W, H, ['#6888b0', '#a0b8d0', '#e0dcd0', '#f8e4c0']); p.to(g, 0, 0); house(g, -18, 144, 76, 56, '#f4e4c8', '#3c7a70'); house(g, 262, 144, 76, 56, '#f8d0b8', '#a8503c');
        draw(g, (k) => { k.part((_x, y) => y > 142, ['#d8ccc0', '#b8aca8', '#948a90', '#686078'], { shade: 0.05 }).part(box(86, 16, 234, 96, 4), IRON).part(box(92, 22, 228, 90, 2), ['#3a2440', '#281830', '#1c1024', '#120a18'], { flat: true }); for (const x of [104, 212]) k.part(box(x, 0, x + 5, 18, 0), IRON); });
      });
      const SEG = ['1110111', '0010010', '1011101', '1011011', '0111010', '1101011', '1101111', '1010010', '1111111', '1111011'], digit = (g: Ctx, d: number, x: number, y: number): void => { [[0, 0, 1], [0, 0, 0], [1, 0, 0], [0, 1, 1], [0, 1, 0], [1, 1, 0], [0, 2, 1]].forEach(([a, b, flat], i) => { g.fillStyle = SEG[d][i] === '1' ? '#ff9838' : '#48242c'; g.fillRect(x + a * 16 + (flat ? 3 : 0), y + b * 18 + (flat ? 0 : 3), flat ? 14 : 3, flat ? 3 : 15); }); };
      return done((g, s) => { g.drawImage(back, 0, 0); g.fillStyle = '#ffe0b0'; g.font = '9px monospace'; g.textAlign = 'center'; g.fillText('NOW SERVING', 160, 35); g.textAlign = 'left'; const num = 4 + Math.floor(Math.max(0, s - 2.4) / 1.3); [0, 0, num].forEach((d, i) => digit(g, d % 10, 116 + i * 31, 43)); glow(g, 160, 60, 76, '#ff9838', 0.22);
        draw(g, (k) => { for (let i = 0; i < 9; i++) { const x = 8 + i * 38; if (i < 8) for (let j = 0; j < 38; j++) k.px(x + j, Math.round(138 + Math.sin((j / 38) * Math.PI) * 7), '#c83848', 1, 3); k.part(box(x - 2, 132, x + 2, 156, 0), BRASS).part(ell(x, 131, 3.4), BRASS); } });
        gang(g, 82, 178, 34, 1.6, (_i, i) => (tick(s, 1, i * 0.37) ? 's0' : 'blink')); draw(g, (k) => { party.forEach((_p, i) => { const x = 94 + i * 34, y = 158 - (i % 2) * 5; k.part(box(x, y, x + 9, y + 12, 1), CREAM).px(x + 2, y + 3, '#d84a3c', 5, 1).px(x + 2, y + 6, '#4a3450', 5, 3); }); }); });
    }
    // It's the back of an envelope
    case 9: {
      const back = layer((p, g) => {
        wash(g, 0, 0, W, H, ['#dcb47c', '#e8c490', '#d8ac74', '#c09058']); const q = seeded(8); for (let i = 0; i < 160; i++) { g.fillStyle = q() < 0.5 ? '#ecd0a0' : '#b88850'; g.fillRect(Math.floor(q() * W), Math.floor(q() * H), 2 + Math.floor(q() * 6), 1); } p.to(g, 0, 0);
        draw(g, (k) => { k.line(0, 20, 160, 96, '#a87c48').line(160, 96, 320, 20, '#a87c48').line(0, 21, 160, 97, '#f4dcb0').line(160, 97, 320, 21, '#f4dcb0');
          // The sun's a stamp. The hills are somebody's biro
          for (let i = 0; i < 9; i++) for (const y of [13, 57]) k.part(ell(240 + i * 5, y, 2), CREAM, { line: false }); k.part(box(238, 14, 282, 56, 0), CREAM, { line: false }).part(box(242, 18, 278, 52, 0), RED, { flat: true }).part(ell(260, 35, 9), BRASS, { line: false }); for (let i = 0; i < 4; i++) for (let j = 0; j < 46; j++) k.px(210 + j, Math.round(22 + i * 8 + Math.sin(j / 4) * 2), '#4858b0');
          for (let i = 0; i < 3; i++) for (let x = 0; x < W; x++) k.px(x, Math.round(112 + i * 12 - Math.sin(x / (34 + i * 9) + i * 2) * (12 - i * 2)), '#4858b0', 1, 2); for (let i = 0; i < 40; i++) { const x = Math.floor(q() * W); k.line(x, 136 + q() * 36, x + 3, 130 + q() * 36, '#6878c8'); }
          // And the lift, which was as far as anybody'd got
          k.part(box(8, 84, 62, 162, 1), IRON).part(box(14, 92, 56, 162, 0), ['#fff8d8', '#ffe8a8', '#f0c878', '#c89848'], { flat: true }).px(31, 86, '#ffc040', 8, 3).line(62, 84, 92, 78, '#4858b0').line(62, 162, 96, 164, '#4858b0');
          k.part(not(box(196, 104, 226, 140, 0), box(198, 106, 224, 138, 0)), INK, { flat: true, line: false }).line(192, 105, 211, 88, '#4858b0').line(211, 88, 230, 105, '#4858b0').line(206, 139, 206, 124, '#4858b0').line(206, 124, 215, 124, '#4858b0').line(215, 124, 215, 139, '#4858b0'); });
      });
      return done((g, s) => { g.drawImage(back, 0, 0); gang(g, 92, 172, 27, 1.5, (_i, i) => `e${Math.floor(s * 3 + i) % 4}`); g.fillStyle = '#4858b0'; for (let i = 0; i < 3; i++) { const x = 250 + i * 16 + Math.sin(s * 0.8 + i) * 5, y = 74 + i * 7 + Math.cos(s + i) * 2; for (const d of [-1, 1]) for (let j = 0; j < 5; j++) g.fillRect(Math.round(x + d * j), Math.round(y - Math.sin((j / 5) * Math.PI) * 3), 1, 1); } });
    }
    // And there's not a lot on it
    default: {
      const back = layer((p, g) => {
        wash(g, 0, 0, W, H, ['#14122c', '#242044', '#3a3060', '#54406c']); p.to(g, 0, 0); const q = seeded(5); for (let i = 0; i < 60; i++) { g.fillStyle = '#c8c0f0'; g.fillRect(Math.floor(q() * W), Math.floor(q() * 100), 1, 1); }
        draw(g, (k) => { k.part(poly([24, 128], [214, 92], [312, 126], [292, 172], [70, 182], [16, 160]), ['#ffffff', '#f8f4ec', '#e4dce0', '#b8b0c8']).part(poly([214, 92], [312, 126], [262, 62], [236, 66]), ['#fffaf0', '#ece4e4', '#ccc4d4', '#a098b8']); for (let i = 0; i < 4; i++) k.line(54 + i * 6, 136 + i * 9, 190 + i * 8, 110 + i * 11, '#c8c8e0'); k.part(ell(226, 140, 5, 4), ['#3a3c68', '#22223e', '#141428', '#0c0c1c']); });
      });
      return done((g, s) => { g.drawImage(back, 0, 0); gang(g, 88, 168, 24, 1.3, 'n0'); glow(g, 226, 140, 20 + Math.sin(s * 2) * 4, '#ffe0a0', 0.25); });
    }
  }
}
export const CHAPTERS: Record<string, number> = { 'CHAPTER ONE': 1, 'CHAPTER ONE, AGAIN': 1, 'CHAPTER TWO': 2, 'CHAPTER THREE': 3, 'CHAPTER FOUR': 4, 'CHAPTER FIVE': 5, 'CHAPTER SIX': 6, 'CHAPTER SEVEN': 7, 'CHAPTER EIGHT': 8, 'CHAPTER NINE': 9, 'THE LAST THING THERE IS': 0 };
