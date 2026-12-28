// Who's in it, what they can do, and what's in the way. Pure data: add a skill or a foe here and the battle knows it.

/** The kinds of hit. A foe that's weak to one gets shoved back in the queue by it. */
export const ELS = ['shot', 'clang', 'spark', 'fire', 'frost', 'cut'] as const;
export type El = (typeof ELS)[number];
export const EL_INFO: Record<El, { name: string; colour: string }> = {
  shot: { name: 'SHOT', colour: '#ffd27a' },
  clang: { name: 'CLANG', colour: '#c8d0e0' },
  spark: { name: 'SPARK', colour: '#ffee58' },
  fire: { name: 'FIRE', colour: '#ff7a3a' },
  frost: { name: 'FROST', colour: '#8ae0ff' },
  cut: { name: 'CUT', colour: '#ff9ad0' },
};

/** `party` is everybody on your side, up or down. */
export type Aim = 'foe' | 'foes' | 'ally' | 'allies' | 'party' | 'self' | 'fallen';
/** How a skill's acted out (src/battleScene.ts). */
export type Look = 'shot' | 'charge' | 'flame' | 'frost' | 'quake' | 'spanner' | 'turret' | 'oil' | 'heal' | 'zap' | 'storm' | 'barrier' | 'hurry' | 'snip' | 'crop' | 'delete' | 'look'
  | 'bump' | 'spores' | 'dust' | 'ticket' | 'axe' | 'arm' | 'revolve' | 'hold' | 'stamp' | 'toll' | 'rewind' | 'peck' | 'wave' | 'cord' | 'ring' | 'cold' | 'case' | 'scribble' | 'rub' | 'ink' | 'copy' | 'parcel';

export interface Skill {
  name: string;
  text: string;
  aim: Aim;
  look: Look;
  cost: number;
  /** Which stat it goes by. */
  by?: 'atk' | 'mag';
  el?: El;
  power?: number;
  /** How long till your next go, against an ordinary turn (1). */
  weight?: number;
  heal?: number;
  revive?: boolean;
  /** Shoves whoever it hits back in the queue, weak to it or not. */
  shove?: number;
  /** GOES for whoever it's on. */
  gives?: number;
  /** Whoever it's on goes next. */
  hurry?: boolean;
  /** Hits taken at half, this many of them. */
  barrier?: number;
  /** Turns of taking half as much again. */
  expose?: number;
  turret?: number;
  /** Shows what it's weak to. */
  scan?: boolean;
  /** Foes: how long it draws back before it comes at you (ms), where there's timing. */
  back?: number;
  /** Foes: more than one blow, and how long there is between each (ms). A press for every one. Mix them up, and it's harder. */
  beats?: readonly number[];
  /** THE FULL STOP: puts one over somebody, and then finishes them off. */
  dots?: boolean;
  seals?: boolean;
  /** Foes: spends a turn winding up to this. */
  winds?: string;
  /** Foes: it isn't playing fair. Has your go for you; jumbles the queue up, or turns it round; makes you forget what everything's called; or has
   *  your GOES off you. (Get out of the way of it, and it doesn't) */
  trick?: 'steals' | 'shuffles' | 'round' | 'hides' | 'takes';
  /** It takes two: who, and how far on you've got to be. It costs both of them, and the other one's next go is half a go later. */
  duo?: readonly [HeroId, HeroId];
  lv?: number;
}

const S = {
  // ULTRAGUY
  shoot: { name: 'FIGHT', text: 'A shot from the arm cannon.', aim: 'foe', look: 'shot', cost: 0, by: 'atk', el: 'shot', power: 1 },
  charge: { name: 'CHARGE SHOT', text: 'Hold it. Hold it. Now.', aim: 'foe', look: 'charge', cost: 4, by: 'atk', el: 'shot', power: 2, weight: 1.25 },
  flame: { name: 'FLAME BURST', text: "Magma's. Still warm.", aim: 'foe', look: 'flame', cost: 4, by: 'atk', el: 'fire', power: 1.7 },
  frost: { name: 'FROST SPIKE', text: "Frostline's. Shoves them back, weak to it or not.", aim: 'foe', look: 'frost', cost: 5, by: 'atk', el: 'frost', power: 1.4, shove: 1 },
  quake: { name: 'QUAKE WAVE', text: "Anvil's. Along the ground, and through everybody on it.", aim: 'foes', look: 'quake', cost: 8, by: 'atk', el: 'clang', power: 1.25, weight: 1.2 },
  ring: { name: 'SPARK RING', text: "Volt's. Round and round, and then at them.", aim: 'foes', look: 'storm', cost: 10, by: 'atk', el: 'spark', power: 1.35 },
  saw: { name: 'SAW BLADE', text: "Scrap's. Sharp all the way round.", aim: 'foe', look: 'snip', cost: 9, by: 'atk', el: 'cut', power: 2.3 },
  ultra: { name: 'ULTRA BLAST', text: 'Everything he has got. He has got rather a lot.', aim: 'foe', look: 'charge', cost: 16, by: 'atk', el: 'shot', power: 3.6, weight: 1.5 },
  // RIVET
  spanner: { name: 'FIGHT', text: 'A spanner, applied firmly.', aim: 'foe', look: 'spanner', cost: 0, by: 'atk', el: 'clang', power: 1 },
  look: { name: 'LOOK IT OVER', text: 'Finds every weak spot. Leaves them open for 2 turns.', aim: 'foe', look: 'look', cost: 2, scan: true, expose: 2, weight: 0.6 },
  turret: { name: 'PUT UP A TURRET', text: 'Fires after each of RIVET’S turns. Three at most.', aim: 'self', look: 'turret', cost: 5, turret: 1 },
  patch: { name: 'PATCH UP', text: 'Good as new. Nearly new.', aim: 'ally', look: 'heal', cost: 4, by: 'mag', heal: 3 },
  oil: { name: 'OIL SLICK', text: 'Everybody over there loses a place in the queue.', aim: 'foes', look: 'oil', cost: 6, by: 'mag', power: 0.5, shove: 1 },
  boiler: { name: 'KETTLE', text: 'Tea for everybody. Mends a good bit.', aim: 'allies', look: 'heal', cost: 10, by: 'mag', heal: 2.6 },
  torch: { name: 'BLOWTORCH', text: 'Mind your eyebrows.', aim: 'foe', look: 'flame', cost: 7, by: 'atk', el: 'fire', power: 2.1 },
  wallop: { name: 'PERCUSSIVE MAINTENANCE', text: 'Hits it till it works. Or until it stops.', aim: 'foe', look: 'spanner', cost: 12, by: 'atk', el: 'clang', power: 3.1, weight: 1.35 },
  // PIP
  zap: { name: 'FIGHT', text: 'bzzt.', aim: 'foe', look: 'zap', cost: 0, by: 'mag', el: 'spark', power: 0.75, weight: 0.85 },
  repair: { name: 'REPAIR', text: 'Mends everybody a bit.', aim: 'allies', look: 'heal', cost: 6, by: 'mag', heal: 1.7 },
  bwee: { name: 'BWEE!', text: 'Somebody else goes next. Right now. Go on!', aim: 'ally', look: 'hurry', cost: 4, hurry: true, weight: 0.7 },
  barrier: { name: 'BARRIER', text: 'The next 2 hits on everybody are halved.', aim: 'allies', look: 'barrier', cost: 6, barrier: 2 },
  jump: { name: 'JUMP LEAD', text: 'Gets somebody back up.', aim: 'fallen', look: 'heal', cost: 8, by: 'mag', revive: true, heal: 3 },
  storm: { name: 'BIG BZZT', text: 'It has been saving this.', aim: 'foes', look: 'storm', cost: 9, by: 'mag', el: 'spark', power: 1.35, weight: 1.2 },
  mend: { name: 'BIG REPAIR', text: 'Mends everybody a lot. It hums while it does it.', aim: 'allies', look: 'heal', cost: 14, by: 'mag', heal: 3.2 },
  // CULL
  snip: { name: 'FIGHT', text: 'A PENCIL. IT IS SHARP.', aim: 'foe', look: 'snip', cost: 0, by: 'atk', el: 'cut', power: 1 },
  crop: { name: 'CROP', text: 'TRIMS THE EDGES. ALL OF THEM.', aim: 'foes', look: 'crop', cost: 6, by: 'mag', el: 'cut', power: 0.95 },
  seen: { name: 'I SEE YOU', text: 'IT IS SEEN. IT TAKES HALF AS MUCH AGAIN, FOR 3 TURNS.', aim: 'foe', look: 'look', cost: 3, expose: 3, scan: true, weight: 0.7 },
  delete: { name: 'DELETE', text: 'I AM TRYING TO GIVE IT UP.', aim: 'foe', look: 'delete', cost: 9, by: 'mag', el: 'cut', power: 2.3, weight: 1.4 },
  redraw: { name: 'REDRAW', text: 'I HAVE BEEN PRACTISING. PUTS SOMEBODY BACK HOW THEY WERE.', aim: 'ally', look: 'rewind', cost: 8, by: 'mag', heal: 4.5 },
  // TOCK
  toll: { name: 'FIGHT', text: 'A small hammer. A big bong.', aim: 'foe', look: 'toll', cost: 0, by: 'atk', el: 'clang', power: 0.9 },
  hangon: { name: 'HANG ON A MINUTE', text: 'One of them waits. A good long while.', aim: 'foe', look: 'ring', cost: 6, shove: 3, weight: 0.8 },
  catchup: { name: 'CATCH UP', text: 'Somebody goes next, with a GO in hand.', aim: 'ally', look: 'hurry', cost: 7, hurry: true, gives: 1, weight: 0.7 },
  frostbite: { name: 'COLD SNAP', text: 'He was stood out in the snow a long time.', aim: 'foes', look: 'cold', cost: 8, by: 'mag', el: 'frost', power: 1.2 },
  again: { name: 'FROM THE TOP', text: 'Winds everybody back to a bit ago. Gets up anybody down.', aim: 'party', look: 'rewind', cost: 14, by: 'mag', heal: 2.2, revive: true, weight: 1.3 },
  strike: { name: 'STRIKE TWELVE', text: 'Bong. Bong. Bong. Bong. (And so on.)', aim: 'foe', look: 'toll', cost: 12, by: 'atk', el: 'clang', power: 3, weight: 1.5 },

  // DASH
  parcel: { name: 'FIGHT', text: 'A parcel. It says FRAGILE. It is, now.', aim: 'foe', look: 'parcel', cost: 0, by: 'atk', el: 'clang', power: 1, weight: 0.9 },
  rounds: { name: 'DOES THE ROUND', text: 'Something for everybody. Through the letterbox, hard.', aim: 'foes', look: 'parcel', cost: 7, by: 'atk', el: 'clang', power: 1.1 },
  returns: { name: 'RETURN TO SENDER', text: 'Back where it came from: two places down the queue.', aim: 'foe', look: 'stamp', cost: 7, by: 'atk', el: 'clang', power: 1.3, shove: 2 },
  elevenses: { name: 'ELEVENSES', text: 'At half past nine. Mends everybody a good bit.', aim: 'allies', look: 'heal', cost: 10, by: 'mag', heal: 2.6 },
  special: { name: 'SPECIAL DELIVERY', text: 'Before nine. Signed for. Barely takes her any time at all.', aim: 'foe', look: 'parcel', cost: 12, by: 'atk', el: 'clang', power: 2.5, weight: 0.6 },
  firstclass: { name: 'FIRST CLASS', text: 'Somebody goes next, with a GO in hand.', aim: 'ally', look: 'hurry', cost: 9, hurry: true, gives: 1, weight: 0.5 },
  xmas: { name: 'THE CHRISTMAS POST', text: 'All of it. To all of them. At once.', aim: 'foes', look: 'parcel', cost: 20, by: 'atk', el: 'clang', power: 2.1, weight: 1.3 },
  // STILE
  arms: { name: 'FIGHT', text: 'Three arms. It leads with the middle one.', aim: 'foe', look: 'arm', cost: 0, by: 'atk', el: 'clang', power: 1 },
  afteryou: { name: 'AFTER YOU!', text: 'Somebody else goes next. It insists.', aim: 'ally', look: 'hurry', cost: 4, hurry: true, weight: 0.7 },
  nobarging: { name: 'NO BARGING', text: 'To the back. Three places. Thank you!', aim: 'foe', look: 'stamp', cost: 7, by: 'atk', el: 'clang', power: 1.2, shove: 3 },
  mindarm: { name: 'MIND THE ARM', text: 'The next 2 hits on everybody are halved.', aim: 'allies', look: 'barrier', cost: 8, barrier: 2 },
  readmit: { name: 'RE-ADMIT', text: 'Gets somebody back up. You can come back in on the same ticket.', aim: 'fallen', look: 'heal', cost: 9, by: 'mag', revive: true, heal: 3.4 },
  allround: { name: 'ALL THE WAY ROUND', text: 'It doesn’t get to do this very often. Wheee!', aim: 'foes', look: 'revolve', cost: 10, by: 'atk', el: 'clang', power: 1.45, weight: 1.15 },
  countin: { name: 'COUNT THEM IN', text: 'Everybody gets a GO in hand. That’s one! That’s two!', aim: 'allies', look: 'hurry', cost: 16, gives: 1 },
  // And what the others have thought of since
  volley: { name: 'EVERYBODY DUCK', text: 'He doesn’t say it. You can tell, though.', aim: 'foes', look: 'charge', cost: 20, by: 'atk', el: 'shot', power: 2.2, weight: 1.4 },
  chorus: { name: 'BIG BWEE', text: 'The next 3 hits on everybody are halved. It’s ever so loud.', aim: 'allies', look: 'barrier', cost: 13, barrier: 3 },
  straighten: { name: 'STRAIGHTEN UP', text: 'I HAVE GONE ROUND ALL YOUR EDGES. YOU LOOK VERY SMART.', aim: 'allies', look: 'rewind', cost: 14, by: 'mag', heal: 2.6 },

  // It takes two. (How each of them looks is in src/duets.ts)
  pipshot: { name: 'PIP SHOT', text: 'In it goes. It’s been looking forward to this.', aim: 'foe', look: 'charge', cost: 6, by: 'atk', el: 'spark', power: 2.3, weight: 1.1, duo: ['ultraguy', 'pip'], lv: 4 },
  flasktoast: { name: 'TEA AND TOAST', text: 'She does the tea. It is, briefly, a toaster.', aim: 'allies', look: 'heal', cost: 8, by: 'mag', heal: 2.7, barrier: 1, duo: ['rivet', 'pip'], lv: 7 },
  overtime: { name: 'THUMP THE BACK OF IT', text: 'His cannon sticks. She knows where to hit it.', aim: 'foes', look: 'charge', cost: 10, by: 'atk', el: 'shot', power: 1.4, weight: 1.15, duo: ['ultraguy', 'rivet'], lv: 8 },
  cutout: { name: 'ALONG THE DOTTED LINE', text: 'CULL DOES THE DOTS. HE FOLLOWS THEM. MOSTLY.', aim: 'foes', look: 'crop', cost: 11, by: 'atk', el: 'cut', power: 1.4, weight: 1.15, duo: ['ultraguy', 'cull'], lv: 9 },
  flashbulb: { name: 'SAY BWEE', text: 'A photograph of everybody over there. They all come out badly, and take half as much again for 2 turns.', aim: 'foes', look: 'storm', cost: 11, by: 'mag', el: 'spark', power: 1, expose: 2, duo: ['pip', 'cull'], lv: 11 },
  measure: { name: 'MEASURE TWICE', text: 'And cut once. She’s very firm about it.', aim: 'foe', look: 'snip', cost: 13, by: 'atk', el: 'cut', power: 2.8, weight: 1.2, duo: ['rivet', 'cull'], lv: 13 },
  woundup: { name: 'ALL WOUND UP', text: 'She turns the key till it won’t go any further. Then she lets go of him.', aim: 'foe', look: 'toll', cost: 13, by: 'atk', el: 'clang', power: 2.9, weight: 1.2, duo: ['rivet', 'tock'], lv: 15 },
  anyminute: { name: 'ANY MINUTE NOW', text: 'He fires. It’ll be along. It’s worth the wait.', aim: 'foe', look: 'charge', cost: 17, by: 'atk', el: 'shot', power: 3.3, shove: 1, weight: 1.4, duo: ['ultraguy', 'tock'], lv: 17 },
  encore: { name: 'ONCE MORE, WITH BWEE', text: 'Everybody back to where they came in. Gets up anybody down.', aim: 'party', look: 'rewind', cost: 18, by: 'mag', heal: 2.9, revive: true, weight: 1.2, duo: ['pip', 'tock'], lv: 20 },
  express: { name: 'NEXT DAY DELIVERY', text: 'He’s stamped, and he’s posted. It hardly takes any time.', aim: 'foe', look: 'parcel', cost: 17, by: 'atk', el: 'shot', power: 2.9, weight: 0.8, duo: ['ultraguy', 'dash'], lv: 31 },
  signed: { name: 'DO NOT BEND', text: 'CULL FOLDS IT. DASH stamps it. It goes two places down the queue.', aim: 'foe', look: 'stamp', cost: 17, by: 'atk', el: 'cut', power: 2.6, shove: 2, weight: 1.15, duo: ['cull', 'dash'], lv: 34 },
  queuehere: { name: 'THIS WAY, PLEASE', text: 'Everybody over there, into a nice straight line. Then the post arrives.', aim: 'foes', look: 'parcel', cost: 18, by: 'atk', el: 'clang', power: 1.7, shove: 1, weight: 1.2, duo: ['dash', 'stile'], lv: 45 },
  noafteryou: { name: 'NO, AFTER YOU', text: 'It could go on all day. Everybody else gets a GO out of it, and the next hit’s halved.', aim: 'allies', look: 'hurry', cost: 20, gives: 1, barrier: 1, duo: ['ultraguy', 'stile'], lv: 47 },

  // What foes do
  bump: { name: 'BUMP', text: '', aim: 'foe', look: 'bump', cost: 0, by: 'atk', power: 1, back: 650 },
  spores: { name: 'SHAKES OFF SOME SPORES', text: '', aim: 'foes', look: 'spores', cost: 0, by: 'mag', power: 0.7, back: 850 },
  tuck: { name: 'TUCKS ITSELF IN', text: '', aim: 'self', look: 'barrier', cost: 0, barrier: 2 },
  flap: { name: 'PAPER CUT', text: '', aim: 'foe', look: 'snip', cost: 0, by: 'atk', el: 'cut', power: 0.9, back: 480 },
  dust: { name: 'DUSTS EVERYBODY', text: '', aim: 'foes', look: 'dust', cost: 0, by: 'mag', power: 0.6, back: 850 },
  axe: { name: 'BURIES THE HATCHET', text: '', aim: 'foe', look: 'axe', cost: 0, by: 'atk', power: 1.6, weight: 1.3, back: 1100 },
  root: { name: 'PUTS DOWN ROOTS', text: '', aim: 'self', look: 'heal', cost: 0, by: 'mag', heal: 1.4 },
  ticket: { name: 'SELLS YOU A TICKET', text: 'For later. Much later.', aim: 'foe', look: 'ticket', cost: 0, by: 'mag', power: 0.8, shove: 1, back: 600 },
  pushin: { name: 'PUSHES IN', text: '', aim: 'self', look: 'hurry', cost: 0, hurry: true, weight: 0.3 },
  // TURNSTILE
  arm: { name: 'ADMIT ONE', text: '', aim: 'foe', look: 'arm', cost: 0, by: 'atk', power: 1.25, back: 900 },
  stamp: { name: 'NOT VALID', text: '', aim: 'foe', look: 'stamp', cost: 0, by: 'atk', power: 1, shove: 1.6, back: 560 },
  hold: { name: 'HOLDS UP A HAND', text: '', aim: 'self', look: 'hold', cost: 0, winds: 'revolve', weight: 0.9 },
  revolve: { name: 'REVOLVE', text: '', aim: 'foes', look: 'revolve', cost: 0, by: 'atk', power: 1.9, weight: 1.2, back: 1300 },
  // Three at once, for when it's half way down
  triple: { name: 'ADMIT THREE', text: '', aim: 'foe', look: 'arm', cost: 0, by: 'atk', power: 0.55, weight: 1.2, back: 900, beats: [520, 380] },
  // Under the mill
  nibble: { name: 'NIBBLES, AND THEN NIBBLES', text: '', aim: 'foe', look: 'bump', cost: 0, by: 'atk', power: 0.6, back: 620, beats: [540] },
  flour: { name: 'FLOUR EVERYWHERE', text: '', aim: 'foes', look: 'dust', cost: 0, by: 'mag', power: 0.9, back: 850 },
  same: { name: 'SAME AGAIN', text: '', aim: 'foe', look: 'axe', cost: 0, by: 'atk', power: 1.1, back: 900 },
  comes: { name: 'COMES ROUND AGAIN', text: '', aim: 'self', look: 'hold', cost: 0, winds: 'overover', weight: 0.9 },
  overover: { name: 'OVER, AND OVER, AND OVER', text: '', aim: 'foe', look: 'bump', cost: 0, by: 'atk', power: 0.75, weight: 1.2, back: 1100, beats: [560, 560] },
  // The allotments
  cast: { name: 'CASTS HIS LINE', text: '', aim: 'foe', look: 'cord', cost: 0, by: 'atk', power: 0.95, shove: 0.8, back: 760 },
  rod: { name: 'SWINGS THE ROD ROUND', text: '', aim: 'foe', look: 'axe', cost: 0, by: 'atk', power: 1.35, weight: 1.2, back: 1050 },
  // Neither of them'll go second
  afterme: { name: '“AFTER ME!”', text: '', aim: 'foe', look: 'bump', cost: 0, by: 'atk', power: 0.75, weight: 1.05, back: 640, beats: [460] },
  noafter: { name: '“NO, AFTER ME!”', text: '', aim: 'foe', look: 'bump', cost: 0, by: 'atk', power: 0.6, weight: 1.2, back: 760, beats: [680, 380] },
  // TWO: the line
  peck: { name: 'PECKS', text: '', aim: 'foe', look: 'peck', cost: 0, by: 'atk', power: 0.4, back: 620, beats: [380, 380] },
  swoop: { name: 'HAS YOUR CHIPS', text: '', aim: 'foe', look: 'bump', cost: 0, by: 'atk', power: 1.4, weight: 1.2, back: 1000 },
  splash: { name: 'SPLASHES EVERYBODY', text: '', aim: 'foes', look: 'wave', cost: 0, by: 'mag', power: 0.85, back: 900 },
  tangle: { name: 'GETS YOU IN A TANGLE', text: '', aim: 'foe', look: 'cord', cost: 0, by: 'mag', power: 0.95, shove: 1, back: 700 },
  tune: { name: 'PLAYS THE HOLD MUSIC', text: '', aim: 'foes', look: 'ring', cost: 0, by: 'mag', power: 0.36, back: 760, beats: [620] },
  slam: { name: 'SHUTS THE DOOR ON YOU', text: '', aim: 'foe', look: 'case', cost: 0, by: 'atk', power: 1.3, weight: 1.15, back: 950 },
  transfer: { name: 'PUTS YOU THROUGH TO SOMEBODY ELSE', text: '', aim: 'foe', look: 'cord', cost: 0, by: 'mag', power: 1.25, shove: 1.5, back: 1050 },
  engaged: { name: 'ENGAGED', text: '', aim: 'foes', look: 'ring', cost: 0, by: 'mag', power: 0.32, back: 720, beats: [440, 440] },
  please: { name: 'PLEASE HOLD', text: '', aim: 'self', look: 'hold', cost: 0, winds: 'cutoff', weight: 0.9 },
  cutoff: { name: 'CUTS YOU ALL OFF', text: '', aim: 'foes', look: 'cord', cost: 0, by: 'mag', power: 1.9, weight: 1.2, back: 1300 },
  // Under the cliff, and in the hut
  clamp: { name: 'CLAMPS ON', text: '', aim: 'foe', look: 'bump', cost: 0, by: 'atk', power: 1.15, weight: 1.2, back: 1000 },
  tone: { name: '“AFTER THE TONE”', text: '', aim: 'foe', look: 'ring', cost: 0, by: 'mag', power: 0.6, back: 900, beats: [900] },
  playback: { name: 'PLAYS IT BACK', text: '', aim: 'foe', look: 'cord', cost: 0, by: 'mag', power: 0.45, back: 760, beats: [380, 640] },
  winds_back: { name: 'REWINDS A BIT', text: '', aim: 'self', look: 'rewind', cost: 0, by: 'mag', heal: 2.2 },
  full: { name: 'THE TAPE’S NEARLY FULL', text: '', aim: 'self', look: 'hold', cost: 0, winds: 'messages', weight: 0.9 },
  messages: { name: 'YOU HAVE. FORTY. ONE. MESSAGES', text: '', aim: 'foes', look: 'ring', cost: 0, by: 'mag', power: 0.5, weight: 1.2, back: 1100, beats: [420, 420, 700] },
  // THREE: the clock
  snowball: { name: 'THROWS PART OF ITSELF', text: '', aim: 'foe', look: 'cold', cost: 0, by: 'atk', el: 'frost', power: 1, back: 560 },
  flurry: { name: 'COMES OVER ALL WINTRY', text: '', aim: 'foes', look: 'cold', cost: 0, by: 'mag', el: 'frost', power: 0.8, back: 700 },
  snap: { name: 'SNAPS SHUT', text: '', aim: 'foe', look: 'case', cost: 0, by: 'atk', power: 0.68, back: 700, beats: [360] },
  grind: { name: 'GRINDS', text: '', aim: 'foe', look: 'axe', cost: 0, by: 'atk', power: 0.7, weight: 1.15, back: 820, beats: [520] },
  tut: { name: 'LOOKS AT ITS WATCH, AND TUTS', text: '', aim: 'foe', look: 'ring', cost: 0, by: 'mag', power: 0.52, shove: 1, back: 700, beats: [640] },
  bong: { name: 'BONG', text: '', aim: 'foe', look: 'toll', cost: 0, by: 'atk', power: 0.64, back: 700, beats: [600] },
  late: { name: '“YOU’RE LATE.”', text: '', aim: 'foe', look: 'ring', cost: 0, by: 'mag', power: 1.05, shove: 1.5, back: 1350 },
  early: { name: 'IS EARLY', text: '', aim: 'self', look: 'hurry', cost: 0, hurry: true, weight: 0.3 },
  windup: { name: 'WINDS IT ALL THE WAY UP', text: '', aim: 'self', look: 'hold', cost: 0, winds: 'five', weight: 0.9 },
  five: { name: 'FIVE O’CLOCK', text: '', aim: 'foes', look: 'toll', cost: 0, by: 'mag', power: 0.42, weight: 1.2, back: 1100, beats: [560, 560, 560, 560] },
  pecks: { name: 'PECKS', text: '', aim: 'foe', look: 'bump', cost: 0, by: 'atk', power: 0.62, back: 620, beats: [380] },
  three: { name: 'STRIKES THREE', text: '', aim: 'foe', look: 'toll', cost: 0, by: 'atk', power: 0.42, back: 800, beats: [480, 480] },
  practise: { name: 'HAS A PRACTICE', text: '', aim: 'self', look: 'hold', cost: 0, winds: 'twelve', weight: 0.9 },
  twelve: { name: 'STRIKES. ABOUT TWELVE', text: '', aim: 'foes', look: 'toll', cost: 0, by: 'mag', power: 0.34, weight: 1.2, back: 950, beats: [480, 480, 340, 340] },
  // FOUR: what never got drawn
  doodle: { name: 'SCRIBBLES ON YOU', text: '', aim: 'foe', look: 'scribble', cost: 0, by: 'mag', power: 0.38, back: 600, beats: [320, 480] },
  whatif: { name: '“WHAT IF...”', text: '', aim: 'foes', look: 'scribble', cost: 0, by: 'mag', power: 0.8, back: 1000 },
  rubout: { name: 'RUBS YOU OUT A BIT', text: '', aim: 'foe', look: 'rub', cost: 0, by: 'atk', power: 0.46, back: 640, beats: [340, 340] },
  blot: { name: 'BLOTS', text: '', aim: 'foes', look: 'ink', cost: 0, by: 'mag', power: 0.85, back: 800 },
  file: { name: 'FILES YOU UNDER “LATER”', text: '', aim: 'foe', look: 'case', cost: 0, by: 'atk', power: 1.2, shove: 1.5, back: 1150 },
  papers: { name: 'EVERYTHING ELSE THERE IS TO DO', text: '', aim: 'foes', look: 'dust', cost: 0, by: 'mag', power: 0.52, back: 900, beats: [600] },
  heap: { name: 'GETS ON TOP OF ITSELF', text: '', aim: 'self', look: 'hold', cost: 0, winds: 'slide', weight: 0.9 },
  slide: { name: 'ALL OF IT, AT ONCE', text: '', aim: 'foes', look: 'quake', cost: 0, by: 'atk', power: 1.8, weight: 1.2, back: 1350 },
  strikes: { name: 'STRIKES YOU OUT', text: '', aim: 'foe', look: 'snip', cost: 0, by: 'atk', power: 0.62, back: 720, beats: [420] },
  underline: { name: 'UNDERLINES IT. THREE TIMES', text: '', aim: 'foe', look: 'scribble', cost: 0, by: 'mag', power: 0.44, back: 700, beats: [440, 340] },
  seeme: { name: '“SEE ME.”', text: '', aim: 'foe', look: 'stamp', cost: 0, by: 'atk', power: 1.35, shove: 1, weight: 1.15, back: 1250 },
  marks: { name: 'SUCKS ITS TEETH', text: '', aim: 'self', look: 'hold', cost: 0, winds: 'startagain', weight: 0.9 },
  startagain: { name: '“START AGAIN.”', text: '', aim: 'foes', look: 'rub', cost: 0, by: 'mag', power: 0.62, weight: 1.2, back: 1050, beats: [520, 520] },
  // SIX: the post
  leaflets: { name: 'HAVE YOU EVER THOUGHT ABOUT DOUBLE GLAZING?', text: '', aim: 'foes', look: 'dust', cost: 0, by: 'mag', power: 0.8, back: 900 },
  papercuts: { name: 'PAPER CUT, PAPER CUT', text: '', aim: 'foe', look: 'snip', cost: 0, by: 'atk', el: 'cut', power: 0.56, back: 520, beats: [360] },
  wayup: { name: 'THIS WAY UP. NO, THIS WAY', text: '', aim: 'foe', look: 'bump', cost: 0, by: 'atk', power: 0.5, weight: 1.15, back: 900, beats: [560, 340] },
  sitson: { name: 'IS HEAVIER THAN IT LOOKS', text: '', aim: 'foe', look: 'axe', cost: 0, by: 'atk', power: 1.45, weight: 1.25, back: 1200 },
  licks: { name: 'LICKS YOU, AND STICKS', text: '', aim: 'foe', look: 'stamp', cost: 0, by: 'atk', power: 1, shove: 1, back: 640 },
  franks: { name: 'THUMP. THUMP', text: '', aim: 'foe', look: 'stamp', cost: 0, by: 'atk', power: 0.64, back: 780, beats: [500] },
  insufficient: { name: 'INSUFFICIENT POSTAGE', text: '', aim: 'foe', look: 'stamp', cost: 0, by: 'atk', power: 1.3, shove: 1.5, weight: 1.15, back: 1300 },
  thanks: { name: 'THANK YOU. THANK YOU. THANK YOU', text: '', aim: 'foes', look: 'ticket', cost: 0, by: 'mag', power: 0.4, back: 800, beats: [420, 420] },
  loads: { name: 'IS LOADING UP', text: '', aim: 'self', look: 'hold', cost: 0, winds: 'fourhundred', weight: 0.9 },
  fourhundred: { name: 'FOUR HUNDRED ITEMS', text: '', aim: 'foes', look: 'ticket', cost: 0, by: 'mag', power: 0.42, weight: 1.2, back: 1050, beats: [400, 400, 600, 340] },
  // SEVEN: what's been handed in
  pokes: { name: 'POKES, AND POKES', text: '', aim: 'foe', look: 'snip', cost: 0, by: 'atk', el: 'cut', power: 0.58, back: 560, beats: [380] },
  opensup: { name: 'OPENS UP, INDOORS', text: '', aim: 'foes', look: 'dust', cost: 0, by: 'mag', power: 0.85, back: 1000 },
  slaps: { name: 'SLAPS YOU WITH ITSELF', text: '', aim: 'foe', look: 'bump', cost: 0, by: 'atk', power: 0.42, back: 640, beats: [360, 520] },
  holdshands: { name: 'JUST WANTS TO HOLD HANDS', text: '', aim: 'foe', look: 'stamp', cost: 0, by: 'atk', power: 0.95, shove: 1, back: 1100 },
  topples: { name: 'GOES OVER', text: '', aim: 'foe', look: 'axe', cost: 0, by: 'atk', power: 1.5, weight: 1.25, back: 1400 },
  hatsoff: { name: 'HATS OFF. ALL OF THEM', text: '', aim: 'foes', look: 'ticket', cost: 0, by: 'atk', power: 0.42, back: 760, beats: [480] },
  tallies: { name: 'ONE. AND ONE. AND ONE. CARRY ONE', text: '', aim: 'foe', look: 'snip', cost: 0, by: 'atk', el: 'cut', power: 0.34, back: 700, beats: [440, 440, 900] },
  strikesoff: { name: 'STRIKES YOU OFF', text: '', aim: 'foe', look: 'stamp', cost: 0, by: 'atk', power: 1.35, shove: 1.5, weight: 1.15, back: 1250 },
  discrepancy: { name: 'THERE IS A DISCREPANCY', text: '', aim: 'foes', look: 'ticket', cost: 0, by: 'mag', power: 0.46, back: 900, beats: [620, 360] },
  addsup: { name: 'IS ADDING IT ALL UP', text: '', aim: 'self', look: 'hold', cost: 0, winds: 'bottomline', weight: 0.9 },
  bottomline: { name: 'THE BOTTOM LINE', text: '', aim: 'foes', look: 'snip', cost: 0, by: 'atk', el: 'cut', power: 0.44, weight: 1.2, back: 1200, beats: [380, 700, 380, 700] },
  // NINE: that's that
  dotdotdot: { name: 'DOT. DOT. DOT', text: '', aim: 'foe', look: 'bump', cost: 0, by: 'atk', power: 0.44, back: 700, beats: [420, 420] },
  andsoon: { name: 'AND SO ON', text: '', aim: 'foes', look: 'ring', cost: 0, by: 'mag', power: 0.5, back: 860, beats: [760] },
  coversup: { name: 'COVERS IT ALL UP', text: '', aim: 'foes', look: 'dust', cost: 0, by: 'mag', power: 0.85, back: 1100 },
  putsaway: { name: 'PUTS YOU AWAY', text: '', aim: 'foe', look: 'wave', cost: 0, by: 'atk', power: 1.05, shove: 1, back: 900 },
  tiesoff: { name: 'TIES IT OFF', text: '', aim: 'foe', look: 'cord', cost: 0, by: 'atk', power: 0.66, back: 640, beats: [560] },
  doubleknot: { name: 'DOUBLE KNOT', text: '', aim: 'foe', look: 'cord', cost: 0, by: 'atk', power: 0.42, back: 760, beats: [340, 640] },
  arfarf: { name: 'ARF. ARF. ARF', text: '', aim: 'foes', look: 'ring', cost: 0, by: 'mag', power: 0.36, back: 780, beats: [440, 440] },
  ballgame: { name: 'IT WANTS YOU TO THROW IT BACK', text: '', aim: 'foe', look: 'bump', cost: 0, by: 'atk', power: 0.7, back: 620, beats: [900] },
  claps: { name: 'CLAPS', text: '', aim: 'foe', look: 'stamp', cost: 0, by: 'atk', power: 0.36, back: 700, beats: [340, 340, 340] },
  goodboy: { name: 'IS STAYING. IS STAYING SO HARD', text: '', aim: 'self', look: 'hold', cost: 0, winds: 'bellyflop', weight: 0.9 },
  bellyflop: { name: 'CAN’T STAY ANY MORE', text: '', aim: 'foes', look: 'quake', cost: 0, by: 'atk', power: 1.5, weight: 1.2, back: 1450 },
  onlyshot: { name: 'HIS ONE SHOT', text: '', aim: 'foe', look: 'charge', cost: 0, by: 'atk', power: 1.35, back: 1200 },
  thankyou: { name: 'THANK YOU. THANK YOU. THANK YOU', text: '', aim: 'foe', look: 'ticket', cost: 0, by: 'mag', power: 0.46, back: 720, beats: [520, 380] },
  hadyourturn: { name: 'YOU’VE HAD YOUR TURN', text: '', aim: 'foes', look: 'ticket', cost: 0, by: 'mag', power: 0.5, shove: 0.6, back: 900, beats: [700] },
  sorry: { name: 'SAYS SORRY, FIRST', text: '', aim: 'self', look: 'hold', cost: 0, winds: 'wholeofit', weight: 0.9 },
  wholeofit: { name: 'THE WHOLE OF HIS GO, ALL AT ONCE', text: '', aim: 'foes', look: 'shot', cost: 0, by: 'atk', power: 0.42, weight: 1.2, back: 1150, beats: [360, 360, 720, 360] },
  thatsthat: { name: 'THAT’S THAT', text: '', aim: 'foe', look: 'axe', cost: 0, by: 'atk', power: 1.4, weight: 1.1, back: 1300 },
  rollsup: { name: 'ROLLS UP', text: '', aim: 'foes', look: 'quake', cost: 0, by: 'atk', power: 0.5, back: 850, beats: [600] },
  stopstop: { name: 'STOP. STOP. STOP', text: '', aim: 'foe', look: 'bump', cost: 0, by: 'atk', power: 0.48, shove: 0.4, back: 720, beats: [380, 620] },
  goesquiet: { name: 'IT ALL GOES A BIT QUIET', text: '', aim: 'self', look: 'hold', cost: 0, winds: 'theend', weight: 0.9 },
  theend: { name: 'THE. VERY. LAST. PAGE.', text: '', aim: 'foes', look: 'ink', cost: 0, by: 'mag', power: 0.44, weight: 1.2, back: 1250, beats: [600, 600, 1000] },
  lastword: { name: 'HAS THE LAST WORD', text: '', aim: 'foe', look: 'axe', cost: 0, by: 'atk', power: 1.25, shove: 0.5, back: 1250 },
  turnsover: { name: 'TURNS THE PAGE', text: '', aim: 'foes', look: 'wave', cost: 0, by: 'mag', power: 0.46, back: 860, beats: [760] },
  andfinally: { name: 'AND FINALLY. AND FINALLY. AND FINALLY', text: '', aim: 'foe', look: 'bump', cost: 0, by: 'atk', power: 0.38, back: 720, beats: [360, 360, 700] },
  shutsit: { name: 'STARTS TO CLOSE THE BOOK', text: '', aim: 'self', look: 'hold', cost: 0, winds: 'shut', weight: 0.9 },
  shut: { name: 'AND THAT WAS THAT', text: '', aim: 'foes', look: 'quake', cost: 0, by: 'atk', power: 0.62, weight: 1.2, back: 1350, beats: [900] },
  dotsyou: { name: 'HANGS OVER SOMEBODY', text: '', aim: 'foe', look: 'ink', cost: 0, dots: true, winds: 'stops', weight: 0.9 },
  stops: { name: 'FULL STOP', text: '', aim: 'foe', look: 'ink', cost: 0, seals: true },
  // The one more, in every chapter
  thisway: { name: '“THIS WAY!”', text: '', aim: 'foe', look: 'arm', cost: 0, by: 'atk', power: 1.05, shove: 0.8, back: 760 },
  thatway: { name: '“NO, THAT WAY! NO, THAT!”', text: '', aim: 'foe', look: 'arm', cost: 0, by: 'atk', power: 0.56, back: 820, beats: [540, 360] },
  spinsround: { name: 'CAN’T MAKE ITS MIND UP', text: '', aim: 'self', look: 'hold', cost: 0, winds: 'everyway', weight: 0.9 },
  everyway: { name: 'EVERY WAY AT ONCE', text: '', aim: 'foes', look: 'revolve', cost: 0, by: 'atk', power: 1.5, weight: 1.2, back: 1300 },
  whatifs: { name: '“WHAT IF THERE’S A SHIP?”', text: '', aim: 'foe', look: 'cold', cost: 0, by: 'mag', el: 'frost', power: 0.62, back: 760, beats: [620] },
  rollsin: { name: 'ROLLS IN', text: '', aim: 'foes', look: 'wave', cost: 0, by: 'mag', power: 0.42, back: 860, beats: [720] },
  bites: { name: 'BITES ITS NAILS. AND THEN YOURS', text: '', aim: 'foe', look: 'bump', cost: 0, by: 'atk', power: 0.42, back: 660, beats: [340, 340] },
  worsens: { name: 'IS THINKING OF THE WORST', text: '', aim: 'self', look: 'hold', cost: 0, winds: 'theworst', weight: 0.9 },
  theworst: { name: 'THE WORST', text: '', aim: 'foes', look: 'cold', cost: 0, by: 'mag', power: 0.6, weight: 1.2, back: 1150, beats: [520, 800] },
  slippery: { name: 'IS ALL OVER THE LINE', text: '', aim: 'foes', look: 'dust', cost: 0, by: 'mag', power: 0.46, back: 860, beats: [560] },
  rakes: { name: 'DOES YOU WITH THE RAKE', text: '', aim: 'foe', look: 'snip', cost: 0, by: 'atk', el: 'cut', power: 0.66, back: 720, beats: [460] },
  cancelled: { name: 'THE NEXT TRAIN IS. CANCELLED', text: '', aim: 'foe', look: 'stamp', cost: 0, by: 'atk', power: 1.25, shove: 1.2, back: 1250 },
  gusts: { name: 'THERE’S A BIT OF A WIND GETTING UP', text: '', aim: 'self', look: 'hold', cost: 0, winds: 'autumn', weight: 0.9 },
  autumn: { name: 'ALL OF AUTUMN', text: '', aim: 'foes', look: 'dust', cost: 0, by: 'mag', power: 0.42, weight: 1.2, back: 1050, beats: [380, 380, 700] },
  nothing: { name: 'NOTHING’S COMING', text: '', aim: 'foe', look: 'axe', cost: 0, by: 'atk', power: 1.3, weight: 1.15, back: 1450 },
  crossesout: { name: 'NO. NO. NO', text: '', aim: 'foe', look: 'scribble', cost: 0, by: 'mag', power: 0.44, back: 680, beats: [420, 420] },
  screwsup: { name: 'SCREWS IT UP, AND THROWS IT', text: '', aim: 'foes', look: 'parcel', cost: 0, by: 'atk', power: 0.46, back: 800, beats: [560] },
  stares: { name: 'STARES AT THE WALL', text: '', aim: 'self', look: 'hold', cost: 0, winds: 'blankpage', weight: 0.9 },
  blankpage: { name: 'THE BLANK PAGE', text: '', aim: 'foes', look: 'rub', cost: 0, by: 'mag', power: 0.6, weight: 1.2, back: 1250, beats: [900] },
  dangles: { name: 'LETS ONE DOWN ON YOU', text: '', aim: 'foe', look: 'cord', cost: 0, by: 'atk', power: 0.66, back: 720, beats: [560] },
  babies: { name: 'HAS HAD ANOTHER ELEVEN', text: '', aim: 'foes', look: 'quake', cost: 0, by: 'atk', power: 0.4, back: 820, beats: [400, 400] },
  drinks: { name: 'HAS A DRINK OF YOU', text: '', aim: 'foe', look: 'zap', cost: 0, by: 'mag', power: 1.2, shove: 0.8, back: 1100 },
  wilts: { name: 'WILTS, WHERE YOU CAN SEE IT', text: '', aim: 'self', look: 'hold', cost: 0, winds: 'potbound', weight: 0.9 },
  potbound: { name: 'HAS OUTGROWN THE POT', text: '', aim: 'foes', look: 'quake', cost: 0, by: 'atk', power: 0.56, weight: 1.2, back: 1150, beats: [480, 700] },
  passiton: { name: 'PASS IT ON. PASS IT ON. PASS IT ON', text: '', aim: 'foes', look: 'ticket', cost: 0, by: 'mag', power: 0.36, back: 760, beats: [420, 420] },
  badluck: { name: 'A MAN IN LEEDS DIDN’T', text: '', aim: 'foe', look: 'axe', cost: 0, by: 'atk', power: 1.35, back: 1350 },
  rattleschain: { name: 'LINK. LINK', text: '', aim: 'foe', look: 'cord', cost: 0, by: 'atk', power: 0.66, back: 640, beats: [420] },
  sevencopies: { name: 'IS MAKING SEVEN COPIES', text: '', aim: 'self', look: 'hold', cost: 0, winds: 'orelse', weight: 0.9 },
  orelse: { name: 'OR ELSE', text: '', aim: 'foes', look: 'ticket', cost: 0, by: 'mag', power: 0.32, weight: 1.2, back: 1100, beats: [330, 330, 330, 330, 700] },
  stamps: { name: 'STAMPS ITS FOOT', text: '', aim: 'foes', look: 'quake', cost: 0, by: 'atk', power: 0.46, back: 700, beats: [440] },
  notfair: { name: '“IT’S NOT! FAIR!”', text: '', aim: 'foe', look: 'flame', cost: 0, by: 'mag', el: 'fire', power: 0.66, back: 620, beats: [620] },
  counts: { name: 'IS COUNTING TO TEN', text: '', aim: 'self', look: 'hold', cost: 0, winds: 'gotto4', weight: 0.9 },
  gotto4: { name: 'GOT AS FAR AS FOUR', text: '', aim: 'foes', look: 'flame', cost: 0, by: 'mag', el: 'fire', power: 0.46, weight: 1.2, back: 950, beats: [420, 420, 420] },
  dispenses: { name: 'B4. D2. A1', text: '', aim: 'foe', look: 'parcel', cost: 0, by: 'atk', power: 0.48, back: 740, beats: [480, 380] },
  takesit: { name: 'HAS TAKEN YOUR MONEY', text: '', aim: 'foe', look: 'stamp', cost: 0, by: 'atk', power: 1, shove: 1, back: 640 },
  hums: { name: 'HUMS', text: '', aim: 'foes', look: 'ring', cost: 0, by: 'mag', power: 0.86, back: 1200 },
  stuckone: { name: 'IT’S STUCK. IT’S JUST HANGING THERE', text: '', aim: 'self', look: 'hold', cost: 0, winds: 'allcomes', weight: 0.9 },
  allcomes: { name: 'IT ALL COMES DOWN AT ONCE', text: '', aim: 'foes', look: 'parcel', cost: 0, by: 'atk', power: 0.42, weight: 1.2, back: 1150, beats: [340, 340, 340, 700] },
  bagsyou: { name: 'BAGS YOU', text: '', aim: 'foe', look: 'case', cost: 0, by: 'atk', power: 1.1, shove: 0.8, back: 980 },
  tins: { name: 'TINS AT THE BOTTOM', text: '', aim: 'foe', look: 'parcel', cost: 0, by: 'atk', power: 0.46, back: 700, beats: [400, 400] },
  tenp: { name: 'THAT’LL BE TEN PENCE', text: '', aim: 'foes', look: 'ticket', cost: 0, by: 'mag', power: 0.48, back: 820, beats: [640] },
  handles: { name: 'ITS HANDLES ARE GOING', text: '', aim: 'self', look: 'hold', cost: 0, winds: 'splits', weight: 0.9 },
  splits: { name: 'SPLITS, ALL OVER THE CAR PARK', text: '', aim: 'foes', look: 'quake', cost: 0, by: 'atk', power: 0.48, weight: 1.2, back: 1150, beats: [360, 500, 360] },
  // EIGHT: take a ticket
  snaps: { name: 'SNAPS SHUT, AND SNAPS SHUT', text: '', aim: 'foe', look: 'bump', cost: 0, by: 'atk', power: 0.6, back: 640, beats: [340] },
  sitdown: { name: 'SIT DOWN', text: '', aim: 'foe', look: 'axe', cost: 0, by: 'atk', power: 1.4, weight: 1.2, back: 1300 },
  notthis: { name: 'NOT THIS WINDOW', text: '', aim: 'foe', look: 'stamp', cost: 0, by: 'atk', power: 0.95, shove: 1, back: 560 },
  rattles: { name: 'COMES DOWN WITH A RATTLE', text: '', aim: 'foes', look: 'wave', cost: 0, by: 'mag', power: 0.4, back: 820, beats: [330, 330] },
  skips: { name: 'SKIP. SKIP. SKIP', text: '', aim: 'foe', look: 'cord', cost: 0, by: 'atk', power: 0.42, back: 740, beats: [430, 430] },
  trips: { name: 'TRIPS EVERYBODY UP', text: '', aim: 'foes', look: 'quake', cost: 0, by: 'atk', power: 0.8, back: 950 },
  triplicate: { name: 'IN TRIPLICATE', text: '', aim: 'foe', look: 'stamp', cost: 0, by: 'atk', power: 0.48, back: 700, beats: [380, 700] },
  nextwindow: { name: 'TRY THE NEXT WINDOW', text: '', aim: 'foes', look: 'ticket', cost: 0, by: 'mag', power: 0.86, back: 1050 },
  lunch: { name: 'IS PUTTING THE BLIND DOWN', text: '', aim: 'self', look: 'hold', cost: 0, winds: 'closed', weight: 0.9 },
  closed: { name: 'POSITION CLOSED', text: '', aim: 'foes', look: 'axe', cost: 0, by: 'atk', power: 1.5, weight: 1.2, back: 1500 },
  bingbong: { name: 'BING. BONG', text: '', aim: 'foes', look: 'ring', cost: 0, by: 'mag', power: 0.52, back: 800, beats: [760] },
  callsout: { name: 'NUMBER SIX. NUMBER SEVEN. NUMBER EIGHT', text: '', aim: 'foe', look: 'stamp', cost: 0, by: 'atk', power: 0.46, back: 760, beats: [520, 380] },
  didnotcome: { name: 'DID NOT COME FORWARD', text: '', aim: 'foe', look: 'axe', cost: 0, by: 'atk', power: 1.45, shove: 1.5, weight: 1.15, back: 1350 },
  clears: { name: 'CLEARS ITS THROAT', text: '', aim: 'self', look: 'hold', cost: 0, winds: 'allofthem', weight: 0.9 },
  allofthem: { name: 'EVERY NUMBER THERE IS', text: '', aim: 'foes', look: 'ticket', cost: 0, by: 'mag', power: 0.38, weight: 1.2, back: 1150, beats: [420, 360, 700, 340, 340] },
  // ODD JOBS
  thwack: { name: 'THWACK', text: '', aim: 'foe', look: 'axe', cost: 0, by: 'atk', power: 1.3, shove: 0.8, back: 1150 },
  rollsover: { name: 'ROLLS OVER IN BED', text: '', aim: 'foes', look: 'quake', cost: 0, by: 'atk', power: 0.42, back: 780, beats: [420, 420] },
  swells: { name: 'IS STILL GROWING', text: '', aim: 'self', look: 'hold', cost: 0, winds: 'bursts', weight: 0.9 },
  bursts: { name: 'WANTS PICKING', text: '', aim: 'foes', look: 'quake', cost: 0, by: 'atk', power: 0.5, weight: 1.2, back: 1150, beats: [380, 380, 640] },
  thisbig: { name: 'IT WAS THIS BIG', text: '', aim: 'foe', look: 'axe', cost: 0, by: 'atk', power: 1.35, back: 1350 },
  odd_slaps: { name: 'SLAP. SLAP', text: '', aim: 'foe', look: 'bump', cost: 0, by: 'atk', power: 0.64, back: 660, beats: [460] },
  offthehook: { name: 'IS OFF THE HOOK', text: '', aim: 'foes', look: 'wave', cost: 0, by: 'mag', power: 0.44, back: 820, beats: [400, 400] },
  goesunder: { name: 'HAS GONE UNDER', text: '', aim: 'self', look: 'hold', cost: 0, winds: 'comesup', weight: 0.9 },
  comesup: { name: 'HAS COME UP', text: '', aim: 'foes', look: 'wave', cost: 0, by: 'mag', power: 0.54, weight: 1.2, back: 1250, beats: [340, 800] },
  roundagain: { name: 'ROUND YOU GO', text: '', aim: 'foe', look: 'revolve', cost: 0, by: 'atk', power: 0.44, shove: 0.4, back: 640, beats: [420, 420] },
  pushpull: { name: 'YOU PUSHED. IT SAID PULL', text: '', aim: 'foe', look: 'stamp', cost: 0, by: 'atk', power: 1.2, shove: 1, back: 980 },
  draught: { name: 'THERE’S A TERRIBLE DRAUGHT', text: '', aim: 'foes', look: 'dust', cost: 0, by: 'mag', power: 0.8, back: 900 },
  spinsup: { name: 'IS GOING ROUND A BIT FAST', text: '', aim: 'self', look: 'hold', cost: 0, winds: 'odd_allround', weight: 0.9 },
  odd_allround: { name: 'ROUND, AND ROUND, AND ROUND', text: '', aim: 'foes', look: 'revolve', cost: 0, by: 'atk', power: 0.36, weight: 1.2, back: 1100, beats: [480, 420, 360, 330] },
  clings: { name: 'GETS ON YOU', text: '', aim: 'foe', look: 'dust', cost: 0, by: 'mag', power: 0.6, back: 700, beats: [420] },
  achoo: { name: 'AH. AH. CHOO', text: '', aim: 'foes', look: 'dust', cost: 0, by: 'mag', power: 0.44, back: 700, beats: [900] },
  headsyou: { name: 'HEADS', text: '', aim: 'foe', look: 'bump', cost: 0, by: 'atk', power: 1, back: 700 },
  tailsyou: { name: 'TAILS. HEADS. TAILS', text: '', aim: 'foe', look: 'snip', cost: 0, by: 'atk', power: 0.42, back: 640, beats: [360, 360] },
  mutes: { name: 'MUTE', text: '', aim: 'foe', look: 'ring', cost: 0, by: 'mag', power: 0.95, shove: 1.2, back: 980 },
  channels: { name: 'THERE’S NOTHING ON. THERE’S NOTHING ON', text: '', aim: 'foes', look: 'zap', cost: 0, by: 'mag', power: 0.46, back: 760, beats: [560] },
  sucksup: { name: 'GETS RIGHT INTO THE CORNERS', text: '', aim: 'foe', look: 'dust', cost: 0, by: 'atk', power: 1.3, shove: 1.4, back: 1250 },
  flexes: { name: 'THE FLEX', text: '', aim: 'foe', look: 'cord', cost: 0, by: 'atk', power: 0.48, back: 620, beats: [380, 380] },
  beaterbar: { name: 'BEATS. AS IT SWEEPS', text: '', aim: 'foes', look: 'quake', cost: 0, by: 'atk', power: 0.36, back: 740, beats: [360, 360, 360] },
  fullbag: { name: 'ITS BAG’S FULL', text: '', aim: 'foes', look: 'dust', cost: 0, by: 'mag', power: 0.96, back: 1350 },
  setting9: { name: 'HAS FOUND ANOTHER SETTING', text: '', aim: 'self', look: 'hold', cost: 0, winds: 'deepclean', weight: 0.9 },
  deepclean: { name: 'A DEEP CLEAN', text: '', aim: 'foes', look: 'dust', cost: 0, by: 'mag', power: 0.36, weight: 1.2, back: 1100, beats: [420, 360, 340, 700, 340] },
  // FIVE
  staples: { name: 'STAPLES YOU TO THE DESK', text: '', aim: 'foe', look: 'case', cost: 0, by: 'atk', power: 0.45, back: 760, beats: [360, 360] },
  chomp: { name: 'KER-CHUNK', text: '', aim: 'foe', look: 'axe', cost: 0, by: 'atk', power: 1.3, weight: 1.15, back: 1150 },
  together: { name: 'KEEPS IT TOGETHER', text: '', aim: 'self', look: 'barrier', cost: 0, barrier: 2, weight: 0.8 },
  jams: { name: 'JAMS', text: '', aim: 'self', look: 'hold', cost: 0, winds: 'unjams', weight: 0.9 },
  unjams: { name: 'UNJAMS. ALL AT ONCE', text: '', aim: 'foes', look: 'case', cost: 0, by: 'atk', power: 0.46, weight: 1.2, back: 1000, beats: [380, 380, 380] },
  isit: { name: '“is it my turn?”', text: '', aim: 'foe', look: 'scribble', cost: 0, by: 'mag', power: 0.6, back: 700, beats: [700] },
  likethis: { name: '“is it like this?”', text: '', aim: 'foes', look: 'copy', cost: 0, by: 'mag', power: 0.9, back: 850 },
  smudge: { name: '“you had yours.”', text: '', aim: 'foe', look: 'rub', cost: 0, by: 'atk', power: 0.65, shove: 1, back: 600, beats: [380] },
  stands: { name: 'stands very still, like it was told', text: '', aim: 'self', look: 'barrier', cost: 0, barrier: 2 },
  // Not playing fair
  mine: { name: '“I THINK YOU’LL FIND THAT’S MINE.”', text: '', aim: 'foe', look: 'bump', cost: 0, by: 'atk', power: 0.6, back: 900, trick: 'steals' },
  yourgo: { name: '“YOU WEREN’T USING IT.”', text: '', aim: 'foe', look: 'ring', cost: 0, by: 'mag', power: 0.7, back: 1050, trick: 'steals' },
  connects: { name: '“TRYING. TO CONNECT. ALL OF YOU.”', text: '', aim: 'foes', look: 'cord', cost: 0, by: 'mag', power: 0.5, back: 1000, trick: 'shuffles' },
  nopattern: { name: 'NUMBER TWO. NUMBER NINETY. NUMBER BLUE', text: '', aim: 'foes', look: 'ticket', cost: 0, by: 'mag', power: 0.5, back: 1000, trick: 'shuffles' },
  otherway: { name: '“OTHER WAY!”', text: '', aim: 'foes', look: 'revolve', cost: 0, by: 'atk', power: 0.6, back: 1200, trick: 'round' },
  tipof: { name: '“IT’S ON THE TIP OF YOUR”', text: '', aim: 'foes', look: 'scribble', cost: 0, by: 'mag', power: 0.5, back: 900, trick: 'hides' },
  keeping: { name: '“I SHALL BE KEEPING THOSE.”', text: '', aim: 'foes', look: 'ticket', cost: 0, by: 'mag', power: 0.5, back: 950, trick: 'takes' },
  // Whatever hardly ever turns up
  turnsup: { name: 'TURNS UP', text: '', aim: 'foe', look: 'bump', cost: 0, by: 'atk', power: 1, back: 520 },
  heads: { name: 'HEADS. NO, TAILS. NO, HEADS', text: '', aim: 'foe', look: 'bump', cost: 0, by: 'atk', power: 0.45, back: 600, beats: [380, 380] },
  shines: { name: 'SHINES. (IT’S BLUE)', text: '', aim: 'foes', look: 'cold', cost: 0, by: 'mag', power: 0.7, back: 700 },
  tide: { name: 'BRINGS THE TIDE IN', text: '', aim: 'foes', look: 'wave', cost: 0, by: 'mag', power: 0.8, back: 850 },
  leaps: { name: 'LEAPS', text: '', aim: 'foe', look: 'bump', cost: 0, by: 'atk', power: 1.1, back: 500 },
  tearsoff: { name: 'TEARS OFF A DAY', text: '', aim: 'foes', look: 'ticket', cost: 0, by: 'atk', power: 0.65, back: 620, beats: [420] },
  goon: { name: '“GO ON. YOU HAVE IT.”', text: '', aim: 'foe', look: 'ticket', cost: 0, by: 'mag', power: 1, back: 600 },
  crumbs: { name: 'CRUMBS. EVERYWHERE', text: '', aim: 'foes', look: 'dust', cost: 0, by: 'mag', power: 0.7, back: 800 },
  inside: { name: 'TURNS ITSELF INSIDE OUT', text: '', aim: 'foe', look: 'rub', cost: 0, by: 'atk', power: 0.5, back: 560, beats: [360] },
  static: { name: 'STATIC', text: '', aim: 'foes', look: 'cord', cost: 0, by: 'mag', power: 0.7, back: 700 },
  nextplease: { name: '“NEXT, PLEASE!”', text: '', aim: 'foe', look: 'toll', cost: 0, by: 'atk', power: 0.5, back: 520, beats: [340, 340] },
  unexpected: { name: 'UNEXPECTED ITEM', text: '', aim: 'foes', look: 'copy', cost: 0, by: 'mag', power: 0.7, back: 800 },
  ready: { name: '“i’m ready. i’ve been ready.”', text: '', aim: 'self', look: 'hold', cost: 0, winds: 'me', weight: 0.9 },
  me: { name: '“ME.”', text: '', aim: 'foes', look: 'copy', cost: 0, by: 'mag', power: 0.5, weight: 1.2, back: 1200, beats: [600, 440, 320] },
} satisfies Record<string, Skill>;
export type SkillId = keyof typeof S;
export const SKILLS: Record<SkillId, Skill> = S;
/** Everything it takes two for, soonest first. */
export const DUOS = (Object.keys(S) as SkillId[]).filter((k) => SKILLS[k].duo).sort((a, b) => SKILLS[a].lv! - SKILLS[b].lv!);

export const HERO_IDS = ['ultraguy', 'pip', 'rivet', 'cull', 'tock', 'dash', 'stile'] as const;
export type HeroId = (typeof HERO_IDS)[number];
export interface Stats { hp: number; en: number; atk: number; mag: number; def: number; spd: number }
export interface HeroDef { name: string; about: string; job: string; base: Stats; grow: Stats; fight: SkillId; learns: readonly (readonly [number, SkillId])[]; colour: string }
export const HEROES: Record<HeroId, HeroDef> = {
  ultraguy: { about: 'Doesn’t say much. Turns up, though. Nobody can remember him not being there, and he can’t remember being anywhere else.', name: 'ULTRAGUY', job: 'Hits things', colour: '#f28c28', base: { hp: 64, en: 18, atk: 13, mag: 8, def: 7, spd: 10 }, grow: { hp: 9, en: 3, atk: 2, mag: 1, def: 1, spd: 0.4 }, fight: 'shoot', learns: [[1, 'charge'], [2, 'flame'], [4, 'frost'], [6, 'quake'], [10, 'ring'], [14, 'saw'], [19, 'ultra'], [27, 'volley']] },
  rivet: { about: 'Mends things, mostly things you’d have thrown away. Taught herself on a pier. Always has a flask, and never has the time.', name: 'RIVET', job: 'Fixes things', colour: '#4ab8a8', base: { hp: 74, en: 16, atk: 12, mag: 9, def: 9, spd: 8 }, grow: { hp: 10, en: 3, atk: 1.7, mag: 1.3, def: 1.4, spd: 0.3 }, fight: 'spanner', learns: [[1, 'look'], [1, 'patch'], [5, 'turret'], [7, 'oil'], [11, 'torch'], [15, 'boiler'], [18, 'wallop']] },
  pip: { about: 'Says bwee, and means it. RIVET found it in a box marked SPARES. It has never been spare since.', name: 'PIP', job: 'Bwee', colour: '#7af0c0', base: { hp: 46, en: 28, atk: 7, mag: 12, def: 5, spd: 13 }, grow: { hp: 6, en: 4, atk: 0.8, mag: 1.9, def: 0.8, spd: 0.5 }, fight: 'zap', learns: [[1, 'repair'], [3, 'bwee'], [5, 'barrier'], [6, 'jump'], [8, 'storm'], [16, 'mend'], [26, 'chorus']] },
  cull: { about: 'Used to take things out. Is putting them back. Would rather you didn’t mention it.', name: 'CULL', job: 'Sorry about before', colour: '#b0a0e8', base: { hp: 60, en: 26, atk: 11, mag: 14, def: 7, spd: 9 }, grow: { hp: 8, en: 4, atk: 1.4, mag: 2, def: 1, spd: 0.4 }, fight: 'snip', learns: [[1, 'crop'], [1, 'seen'], [9, 'delete'], [13, 'redraw'], [25, 'straighten']] },
  tock: { about: 'Half of a station clock. The half that’s late. He’d explain, but it’d take him a minute.', name: 'TOCK', job: 'Nearly there', colour: '#f0c050', base: { hp: 56, en: 24, atk: 11, mag: 12, def: 7, spd: 11 }, grow: { hp: 7.5, en: 3.6, atk: 1.7, mag: 1.7, def: 1, spd: 0.45 }, fight: 'toll', learns: [[1, 'hangon'], [1, 'frostbite'], [12, 'catchup'], [15, 'again'], [18, 'strike']] },
  dash: { about: 'Has never once been late. Has never once seen anybody open anything, either.', name: 'DASH', job: 'Early', colour: '#f0605a', base: { hp: 58, en: 22, atk: 12, mag: 10, def: 6, spd: 14 }, grow: { hp: 8.4, en: 3.2, atk: 1.8, mag: 1.5, def: 1, spd: 0.52 }, fight: 'parcel', learns: [[1, 'rounds'], [1, 'returns'], [1, 'elevenses'], [27, 'special'], [29, 'firstclass'], [32, 'xmas']] },
  stile: { about: 'Has let everybody through, and never once been. Knows all the other turnstiles by name.', name: 'STILE', job: 'After you!', colour: '#9ad84a', base: { hp: 72, en: 20, atk: 12, mag: 10, def: 9, spd: 9 }, grow: { hp: 9.6, en: 3.2, atk: 1.75, mag: 1.4, def: 1.35, spd: 0.42 }, fight: 'arms', learns: [[1, 'afteryou'], [1, 'nobarging'], [1, 'mindarm'], [1, 'readmit'], [34, 'allround'], [37, 'countin']] },
};

export const ITEMS = {
  orange: { name: 'ORANGE', text: 'Mends one of you for 50, or a good fifth.', price: 15, aim: 'ally', heal: 50 },
  bun: { name: 'CURRANT BUN', text: 'Mends one of you for 25, or a bit more.', price: 7, aim: 'ally', heal: 25 },
  urn: { name: 'POT OF TEA', text: 'Mends everybody for 40, or about a fifth.', price: 45, aim: 'allies', heal: 40 },
  mint: { name: 'MINT', text: 'Gives one of you back 7 EN, or a bit more. Bit of fluff on it.', price: 12, aim: 'ally', en: 7 },
  crisps: { name: 'CRISPS', text: 'Gives one of you back 15 EN, or a good few.', price: 25, aim: 'ally', en: 15 },
  flask: { name: 'FLASK OF TEA', text: 'Mends one of you for 160, or getting on for half. Still hot.', price: 60, aim: 'ally', heal: 160 },
  battery: { name: 'BATTERY', text: 'Gives one of you back 45 EN, or a good third.', price: 80, aim: 'ally', en: 45 },
  fuse: { name: 'SPARE FUSE', text: 'Gets one of you back up, half mended.', price: 40, aim: 'fallen', revive: 0.5 },
} as const satisfies Record<string, { name: string; text: string; price: number; aim: Aim; heal?: number; en?: number; revive?: number }>;
export type ItemId = keyof typeof ITEMS;
export const ITEM_IDS = Object.keys(ITEMS) as ItemId[];
/** It does what it says, or its share of however much there is of you, whichever's more. (A flask did next to nothing, by the end) */
const SHARE: Partial<Record<ItemId, number>> = { bun: 0.12, orange: 0.22, urn: 0.2, flask: 0.42, mint: 0.08, crisps: 0.16, battery: 0.35 };
export const worthTo = (id: ItemId, most: number): number => { const it = ITEMS[id]; return Math.max('heal' in it ? it.heal : 'en' in it ? it.en : 0, Math.round(most * (SHARE[id] ?? 0))); };
/** What they want for it. It's dearer, the further out you get. */
export const costs = (id: ItemId, ch: number): number => (ch > 1 ? Math.round((ITEMS[id].price * (1 + (ch - 1) * 0.3)) / 5) * 5 : ITEMS[id].price);

/** Where it goes on you: one of each. */
export const SLOTS = { hands: 'IN HAND', body: 'WORN', extra: 'KEEPSAKE' } as const;
export type Slot = keyof typeof SLOTS;
export const SLOT_IDS = Object.keys(SLOTS) as Slot[];
export const STAT_NAMES: Record<keyof Stats, string> = { hp: 'LIFE', en: 'ENERGY', atk: 'ATTACK', mag: 'MAGIC', def: 'DEFENCE', spd: 'SPEED' };
export interface GearDef { name: string; text: string; who: HeroId | 'any'; slot: Slot; gives: Partial<Stats>; price: number; ch: number; /** Not in the shop: somebody's got to come across it. */ found?: boolean; /** How many times round it's from, and what it was the first time. */ tier?: number; of?: BaseGear }
const G = {
  // ONE
  sight: { name: 'BRASS SIGHT', text: 'She’d put a label on it. FOR U.G. DON’T TELL HIM.', who: 'ultraguy', slot: 'hands', gives: { atk: 2, spd: 1 }, price: 30, ch: 1, found: true },
  barrel: { name: 'WIDER BARREL', text: 'More comes out.', who: 'ultraguy', slot: 'hands', gives: { atk: 4 }, price: 60, ch: 1 },
  jumper: { name: 'NAN’S JUMPER', text: 'It’s got a U on the front. The G’s round the back. It ran out of front.', who: 'ultraguy', slot: 'body', gives: { hp: 14, def: 2 }, price: 40, ch: 1, found: true },
  boots: { name: 'STEEL TOECAPS', text: 'For standing up to things.', who: 'ultraguy', slot: 'body', gives: { def: 4 }, price: 45, ch: 1 },
  lights: { name: 'FAIRY LIGHTS', text: 'It’s plugged them into itself.', who: 'pip', slot: 'hands', gives: { mag: 3 }, price: 60, ch: 1, found: true },
  cosy: { name: 'TEA COSY', text: 'It fits. It won’t take it off.', who: 'pip', slot: 'body', gives: { hp: 10, def: 2 }, price: 40, ch: 1, found: true },
  fin: { name: 'SPARE FIN', text: 'In case of losing the other two.', who: 'pip', slot: 'extra', gives: { spd: 3 }, price: 70, ch: 1 },
  mallet: { name: 'RUBBER MALLET', text: 'For things you’d like to still be friends with after.', who: 'rivet', slot: 'hands', gives: { atk: 2, spd: 1 }, price: 60, ch: 1, found: true },
  overalls: { name: 'CLEAN OVERALLS', text: 'Nobody’s ever seen her in them.', who: 'rivet', slot: 'body', gives: { hp: 10, def: 2 }, price: 60, ch: 1, found: true },
  button: { name: 'LUCKY BUTTON', text: 'It’s off something. It was lucky it didn’t get lost.', who: 'any', slot: 'extra', gives: { hp: 8 }, price: 25, ch: 1, found: true },
  whistle: { name: 'TIN WHISTLE', text: 'Two of the holes work.', who: 'any', slot: 'extra', gives: { en: 6 }, price: 25, ch: 1, found: true },
  marrow: { name: 'SECOND PRIZE', text: 'A rosette. It’s for a marrow.', who: 'any', slot: 'extra', gives: { atk: 2, mag: 2 }, price: 60, ch: 1, found: true },
  // TWO
  spanner2: { name: 'THE GOOD SPANNER', text: 'You’re not to borrow it.', price: 140, who: 'rivet', slot: 'hands', gives: { atk: 6 }, ch: 2 },
  mac: { name: 'YELLOW MAC', text: 'It suits him.', price: 130, who: 'ultraguy', slot: 'body', gives: { def: 10 }, ch: 2 },
  bulb: { name: 'BRIGHTER BULB', text: 'It’s had an idea.', price: 150, who: 'pip', slot: 'hands', gives: { mag: 6 }, ch: 2 },
  pencil: { name: '2B PENCIL', text: 'Or not 2B.', price: 150, who: 'cull', slot: 'hands', gives: { mag: 6 }, ch: 2 },
  shell: { name: 'LISTENING SHELL', text: 'You can hear the sea in it. The sea can hear you.', price: 120, who: 'any', slot: 'extra', gives: { mag: 5, en: 6 }, ch: 2, found: true },
  cord: { name: 'CURLY CORD', text: 'It goes boing. It’s very pleased with it.', price: 120, who: 'pip', slot: 'extra', gives: { en: 16, spd: 1 }, ch: 2, found: true },
  sou: { name: 'SOU’WESTER', text: 'IT KEEPS THE RAIN OFF MY EYE. THANK YOU.', price: 120, who: 'cull', slot: 'body', gives: { def: 4, hp: 14 }, ch: 2, found: true },
  // THREE
  belt: { name: 'BIGGER BELT', text: 'It’s got a hook for the kettle.', price: 240, who: 'rivet', slot: 'body', gives: { def: 8 }, ch: 3 },
  coil: { name: 'SPARE COIL', text: 'It hums when he does.', price: 280, who: 'ultraguy', slot: 'hands', gives: { atk: 13 }, ch: 3 },
  scarf: { name: 'LONG SCARF', text: 'IT IS WARM. I DID NOT KNOW.', price: 230, who: 'cull', slot: 'body', gives: { def: 8 }, ch: 3 },
  hammer: { name: 'BIGGER HAMMER', text: 'Same bong, only more of it.', price: 260, who: 'tock', slot: 'hands', gives: { atk: 8 }, ch: 3 },
  mitts: { name: 'MITTENS ON A STRING', text: 'You can’t lose one. You can lose both.', price: 240, who: 'ultraguy', slot: 'body', gives: { def: 12, hp: 16 }, ch: 3, found: true },
  sugar: { name: 'TWO SUGARS', text: 'He’s never liked to say.', price: 240, who: 'tock', slot: 'extra', gives: { hp: 24, mag: 4 }, ch: 3, found: true },
  feather: { name: 'BLUE FEATHER', text: 'It came out early.', price: 240, who: 'any', slot: 'extra', gives: { spd: 2, atk: 4 }, ch: 3, found: true },
  // FOUR
  bubble: { name: 'BUBBLE WRAP', text: 'It keeps popping it.', price: 380, who: 'pip', slot: 'body', gives: { def: 10 }, ch: 4 },
  heart: { name: 'SPARE HEART', text: 'Always have two.', price: 420, who: 'ultraguy', slot: 'extra', gives: { hp: 60 }, ch: 4 },
  apron: { name: 'LEAD APRON', text: 'She’s had it on under everything, this whole time.', price: 400, who: 'rivet', slot: 'extra', gives: { hp: 70 }, ch: 4 },
  ink: { name: 'INDIA INK', text: 'IT DOES NOT RUB OUT. I HAVE CHECKED THAT I AM SURE.', price: 440, who: 'cull', slot: 'hands', gives: { mag: 18 }, ch: 4 },
  spring: { name: 'NEW MAINSPRING', text: 'Nearly on time.', price: 430, who: 'tock', slot: 'extra', gives: { spd: 4 }, ch: 4 },
  star: { name: 'GOLD STAR', text: 'I HAVE STUCK IT WHERE I CAN SEE IT.', price: 400, who: 'cull', slot: 'extra', gives: { hp: 40, mag: 8 }, ch: 4, found: true },
  setsquare: { name: 'SET SQUARE', text: 'For getting things straight with people.', price: 400, who: 'rivet', slot: 'hands', gives: { atk: 13 }, ch: 4, found: true },
  staple: { name: 'BIG STAPLE', text: 'It holds you together. It said it would.', price: 400, who: 'any', slot: 'extra', gives: { def: 9, hp: 20 }, ch: 4, found: true },
  // SIX
  satchel: { name: 'POST BAG', text: 'It’s the strap you want to watch.', price: 500, who: 'dash', slot: 'hands', gives: { atk: 16 }, ch: 6, found: true },
  rubberband: { name: 'RED RUBBER BAND', text: 'There’s always one on the path. There’s never anybody there.', price: 500, who: 'any', slot: 'extra', gives: { spd: 3, atk: 8 }, ch: 6, found: true },
  bolt: { name: 'POLISHED BARREL', text: 'You can see your face in it. He can see his visor.', price: 620, who: 'ultraguy', slot: 'hands', gives: { atk: 22 }, ch: 6 },
  aerial: { name: 'PROPER AERIAL', text: 'It can get the wrestling.', price: 600, who: 'pip', slot: 'hands', gives: { mag: 15 }, ch: 6 },
  cloth: { name: 'LENS CLOTH', text: 'EVERYTHING WAS NOT, IN FACT, FOGGY.', price: 580, who: 'cull', slot: 'body', gives: { def: 15, hp: 20 }, ch: 6 },
  shorts: { name: 'ALL-WEATHER SHORTS', text: 'It’s minus four— it’s fine— it’s FRESH—', price: 560, who: 'dash', slot: 'body', gives: { def: 12, hp: 20 }, ch: 6 },
  // SEVEN: ninety days, and nobody came for it
  telescope: { name: 'SOMEBODY’S TELESCOPE', text: 'It was left on a bench. Everything’s nearer than he thought.', price: 780, who: 'ultraguy', slot: 'hands', gives: { atk: 28 }, ch: 7 },
  balaclava: { name: 'BALACLAVA', text: 'Somebody’s nan knitted it. It’s only got the one hole. It’ll do for the aerial.', price: 720, who: 'pip', slot: 'body', gives: { def: 17, hp: 26 }, ch: 7 },
  trolley: { name: 'SOMEBODY’S TROLLEY', text: 'It pulls to the left— so do I— we’ll get on—', price: 760, who: 'dash', slot: 'hands', gives: { atk: 25 }, ch: 7 },
  oddsocks: { name: 'A PAIR OF ODD SOCKS', text: 'One’s got whales on. They’ve grown on each other.', price: 700, who: 'any', slot: 'extra', gives: { hp: 40, def: 12 }, ch: 7, found: true },
  billfeather: { name: 'BILL’S FEATHER', text: 'He’s got others. He was very clear about it.', price: 700, who: 'any', slot: 'extra', gives: { spd: 3, mag: 12 }, ch: 7, found: true },
  // NINE: milk, eggs, bread
  nib: { name: 'FOUNTAIN NIB', text: 'You’ve got to press quite hard. He does.', price: 1080, who: 'ultraguy', slot: 'hands', gives: { atk: 42 }, ch: 9 },
  jiffy: { name: 'PADDED ENVELOPE', text: 'DO NOT BEND. He’d no plans to.', price: 1060, who: 'ultraguy', slot: 'body', gives: { def: 34, hp: 50 }, ch: 9 },
  firstclass: { name: 'FIRST CLASS SACK', text: 'It gets there the next day— it gets there the day BEFORE—', price: 1040, who: 'dash', slot: 'hands', gives: { atk: 40 }, ch: 9 },
  windowed: { name: 'WINDOWED JACKET', text: 'You can see what’s in it— it’s me—', price: 1000, who: 'dash', slot: 'body', gives: { def: 25, hp: 42 }, ch: 9 },
  goldarms: { name: 'BRASS ARMS', text: 'They were on a hotel! It was REVOLVING! Imagine!', price: 1020, who: 'stile', slot: 'hands', gives: { atk: 33 }, ch: 9 },
  doormat: { name: 'COME IN, COME IN', text: 'It’s like WELCOME, only it MEANS it!', price: 980, who: 'stile', slot: 'body', gives: { def: 26, hp: 46 }, ch: 9 },
  torque: { name: 'THE EVEN BETTER SPANNER', text: 'She said there wasn’t one. She was being polite about the last one.', price: 1040, who: 'rivet', slot: 'hands', gives: { atk: 40 }, ch: 9 },
  boiler: { name: 'BOILER SUIT', text: 'It’s got forty pockets, and she knows what’s in thirty-nine.', price: 1000, who: 'rivet', slot: 'body', gives: { def: 30, hp: 48 }, ch: 9 },
  bobble: { name: 'NEW TEA COSY', text: 'With a bobble on. She did it with one hand, holding up a mill.', price: 900, who: 'pip', slot: 'body', gives: { def: 26, hp: 48, mag: 8 }, ch: 9, found: true },
  thirdbutton: { name: 'A THIRD BUTTON', text: 'I ONLY HAD TWO. IT REMEMBERED ME AS HAVING THREE. I AM KEEPING IT.', price: 900, who: 'cull', slot: 'body', gives: { def: 30, hp: 52, mag: 20 }, ch: 9, found: true },
  minutehand: { name: 'THE MINUTE HAND', text: 'It came off in his hand. It seemed a shame to put it down.', price: 900, who: 'tock', slot: 'hands', gives: { atk: 30, mag: 16 }, ch: 9, found: true },
  beachball: { name: 'THE BALL', text: 'It wants you to have it. It wants you to throw it back.', price: 900, who: 'any', slot: 'extra', gives: { atk: 16, spd: 3 }, ch: 9, found: true },
  mintstamp: { name: 'A STAMP, NEVER STUCK', text: 'You could go anywhere with that.', price: 900, who: 'any', slot: 'extra', gives: { hp: 80, def: 12 }, ch: 9, found: true },
  // ODD JOBS: not in any shop, and nobody'll mind if you never find them
  sofathing: { name: 'THE THING YOU LOST', text: 'It was down there the whole time. He’d stopped looking. It’s got his name on it, in biro.', price: 0, who: 'ultraguy', slot: 'hands', gives: { atk: 58, spd: 4 }, ch: 10, found: true },
  pointyhat: { name: 'A POINTY HAT', text: 'It’s one of them, now. They had a meeting.', price: 0, who: 'pip', slot: 'body', gives: { def: 34, hp: 80, mag: 22 }, ch: 10, found: true },
  firstprize: { name: 'FIRST PRIZE', text: 'It’s red, this one. She’s got it on the inside of her overalls, where nobody can see her looking at it.', price: 0, who: 'rivet', slot: 'extra', gives: { atk: 20, hp: 110, def: 14 }, ch: 10, found: true },
  anchor: { name: 'TARRY’S ANCHOR', text: 'IT IS FOR STAYING WHERE YOU ARE. I AM USING IT FOR THE OTHER THING.', price: 0, who: 'cull', slot: 'hands', gives: { mag: 40, atk: 20, def: 10 }, ch: 10, found: true },
  elevenses: { name: 'ELEVENSES', text: 'A tin, with a slice in it, and a flask lid. It’s always just about time for it.', price: 0, who: 'tock', slot: 'extra', gives: { hp: 100, mag: 20, spd: 4 }, ch: 10, found: true },
  lastpost: { name: 'AN EMPTY BAG', text: 'There’s nothing IN it— I’ve LOOKED— there’s NOTHING IN IT— I can go so FAST—', price: 0, who: 'dash', slot: 'hands', gives: { atk: 56, spd: 3 }, ch: 10, found: true },
  afteryou: { name: 'AFTER YOU', text: 'A little brass plate, off a door! It’s for the person coming the OTHER way! That’s ME!', price: 0, who: 'stile', slot: 'extra', gives: { hp: 120, def: 20, spd: 3 }, ch: 10, found: true },
  thelot: { name: 'THE LOT', text: 'It’s a stamp that says SEEN. There’s one of everything in the book, and she’s stamped every one.', price: 0, who: 'any', slot: 'extra', gives: { atk: 16, mag: 16, def: 16, spd: 4, en: 30 }, ch: 10, found: true },
  // HARDLY EVER: off something you'll not see again
  goodpenny: { name: 'A GOOD PENNY', text: 'It’s the same one. It’s turned over.', price: 0, who: 'any', slot: 'extra', gives: { atk: 4, def: 3, spd: 1 }, ch: 1, found: true },
  bitofmoon: { name: 'A BIT OF MOON', text: 'It’s blue. It said it wouldn’t happen again.', price: 0, who: 'any', slot: 'extra', gives: { mag: 9, en: 14 }, ch: 2, found: true },
  extraday: { name: 'AN EXTRA DAY', text: 'For all the things you were going to do if you had one.', price: 0, who: 'any', slot: 'extra', gives: { spd: 4, hp: 28 }, ch: 3, found: true },
  lastbiscuit: { name: 'THE LAST BISCUIT', text: 'Nobody’s going to eat it. It’s just nice to be asked.', price: 0, who: 'any', slot: 'extra', gives: { hp: 70, def: 8 }, ch: 4, found: true },
  pairofsocks: { name: 'BOTH SOCKS', text: 'They hadn’t seen each other in years. Look at them.', price: 0, who: 'any', slot: 'extra', gives: { def: 14, spd: 3, hp: 24 }, ch: 7, found: true },
  nowaiting: { name: 'A SIGN THAT SAYS NO WAITING', text: 'Everybody thinks it means the other thing.', price: 0, who: 'any', slot: 'extra', gives: { atk: 16, mag: 14, spd: 3 }, ch: 9, found: true },
  // EIGHT: refreshments are available
  newarms: { name: 'CHROME ARMS', text: 'Ooh! You can see everybody coming!', price: 860, who: 'stile', slot: 'hands', gives: { atk: 24 }, ch: 8 },
  welcomemat: { name: 'WELCOME MAT', text: 'It says WELCOME. It’s always wanted to say WELCOME.', price: 840, who: 'stile', slot: 'body', gives: { def: 18, hp: 34 }, ch: 8 },
  bellmouth: { name: 'SPEAKING TRUMPET', text: 'It’s for telling people things. He uses it for the other thing.', price: 940, who: 'ultraguy', slot: 'hands', gives: { atk: 35 }, ch: 8 },
  sacktruck: { name: 'SACK TRUCK', text: 'Two wheels— no brakes— RIVET would HATE it—', price: 900, who: 'dash', slot: 'hands', gives: { atk: 32 }, ch: 8 },
  tabard: { name: 'STEWARD’S TABARD', text: 'It says ASK ME. Nobody’s going to get much.', price: 920, who: 'ultraguy', slot: 'body', gives: { def: 27, hp: 40 }, ch: 8 },
  gaiters: { name: 'SHINY GAITERS', text: 'Dogs can’t— well they CAN— but they don’t LIKE it—', price: 860, who: 'dash', slot: 'body', gives: { def: 18, hp: 32 }, ch: 8 },
  ticketroll: { name: 'A ROLL OF TICKETS', text: 'There’s a number on every one of them, and it’s always the wrong one.', price: 850, who: 'any', slot: 'extra', gives: { spd: 3, atk: 14 }, ch: 8, found: true },
  cushion: { name: 'BLOW-UP CUSHION', text: 'For the long wait. It’s got a slow puncture, but so has everybody.', price: 850, who: 'any', slot: 'extra', gives: { hp: 70, def: 10 }, ch: 8, found: true },
  hiviz: { name: 'HIGH-VIS', text: 'He’s orange already. Now he’s orange TWICE.', price: 640, who: 'ultraguy', slot: 'body', gives: { def: 20, hp: 30 }, ch: 6 },
} satisfies Record<string, GearDef>;
export type BaseGear = keyof typeof G;
/** The same things, next time round, are better things. */
export type GearId = BaseGear | `${BaseGear}${'+' | '++' | '+++'}`;
/** What it was the first time round. */
export const GEAR_IDS = Object.keys(G) as BaseGear[];
export const TIERS = 3;
/** How much there is to go round: about what the best of it was, the last time, and a bit more. */
const ROOM: Record<Slot, number> = { hands: 42, body: 56, extra: 42 }, WORTH: Stats = { hp: 1 / 2.2, en: 0.7, atk: 1, mag: 1, def: 1, spd: 4 };
export const worthOf = (x: Partial<Stats>): number => (Object.entries(x) as [keyof Stats, number][]).reduce((n, [k, v]) => n + v * WORTH[k], 0);
function plus(id: BaseGear, tier: number): GearDef {
  const d = (G as Record<BaseGear, GearDef>)[id], best = d.ch > 9, room = (best ? worthOf(d.gives) * 1.45 : ROOM[d.slot] * (1.04 + 0.05 * d.ch)) * (1 + 0.35 * (tier - 1)), gives: Partial<Stats> = {};
  // Quick's only ever a bit quicker. The rest's shared out the way it was, and if there's no rest, it's good for you
  if (d.gives.spd) gives.spd = d.gives.spd + tier;
  const left = Math.max(0, room - (gives.spd ?? 0) * WORTH.spd), rest = (Object.entries(d.gives) as [keyof Stats, number][]).filter(([k]) => k !== 'spd'), all = worthOf(Object.fromEntries(rest));
  if (!rest.length) gives.hp = Math.round(left / WORTH.hp); else for (const [k, v] of rest) gives[k] = Math.round((v * left) / all);
  return { ...d, name: d.name + '+'.repeat(tier), gives, price: d.price && Math.round((900 + d.ch * 160) * (1 + 0.3 * (tier - 1)) / 10) * 10, tier, of: id };
}
export const GEAR = { ...G, ...Object.fromEntries(GEAR_IDS.flatMap((id) => [1, 2, 3].map((t) => [id + '+'.repeat(t), plus(id, t)]))) } as Record<GearId, GearDef>;
export const baseOf = (id: GearId): BaseGear => GEAR[id].of ?? (id as BaseGear);
/** What it does for you, in words. */
export const gearDoes = (id: GearId): string => (Object.entries(GEAR[id].gives) as [keyof Stats, number][]).map(([k, n]) => `${STAT_NAMES[k]} ${n > 0 ? '+' : '−'}${Math.abs(n)}`).join(', ');

/** Somebody who isn't in the party having their turn. `does`: MENDs everybody, gives them EN, or a GO each, or a GUARD; shoves it out of its place (GRIP); or HITs it. */
export interface Friend { at: number; who: string; name: string; say: string; does: 'mend' | 'en' | 'go' | 'guard' | 'grip' | 'hit' }
export interface FoeDef {
  name: string;
  stats: Omit<Stats, 'en'>;
  weak: readonly El[];
  /** Weak hits it takes before it loses its place. */
  grip: number;
  moves: readonly (readonly [SkillId, number])[];
  /** What a boss does instead, once it's half way down. */
  later?: readonly (readonly [SkillId, number])[];
  xp: number;
  bolts: number;
  drop?: readonly [ItemId, number];
  /** Off the ground. */
  flies?: boolean;
  /** Won't let you run, digs in at half life, and gets harder to shift. */
  boss?: boolean;
  /** What it says at half life. */
  cry?: string;
  size?: number;
  /** How far down it is when help turns up (half way, if it doesn't say). */
  helpAt?: number;
  /** Can't be beaten, once it's half way down. You've all got to WAIT, one after the other, and let it go first. */
  yields?: boolean;
  /** Finishes one of you off for good, each time it's down to this much life. And lets go of all of you, at this much. */
  seals?: readonly number[];
  unseals?: number;
  /** Who turns up and has a go, on your side, once it's down to that much. In order. */
  friends?: readonly Friend[];
  /** One you can leave till later, and it'll have been getting ready (src/game/tough.ts). */
  grows?: boolean;
  /** Hardly ever turns up, and doesn't stop long: it's off after so many goes. See it off first, and you've got what it had on it. */
  off?: number;
  prize?: BaseGear;
  /** Has timing to it: you can dodge it, and PUSH IN (src/game/timing.ts). */
  timed?: boolean;
}
const F = {
  // ONE: the wood
  bud: { name: 'LATE BLOOMER', timed: true, stats: { hp: 26, atk: 14, mag: 8, def: 4, spd: 8 }, weak: ['fire', 'shot'], grip: 2, moves: [['bump', 6], ['spores', 1]], xp: 4, bolts: 6, drop: ['bun', 0.25] },
  mossback: { name: 'MOSSBACK', timed: true, stats: { hp: 56, atk: 20, mag: 15, def: 9, spd: 6 }, weak: ['fire', 'spark'], grip: 3, moves: [['bump', 5], ['spores', 3], ['tuck', 2]], xp: 8, bolts: 9, drop: ['orange', 0.25] },
  moth: { name: 'PAPER MOTH', timed: true, stats: { hp: 28, atk: 16, mag: 12, def: 4, spd: 12 }, weak: ['fire', 'shot'], grip: 2, moves: [['flap', 6], ['dust', 2]], xp: 5, bolts: 6, flies: true },
  stump: { name: 'OLD GRUDGE', timed: true, stats: { hp: 80, atk: 25, mag: 12, def: 8, spd: 7 }, weak: ['fire', 'cut'], grip: 3, moves: [['bump', 4], ['axe', 3], ['root', 2]], xp: 13, bolts: 12, drop: ['crisps', 0.2] },
  weevil: { name: 'LESSER WEEVIL', timed: true, stats: { hp: 44, atk: 19, mag: 12, def: 7, spd: 10 }, weak: ['fire', 'clang'], grip: 2, moves: [['nibble', 5], ['bump', 3], ['tuck', 1]], xp: 8, bolts: 9, drop: ['bun', 0.25] },
  gnome: { name: 'PATIENT GNOME', timed: true, stats: { hp: 110, atk: 34, mag: 16, def: 13, spd: 8 }, weak: ['clang', 'frost'], grip: 3, moves: [['cast', 5], ['rod', 3], ['tuck', 1]], xp: 13, bolts: 16, drop: ['mint', 0.25] },
  tout: { name: 'TICKET TOUT', timed: true, stats: { hp: 46, atk: 18, mag: 18, def: 6, spd: 11 }, weak: ['spark', 'clang'], grip: 2, moves: [['ticket', 5], ['pushin', 3], ['bump', 3]], xp: 9, bolts: 20, drop: ['fuse', 0.12] },
  headtout: { name: 'HEAD TOUT', timed: true, stats: { hp: 335, atk: 22, mag: 18, def: 6, spd: 11 }, weak: ['fire', 'shot'], grip: 3, moves: [['ticket', 5], ['bump', 4], ['pushin', 2]], xp: 34, bolts: 60, boss: true, cry: 'HEAD TOUT: “ALL SALES FINAL!”', size: 1.35 },
  grind: { name: 'THE DAILY GRIND', timed: true, stats: { hp: 260, atk: 20, mag: 15, def: 8, spd: 10 }, weak: ['fire', 'clang'], grip: 3, moves: [['same', 5], ['flour', 3]], later: [['same', 4], ['flour', 2], ['comes', 3]], xp: 60, bolts: 70, boss: true, cry: 'THE DAILY GRIND picks up a bit.', size: 1 },
  firstcome: { name: 'FIRST COME', timed: true, stats: { hp: 430, atk: 41, mag: 24, def: 11, spd: 13 }, weak: ['spark', 'frost'], grip: 3, moves: [['afterme', 5], ['ticket', 3], ['pushin', 2], ['mine', 3]], later: [['afterme', 5], ['noafter', 3], ['pushin', 2], ['mine', 4]], xp: 38, bolts: 80, boss: true, cry: 'FIRST COME: “I was HERE FIRST!”', size: 1.2 },
  firstserved: { name: 'FIRST SERVED', timed: true, stats: { hp: 430, atk: 39, mag: 26, def: 12, spd: 12 }, weak: ['clang', 'fire'], grip: 3, moves: [['noafter', 4], ['ticket', 4], ['bump', 2]], later: [['noafter', 5], ['afterme', 3], ['ticket', 2]], xp: 38, bolts: 80, boss: true, cry: 'FIRST SERVED: “I was ABOUT to be here first!”', size: 1.2 },
  turnstile: { name: 'TURNSTILE', timed: true, stats: { hp: 820, atk: 43, mag: 16, def: 12, spd: 13 }, weak: ['clang', 'spark', 'frost'], grip: 5, moves: [['arm', 5], ['stamp', 4], ['hold', 2]], later: [['arm', 3], ['triple', 3], ['stamp', 3], ['hold', 4]], xp: 120, bolts: 150, boss: true, cry: 'TURNSTILE: “ONE. AT. A. TIME.”', size: 0.86 },
  fingerpost: { name: 'THE FINGERPOST', timed: true, stats: { hp: 520, atk: 34, mag: 18, def: 10, spd: 12 }, weak: ['fire', 'cut', 'spark'], grip: 4, moves: [['thisway', 5], ['thatway', 4]], later: [['thisway', 4], ['thatway', 4], ['spinsround', 3]], xp: 60, bolts: 70, boss: true, cry: 'THE FINGERPOST: “LEFT! NO! THE OTHER LEFT!”', size: 0.95 },
  // TWO: the cliff road, and the EXCHANGE
  gull: { name: 'HOLDING GULL', timed: true, stats: { hp: 95, atk: 40, mag: 27, def: 10, spd: 14 }, weak: ['shot', 'spark'], grip: 2, moves: [['peck', 6], ['swoop', 3]], xp: 20, bolts: 16, flies: true, drop: ['crisps', 0.15] },
  kiosk: { name: 'ENGAGED KIOSK', timed: true, stats: { hp: 170, atk: 44, mag: 33, def: 17, spd: 8 }, weak: ['clang', 'fire'], grip: 3, moves: [['slam', 5], ['tune', 3], ['tuck', 2]], xp: 30, bolts: 24, drop: ['fuse', 0.12] },
  eel: { name: 'CROSSED LINE', timed: true, stats: { hp: 120, atk: 37, mag: 39, def: 10, spd: 12 }, weak: ['cut', 'frost'], grip: 2, moves: [['tangle', 5], ['bump', 3]], xp: 24, bolts: 18, drop: ['orange', 0.25] },
  hermit: { name: 'HERMIT', timed: true, stats: { hp: 150, atk: 43, mag: 32, def: 21, spd: 7 }, weak: ['frost', 'clang'], grip: 3, moves: [['bump', 5], ['splash', 3], ['tuck', 2]], xp: 28, bolts: 22, drop: ['flask', 0.12] },
  limpet: { name: 'LIMPET', timed: true, stats: { hp: 130, atk: 41, mag: 28, def: 27, spd: 6 }, weak: ['fire', 'clang'], grip: 4, moves: [['clamp', 5], ['tuck', 2], ['splash', 1]], xp: 27, bolts: 20, drop: ['orange', 0.3] },
  answerphone: { name: 'THE ANSWERPHONE', timed: true, stats: { hp: 1150, atk: 50, mag: 47, def: 17, spd: 13 }, weak: ['cut', 'clang', 'shot'], grip: 5, moves: [['tone', 5], ['playback', 4], ['winds_back', 1]], later: [['tone', 3], ['playback', 4], ['full', 3], ['winds_back', 1]], xp: 150, bolts: 160, boss: true, cry: 'THE ANSWERPHONE: “THERE IS. NOBODY. HERE.”', size: 0.95 },
  operator: { name: 'THE OPERATOR', timed: true, stats: { hp: 2070, atk: 57, mag: 55, def: 16, spd: 15 }, weak: ['cut', 'spark', 'clang'], grip: 6, moves: [['transfer', 5], ['engaged', 4], ['please', 2], ['connects', 4]], later: [['transfer', 4], ['engaged', 3], ['please', 4], ['connects', 5]], xp: 260, bolts: 260, boss: true, cry: 'THE OPERATOR: “your call. is. IMPORTANT.”', size: 0.95 },
  fret: { name: 'THE SEA FRET', timed: true, stats: { hp: 1500, atk: 50, mag: 50, def: 15, spd: 14 }, weak: ['fire', 'spark', 'shot'], grip: 5, moves: [['whatifs', 5], ['rollsin', 4], ['bites', 3]], later: [['whatifs', 4], ['rollsin', 3], ['bites', 3], ['worsens', 4]], xp: 170, bolts: 170, boss: true, cry: 'THE SEA FRET: “I KNEW it. I KNEW something would HAPPEN.”', size: 1, flies: true },
  // THREE: the works of the clock
  snowman: { name: 'STILL STANDING', timed: true, stats: { hp: 260, atk: 69, mag: 58, def: 20, spd: 9 }, weak: ['fire', 'clang'], grip: 3, moves: [['snowball', 5], ['flurry', 3]], xp: 46, bolts: 34, drop: ['flask', 0.15] },
  case: { name: 'LEFT LUGGAGE', timed: true, stats: { hp: 230, atk: 72, mag: 38, def: 26, spd: 12 }, weak: ['cut', 'shot'], grip: 3, moves: [['snap', 6], ['tuck', 2]], xp: 44, bolts: 42, drop: ['battery', 0.12] },
  cog: { name: 'LOOSE COG', timed: true, stats: { hp: 210, atk: 71, mag: 50, def: 27, spd: 14 }, weak: ['clang', 'spark'], grip: 2, moves: [['grind', 6], ['pushin', 2]], xp: 42, bolts: 30, flies: true },
  commuter: { name: 'LATE COMMUTER', timed: true, stats: { hp: 240, atk: 62, mag: 65, def: 18, spd: 13 }, weak: ['spark', 'fire'], grip: 3, moves: [['tut', 5], ['bump', 4], ['pushin', 2]], xp: 48, bolts: 40, drop: ['fuse', 0.15] },
  cuckoo: { name: 'THE CUCKOO', timed: true, stats: { hp: 2150, atk: 78, mag: 74, def: 20, spd: 18 }, weak: ['shot', 'fire', 'cut'], grip: 5, moves: [['pecks', 5], ['three', 4], ['early', 2]], later: [['pecks', 3], ['three', 4], ['early', 2], ['practise', 3]], xp: 300, bolts: 280, boss: true, cry: 'THE CUCKOO: “NOW! IS IT NOW! IT’S NOW! IT’S NOW!”', size: 0.95 },
  tick: { name: 'TICK', timed: true, stats: { hp: 2900, atk: 93, mag: 90, def: 24, spd: 19 }, weak: ['clang', 'frost', 'shot'], grip: 6, moves: [['bong', 5], ['late', 4], ['early', 3], ['windup', 2], ['yourgo', 4]], later: [['bong', 4], ['late', 3], ['early', 3], ['windup', 4], ['yourgo', 5]], xp: 460, bolts: 420, boss: true, cry: 'TICK: “It’s all got to be ON TIME!”', size: 1.5 },
  leaves: { name: 'LEAVES ON THE LINE', timed: true, stats: { hp: 3000, atk: 84, mag: 82, def: 24, spd: 17 }, weak: ['fire', 'frost', 'cut'], grip: 6, moves: [['rakes', 5], ['slippery', 4], ['cancelled', 3]], later: [['rakes', 4], ['slippery', 3], ['cancelled', 2], ['gusts', 4]], xp: 380, bolts: 320, boss: true, cry: 'LEAVES ON THE LINE rustles. It’s not a nice sort of a rustle.', size: 0.95 },
  // FOUR: the back of the queue
  idea: { name: 'GOOD IDEA', timed: true, stats: { hp: 340, atk: 83, mag: 88, def: 25, spd: 14 }, weak: ['cut', 'shot'], grip: 2, moves: [['whatif', 4], ['bump', 4]], xp: 76, bolts: 50, flies: true, drop: ['battery', 0.12] },
  scribble: { name: 'SCRIBBLE', timed: true, stats: { hp: 360, atk: 93, mag: 81, def: 24, spd: 16 }, weak: ['cut', 'fire'], grip: 3, moves: [['doodle', 5], ['bump', 4], ['pushin', 1]], xp: 80, bolts: 52 },
  rubber: { name: 'RUBBER', timed: true, stats: { hp: 480, atk: 100, mag: 61, def: 38, spd: 10 }, weak: ['fire', 'cut'], grip: 3, moves: [['rubout', 6], ['tuck', 2]], xp: 92, bolts: 60, drop: ['flask', 0.2] },
  inkblot: { name: 'BLOT', timed: true, stats: { hp: 420, atk: 83, mag: 95, def: 30, spd: 11 }, weak: ['frost', 'spark'], grip: 3, moves: [['blot', 4], ['bump', 4]], xp: 88, bolts: 56, drop: ['fuse', 0.15] },
  redpen: { name: 'THE RED PEN', timed: true, stats: { hp: 3700, atk: 90, mag: 86, def: 30, spd: 18 }, weak: ['fire', 'frost', 'clang'], grip: 6, moves: [['strikes', 5], ['underline', 4], ['seeme', 3]], later: [['strikes', 4], ['underline', 4], ['seeme', 2], ['marks', 3]], xp: 620, bolts: 420, boss: true, cry: 'THE RED PEN: “It’s not that I’m ANGRY.”', size: 0.95 },
  stapler: { name: 'THE STAPLER', timed: true, stats: { hp: 4500, atk: 104, mag: 88, def: 38, spd: 17 }, weak: ['spark', 'fire', 'shot'], grip: 7, moves: [['staples', 5], ['chomp', 4], ['together', 2]], later: [['staples', 4], ['chomp', 3], ['together', 1], ['jams', 3]], xp: 700, bolts: 500, boss: true, cry: 'THE STAPLER: “KEEP IT. TOGETHER.”', size: 0.95 },
  backlog: { name: 'THE BACKLOG', timed: true, stats: { hp: 5200, atk: 86, mag: 80, def: 36, spd: 15 }, weak: ['fire', 'clang', 'spark'], grip: 7, moves: [['file', 5], ['papers', 4], ['heap', 2]], later: [['file', 4], ['papers', 4], ['heap', 4]], xp: 900, bolts: 500, boss: true, cry: 'THE BACKLOG has got rather a lot on.', size: 0.9, helpAt: 0.96 },
  writersblock: { name: 'WRITER’S BLOCK', timed: true, stats: { hp: 4100, atk: 92, mag: 86, def: 36, spd: 14 }, weak: ['clang', 'shot', 'spark'], grip: 6, moves: [['crossesout', 5], ['screwsup', 4], ['nothing', 3], ['tipof', 5]], later: [['crossesout', 4], ['screwsup', 3], ['nothing', 2], ['stares', 4], ['tipof', 6]], xp: 600, bolts: 420, boss: true, cry: 'WRITER’S BLOCK: “I HAD IT. IT WAS RIGHT ON THE TIP OF MY”', size: 0.95 },
  // FIVE
  spiderplant: { name: 'THE SPIDER PLANT', timed: true, stats: { hp: 5600, atk: 102, mag: 94, def: 36, spd: 18 }, weak: ['cut', 'fire', 'frost'], grip: 7, moves: [['dangles', 5], ['babies', 4], ['drinks', 3]], later: [['dangles', 4], ['babies', 4], ['drinks', 2], ['wilts', 4]], xp: 740, bolts: 460, boss: true, cry: 'THE SPIDER PLANT: “YOU SAID TUESDAYS. YOU SAID A CUPFUL.”', size: 0.95 },
  next: { name: 'NEXT', timed: true, stats: { hp: 9600, atk: 108, mag: 106, def: 34, spd: 19 }, weak: ['cut', 'frost', 'shot'], grip: 7, moves: [['isit', 5], ['likethis', 4], ['smudge', 4], ['stands', 2], ['ready', 2]], later: [['isit', 5], ['likethis', 4], ['smudge', 3], ['ready', 3]], xp: 0, bolts: 0, boss: true, size: 1.05, yields: true },
  // SIX: the post
  circular: { name: 'JUNK MAIL', timed: true, stats: { hp: 520, atk: 106, mag: 104, def: 34, spd: 18 }, weak: ['fire', 'cut'], grip: 2, moves: [['papercuts', 5], ['leaflets', 3]], xp: 118, bolts: 70, flies: true, drop: ['mint', 0.2] },
  donotbend: { name: 'DO NOT BEND', timed: true, stats: { hp: 760, atk: 116, mag: 80, def: 46, spd: 12 }, weak: ['cut', 'clang'], grip: 3, moves: [['wayup', 5], ['sitson', 3], ['tuck', 2]], xp: 140, bolts: 90, drop: ['flask', 0.25] },
  second: { name: 'SECOND CLASS', timed: true, stats: { hp: 620, atk: 110, mag: 92, def: 38, spd: 14 }, weak: ['frost', 'fire', 'shot'], grip: 3, moves: [['licks', 5], ['bump', 3], ['pushin', 1]], xp: 126, bolts: 76, drop: ['battery', 0.12] },
  chainletter: { name: 'THE CHAIN LETTER', timed: true, stats: { hp: 5200, atk: 116, mag: 112, def: 38, spd: 17 }, weak: ['fire', 'cut', 'clang'], grip: 6, moves: [['rattleschain', 5], ['passiton', 4], ['badluck', 3]], later: [['rattleschain', 4], ['passiton', 3], ['badluck', 2], ['sevencopies', 4]], xp: 900, bolts: 520, boss: true, cry: 'THE CHAIN LETTER: “YOU HAVE BROKEN IT. EVERYBODY SAID YOU WOULD.”', size: 0.95 },
  // SEVEN: what's been handed in
  temper: { name: 'LOST TEMPER', timed: true, stats: { hp: 7200, atk: 128, mag: 124, def: 38, spd: 21 }, weak: ['frost', 'shot', 'cut'], grip: 6, moves: [['stamps', 5], ['notfair', 5]], later: [['stamps', 4], ['notfair', 4], ['counts', 4]], xp: 1200, bolts: 640, boss: true, cry: 'LOST TEMPER: “I’M NOT CROSS! WHO SAID I WAS CROSS!”', size: 1.2 },
  brolly: { name: 'LOST UMBRELLA', timed: true, stats: { hp: 640, atk: 118, mag: 110, def: 38, spd: 19 }, weak: ['cut', 'fire'], grip: 2, moves: [['pokes', 5], ['opensup', 3]], xp: 150, bolts: 86, flies: true, drop: ['mint', 0.2] },
  oddglove: { name: 'ODD GLOVE', timed: true, stats: { hp: 700, atk: 120, mag: 90, def: 40, spd: 17 }, weak: ['shot', 'cut'], grip: 3, moves: [['slaps', 5], ['holdshands', 3]], xp: 158, bolts: 90, drop: ['bun', 0.25] },
  hatstand: { name: 'HAT STAND', timed: true, stats: { hp: 980, atk: 126, mag: 96, def: 50, spd: 11 }, weak: ['fire', 'clang'], grip: 4, moves: [['topples', 5], ['hatsoff', 4]], xp: 190, bolts: 110, drop: ['flask', 0.25] },
  // NINE: whatever's at the end of things
  dots: { name: 'AND SO ON', timed: true, stats: { hp: 1120, atk: 178, mag: 158, def: 58, spd: 27 }, weak: ['shot', 'clang'], grip: 3, moves: [['dotdotdot', 5], ['andsoon', 3]], xp: 150, bolts: 132, drop: ['mint', 0.22] },
  dustsheet: { name: 'DUST SHEET', timed: true, stats: { hp: 1420, atk: 176, mag: 164, def: 62, spd: 22 }, weak: ['fire', 'cut', 'frost'], grip: 4, moves: [['putsaway', 5], ['coversup', 4]], xp: 165, bolts: 140, drop: ['flask', 0.2] },
  tidybow: { name: 'NEAT LITTLE BOW', timed: true, stats: { hp: 1180, atk: 180, mag: 142, def: 56, spd: 29 }, weak: ['cut', 'fire', 'clang'], grip: 3, moves: [['tiesoff', 5], ['doubleknot', 4]], xp: 155, bolts: 136, drop: ['battery', 0.14] },
  seal: { name: 'THE SEAL', timed: true, stats: { hp: 9200, atk: 176, mag: 168, def: 60, spd: 28 }, weak: ['fire', 'shot', 'clang'], grip: 7, moves: [['ballgame', 5], ['arfarf', 4], ['claps', 3]], later: [['ballgame', 4], ['arfarf', 3], ['claps', 3], ['goodboy', 4]], xp: 1500, bolts: 1200, boss: true, cry: 'THE SEAL: “ARF.”', size: 0.95, helpAt: 0.55 },
  guy: { name: 'GUY', timed: true, stats: { hp: 12200, atk: 180, mag: 172, def: 60, spd: 30 }, weak: ['shot', 'clang', 'spark'], grip: 7, moves: [['onlyshot', 5], ['thankyou', 5], ['hadyourturn', 3]], later: [['onlyshot', 4], ['thankyou', 4], ['hadyourturn', 3], ['sorry', 4]], xp: 1800, bolts: 0, boss: true, cry: 'GUY: “You’re very good at this. You must have had a lot of practice.”', size: 1.3 },
  fullstop: { name: 'THE FULL STOP', timed: true, stats: { hp: 16000, atk: 186, mag: 180, def: 62, spd: 36 }, weak: ['shot', 'cut', 'spark', 'clang'], grip: 9, moves: [['rollsup', 5], ['stopstop', 4], ['thatsthat', 3]], later: [['rollsup', 4], ['stopstop', 4], ['thatsthat', 3], ['goesquiet', 4]], xp: 2600, bolts: 1500, boss: true, cry: 'THE FULL STOP: “IT’S A NICE PLACE TO STOP. LOOK AT IT.”', size: 0.95, helpAt: 0.62, seals: [0.9, 0.76, 0.52, 0.4, 0.28], unseals: 0.16 },
  ending: { name: 'THE END', timed: true, stats: { hp: 27000, atk: 190, mag: 184, def: 62, spd: 37 }, weak: ['shot', 'cut', 'fire', 'frost', 'spark', 'clang'], grip: 10, moves: [['turnsover', 5], ['lastword', 4], ['andfinally', 4]], later: [['turnsover', 4], ['lastword', 4], ['andfinally', 4], ['shutsit', 4]], xp: 5200, bolts: 2500, boss: true, cry: 'THE END: “WHY WON’T YOU BE FINISHED?”', size: 0.84, friends: [
    { at: 0.9, who: 'hob', name: 'HOB', say: 'I’ve only had half of it! You have the other half!', does: 'mend' },
    { at: 0.8, who: 'tarry', name: 'CAPTAIN TARRY', say: 'Tide’s IN! Stand clear of the front!', does: 'grip' },
    { at: 0.69, who: 'hetty', name: 'HETTY', say: 'ALL ABOARD! That means YOU! And YOU! And YOU!', does: 'go' },
    { at: 0.58, who: 'edie', name: 'EDIE', say: 'You’ll not have eaten. It’s coffee and walnut.', does: 'en' },
    { at: 0.47, who: 'misslay', name: 'MISS LAY', say: 'I’ve a stamp for this, dear. *FOUND.* All of you.', does: 'guard' },
    { at: 0.37, who: 'des', name: 'DES', say: 'Seven bacon rolls! Sorry about the wait!', does: 'mend' },
    { at: 0.27, who: 'seal', name: 'THE SEAL', say: 'ARF!', does: 'hit' },
    { at: 0.18, who: 'mayor', name: 'THE MAYOR', say: 'And in CONCLUSION, I should like to say NOT YET!', does: 'go' },
    { at: 0.1, who: 'guy', name: 'GUY', say: 'It’s my go, I think. I jump over a thing.', does: 'hit' },
  ] },
  // EIGHT: take a ticket
  seat: { name: 'TAKE A SEAT', timed: true, stats: { hp: 860, atk: 134, mag: 100, def: 46, spd: 16 }, weak: ['fire', 'clang'], grip: 3, moves: [['snaps', 5], ['sitdown', 3]], xp: 210, bolts: 112, drop: ['flask', 0.2] },
  blind: { name: 'POSITION CLOSED', timed: true, stats: { hp: 1080, atk: 130, mag: 124, def: 52, spd: 13 }, weak: ['cut', 'shot'], grip: 4, moves: [['notthis', 5], ['rattles', 4], ['tuck', 2]], xp: 230, bolts: 124, drop: ['battery', 0.14] },
  velvet: { name: 'VELVET ROPE', timed: true, stats: { hp: 780, atk: 132, mag: 104, def: 42, spd: 20 }, weak: ['fire', 'cut', 'frost'], grip: 3, moves: [['skips', 5], ['trips', 3]], xp: 204, bolts: 108, drop: ['mint', 0.25] },
  vending: { name: 'THE VENDING MACHINE', timed: true, stats: { hp: 7800, atk: 144, mag: 134, def: 52, spd: 20 }, weak: ['clang', 'spark', 'shot'], grip: 6, moves: [['dispenses', 5], ['takesit', 4], ['hums', 3]], later: [['dispenses', 4], ['takesit', 3], ['hums', 2], ['stuckone', 4]], xp: 1250, bolts: 700, boss: true, cry: 'THE VENDING MACHINE: “EXACT. CHANGE. ONLY.”', size: 0.95 },
  bagforlife: { name: 'BAG FOR LIFE', timed: true, stats: { hp: 9400, atk: 176, mag: 166, def: 58, spd: 27 }, weak: ['cut', 'fire', 'shot'], grip: 7, moves: [['tins', 5], ['bagsyou', 4], ['tenp', 3]], later: [['tins', 4], ['bagsyou', 3], ['tenp', 3], ['handles', 4]], xp: 1500, bolts: 1000, boss: true, cry: 'BAG FOR LIFE: “LIFE. IT SAYS SO ON THE SIDE.”', size: 0.95 },
  jobsworth: { name: 'WINDOW NINE', timed: true, stats: { hp: 8800, atk: 150, mag: 140, def: 50, spd: 23 }, weak: ['shot', 'clang', 'fire'], grip: 6, moves: [['triplicate', 5], ['nextwindow', 3], ['notthis', 3]], later: [['triplicate', 4], ['nextwindow', 3], ['lunch', 4]], xp: 1500, bolts: 800, boss: true, cry: 'WINDOW NINE: “I SHALL HAVE TO ASK YOU TO KEEP YOUR VOICE DOWN.”', size: 0.95 },
  board: { name: 'THE BOARD', timed: true, stats: { hp: 8800, atk: 140, mag: 134, def: 50, spd: 23 }, weak: ['shot', 'spark', 'clang'], grip: 8, moves: [['callsout', 5], ['bingbong', 4], ['didnotcome', 3], ['nopattern', 4]], later: [['callsout', 4], ['bingbong', 3], ['didnotcome', 3], ['clears', 4], ['nopattern', 5]], xp: 2300, bolts: 1200, boss: true, cry: 'THE BOARD: “FORTY. FIFTY. A HUNDRED. IS NOBODY LISTENING?”', size: 0.95 },
  audit: { name: 'THE AUDIT', timed: true, stats: { hp: 8000, atk: 130, mag: 124, def: 44, spd: 18 }, weak: ['fire', 'cut', 'frost'], grip: 7, moves: [['tallies', 5], ['discrepancy', 4], ['strikesoff', 3], ['keeping', 4]], later: [['tallies', 4], ['discrepancy', 3], ['strikesoff', 2], ['addsup', 4], ['keeping', 5]], xp: 1700, bolts: 900, boss: true, cry: 'THE AUDIT: “IT DOES NOT ADD UP. YOU DO NOT ADD UP.”', size: 0.95 },
  franker: { name: 'THE FRANKER', timed: true, stats: { hp: 3300, atk: 110, mag: 106, def: 42, spd: 17 }, weak: ['fire', 'clang', 'frost'], grip: 7, moves: [['franks', 5], ['thanks', 4], ['insufficient', 3]], later: [['franks', 4], ['thanks', 3], ['insufficient', 2], ['loads', 4]], xp: 1300, bolts: 700, boss: true, cry: 'THE FRANKER: “EVERYTHING. MUST GO. OUT.”', size: 0.95, helpAt: 0.6 },
  // ODD JOBS
  bigmarrow: { name: 'THE MARROW', timed: true, grows: true, stats: { hp: 4400, atk: 100, mag: 88, def: 34, spd: 14 }, weak: ['cut', 'fire', 'clang'], grip: 6, moves: [['thwack', 5], ['rollsover', 5]], later: [['thwack', 4], ['rollsover', 4], ['swells', 4]], xp: 650, bolts: 500, boss: true, cry: 'THE MARROW has got ideas about FIRST.', size: 1 },
  gotaway: { name: 'THE ONE THAT GOT AWAY', timed: true, grows: true, stats: { hp: 5400, atk: 110, mag: 104, def: 35, spd: 18 }, weak: ['spark', 'frost', 'shot'], grip: 6, moves: [['odd_slaps', 5], ['thisbig', 3], ['offthehook', 4]], later: [['odd_slaps', 4], ['thisbig', 3], ['offthehook', 3], ['goesunder', 4]], xp: 800, bolts: 600, boss: true, cry: 'THE ONE THAT GOT AWAY is getting away.', size: 1 },
  revolving: { name: 'THE REVOLVING DOOR', timed: true, grows: true, stats: { hp: 9400, atk: 152, mag: 142, def: 50, spd: 24 }, weak: ['clang', 'cut', 'frost'], grip: 7, moves: [['roundagain', 5], ['pushpull', 4], ['draught', 3], ['otherway', 4]], later: [['roundagain', 4], ['pushpull', 3], ['draught', 3], ['spinsup', 4], ['otherway', 5]], xp: 1600, bolts: 1100, boss: true, cry: 'THE REVOLVING DOOR: “IN! OUT! IN! OUT! DON’T STOP IN THE DOORWAY!”', size: 1 },
  fluff: { name: 'A BIT OF FLUFF', timed: true, grows: true, stats: { hp: 1340, atk: 176, mag: 188, def: 56, spd: 33 }, weak: ['fire', 'frost'], grip: 3, moves: [['clings', 5], ['achoo', 3]], xp: 210, bolts: 90, flies: true, drop: ['mint', 0.25] },
  coin: { name: 'LOOSE CHANGE', timed: true, grows: true, stats: { hp: 1280, atk: 190, mag: 150, def: 74, spd: 30 }, weak: ['clang', 'spark'], grip: 3, moves: [['headsyou', 5], ['tailsyou', 4]], xp: 220, bolts: 420, drop: ['fuse', 0.15] },
  remote: { name: 'THE REMOTE', timed: true, grows: true, stats: { hp: 1760, atk: 184, mag: 192, def: 60, spd: 27 }, weak: ['shot', 'cut', 'clang'], grip: 4, moves: [['mutes', 5], ['channels', 4]], xp: 260, bolts: 160, drop: ['battery', 0.4] },
  hoover: { name: 'THE HOOVER', timed: true, grows: true, stats: { hp: 30000, atk: 224, mag: 216, def: 68, spd: 38 }, weak: ['spark', 'cut', 'clang'], grip: 9, moves: [['flexes', 5], ['sucksup', 4], ['beaterbar', 4], ['fullbag', 2]], later: [['flexes', 4], ['sucksup', 3], ['beaterbar', 4], ['fullbag', 3], ['setting9', 5]], xp: 6000, bolts: 4000, boss: true, cry: 'THE HOOVER: “I’VE NOT EVEN GOT THE ATTACHMENTS OUT.”', size: 1 },
  // HARDLY EVER
  badpenny: { name: 'A BAD PENNY', timed: true, off: 3, prize: 'goodpenny', stats: { hp: 250, atk: 27, mag: 18, def: 16, spd: 12 }, weak: ['clang', 'fire'], grip: 5, moves: [['turnsup', 5], ['heads', 4]], xp: 50, bolts: 101, size: 1 },
  bluemoon: { name: 'ONCE IN A BLUE MOON', timed: true, off: 3, prize: 'bitofmoon', stats: { hp: 650, atk: 42, mag: 44, def: 20, spd: 14 }, weak: ['shot', 'cut'], grip: 5, moves: [['shines', 5], ['tide', 4]], xp: 120, bolts: 200, flies: true },
  leapday: { name: 'THE TWENTY-NINTH', timed: true, off: 3, prize: 'extraday', stats: { hp: 1100, atk: 70, mag: 60, def: 28, spd: 18 }, weak: ['cut', 'clang', 'fire'], grip: 6, moves: [['leaps', 5], ['tearsoff', 4]], xp: 200, bolts: 366 },
  biscuit: { name: 'THE LAST BISCUIT', timed: true, off: 4, prize: 'lastbiscuit', stats: { hp: 3200, atk: 92, mag: 90, def: 36, spd: 17 }, weak: ['frost', 'spark', 'shot'], grip: 6, moves: [['goon', 5], ['crumbs', 4]], xp: 380, bolts: 420 },
  othersock: { name: 'THE OTHER SOCK', timed: true, off: 5, prize: 'pairofsocks', stats: { hp: 5900, atk: 118, mag: 114, def: 46, spd: 23 }, weak: ['cut', 'fire', 'frost'], grip: 6, moves: [['inside', 5], ['static', 4]], xp: 620, bolts: 560, flies: true },
  emptytill: { name: 'A TILL WITH NOBODY AT IT', timed: true, off: 3, prize: 'nowaiting', stats: { hp: 8600, atk: 160, mag: 152, def: 62, spd: 40 }, weak: ['spark', 'clang', 'shot'], grip: 7, moves: [['nextplease', 5], ['unexpected', 4]], xp: 900, bolts: 1500 },
} satisfies Record<string, FoeDef>;
export type FoeId = keyof typeof F;
export const FOES: Record<FoeId, FoeDef> = F;

/** Who turns up together, by where you are. */
export const PACKS = {
  edge: [['bud'], ['moth'], ['bud', 'bud'], ['bud', 'moth']],
  mid: [['bud', 'moth'], ['mossback'], ['bud', 'bud'], ['tout'], ['moth']],
  mill: [['weevil'], ['weevil', 'weevil'], ['weevil', 'moth'], ['weevil', 'bud']],
  near: [['moth', 'moth'], ['mossback', 'moth'], ['bud', 'bud', 'moth'], ['tout', 'bud'], ['mossback', 'bud']],
  deep: [['stump', 'moth'], ['tout', 'bud'], ['stump'], ['mossback', 'moth'], ['tout', 'moth'], ['mossback', 'bud', 'bud']],
  plots: [['gnome', 'bud'], ['gnome', 'weevil'], ['mossback', 'mossback'], ['tout', 'tout'], ['gnome', 'gnome'], ['stump', 'weevil', 'weevil']],
  shore: [['gull', 'gull'], ['hermit'], ['eel', 'gull'], ['hermit', 'gull'], ['eel', 'eel']],
  caves: [['limpet', 'limpet'], ['eel', 'limpet'], ['hermit', 'eel'], ['limpet', 'hermit'], ['eel', 'eel', 'limpet']],
  line: [['kiosk', 'eel'], ['eel', 'gull', 'gull'], ['hermit', 'eel'], ['kiosk', 'gull'], ['kiosk', 'hermit']],
  works: [['cog', 'cog'], ['case', 'commuter'], ['snowman'], ['snowman', 'cog'], ['case', 'case']],
  high: [['cog', 'cog', 'cog'], ['commuter', 'commuter'], ['snowman', 'case'], ['case', 'cog', 'cog'], ['commuter', 'snowman']],
  white: [['idea', 'idea'], ['scribble', 'idea'], ['rubber'], ['inkblot', 'idea'], ['scribble', 'scribble']],
  whiter: [['rubber', 'inkblot'], ['idea', 'idea', 'scribble'], ['inkblot', 'scribble'], ['rubber', 'scribble', 'idea'], ['inkblot', 'inkblot']],
  behind: [['idea', 'inkblot'], ['rubber', 'rubber'], ['scribble', 'idea', 'idea'], ['rubber', 'inkblot'], ['inkblot', 'scribble', 'idea']],
  waiting: [['velvet'], ['seat'], ['velvet', 'seat'], ['blind'], ['seat', 'seat']],
  farend: [['dots', 'dots'], ['dustsheet'], ['tidybow', 'tidybow'], ['dustsheet', 'dots'], ['tidybow', 'dots']],
  windows: [['seat', 'seat'], ['blind'], ['velvet', 'velvet'], ['blind', 'velvet'], ['seat', 'velvet']],
  stacks: [['brolly', 'brolly'], ['oddglove', 'oddglove'], ['hatstand'], ['hatstand', 'brolly'], ['oddglove', 'brolly']],
  post: [['circular', 'circular'], ['donotbend'], ['second', 'circular'], ['second', 'second'], ['donotbend', 'circular']],
  sofa: [['fluff', 'fluff'], ['coin', 'coin', 'coin'], ['remote', 'fluff'], ['coin', 'remote'], ['fluff', 'fluff', 'coin']],
} satisfies Record<string, readonly (readonly FoeId[])[]>;
export type PackId = keyof typeof PACKS;
/** What might turn up instead. About one time in sixteen, till you've seen it off; and that's it, it won't be back. */
export const HARDLY: Partial<Record<PackId, FoeId>> = { near: 'badpenny', deep: 'badpenny', plots: 'badpenny', shore: 'bluemoon', caves: 'bluemoon', line: 'bluemoon', works: 'leapday', high: 'leapday', white: 'biscuit', whiter: 'biscuit', post: 'othersock', stacks: 'othersock', windows: 'emptytill', farend: 'emptytill' };
export const ODDS = 1 / 16;
