// TROPHIES: for the things nobody'd think to give you one for. Looked at once a second or so (src/main.ts), and never while there's
// anything on. All of it's worked out from the game as it stands, so anything you did before there were any still counts.
import { BOOK, seenAll } from './book';
import { DUOS, type FoeId } from './data';
import type { Game } from './party';

export interface Trophy { id: string; name: string; /** What it's for, once you've got it. */ text: string; /** And before. */ hint: string; /** How far along: so many, out of so many. */ far(g: Game, at: Date): readonly [number, number] }
const odd = (k: string, of: number) => (g: Game): [number, number] => [g.odd?.[k] ?? 0, of], yes = (f: (g: Game, at: Date) => unknown) => (g: Game, at: Date): [number, number] => [f(g, at) ? 1 : 0, 1];
const flags = (g: Game, like: string): number => Object.keys(g.flags).filter((k) => k.startsWith(like)).length;
/** Whatever hardly ever turns up. */
export const RARE: readonly FoeId[] = BOOK.find((c) => c.ch === 11)!.of.map(([k]) => k);

export const TROPHIES: readonly Trophy[] = [
  { id: 'second', name: 'SECOND PLACE', hint: 'For coming second. There were two of you.', text: 'You came second. It’s a silver one. It’s got a dent in it.', far: odd('lost', 1) },
  { id: 'waiting', name: 'AFTER YOU', hint: 'For WAITING. And WAITING. Fifty times.', text: 'Fifty times, you let somebody else go first. Nobody noticed. This is for noticing.', far: odd('wait', 50) },
  { id: 'legs', name: 'LEGS', hint: 'For leaving, in a hurry, ten times.', text: 'You’ve legged it from ten fights. They’re probably still stood there.', far: odd('fled', 10) },
  { id: 'pushy', name: 'NO MANNERS', hint: 'For PUSHING IN, fifty times.', text: 'Fifty times. In front of everybody. And they thanked you for it.', far: (g) => [g.tally.push, 50] },
  { id: 'missed', name: 'MISSED ME', hint: 'For not being where they thought you were, a hundred times.', text: 'A hundred things have landed right where you were just stood.', far: (g) => [g.tally.dodge, 100] },
  { id: 'spot', name: 'SPOT ON', hint: 'For getting it dead right, fifty times.', text: 'Fifty. RIVET’s been counting. She’s put them on the side of the fridge.', far: odd('spot', 50) },
  { id: 'pairs', name: 'MATCHING PAIR', hint: 'For doing something TOGETHER.', text: 'It takes two. It’s one trophy, mind. You’ll have to have it on alternate weeks.', far: (g) => [flags(g, 'did:'), 1] },
  { id: 'everypair', name: 'GOES WITH EVERYTHING', hint: `For doing every single thing there is to do TOGETHER.`, text: 'All of them, with everybody. There’s a chart. TOCK did the chart. It’s nearly finished.', far: (g) => [DUOS.filter((s) => g.flags[`did:${s}`]).length, DUOS.length] },
  { id: 'allowed', name: 'IT ISN’T ALLOWED', hint: 'For everybody going AT ONCE, ten times.', text: 'Ten times. TURNSTILE’s still got it written down somewhere.', far: odd('once', 10) },
  { id: 'walk', name: 'WALKOVER', hint: 'For twenty-five fights that weren’t.', text: 'Twenty-five times, it was over before anybody’d sat down.', far: odd('walk', 25) },
  { id: 'big', name: 'WAS THAT YOU?', hint: 'For one hit, of a thousand or more.', text: 'They heard that one at the seaside.', far: (g) => [Math.min(1000, g.odd?.hit ?? 0), 1000] },
  { id: 'tickle', name: 'THAT TICKLES', hint: 'For one hit, of not very much at all.', text: 'You hit it as hard as you could, and it came to less than ten. It said thank you.', far: odd('tickle', 1) },
  { id: 'nobody', name: 'NOBODY HOME', hint: 'For not being in, when somebody very important called.', text: 'It landed on nobody. Nobody was ever so brave about it.', far: odd('nobody', 1) },
  { id: 'fires', name: 'WARM HANDS', hint: 'For sitting down, twenty times.', text: 'Twenty fires. Not one of them was in a hurry.', far: odd('fire', 20) },
  { id: 'listen', name: 'GO ON, I’M LISTENING', hint: 'For hearing somebody out, by a fire, a dozen times.', text: 'Twelve times, somebody had something to say, and you stopped and heard it. He never said a word. It was the right word.', far: (g) => [flags(g, 'fire:'), 12] },
  { id: 'trips', name: 'STRAIGHT THERE', hint: 'For not walking it, ten times.', text: 'Ten trips, straight off the map. It isn’t lazy. It’s efficient. It’s a bit lazy.', far: odd('trip', 10) },
  { id: 'places', name: 'THE LONG WAY ROUND', hint: 'For setting foot in sixty different places.', text: 'Sixty places, and you wiped your feet at nearly all of them.', far: (g) => [g.been?.length ?? 0, 60] },
  { id: 'nosy', name: 'IT WASN’T LOCKED', hint: 'For looking in forty things that weren’t yours.', text: 'Pots, drawers, somebody’s boots. Forty of them. You always put the lid back.', far: (g) => [flags(g, 'got:'), 40] },
  { id: 'skint', name: 'SKINT', hint: 'For having nothing at all in your pocket.', text: 'Not one bolt. You had a look in the lining as well.', far: yes((g) => g.bolts === 0) },
  { id: 'loaded', name: 'JINGLES WHEN YOU WALK', hint: 'For having five thousand bolts, and nothing you wanted.', text: 'Five thousand bolts. They’ll never sneak up on anybody again.', far: (g) => [g.bolts, 5000] },
  { id: 'buns', name: 'JUST IN CASE', hint: 'For carrying a lot more CURRANT BUNS than anybody needs.', text: 'Fifteen buns. You’re not going to eat them. You just like to know they’re there.', far: (g) => [g.bag.bun, 15] },
  { id: 'still', name: 'STATUE', hint: 'For standing quite still, out of doors, for two whole minutes.', text: 'Two minutes. A bird had a look at you.', far: odd('still', 1) },
  { id: 'eleven', name: 'ELEVENSES', hint: 'For being here at eleven o’clock in the morning, when the kettle’s on. (A real one.)', text: 'It was eleven o’clock, and there you were. That’s just good manners.', far: yes((_g, at) => at.getHours() === 11 && at.getMinutes() < 15) },
  { id: 'night', name: 'ONE MORE GO', hint: 'For still being up. (You know what time it is.)', text: 'It’s gone two in the morning. It’ll all still be here tomorrow. It always is.', far: yes((_g, at) => at.getHours() >= 2 && at.getHours() < 4) },
  { id: 'dress', name: 'HOW DO I LOOK?', hint: 'For ULTRAGUY having a change of clothes.', text: 'He looks very nice. He looked very nice before.', far: odd('dress', 1) },
  { id: 'notes', name: 'READ THE LOT', hint: 'For finding ten bits of paper that somebody screwed up.', text: 'Ten notes, smoothed out flat. Whoever wrote them would be mortified. Whoever wrote them would be ever so pleased.', far: (g) => [g.notes.length, 10] },
  { id: 'rare', name: 'YOU DON’T SEE MANY OF THOSE', hint: 'For seeing off something that hardly ever turns up.', text: 'It only comes round the once. So do you. It worked out nicely.', far: (g) => [RARE.filter((k) => g.book[k]?.beat).length, 1] },
  { id: 'rares', name: 'YOU DON’T SEE ANY OF THOSE', hint: 'For seeing off every last thing that hardly ever turns up.', text: 'All of them. There aren’t any more. You’ve used them up.', far: (g) => [RARE.filter((k) => g.book[k]?.beat).length, RARE.length] },
  { id: 'book', name: 'WELL READ', hint: 'For a whole BESTIARY, with nothing missing. (Hardly-evers don’t count.)', text: 'Everything there is, and you’ve had words with all of it.', far: (g) => seenAll(g) },
  { id: 'round', name: 'AGAIN! AGAIN!', hint: 'For getting to the end, and not stopping there.', text: 'You got to the end, and somebody said AND, and here you are.', far: (g) => [g.round ?? 0, 1] },
  { id: 'nearly', name: 'NEARLY', hint: 'For nearly having all of them.', text: 'Every trophy but this one. And now you’ve got this one, so it’s not true any more. TOCK’s had to sit down.', far: (g) => [TROPHIES.filter((t) => t.id !== 'nearly' && won(g, t.id)).length, TROPHIES.length - 1] },
];
export const won = (g: Game, id: string): boolean => !!g.flags[`trophy:${id}`];
/** Any you've earned and not been given yet. (Gives you them) */
export function award(g: Game, at = new Date()): Trophy[] { return TROPHIES.filter((t) => { if (won(g, t.id)) return false; const [n, of] = t.far(g, at); return n >= of && (g.flags[`trophy:${t.id}`] = true); }); }
