// What gets said on the stairs (src/game/climbs.ts). You've not much breath for it.
import { HEROES } from '../game/data';
import type { Line } from '../ui/ui';
import { chat, type Chapter, type Cue, type Scene } from './cue';
import { once } from './more';

const tell = (c: Cue, ...lines: Line[]): Promise<void> => { const l = lines.filter(([w]) => !(w in HEROES) || c.g.party.some((m) => m.id === w)); return l.length ? c.say(...l) : Promise.resolve(); };
const sign = (...lines: string[]): Scene => (c) => c.say(...lines.map((l): Line => ['', l]));
const passing = (map: string, [x0, z0, x1, z1]: readonly [number, number, number, number], flag: string, ...lines: Line[]) => ({ map, x0, z0, x1, z1, when: (f: Record<string, boolean>) => !f[flag], run: once(flag, (c) => tell(c, ...lines)) });

export const CLIMBS: Chapter = {
  enter: {
    lightup: once('lightupin', (c) => tell(c, ['', 'It’s stairs. You can see right up the middle of it, and it’s stairs all the way.'], ['rivet', 'Who puts the light at the TOP?', 'cross', 'up'], ['cull', 'IT IS SO THAT IT CAN BE SEEN FROM A LONG WAY AWAY.'], ['rivet', 'I can see it’s a long way away, love, I’m stood at the bottom of it.', undefined, 'point'], ['pip', 'bwee!', 'glad'], ['', '(PIP can fly. It’s being very nice about it.)'])),
    gallery: once('galleryin', (c) => tell(c, ['', 'It goes up. It’s shelves, with shelves on, and a ladder’s-worth of stairs between.'], ['cull', 'THE TOP SHELVES. IT IS WHERE YOU PUT WHAT NOBODY WILL EVER ASK FOR.'], ['dash', 'So why keep it—'], ['cull', '...THAT IS WHAT I USED TO SAY.', 'sad'], ['pip', 'bwee.'], ['cull', 'YES. BECAUSE THEY MIGHT.', 'glad'])),
    backstairs: once('backin', (c) => tell(c, ['stile', 'The BACK STAIRS! There’s a LIFT, but you’ve to put in for it. It’s about six weeks.', 'glad', 'cheer'], ['dash', 'I can do stairs— I LOVE stairs— how many is it—', 'glad'], ['stile', 'It’s up to nine hundred and ninety-nine!'], ['dash', '—floors?', 'worried'], ['stile', 'WINDOWS. It’s only four floors. Your FACE!', 'glad', 'laugh'])),
  },
  spots: [
    passing('lightup', [4, 29, 16, 36.9], 'lightupmid', ['rivet', 'Hang on. Hang on a minute. I’m just... looking at the view.', 'worried'], ['cull', 'THERE IS NO WINDOW ON THIS SIDE.'], ['rivet', 'I’m looking at the wall, then. It’s a lovely wall.', 'glad'], ['', 'They have a bit of a sit on the stairs. Nobody minds. It’s been Tuesday for ages.']),
    passing('gallery', [4, 40, 26, 49], 'gallerymid', ['dash', 'Somebody’s handed in a LEFT. Just— a left. “LEFT, ONE. FOUND ON THE CORNER.”', 'shock'], ['cull', 'THEN SOMEBODY OUT THERE CAN ONLY TURN RIGHT.'], ['dash', '—they’d get there in the END—', 'worried'], ['cull', 'YES. IT WOULD TAKE THREE TIMES AS LONG.'], ['pip', 'bwee.'], ['', 'PIP would like it put back at the front, where they’ll see it.']),
    passing('backstairs', [4, 17, 20, 24.9], 'backmid', ['dash', 'There’s a queue— on the STAIRS—', 'shock'], ['stile', 'It’s not a queue. It’s just the one case. But he’s started it off, and that’s how they get going!', 'glad'], ['', 'ULTRAGUY nearly stands behind him. It’s very hard not to.']),
  ],
  talk: {
    lu_gull: (c) => (c.is('operator') ? chat('lu_gull', [[['gull', 'I live at the TOP. I’m walking.'], ['gull', 'I’m a bird, I know. It’s just nice to feel you’ve earned it.']]]) : c.say(['', 'It’s a gull, half way up a step. It’s got one foot out. You’d think a gull’d fly.'])),
    ga_seat: () => chat('ga_seat', [[['velvet', 'I’m the good chair. I’m for BEST.'], ['velvet', 'They never had one. A best. They kept waiting for one that was good enough.'], ['', 'ULTRAGUY has a sit down. Only for a second.'], ['velvet', '...Oh, that’s what it’s LIKE.']], [['velvet', 'I’d do it again, you know. Any old Tuesday.']]]),
    ga_moth: () => chat('ga_moth', [[['moth', 'I came in on a coat. In 1974. It was a lovely coat.'], ['moth', 'It’s mostly me, now.']], [['moth', 'It’s adding up, through there. You can hear it if you’re quiet. It never gets the same thing twice.']]]),
    bs_man: () => chat('bs_man', [[['commuter', 'I went out for some air. The door shut behind me. They all shut behind you, on the stairs.'], ['commuter', 'It’s all right. I’ve been up, and I’ve been down. It’s given me something to do.']], [['commuter', 'It’s the right-hand one you want. The left one’s envelopes.']]]),
    bs_case: () => chat('bs_case', [[['case', 'Are you in the queue for the top?'], ['', 'There’s nobody in front of him. The stairs are just there.'], ['case', 'I didn’t like to push in.']], [['case', 'You go on ahead. I’ll wait till it’s quieter.']]]),
  },
  things: {
    sign_lightup: sign('THE LIGHT, UP. THE SEA, DOWN. IF YOU’VE GOT TO THE SEA, YOU’VE GONE TOO FAR.'),
    sign_lightup2: sign('NEARLY THERE. (I put this up to cheer myself along. It’s not that near.)'),
    li_rope: async (c) => { if ((await c.pick('There’s a rope, down through a hole in the floor, and a pair of very worn gloves. It goes all the way to the bottom.', 'DOWN THE ROPE', 'NOT JUST YET')) === 0) await c.t.travel('cliff', 22.5, 18.7, 's'); },
    sign_gallery: sign('THE TOP SHELVES. ONE THING OF EACH. THE COUNTING ROOM’S AT THE TOP.', '(PLEASE DON’T RUN. IT’S A LONG WAY DOWN, AND WE’D ONLY HAVE TO FILE YOU.)'),
    sign_back1: sign('FLOOR 1. STAFF ONLY. MEMBERS OF THE PUBLIC, PLEASE USE THE LIFT. THE LIFT IS FOR STAFF ONLY.'),
    sign_back2: sign('FLOOR 1, CONTINUED. ← STATIONERY. → EVERYTHING ELSE.'),
    sign_back3: sign('FLOOR 1A. THERE WAS GOING TO BE A FLOOR 2. IT’S IN HAND.'),
    sign_back4: sign('THE MEZZANINE. (NOBODY KNOWS. IT WAS LIKE THIS WHEN WE GOT HERE.)'),
  },
  chests: { c_gallery: { bag: { flask: 1, mint: 1 }, bolts: 90 }, c_backstairs: { bag: { flask: 1 }, bolts: 120 } },
  finds: {
    lu_bench: { look: 'There’s a line on the wall next to it, and a date: “GOT THIS FAR WITHOUT STOPPING.” There’s eleven of them. They’re all this high.', again: 'He puts one in, for RIVET. He puts it a bit higher up.' },
    lu_trunk: { look: 'Spare bulbs. They’re as big as your head, and every one’s wrapped up in a jumper.', again: 'He tucks them back in.' },
    ga_jar: { look: 'A jar of last words. “IS IT RAINING?” “I’LL JUST BE A MINUTE.” “OOH, CAKE.” They’re mostly like that. It’s quite cheering.', again: 'He puts the lid back on, gently.' },
    ga_list: { look: 'THINGS NOBODY’S ASKED FOR: ONE LEFT. HALF A SONG. THE REST OF THE STORY. A GOOD REASON.', again: 'He reads down it again. He’d have quite liked the half a song.' },
    ga_clock: { look: 'It’s a grandfather clock. The label says “GRANDFATHER’S.” It’s been wound. Somebody’s been coming all the way up here to wind it.', again: 'Tock. (Tick’s on his break.)' },
  },
  goals: [],
};
