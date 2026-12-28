// Paint, for anything that's built out of boxes: grain, a dark edge, and light along the top, all at the same size of pixel as everybody else.
import * as THREE from 'three';
import { canvas, noise } from '../art/pix';
import { tex } from './sprite';

const PER = 16;
/** Lighter or darker, and a bit bluer in the dark. */
const tint = (c: THREE.Color, k: number): string => { const f = (v: number, cool: number) => Math.max(0, Math.min(255, Math.round(v * 255 * k + (k < 1 ? (1 - k) * cool : 0)))); const s = c.clone().convertLinearToSRGB(); return `rgb(${f(s.r, 26)},${f(s.g, 14)},${f(s.b, 44)})`; };
const woody = (c: THREE.Color): boolean => { const h = { h: 0, s: 0, l: 0 }; c.getHSL(h, THREE.SRGBColorSpace); return h.h > 0.02 && h.h < 0.11 && h.s > 0.2 && h.s < 0.62 && h.l < 0.62; };

const painted = new Map<string, { map: THREE.Texture; g: THREE.BufferGeometry }>();
/** A box this big, and the paint for it: the front, the side and the top all on the one sheet, so it's only drawn the once. */
export function skin(c: THREE.Color, w: number, h: number, d: number): { map: THREE.Texture; g: THREE.BufferGeometry } {
  const k = `${c.getHexString()}:${w.toFixed(2)}:${h.toFixed(2)}:${d.toFixed(2)}`, had = painted.get(k);
  if (had) return had;
  const px = (n: number) => Math.max(1, Math.min(256, Math.round(n * PER))), W = px(w), H = px(h), D = px(d), wood = woody(c), faces = [[W, H], [D, H], [W, D]] as const, at: number[] = [];
  let tall = 0; for (const [, b] of faces) { at.push(tall); tall += b + 1; }
  const wide = Math.max(W, D), [cv, g] = canvas(wide, tall);
  faces.forEach(([fw, fh], f) => {
    for (let j = 0; j < fh; j++) for (let i = 0; i < fw; i++) {
      const along = fw >= fh ? noise(i / 9, j / 1.3, 71 + f) : noise(i / 1.3, j / 9, 71 + f), edge = fw > 5 && fh > 5;
      // (Planks, if it's wood and there's room for any)
      const seam = wood && edge && (fw >= fh ? fh > 12 && j % 7 === 0 : fw > 12 && i % 7 === 0);
      let n = wood ? 0.86 + along * 0.3 : 0.93 + noise(i / 4, j / 4, 77 + f) * 0.14;
      if (seam) n *= 0.72;
      if (edge) { if (j === 1) n *= 1.24; else if (i === 1) n *= 1.1; else if (j === fh - 2 || i === fw - 2) n *= 0.84; if (!i || !j || i === fw - 1 || j === fh - 1) n = 0.56; }
      else if (fh > 2 && j === 0) n *= 1.2; else if (fh > 2 && j === fh - 1) n *= 0.7;
      g.fillStyle = tint(c, n); g.fillRect(i, at[f] + j, 1, 1);
    }
    // Screws, if it's not wood and it's a good size
    if (!wood && fw > 18 && fh > 14) for (const [i, j] of [[3, 3], [fw - 4, 3], [3, fh - 4], [fw - 4, fh - 4]]) { g.fillStyle = tint(c, 0.6); g.fillRect(i, at[f] + j, 1, 1); g.fillStyle = tint(c, 1.3); g.fillRect(i, at[f] + j - 1, 1, 1); }
  });
  const geo = new THREE.BoxGeometry(w, h, d), uv = geo.attributes.uv;
  [1, 1, 2, 2, 0, 0].forEach((f, side) => { const [fw, fh] = faces[f]; for (let v = 0; v < 4; v++) { const n = side * 4 + v; uv.setXY(n, (uv.getX(n) * fw) / wide, 1 - (at[f] + (1 - uv.getY(n)) * fh) / tall); } });
  const out = { map: tex(cv), g: geo };
  painted.set(k, out);
  return out;
}
