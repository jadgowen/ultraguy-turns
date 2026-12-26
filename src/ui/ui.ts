// Windows: talking, choosing, and telling you things. Everything that asks you something hands back a promise.
import type { Sheet } from '../art/pix';
import { listen } from '../input';
import { blip, noise } from '../sound';

export const root = document.getElementById('ui')!;
export function el(cls: string, html = '', into: HTMLElement = root): HTMLElement {
  const e = document.createElement('div');
  e.className = cls; e.innerHTML = html;
  into.append(e);
  return e;
}
export const sleep = (ms: number): Promise<void> => new Promise((r) => setTimeout(r, ms));

/** The top of a frame, as a picture of them. */
export function face(s: Sheet, frame: string, whole = false): HTMLCanvasElement {
  const c = document.createElement('canvas'), g = c.getContext('2d')!, i = s.names[frame], k = whole ? Math.max(s.w, s.h) : Math.min(s.w, Math.round(s.h * 0.66));
  c.width = c.height = k; c.className = 'px';
  g.drawImage(s.canvas, i * s.w + (whole ? 0 : (s.w - k) / 2), 0, whole ? s.w : k, whole ? s.h : k, whole ? (k - s.w) / 2 : 0, whole ? (k - s.h) / 2 : 0, whole ? s.w : k, whole ? s.h : k);
  return c;
}

export interface Voice { name: string; pitch: number; art?: () => HTMLCanvasElement; cls?: string }
export type Line = readonly [who: string, text: string];
export const VOICES: Record<string, Voice> = {};

export async function say(lines: readonly Line[]): Promise<void> {
  for (const [who, text] of lines) {
    const v = VOICES[who], w = el(`win talk ${v?.cls ?? ''}`);
    if (v?.art) { const f = document.createElement('div'); f.className = 'face'; f.append(v.art()); w.append(f); }
    const d = document.createElement('div'), p = document.createElement('p');
    if (v) { const b = document.createElement('b'); b.textContent = v.name; d.append(b); }
    d.append(p); w.append(d);
    await new Promise<void>((done) => {
      let n = 0;
      const t = setInterval(() => { n++; p.textContent = text.slice(0, n); if (v && /\w/.test(text[n - 1] ?? '') && n % 2) blip(v.pitch); if (n >= text.length) full(); }, 22);
      const full = () => { clearInterval(t); n = text.length; p.textContent = text; if (!w.querySelector('.more')) el('more', '▼', w); };
      const go = () => { if (n < text.length) full(); else { off(); w.remove(); noise('select', 1.2, 0.4); done(); } };
      const off = listen((b) => { if (b === 'ok' || b === 'back') go(); });
      w.addEventListener('pointerdown', go);
    });
  }
}

export interface Option { text: string; side?: string; no?: boolean; cls?: string }
/** Up, down and pick one: -1 if you back out. `moved` hears what you're pointing at. */
export function choose(into: HTMLElement, options: readonly Option[], o: { at?: number; moved?: (i: number) => void; back?: boolean; other?: (b: 'left' | 'right' | 'less' | 'more', i: number) => boolean | void } = {}): Promise<number> {
  const m = el('menu', '', into);
  let at = Math.min(o.at ?? Math.max(0, options.findIndex((x) => !x.no)), options.length - 1);
  return new Promise((done) => {
    const btns = options.map((x, i) => {
      const b = document.createElement('button');
      b.className = `${x.no ? 'no' : ''} ${x.cls ?? ''}`;
      b.append(x.text);
      if (x.side !== undefined) { const s = document.createElement('small'); s.textContent = x.side; b.append(s); }
      b.addEventListener('pointerenter', (e) => { if (e.pointerType === 'mouse' && at !== i) to(i); });
      b.addEventListener('click', () => { if (at !== i) to(i); pick(); });
      m.append(b);
      return b;
    });
    const show = () => { btns.forEach((b, i) => b.classList.toggle('on', i === at)); btns[at]?.scrollIntoView({ block: 'nearest' }); o.moved?.(at); };
    const to = (i: number) => { at = (i + options.length) % options.length; noise('select', 1, 0.35); show(); };
    const end = (i: number) => { off(); m.remove(); done(i); };
    const pick = () => { if (options[at].no) { noise('deflect', 0.8, 0.4); return; } noise('select', 1.35, 0.6); end(at); };
    const off = listen((b) => {
      if (b === 'up') to(at - 1); else if (b === 'down') to(at + 1); else if (b === 'ok') pick();
      else if ((b === 'back' || b === 'menu') && o.back !== false) { noise('select', 0.7, 0.4); end(-1); }
      else if (b === 'left' || b === 'right' || b === 'less' || b === 'more') { if (o.other?.(b, at)) end(at); }
    });
    show();
  });
}
/** A question in a window of its own. */
export async function ask(title: string, options: readonly Option[], back = true): Promise<number> {
  const w = el('win toast', '');
  if (title) { const p = document.createElement('div'); p.textContent = title; p.style.marginBottom = '.3em'; w.append(p); }
  const i = await choose(w, options, { back });
  w.remove();
  return i;
}
export function toast(text: string, ms = 1900): void { const w = el('win toast', ''); w.textContent = text; setTimeout(() => w.remove(), ms); }
export function place(name: string): void { root.querySelector('.place')?.remove(); const w = el('place', ''); w.textContent = name; setTimeout(() => w.remove(), 3500); }
export const anyKey = (): Promise<void> => new Promise((done) => { const go = () => { off(); removeEventListener('pointerdown', go); done(); }; const off = listen((b) => { if (b === 'ok' || b === 'back') go(); }); setTimeout(() => addEventListener('pointerdown', go), 60); });
