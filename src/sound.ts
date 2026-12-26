// Music that fades from one thing to the next, and noises. (All of it's from the 2D game, for now.)
export type Tune = 'title' | 'shop' | 'canopy' | 'rpg' | 'finalboss' | 'jingle_victory' | 'memories' | 'glacier' | 'reef' | 'boss' | 'vault' | 'climb' | 'creator' | 'ending';
export type Noise = 'select' | 'hit' | 'hurt' | 'weakHit' | 'rpgHit' | 'rpgSpell' | 'shoot' | 'chargeShot' | 'zap' | 'flame' | 'freeze' | 'quake' | 'explode' | 'enemyDie' | 'die' | 'pickup' | 'door' | 'checkpoint' | 'whoosh' | 'deflect' | 'pip_chirp' | 'pip_trill' | 'powerUp' | 'powerDown' | 'punch' | 'clear' | 'glitch' | 'crumble' | 'bell' | 'thorn' | 'splash' | 'cyclone' | 'wind' | 'laser' | 'victory';
const url = (n: string) => `${import.meta.env.BASE_URL}audio/${n}.mp3`;
let ctx: AudioContext | null = null, music: GainNode, noises: GainNode;
let on = localStorage.getItem('ug-turns-sound') !== 'off';
const bufs = new Map<string, Promise<AudioBuffer>>();
let now: { name: Tune; src: AudioBufferSourceNode; gain: GainNode } | null = null, want: Tune | null = null;

const load = (n: string) => { let b = bufs.get(n); if (!b) bufs.set(n, (b = fetch(url(n)).then((r) => r.arrayBuffer()).then((a) => ctx!.decodeAudioData(a)))); return b; };
/** Browsers want a press before there's any sound. */
function start(): void {
  if (ctx) { if (ctx.state === 'suspended') void ctx.resume(); return; }
  ctx = new AudioContext();
  music = ctx.createGain(); noises = ctx.createGain();
  music.gain.value = on ? 0.34 : 0; noises.gain.value = on ? 0.5 : 0;
  music.connect(ctx.destination); noises.connect(ctx.destination);
  if (want) { const w = want; want = null; play(w); }
}
for (const e of ['keydown', 'pointerdown'] as const) addEventListener(e, start);

export function play(name: Tune, loop = true): void {
  if (want === name) return;
  want = name;
  if (!ctx) return;
  load(`music_${name}`).then((b) => {
    if (want !== name || now?.name === name) return;
    const t = ctx!.currentTime, src = ctx!.createBufferSource(), gain = ctx!.createGain();
    if (now) { now.gain.gain.setTargetAtTime(0, t, 0.18); now.src.stop(t + 1.2); }
    src.buffer = b; src.loop = loop; src.connect(gain).connect(music);
    gain.gain.setValueAtTime(0, t); gain.gain.linearRampToValueAtTime(1, t + 0.25);
    src.start(); now = { name, src, gain };
  }).catch(() => undefined);
}
/** Nothing playing, till something is. */
export function hush(fade = 0.5): void { want = null; if (ctx && now) { now.gain.gain.setTargetAtTime(0, ctx.currentTime, fade / 3); now.src.stop(ctx.currentTime + fade * 2); now = null; } }
export function noise(n: Noise, rate = 1, vol = 1): void {
  if (!ctx) return;
  load(`sfx_${n}`).then((b) => { const s = ctx!.createBufferSource(), g = ctx!.createGain(); s.buffer = b; s.playbackRate.value = rate; g.gain.value = vol; s.connect(g).connect(noises); s.start(); }).catch(() => undefined);
}
let last = 0;
/** Somebody talking: a blip a letter or so, at their own pitch. */
export function blip(pitch: number): void {
  if (!ctx || !on || ctx.currentTime - last < 0.05) return;
  last = ctx.currentTime;
  const o = ctx.createOscillator(), g = ctx.createGain(), t = ctx.currentTime;
  o.type = 'triangle'; o.frequency.value = pitch * (0.94 + Math.random() * 0.12);
  g.gain.setValueAtTime(0.09, t); g.gain.exponentialRampToValueAtTime(0.001, t + 0.05);
  o.connect(g).connect(noises); o.start(); o.stop(t + 0.06);
}
export function toggleSound(): boolean {
  on = !on;
  localStorage.setItem('ug-turns-sound', on ? 'on' : 'off');
  if (ctx) { music.gain.value = on ? 0.34 : 0; noises.gain.value = on ? 0.5 : 0; }
  return on;
}
export const soundOn = (): boolean => on;
