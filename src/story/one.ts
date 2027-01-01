// CHAPTER ONE: THE LONG WAY ROUND. Four minutes past five, on a Tuesday, and everything's stopped but him.
import type { Line } from '../ui/ui';
import { Lost, chat, type Chapter, type Scene } from './cue';
import { FINDS } from './finds';
import { TOP } from './gate';
import { NEAR } from './nearly';

export const CRAWL = ['THE WORLD UNFOLDED.', 'MOST OF IT, ANYWAY.', 'IN A PLACE CALLED HALFWAY, IT GOT AS FAR AS THE GROUND.', 'THE GROUND WENT DEEP. THE PEOPLE STAYED FLAT.', 'NOBODY MINDED VERY MUCH.', 'THEN, ONE TUESDAY, AT FOUR MINUTES PAST FIVE...'];

/** And? */
export const AGAIN = ['AND?', 'AND THEN IT ALL HAPPENED AGAIN.', 'IT WASN’T THE SAME. IT NEVER IS.', 'EVERYBODY KNEW THEIR LINES A BIT BETTER.', 'SO DID THE WEEVILS.', 'IT WAS A TUESDAY. IT WAS FOUR MINUTES PAST FIVE...'];
/** The start of it. */
export const opening: Scene = async (c) => {
  c.look(17, 27.5, 0.72);
  await c.wait(300);
  await c.t.light(1600);
  await c.wait(900);
  await c.emote('ultraguy', '...', 1200);
  c.face('ultraguy', 'e'); await c.wait(450); c.face('ultraguy', 'w'); await c.wait(450); c.face('ultraguy', 's'); await c.wait(300);
  await c.say(['', 'The HAULER’s parked. The engine’s warm. There’s nobody in it.'], ['', 'There’s a note on the windscreen.']);
  await c.walk('ultraguy', 17.6, 29.4, 2.6); c.face('ultraguy', 'w');
  await c.say(['note', '“Gone up the road to look at a gate. PIP’s come with me. You were asleep, you looked like you needed it.”'], ['note', '“Back in five minutes. Tea’s in the flask. R.”'], ['', 'It says 5 O’CLOCK, TUESDAY, at the top. The tea’s still hot.']);
  c.look(20, 24, 1);
  await c.wait(900);
  await c.say(['', 'It’s very quiet. The river isn’t going anywhere. There’s a leaf in front of his face, and it’s not coming down.']);
  await c.emote('ultraguy', '?');
  c.look();
};

const mayor: Scene = async (c) => {
  if (c.is('gate')) return chat('mayor', [...(c.is('got:m_tomes') ? [[['mayor', 'Somebody’s been in my TOMES. And my TROUSERS. I don’t say it was anybody. I only say I NOTICED.', 'cross']] as const] : []), [['mayor', 'I blinked! Just now! Without asking ANYBODY!', 'shock', 'cheer']], [['mayor', '“Holding-on-Sea” it said on that telephone? Lovely place. My sister’s there. She went to ring me up, in the spring.', 'glad'], ['mayor', '...She’s not rung.', 'sad']], [['mayor', 'I gave a speech, you know. All of it. In one go. People LEFT, ULTRAGUY! They were ABLE to!', 'glad']]]);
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
    ['mayor', 'my GO! It’s my go! Oh, thank goodness, ULTRAGUY, listen, I’ve only got a second.', 'shock', 'gasp'],
    ['mayor', 'It’s TURNS! Everybody’s got to take TURNS! It came down out of the wood and it gave us all a TICKET and', 'worried'],
    ['mayor', 'RIVET went up there, to the old gate, it’s at the top of the LONG WAY ROUND, and she never', 'worried'],
    ['mayor', 'So I LOCKED it, the gate to the wood, so nobody else’d go, and I put the key somewhere safe, it’s in my house, it’s in the t', 'worried'],
  );
  c.f.thaw('mayor', false); c.noise('powerDown', 1.4, 0.6);
  await c.wait(800);
  await c.say(['', 'And that was his turn.']);
  // Somebody small, in a hurry
  c.look(19, 11.5, 0.8);
  c.add('tick', 'tick', 19, 7.6, 's');
  await c.wait(700);
  c.noise('move', 1.5);
  await c.walk('tick', 19, 10.4, 6);
  await c.emote('tick', '!', 600);
  await c.say(['tick', 'Oh! You’re up. You’re not supposed to be up. You’re not supposed to be ANYTHING, you’re not on here.', 'shock'], ['tick', 'Nineteen, twenty, twenty-one... no. No orange. Dear, dear. I’m early for the next one as it is.', 'worried']);
  c.face('tick', 'n');
  await c.walk('tick', 19, 4, 8);
  c.gone('tick');
  c.look();
  await c.walk('ultraguy', 18.8, 13.4, 3.2); c.face('ultraguy', 'n');
  await c.say(['', 'There’s a ticket on the step. It says ADMIT ONE. Where the number should be, there isn’t one.'], ['', 'North, then. Up the steps, and into the wood. Only that’s locked, and the key’s in the t.'], ['', 'The MAYOR’s is the stone one, up on the left. It can’t have that many things in it that begin with a T.']);
  c.set('mayor');
  c.noise('clear');
};

/** Dot's got her hand out, and there's a tin. */
const dot: Scene = async (c) => {
  if (c.is('gate')) await c.say(['dot', 'QUIK MART, Halfway branch! It’s a table. Anything you like, love.', 'glad']);
  else if (!c.is('dot')) { c.set('dot'); await c.say(['', 'DOT’s stopped with her hand out for the change. There’s a tin, and a bit of card:'], ['', 'BACK IN A MINUTE. TAKE WHAT YOU NEED. BOLTS IN THE TIN. (I’VE COUNTED THEM. D.)']); }
};

const TALK: Record<string, [before: string, after: readonly (readonly Line[])[]]> = {
  percy: ['PERCY’s painting the river. They’ve both stopped.', [[['percy', 'It all moves at ONCE now. I had forgotten. I shall need more blue.', 'glad']], [['percy', 'I did one of you, the day you came. I went to sketch you out, and you were already there. It never happens, that.', 'glad']], [['percy', 'Did you see the one with the doorway? I keep painting it out. It keeps... no. Never mind. More blue.', 'worried']]]],
  plum: ['PLUM’s half way through a nail. So’s the nail.', [[['plum', 'That’s forty nails before breakfast! Try and stop me! ...Don’t actually.', 'glad']], [['plum', 'I’m putting in a second bridge. For going the other way.']]]],
  wick: ['WICK’s cast his line. The float’s about a foot off the water, thinking about it.', [[['wick', 'Caught one. It said it wasn’t ready. I let it go.', 'glad']], [['wick', 'I do the lamps one at a time. Always did. Nobody MADE me, mind.']]]],
  miles: ['MILES has his mouth shut, and one finger up. You’d stop too, if you were on his bus.', [[['miles', 'Nineteen years on the night bus, I never saw a queue so well behaved. Didn’t care for it.']], [['miles', 'If you’re off to the coast, mind the cliff road. I left a bus on it once.', 'worried']]]],
  bram: ['BRAM’s polishing a glass. He’s got to the difficult bit, at the bottom. There’s a sign: BEDS FREE IF YOU’RE TIRED. TIRED IF THEY’RE FREE.', [[['bram', 'Bed’s there if you want it. No charge. You can pay me by being asleep, it makes the place look busy.', 'glad']], [['bram', 'There’s a room upstairs I keep for somebody’s sister. Booked it in the spring. I’d not like to let it go. You never know, do you?', 'worried']], [['bram', 'I polished that glass for a WEEK, I’m told. You could shave in it.', 'glad']]]],
  agnes: ['AGNES has the post. She’s got a letter in her hand: THE OCCUPIER, THE OLD GATE. It’s been stamped RETURN TO SENDER so many times there’s hardly any letter left.', [[['agnes', 'Nine hundred years that letter’s been going up and down. My mum had it before me. “Nobody in,” she’d say. Somebody WAS in, though, weren’t they?', 'sad']], [['agnes', 'I opened it. I know, I know. It says: “Sorry, got held up. You can stop now. -C.” That’s all. That’s all it ever said.', 'sad']]]],
  pike: ['PIKE’s a walker. You can tell: he’s got a map in a plastic thing round his neck. He’s holding out his hand for a ticket.', [[['pike', 'I’d been stood there a week, I’m told. Best view I’ve ever had of the back of somebody’s head.']], [['pike', 'This map stops, you know. Just past the coast. The rest’s white. I wrote in to complain, and they said it was “coming”.', 'cross']]]],
  june: ['She’s got a badge on that says JUNE. She’s stopped half way through looking over her shoulder, for somebody who isn’t there.', [[['june', 'I’m waiting for my sister. APRIL. She always comes before me. Always has. I’d got here first, for once, and I thought: I’ll just let her go in front.', 'sad']], [['june', 'Do you play dominoes? It’s my go. It’s ACTUALLY my go.', 'glad', 'laugh']]]],
};
const neighbour = (id: string): Scene => async (c) => (c.is('gate') ? chat(id, TALK[id][1]) : c.say(['', TALK[id][0]]));

/** The MAYOR said it's in the t. */
const tuba: Scene = async (c) => {
  if (c.is('woodkey')) return c.say(['', 'A TUBA. It’s got more room in it than it did.']);
  await c.say(['', 'A TUBA. It’s got a cushion, and a little sign: DO NOT TOUCH. (THAT MEANS YOU, HENRY.)']);
  if (!c.is('mayor')) return c.say(['', 'He doesn’t touch it.']);
  await c.say(['', 'He gives it a shake. It rattles.'], ['', 'Well. There’s only one way to get something out of a tuba.']);
  await c.emote('ultraguy', '...', 900);
  c.noise('quake', 1.7, 0.7); c.shake(0.7);
  await c.wait(700);
  await c.say(['', 'PAAAAAARP.']);
  c.noise('deflect', 1.6, 0.7);
  c.set('woodkey');
  await c.got('Out comes THE WOOD KEY. It goes twice round the room, and under the rug, and he gets it in the end.');
};
const woodGate: Scene = async (c) => {
  if (!c.is('woodkey')) return c.say(['', 'It’s locked. There’s a notice, still wet: NOBODY IN. (OR OUT.) BY ORDER. There’s a drawing of the MAYOR on it, looking sorry.']);
  await c.say(['', 'He tries the key. It’s stiff. It sounds a bit of a B flat.']);
  c.noise('door', 0.8); c.f.world.drop('gate_wood'); c.set('woodgate');
  await c.wait(400);
  await c.say(['', 'The gate swings back. It’s dark in there, and there’s not a leaf moving.']);
};
/** RIVET's bench, and what she'd worked out. */
const notebook: Scene = async (c) => {
  await c.say(
    ['', 'It’s RIVET’s notebook. It’s open. She’d have wanted him to look. She’d have said she didn’t.'],
    ['note', '“SUNDAY. Kitchen clock’s a second behind my watch. Fixed the clock.”'],
    ['note', '“MONDAY. Clock’s two seconds behind. Watch is wrong too. RIVER’s wrong. You can’t fix a river. Somebody’s letting the seconds through ONE AT A TIME.”'],
    ['note', '“MONDAY NIGHT. Lay down in the road and put my ear on it. It’s ticking. It’s coming down from the old gate, past NEARLY.”'],
    ['note', '“Gates don’t tick.”'],
  );
  if (c.is('notebook')) return;
  c.set('notebook');
  await c.wait(400);
  await c.say(['', 'There’s one more bit, at the bottom, squeezed in.'], ['note', '“Didn’t wake U.G. He sleeps like somebody’s only just put him down.”']);
  await c.emote('ultraguy', '...', 1100);
};

const reed: Scene = async (c) => {
  if (c.is('gate')) return chat('reed', [[['reed', 'Hear that? That’s the wood going all at once. It’s what it’s supposed to sound like.', 'glad']]]);
  if (c.is('reed')) return chat('reed', [[['reed', 'Sit down. The fire’s not taking turns with anybody. I’ve had a word with it.']], [['reed', 'RIVET went by here. Tuesday. She said it was only a gate.', 'worried']], [['reed', 'Hit a thing where it’s weak and it loses its place. If it’s winding up to something, WAIT, and take it on the chin.']]]);
  c.set('reed');
  await c.say(['reed', 'Evening. You’re moving, then. That’s two of us.', 'glad']);
  await c.emote('ultraguy', '?');
  await c.say(
    ['reed', 'Me? I let everybody go in front. All of them. There’s nobody behind me, so there’s nobody to mind.'],
    ['reed', 'It’s an old wood, this. They say whoever drew it did it one bit at a time, off a list. This tree. Then that tree. Then the next.'],
    ['reed', 'And they say if you’d sat here, back then, and listened, you’d have heard it. All day long. Somebody going “next... next... next...”'],
  );
  if (c.g.party.length > 1) await c.say(['pip', 'bwee?', 'worried'], ['reed', 'Well, no. It stopped. But you’d wonder, wouldn’t you? Who it stopped AT.', 'worried']);
  await c.say(['reed', 'Sit by the fire. It’ll mend you.']);
};

/** Into the wood, on his own, and the first thing in it. */
const woodIn: Scene = async (c) => {
  if (c.is('wood')) return;
  c.set('wood', 'woodgate'); c.g.fire = { map: 'wood', x: 16, z: 64 };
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

/** Before the bridge: three people with their hands out, and somebody going along the line. */
const queueing: Scene = async (c) => {
  const first = !c.is('queued');
  await c.walk('ultraguy', 19.6, 50, 3.2); c.face('ultraguy', 'n');
  c.look(19.6, 48, 0.72);
  if (first) {
    c.set('queued');
    await c.wait(500);
    await c.say(['', 'There’s three people on the path, one behind the other. AGNES, with the post. Somebody with a map. Somebody with a badge on that says JUNE.'], ['', 'They’ve all got their hands out. They’ve all been given a ticket.']);
    c.face('touter', 's');
    await c.say(
      ['touter', '...thirty-one, thank you, madam. Thirty-two. Thirty-three, and mind the step.'],
      ['touter', 'And then I just TAKE them back again, look. Thank you. Thank you. And then I sell them to somebody else.'],
      ['touter', 'They don’t mind! They haven’t said a word!'],
    );
    await c.emote('touter', '!', 700);
    await c.say(['touter', '...You’re a fast one. Whose go is it? It’s not YOUR go. Let’s see your ticket.'], ['', 'He shows it. ADMIT ONE. It turns it over, and holds it up to the light.'], ['touter', 'There’s no NUMBER on it. You can’t have one with no NUMBER. I couldn’t give you anything for that.']);
    await c.emote('ultraguy', '...', 900);
  } else await c.say(['touter', 'You again! There’s a queue, you know! I should know, I sold it!']);
  c.t.save();
  await c.fight(['tout', 'moth'], 'wood', { tune: 'boss' });
  c.f.leave('touter');
  c.set('queue');
  c.look(19, 48.4, 0.74);
  await c.say(['', 'He picks up their tickets, and puts them back. Thirty-one. Thirty-two. Thirty-three. He folds their fingers over, so they’ll stay.']);
  await c.wait(500);
  await c.say(['', 'It doesn’t do anything. Not for ages, it won’t. But it’s theirs.'], ['', '(There’s one more in the leaves. It says 021. That’s PIP’s number. It’s only the stub.)']);
  c.look();
};

/** The top of the wood: PIP's stuck in the air, and there's somebody selling its place. */
const touting: Scene = async (c) => {
  const first = !c.is('touted');
  await c.walk('ultraguy', 17.4, 11.6, 3.2); c.face('ultraguy', 'n');
  c.look(17.5, 9.2, 0.7);
  if (first) {
    c.set('touted');
    await c.wait(500);
    await c.say(['', 'There’s PIP. It’s two feet off the ground, half way through a']);
    await c.say(['pip', 'bw']);
    await c.wait(500);
    await c.emote('headtout', '!', 700);
    await c.say(
      ['headtout', 'Evening, sir! Lovely night for it. Been the same lovely night all week.'],
      ['headtout', 'My lad down the bottom said there was somebody going about giving tickets BACK. I said, don’t be daft. Where’s the money in that?'],
      ['headtout', 'After a place in the queue? I’ve got a beautiful one here. Number twenty-one. One careful owner.'],
      ['headtout', '(It points at PIP.)'],
      ['headtout', 'She left it here to mind the path, the one with the spanner. “Wait there,” she says, “I’ll only be a minute.” And up she goes. And it WAITED. You’ve got to laugh.'],
      ['headtout', 'It won’t be needing its place. It’s not going anywhere, is it? On account of I’ve got its ticket.'],
    );
    await c.emote('ultraguy', '...', 1000);
    await c.say(['headtout', '...You’re not after a place in the queue.']);
  } else await c.say(['headtout', 'Back again! Prices have gone up.']);
  c.t.save();
  await c.fight(['headtout'], 'wood', { boss: true, tune: 'boss' });
  c.f.leave('headtout');
  await c.say(['', 'It’s gone, and it’s left its bag. Hundreds of tickets, all of them somebody’s. 021’s on the top.']);
  await c.walk('ultraguy', 17.7, 9.4, 2.5); c.face('ultraguy', 'e');
  await c.wait(500);
  await c.say(['', 'He holds it up to PIP. Nothing happens. It’s not 021 yet. It won’t be 021 for ages.'], ['', 'He looks at the other one: ADMIT ONE. No number. He holds that up instead.']);
  c.noise('powerUp'); c.t.flash();
  await c.wait(500);
  c.set('pip'); c.f.leave('pipstill');
  const { join } = await import('../game/party');
  join(c.g, 'pip'); c.f.gather(); c.f.loose = true; c.f.put('pip', 18.8, 8.6);
  c.tune('wood');
  await c.say(['pip', 'WEE!', 'glad', 'cheer']);
  await c.emote('pip', '!');
  c.noise('pip_trill');
  await c.walk('pip', 16.4, 9.2, 7); await c.walk('pip', 17.6, 8.2, 7); await c.walk('pip', 18.8, 10.2, 7); await c.walk('pip', 17, 10.7, 7);
  await c.say(['pip', 'bwee! bwee bwee, BWEE. bwee?', 'glad', 'cheer'], ['', 'It says it was going to say something, and now it’s forgotten what.'], ['pip', 'bwee.'], ['', 'And that RIVET went on up, through NEARLY, to the gate. And that she said a minute.'], ['', 'And it’s been a lot of minutes.']);
  await c.emote('pip', '...', 900);
  await c.say(['', 'He goes to put the ticket back in his pocket. It won’t come. PIP’s got hold of the other end.'], ['', 'So that’s how it works. Whoever’s holding it gets a go. There’s only the one, and it’s PIP’s.'], ['', 'ULTRAGUY hasn’t got anything. He’s still moving. PIP looks at him for quite a long time.'], ['pip', 'bwee?', 'worried']);
  c.f.loose = false;
  c.look();
  c.noise('clear');
  await c.got('PIP has joined the queue!');
  await c.say(['', 'With more than one of you, hitting things where they’re WEAK fills the bar over your names. When it’s full, everybody goes AT ONCE.'], ['', '(There’s two of you in the menu, now, as well. If you’ve found anything that’d fit PIP, it’s got it on.)']);
};

/** Somebody's drawn the back of a tree. */
const tree: Scene = (c) => c.say(['', 'Somebody’s been round the back of this tree, and drawn it. Every bit of the bark. It’s very neat.'], ['', 'There’s some grey rubbed out bits, where they had another go. There’s nobody here now.']);

export const ONE: Chapter = {
  talk: {
    mayor, dot, reed, ...Object.fromEntries(Object.keys(TALK).map((k) => [k, neighbour(k)])),
    pipstill: (c) => c.say(['pip', 'bw']), headtout: touting, touter: queueing, ...NEAR.talk, ...TOP.talk,
  },
  things: {
    sign_wood: (c) => c.say(['', 'THE LONG WAY ROUND. (Under it, somebody’s written: PLEASE WAIT HERE.)']),
    sign_back: (c) => c.say(['', 'HALFWAY: back the way you came. That’s what makes it halfway.']),
    sign_nearly: (c) => c.say(['', 'NEARLY: nearly there.']),
    sign_plots: (c) => c.say(['', 'THE ALLOTMENTS, west. NO DOGS. NO FOOTBALL. NO HURRY.']),
    tree_back: tree, m_tuba: tuba, gate_wood: woodGate, w_desk: notebook,
    w_table: (c) => c.say(['', 'Two mugs, and a plate. The other mug’s got a U on it. She did it in nail varnish. She hasn’t got any nail varnish. She must have made some.']),
    chalk1: (c) => c.say(['', 'There’s an arrow, in chalk, and RIVET’s writing.'], ['note', '“THIS WAY, if you’re following me, which you’d better not be. PIP wanted to go in the pond. I said no. PIP’s been in the pond.”']),
    chalk2: (c) => c.say(['', 'More chalk. RIVET’s been past here, as well.'], ['note', '“Ticking’s louder. It isn’t a clock. Clocks go tick TOCK. This one only goes tick.”']),
    chalk3: (c) => c.say(['', 'RIVET’s chalk again. It’s smaller, this one. She must’ve been running out.'], ['note', '“Leaving PIP at the top to mind the path. If you ARE following me: bring a coat. You never bring a coat.”']),
    door_dot: (c) => (c.is('gate') ? c.say(['', 'DOT’s. She’s out. She’s at the table. She’s always at the table.']) : c.say(['', 'It’s locked. There’s a card in the window: AT THE TABLE. BACK WHEN I’M BACK. D.'])),
    door_wick: (c) => c.say(['', 'Knock knock.'], ['', 'It’s locked. WICK does the lamps for the whole of HALFWAY, and there’s never been one on in here.']),
    ...NEAR.things, ...TOP.things,
  },
  spots: [
    { map: 'halfway', x0: 15, z0: 11, x1: 23, z1: 18.6, when: (f) => !f.mayor, run: square },
    { map: 'wood', x0: 14, z0: 46.6, x1: 27, z1: 51.5, when: (f) => !f.queue, run: queueing },
    { map: 'wood', x0: 9, z0: 6, x1: 26, z1: 13.4, when: (f) => !f.pip, run: touting },
    ...NEAR.spots, ...TOP.spots,
  ],
  enter: { wood: woodIn, ...NEAR.enter, ...TOP.enter },
  finds: FINDS,
  chests: {
    c_town: { bag: { orange: 2 }, bolts: 20 }, c_wood1: { bag: { orange: 1, bun: 1 } }, c_wood2: { bag: { fuse: 1 }, bolts: 30 }, c_wood3: { bag: { crisps: 1, orange: 1 }, note: 1 }, c_wood4: { gear: 'button', bag: { mint: 1 } },
    c_nearly: { bag: { urn: 1 }, bolts: 25 }, c_cellar: { bag: { orange: 1, bun: 2 } }, c_cellar2: { bag: { mint: 2 }, bolts: 35 },
    c_deep1: { gear: 'lights' }, c_deep2: { bag: { crisps: 1, orange: 1 }, bolts: 30 }, c_deep3: { bag: { fuse: 1, bun: 2 } }, c_gate: { bag: { urn: 1 } }, c_gate2: { bolts: 40, bag: { mint: 1 } },
    c_plots1: { gear: 'marrow' }, c_plots2: { bag: { urn: 1, crisps: 1 }, bolts: 40 },
  },
  keys: [
    { when: (f) => !!f.mayor && !f.ch2, name: 'ADMIT ONE', text: 'A ticket with no number. Whoever’s holding it gets a go. (PIP’s looking after it, mostly.)' },
    { when: (f) => !!f.woodkey && !f.woodgate && !f.wood, name: 'WOOD KEY', text: 'It’s been in a tuba. It still smells of tuba.' },
    { when: (f) => !!f.lent && !f.grind, name: 'CELLAR KEY', text: 'HOB’s. It’s got flour on it. Everything of HOB’s has.' },
    { when: (f) => !!f.handle, name: 'STARTING HANDLE', text: 'RIVET’s put it on a string, round his neck, so nobody can go first with it.' },
  ],
  goals: [
    [(f) => !f.mayor, 'Everything’s stopped. See if there’s anybody about in HALFWAY, over the bridge.'],
    [(f) => !f.woodkey && !f.wood, 'The way into the wood’s locked, and the MAYOR’s put the key in the t. His house is the stone one, up the steps on the left.'],
    [(f) => !f.wood, 'He’s got the key. North, up the steps, and through the gate into the wood.'],
    [(f) => !f.pip, 'RIVET and PIP went this way, to look at a gate. Follow THE LONG WAY ROUND, up to the top of the wood.'],
    [(f) => !f.nearly, 'RIVET went on, up through NEARLY. North, out of the top of the wood.'],
    [(f) => !f.lent, 'The bridge out of NEARLY’s up, and the miller’s stopped with his hands on the handle. If only somebody could give him a go.'],
    [(f) => !f.grind, 'Something’s going round under the MILL, by itself. HOB’s given him the key to the cellar.'],
    [(f) => !f.bridge2, 'The wheel’s turning. Tell HOB, by the bridge.'],
    [(f) => !f.gate, 'Over the bridge, up THE REST OF THE WAY, to the old gate. RIVET’s up there.'],
    [(f) => !f.home, 'RIVET’s back. HOB’s on the bench in NEARLY, with NAN, and he’s got a cart. He’s going down to HALFWAY.'],
    [(f) => !f.morning, 'It’s been a long Tuesday. There’s a bed at the INN. HOLDING-ON-SEA in the morning.'],
    [(f) => !f.handle, 'FIRST COME and FIRST SERVED have had the HAULER’s starting handle. They went off through THE ALLOTMENTS, west of the INN.'],
  ],
};
export { Lost };
