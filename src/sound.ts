// Music that fades from one thing to the next, and noises. (scripts/audio.mjs made all of it.)
export type Tune = 'title' | 'halfway' | 'wood' | 'sea' | 'cliff' | 'station' | 'works' | 'back' | 'battle' | 'boss' | 'finalboss' | 'tender' | 'nearly' | 'ruin' | 'ending' | 'won' | 'post' | 'lost' | 'muzak' | 'farend' | 'battle2' | 'battle3' | 'boss2' | 'rare' | 'snug' | 'caves' | 'desk' | 'dead' | 'stacks' | 'windows' | 'corner';
const NOISES = ['move', 'select', 'undo', 'hurt', 'weakHit', 'rpgHit', 'rpgSpell', 'shoot', 'chargeShot', 'zap', 'flame', 'freeze', 'quake', 'explode', 'enemyDie', 'die', 'pickup', 'door', 'checkpoint', 'whoosh', 'deflect', 'pip_chirp', 'pip_trill', 'powerUp', 'powerDown', 'punch', 'clear', 'glitch', 'encounter', 'crumble', 'bell', 'splash', 'wind', 'laser', 'push', 'dodge', 'perfect', 'rest', 'lost', 'pip_hurt', 'pip_down', 'pip_win', 'pip_big'] as const;
export type Noise = (typeof NOISES)[number];
const url = (n: string) => `${import.meta.env.BASE_URL}audio/${n}.mp3`;
let ctx: AudioContext | null = null, music: GainNode, noises: GainNode;
export type Sort = 'music' | 'sfx';
const LOUD: Record<Sort, number> = { music: 0.5, sfx: 0.62 };
// (It used to be one switch for the both of them. If that was off, they both start off)
const was = (k: Sort): boolean => (localStorage.getItem(`ug-turns-${k}`) ?? localStorage.getItem('ug-turns-sound')) !== 'off';
const on: Record<Sort, boolean> = { music: was('music'), sfx: was('sfx') };
const bufs = new Map<string, Promise<AudioBuffer>>();
let now: { key: string; src: AudioBufferSourceNode; gain: GainNode } | null = null, want: { name: Tune; loop: boolean; still: boolean } | null = null;

const load = (n: string) => { let b = bufs.get(n); if (!b) { bufs.set(n, (b = fetch(url(n)).then((r) => r.arrayBuffer()).then((a) => ctx!.decodeAudioData(a)))); b.catch(() => bufs.delete(n)); } return b; };
/** Browsers want a press before there's any sound. */
function start(): void {
  if (ctx) { if (ctx.state !== 'running') void ctx.resume().catch(() => undefined); return; }
  // On an iPhone: play even with the ringer off, like any other game
  const s = (navigator as { audioSession?: { type: string } }).audioSession;
  if (s) s.type = 'playback';
  ctx = new AudioContext();
  music = ctx.createGain(); noises = ctx.createGain();
  music.gain.value = on.music ? LOUD.music : 0; noises.gain.value = on.sfx ? LOUD.sfx : 0;
  music.connect(ctx.destination); noises.connect(ctx.destination);
  if (want) { const w = want; want = null; play(w.name, w.loop, w.still); }
  // Ready before they're wanted: a clang's no good late
  for (const n of [...NOISES.map((x) => `sfx_${x}`), 'music_battle']) void load(n).catch(() => undefined);
}
// (A finger only counts once it's let go)
for (const e of ['keydown', 'pointerdown', 'pointerup', 'touchend', 'click'] as const) addEventListener(e, start, true);
// Nothing playing in your pocket
document.addEventListener('visibilitychange', () => { if (ctx) void (document.hidden ? ctx.suspend() : ctx.resume()).catch(() => undefined); });

/** `still`: somewhere that's stopped. The same tune, slow and a long way off, till it gets going again. */
export function play(name: Tune, loop = true, still = false): void {
  if (want?.name === name && want.still === still) return;
  const w = (want = { name, loop, still }), key = `${name}${still}`;
  if (!ctx) return;
  load(`music_${name}`).then((b) => {
    if (want !== w || now?.key === key) return;
    const t = ctx!.currentTime, src = ctx!.createBufferSource(), gain = ctx!.createGain();
    if (now) { now.gain.gain.setTargetAtTime(0, t, 0.18); now.src.stop(t + 1.2); }
    src.buffer = b; src.loop = loop; if (still) { const f = ctx!.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = 520; src.playbackRate.value = 0.84; src.connect(f).connect(gain).connect(music); } else src.connect(gain).connect(music);
    gain.gain.setValueAtTime(0, t); gain.gain.linearRampToValueAtTime(still ? 0.75 : 1, t + (still ? 1.5 : 0.25));
    src.start(); now = { key, src, gain };
  }).catch(() => undefined);
}
/** Nothing playing, till something is. */
export function hush(fade = 0.5): void { want = null; if (ctx && now) { now.gain.gain.setTargetAtTime(0, ctx.currentTime, fade / 3); now.src.stop(ctx.currentTime + fade * 2); now = null; } }
export function noise(n: Noise, rate = 1, vol = 1): void {
  if (!ctx) return;
  load(`sfx_${n}`).then((b) => { const s = ctx!.createBufferSource(), g = ctx!.createGain(); s.buffer = b; s.playbackRate.value = rate; g.gain.value = vol; s.connect(g).connect(noises); s.start(); }).catch(() => undefined);
}
// PIP says bwee, in fights. (Everybody else used to say something as well. What they said's in spare/voices, for another day)
export type Say = 'big' | 'push' | 'hurt' | 'down' | 'win';
const BWEE: Record<Say, Noise> = { big: 'pip_big', push: 'pip_trill', hurt: 'pip_hurt', down: 'pip_down', win: 'pip_win' };
let hushed = 0;
/** Not every time, unless it matters: it'd drive you up the wall. */
export function bwee(who: string, what: Say): void {
  if (!ctx || who !== 'pip' || ((what === 'hurt' || what === 'push') && (ctx.currentTime < hushed || Math.random() > 0.4))) return;
  hushed = ctx.currentTime + 1.5; noise(BWEE[what], 1, 1);
}
let last = 0;
/** Somebody talking: a soft round note every few letters, at their own pitch. (It comes up over a few thousandths of a second. Started flat out, it clicks.) */
export function blip(pitch: number): void {
  if (!ctx || !on.sfx || ctx.currentTime - last < 0.06) return;
  last = ctx.currentTime;
  const o = ctx.createOscillator(), g = ctx.createGain(), t = ctx.currentTime;
  o.type = 'sine'; o.frequency.value = Math.max(120, Math.min(430, 90 + pitch * 0.4)) * (0.95 + Math.random() * 0.1);
  g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(0.1, t + 0.008); g.gain.setTargetAtTime(0, t + 0.012, 0.018);
  o.connect(g).connect(noises); o.start(); o.stop(t + 0.12);
}
/** One or the other, on or off. */
export function toggleSound(k: Sort): void {
  on[k] = !on[k];
  localStorage.setItem(`ug-turns-${k}`, on[k] ? 'on' : 'off');
  if (ctx) ({ music, sfx: noises })[k].gain.value = on[k] ? LOUD[k] : 0;
}
export const soundOn = (k: Sort): boolean => on[k];
