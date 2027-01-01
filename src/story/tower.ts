// Up the inside of the clock. There's a cup of tea on every landing.
import type { Line } from '../ui/ui';
import { chat, type Chapter, type Cue, type Scene } from './cue';

const with_ = (c: Cue, id: string): boolean => c.g.party.some((m) => m.id === id);
const once = (flag: string, near: number, run: (c: Cue) => Promise<void>): Scene => async (c) => { if (c.is(flag)) return; c.set(flag); await c.wait(300); c.look(c.at.x, c.at.z - 4, near); await c.out('n'); await run(c); await c.in(); c.look(); };
const tea = (id: string, ...lines: readonly Line[]): [string, Scene] => [id, async (c) => { await c.say(...lines.filter(([w]) => !w || with_(c, w))); }];
export const TOWER: Chapter = {
  enter: { tower: once('towerin', 1.25, async (c) => {
    await c.say(['', 'It goes up. It goes up, and round, and up, till it’s too dark to see, and then there’s a lamp on, and it goes up a bit more.'], ['rivet', 'Oh, my KNEES.', 'worried', 'slump'], ['tock', 'It’s seven floors. I’ve only ever done it running.'], ['cull', 'HOW LONG DOES IT TAKE?'], ['tock', 'I’ve never got there, so... I don’t know. It might be ages.', 'worried']);
  }) },
  spots: [
    { map: 'tower', x0: 5, z0: 60, x1: 25, z1: 73, when: (f) => !f.towermid && !f.tick, run: once('towermid', 1.1, async (c) => { await c.say(['', 'There’s two lots of stairs. There’s a shutter on the left one, and a shutter on the right one.'], ['tock', 'It’s so we don’t bump into each other. He goes up the one side, and I come down the other.'], ['cull', 'YOU HAVE NEVER ONCE BUMPED INTO EACH OTHER.'], ['tock', 'No. It works ever so well.', 'glad']); }) },
    { map: 'tower', x0: 5, z0: 5, x1: 25, z1: 17.6, when: (f) => !f.towertop && !f.tick, run: once('towertop', 1.15, async (c) => { await c.say(['pip', 'bwee...', 'worried'], ['rivet', 'Don’t look down, then, love. Look at the back of my head.', 'glad'], ['', 'A long way down, there’s a lamp about as big as a crumb. That’s where they came in.'], ['tock', 'It’s only the one more door. I’ve never... he’s just THERE. He’s been just there the whole time.', 'sad', 'point']); }) },
  ],
  talk: {
    tw_late: (c) => (c.is('tick') ? chat('tw_late', [[['commuter', 'I came up to complain about the time.'], ['commuter', 'By the time I’d got up here, it had sorted itself out. It’s often the way.']]]) : c.say(['', 'He’s half way through looking back down the stairs. He’s got a letter in his hand: RE: THE TIME.'])),
    tw_moth: (c) => (c.is('tick') ? chat('tw_moth', [[['moth', 'I started at the bottom lamp. Then I saw there was ANOTHER lamp.'], ['moth', 'There’s ONE MORE after this, isn’t there. Don’t tell me. Don’t tell me!']]]) : c.say(['', 'It’s a moth, stopped, about a foot off a lamp. It’s got the look of somebody whose bus has just come.'])),
  },
  things: Object.fromEntries([
    tea('tw_tea1', ['', 'A cup of tea, with a saucer on top. “TOCK. IN CASE YOU STOP FOR A MINUTE. T.”'], ['tock', '...I always went straight past. I thought it was somebody else’s.', 'sad']),
    tea('tw_tea2', ['', 'Another one. “TOCK. YOU’LL BE OUT OF BREATH BY HERE. T.”'], ['rivet', 'He’s put a biscuit with it.', 'glad'], ['tock', 'I WAS out of breath by here.']),
    tea('tw_tea3', ['', '“TOCK. YOU’VE GONE UP THE WRONG SIDE. IT DOESN’T MATTER. HAVE THIS ANYWAY. T.”'], ['cull', 'HE HAS THOUGHT OF EVERYTHING.'], ['tock', 'He always does. It must be very tiring.', 'glad']),
    tea('tw_tea4', ['', 'There’s two cups on this one. “TOCK. IF YOU EVER GET THIS FAR, KNOCK.”'], ['tock', 'I’m not going to say anything. I’ve just got something in my eye. It’s probably a cog.', 'sad']),
    tea('ck_bench', ['', 'It’s where he has his sandwiches. There’s a dent at one end. The other end’s like new.']),
    ['sign_tower0', ((c) => c.say(['', 'STAIRS. TICK: UP, ON THE HOUR. TOCK: DOWN, ON THE HOUR. PLEASE KEEP TO YOUR OWN SIDE.'])) as Scene],
    ['sign_tower3', ((c) => c.say(['', 'SHUTTERS. RED LEVER DOES THE RED ONE. BLUE LEVER DOES THE BLUE ONE. WHOEVER PUT THEM ON THE WRONG SIDES IS VERY SORRY. (T., but the other T.)'])) as Scene],
    ['ladder', (async (c) => {
      if (!c.is('tick')) return c.say(['', 'It’s a little door in the wall. There’s a ladder down the outside. It’s frozen. (Not the cold sort. The Tuesday sort.)']);
      if ((await c.pick('The ladder goes all the way down the outside, to the station.', 'DOWN THE LADDER', 'NOT JUST YET')) === 0) { await c.t.travel('junction', 23.5, 21, 's'); }
    }) as Scene],
  ]),
  chests: { c_tower: { bag: { flask: 1, fuse: 1 }, bolts: 60 } },
  goals: [],
};
