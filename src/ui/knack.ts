// The bits of a fight you do with your hands. It's always the same picture: a ring closes on another ring, and that's when.
// How close is close enough is in src/game/timing.ts; this is the rings, and the listening.
import { BLOWS, COMES, COMING, FLAP, HANGS, HOLD, LINES, PAIRS, PASSES, REST, TUNES, admitted, answer, atGate, echoed, grace, held, lined, posted, struck, swing, type Guard } from '../game/timing';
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
interface Ring { e: HTMLElement; o: HTMLElement; spot: Spot; at: number; ms: number; still: boolean; /** How far off shut it starts from. */ from?: number; to?: number }
const rings = new Set<Ring>();
/** Every frame, from whoever's got the camera. */
export function drawRings(now = performance.now()): void {
  for (const r of rings) {
    const [x, y] = r.spot();
    r.e.style.left = `${x}px`; r.e.style.top = `${y}px`;
    if (r.still) continue;
    const p = Math.min(1, (r.at - now) / r.ms), a = r.to ?? 0, k = p > 0 ? a + ((r.from ?? 1) - a) * p : a || p;
    r.o.style.transform = `scale(${k > 0 ? 1 + 2.3 * k : Math.max(0.35, 1 + (k * r.ms) / 420)})`;
    r.o.style.opacity = `${k > 0 ? 1 - k * 0.55 : 1}`;
    r.e.classList.toggle('now', !r.to && Math.abs(r.at - now) < 75);
  }
}
class Rings {
  private readonly all: Ring[];
  constructor(spots: readonly Spot[], at: number, ms: number, private word = '', colour = '') {
    this.all = spots.map((spot, i) => { const e = el('ring', `<i></i><b></b>${i === 0 && word ? `<span>${word}</span>` : ''}`), r = { e, o: e.querySelector<HTMLElement>('b')!, spot, at, ms, still: false }; if (colour) e.style.setProperty('--of', colour); rings.add(r); return r; });
    drawRings();
  }
  run(at: number, ms: number, word = this.word): void { for (const r of this.all) { r.at = at; r.ms = ms; const s = r.e.querySelector('span'); if (s) s.textContent = word; } }
  /** Only so far: from here to there. */
  part(at: number, ms: number, from: number, to: number, word: string): void { this.run(at, ms, word); for (const r of this.all) { r.from = from; r.to = to; } }
  end(how: 'great' | 'good' | 'bad'): void { for (const r of this.all) { r.still = true; r.e.classList.remove('now'); r.e.classList.add(how); r.e.querySelector('span')?.remove(); setTimeout(() => { rings.delete(r); r.e.remove(); }, 320); } }
}
export function clearRings(): void { for (const r of rings) r.e.remove(); rings.clear(); document.querySelectorAll('.tune, .flap, .line').forEach((e) => e.remove()); }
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
/** TWO OF YOU: a ring round one of you, a ring round the other, and a ring round whoever's getting it. `on` hears each one. */
export async function both(spots: readonly (readonly Spot[])[], colours: readonly string[], slack: number, on: (i: number, hit: boolean) => void): Promise<number> {
  const k = ease() * slack, t0 = performance.now(), T = PAIRS[Math.floor(Math.random() * PAIRS.length)].map((t) => t0 + t), rs: Rings[] = [];
  let i = 0, n = 0;
  const show = (b: number) => { rs[b] = new Rings(spots[b], T[b], b ? 640 : 720, ['', '', 'TOGETHER'][b], colours[b]); };
  show(0);
  const later = [1, 2].map((b) => setTimeout(() => show(b), T[b] - 640 - t0));
  const next = (hit: boolean) => { if (hit) n++; rs[i]?.end(hit ? 'great' : 'bad'); on(i, hit); i++; };
  const off = tapped((up) => { if (up || i > 2) return; const d = performance.now() - T[i]; if (struck(d, k)) next(true); else if (d < 0 && d > -260) next(false); });
  for (let b = 0; b < 3; b++) { while (i === b && (performance.now() < T[b] || struck(performance.now() - T[b], k))) await sleep(8); if (i === b) next(false); }
  off(); later.forEach(clearTimeout);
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
/** CULL's: a frame that won't keep still. Press when it's round them. `tick` each time it goes by. */
export function frame(spots: readonly Spot[], slack: number, tick: (i: number) => void): Promise<number> {
  const k = ease() * slack, t0 = performance.now(), all = spots.map(() => el('crop', '<i></i><b></b>'));
  return new Promise((done) => {
    let live = true, gone = 0;
    const end = (n: number) => { if (!live) return; live = false; off(); for (const e of all) { e.classList.add(n > 2 ? 'great' : n ? 'good' : 'bad'); setTimeout(() => e.remove(), 340); } done(n); };
    const off = tapped((up) => { const t = performance.now() - t0; if (!up && t > PASSES[0] / 2) end(lined(t, k)); });
    void (async () => {
      while (live) {
        const t = performance.now() - t0, x = swing(t);
        all.forEach((e, i) => { const [a, b] = spots[i](); e.style.left = `${a}px`; e.style.top = `${b}px`; (e.lastChild as HTMLElement).style.transform = `translateX(${x * 5.5}em)`; e.classList.toggle('now', Math.abs(x) < 0.2); });
        if (gone < PASSES.length && t >= PASSES[gone]) tick(gone++);
        if (t > PASSES[PASSES.length - 1] + 230 * k) end(0);
        await sleep(8);
      }
    })();
  });
}
/** DASH's: as many as she can get through before the flap comes down. `on` hears each one. */
export async function post(spot: Spot, slack: number, on: (n: number) => void): Promise<number> {
  const k = ease() * slack, e = el('flap', '<div><i></i></div><b>0</b><span>AS MANY AS YOU CAN</span>'), bar = e.querySelector<HTMLElement>('i')!, num = e.querySelector('b')!;
  let n = 0, t0 = 0;
  const [x, y] = spot(), off = tapped((up) => { if (up) return; if (!t0) t0 = performance.now(); n++; num.textContent = `${n}`; e.className = `flap p${posted(n, k)}`; on(n); }), wait = performance.now() + 1700;
  e.style.left = `${x}px`; e.style.top = `${y}px`;
  // (It doesn't start coming down till you've posted one)
  while (t0 ? performance.now() - t0 < FLAP : performance.now() < wait) { bar.style.transform = `scaleX(${t0 ? 1 - (performance.now() - t0) / FLAP : 1})`; await sleep(8); }
  off();
  const well = posted(n, k);
  e.classList.add(well > 2 ? 'great' : 'done'); setTimeout(() => e.remove(), 280);
  return well;
}
/** STILE's: they come along in a line, and you let through the ones who've got a ticket. `on` hears how each of them went. */
export async function line(spot: Spot, slack: number, on: (i: number, ok: boolean, let_: boolean) => void): Promise<number> {
  const k = ease() * slack, who = LINES[Math.floor(Math.random() * LINES.length)], e = el('line', `<div><b></b>${who.map((w) => `<u class="${w ? 'has' : 'not'}"><i>${w ? '✓' : '✗'}</i></u>`).join('')}</div><span>TICKETS ONLY</span>`), us = [...e.querySelectorAll('u')];
  const [x, y] = spot(), did: (boolean | undefined)[] = [], t0 = performance.now();
  e.style.left = `${x}px`; e.style.top = `${y}px`;
  const mark = (i: number, through: boolean) => { const ok = through === !!who[i]; did[i] = ok; us[i].classList.add(through ? 'in' : 'by', ok ? 'ok' : 'bad'); on(i, ok, through); };
  const off = tapped((up) => { if (up) return; const i = atGate(performance.now() - t0, k); if (i >= 0 && did[i] === undefined) mark(i, true); });
  for (let done = false; !done;) {
    const t = performance.now() - t0;
    us.forEach((u, i) => { u.style.transform = `translateX(${((COMING[i] - t) / 1000) * 6.4}em)`; if (did[i] === undefined && t > COMING[i] + Math.min(195, 135 * k)) mark(i, false); });
    done = t > COMING[COMING.length - 1] + 220;
    await sleep(8);
  }
  off();
  const well = admitted(did.filter((d) => !d).length);
  e.classList.add(well > 2 ? 'great' : 'done'); setTimeout(() => e.remove(), 280);
  return well;
}
/** TOCK's: it comes, and hangs on a minute, and then it comes. */
export async function late(spots: readonly Spot[], slack: number, bong: () => void): Promise<number> {
  const k = ease() * slack, t0 = performance.now(), hang = HANGS[Math.floor(Math.random() * HANGS.length)], land = t0 + COMES + hang + REST, r = new Rings(spots, t0 + COMES, COMES, '...');
  let got: number | null = null;
  const off = tapped((up) => { if (!up && got === null && performance.now() > t0 + 150) got = held(performance.now() - land, k); });
  r.part(t0 + COMES, COMES, 1, 0.5, '...');
  await till(t0 + COMES); r.part(Infinity, 1, 0.5, 0.5, 'HANG ON...');
  while (got === null && performance.now() < land - REST) await sleep(8);
  if (got === null) { bong(); r.part(land, REST, 0.5, 0, 'NOW'); }
  while (got === null && performance.now() < land + 280 * k) await sleep(8);
  off(); const n = got ?? 0;
  r.end(n > 2 ? 'great' : n ? 'good' : 'bad');
  return n;
}
