// THE BESTIARY: everything that's ever wanted a go, in the order you'd meet it, and what there is to say about it.
import { FOES, type FoeId } from './data';
import type { Game } from './party';

export const BOOK: readonly { ch: number; name: string; of: readonly (readonly [FoeId, string])[] }[] = [
  { ch: 1, name: 'THE LONG WAY ROUND', of: [
    ['bud', 'It was going to come up in April. Then it was going to come up in June. It’s ever so sorry, and it takes it out on people.'],
    ['moth', 'Folded out of old tickets. It only wants to get to a light, and you’re stood in front of it.'],
    ['mossback', 'It’s been sat still so long that something’s grown on it. The something’s in charge now.'],
    ['stump', 'Somebody cut it down once. It remembers who. It thinks it was you.'],
    ['tout', 'Will sell you a place in the queue. It’s somebody else’s place, and it’s the wrong queue.'],
    ['weevil', 'There’s two of them. This is the lesser one. The other one’s much the same.'],
    ['gnome', 'He’s been fishing in that pond for thirty years. There’s never been anything in it. He’s not discouraged.'],
    ['headtout', 'Started out with one ticket and a dream. It was somebody else’s dream.'],
    ['grind', 'Same again. And then the same again. Nobody ever told it you could stop for a sandwich.'],
    ['fingerpost', 'Points every way there is. It was going to have the names put on, once somebody’d been and looked.'],
    ['turnstile', 'Told to let them in one at a time. Nobody said what to do if they came in twos.'],
    ['firstcome', 'He was here first. He’ll tell you all about it.'],
    ['firstserved', 'He was also here first. It’s been a difficult few years.'],
  ] },
  { ch: 2, name: 'PLEASE HOLD', of: [
    ['gull', 'It’s being held in a queue of gulls. It can see your chips from there.'],
    ['kiosk', 'Somebody’s in it. They’ve been in it ages. They’re never coming out.'],
    ['eel', 'Two phone lines that got talking. Now you can’t get a word in.'],
    ['hermit', 'Moved into a telephone, for the peace and quiet.'],
    ['limpet', 'Has hold of a rock. Now it has hold of you. It’s not personal, it’s all it knows.'],
    ['answerphone', 'Forty-one messages, and nobody’s ever asked it how IT is.'],
    ['fret', 'It’s a fog. It frets. Somebody asked it to keep an eye on things, and it’s only got the one.'],
    ['operator', 'She was asked to hold the line, please. She’s holding it.'],
  ] },
  { ch: 3, name: 'THE 5:04', of: [
    ['snowman', 'Built one Christmas, and told not to go anywhere. It hasn’t gone anywhere.'],
    ['case', 'Left on the platform. It’s got all its owner’s clothes on, inside.'],
    ['cog', 'It came off something important. It’s keeping that to itself.'],
    ['commuter', 'Looks at its watch. Looks at you. Looks at its watch.'],
    ['cuckoo', 'It’s only got the one line. It’s so worried it’ll miss it.'],
    ['tick', 'Early for everything. It’s only so somebody else could be on time.'],
    ['leaves', 'All of last autumn, told to wait there a minute. It’s the wrong sort of leaves. It’s never been told what the right sort is.'],
  ] },
  { ch: 4, name: 'THE BACK OF THE QUEUE', of: [
    ['idea', 'It seemed like one at the time.'],
    ['scribble', 'Somebody was on the phone. This is what their other hand was up to.'],
    ['rubber', 'Been round the same mistake so often it’s worn a corner off.'],
    ['inkblot', 'Some people look at it and see a butterfly. Those people aren’t being hit with it.'],
    ['redpen', 'Never once been shown a tick. It didn’t know you could.'],
    ['writersblock', 'It’s a big one. It’s sat right where the next bit was going to go.'],
    ['backlog', 'It was only the one thing, to begin with. Then there was a Monday.'],
  ] },
  { ch: 5, name: 'YOU’RE NEXT', of: [
    ['stapler', 'It’s keeping it together. It’s keeping it ALL together. It’s FINE.'],
    ['spiderplant', '“Just water it Tuesdays,” they said. There’s been a lot of Tuesday, and no water.'],
    ['next', 'It was told it was next. It believed them.'],
  ] },
  { ch: 6, name: 'HAD YOUR TURN', of: [
    ['circular', 'You may already have won. You haven’t.'],
    ['donotbend', 'It’s been bent. It’s never got over it.'],
    ['second', 'It’ll get there. It won’t be tomorrow, and it’d rather you didn’t ask.'],
    ['chainletter', 'It’s been round the world eleven times. Nobody’s ever once been pleased to see it.'],
    ['franker', 'What comes in goes out. What comes in goes out. What comes in goes out.'],
  ] },
  { ch: 7, name: 'LOST PROPERTY', of: [
    ['brolly', 'Left on a bus. It’s only ever wanted to be taken out in the rain.'],
    ['oddglove', 'It had somebody’s hand in it, once. That was the nicest it’s ever been.'],
    ['hatstand', 'It’s holding everybody’s hat, till they’re back. It’s starting to think about it.'],
    ['temper', 'Somebody lost it over a jigsaw. They never went back for it. It’s been even crosser since.'],
    ['audit', 'It all has to add up. It’s one over. It’s counted you twice, to be sure.'],
  ] },
  { ch: 8, name: 'NOW SERVING', of: [
    ['seat', 'Please do. It’s not a suggestion.'],
    ['blind', 'It’ll be back at two. It doesn’t say which two.'],
    ['velvet', 'It’s ever so soft. It’s ever so firm about it.'],
    ['vending', 'B4’s been hanging by its corner since it was put in. It’s not dropped. It’s THINKING about it.'],
    ['jobsworth', 'She’s only minding it. It’s been thirty-one years.'],
    ['board', 'It left number four lit up, in case he came back. He might not have seen it, otherwise.'],
  ] },
  { ch: 9, name: 'THE FAR END', of: [
    ['dots', 'And so on, and so on. It’s what you put when you can’t think of the rest.'],
    ['dustsheet', 'It’s what you put over things you aren’t coming back to.'],
    ['tidybow', 'Everything tied up nicely. It’ll do you next.'],
    ['seal', 'He’s a very good boy. He was told to stay, and look at him, he’s STAYING.'],
    ['bagforlife', 'You were meant to bring it back with you. You were meant to keep it by the door.'],
    ['guy', 'He had a go. It was a minute and a half. He jumped over a thing.'],
    ['fullstop', 'It isn’t wicked. It’s what goes at the end. It just always turns up a bit before you’ve finished.'],
    ['ending', 'It’s only the last page. There’s a cover on the other side of it, and a desk, and somebody with a cup of tea.'],
  ] },
  { ch: 10, name: 'ODD JOBS', of: [
    ['bigmarrow', 'She only popped out to get the string. It came second out of one, and it’s been in that shed ever since, thinking about it.'],
    ['gotaway', 'Every time he tells it, it’s a bit bigger. It’s been listening.'],
    ['revolving', 'KEEP IT MOVING, they said. Nobody’s ever been out of it on the side they meant.'],
    ['fluff', 'Nobody knows what it’s off. Nobody’s ever owned anything that colour.'],
    ['coin', 'There’s eleven of them. It comes to about enough for a mint.'],
    ['remote', 'You looked down here. You looked down here TWICE.'],
    ['hoover', 'It only ever wanted to give it a quick go round. It’s got the lot in there, look. It’s got everything anybody ever lost.'],
  ] },
  { ch: 11, name: 'HARDLY EVER', of: [
    ['badpenny', 'It always turns up. It’s turned up. That’s it, that was the time.'],
    ['bluemoon', 'It had been meaning to happen for ages. It’s blue about it.'],
    ['leapday', 'It gets out once every four years, and it isn’t going to spend it indoors.'],
    ['biscuit', 'It’s been going round the plate since the start of the meeting. Everybody’s seen it. Nobody’s said.'],
    ['othersock', 'It’s not lost. YOU’RE lost. It’s been here the whole time.'],
    ['emptytill', 'It’s open. There’s nobody at it. There’s nobody even LOOKING at it. Walk normally.'],
  ] },
];
export const BOOKED: readonly FoeId[] = BOOK.flatMap((c) => c.of.map(([k]) => k));

/** How many you've seen, out of all there are; not counting whatever hardly ever turns up. */
export const seenAll = (g: Game): [number, number] => { const all = BOOK.filter((c) => c.ch < 11).flatMap((c) => c.of.map(([k]) => k)); return [all.filter((k) => g.book[k]).length, all.length]; };
/** Seen it, and maybe seen it off. */
export function meet(g: Game, foes: readonly FoeId[], won: boolean): void { for (const k of foes) { const b = (g.book[k] ??= { met: 0, beat: 0 }); b.met++; if (won) b.beat++; } }
/** From before there was a book: whatever it's possible to work out. */
export function recall(g: Game): void {
  for (const f of Object.keys(g.flags)) {
    const beat = /^beat:[^:]+:(.+)$/.exec(f)?.[1].split('+'), weak = /^weak:([^:]+):/.exec(f)?.[1];
    for (const k of (beat ?? (weak ? [weak] : [])) as FoeId[]) if (k in FOES && !g.book[k]) g.book[k] = { met: 1, beat: 1 };
  }
}
