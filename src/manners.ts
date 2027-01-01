// What they're like when it isn't their go: a habit each, something they mutter, and how they take it when it isn't going well.
import * as THREE from 'three';
import type { Player } from './duets';
import type { FoeId } from './game/data';
import type { Fx } from './render/fx';
import type { Stuff } from './art/stuff';

/** `hop` twice; `shiver`; `stretch`; `look` behind them; `doze` off; `spin` right round; `lean` over; `puff` up; `stamp`; `sidle` along. */
export type Habit = 'hop' | 'shiver' | 'stretch' | 'look' | 'doze' | 'spin' | 'lean' | 'puff' | 'stamp' | 'sidle';
type Manner = readonly [habit: Habit, mutters: string, low: string, lost: string, drops?: Stuff];
export const MANNERS: Record<FoeId, Manner> = {
  bud: ['stretch', 'Any minute now.', 'But I’ve only just...', 'Was that Spring?'], mossback: ['doze', 'Zzz.', 'Oh. I’m up.', 'Where’s my rock?'], moth: ['spin', 'Is that a light?', 'I’m all creased.', 'Which way’s the lamp?', 'scrap'], stump: ['lean', 'I haven’t forgotten.', 'I’ll remember this.', 'What was it about?'], weevil: ['hop', 'The other one’s bigger.', 'I said LESSER.', 'I’m out of step!'], gnome: ['doze', 'I can wait.', 'I’m still fine.', '...I lost count.'], tout: ['look', 'Nice place. Lovely view.', 'Call it a fiver.', 'That was a real one!', 'ticket'],
  headtout: ['puff', 'I know a fella.', 'We can talk about this.', 'Who sold my place?', 'ticket'], grind: ['spin', 'Same again.', 'Is it five o’clock?', 'I’ve lost my rhythm.', 'cog'], firstcome: ['hop', 'I was here first.', 'I’m still first!', 'But I was FIRST.'], firstserved: ['stretch', 'I’ll have what’s going.', 'This isn’t what I ordered.', 'Who’s serving?'], turnstile: ['spin', 'Clunk.', 'Cl... unk.', 'Clunk? Clunk?', 'nut'], fingerpost: ['lean', 'It’s that way. Or that.', 'I’m pointing at the floor.', 'Where AM I?'],
  gull: ['hop', 'Is that a chip?', 'Keep the chip.', 'Chip? Chip?!', 'feather'], kiosk: ['shiver', 'Brr-brr. Brr-brr.', 'I’m being cut off!', 'Wrong number!'], eel: ['sidle', 'Hello? Who’s this?', 'You’re breaking up.', 'This isn’t my call.'], hermit: ['look', 'Is anybody there?', 'I’m not in.', 'Somebody’s moved my shell.'], limpet: ['shiver', 'Holding on.', 'Still holding on!', 'I LET GO!'], answerphone: ['puff', 'Beep.', 'You have NO new messages.', 'Please say that again.', 'note'], operator: ['look', 'Trying to connect you.', 'I’ll have to ring off.', 'I had it. I had it HERE.'], fret: ['puff', 'Is it me, or is it damp?', 'I’m thinning.', 'I can’t see me.', 'puff'],
  snowman: ['doze', 'I was told to stand here.', 'Is it warm?', 'Where was I stood?', 'flake'], case: ['shiver', 'Somebody’s coming back.', 'This side up!', 'Whose am I?'], cog: ['spin', 'Tick tick tick.', 'That’s my last tooth.', 'I don’t fit!', 'nut'], commuter: ['stamp', 'It’s always me.', 'I’ll get the next one.', 'That was my TRAIN.', 'paper'], cuckoo: ['hop', 'Is it on the hour?', 'Cuck... oo.', 'What time is it?!', 'feather'], tick: ['stamp', 'Early.', 'I’m NOT slow.', 'No! No, I was EARLY!'], leaves: ['spin', 'We do apologise.', 'We’re a bit trodden on.', 'Which line?', 'scrap'],
  idea: ['puff', 'What if—', 'It was only a thought.', 'It’s gone. What was I?', 'glint'], scribble: ['shiver', 'I’m meant to be a horse.', 'I’m coming undone.', 'Which end’s this?'], rubber: ['lean', 'I never make mistakes.', 'I’m wearing thin.', 'Oops.', 'scrap'], inkblot: ['puff', 'What do you see?', 'I’m drying up.', 'I’ve run.', 'drop'], redpen: ['stamp', 'See me.', 'Could do better.', 'That’s not in the margin!', 'cross'], stapler: ['hop', 'Ker-chunk.', 'I’m nearly out.', 'I’ve jammed.', 'nut'], backlog: ['lean', 'I’ll get to you.', 'I’m getting SHORTER?', 'I had these in order!', 'paper'], writersblock: ['stretch', 'Nothing’s coming.', 'Oh, I’ve had an idea.', 'What was my next line?', 'paper'], spiderplant: ['stretch', 'I only want watering.', 'I’m wilting.', 'Which leg’s that?'], next: ['look', 'Is it me?', 'It was nearly me.', 'I lost my place.'],
  circular: ['spin', 'You may already have won!', 'Final offer!', 'To the occupier?', 'paper'], donotbend: ['stretch', 'I’m perfectly flat.', 'I felt a crease.', 'I BENT.'], second: ['doze', 'I’ll get there.', 'Three to five days...', 'Is this first class?', 'envelope'], chainletter: ['shiver', 'Send me to ten friends.', 'You’ll be sorry.', 'Who broke it?', 'envelope'], temper: ['stamp', 'I’m FINE.', 'I AM CALM.', 'WHERE DID I PUT IT?', 'flame0'], brolly: ['spin', 'Has it stopped?', 'I’m inside out.', 'I was by the door.', 'drop'], oddglove: ['look', 'Have you seen the other?', 'I can’t feel my fingers.', 'Left? Right?'], hatstand: ['lean', 'Can I take your coat?', 'I’m not much of a hat.', 'Who are all these for?'], dots: ['hop', 'and so on', 'and so', 'and... and...'], dustsheet: ['puff', 'Ooooh.', 'I’m only covering a chair.', 'Who turned me round?', 'puff'], tidybow: ['stretch', 'And that’s that.', 'I’m fraying.', 'I’ve come undone.'],
  seal: ['stretch', 'It’s closed.', 'I’m cracking.', 'Who opened me?'], guy: ['look', 'Was it always like this?', 'You’re good at this.', 'Where was I going?'], fullstop: ['puff', '.', '...', '?'], ending: ['stretch', 'That’s about it, then.', 'And they all lived...', 'I’m not in the right place.'],
  seat: ['lean', 'Take a seat.', 'One of my legs is going.', 'Who’s sat here?'], blind: ['stretch', 'This position is closed.', 'I’m nearly up.', 'Am I open?'], velvet: ['sidle', 'This way, please.', 'I’m only a rope.', 'I’m in a knot.'], vending: ['shiver', 'Correct change only.', 'It’s stuck. It’s stuck!', 'You pressed WHAT?', 'nut'], bagforlife: ['puff', 'For LIFE.', 'I’ve got a hole.', 'I’m in the other bag.', 'scrap'], jobsworth: ['look', 'I don’t make the rules.', 'More than my job’s worth.', 'Who’s got my stamp?', 'paper'], board: ['lean', 'All those in favour.', 'We’ll need an extension.', 'That wasn’t minuted!', 'paper'], audit: ['stamp', 'That doesn’t add up.', 'I’m in the red.', 'Carry the... carry the...', 'paper'], franker: ['stamp', 'Thunk.', 'Out of ink...', 'That’s been sent TWICE.', 'envelope'], bigmarrow: ['puff', 'First prize.', 'I’ve gone soft.', 'I’ve rolled.'], gotaway: ['sidle', 'I was THIS big.', 'Not again!', 'Which way’s out?', 'drop'], revolving: ['spin', 'After you.', 'Mind... your... step.', 'In? Or out?'],
  fluff: ['hop', 'achoo.', 'I’m only little.', 'Whose pocket’s this?', 'puff'], coin: ['spin', 'Heads.', 'I’m short.', 'Tails?!', 'nut'], remote: ['look', 'I was here all along.', 'It’s the batteries.', 'What’s on?'], hoover: ['puff', 'Vrrr.', 'I’m full.', 'Who’s had my plug?', 'puff'], badpenny: ['spin', 'I always turn up.', 'I’ll be back.', 'I don’t usually get LOST.'], bluemoon: ['lean', 'I don’t do this often.', 'I’m on the wane.', 'What month is it?', 'glint'], leapday: ['hop', 'Only the once.', 'See you in four years.', 'Is it March?!', 'paper'], biscuit: ['shiver', 'Go on. Nobody’s looking.', 'I’m all crumbs.', 'Who moved the plate?', 'chip'], othersock: ['sidle', 'Where’ve YOU been?', 'I’ve a hole in me.', 'I was in the DRAWER.'], emptytill: ['shiver', 'It’s open!', 'Please pay elsewhere.', 'Unexpected item.', 'ticket'],
};
/** How long each of them goes on for. */
const LONG: Record<Habit, number> = { hop: 0.75, shiver: 0.7, stretch: 1.5, look: 1.5, doze: 2.8, spin: 0.9, lean: 1.5, puff: 1.5, stamp: 0.9, sidle: 1.7 };

export interface Foe extends Player { /** How much there is left of it, nought to one. */ left: number; lost: boolean; fly: boolean }
export interface Mind { wait: number; at: number; low: boolean; lost: boolean; drip: number; stars: THREE.Mesh[]; quiet: boolean }
export const mind = (i = 0): Mind => ({ wait: 1.2 + i * 1.7 + Math.random() * 3, at: -1, low: false, lost: false, drip: 0, stars: [], quiet: true });
/** When it's nearly had it. */
export const LOW = 0.25;

/** `calm`: nobody's in the middle of anything. `says`: a bubble, over its head. */
export function minding(a: Foe, m: Mind, dt: number, t: number, calm: boolean, fx: Fx, says: (text: string, ms: number) => void): void {
  const o = a.s.hold, [habit, mutters, low, lost, drops] = MANNERS[a.u.key as FoeId] ?? ['look', '', '', ''], top = a.s.pos.clone().add(new THREE.Vector3(0, a.s.height + a.s.mesh.position.y, 0.3)), wide = Math.abs(a.s.mesh.scale.x);
  let x = 0, y = 0, turn = 0, sx = 1, sy = 1;
  // It's just dawned on it
  const worse = a.left <= LOW;
  if (worse && !m.low && calm) { m.low = true; m.at = -1; m.wait = 2.5; if (!a.lost) { says(low, 1700); m.drip = 0; } } else if (!worse) m.low = false;
  if (a.lost && !m.lost) { m.lost = true; m.at = -1; says(lost, 1900); } else if (!a.lost && m.lost) { m.lost = false; for (const s of m.stars) s.removeFromParent(); m.stars = []; if (calm) says('!', 600); }

  if (a.lost) {
    // Going round and round, a bit after everything else has stopped
    if (!m.stars.length) for (let i = 0; i < 4; i++) m.stars.push(fx.prop('glint', '#ffe070', 0.85));
    m.stars.forEach((s, i) => { const w = t * 3.4 + (i / m.stars.length) * Math.PI * 2; s.position.set(top.x + Math.cos(w) * Math.max(0.45, wide * 0.3), top.y - 0.12 + Math.sin(w) * 0.1, top.z + Math.sin(w) * 0.3); s.rotation.z = t * 2 + i; });
    x = Math.sin(t * 2.1) * 0.07; turn = Math.sin(t * 2.1 + 0.6) * 0.05;
  } else if (worse) {
    // Out of breath
    const w = Math.sin(t * 7.5 + a.home.x); sy = 0.95 + w * 0.022; sx = 1.02 - w * 0.012; turn = 0.035;
    if (calm && (m.drip -= dt) < 0) { m.drip = 0.75 + Math.random() * 0.6; const s = Math.random() < 0.5 ? -1 : 1; fx.thing('drop', top.clone().add(new THREE.Vector3(s * wide * 0.2, -a.s.height * 0.18, 0.2)), { v: new THREE.Vector3(s * 1.2, 1.8, 0), g: 8, life: 0.55, size: 0.42, tint: '#b0e4ff', turn: -s * 0.5 }); }
  } else if (calm) {
    if (m.at < 0 && (m.wait -= dt) < 0) { m.at = 0; if (!m.quiet && mutters && Math.random() < 0.22) says(mutters, 1900); m.quiet = false; if (drops && Math.random() < 0.6) fx.thing(drops, top.clone().add(new THREE.Vector3(wide * 0.2, -a.s.height * 0.3, 0.2)), { v: new THREE.Vector3(0.8 + Math.random() * 0.6, 1.9, 0.2), g: 5, spin: 4, life: 1.3, size: 0.6, lands: true, fade: 0.3 }); }
  } else if (m.at >= 0) m.at = -1;

  if (m.at >= 0) {
    const k = (m.at += dt) / LONG[habit], s = Math.sin(Math.min(1, k) * Math.PI), e = Math.min(1, Math.min(k, 1 - k) * 5);
    if (k >= 1) { m.at = -1; m.wait = 3 + Math.random() * 5.5; if (habit === 'stamp') fx.puff(a.home, '#e8dcc8', 2, 0.5); }
    else if (habit === 'hop') { y = Math.abs(Math.sin(k * Math.PI * 2)) * 0.26; sy = 1 + y * 0.25; }
    else if (habit === 'shiver') x = Math.sin(t * 55) * 0.035 * e;
    else if (habit === 'stretch') { sy = 1 + s * 0.1 - Math.max(0, 0.12 - k) * 0.6; sx = 1 - s * 0.05; }
    else if (habit === 'look') { const f = Math.max(-1, Math.min(1, Math.cos(k * Math.PI * 2) * 4)); sx = Math.abs(f) < 0.16 ? 0.16 * Math.sign(f || 1) : f; }
    else if (habit === 'doze') { const d = k < 0.82 ? Math.min(1, k * 1.5) : Math.max(0, 1 - (k - 0.82) * 14); sy = 1 - d * 0.11; turn = d * 0.06; if (k > 0.82) y = Math.sin((k - 0.82) * 17) * 0.14; }
    else if (habit === 'spin') { const f = Math.cos(k * Math.PI * 2); sx = Math.abs(f) < 0.12 ? 0.12 * Math.sign(f || 1) : f; y = s * 0.1; }
    else if (habit === 'lean') turn = Math.sin(k * Math.PI * 2) * 0.09 * e;
    else if (habit === 'puff') { sx = 1 + s * 0.08; sy = 1 + s * 0.07; }
    else if (habit === 'stamp') { y = Math.abs(Math.sin(k * Math.PI * 3)) * 0.13; sy = 1 - (y < 0.03 ? 0.05 : 0); }
    else { x = Math.sin(k * Math.PI * 2) * 0.28; y = Math.abs(Math.sin(k * Math.PI * 6)) * 0.05; }
  }
  o.position.set(x, Math.max(0, y), 0); o.rotation.z = turn; o.scale.set(sx, sy, 1);
}
/** Leave it how it was found. */
export function hushed(a: Player, m: Mind): void { for (const s of m.stars) s.removeFromParent(); m.stars = []; const o = a.s.hold; o.position.set(0, 0, 0); o.rotation.z = 0; o.scale.set(1, 1, 1); }
