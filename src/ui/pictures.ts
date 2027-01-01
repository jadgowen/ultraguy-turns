// Showing somebody some pictures, one after the other, with a bit of writing under. OK goes on to the next one; BACK's had enough.
import { H, W, type Picture } from '../art/pictures';
import { canvas } from '../art/pix';
import { key } from './keys';
import { listen } from '../input';
import { el, sleep } from './ui';

/** Whether they saw it through. */
export async function pictures(all: readonly Picture[], { between = 420, foot = true, on }: { between?: number; foot?: boolean; on?: (i: number) => void } = {}): Promise<boolean> {
  const w = el('pictures', `<div class="frame"></div><p></p>${foot ? `<small><span class="hands">${key('ok')} next · ${key('back')} skip</span><span class="thumbs">Tap for the next one</span></small>` : ''}`), [c, g] = canvas(W, H), p = w.querySelector('p')!;
  w.querySelector('.frame')!.append(c);
  let next = false, enough = false;
  const off = listen((b) => { if (b === 'back' || b === 'menu') enough = true; else if (b === 'ok') next = true; }), tap = () => { next = true; };
  w.addEventListener('pointerdown', tap);
  for (const [i, x] of all.entries()) {
    next = false; on?.(i);
    p.textContent = x.text; p.classList.remove('on'); p.classList.toggle('name', !!x.over); if (x.over) { const o = document.createElement('span'); o.textContent = x.over; p.prepend(o); }
    const t0 = performance.now(); let drew = -1e9;
    for (;;) {
      const now = performance.now(), s = (now - t0) / 1000;
      if (now - drew > 32) { drew = now; g.clearRect(0, 0, W, H); g.imageSmoothingEnabled = false; x.draw(g, s); w.classList.add('on'); p.classList.add('on'); }
      if (enough || next || s > x.secs) break;
      await sleep(16);
    }
    w.classList.remove('on'); p.classList.remove('on');
    await sleep(enough ? 200 : between);
    if (enough) break;
  }
  off(); w.remove();
  return !enough;
}
