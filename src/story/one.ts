// CHAPTER ONE: THE LONG WAY ROUND. Four minutes past five, on a Tuesday, and everything's stopped but him.
import { Lost, chat, type Chapter, type Cue, type Scene } from './cue';

export const CRAWL = ['THE WORLD UNFOLDED.', 'MOST OF IT, ANYWAY.', 'IN A PLACE CALLED HALFWAY, IT GOT AS FAR AS THE GROUND.', 'THE GROUND WENT DEEP. THE PEOPLE STAYED FLAT.', 'NOBODY MINDED VERY MUCH.', 'THEN, ONE TUESDAY, AT FOUR MINUTES PAST FIVE...'];

/** The start of it. */
export const opening: Scene = async (c) => {
  c.look(17, 27.5, 0.72);
  await c.wait(300);
  await c.t.light(1600);
  await c.wait(900);
  await c.emote('ultraguy', '...', 1200);
  c.face('ultraguy', 'e'); await c.wait(450); c.face('ultraguy', 'w'); await c.wait(450); c.face('ultraguy', 's'); await c.wait(300);
  await c.say(['', 'The Hauler’s parked. The engine’s warm. There’s nobody in it.'], ['', 'There’s a note on the windscreen.']);
  await c.walk('ultraguy', 17.6, 29.4, 2.6); c.face('ultraguy', 'w');
  await c.say(['rivet', '“Gone up the road to look at a gate. PIP’s come with me. You were asleep, you looked like you needed it.”'], ['rivet', '“Back in five minutes. Tea’s in the flask. R.”'], ['', 'It says 5 O’CLOCK, TUESDAY, at the top. The tea’s still hot.']);
  c.look(20, 24, 1);
  await c.wait(900);
  await c.say(['', 'It’s very quiet. The river isn’t going anywhere. There’s a leaf in front of his face, and it’s not coming down.']);
  await c.emote('ultraguy', '?');
  c.look();
};

const mayor: Scene = async (c) => {
  if (c.is('gate')) return chat('mayor', [[['mayor', 'I blinked! Just now! Without asking ANYBODY!']], [['mayor', '“Holding-on-Sea” it said on that telephone? Lovely place. My sister’s there. She went to ring me up, in the spring.'], ['mayor', '...She’s not rung.']], [['mayor', 'I gave a speech, you know. All of it. In one go. People LEFT, ULTRAGUY! They were ABLE to!']]]);
  if (!c.is('mayor')) return;
  await c.say(['', 'The MAYOR’s stopped half way through a word. It looks like it was going to be a long one.']);
};
/** Up into the square: a bell goes, and it's somebody's turn. */
const square: Scene = async (c) => {
  await c.walk('ultraguy', 18.6, 17.2, 3); c.face('ultraguy', 'w');
  c.look(18, 16, 0.72);
  await c.say(['', 'There’s the MAYOR, with his mouth open. He isn’t moving. None of them are.']);
  await c.wait(400);
  await c.serving('019');
  c.f.thaw('mayor', true);
  await c.emote('mayor', '!', 500);
  c.face('mayor', 'e');
  await c.say(
    ['mayor', 'my GO! It’s my go! Oh, thank goodness, ULTRAGUY, listen, I’ve only got a second.'],
    ['mayor', 'It’s TURNS! Everybody’s got to take TURNS! It came down out of the wood and it gave us all a TICKET and'],
    ['mayor', 'RIVET went up there, to the old gate, it’s at the top of the LONG WAY ROUND, and she never'],
    ['mayor', 'How are YOU moving? What NUMBER are y'],
  );
  c.f.thaw('mayor', false); c.noise('powerDown', 1.4, 0.6);
  await c.wait(800);
  await c.say(['', 'And that was his turn.']);
  // Somebody small, in a hurry
  c.look(19, 11.5, 0.8);
  c.add('tick', 'tick', 19, 7.6, 's');
  await c.wait(700);
  c.noise('select', 2, 0.7);
  await c.walk('tick', 19, 10.4, 6);
  await c.emote('tick', '!', 600);
  await c.say(['tick', 'Oh! You’re up. You’re not supposed to be up. You’re not supposed to be ANYTHING, you’re not on here.'], ['tick', 'Nineteen, twenty, twenty-one... no. No orange. Dear, dear. I’m early for the next one as it is.']);
  c.face('tick', 'n');
  await c.walk('tick', 19, 4, 8);
  c.gone('tick');
  c.look();
  await c.walk('ultraguy', 18.8, 13.4, 3.2); c.face('ultraguy', 'n');
  await c.say(['', 'There’s a ticket on the step. It says ADMIT ONE. Where the number should be, there isn’t one.'], ['', 'North, then. Up the steps, and into the wood.']);
  c.set('mayor');
};

/** Dot's got her hand out, and there's a tin. */
const dot: Scene = async (c) => {
  if (c.is('gate')) await c.say(['dot', 'QUIK MART, Halfway branch! It’s a table. Anything you like, love.']);
  else if (!c.is('dot')) { c.set('dot'); await c.say(['', 'DOT’s stopped with her hand out for the change. There’s a tin, and a bit of card:'], ['', 'BACK IN A MINUTE. TAKE WHAT YOU NEED. BOLTS IN THE TIN. (I’VE COUNTED THEM. D.)']); }
};

const TALK: Record<string, [before: string, after: readonly (readonly (readonly [string, string])[])[]]> = {
  percy: ['PERCY’s painting the river. They’ve both stopped.', [[['percy', 'It all moves at ONCE now. I had forgotten. I shall need more blue.']], [['percy', 'I did one of you, while you were out. It is mostly orange. I had to guess the back.']]]],
  plum: ['PLUM’s half way through a nail. So’s the nail.', [[['plum', 'That’s forty nails before breakfast! Try and stop me! ...Don’t actually.']], [['plum', 'I’m putting in a second bridge. For going the other way.']]]],
  wick: ['WICK’s cast his line. The float’s about a foot off the water, thinking about it.', [[['wick', 'Caught one. It said it wasn’t ready. I let it go.']], [['wick', 'I do the lamps one at a time. Always did. Nobody MADE me, mind.']]]],
  miles: ['MILES has his mouth shut, and one finger up. You’d stop too, if you were on his bus.', [[['miles', 'Nineteen years on the night bus, I never saw a queue so well behaved. Didn’t care for it.']], [['miles', 'If you’re off to the coast, mind the cliff road. I left a bus on it once.']]]],
};
const neighbour = (id: string): Scene => async (c) => (c.is('gate') ? chat(id, TALK[id][1]) : c.say(['', TALK[id][0]]));

const reed: Scene = async (c) => {
  if (c.is('gate')) return chat('reed', [[['reed', 'Hear that? That’s the wood going all at once. It’s what it’s supposed to sound like.']]]);
  if (c.is('reed')) return chat('reed', [[['reed', 'Sit down. The fire’s not taking turns with anybody. I’ve had a word with it.']], [['reed', 'RIVET went by here. Tuesday. She said it was only a gate.']], [['reed', 'Hit a thing where it’s weak and it loses its place. If it’s winding up to something, WAIT, and take it on the chin.']]]);
  c.set('reed');
  await c.say(['reed', 'Evening. You’re moving, then. That’s two of us.']);
  await c.emote('ultraguy', '?');
  await c.say(
    ['reed', 'Me? I let everybody go in front. All of them. There’s nobody behind me, so there’s nobody to mind.'],
    ['reed', 'It’s an old wood, this. They say whoever drew it did it one bit at a time, off a list. This tree. Then that tree. Then the next.'],
    ['reed', 'And they say if you’d sat here, back then, and listened, you’d have heard it. All day long. Somebody going “next... next... next...”'],
  );
  if (c.g.party.length > 1) await c.say(['pip', 'bwee?'], ['reed', 'Well, no. It stopped. But you’d wonder, wouldn’t you? Who it stopped AT.']);
  await c.say(['reed', 'Sit by the fire. It’ll mend you.']);
};

/** Into the wood, on his own, and the first thing in it. */
const woodIn: Scene = async (c) => {
  if (c.is('wood')) return;
  c.set('wood'); c.g.fire = { map: 'wood', x: 16, z: 64 };
  await c.wait(500);
  await c.say(['', 'It’s darker in here. Things have stopped all the way up: moths, seeds, a squirrel with an opinion.']);
  await c.walk('ultraguy', 16, 62.6, 3);
  c.noise('glitch', 1.4, 0.5); c.shake(0.4);
  await c.emote('ultraguy', '!');
  await c.say(['', 'Not everything, though. Something’s got a ticket. Something’s NEXT.']);
  c.t.save();
  await c.fight(['moth'], 'wood', { lines: { start: [['', 'It jumped out. And now it’s stood there. In a row. Waiting.'], ['', 'That’s the QUEUE, along the top. FIGHT when it’s your go. WAIT, and you take half, and keep a GO for later.']] } });
  await c.say(['', 'So that’s how it is. They have a go, and then he has a go.'], ['', 'You’d think somebody’d have said.']);
};

/** The clearing before the bridge: PIP's stuck in the air, and there's somebody selling its place. */
const touting: Scene = async (c) => {
  const first = !c.is('touted');
  await c.walk('ultraguy', 20, 50.2, 3.2); c.face('ultraguy', 'n');
  c.look(21, 48, 0.7);
  if (first) {
    c.set('touted');
    await c.wait(500);
    await c.say(['', 'There’s PIP. It’s two feet off the ground, half way through a']);
    await c.say(['pip', 'bw']);
    await c.wait(500);
    await c.emote('headtout', '!', 700);
    await c.say(
      ['headtout', 'Evening, sir! Lovely night for it. Been the same lovely night all week.'],
      ['headtout', 'After a place in the queue? I’ve got a beautiful one here. Number twenty-one. One careful owner.'],
      ['headtout', '(It points at PIP.)'],
      ['headtout', 'It won’t be needing it. It’s not going anywhere, is it? On account of I’ve got its ticket.'],
    );
    await c.emote('ultraguy', '...', 1000);
    await c.say(['headtout', '...You’re not after a place in the queue.']);
  } else await c.say(['headtout', 'Back again! Prices have gone up.']);
  c.t.save();
  await c.fight(['headtout'], 'wood', { boss: true, tune: 'boss' });
  c.f.leave('headtout');
  await c.say(['', 'It’s gone, and it’s left its bag. Hundreds of tickets, all of them somebody’s. 021’s on the top.']);
  await c.walk('ultraguy', 20.6, 48.6, 2.5); c.face('ultraguy', 'e');
  await c.wait(500);
  await c.say(['', 'He holds it up to PIP. Nothing happens. It’s not 021 yet. It won’t be 021 for ages.'], ['', 'He looks at the other one: ADMIT ONE. No number. He holds that up instead.']);
  c.noise('powerUp'); c.t.flash();
  await c.wait(500);
  c.set('pip'); c.f.leave('pipstill');
  const { join } = await import('../game/party');
  join(c.g, 'pip'); c.f.gather(); c.f.loose = true; c.f.put('pip', 21.6, 47.6);
  c.tune('canopy');
  await c.say(['pip', 'WEE!']);
  await c.emote('pip', '!');
  c.noise('pip_trill');
  await Promise.all([c.walk('pip', 19.4, 48.2, 7)]); await c.walk('pip', 20.6, 47.4, 7); await c.walk('pip', 21.6, 48.9, 7); await c.walk('pip', 20, 49.6, 7);
  await c.say(['pip', 'bwee! bwee bwee, BWEE. bwee?'], ['', 'It says it was going to say something, and now it’s forgotten what.'], ['pip', 'bwee.'], ['', 'And that RIVET’s up at the gate. And that it isn’t only a gate.']);
  c.f.loose = false;
  c.look();
  c.noise('clear');
  await c.got('PIP has joined the queue!');
  await c.say(['', 'With more than one of you, hitting things where they’re WEAK fills the bar over your names. When it’s full, everybody goes AT ONCE.']);
};

/** Somebody's drawn the back of a tree. */
const tree: Scene = (c) => c.say(['', 'Somebody’s been round the back of this tree, and drawn it. Every bit of the bark. It’s very neat.'], ['', 'There’s some grey rubbed out bits, where they had another go. There’s nobody here now.']);

const gate: Scene = async (c) => {
  const first = !c.is('gatemet');
  c.f.face = 'n';
  await c.walk('ultraguy', 17.5, 11.6, 3);
  c.look(17.5, 9.4, 1.05);
  await c.out('n');
  if (first) {
    c.set('gatemet');
    await c.say(
      ['turnstile', 'HALT. YOU ARE NOT NEXT.'],
      ['pip', 'BWEE!'],
      ['', 'There’s somebody in it. Half way round, one boot in the air, with a spanner.'],
      ['', 'It’s RIVET.'],
    );
    await c.emote('ultraguy', '!');
    await c.say(
      ['turnstile', 'THAT ONE WISHED TO LOOK AT MY WORKINGS. THAT ONE IS NUMBER FOUR THOUSAND AND SIX.'],
      ['turnstile', 'I HAVE BEEN HERE NINE HUNDRED YEARS. SOMEBODY SAID: COUNT THEM IN. NOBODY EVER CAME.'],
      ['turnstile', 'THEN THE SMALL ONE CAME, IN THE HAT, AND GAVE ME A ROLL OF TICKETS. NOW EVERYBODY IS IN MY QUEUE.'],
      ['turnstile', 'WHAT IS YOUR NUMBER?'],
    );
    await c.wait(700);
    await c.say(['turnstile', 'EVERYBODY HAS A NUMBER.']);
    await c.emote('ultraguy', '...', 900);
  } else await c.say(['turnstile', 'YOU ARE STILL NOT NEXT.']);
  c.t.save();
  await c.fight(['turnstile'], 'ruin', {
    boss: true, rescue: 'rivet', tune: 'boss',
    lines: {
      half: [['', 'Something goes CLUNK, inside it. Something that sounds a lot like a spanner.']],
      join: [['rivet', '...four thousand and SIX? I’ll give you four thousand and six!'], ['rivet', 'Hello, love. Hello, PIP. What day is it? Never mind. BUDGE UP.']],
    },
  });
  await won(c);
};
async function won(c: Cue): Promise<void> {
  c.tune('memories');
  c.f.put('ultraguy', 17.5, 11.6);
  await c.out('n');
  await c.say(['turnstile', 'OH.'], ['turnstile', 'IT IS... MY TURN?'], ['turnstile', 'NOBODY EVER SAID IT WAS MY TURN.']);
  await c.wait(400);
  await c.say(['rivet', 'Nine hundred years, and nobody came back to tell you you could stop?'], ['turnstile', 'THEY SAID: COUNT THEM IN. THEY SAID: I WILL ONLY BE A MINUTE.'], ['rivet', 'Well. You’ve done it. That’s everybody. Go on, love. Through you go.']);
  c.shake(0.5); c.noise('quake', 0.7, 0.6);
  await c.say(['', '(It turns, all the way round, and goes through itself. It takes a while. Nobody rushes it.)']);
  await c.f.fadeOut('turnstile');
  c.set('gate');
  // And everything starts
  await c.wait(500);
  c.noise('bell', 0.8);
  await c.wait(900);
  c.t.flash(); c.f.wake();
  c.noise('wind', 1, 0.7);
  c.look(17.5, 10, 1.15);
  await c.wait(1500);
  await c.say(['', 'A leaf comes down. Then all of them do.'], ['pip', 'bwee...']);
  c.look(17.5, 11, 0.7);
  c.face('rivet', 'w'); c.face('ultraguy', 'e');
  await c.say(
    ['rivet', 'You came up here on your own. All that way, with everything stopped.'],
    ['rivet', 'I left you a flask and everything. ...Did you drink it?'],
  );
  await c.emote('ultraguy', '...', 900);
  await c.say(['rivet', 'You daft thing. Come here.']);
  await c.walk('rivet', 18.15, 11.7, 2);
  await c.wait(1300);
  // On the arch
  c.add('tick', 'tick', 17.5, 4.6, 's');
  c.noise('select', 2, 0.7);
  await c.emote('tick', '!', 700);
  for (const id of ['ultraguy', 'rivet', 'pip']) c.face(id, 'n');
  c.look(17.5, 8.8, 1);
  await c.say(
    ['tick', 'No, no, no, no. It was all in ORDER! We’d got to twenty-four! That’s FURTHER THAN WE’VE EVER GOT!'],
    ['rivet', 'Who are you when you’re at home?'],
    ['tick', 'I’m never AT home, that’s rather the point, I’m always just about to'],
    ['tick', 'It’ll have to start again from ONE. Do you know who’s got to be TOLD that? Do you know how long it’s been WAITING?'],
    ['rivet', 'How long what’s been waiting?'],
    ['tick', '...I’m late. I’m never late. You’ve made me LATE.'],
  );
  c.face('tick', 'n');
  await c.f.fadeOut('tick');
  await c.wait(700);
  c.noise('bell', 1.7, 0.6); await c.wait(500); c.noise('bell', 1.7, 0.6);
  await c.emote('rivet', '?');
  await c.say(['', 'There’s a telephone ringing. There’s a telephone, on the gatepost. It wasn’t there before.'], ['rivet', 'Hello? Yes? ...This is she.']);
  await c.wait(600);
  await c.say(
    ['operator', 'thank you for waiting. your call is important to us. you are number. four. thousand. and. six.'],
    ['rivet', 'I’ve just BEEN four thousand and'],
    ['operator', 'please hold.'],
    ['', '(There’s some music. It isn’t good music.)'],
    ['rivet', 'It’s a HOLDING number. ...Holding. HOLDING-ON-SEA. It’s on the dial, look.'],
    ['rivet', 'Right. If somebody’s giving out tickets, somebody’s giving THEM the tickets. Back to the Hauler. I’ll drive.'],
  );
  await c.in();
  c.look();
  c.set('ch2');
  c.noise('clear');
  await c.got('RIVET’s with you. The HAULER can take you to HOLDING-ON-SEA.');
  c.tune('canopy');
}

export const ONE: Chapter = {
  talk: {
    mayor, dot, reed, percy: neighbour('percy'), plum: neighbour('plum'), wick: neighbour('wick'), miles: neighbour('miles'),
    pipstill: (c) => c.say(['pip', 'bw']), headtout: touting,
  },
  things: {
    sign_wood: (c) => c.say(['', 'THE LONG WAY ROUND. (Under it, somebody’s written: PLEASE WAIT HERE.)']),
    sign_back: (c) => c.say(['', 'HALFWAY: back the way you came. That’s what makes it halfway.']),
    tree_back: tree,
  },
  spots: [
    { map: 'halfway', x0: 15, z0: 11, x1: 23, z1: 18.6, when: (f) => !f.mayor, run: square },
    { map: 'wood', x0: 12, z0: 47, x1: 26, z1: 51.5, when: (f) => !f.pip, run: touting },
    { map: 'wood', x0: 9, z0: 6, x1: 26, z1: 13.4, when: (f) => !f.gate, run: gate },
  ],
  enter: { wood: woodIn },
  chests: {
    c_town: { bag: { orange: 2 }, bolts: 20 }, c_wood1: { bag: { orange: 2, crisps: 1 } }, c_wood2: { bag: { fuse: 1 }, bolts: 40 }, c_wood3: { bag: { crisps: 2, orange: 1 }, note: 1 },
  },
  goals: [
    [(f) => !f.mayor, 'Everything’s stopped. See if there’s anybody about in HALFWAY, over the bridge.'],
    [(f) => !f.pip, 'RIVET went to look at a gate, at the top of THE LONG WAY ROUND. North, up the steps, and into the wood.'],
    [(f) => !f.gate, 'RIVET’s at the gate, at the top of the wood. Over the bridge, past the fire, and up.'],
  ],
};
export { Lost };
