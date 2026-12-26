// The words. In the voice of the others: RIVET's kind, PIP bwees, CULL IS IN CAPITALS.
import type { Line } from './ui/ui';

export const CRAWL = ['THE WORLD UNFOLDED.', 'MOST OF IT, ANYWAY.', 'IN A PLACE CALLED HALFWAY, IT GOT AS FAR AS THE GROUND.', 'THE GROUND WENT DEEP. THE PEOPLE STAYED FLAT.', 'NOBODY MINDED VERY MUCH.', 'THEN, ONE EVENING, EVERYBODY HAD TO TAKE TURNS.'];

export const START: Line[] = [
  ['rivet', "Handbrake's on. Here we are, then. HALFWAY. Mind the step, it's deeper than you are."],
  ['pip', 'bwee? (it goes behind a lamp post, and comes out the other side)'],
  ['rivet', "I know, love. It's all got a round-the-back except us. Don't think about it."],
  ['rivet', "The MAYOR rang. Said it was urgent. Then he said 'after you', and I said 'no, after you', and that was twenty minutes."],
  ['rivet', "He's over the bridge, in the square. Let's see what he wants."],
];
export const MAYOR1: Line[] = [
  ['mayor', 'Ah! ULTRAGUY! Thank goodness. I have been waiting to say that for an hour and ten minutes.'],
  ['mayor', "It's the turns. Since Tuesday, nobody here can do a thing until it's their go. I can't blink till the baker has."],
  ['mayor', "And in the wood it's worse. Things jump out at you, and then they STAND there. In a row! Waiting!"],
  ['rivet', "So they have a go, and then we have a go? ...That's just manners."],
  ['mayor', 'They hit you, madam.'],
  ['rivet', 'Oh. Bad manners.'],
  ['mayor', 'It comes from the old gate, at the top of the LONG WAY ROUND. Somebody has switched something on up there. Would you?'],
  ['mayor', 'Take these ORANGES. And a tip, from a man who has been in a lot of queues: hit a thing where it is WEAK, and it loses its place.'],
];
export const MAYOR2: Line[][] = [[['mayor', "North, up the steps, and into the wood. I'd come with you, but I'm forty-first."]], [['mayor', 'Hit them where they are weak. WAIT if you must: you will have a GO in hand for later.']]];
export const MAYOR3: Line[] = [['mayor', 'I blinked! Just now! Without asking ANYBODY!'], ['mayor', "...Although. A gate doesn't print its own tickets, does it? Somebody hands those out."]];

export const TALK: Record<string, { before: Line[][]; after: Line[][] }> = {
  percy: { before: [[['percy', 'I am painting the river. It is lovely, only it goes, and then I go, and then it goes.']], [['percy', 'Have you noticed? The water has us in it. Upside down. I asked for that.']]], after: [[['percy', 'It all moves at ONCE now. I had forgotten. I shall need more blue.']]] },
  plum: { before: [[['plum', "I'm putting in a second bridge. I've done one nail. I've got one more go on Thursday."]], [['plum', "Everything's deep except me. I turned sideways in the bath and I was very nearly lost."]]], after: [[['plum', 'Forty nails before breakfast! Try and stop me!']]] },
  wick: { before: [[['wick', "I'm fishing. So's the fish. We're being very fair about it."]], [['wick', "Lamps are lit. I do them one at a time. I always did, mind you. Nothing's changed for me."]]], after: [[['wick', 'Caught one. It said it was not ready. I let it go.']]] },
  miles: { before: [[['miles', "Now THIS is a queue. Nineteen years on the night line, I never saw one so well behaved."]], [['miles', "Mind who you let go first. PIP's quick. A quick one can have two goes to your one, if you're canny."]]], after: [[['miles', "They've all gone home. I'd only just got them in a straight line."]]] },
  dot: { before: [], after: [] },
  reed: { before: [[['reed', "Sit down. The fire's not taking turns with anybody. I've had a word with it."]]], after: [[['reed', "Quiet, isn't it? That's the wood going all at once. It's what it's supposed to sound like."]]] },
};
export const DOT: Line[] = [['dot', "QUIK MART, Halfway branch! It's a table. Anything you like, love."]];
export const SIGNS: Record<string, Line[]> = {
  sign_wood: [['', 'THE LONG WAY ROUND. (Under it, somebody has written: PLEASE WAIT HERE.)']],
  sign_back: [['', 'HALFWAY: back the way you came. That is what makes it halfway.']],
};
export const WOOD_IN: Line[] = [['rivet', "Stay close. If something jumps out, let it finish. Then it's our go."], ['pip', 'bwee. (it has turned its light up)']];
export const CULL_MEET: Line[] = [
  ['rivet', "Hang on. Is that... CULL? What are you doing out here, love?"],
  ['cull', 'I AM DRAWING THE BACK OF THIS TREE.'],
  ['cull', 'NOBODY HAD DONE IT. I HAVE BEEN HERE SINCE TUESDAY.'],
  ['rivet', 'You know everybody has to take turns now?'],
  ['cull', 'I DO NOT MIND. I USED TO GO FIRST. IT WAS LONELY.'],
  ['pip', 'BWEE!'],
  ['cull', 'THE SMALL ONE IS ASKING ME TO COME.'],
  ['cull', 'I WILL COME. I WILL ONLY DELETE THINGS IF THEY ARE RUDE.'],
];
export const GATE: Line[] = [
  ['turnstile', 'HALT. YOU ARE NOT NEXT.'],
  ['rivet', "It's a turnstile. A great big turnstile. TAKING TURNS. Oh, that's AWFUL."],
  ['turnstile', 'ONE AT A TIME. IN THE ORDER YOU ARRIVED. I HAVE BEEN HERE NINE HUNDRED YEARS. NOBODY HAD EVER COME.'],
  ['turnstile', 'THEN SOMEBODY CAME, AND GAVE ME A ROLL OF TICKETS, AND NOW EVERYBODY IS IN MY QUEUE.'],
  ['cull', 'IT IS BIG, AND IT IS SAD. I KNOW ABOUT THAT.'],
  ['turnstile', 'TAKE A NUMBER.'],
];
export const GATE_LOST: Line[] = [['turnstile', 'NEXT.'], ['rivet', "Up you get. We'll have a sit by the fire and try that again."]];
export const GATE_WON: Line[] = [
  ['turnstile', 'OH. IT IS... MY TURN?'],
  ['turnstile', 'NOBODY EVER SAID IT WAS MY TURN.'],
  ['rivet', 'Well, it is now. Go on, love. Through you go.'],
  ['', '(It turns, all the way round, and goes through itself. It takes a while. Nobody rushes it.)'],
  ['pip', 'bwee? (it has found a ticket on the ground)'],
  ['', 'NOW SERVING: 025. The ink is still wet.'],
  ['cull', 'THIS IS NOT ITS WRITING. SOMEBODY IS HANDING THESE OUT.'],
  ['rivet', 'And we\'re only on twenty-five. ...ULTRAGUY? What number were WE?'],
];
