// Where everybody got to. It's a book of drawings, and somebody's colouring them in as you go. What's in it depends on what you did.
import { Pix, and, box, canvas, cap, ell, not, poly, seeded, type Ramp } from './pix';
import { H, W, PENCIL, ease, glow, paper, pencil, spring, steam, wash, who, type Art, type Ctx, type Picture } from './pictures';
import { bush, tree, wall, type Season } from './scenery';

const WOOD: Ramp = ['#c88a54', '#a06438', '#7a4628', '#4e2a1c'], STONE: Ramp = ['#d8ccc0', '#a89c98', '#7c7078', '#50465a'], CREAM: Ramp = ['#ffffff', '#f4ead8', '#d8c8ac', '#a89478'], BRASS: Ramp = ['#ffe89a', '#e0a840', '#a87028', '#6a4018'], RED: Ramp = ['#ff9a80', '#d84a3c', '#a02c30', '#641a28'], TEAL: Ramp = ['#8ad8c8', '#3a9a90', '#246a6c', '#164248'];
const SCARF: Ramp[] = [['#ffc0c0', '#e84c58', '#b02c40', '#701828'], ['#c0e0ff', '#4a88e8', '#2c5cb0', '#183470'], ['#c8f4c8', '#48b070', '#2c7c50', '#184c34'], ['#fff4a8', '#f4c838', '#c08c20', '#785010']];
/** What doesn't move. (What's in `p` goes on when it says so: there's more to go over the top of it) */
export const layer = (paint: (p: Pix, g: Ctx) => void): HTMLCanvasElement => { const [c, g] = canvas(W, H); g.imageSmoothingEnabled = false; paint(new Pix(W, H), g); return c; };
/** A beat: whether it's the one or the other. */
export const tick = (s: number, per = 1.6, by = 0): number => Math.floor(s * per + by) % 2;
export const put = (g: Ctx, p: Pix, x: number, foot: number): void => p.to(g, Math.round(x - p.w / 2), Math.round(foot - p.h));
export const hill = (y: number, by: number, wide: number, at: number, ramp: Ramp) => (p: Pix): void => { p.part((x, v) => v > y - Math.sin(x / wide + at) * by - Math.sin(x / 17 + at * 3) * 1.5, ramp, { shade: 0.06, line: false }); };
const GOLD: Ramp = ['#dcd068', '#aab04c', '#7e9044', '#566a3a'], FAR: Ramp = ['#c88cac', '#a86c98', '#865484', '#64406c'];
/** Bits of grass, and the odd flower. */
export const meadow = (g: Ctx, y0: number, y1: number, cols: readonly string[], seed = 3, n = 240): void => { const r = seeded(seed); for (let i = 0; i < n; i++) { g.fillStyle = cols[Math.floor(r() * cols.length)]; const x = Math.floor(r() * W), y = y0 + Math.floor(r() * (y1 - y0)); g.fillRect(x, y, 1, 2 + Math.floor(r() * 3)); g.fillRect(x + 2, y + 1, 1, 2); } };
export const cloud = (p: Pix, x: number, y: number, k = 1): void => { const c: Ramp = ['#fffdf4', '#fff0dc', '#f8d8c8', '#e8b8b8']; p.part((a, b) => (ell(x, y, 15 * k, 6 * k)(a, b) || ell(x - 10 * k, y + 2 * k, 10 * k, 4.5 * k)(a, b) || ell(x + 12 * k, y + 2 * k, 12 * k, 4.5 * k)(a, b)) && b < y + 5 * k, c, { line: false }); };
export const house = (g: Ctx, x: number, foot: number, w: number, h: number, colour: string, roof: string, seed = 2): void => {
  const m = wall(4, 3, { wall: seed % 2 ? 'stone' : 'timber', colour, roof }, 2); g.drawImage(m.map, x, foot - h, w, h); g.drawImage(m.glow, x, foot - h, w, h);
  const p = new Pix(W, H); p.part(poly([x - 6, foot + 1 - h], [x + 8, foot - 22 - h], [x + w - 8, foot - 22 - h], [x + w + 6, foot + 1 - h]), [roof, roof, roof, '#3a2038']); for (let j = 0; j < 5; j++) p.px(x - 2 + j * 2, foot - 3 - h - j * 4, '#00000030', w + 4 - j * 4, 1); p.outline(); p.to(g, 0, 0);
};
export const bench = (p: Pix, x: number, y: number, w: number): void => { p.part(box(x, y - 24, x + w, y - 18, 1), WOOD).part(box(x, y - 15, x + w, y - 10, 1), WOOD); for (const a of [x + 4, x + w - 7]) p.part(box(a, y - 18, a + 3, y + 2, 0), WOOD, { flat: true }); };
export const mug = (p: Pix, x: number, y: number, c = CREAM): void => { p.part(not(ell(x + 5, y - 3, 3, 3), ell(x + 5, y - 3, 1.4, 1.6)), c, { flat: true }).part(box(x - 4, y - 7, x + 4, y, 1), c); };

/** What's round the edge, and how it gets there: pencil first, then colour, from one side to the other. */
export function coloured(text: string, secs: number, paint: (g: Ctx, s: number) => void, crayon: HTMLCanvasElement, page: HTMLCanvasElement): Picture {
  const [c, g] = canvas(W, H); let first: HTMLCanvasElement | null = null;
  const lines = (): HTMLCanvasElement => {
    const [o, q] = canvas(W, H), d = g.getImageData(0, 0, W, H).data, out = q.createImageData(W, H), lum = (x: number, y: number) => { const i = (Math.min(H - 1, y) * W + Math.min(W - 1, x)) * 4; return d[i] * 0.3 + d[i + 1] * 0.5 + d[i + 2] * 0.2; };
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const l = lum(x, y), e = Math.min(Math.max(Math.abs(l - lum(x + 1, y)), Math.abs(l - lum(x, y + 1))), Math.max(Math.abs(l + lum(Math.max(0, x - 1), y) - lum(x + 1, y) - lum(x + 2, y)), Math.abs(l + lum(x, Math.max(0, y - 1)) - lum(x, y + 1) - lum(x, y + 2))) * 0.6), i = (y * W + x) * 4; if (e > 34) out.data.set([92, 86, 108, e > 62 ? 235 : 110], i); }
    q.putImageData(out, 0, 0); return o;
  };
  return { text, secs, draw: (to, s) => {
    g.globalAlpha = 1; g.globalCompositeOperation = 'source-over'; g.clearRect(0, 0, W, H); g.imageSmoothingEnabled = false; paint(g, s);
    first ??= lines();
    const k = ease((s - 0.35) / 2), at = -20 + k * (W + 40);
    to.drawImage(page, 0, 0);
    if (k < 1) to.drawImage(first, 7, 6, W - 14, H - 12, 7, 6, W - 14, H - 12);
    to.save(); to.beginPath();
    for (let y = 6; y < H - 6; y += 2) { const a = 7 + Math.abs(Math.sin(y * 2.3)) * 2.5, b = Math.min(W - 7 - Math.abs(Math.sin(y * 1.7)) * 2.5, at + Math.sin(y * 0.9) * 9 + Math.sin(y * 0.23) * 8); if (b > a) to.rect(Math.round(a), y, Math.round(b - a), 2); }
    to.clip(); to.drawImage(c, 0, 0); to.restore();
    if (k < 1 || s < 3) to.drawImage(crayon, Math.round(at), Math.round(18 + Math.sin(s * 17) * 46 - ease((s - 2.2) / 0.5) * 190));
  } };
}

/** `did`: whether that odd job's done. */
export function ending(art: Art, f: Record<string, boolean>, did: (job: string) => boolean): Picture[] {
  const page = paper(), all: Picture[] = [], next = ['orange', 'blue', 'green', 'pink'].map((k) => `next_${k}`).find((k) => f[k]) ?? 'next_orange', si = Math.max(0, ['red', 'blue', 'green', 'yellow'].findIndex((k) => f[`scarf_${k}`])), guy = `guy_${['red', 'blue', 'green', 'yellow'][si]}`;
  const CRAYON = [['#ffd090', '#ff8c30', '#d8601c', '#8a3814'], ['#b0e0ff', '#4a98e0', '#2c64a8', '#183c6c'], ['#c8f0a8', '#68b850', '#3c8038', '#204c24'], ['#ffc0d8', '#e868a0', '#a83c70', '#642040']].map((r) => pencil(r as unknown as Ramp));
  const add = (text: string, secs: number, paint: (g: Ctx, s: number) => void) => void all.push(coloured(text, secs, paint, CRAYON[all.length % 4], page));

  // The clock --------------------------------------------------------------------------------------------------------------------
  const clocks = did('ELEVENSES'), square = layer((p, g) => {
    wash(g, 0, 0, W, 120, ['#3a78b8', '#6ab0d8', '#b8dce0', '#ffe8c0']); cloud(p, 54, 30); cloud(p, 276, 44, 0.8); hill(104, 12, 46, 0, FAR)(p); hill(128, 5, 70, 2, GOLD)(p); p.to(g, 0, 0);
    house(g, 14, 142, 68, 46, '#f4e4c8', '#b84838'); house(g, 244, 142, 62, 44, '#f8d8c0', '#6a4a88');
    const q = new Pix(W, H);
    q.part(box(112, 34, 208, 142, 0), ['#e8b880', '#c89a68', '#a07848', '#6a4830']); for (const x of [112, 202]) q.part(box(x, 32, x + 7, 142, 0), WOOD); q.part(poly([102, 36], [160, 8], [218, 36]), RED).part(box(104, 32, 216, 38, 0), WOOD).part(box(112, 124, 208, 130, 0), WOOD);
    q.part(ell(160, 80, 40), WOOD).part(ell(160, 80, 35), CREAM, { flat: true }); for (let i = 0; i < 12; i++) { const a = (i / 12) * Math.PI * 2; q.px(159 + Math.sin(a) * 30, 79 - Math.cos(a) * 30, '#4a3450', i % 3 ? 2 : 4, i % 3 ? 2 : 4); }
    q.to(g, 0, 0); wash(g, 0, 142, W, 38, ['#d8b078', '#b88858', '#946444']); const r = seeded(8); for (let i = 0; i < 90; i++) { g.fillStyle = r() < 0.5 ? '#e8c890' : '#8a5c40'; g.fillRect(Math.floor(r() * W), 144 + Math.floor(r() * 34), 3 + Math.floor(r() * 7), 1); }
  });
  add(clocks ? 'THE CLOCK AT HALFWAY IS RIGHT, NEAR ENOUGH. SO ARE THE OTHER THREE. TICK AND TOCK STOP FOR ELEVENSES, TOGETHER, AT ELEVEN.' : 'THE CLOCK AT HALFWAY IS RIGHT, NEAR ENOUGH. TICK SAYS IT’S FAST. TOCK SAYS IT’S SLOW. THEY’RE VERY HAPPY.', 7.6, (g, s) => {
    g.drawImage(square, 0, 0);
    // One hand, and one wooden spoon
    const p = new Pix(W, H), a = s * 0.06 - 0.5, b = s * 0.7 + 1; p.part(cap(160, 80, 160 + Math.sin(a) * 18, 80 - Math.cos(a) * 18, 2), ['#6a5068', '#4a3450', '#382840', '#281c34']); p.part(cap(160, 80, 160 + Math.sin(b) * 22, 80 - Math.cos(b) * 22, 1.6), ['#f0c888', '#d09c58', '#a87038', '#744828']).part(ell(160 + Math.sin(b) * 26, 80 - Math.cos(b) * 26, 4, 4), ['#f0c888', '#d09c58', '#a87038', '#744828']).part(ell(160, 80, 3), BRASS); p.to(g, 0, 0);
    who(g, art, 'tick', clocks ? 'sit' : tick(s) ? 'point' : 'e0', 108, 172, { size: 2 }); who(g, art, 'tock', clocks ? 'sit' : tick(s, 1.6, 1) ? 'laugh' : 'e0', 212, 172, { size: 2, flip: !clocks });
    if (clocks) { const q = new Pix(W, H); q.part(ell(160, 156, 27, 6), CREAM).part(box(157, 160, 163, 172, 0), WOOD).part(ell(160, 172, 10, 3), WOOD); mug(q, 145, 156, RED); mug(q, 172, 156, TEAL); q.part(ell(159, 155, 7, 2.5), BRASS).part(box(155, 150, 163, 154, 1), ['#e8b070', '#b87840', '#8a5028', '#5a3018']); q.to(g, 0, 0); steam(g, 145, 148, s); steam(g, 172, 148, s + 1); }
    who(g, art, 'mayor', tick(s, 2.2) ? 'up' : 's0', 52, 166, { size: 1.5 }); who(g, art, 'tuppence', tick(s, 3) ? 'cheer' : 's0', 268, 166, { size: 1.2 });
  });

  // The mill ---------------------------------------------------------------------------------------------------------------------
  const mill = layer((p, g) => {
    wash(g, 0, 0, W, 130, ['#e88858', '#f8b070', '#ffd898', '#fff0c8']); cloud(p, 74, 26); cloud(p, 250, 20, 0.7); hill(92, 14, 52, 1, FAR)(p); hill(116, 10, 60, 2.4, GOLD)(p); p.to(g, 0, 0);
    put(g, tree('gold', 4), 292, 136); put(g, tree('gold', 7), 254, 128); house(g, 62, 138, 88, 62, '#f4e4c8', '#a8503c', 3);
    wash(g, 0, 138, W, 42, ['#a4a84c', '#7c8c40', '#566838']); meadow(g, 140, 176, ['#c8c860', '#e0d878', '#627438', '#ffe080']); wash(g, 150, 142, 44, 38, ['#88c8d8', '#4a90b8', '#306890']);
  });
  add('THE MILL’S STILL UP. HOB HAS FINISHED HIS SANDWICH. NAN HAS MADE HIM ANOTHER ONE. RIVET HAD THE CRUSTS.', 7.2, (g, s) => {
    g.drawImage(mill, 0, 0);
    const p = new Pix(W, H), x = 170, y = 116; for (let i = 0; i < 8; i++) { const a = s * 0.7 + (i / 8) * Math.PI * 2; p.part(cap(x, y, x + Math.cos(a) * 29, y + Math.sin(a) * 29, 1.3), WOOD, { flat: true }); const u = Math.cos(a), v = Math.sin(a); p.part(poly([x + u * 24 - v * 7, y + v * 24 + u * 7], [x + u * 34 - v * 7, y + v * 34 + u * 7], [x + u * 34 + v * 7, y + v * 34 - u * 7], [x + u * 24 + v * 7, y + v * 24 - u * 7]), WOOD); } p.part(not(ell(x, y, 30), ell(x, y, 26)), WOOD).part(ell(x, y, 5), BRASS).outline(); p.to(g, 0, 0);
    for (let i = 0; i < 22; i++) { const t = (s * 0.9 + i / 22) % 1; g.fillStyle = i % 2 ? '#e0f8ff' : '#a8dcec'; g.fillRect(Math.round(152 + ((i * 17) % 40)), Math.round(140 + t * 38), 2, 2); }
    who(g, art, 'rivet', tick(s, 1.1) ? 'laugh' : 'sit', 246, 174, { size: 1.9, flip: true }); who(g, art, 'nan', tick(s, 1.3) ? 'hug' : 's0', 54, 172, { size: 2 }); who(g, art, 'hob', 'sit', 104, 174, { size: 2 });
    const q = new Pix(W, H), sy = 155 - tick(s, 0.9) * 4; q.part(box(94, sy, 114, sy + 3, 1), ['#ffe8b8', '#f0c888', '#c89050', '#8a5c30']).px(95, sy + 3, '#68b850', 18, 1).px(96, sy + 4, '#e86a60', 17, 2).part(box(94, sy + 6, 114, sy + 9, 1), ['#ffe8b8', '#f0c888', '#c89050', '#8a5c30']).outline(); q.to(g, 0, 0);
  });

  // The sea ----------------------------------------------------------------------------------------------------------------------
  const fished = !!f.fished, sea = layer((p, g) => {
    wash(g, 0, 0, W, 92, ['#4878c0', '#78b0e0', '#c0e0e8', '#fff0d0']); cloud(p, 60, 24, 1.1); cloud(p, 210, 34, 0.8); p.to(g, 0, 0); wash(g, 0, 90, W, 62, ['#5ab8c8', '#3a90b8', '#2c6ca0']);
    const q = new Pix(W, H); q.part(poly([268, 90], [272, 34], [290, 34], [294, 90]), CREAM); for (const y of [48, 68]) q.part(poly([270, y + 9], [271.5, y], [290.5, y], [292, y + 9]), RED, { flat: true }); q.part(box(271, 24, 291, 34, 0), ['#fff8c0', '#ffe070', '#f0b840', '#b07828']).part(poly([266, 25], [281, 12], [296, 25]), RED).part((x, y) => y > 90 - Math.sin(((x - 240) / 80) * 3.14) * 9 && x > 240 && y < 97, STONE); q.to(g, 0, 0);
    wash(g, 0, 148, W, 32, ['#f0d8a0', '#d8b478', '#b08858']); const r = seeded(5), d = new Pix(W, H); for (let x = 0; x < W; x += 20) d.part(box(x, 140, x + 19, 152, 0), WOOD, { shade: r() * 0.2 }); for (const x of [14, 110, 206, 302]) d.part(box(x, 120, x + 8, 160, 1), WOOD); d.to(g, 0, 0);
  });
  add(fished ? 'THE SEA’S BACK TO BEING BLUE. JOY AT THE EXCHANGE IS HAVING A CUP OF TEA. TARRY’S TELLING HER HOW BIG IT WAS, AND FOR ONCE IT WAS.' : 'THE SEA’S BACK TO BEING BLUE. JOY AT THE EXCHANGE IS HAVING A CUP OF TEA. IT’S STILL RINGING. IT CAN RING.', 7.4, (g, s) => {
    g.drawImage(sea, 0, 0); glow(g, 281, 29, 34, '#ffe080', 0.5 + 0.3 * Math.sin(s * 2));
    for (let i = 0; i < 34; i++) { const y = 96 + ((i * 13) % 44), x = (i * 47 + s * (4 + (i % 4) * 2)) % W; g.fillStyle = i % 3 ? '#8ad8e0' : '#e8ffff'; g.fillRect(Math.round(x), y, 5 + (i % 5) * 2, 1); }
    if (fished) { const t = ((s + 1.2) % 4.2) / 1.7; if (t < 1) { const x = 250 - t * 110, y = 104 - Math.sin(t * Math.PI) * 50, c = art('gotaway'); g.save(); g.beginPath(); g.rect(0, 0, W, 104); g.clip(); g.translate(x, y); g.rotate((t - 0.5) * -1.5); g.drawImage(c.canvas, c.names.idle0 * c.w, 0, c.w, c.h, -44, -25, 88, 50); g.restore(); } for (const x of [250, 140]) { const k = Math.abs(t - (x === 250 ? 0.02 : 0.98)); if (k < 0.16) { g.fillStyle = '#e8ffff'; for (let i = 0; i < 14; i++) g.fillRect(Math.round(x + (i - 7) * 4 * (0.5 + k * 4)), Math.round(103 - Math.sin((i / 13) * 3.14) * 16 * (1 - k * 5)), 2, 3); } } }
    for (let i = 0; i < 3; i++) { const x = (s * 9 + i * 90) % 360 - 20, y = 44 + i * 11 + Math.sin(s * 2 + i) * 3, u = tick(s, 4, i) * 2; g.fillStyle = '#ffffff'; g.fillRect(x - 4, y - u, 4, 1); g.fillRect(x, y, 2, 1); g.fillRect(x + 2, y - u, 4, 1); }
    who(g, art, 'joy', 'sit', 84, 170, { size: 2.1 }); const p = new Pix(W, H); mug(p, 106, 164, RED); p.to(g, 0, 0); steam(g, 106, 156, s);
    if (fished) who(g, art, 'tarry', tick(s, 1.2) ? 'hug' : 'cheer', 176, 172, { size: 2, flip: true });
    else { const q = new Pix(W, H), j = tick(s, 9) && s % 2.6 < 1.2 ? 1 : 0; q.part(box(180, 152 - j, 204, 166 - j, 3), RED).part(ell(192, 159 - j, 6, 5), CREAM).part(cap(180, 149 - j * 3, 204, 149 - j * 3, 3), RED).outline(); q.to(g, 0, 0); if (j) { g.fillStyle = PENCIL; for (const x of [172, 210]) g.fillRect(x, 146, 3, 1); } }
  });

  // The station ------------------------------------------------------------------------------------------------------------------
  const cake = !!f.caked, platform = layer((p, g) => {
    wash(g, 0, 0, W, 120, ['#20284c', '#3c4a7c', '#7080a8', '#b0b8cc']); hill(104, 12, 44, 2, ['#e8f0ff', '#c0cce8', '#98a8d0', '#7080a8'])(p); p.to(g, 0, 0); for (const [x, k] of [[24, 3], [70, 5], [300, 8]]) put(g, tree('snow', k), x, 132);
    const q = new Pix(W, H); q.part(box(0, 132, W, 180, 0), ['#f4f8ff', '#d0d8ec', '#a0a8c4', '#6c7498'], { shade: -0.1 }).px(0, 140, '#f0c040', W, 3);
    q.part(box(206, 44, 212, 134, 0), TEAL).part(box(302, 44, 308, 134, 0), TEAL).part(poly([190, 46], [200, 30], [320, 30], [320, 46]), RED).part(box(224, 60, 292, 76, 1), ['#4a78b8', '#305890', '#203c68', '#142848']); for (let i = 0; i < 9; i++) q.px(231 + i * 6, 66, '#fff4d8', i % 3 === 2 ? 2 : 4, 3); bench(q, 110, 160, 96); q.to(g, 0, 0);
  });
  add(cake ? 'HE LIKES COFFEE AND WALNUT. HE DIDN’T KNOW, TILL HE’D HAD SOME. EDIE’S MAKING ANOTHER.' : 'THE 5:04 STILL COMES IN. EDIE STILL MEETS IT. SHE’S GOT A CAKE IN A TIN, FOR WHEN HE GETS HERE. (SOMEBODY COULD GO AND FIND HIM.)', 7.4, (g, s) => {
    g.drawImage(platform, 0, 0); glow(g, 258, 46, 60, '#ffd080', 0.45);
    who(g, art, 'edie', cake && tick(s, 1.2) ? 'laugh' : 'sit', cake ? 134 : 150, 158, { size: 2 });
    if (cake) { who(g, art, 'grandson', tick(s, 2.4) ? 'cheer' : 'sit', 184, 158, { size: 2, flip: true }); const p = new Pix(W, H); p.part(box(146, 150, 170, 161, 2), ['#e8b070', '#b87840', '#8a5028', '#5a3018']).part(box(145, 147, 171, 152, 2), ['#fff4dc', '#f0d8b0', '#d0a878', '#a07850']).part(box(161, 147, 171, 161, 0), ['#f0c890', '#d8a060', '#b07840', '#805028']); for (const x of [149, 155]) p.px(x, 145, '#8a5028', 3, 3); p.outline(); p.to(g, 0, 0); } else { const p = new Pix(W, H); p.part(box(168, 144, 190, 156, 2), RED).part(box(167, 141, 191, 146, 2), RED).px(176, 148, '#fff0c0', 6, 4).outline(); p.to(g, 0, 0); }
    for (let i = 0; i < 70; i++) { const t = (s * (0.07 + (i % 5) * 0.014) + i * 0.137) % 1; g.fillStyle = i % 4 ? '#ffffff' : '#d8e4ff'; g.fillRect(Math.round((i * 71 + Math.sin(s + i) * 9 + W) % W), Math.round(t * H), i % 6 ? 1 : 2, i % 6 ? 1 : 2); }
  });

  // The post ---------------------------------------------------------------------------------------------------------------------
  const empty = did('THE LAST SIX LETTERS'), lane = layer((p, g) => {
    wash(g, 0, 0, W, 120, ['#58a0d0', '#98d0e0', '#e0f0d8', '#fff0c0']); cloud(p, 120, 30); hill(112, 9, 50, 3, GOLD)(p); p.to(g, 0, 0); put(g, tree('gold', 2), 150, 132); house(g, 20, 138, 76, 52, '#e8ecd8', '#3a7a78'); put(g, bush('gold', 3), 118, 140); put(g, bush('gold', 5), 300, 142);
    wash(g, 0, 138, W, 42, ['#b0b050', '#889444', '#607038']); wash(g, 0, 148, W, 24, ['#e0c090', '#c89c68', '#a87c50']); const q = new Pix(W, H); q.part(box(236, 92, 272, 160, 4), RED).part(ell(254, 92, 20, 8), RED).part(box(232, 154, 276, 162, 1), ['#4a3450', '#382840', '#281c34', '#1a1226']).part(box(243, 104, 265, 108, 0), ['#1a1226', '#1a1226', '#1a1226', '#1a1226'], { flat: true }).part(box(245, 116, 263, 132, 0), CREAM, { flat: true }); for (let i = 0; i < 4; i++) q.px(248, 119 + i * 3, PENCIL, 12 - i * 2, 1); q.outline(); q.to(g, 0, 0);
  });
  add(empty ? 'DASH HAS DONE THE LAST ONE. SHE LOOKED IN THE BAG AGAIN, TO BE SURE. THEN SHE SAT DOWN. THERE WAS A BISCUIT.' : 'DASH WAS EARLY, ONCE. NOBODY KNEW WHAT TO DO ABOUT IT. SHE STOPS TO SEE THEIR FACES NOW.', 7, (g, s) => {
    g.drawImage(lane, 0, 0);
    if (empty) { who(g, art, 'dash', tick(s, 0.8) ? 'up' : 'sit', 178, 172, { size: 2.2 }); const p = new Pix(W, H); p.part(ell(208, 168, 6, 3), ['#f8d898', '#d8a058', '#a87038', '#704820']).px(206, 167, '#704820').px(210, 168, '#704820').outline(); p.to(g, 0, 0); who(g, art, 'bram', tick(s, 1.1, 1) ? 'cheer' : 's0', 64, 168, { size: 1.8 }); }
    else { const k = ease((s - 1) / 2), x = 300 - k * 148; who(g, art, 'dash', k < 1 ? `e${Math.floor(s * 10) % 4}` : tick(s, 2) ? 'cheer' : 'point', x, 172, { size: 2.2, flip: true }); who(g, art, 'bram', s > 3.3 ? 'cheer' : 's0', 66, 168 - (s > 3.3 ? Math.abs(Math.sin(s * 6)) * 5 : 0), { size: 1.9 }); if (s > 3) { const p = new Pix(W, H); p.part(box(80, 134, 96, 145, 0), CREAM, { flat: true }).line(80, 134, 88, 140, PENCIL).line(96, 134, 88, 140, PENCIL).px(87, 139, '#d84a3c', 3, 3).outline(); p.to(g, 0, 0); } }
    for (let i = 0; i < 9; i++) { const t = (s * 0.14 + i / 9) % 1; g.fillStyle = ['#ffd070', '#f09850', '#e87048'][i % 3]; g.fillRect(Math.round(((i * 53) % W) + Math.sin(t * 9 + i) * 12), Math.round(t * 150), 2, 1); }
  });

  // Lost property ----------------------------------------------------------------------------------------------------------------
  const counter = layer((p, g) => {
    wash(g, 0, 0, W, H, ['#3c2838', '#5c3c48', '#7a5450']); const r = seeded(21), C: Ramp[] = [RED, TEAL, BRASS, SCARF[1], SCARF[2], ['#e0c0f0', '#a878c8', '#744c94', '#482c60']];
    for (const y of [44, 76, 108]) { for (let x = 16; x < 300;) { const w = 7 + Math.floor(r() * 15), h = 9 + Math.floor(r() * 14), c = C[Math.floor(r() * 6)]; if (r() < 0.83) { p.part(r() < 0.3 ? ell(x + w / 2, y - h / 2, w / 2, h / 2) : box(x, y - h, x + w, y, r() < 0.5 ? 0 : 2), c); p.px(x + w / 2 - 1, y - h / 2, '#fff8e0', 4, 4); } x += w + 3; } p.part(box(8, y, 312, y + 5, 0), WOOD); }
    p.part(box(0, 138, W, 180, 0), WOOD).part(box(0, 132, W, 141, 0), ['#e8b070', '#c08048', '#945c34', '#643c24']).part(box(130, 112, 190, 133, 1), CREAM, { flat: true }); for (let i = 0; i < 3; i++) p.px(138, 117 + i * 5, PENCIL, 44 - i * 9, 2); p.part(box(232, 125, 250, 133, 1), ['#4a3450', '#382840', '#281c34', '#1a1226']).part(cap(241, 124, 241, 116, 3), RED).to(g, 0, 0);
  });
  add('MISS LAY’S HAD TO ORDER MORE FORMS. THEY ALL SAY FOUND. CULL COMES ON TUESDAYS, TO SEE BILL. BILL HAS BEEN FED.', 7, (g, s) => {
    g.drawImage(counter, 0, 0); glow(g, 160, 20, 150, '#ffb060', 0.3);
    g.save(); g.beginPath(); g.rect(0, 0, W, 132); g.clip(); who(g, art, 'misslay', tick(s, 1.3) ? 'laugh' : 's0', 92, 140, { size: 2.1 }); g.restore(); who(g, art, 'bill', `s${tick(s, 2) * 2}`, 212, 133 - (s % 2.4 < 0.3 ? 4 : 0), { size: 1.8 }); who(g, art, 'cull', tick(s, 0.9) ? 'hug' : 'e0', 272, 176, { size: 2, flip: true });
    if (s % 2.4 < 1 && s > 2.4) { g.fillStyle = '#fff8e0'; g.fillRect(224, 96, 30, 12); g.fillRect(224, 108, 4, 3); g.fillStyle = PENCIL; for (let i = 0; i < 4; i++) g.fillRect(228 + i * 6, 101, 4, 3); }
  });

  // The queue --------------------------------------------------------------------------------------------------------------------
  const hall = layer((p, g) => {
    wash(g, 0, 0, W, 134, ['#28305c', '#485490', '#8088b8', '#c8c0cc']); for (let i = 0; i < 6; i++) { const x = 8 + i * 54; p.part(and(box(x, 24, x + 34, 118, 0), (a, b) => b > 40 || ell(x + 17, 41, 17, 17)(a, b)), ['#fff8d8', '#ffe8a8', '#f8c880', '#d09868'], { flat: true }); for (const a of [x + 11, x + 22]) p.px(a, 26, '#5a5078', 1, 92); p.px(x, 66, '#5a5078', 34, 1); } p.to(g, 0, 0);
    for (let y = 134, j = 0; y < 180; y += 10 + j * 2, j++) for (let x = -20, i = 0; x < W; x += 24 + j * 4, i++) { g.fillStyle = (i + j) % 2 ? '#a898a8' : '#d8ccc8'; g.fillRect(x, y, 24 + j * 4, 10 + j * 2); }
  });
  add(`STILE TEARS EVERY TICKET IN HALF, AND GIVES THEM BOTH BITS.${did('AFTER YOU') ? ' THERE’S A POSTCARD OF A DOOR, ON THE WALL.' : ''} NOBODY’S WAITING. THE BOARD’S TAKEN UP HUMMING.`, 7, (g, s) => {
    g.drawImage(hall, 0, 0); const b = art('board'), k = Math.sin(s * 2.4) * 2; g.drawImage(b.canvas, b.names[tick(s, 1.4) ? 'idle1' : 'idle0'] * b.w, 0, b.w, b.h, 156, Math.round(38 + k), b.w, b.h);
    g.fillStyle = '#fff8d0'; for (let i = 0; i < 3; i++) { const t = (s * 0.4 + i / 3) % 1, x = 150 - t * 34 + Math.sin(t * 9) * 4, y = 64 - t * 34; g.globalAlpha = 1 - t; g.fillRect(x, y, 4, 3); g.fillRect(x + 3, y - 8, 1, 9); } g.globalAlpha = 1;
    if (did('AFTER YOU')) { const p = new Pix(W, H); p.part(box(44, 52, 66, 82, 0), CREAM, { flat: true }).part(box(48, 56, 62, 78, 0), TEAL).px(59, 67, '#ffe080', 2, 2).outline(); p.to(g, 0, 0); }
    who(g, art, 'stile', tick(s, 1.5) ? 'cheer' : 'lift', 96, 172, { size: 2.2 }); g.fillStyle = '#ffe080'; for (let i = 0; i < 10; i++) { const t = (s * 0.5 + i / 10) % 1; g.fillRect(Math.round(96 + Math.sin(i * 2.4) * 46 * t), Math.round(104 + t * t * 70 - Math.sin(t * 3) * 20), 4, 2); }
  });

  // The allotments ---------------------------------------------------------------------------------------------------------------
  const gnomes = did('BERYL’S GNOMES'), marrow = did('FIRST PRIZE');
  if (gnomes || marrow) {
    const plots = layer((p, g) => {
      wash(g, 0, 0, W, 116, ['#68a8d8', '#a8d8e8', '#f0f0d0', '#ffe0b0']); cloud(p, 230, 26); hill(108, 10, 48, 1.2, GOLD)(p); p.to(g, 0, 0); put(g, tree('gold', 6), 24, 134); const q = new Pix(W, H); q.part(box(232, 84, 292, 136, 0), WOOD).part(poly([226, 86], [240, 66], [286, 66], [300, 86]), TEAL).part(box(252, 102, 270, 136, 0), ['#4a3450', '#382840', '#281c34', '#1a1226']); for (let x = 50; x < 230; x += 12) q.part(box(x, 112, x + 8, 134, 1), CREAM); q.px(46, 119, '#e8dcc0', 184, 3); q.to(g, 0, 0);
      wash(g, 0, 132, W, 48, ['#a8b050', '#809040', '#586c38']); meadow(g, 134, 178, ['#c8d068', '#607838', '#ff9a80', '#fff0a0'], 12);
      if (gnomes) { const d = new Pix(W, H); d.part(ell(104, 160, 62, 15), STONE).part(ell(104, 160, 55, 11), ['#b0e8f0', '#68b8d0', '#4088b0', '#285c88']).to(g, 0, 0); }
    });
    add(gnomes && marrow ? 'NINE GNOMES, HOME, ROUND A POND. THERE’S A FISH. THE MARROW GOT ITS FIRST, AND HAS STOPPED GOING ON ABOUT IT. MOSTLY.' : gnomes ? 'ALL NINE GNOMES CAME HOME. THEY’VE SEEN THE WORLD. BERYL DUG THEM A POND, SO THEY’D HAVE SOMETHING TO TELL IT TO.' : 'THE MARROW GOT ITS FIRST. IT’S HAD IT FRAMED. IT SHOWS PEOPLE.', 7.2, (g, s) => {
      g.drawImage(plots, 0, 0);
      const gn = art('gnome'); if (gnomes) { const t = (s % 3) / 1; if (t < 1) { g.fillStyle = '#ff9a40'; g.fillRect(Math.round(86 + t * 30), Math.round(158 - Math.sin(t * 3.14) * 20), 6, 3); g.fillRect(Math.round(84 + t * 30), Math.round(157 - Math.sin(t * 3.14) * 20), 2, 5); } for (let i = 0; i < 9; i++) { const a = Math.PI * (1.02 + (i / 8) * 0.96), x = 104 + Math.cos(a) * 74, y = 168 + Math.sin(a) * 20 + (i % 2) * 2, h = tick(s, 2, i * 0.37) * 1.5; g.drawImage(gn.canvas, gn.names.idle0 * gn.w, 0, gn.w, gn.h, Math.round(x - 11), Math.round(y - 25 - h), 22, 25); } }
      who(g, art, 'beryl', tick(s, 1.2) ? 'laugh' : 's0', marrow ? 196 : 218, 174, { size: 2 });
      if (marrow) { const m = art('bigmarrow'), x = gnomes ? 220 : 60; g.drawImage(m.canvas, m.names[tick(s, 1.5) ? 'idle1' : 'idle0'] * m.w, 0, m.w, m.h, x, 126, 92, 49); const p = new Pix(W, H); p.part(ell(x + 74, 142, 8), RED).part(ell(x + 74, 142, 5), BRASS).part(poly([x + 69, 148], [x + 73, 149], [x + 70, 160], [x + 66, 158]), RED).part(poly([x + 75, 149], [x + 79, 148], [x + 82, 158], [x + 78, 160]), RED).px(x + 73, 139, '#fff8e0', 2, 6).outline(); p.to(g, 0, 0); }
    });
  }

  // The hill ---------------------------------------------------------------------------------------------------------------------
  const top = layer((p, g) => {
    wash(g, 0, 0, W, 132, ['#4868b0', '#88a8d8', '#f0c8c0', '#ffe0a8']); cloud(p, 72, 32, 1.1); cloud(p, 246, 24, 0.8); hill(112, 14, 54, 0.4, FAR)(p); p.to(g, 0, 0); put(g, tree('gold', 9), 290, 142); const q = new Pix(W, H); hill(146, 12, 100, 0.2, GOLD)(q); q.to(g, 0, 0); meadow(g, 146, 178, ['#d8d870', '#687c38', '#fff0a0', '#ff9a80'], 31);
    const b = new Pix(W, H); b.part(poly([178, 168], [186, 96], [258, 96], [266, 168]), WOOD).part(box(184, 88, 260, 158, 1), CREAM, { flat: true }).outline(); b.to(g, 0, 0);
  });
  const NEW = ['dot', 'moggy', 'plum', 'bill', 'agnes'];
  add('GUY HAS A SCARF. NEXT HAS A PENCIL. THERE’S A LOT OF PEOPLE WHO NEVER GOT FINISHED. THEY’RE DOING THEM IN ORDER. NOT ANY PARTICULAR ORDER.', 8.4, (g, s) => {
    g.drawImage(top, 0, 0);
    // Somebody new, every couple of seconds
    const t = Math.max(0, s - 2.4), i = Math.floor(t / 2), k = ease((t % 2) / 1.3); who(g, art, NEW[i % NEW.length], 's0', 222, 152, { size: 1.9, done: s < 2.4 ? 0 : k, tall: spring((t % 2) / 0.4 + (s < 2.4 ? 1 : 0)) });
    who(g, art, next, k > 0.95 ? 'cheer' : tick(s, 3) ? 'hug' : 'idle0', 158, 172, { size: 2.1, flip: true }); who(g, art, guy, k > 0.95 ? 'cheer' : tick(s, 1.2) ? 'point' : 's0', 92, 172, { size: 2.3 }); who(g, art, 'comma', `e${tick(s, 2) * 2}`, 36, 172 - (tick(s, 2) ? 3 : 0), { size: 1.7 });
  });

  // And --------------------------------------------------------------------------------------------------------------------------
  const road = layer((p, g) => {
    wash(g, 0, 0, W, 116, ['#3a3a78', '#7a4c94', '#d06c88', '#ff9c68', '#ffe090']); cloud(p, 50, 40); cloud(p, 262, 30, 1.1); hill(106, 15, 46, 1.4, ['#a86c98', '#865484', '#64406c', '#483058'])(p); hill(122, 8, 66, 2.6, GOLD)(p); p.to(g, 0, 0); put(g, tree('gold' as Season, 12), 22, 146); put(g, tree('gold', 14), 300, 142);
    wash(g, 0, 128, W, 52, ['#b0a84c', '#808c40', '#545f38']); meadow(g, 130, 178, ['#d8cc68', '#606c38', '#ffe890'], 44); const q = new Pix(W, H); q.part((x, y) => y > 118 && Math.abs(x - 160 - Math.sin((y - 118) / 13) * 9) < 2 + (y - 118) * 1.5, ['#f8d8a0', '#e0b478', '#bc8c5c', '#90643f'], { line: false }); q.to(g, 0, 0);
  });
  add('AND ULTRAGUY?', 9, (g, s) => {
    g.drawImage(road, 0, 0); glow(g, 160, 104, 120, '#ffc060', 0.75); glow(g, 160, 108, 30, '#fff8d0', 1);
    // Off they go: and then he has a look round, to see if you're coming
    const k = ease((s - 2.2) / 6) * 0.42, f4 = Math.floor(s * 6) % 4, lot: [string, number, number][] = [['stile', -96, 148], ['dash', 100, 148], ['tock', -50, 152], ['cull', 60, 154], ['rivet', -84, 170], [guy, 92, 172], [next, 42, 174], ['pip', -38, 168]];
    for (const [id, x, y] of lot) { const z = 1 - k; who(g, art, id, id === next ? 'idle0' : s < 2.2 ? 'n0' : `n${(f4 + Math.abs(x)) % 4}`, 160 + x * z, 122 + (y - 122) * z - (id === next && s > 2.2 ? Math.abs(Math.sin(s * 9)) * 2 : 0), { size: 1.7 * z }); }
    const stop = s > 5.4, z = 1 - (stop ? ease(3.2 / 6) * 0.42 : k); who(g, art, 'ultraguy', stop ? (s > 6.2 ? 'up' : 's0') : s < 2.2 ? 'n0' : `n${f4}`, 160, 122 + 54 * z, { size: 1.9 * z });
  });
  return all;
}
