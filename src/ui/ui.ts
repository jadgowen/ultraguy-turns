// Windows: talking, choosing, and telling you things. Everything that asks you something hands back a promise.
import type { Act, Sheet } from '../art/pix';
import type { Mood } from '../art/moods';
import { listen } from '../input';
import { rich } from './keys';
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
  const c = document.createElement('canvas'), g = c.getContext('2d')!, i = s.names[frame], k = whole ? Math.max(s.w - (s.airy ?? 0) * 2, s.h) : s.close ?? Math.min(s.w, Math.round(s.h * 0.66));
  c.width = c.height = k; c.className = 'px';
  g.drawImage(s.canvas, i * s.w + (whole ? 0 : (s.w - k) / 2), 0, whole ? s.w : k, whole ? s.h : k, whole ? (k - s.w) / 2 : 0, whole ? (k - s.h) / 2 : 0, whole ? s.w : k, whole ? s.h : k);
  return c;
}

export interface Voice { name: string; pitch: number; art?: (mood?: Mood, open?: boolean) => HTMLCanvasElement; cls?: string }
export type Line = readonly [who: string, text: string, /** How they feel about it. */ mood?: Mood, /** What they do while they say it (pix.ts). */ act?: Act];
/** (`note`: something written down. Whoever wrote it isn't here, so there's no face, and nobody's reading it out) */
export const VOICES: Record<string, Voice> = { note: { name: '', pitch: 0, cls: 'written' } };

/** Told who's started saying something, and how they feel about it: they might like to jump. */
export const stagehand: { speaks?: (who: string, mood?: Mood, act?: Act) => void } = {};
/** The one window everybody talks in. It stays up till nobody's got anything else to say, so it only opens the once. */
let talk: HTMLElement | null = null, shutting = 0;
/** How long a letter takes (ms). Nought's all of it, straight away. */
const SPEEDS = [['NORMAL', 22], ['QUICK', 9], ['ALL AT ONCE', 0]] as const;
let speed = Math.max(0, SPEEDS.findIndex(([n]) => n === localStorage.getItem('ug-turns-text')));
export const speedName = (): string => SPEEDS[speed][0];
export function nextSpeed(): void { speed = (speed + 1) % SPEEDS.length; localStorage.setItem('ug-turns-text', speedName()); }

export async function say(lines: readonly Line[]): Promise<void> {
  for (const [who, text, mood, act] of lines) {
    clearTimeout(shutting);
    const v = VOICES[who], w = talk?.isConnected ? talk : (talk = el(''));
    w.className = `win talk ${v?.cls ?? ''}`;
    w.replaceChildren();
    const f = v?.art ? el('face', '', w) : null, mouth = (open: boolean) => f?.replaceChildren(v!.art!(mood, open));
    mouth(false); if (v?.name || who === 'nextv') stagehand.speaks?.(who, mood, act);
    // All of it's there from the start, so the window's the right size, and it only has to be seen
    const d = document.createElement('div'), p = document.createElement('p'), seen = document.createElement('span'), rest = document.createElement('span');
    rest.className = 'yet'; rest.innerHTML = rich(text);
    if (v?.name) { const b = document.createElement('b'); b.textContent = v.name; d.append(b); }
    p.append(seen, rest); d.append(p); w.append(d);
    await new Promise<void>((done) => {
      let n = 0;
      const ms = SPEEDS[speed][1], show = () => { seen.innerHTML = rich(text.slice(0, n)); rest.innerHTML = rich(text.slice(n)); };
      const t = setInterval(() => { n++; show(); if (v?.pitch && n % 3 === 1 && /\w/.test(text[n - 1] ?? '')) blip(v.pitch); if (n % 4 === 1) mouth(n % 8 === 1 && /\w/.test(text[n - 1] ?? '')); if (n >= text.length) full(); }, ms || 1);
      const full = () => { clearInterval(t); n = text.length; show(); mouth(false); if (!w.querySelector('.more')) el('more', '▼', w); };
      const go = () => { if (n < text.length) full(); else { off(); w.removeEventListener('pointerdown', go); noise('move', 0.9, 0.5); done(); } };
      const off = listen((b) => { if (b === 'ok' || b === 'back') go(); });
      w.addEventListener('pointerdown', go);
      if (!ms) full();
    });
  }
  // (Whoever's next might be about to start)
  const w = talk;
  shutting = window.setTimeout(() => { w?.remove(); if (talk === w) talk = null; }, 0);
}

export interface Option { text: string; side?: string; no?: boolean; cls?: string; /** This instead of words. */ el?: HTMLElement; /** What it says over this one, and whatever's under it. */ head?: string }
/** Up, down and pick one: -1 if you back out. `moved` hears what you're pointing at. */
export function choose(into: HTMLElement, options: readonly Option[], o: { at?: number; moved?: (i: number) => void; back?: boolean; /** `true`: that's that. A number: over to that one. */ other?: (b: 'left' | 'right' | 'less' | 'more', i: number) => boolean | number | void; /** Pointing at one with a finger only points at it: it's the next that picks it. */ look?: boolean; /** Leave the list up after, to look at. */ keep?: boolean; /** Picked one you can't have. */ refused?: (i: number) => void } = {}): Promise<number> {
  const m = el('menu', '', into);
  let at = Math.min(o.at ?? Math.max(0, options.findIndex((x) => !x.no)), options.length - 1);
  return new Promise((done) => {
    const btns = options.map((x, i) => {
      if (x.head) el('heading', x.head, m);
      const b = document.createElement('button');
      b.className = `${x.no ? 'no' : ''} ${x.cls ?? ''}`;
      b.append(x.el ?? x.text);
      if (x.side !== undefined) { const s = document.createElement('small'); s.textContent = x.side; b.append(s); }
      b.addEventListener('pointerenter', (e) => { if (e.pointerType === 'mouse' && at !== i) to(i); });
      b.addEventListener('click', () => { if (at !== i) { to(i); if (o.look) return; } pick(); });
      m.append(b);
      return b;
    });
    const show = () => { btns.forEach((b, i) => b.classList.toggle('on', i === at)); const h = btns[at]?.previousElementSibling; if (h?.className === 'heading') h.scrollIntoView({ block: 'nearest' }); btns[at]?.scrollIntoView({ block: 'nearest' }); o.moved?.(at); };
    const to = (i: number) => { at = (i + options.length) % options.length; noise('move', 1, 0.8); show(); };
    const end = (i: number) => { off(); if (!o.keep) m.remove(); done(i); };
    const pick = () => { if (options[at].no) { noise('deflect', 0.8, 0.4); o.refused?.(at); return; } noise('select'); end(at); };
    const off = listen((b) => {
      if (b === 'up') to(at - 1); else if (b === 'down') to(at + 1); else if (b === 'ok') pick();
      else if ((b === 'back' || b === 'menu') && o.back !== false) { noise('undo'); end(-1); }
      else if (b === 'left' || b === 'right' || b === 'less' || b === 'more') { const n = o.other?.(b, at); if (typeof n === 'number') { to(n); btns[at].scrollIntoView({ block: 'start' }); } else if (n) end(at); }
    });
    show();
  });
}
export const clock = (s: number): string => `${Math.floor(s / 3600)}:${String(Math.floor(s / 60) % 60).padStart(2, '0')}`;
/** A question in a window of its own. */
export async function ask(title: string, options: readonly Option[], back = true, at?: number, cls = ''): Promise<number> {
  const w = el(`win toast ${cls}`, '');
  if (title) { const p = document.createElement('div'); p.textContent = title; p.style.marginBottom = '.3em'; w.append(p); }
  const i = await choose(w, options, { back, at });
  w.remove();
  return i;
}
export function toast(text: string, ms = 1900): void { const w = el('win toast', ''); w.textContent = text; setTimeout(() => w.remove(), ms); }
export function place(name: string): void { root.querySelector('.place')?.remove(); const w = el('place', ''); w.textContent = name; setTimeout(() => w.remove(), 3500); }
/** That long, or till you press something. */
export const moment = (ms: number): Promise<void> => new Promise((done) => { const go = () => { off(); clearTimeout(t); removeEventListener('pointerdown', go); done(); }; const off = listen((b) => { if (b === 'ok' || b === 'back') go(); }), t = setTimeout(go, ms); addEventListener('pointerdown', go); });
export const anyKey = (): Promise<void> => new Promise((done) => { const go = () => { off(); removeEventListener('pointerdown', go); done(); }; const off = listen((b) => { if (b === 'ok' || b === 'back') go(); }); setTimeout(() => addEventListener('pointerdown', go), 60); });
