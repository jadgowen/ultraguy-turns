// The bits of a fight you do with your hands. It's always the same picture: a ring closes on another ring, and that's when.
// How close is close enough is in src/game/timing.ts; this is the rings, and the listening.
import { BLOWS, HOLD, TUNES, answer, echoed, grace, held, struck, type Guard } from '../game/timing';
import { tapped, touch } from '../input';
import { el, sleep } from './ui';

// How much help you want, kept with the sound rather than the game: it's about your thumbs, not your save ---------------------
export type Help = 'normal' | 'easy' | 'auto';
const HELPS: readonly Help[] = ['normal', 'easy', 'auto'], KEY = 'ug-turns-timing';
let help: Help = HELPS.find((h) => h === localStorage.getItem(KEY)) ?? 'normal';
export const helped = (): Help => help;
export const helpName = (): string => ({ normal: 'NORMAL', easy: 'EASY', auto: 'DOES ITSELF' })[help];
export function moreHelp(): void { help = HELPS[(HELPS.indexOf(help) + 1) % HELPS.length]; localStorage.setItem(KEY, help); }
/** How far everything's stretched. Thumbs on glass are a bit slower. */
const ease = (): number => (help === 'easy' ? 1.8 : 1) * (touch ? 1.2 : 1);

type Spot = () => [x: number, y: number];
interface Ring { e: HTMLElement; o: HTMLElement; spot: Spot; at: number; ms: number; still: boolean }
const rings = new Set<Ring>();
/** Every frame, from whoever's got the camera. */
export function drawRings(now = performance.now()): void {
  for (const r of rings) {
    const [x, y] = r.spot();
    r.e.style.left = `${x}px`; r.e.style.top = `${y}px`;
    if (r.still) continue;
    const k = Math.min(1, (r.at - now) / r.ms);
    r.o.style.transform = `scale(${k > 0 ? 1 + 2.3 * k : Math.max(0.35, 1 + (k * r.ms) / 420)})`;
    r.o.style.opacity = `${k > 0 ? 1 - k * 0.55 : 1}`;
    r.e.classList.toggle('now', Math.abs(r.at - now) < 75);
  }
}
class Rings {
  private readonly all: Ring[];
  constructor(spots: readonly Spot[], at: number, ms: number, private word = '') {
    this.all = spots.map((spot, i) => { const e = el('ring', `<i></i><b></b>${i === 0 && word ? `<span>${word}</span>` : ''}`), r = { e, o: e.querySelector<HTMLElement>('b')!, spot, at, ms, still: false }; rings.add(r); return r; });
    drawRings();
  }
  run(at: number, ms: number, word = this.word): void { for (const r of this.all) { r.at = at; r.ms = ms; const s = r.e.querySelector('span'); if (s) s.textContent = word; } }
  end(how: 'great' | 'good' | 'bad'): void { for (const r of this.all) { r.still = true; r.e.classList.remove('now'); r.e.classList.add(how); r.e.querySelector('span')?.remove(); setTimeout(() => { rings.delete(r); r.e.remove(); }, 320); } }
}
export function clearRings(): void { for (const r of rings) r.e.remove(); rings.clear(); document.querySelectorAll('.tune').forEach((e) => e.remove()); }
const till = (t: number): Promise<void> => sleep(Math.max(0, t - performance.now()));

/** Something's coming, and lands at each of `lands`: a ring for every one, and a press for every ring. `on` hears how a press went, straight
 *  away. `land` hears each blow as it lands, and says whether there are any more to come. */
export async function guard(spots: readonly Spot[], lands: readonly number[], ms: number, slack: number, on: (i: number, g: Guard | null) => void, land: (i: number, g: Guard | null) => boolean): Promise<void> {
  const k = ease() * slack, many = lands.length > 1, got: (Guard | null)[] = [], r: Rings[] = [new Rings(spots, lands[0], ms, many ? `×${lands.length}` : '')];
  // The next one's on its way before this one's here
  const later = lands.slice(1).map((t, i) => setTimeout(() => { r[i + 1] = new Rings(spots, t, 700); }, Math.max(0, t - 700 - performance.now())));
  const end = (i: number) => r[i]?.end(got[i] === 'push' ? 'great' : got[i] ? 'good' : 'bad');
  const off = tapped((up) => {
    const a = up ? null : answer(performance.now(), lands, got, k);
    if (a) { got.push(a.guard); end(a.i); on(a.i, a.guard); }
  });
  for (let i = 0, more = true; more && i < lands.length; i++) {
    await till(lands[i]);
    while (got.length <= i && performance.now() < lands[i] + grace(k)) await sleep(6);
    if (got.length <= i) { got.push(null); end(i); }
    more = land(i, got[i]);
  }
  off();
  later.forEach(clearTimeout);
  r.slice(got.length).forEach((x) => x.end('bad'));
}
/** ULTRAGUY's: hold it, and let go when the ring's shut. `down` when it's started. */
export function hold(spots: readonly Spot[], slack: number, down: () => void): Promise<number> {
  const k = ease() * slack, r = new Rings(spots, Infinity, 1, 'HOLD');
  return new Promise((done) => {
    let at = 0, t = setTimeout(() => end(0), 1700);
    const end = (n: number) => { clearTimeout(t); off(); r.end(n > 2 ? 'great' : n ? 'good' : 'bad'); done(n); };
    const off = tapped((up) => {
      if (!up && !at) { at = performance.now() + HOLD; r.run(at, HOLD, 'LET GO'); clearTimeout(t); t = setTimeout(() => end(0), HOLD + 290 * k); down(); }
      else if (up && at) end(held(performance.now() - at, k));
    });
  });
}
/** RIVET's: three blows, each sooner than the last. `on` hears each one. */
export async function blows(spots: readonly Spot[], slack: number, on: (i: number, hit: boolean) => void): Promise<number> {
  const k = ease() * slack, t0 = performance.now(), T = BLOWS.map((b) => t0 + b);
  let i = 0, n = 0, r = new Rings(spots, T[0], BLOWS[0]);
  const next = (hit: boolean) => {
    if (hit) n++;
    r.end(hit ? 'great' : 'bad'); on(i, hit); i++;
    if (i < T.length) r = new Rings(spots, T[i], BLOWS[i] - BLOWS[i - 1]);
  };
  const off = tapped((up) => {
    if (up || i >= T.length) return;
    const d = performance.now() - T[i];
    if (struck(d, k)) next(true);
    // Nearer the last one than this one: that was just a slow go at that, and it's been counted
    else if (d < 0 && d > -(BLOWS[i] - (BLOWS[i - 1] ?? 0)) / 2) next(false);
  });
  for (let b = 0; b < T.length; b++) { while (i === b && struck(Math.max(0, performance.now() - T[b]), k)) await sleep(8); if (i === b) next(false); }
  off();
  return n;
}
/** PIP's: it goes bwee, bwee, bwee, and you say it back. `say` hears each, and whose it was. */
export async function tune(spot: Spot, slack: number, say: (i: number, mine: boolean, ok: boolean) => void): Promise<number> {
  const k = ease() * slack, gaps = TUNES[Math.floor(Math.random() * TUNES.length)], at = [0, gaps[0], gaps[0] + gaps[1]];
  const e = el('tune', `<div>${at.map((x) => `<u style="left:${(100 * x) / 920}%"></u>`).join('')}</div><span>LISTEN</span>`), dots = [...e.querySelectorAll('u')], word = e.querySelector('span')!;
  const [x, y] = spot();
  e.style.left = `${x}px`; e.style.top = `${y}px`;
  const t0 = performance.now() + 180;
  for (let i = 0; i < 3; i++) { await till(t0 + at[i]); dots[i].className = 'on'; say(i, false, true); }
  await sleep(140);
  word.textContent = 'SAY IT BACK'; e.classList.add('mine'); dots.forEach((d) => { d.className = ''; });
  return new Promise((done) => {
    let i = 0, n = 0, last = 0, t = setTimeout(() => end(), 1700);
    const end = () => { clearTimeout(t); off(); e.classList.add(n > 2 ? 'great' : 'done'); setTimeout(() => e.remove(), 260); done(n); };
    const off = tapped((up) => {
      if (up) return;
      const now = performance.now(), ok = i === 0 || echoed(now - last - gaps[i - 1], k);
      dots[i].className = ok ? 'on' : 'off'; if (ok) n++;
      say(i, true, ok);
      last = now; i++;
      clearTimeout(t);
      if (i > 2) end(); else t = setTimeout(() => end(), gaps[i - 1] + 420);
    });
  });
}
