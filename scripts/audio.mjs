// Makes the music and the noises (ElevenLabs), and gets them ready for the game.
//
//   npm run audio                  what's missing
//   npm run audio -- wood push     just these, again (it costs credits). `lost` is two things: say music_lost or sfx_lost
//   npm run audio -- --ready       no making: only trims, loops and levels what's in .audio/ again
//
// What comes back is kept in .audio/ (not in git); what the game plays goes in public/audio/. Needs ffmpeg.
// The key's ELEVENLABS_API_KEY, or ~/.elevenlabs_api_key, like the other games. It's never written down or printed.
import { execFile } from 'node:child_process';
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { homedir } from 'node:os';
import { fileURLToPath } from 'node:url';
import { promisify } from 'node:util';

const sh = promisify(execFile), root = fileURLToPath(new URL('..', import.meta.url)), RAW = `${root}.audio/`, OUT = `${root}public/audio/`;
const to = (f) => `${f.startsWith('voice_') ? `${root}spare/voices/` : OUT}${f}.mp3`;

const STYLE = 'Instrumental soundtrack for a classic late-1990s Japanese role-playing game, remastered: live strings, woodwind, acoustic guitar and brass with a touch of warm 16-bit synth. Strong singable melody. Steady tempo throughout, starts straight away with no intro, no fade out, loops. No vocals';
/** [what it's like, how many seconds] */
const MUSIC = {
  title: ['Title screen theme. Noble, wistful and hopeful, a memorable main melody on solo horn and strings over rolling harp, the start of a long journey at sunset, moderate tempo', 75],
  halfway: ['Small home-town theme. Cosy, gentle and a little funny, a village by a river at golden hour, acoustic guitar, recorder, accordion and pizzicato strings, unhurried walking pace', 70],
  wood: ['Deep forest at night theme. Mysterious and beautiful, glowing mushrooms and mist, marimba and harp ostinato, low flute melody, soft hand drums, minor key', 70],
  sea: ['Off-season seaside town theme. Breezy and slightly melancholy, a waltz for accordion, clarinet and plucked strings, gulls and grey waves', 70],
  cliff: ['Windswept cliff road adventure theme. Urgent and brave, galloping strings and snare, heroic brass and tin whistle melody, storm coming in, fast', 70],
  station: ['Snowbound railway station theme. Quiet, cold and sparkling, celesta, glockenspiel and soft piano over held strings, waiting for a train that is late, slow', 70],
  works: ['Inside a giant clock theme. Mischievous and mechanical, ticking percussion in strict time, bassoon and pizzicato strings, clockwork bells, building brass, medium tempo', 70],
  back: ['An endless blank white place theme. Lonely, eerie and tender, sparse piano, bowed glass, distant strings, wide open emptiness, very slow', 75],
  battle: ['Random encounter battle theme. Fast, catchy and exciting, driving strings and slap bass, bright trumpet lead melody, energetic drum kit, heroic and fun', 70],
  boss: ['Boss battle theme. Relentless and dramatic, minor key, pounding timpani and drum kit, aggressive low brass, racing violins, electric guitar and pipe organ stabs, very fast', 80],
  finalboss: ['Final battle theme. Emotional and epic rather than evil, a sad childlike music-box melody swept up into full orchestra, piano, rock drums and soaring strings, fast, heartbreaking and determined', 100],
  tender: ['Tender story scene theme. Bittersweet and kind, solo piano with warm strings and a little music box, friends talking quietly by a fire, slow', 80],
  nearly: ['Tiny mill hamlet in the woods theme. Warm, sleepy and sweet, a lullaby waltz for clarinet, soft accordion, plucked mandolin and hammered dulcimer, slow turning like a water wheel', 70],
  ruin: ['Ancient overgrown stone gate theme. Solemn, patient and grand, slow steady march of low strings and timpani, a lone oboe melody, distant choir-like synth pads, nine hundred years of waiting, minor key', 70],
  farend: ['The far end theme. A gentle, faded, homely tune somebody hums to themselves on their own: soft upright piano with felt on the hammers, a lone whistle, pencil-scratch percussion, a little musical box, warm quiet strings coming in late, kind and polite and very lonely, slow walking pace', 75],
  muzak: ['Waiting room hold music theme. Soft easy-listening bossa nova lift music, nylon guitar, vibraphone, brushed drums, flute and a slightly wobbly electric organ, polite and pleasant and going on a bit too long, with something sad underneath it', 70],
  lost: ['Vast quiet lost property warehouse theme. Dusty and tender, a little comic, music box, muted celeste, bowed saw, creaking wooden percussion, slow pizzicato cello waltz, a tune that keeps forgetting its last note and finding it again', 70],
  post: ['Enormous old-fashioned post office sorting room theme. Brisk, busy and slightly out of breath, xylophone and typewriter percussion, scurrying clarinet and pizzicato strings, bicycle bell, jaunty brass, quick tempo', 70],
  // Later on, everywhere's got its own
  battle2: ['Second random encounter battle theme for the middle of the adventure. Quick, clever and off-kilter, plucked strings and typewriter percussion, slinky clarinet and violin lead melody trading phrases, walking bass, brushed then driving drums, playful but dangerous', 70],
  battle3: ['Third random encounter battle theme for the last part of the adventure. Determined, bold and bittersweet, full orchestra with rock drums, galloping cellos, big heroic horn and violin melody, a glimmer of piano, fast', 70],
  boss2: ['Late-game boss battle theme. Grand, menacing and slightly absurd, a pompous minor-key march that keeps breaking into a gallop, church organ, brass, xylophone, choir-like synth pads, thundering drums, very fast', 80],
  rare: ['Rare lucky monster encounter theme. Cheeky, sparkling and in a hurry, a race against the clock, ragtime piano, glockenspiel, slap bass, hand claps and a whistled melody, major key, very fast', 45],
  snug: ['Cosy inn and tea room theme. Warm, homely and drowsy, upright piano, soft clarinet and a ticking clock, rain on the window, a pot of tea, slow gentle swing', 60],
  caves: ['Sea caves theme. Dripping, echoing and curious, kalimba and plucked harp with long reverb, low cello, a far-off whale-like horn, water in the dark, slow and mysterious with a hopeful melody', 70],
  desk: ['A giant artist desk theme. Curious, whimsical and full of possibility, everything is enormous and you are tiny, celesta, pizzicato strings, pencil-tap percussion, a hopeful oboe melody, light on its feet, medium tempo', 70],
  dead: ['Dead letter office theme. Letters that never got there. Hushed, dusty and moving, a slow tango for solo violin, muted accordion and soft piano, paper rustle percussion, longing', 70],
  stacks: ['Endless shelves of lost things at night theme. Creeping, deep and curious, low bass clarinet, vibraphone, distant bells, slow ticking shaker, a small brave melody that gets a little further each time, minor key', 70],
  windows: ['A huge hall of counters where every window is closed theme. Bureaucratic, comic and relentless, stamping percussion, bassoon and tuba oom-pah, xylophone, a stiff little march that never arrives, medium tempo', 70],
  corner: ['The last corner before the end theme. Still, brave and full of love, solo piano and warm strings, a simple rising melody remembered from the beginning of a long journey, harp, soft horn joining in, slow, building gently', 80],
  ending: ['Ending credits theme. Joyful, warm and tearful, the whole journey remembered, acoustic guitar and flute growing into full orchestra with a big singing melody, medium tempo', 100],
  won: ['Victory theme after a battle. Begins at once with a short bright triumphant brass fanfare, then settles into a bouncy, cheerful, swaggering little groove with trumpet and strings', 24],
};
/** Short tunes, played once. */
const JINGLES = {
  rest: ['A very short lullaby jingle for sleeping at an inn in a classic Japanese role-playing game: gentle harp, celesta and flute, one little phrase, resolving peacefully. Instrumental, ends cleanly', 6],
  lost: ['A very short game over jingle for a classic Japanese role-playing game: solo oboe and soft low strings, one falling sad phrase, resolving quietly. Instrumental, ends cleanly', 8],
  clear: ['A very short important-item fanfare for a classic Japanese role-playing game: bright brass, bells and strings, rising to one triumphant held chord. Instrumental, ends cleanly', 4],
};
const FX = 'Sound effect from a classic 1990s Japanese role-playing game, polished, clean, punchy, no music, no voice';
const NOISES = {
  hurt: ['a hero takes a heavy body blow, deep low punchy thud with a gritty crunch, loud', 0.6], rpgHit: ['weapon hit landing on a monster, crisp smack', 0.5], weakHit: ['critical hit on a monster, huge crunchy slash and impact with sparkle', 0.8],
  rpgSpell: ['magic being cast, rising shimmering swirl', 1], shoot: ['small arm cannon shot, tight punchy energy pop', 0.5], chargeShot: ['large energy cannon releasing a charged beam, deep boom and sizzle', 1.1], zap: ['lightning spell strike, sharp electric crack', 0.7],
  flame: ['fire spell, roaring burst of flame', 1], freeze: ['ice spell, crystals forming and shattering, glassy', 1], quake: ['earth spell, deep ground slam and rumbling rocks', 1.2], explode: ['big explosion, deep boom with debris', 1.3],
  enemyDie: ['defeated monster dissolving away, soft airy disintegrating shimmer falling in pitch', 0.9], die: ['party member falls in battle, low thump and descending sad tone', 1], pickup: ['small item found, quick bright two-note sparkle', 0.6], door: ['heavy wooden door opening and closing, clunk', 0.8],
  checkpoint: ['healing spell, warm rising chime with sparkles', 1.1], whoosh: ['quick swing through the air, light swoosh', 0.5], deflect: ['sword blocked by a metal shield, short bright clang', 0.5],
  pip_chirp: ['tiny cute robot chirp, one short round electronic bwee', 0.5], pip_trill: ['tiny cute robot happy trill, a quick rising run of three electronic chirps', 0.8], powerUp: ['power gathering, quick rising energy charge', 0.9], powerDown: ['power draining away, falling tone winding down', 1],
  punch: ['heavy hammer blow on metal, solid clank with a deep thump', 0.5], glitch: ['reality tearing for a moment, short distorted digital swirl', 0.9], crumble: ['stone guard breaking apart, sharp crack then rubble', 0.8], bell: ['single clear brass bell strike, short ring', 1.2],
  splash: ['water spell, one big splash', 0.8], wind: ['gust of freezing wind sweeping past', 1.3], laser: ['sweeping bright laser beam', 0.7],
  pip_hurt: ['tiny cute robot yelps, one short falling electronic squeak', 0.5], pip_down: ['tiny cute robot running down, a sad falling electronic whistle that fizzles out', 1], pip_win: ['tiny cute robot very happy, bouncing string of quick high electronic chirps, bwee bwee bwee', 1.1], pip_big: ['tiny cute robot winding up, a long rising electronic bweeeee', 0.9],
  push: ['huge perfect parry, loud heavy ringing sword clash with a powerful bass impact and a long bright metallic shimmer', 1], dodge: ['quick nimble sidestep, soft airy swish and a light foot tap', 0.5], perfect: ['perfect timing chime, one bright high sparkling ding', 0.6],
};

/** What people say. (NOT IN THE GAME JUST NOW: they go in spare/voices.) ULTRAGUY doesn't. (PIP's are noises, up there.) A voice, what's done to it after, and the lines: `go` for having a go, `big` for a
 *  big one, `push` for pushing in, `hurt`, `down` and `win`. Foes get the one, for turning up. In [brackets] is how, not what. */
const deep = (k, also = '') => `asetrate=${Math.round(44100 * k)},aresample=44100${also && `,${also}`}`;
const TALK = {
  rivet: { id: 'pFZP5JQG7iQjIQuC4Bku', go1: '[cheerful] There we go, love!', go2: '[firm] Hold still!', go3: '[cheerful] Righty-ho!', big: '[shouting] Mind your heads!', push: '[cheeky] After me, love!', hurt1: '[winded] Oof!', hurt2: '[cross] Ooh, you beggar!', down: '[tired] I’ll just... sit down.', win: '[pleased] That’s that sorted!' },
  tock: { id: 'JBFqnCBsd6RMkjVDRZzb', go1: '[hesitant] Is it... me?', go2: '[hesitant] Ah... now!', go3: '[gentle] Just a... tick.', big: '[brave] It’s... TIME!', push: '[astonished] I was on time!', hurt1: '[startled] Oh!', hurt2: '[mild] Ow... eventually.', down: '[faint] I’ll catch... you up.', win: '[puzzled] Did we... win?' },
  dash: { id: 'ThT5KcBeYPX3keUQqHPh', fx: 'atempo=1.18', go1: '[excited, very fast] Got it, got it!', go2: '[shouting] Coming through!', go3: '[excited, very fast] Quick quick quick!', big: '[shouting] Special delivery!', push: '[teasing] Too slow!', hurt1: '[startled] Ow! Ow!', hurt2: '[indignant] Hey!', down: '[out of breath] Can’t... stop...', win: '[excited] Done! Next!' },
  cull: { id: 'onwK4e9ZLuTAKqWW03F9', fx: deep(0.84, 'atempo=1.12,chorus=0.7:0.8:22|31:0.45|0.35:0.3|0.4:1.6|2.1'), go1: '[flat] Deleted.', go2: '[flat] This will not take long.', go3: '[flat] Stand there.', big: '[booming] All of it. Gone.', push: '[flat] No.', hurt1: '[flat, offended] Rude.', hurt2: '[flat] I felt that.', down: '[flat] I am. Fine.', win: '[quietly satisfied] Tidy.' },
  stile: { id: 'CYw3kZ02Hs0563khs1Fj', fx: deep(1.07), go1: '[delighted] After me!', go2: '[delighted] Round we go!', go3: '[polite, bright] Excuse me!', big: '[shouting, delighted] Everybody through!', push: '[bright] Mind the doors!', hurt1: '[startled] Ooh!', hurt2: '[jolly] Steady on!', down: '[faint, kind] After... you.', win: '[delighted] Lovely to meet you!' },
  tout: { id: 'CYw3kZ02Hs0563khs1Fj', fx: deep(0.9), hello: '[street seller] Tickets! Get your tickets!' }, headtout: { id: 'CYw3kZ02Hs0563khs1Fj', fx: deep(0.8), hello: '[gruff] There’s a queue, sunshine.' },
  turnstile: { id: 'JBFqnCBsd6RMkjVDRZzb', fx: deep(0.68, 'aecho=0.8:0.6:60:0.3'), hello: '[booming, slow] Take. A ticket.' }, firstcome: { id: 'onwK4e9ZLuTAKqWW03F9', hello: '[haughty] I think you’ll find I was first.' },
  operator: { id: 'Xb7hH8MSUJpSbSDYk0k2', fx: 'highpass=f=420,lowpass=f=3000', hello: '[telephone operator] Trying to connect you.' }, tick: { id: 'JBFqnCBsd6RMkjVDRZzb', fx: deep(1.12), hello: '[sharp] You’re late!' },
  redpen: { id: 'Xb7hH8MSUJpSbSDYk0k2', hello: '[strict teacher] See me.' }, audit: { id: 'onwK4e9ZLuTAKqWW03F9', fx: deep(0.78), hello: '[cold] There is. A discrepancy.' },
  jobsworth: { id: 'CYw3kZ02Hs0563khs1Fj', hello: '[bored] This window’s closed.' }, board: { id: 'Xb7hH8MSUJpSbSDYk0k2', fx: 'highpass=f=350,lowpass=f=3600,aecho=0.8:0.7:120|230:0.35|0.2', hello: '[station announcer] Now serving. Nobody.' },
  guy: { id: 'IKne3meq5aSn9XLyUdCD', hello: '[quiet, determined] My go.' },
};
/** The ones you hear all day: a soft knock on a wooden bar, worked out here instead of asked for, so there's nothing sharp in it.
 *  [Hz, when it starts (s), how loud, how long it rings (s)] */
const KNOCKS = { move: [[349, 0, 0.5, 0.03]], select: [[349, 0, 0.5, 0.045], [523, 0.055, 0.5, 0.07]], undo: [[349, 0, 0.45, 0.04], [262, 0.055, 0.5, 0.06]] };
function wave(long, at) {
  const R = 44100, n = Math.round(R * long), wav = Buffer.alloc(44 + n * 2);
  wav.write('RIFF', 0); wav.writeUInt32LE(36 + n * 2, 4); wav.write('WAVEfmt ', 8); wav.writeUInt32LE(16, 16); wav.writeUInt16LE(1, 20); wav.writeUInt16LE(1, 22); wav.writeUInt32LE(R, 24); wav.writeUInt32LE(R * 2, 28); wav.writeUInt16LE(2, 32); wav.writeUInt16LE(16, 34); wav.write('data', 36); wav.writeUInt32LE(n * 2, 40);
  for (let i = 0; i < n; i++) wav.writeInt16LE(Math.round(Math.max(-1, Math.min(1, at(i / R))) * 32000), 44 + i * 2);
  return wav;
}
function knock(notes) {
  return wave(Math.max(...notes.map(([, t, , d]) => t + d * 6)) + 0.02, (now) => {
    let v = 0;
    for (const [hz, at, k, d] of notes) { const t = now - at; if (t < 0) continue; const up = t < 0.006 ? 0.5 - 0.5 * Math.cos((t / 0.006) * Math.PI) : 1; v += up * k * (Math.sin(6.2832 * hz * t) * Math.exp(-t / d) + 0.12 * Math.sin(6.2832 * hz * 3 * t) * Math.exp(-t / (d * 0.3))); }
    return v;
  });
}
/** A fight starting, timed to the screen in `battle()` (main.ts): a struck note on the flash, a swirl winding up with the picture, and a boom as it goes white.
 *  Everything in it slides. Anything that starts and stops quickly crackles, and the last one sounded like somebody eating an apple. */
function encounter() {
  const FLASH = 0.13, WHITE = 0.85, R = 44100, tau = 2 * Math.PI, turn = [0, 0, 0, 0, 0, 0], soft = (x) => x * x * (3 - 2 * x);
  let seed = 7, low = 0, band = 0, low2 = 0, band2 = 0, boom = 0;
  const hiss = () => (seed = (seed * 16807) % 2147483647) / 1073741823.5 - 1;
  return wave(1.6, (t) => {
    const k = Math.min(1, Math.max(0, (t - FLASH) / (WHITE - FLASH))), up = t < WHITE ? soft(k) : Math.exp(-(t - WHITE) / 0.07), come = Math.min(1, t / 0.008);
    // The wind of it: hiss through a gap that climbs, and goes round faster as it does
    const round = Math.sin(tau * (3 * k + 5 * k * k)), hz = 320 * 2 ** (3.1 * k * k + 0.45 * round * (1 - k * 0.5)), f = 2 * Math.sin((Math.PI * hz) / R);
    low += f * band; band += f * (hiss() - low - 0.32 * band); low2 += f * band2; band2 += f * (band * 0.32 - low2 - 0.4 * band2);
    // Fifths and octaves, sliding up two octaves, a hair out of tune with each other
    let tones = 0;
    [1, 1.006, 1.5, 1.507, 2, 2.991].forEach((r, i) => { turn[i] += (tau * 110 * r * 2 ** (2 * k * k)) / R; tones += (Math.sin(turn[i]) + 0.35 * Math.sin(2 * turn[i]) + 0.14 * Math.sin(3 * turn[i])) / (1 + i * 0.35); });
    // The struck note: low brass, gone nearly as soon as it's there
    let hit = 0;
    for (const [note, loud] of [[110, 1], [164.8, 0.7], [220, 0.6]]) for (let h = 1; h < 6; h++) hit += (loud / h) * Math.sin(tau * note * h * t) * Math.exp(-t * (7 + h * 3));
    // And the boom
    const b = t - WHITE; let thud = 0;
    if (b > 0) { boom += (tau * (46 + 60 * Math.exp(-b / 0.06))) / R; thud = Math.sin(boom) * Math.min(1, b / 0.006) * Math.exp(-b / 0.2); }
    const end = Math.min(1, (1.6 - t) / 0.2), v = come * hit * 0.3 + up * (1 + 0.25 * round) * (band2 * 1.5 + tones * 0.12) + thud * 0.85;
    return Math.tanh(v * 1.1) * 0.8 * end;
  });
}

const args = process.argv.slice(2), only = args.filter((a) => !a.startsWith('--')), ready = args.includes('--ready');
const file = `${homedir()}/.elevenlabs_api_key`, key = process.env.ELEVENLABS_API_KEY || (existsSync(file) ? readFileSync(file, 'utf8').trim() : '');
if (!key && !ready && !only.every((n) => n in KNOCKS || n === 'encounter')) { console.error('Set ELEVENLABS_API_KEY, or put it in ~/.elevenlabs_api_key.'); process.exit(1); }
mkdirSync(RAW, { recursive: true }); mkdirSync(OUT, { recursive: true });

async function post(path, body) {
  for (let go = 0; ; go++) {
    const r = await fetch(`https://api.elevenlabs.io/v1${path}`, { method: 'POST', headers: { 'xi-api-key': key, 'Content-Type': 'application/json' }, body: JSON.stringify(body) });
    if (r.ok) return Buffer.from(await r.arrayBuffer());
    const why = (await r.text()).slice(0, 300);
    if ((r.status !== 429 && r.status < 500) || go > 4) throw new Error(`${r.status} ${why}`);
    await new Promise((f) => setTimeout(f, 3000 * (go + 1)));
  }
}
const ff = (...a) => sh('ffmpeg', ['-hide_banner', '-nostdin', '-y', ...a], { maxBuffer: 1e8 });
const secs = async (f) => +(await sh('ffprobe', ['-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', f])).stdout;
/** Quiet off both ends. */
const trim = (db) => `silenceremove=start_periods=1:start_threshold=${db}dB,areverse,silenceremove=start_periods=1:start_threshold=${db}dB,areverse`;
/** Loops: the last bit's folded over the first bit, so going round again is just carrying on. */
async function loop(raw, out) {
  const t = `${raw}.wav`, X = 2.5;
  await ff('-i', raw, '-af', trim(-38), t);
  const n = await secs(t);
  await ff('-i', t, '-filter_complex', `[0]asplit=3[a][b][c];[a]atrim=${n - X}:${n},asetpts=N/SR/TB[tail];[b]atrim=0:${X},asetpts=N/SR/TB[head];[c]atrim=${X}:${n - X},asetpts=N/SR/TB[mid];[tail][head]acrossfade=d=${X - 0.01}:c1=qsin:c2=qsin[join];[join][mid]concat=n=2:v=0:a=1,loudnorm=I=-16:TP=-1.5:LRA=11,aresample=44100`, '-b:a', '128k', out);
}
/** (One came back with nothing on it once, and it was a good while before anybody noticed) */
async function heard(f) { const [, top] = /max_volume: (-?[\d.]+)/.exec((await ff('-i', f, '-af', 'volumedetect', '-f', 'null', '-')).stderr) ?? [0, -99]; if (+top < -30) throw new Error(`there’s nothing on it (${top} dB). Have another go`); }
const once = (raw, out, i) => ff('-i', raw, '-af', `${trim(-45)},loudnorm=I=${i}:TP=-1.5:LRA=11,aresample=44100,apad=pad_dur=0.02`, '-b:a', '96k', out);
/** Noises: too short for loudness, so by their peak, and starting the moment they're asked. */
async function noise(raw, out) {
  const t = `${raw}.wav`, peak = +/max_volume: (-?[\d.]+)/.exec((await ff('-i', raw, '-af', 'volumedetect', '-f', 'null', '-')).stderr)[1];
  // Levelled first, or a quiet one gets trimmed down to nothing
  await ff('-i', raw, '-af', `volume=${-3 - peak}dB,${trim(-44)}`, t);
  await ff('-i', t, '-af', `afade=t=out:st=${Math.max(0, (await secs(t)) - 0.05)}:d=0.05`, '-ac', '1', '-ar', '44100', '-b:a', '96k', out);
}

const jobs = [
  ...Object.entries(MUSIC).map(([n, [what, s]]) => ({ n, f: `music_${n}`, make: () => post('/music', { prompt: `${what}. ${STYLE}.`, music_length_ms: s * 1000, force_instrumental: true, model_id: 'music_v1' }), fix: n === 'won' ? (a, b) => once(a, b, -16) : loop })),
  ...Object.entries(JINGLES).map(([n, [what, s]]) => ({ n, f: `sfx_${n}`, make: () => post('/music', { prompt: what, music_length_ms: s * 1000, force_instrumental: true, model_id: 'music_v1' }), fix: (a, b) => once(a, b, -15) })),
  ...Object.entries(NOISES).map(([n, [what, s]]) => ({ n, f: `sfx_${n}`, make: () => post('/sound-generation', { text: `${what}. ${FX}`, duration_seconds: s, prompt_influence: 0.6 }), fix: noise })),
  ...Object.entries(TALK).flatMap(([who, { id, fx, ...lines }]) => Object.entries(lines).map(([k, text]) => ({ n: who, f: `voice_${who}_${k}`, make: () => post(`/text-to-speech/${id}?output_format=mp3_44100_128`, { text, model_id: 'eleven_v3' }), fix: (a, b) => ff('-i', a, '-af', `${trim(-42)}${fx ? `,${fx}` : ''},loudnorm=I=-16:TP=-1.5:LRA=11,aresample=44100,apad=pad_dur=0.03`, '-ac', '1', '-b:a', '80k', b) }))),
  ...Object.entries(KNOCKS).map(([n, notes]) => ({ n, f: `sfx_${n}`, make: () => knock(notes), fix: (a, b) => ff('-i', a, '-ac', '1', '-b:a', '96k', b) })),
  { n: 'encounter', f: 'sfx_encounter', make: encounter, fix: (a, b) => ff('-i', a, '-ac', '1', '-b:a', '96k', b) },
].filter((j) => (only.length ? only.includes(j.n) || only.includes(j.f) : ready || !existsSync(`${RAW}${j.f}.mp3`) || !existsSync(to(j.f))));
let bad = 0;
async function work() {
  for (let j; (j = jobs.shift()); ) {
    const raw = `${RAW}${j.f}.mp3`;
    try {
      if (!ready && (only.length || !existsSync(raw))) writeFileSync(raw, await j.make());
      await heard(raw);
      await j.fix(raw, to(j.f));
      console.log(`${j.f} ${(await secs(to(j.f))).toFixed(1)}s`);
    } catch (e) { bad++; console.log(`${j.f} FAILED ${String(e.message).slice(-400)}`); }
  }
}
await Promise.all([work(), work(), work()]);
if (bad) process.exitCode = 1;
