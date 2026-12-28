// THE MAP: where everywhere is, and how you get from one to the next. Rooms aren't on it: they're in with whatever they're in.
import type { Game } from './party';

/** `f`: whether you've been, going by what's happened. (For games from before anybody was writing it down) */
export interface Spot { id: string; name: string; ch: number; x: number; y: number; text: string; in?: readonly string[]; f: (f: Record<string, boolean>) => unknown }
/** How big it is. */
export const WIDE = 384, TALL = 216;
export const ATLAS: readonly Spot[] = [
  { id: 'halfway', name: 'HALFWAY', ch: 1, x: 92, y: 119, text: 'It’s halfway. Nobody ever put what between.', in: ['inn', 'mayors', 'workshop', 'studio'], f: () => true },
  { id: 'plots', name: 'THE ALLOTMENTS', ch: 1, x: 58, y: 113, text: 'Everybody’s marrows are coming along. They’ve been coming along for years.', f: (f) => f.plots || f.handle },
  { id: 'wood', name: 'THE LONG WAY ROUND', ch: 1, x: 90, y: 93, text: 'There’s no short way round. (There is. It’s further up.)', f: (f) => f.wood || f.pip },
  { id: 'nearly', name: 'NEARLY', ch: 1, x: 100, y: 68, text: 'A mill, a bridge, and NAN. You’re nearly there. You’ve always been nearly there.', in: ['mill', 'cellar', 'nans', 'sofa'], f: (f) => f.nearly },
  { id: 'deep', name: 'THE REST OF THE WAY', ch: 1, x: 82, y: 47, text: 'It’s the rest of it. It was going to have its own name.', f: (f) => f.deep || f.gate },
  { id: 'short', name: 'THE SHORT CUT', ch: 1, x: 56, y: 40, text: 'It takes longer. The hedges have got opinions.', f: (f) => f.shortin || f.short },
  { id: 'gate', name: 'THE OLD GATE', ch: 1, x: 36, y: 23, text: 'It let them in one at a time. It’s having a rest now.', f: (f) => f.gate },
  { id: 'harbour', name: 'HOLDING-ON-SEA', ch: 2, x: 146, y: 124, text: 'Your call is important to it. So’s the pier.', in: ['bandb', 'loft', 'chippy', 'majors'], f: (f) => f.harbour },
  { id: 'cliff', name: 'THE CLIFF ROAD', ch: 2, x: 173, y: 103, text: 'Up, mostly. All the telephone lines go up it as well.', in: ['relay'], f: (f) => f.cliffin },
  { id: 'caves', name: 'UNDER THE CLIFF', ch: 2, x: 184, y: 124, text: 'It’s where the sea puts things it’s not using.', f: (f) => f.sluice },
  { id: 'light', name: 'THE LIGHTHOUSE', ch: 2, x: 210, y: 97, text: 'One round room, and a lot of stairs.', in: ['lightup'], f: (f) => f.lightin || f.lit },
  { id: 'junction', name: 'SOMEWHERE JUNCTION', ch: 3, x: 168, y: 47, text: 'Change here for somewhere else. It’s always just about to snow. It’s also snowing.', in: ['tearoom', 'waiting'], f: (f) => f.junction },
  { id: 'sidings', name: 'THE SIDINGS', ch: 3, x: 140, y: 32, text: 'Where they put the wagons till they want them. They’ve not wanted them.', f: (f) => f.sidingsin || f.signal },
  { id: 'works', name: 'THE WORKS', ch: 3, x: 200, y: 32, text: 'It’s the inside of the clock. It’s a very big clock.', in: ['weights', 'theirs', 'cuckoos', 'tower', 'clock'], f: (f) => f.weights },
  { id: 'back', name: 'THE BACK OF THE QUEUE', ch: 4, x: 252, y: 66, text: 'The colour runs out about here. Everybody who never got finished is stood in a line, waiting to be.', in: ['dots', 'markbook', 'drafts', 'halfhouse'], f: (f) => f.back },
  { id: 'verse', name: 'RHYMES', ch: 4, x: 274, y: 92, text: 'First halves on the left. Second halves on the right. It only wanted somebody to introduce them.', f: (f) => f.versein || f.rhymed },
  { id: 'desk', name: 'THE DESK', ch: 5, x: 326, y: 62, text: 'It’s off the edge of the paper. It’s what the paper’s ON.', in: ['drawer'], f: (f) => f.desk },
  { id: 'sill', name: 'THE WINDOW SILL', ch: 5, x: 360, y: 28, text: 'You can see the garden from here. It’s been getting on without anybody.', f: (f) => f.sillin || f.watered },
  { id: 'chutes', name: 'THE CHUTES', ch: 6, x: 34, y: 176, text: 'In at the postbox, and down. Mind your head. Mind everything.', f: (f) => f.chutes },
  { id: 'sorting', name: 'THE SORTING OFFICE', ch: 6, x: 76, y: 192, text: 'Everything that comes in goes out. It might take a while.', f: (f) => f.office },
  { id: 'dead', name: 'THE DEAD LETTER OFFICE', ch: 6, x: 96, y: 169, text: 'To GRANDMA. To FATHER CHRISTMAS. To THE MAN WITH THE DOG.', f: (f) => f.deadin || f.chain },
  { id: 'lost', name: 'LOST PROPERTY', ch: 7, x: 124, y: 196, text: 'If it’s not here, you’ve not lost it.', f: (f) => f.lost },
  { id: 'stacks', name: 'THE STACKS', ch: 7, x: 160, y: 186, text: 'Everything anybody’s ever lost, in order of how sorry they were.', in: ['gallery', 'count'], f: (f) => f.stacks },
  { id: 'marbles', name: 'LOST MARBLES', ch: 7, x: 140, y: 168, text: 'They’re all here. Somebody’ll be ever so relieved.', f: (f) => f.marblesin || f.temper },
  { id: 'overflow', name: 'THE OVERFLOW', ch: 8, x: 206, y: 194, text: 'The queue got too long for the building, so they built a town for it.', in: ['berts', 'longwait'], f: (f) => f.overflow },
  { id: 'serving', name: 'THE TICKET HALL', ch: 8, x: 232, y: 171, text: 'NOW SERVING. Well. NOW, anyway.', in: ['lastpage'], f: (f) => f.serving },
  { id: 'windows', name: 'WINDOWS 1 TO 999', ch: 8, x: 266, y: 166, text: 'All of them say POSITION CLOSED. One of them’s got a biscuit.', in: ['backstairs'], f: (f) => f.windows },
  { id: 'canteen', name: 'THE CANTEEN', ch: 8, x: 290, y: 186, text: 'It’s pie. It’s always been pie.', f: (f) => f.canteenin || f.fed },
  { id: 'farend', name: 'THE FAR END', ch: 9, x: 334, y: 196, text: 'The back of an envelope. There’s a sum on it, and a phone number, and a game somebody never finished.', f: (f) => f.farend },
  { id: 'basket', name: 'THE SHOPPING', ch: 9, x: 364, y: 178, text: 'MILK. EGGS. BREAD. BLUE.', f: (f) => f.basketin || f.bagged },
  { id: 'fold', name: 'INSIDE THE ENVELOPE', ch: 9, x: 340, y: 155, text: 'It’s very quiet. It smells of the glue.', f: (f) => f.fold },
  { id: 'corner', name: 'THE CORNER', ch: 9, x: 364, y: 130, text: 'There’s a light on in the little house.', in: ['guys'], f: (f) => f.corner },
  { id: 'dunes', name: 'THE COAST PATH', ch: 2, x: 164, y: 80, text: 'It’s two miles. It’s two miles from either end.', f: (f) => f.dunesin },
  { id: 'lineside', name: 'ROUND THE BACK', ch: 3, x: 190, y: 57, text: 'It’s a very big clock. It’s got a great deal of back.', f: (f) => f.linein },
  { id: 'leads', name: 'BEHIND THE DESK', ch: 5, x: 314, y: 92, text: 'It’s where all the leads go. Nobody knows which one’s the lamp.', f: (f) => f.leadsin },
  { id: 'shelf', name: 'THE BOOKSHELF', ch: 5, x: 350, y: 54, text: 'It’s in order of how much they liked them.', f: (f) => f.shelfin },
  { id: 'round', name: 'THE ROUND', ch: 6, x: 54, y: 168, text: 'Every front door there is. They’ve not got houses on.', f: (f) => f.roundin },
  { id: 'lastpost', name: 'LAST POSTING DATE', ch: 6, x: 100, y: 194, text: 'Eleven million letters to the same address. It’s started to settle.', f: (f) => f.lastin },
  { id: 'brollies', name: 'THE UMBRELLA WOOD', ch: 7, x: 144, y: 204, text: 'They got left on the bus, and handed in, and took root.', f: (f) => f.brollyin },
  { id: 'hedges', name: 'THE MIDDLE OF THE QUEUE', ch: 8, x: 230, y: 200, text: 'There’s a hedge like a duck. It’s been a long wait.', f: (f) => f.hedgein },
  { id: 'offices', name: 'THE BACK OFFICES', ch: 8, x: 254, y: 189, text: 'Everything anybody’s ever asked. They’ve never thrown one away.', f: (f) => f.officesin },
  { id: 'sums', name: 'THE WORKING OUT', ch: 9, x: 360, y: 202, text: 'It goes equals, and then nothing. It might be exactly enough.', f: (f) => f.sumsin },
  { id: 'dotted', name: 'ALONG THE DOTTED LINE', ch: 9, x: 338, y: 131, text: 'He planted every one of these himself. He got better.', f: (f) => f.dottedin },
];
/** On foot, in the HAULER, on the 5:04, first class, or in the lift. */
export type Way = 'path' | 'hauler' | 'train' | 'post' | 'lift';
/** With a bend in it, if it goes round something. */
export const LINKS: readonly (readonly [a: string, b: string, by: Way, bx?: number, by_?: number])[] = [
  ['halfway', 'plots', 'path'], ['halfway', 'wood', 'path', 98, 106], ['wood', 'nearly', 'path', 84, 80], ['nearly', 'deep', 'path', 100, 54], ['deep', 'short', 'path', 70, 38], ['short', 'gate', 'path', 40, 38],
  ['halfway', 'harbour', 'hauler', 118, 134], ['harbour', 'dunes', 'path', 150, 98], ['dunes', 'cliff', 'path'], ['cliff', 'caves', 'path', 190, 110], ['cliff', 'light', 'path', 190, 90],
  ['harbour', 'junction', 'hauler', 128, 84], ['junction', 'sidings', 'path', 150, 44], ['junction', 'lineside', 'path'], ['lineside', 'works', 'path'],
  ['junction', 'back', 'train', 214, 74], ['back', 'verse', 'path', 272, 74], ['back', 'desk', 'path', 290, 40], ['desk', 'leads', 'path', 312, 76], ['desk', 'shelf', 'path'], ['shelf', 'sill', 'path', 362, 44],
  ['nearly', 'chutes', 'post', 4, 100], ['chutes', 'round', 'path'], ['round', 'sorting', 'path', 56, 186], ['sorting', 'lastpost', 'path', 88, 200], ['lastpost', 'dead', 'path', 106, 182], ['sorting', 'lost', 'path', 100, 204],
  ['lost', 'brollies', 'path', 134, 206], ['brollies', 'stacks', 'path', 156, 202], ['stacks', 'marbles', 'path', 158, 170], ['stacks', 'overflow', 'lift', 184, 176], ['overflow', 'hedges', 'path', 218, 206], ['hedges', 'serving', 'path', 238, 186], ['serving', 'offices', 'path', 240, 188], ['offices', 'windows', 'path', 264, 182], ['windows', 'canteen', 'path', 288, 168],
  ['serving', 'farend', 'lift', 258, 224], ['farend', 'sums', 'path', 346, 208], ['sums', 'basket', 'path', 370, 192], ['basket', 'fold', 'path', 346, 172], ['fold', 'dotted', 'path', 332, 142], ['dotted', 'corner', 'path', 350, 122],
];
const BY = Object.fromEntries(ATLAS.flatMap((s) => [s.id, ...(s.in ?? [])].map((id) => [id, s]))) as Record<string, Spot>;
/** Whereabouts a map is: itself, or whatever it's in. */
export const spotOf = (map: string): Spot | undefined => BY[map];
/** Everywhere you've been that's on it, in the order you got there. */
export const beenTo = (g: Game): Spot[] => [...new Set((g.been ?? []).map(spotOf))].filter((s): s is Spot => !!s);
/** Next door to somewhere you've been, and on foot: you'd have seen there was a way. */
export function heardOf(been: readonly Spot[]): Spot[] {
  const at = new Set(been.map((s) => s.id));
  return ATLAS.filter((s) => !at.has(s.id) && LINKS.some(([a, b, by]) => by === 'path' && ((a === s.id && at.has(b)) || (b === s.id && at.has(a)))));
}
/** Whatever's nearest, that way. */
export function toward(all: readonly Spot[], s: Spot, dx: number, dy: number): Spot | undefined {
  let best = 1e9, hit: Spot | undefined;
  for (const q of all) { const x = q.x - s.x, y = q.y - s.y, on = x * dx + y * dy, wide = Math.abs(x * dy) + Math.abs(y * dx), far = on + wide * 1.7; if (on > 3 && wide < on * 2.4 && far < best) { best = far; hit = q; } }
  return hit;
}
/** Where you must have been, from what's happened since. (All the way round's everywhere) */
export const guess = (g: Game): string[] => ATLAS.filter((s) => (g.round ?? 0) > 0 || s.f(g.flags) || spotOf(g.map) === s).map((s) => s.id);
