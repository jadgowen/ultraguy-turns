// The top of the hill: TURNSTILE, and who's in it. And after that, home, and the night, and who's had the handle.
import { thirteen } from './six';
import { chat, type Cue, type Scene } from './cue';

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
    );
    c.shake(0.8); c.noise('quake', 0.8); void c.f.fling('pip', -0.6, 0.5); await c.f.fling('ultraguy', 0, 0.5, 380, 0.4);
    await c.say(
      ['pip', 'BWEE!', 'glad', 'point'],
      ['', 'There’s somebody in it. Half way round, one boot in the air, with a spanner.'],
      ['', 'It’s RIVET.'],
    );
    await c.emote('ultraguy', '!');
    await c.say(
      ['pip', 'BWEE BWEE BWEE!', 'glad'],
      ['turnstile', 'THAT ONE WISHED TO LOOK AT MY WORKINGS. THAT ONE IS NUMBER FOUR THOUSAND AND SIX.'],
      ['turnstile', 'I HAVE BEEN HERE NINE HUNDRED YEARS. SOMEBODY SAID: COUNT THEM IN. NOBODY EVER CAME.'],
      ['turnstile', 'THEN THE SMALL ONE CAME, IN THE HAT, AND GAVE ME A ROLL OF TICKETS. IT SAID: SOMEBODY AT THE BACK IS WAITING FOR THEIR TURN. THE SOONER YOU START, IT SAID.'],
      ['turnstile', 'SO I STARTED. NOW EVERYBODY IS IN MY QUEUE. I HAVE NEVER BEEN SO BUSY.'],
      ['turnstile', 'WHAT IS YOUR NUMBER?'],
    );
    await c.wait(700);
    c.look(17.5, 8.6, 0.72);
    await c.say(['turnstile', 'EVERYBODY HAS A NUMBER.']);
    await c.emote('ultraguy', '...', 900);
  } else await c.say(['turnstile', 'YOU ARE STILL NOT NEXT.']);
  c.t.save();
  await c.fight(['turnstile'], 'ruin', {
    boss: true, rescue: ['rivet'], tune: 'boss',
    lines: {
      half: [['', 'Something goes CLUNK, inside it. Something that sounds a lot like a spanner.']],
      join: [['rivet', '...four thousand and SIX? I’ll give you four thousand and six!', 'cross'], ['rivet', 'Hello, love. Hello, PIP. What day is it? Never mind. BUDGE UP.', 'glad']],
    },
  });
  await won(c);
};
async function won(c: Cue): Promise<void> {
  c.tune('tender');
  c.f.put('ultraguy', 17.5, 11.6);
  await c.out('n');
  await c.say(['turnstile', 'OH.'], ['turnstile', 'IT IS... MY TURN?'], ['turnstile', 'NOBODY EVER SAID IT WAS MY TURN.']);
  await c.wait(400);
  await c.say(['rivet', 'Nine hundred years, and nobody came back to tell you you could stop?'], ['turnstile', 'THEY SAID: COUNT THEM IN. THEY SAID: I WILL ONLY BE A MINUTE.'], ['rivet', 'Well. You’ve done it. That’s everybody. Go on, love. Through you go.', 'glad']);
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
  await c.say(['', 'A leaf comes down. Then all of them do.'], ['pip', 'bwee...', 'sad']);
  c.look(17.5, 11, 0.7);
  c.face('rivet', 'w'); c.face('ultraguy', 'e');
  await c.say(
    ['rivet', 'You came up here on your own. All that way, with everything stopped.', 'shock'],
    ['rivet', 'I left you a flask and everything. ...Did you drink it?'],
  );
  await c.emote('ultraguy', '...', 900);
  await c.say(['rivet', 'You daft thing. Come here.', 'glad']);
  c.wide(); c.look(17.8, 11.4, 0.55);
  await c.hug('rivet', 'ultraguy', 1200);
  await c.walk('pip', 18, 12.1, 4); c.act('pip', 'laugh'); await c.say(['', '(It goes on for a while. PIP gets in the middle.)']);
  await c.wait(900); c.wide(false);
  // On the arch
  c.add('tick', 'tick', 17.5, 4.6, 's');
  c.noise('move', 1.5);
  await c.emote('tick', '!', 700);
  for (const id of ['ultraguy', 'rivet', 'pip']) c.face(id, 'n');
  c.look(17.5, 8.8, 1);
  await c.say(
    ['tick', 'No, no, no, no. It was all in ORDER! We’d got to twenty-four! That’s FURTHER THAN WE’VE EVER GOT!', 'cross'],
    ['rivet', 'Who are you when you’re at home?', 'cross'],
    ['tick', 'I’m never AT home, that’s rather the point, I’m always just about to', 'worried'],
    ['tick', 'It’ll have to start again from ONE. Do you know who’s got to be TOLD that? Do you know how long it’s been WAITING?', 'cross'],
    ['rivet', 'How long what’s been waiting?'],
    ['tick', '...I’m late. I’m never late. You’ve made me LATE.', 'worried'],
  );
  c.face('tick', 'n');
  await c.f.fadeOut('tick');
  await c.wait(700);
  c.noise('bell', 1.7, 0.6); await c.wait(500); c.noise('bell', 1.7, 0.6);
  await c.emote('rivet', '?');
  await c.say(['', 'There’s a telephone ringing. There’s a telephone, on the gatepost. It wasn’t there before.'], ['rivet', 'Hello? Yes? ...This is she.']);
  await c.wait(600);
  await c.say(
    ['voice', 'thank you for waiting. your call is important to us. you are number. four. thousand. and. six.'],
    ['rivet', 'I’ve just BEEN four thousand and', 'cross'],
    ['voice', 'please hold.'],
    ['', '(There’s some music. It isn’t good music.)'],
    ['rivet', 'It’s a HOLDING number. ...Holding. HOLDING-ON-SEA. It’s on the dial, look.', 'shock'],
    ['rivet', 'Right. If somebody’s giving out tickets, somebody’s giving THEM the tickets. We’ll want the HAULER.'],
    ['rivet', 'It’s a long walk back to it, mind. HOB’s got a cart, down in NEARLY. He owes me for a sprocket.', 'worried'],
  );
  await c.in();
  c.look();
  c.noise('clear');
  await c.got('RIVET has joined the queue!');
  await c.say(['', 'She swings three times, and each one’s quicker. Tap on every one of them.']);
  c.tune('ruin');
}

/** They've put ropes up. */
const ropes: Scene = async (c) => {
  if (c.is('ropes') || c.is('gate')) return;
  c.set('ropes');
  await c.wait(400);
  await c.say(['', 'It’s an old gate, with nothing either side of it. In front of it there’s ropes. Up, and back, and up, and back.'], ['horn', 'PLEASE FOLLOW THE ROPES.'], ['', 'There’s nobody else here. There’s nobody else as far as you can see.']);
  await c.emote('pip', '...', 800);
  await c.say(['pip', 'bwee.'], ['', 'PIP goes straight over the top. ULTRAGUY’s already started going round. It’d be rude not to.']);
};

/** Down to HALFWAY, all three of you, and everybody's out. */
const home: Scene = async (c) => {
  if (!c.is('gate') || c.is('home')) return;
  c.set('home');
  c.t.go('halfway', 18.6, 18.2, 'n');
  c.f.free = false;
  for (const [id, x, z, w] of [['hob', 21.4, 15.6, 'w'], ['nan', 22.3, 16.2, 'w'], ['bram', 14.8, 15.2, 'e']] as const) c.add(id, id, x, z, w);
  c.tune('halfway');
  c.look(18.4, 16.4, 0.86);
  await c.t.light(900);
  await c.out('n');
  await c.say(
    ['mayor', 'and so, in SHORT, and I’ll be BRIEF, and I’ve only got the nine points', 'glad', 'cheer'],
    ['mayor', 'POINT THE FIRST. I would like to thank everybody for WAITING.'],
  );
  await c.wait(300);
  await c.say(['', 'Nobody laughs. Then everybody does, all at the same time.']);
  c.noise('clear'); c.all('laugh', 'mayor', 'bram', 'nan', 'hob', 'rivet', 'pip', 'ultraguy', 'dot', 'wick'); await c.wait(1700); c.all(null, 'mayor', 'bram', 'nan', 'hob', 'rivet', 'pip', 'ultraguy', 'dot', 'wick');
  await c.say(
    ['bram', 'There’s pie! There’s a pie been in since Tuesday, and it’s not even caught!', 'glad', 'cheer'],
    ['nan', 'You’ll be the lad with the U on. Turn round. ...Yes, I ran out of front. Does it fit?', 'glad'],
    ['hob', 'He went down my cellar, you know. On his own. I’ve not been down there on my own since I was forty.', 'glad', 'laugh'],
    ['rivet', 'Did he. ...He never said.', 'shock'],
  );
  await c.emote('ultraguy', '...', 900);
  await c.say(['mayor', 'POINT THE SECOND. RIVET tells me this isn’t the end of it. There’s a telephone, it seems, and it’s at HOLDING-ON-SEA.'], ['mayor', 'My sister’s at HOLDING-ON-SEA.', 'worried']);
  await c.wait(600);
  await c.say(['mayor', 'She rings on a Sunday. She’s always rung on a Sunday. I thought, she’ll be busy.', 'sad'], ['mayor', '...I haven’t got a point the third.', 'sad'], ['rivet', 'We’ll go and look, love. First thing. The HAULER’s all fuelled up.', 'glad'], ['rivet', 'TONIGHT, though, I’m having a piece of that pie. I’ve been stood on one leg for a week.', 'glad', 'laugh']);
  await c.in();
  c.look();
  for (const id of ['hob', 'nan', 'bram']) c.gone(id);
  c.set('do');
  c.noise('clear');
  await c.say(['', 'Have a wander. Everybody’s about, and the doors are open. When you’re done, there’s a bed at the INN.']);
};

/** That night, sat on the step of the HAULER. Hands back nothing: it's morning. */
export const night: Scene = async (c) => {
  await c.say(['', 'It’s a good bed. PIP’s asleep before he’s got his boots off. It’s using them.'], ['', 'It’s RIVET’s that’s empty.']);
  await c.t.dark(900);
  c.t.go('halfway', 18.4, 30.2, 'n'); c.f.face = 'w';
  c.f.free = false;
  for (const id of ['wick', 'mayor', 'dot', 'percy', 'plum', 'miles', 'agnes', 'pike']) c.f.leave(id);
  if (c.f.party[1]) c.f.party[1].root.visible = false;
  c.add('rivet', 'rivet', 16.8, 29.6, 's');
  c.look(17.2, 29, 0.66);
  c.tune('tender');
  await c.t.light(1200);
  await c.wait(500);
  c.face('rivet', 'e');
  await c.say(['rivet', 'Can’t sleep either? No. It’s funny, being tired, when you’ve been stood still for a week.', 'sad']);
  await c.walk('ultraguy', 17.8, 29.7, 2); c.face('ultraguy', 's'); c.face('rivet', 's');
  await c.wait(600);
  await c.say(
    ['rivet', 'I could hear it, you know. In there. It counted. All night long. “Next. Next. Next.” And nobody came, and it’d start again.', 'worried'],
    ['rivet', 'I thought, well, somebody’ll come. And then I thought, who, though? Who’d come? They’ll all have stopped.', 'sad'],
  );
  await c.wait(500);
  await c.say(['rivet', '...And then I thought: oh. HE won’t have.', 'glad'], ['rivet', 'I don’t know why I thought it. I just knew. As if you’d not be in the same line as the rest of us.']);
  await c.emote('ultraguy', '?', 1000);
  await c.say(
    ['rivet', 'Well, you’re not from anywhere, are you? I’ve never liked to ask.'],
    ['rivet', 'You were just stood on the bridge, one morning. I said, are you waiting for somebody? And you had a think, and you shook your head, and you picked up the other end of my toolbox.'],
    ['rivet', 'And that was that.', 'glad'],
  );
  await c.wait(700);
  await c.say(['rivet', 'I found PIP in a box, and I found you on a bridge. Other folk collect stamps.', 'glad']);
  await c.emote('ultraguy', '...', 1000);
  if (c.is('got:w_shelf')) await c.say(['rivet', 'You’ve found that parcel, I see. It was for your birthday. And then I thought, I don’t know when that is, and nor do you.'], ['rivet', 'So we’ll say it was Tuesday.', 'glad']);
  else await c.say(['rivet', 'I’ve a parcel for you, on the shelf, behind the paint. It was for your birthday. And then I thought, I don’t know when that is, and nor do you. So we’ll say it was Tuesday.', 'glad']);
  await c.wait(600);
  await c.say(['rivet', 'Get some sleep, love. I’ll be up in a minute.']);
  await c.wait(300);
  await c.say(['rivet', '...I will, you know. I’ll actually be a minute. I’ll count.', 'glad']);
  await c.wait(900);
  await c.t.dark(1400);
  // And in the morning
  const { rest } = await import('../game/party');
  rest(c.g); c.noise('rest');
  await c.wait(1100);
  c.set('morning');
  c.t.go('halfway', 18.4, 30.2, 'n');
  c.f.free = false;
  c.g.fire = { map: 'halfway', x: 18.4, z: 30.2 };
  c.look(17.6, 28.6, 0.8);
  await c.t.light(900);
  await c.out('n');
  await c.say(['rivet', 'Right! Flask, spanner, PIP. In you get. All it wants is a turn of the starting handle, and we’re', 'glad', 'point'], ['rivet', '...']);
  await c.emote('rivet', '!', 700);
  await c.say(['rivet', 'WHERE’S MY STARTING HANDLE?', 'shock']);
  c.face('wick', 'w');
  await c.emote('wick', '...', 700);
  await c.say(
    ['wick', 'Two fellas had that. I was doing the lamps. All in yellow, the one, and the other one all in green.'],
    ['wick', 'They were having a row about which of them was stealing it.'],
    ['pip', 'BWEE!', 'cross'],
    ['rivet', 'Oh, you KNOW them, do you? And what do they want with it?', 'cross', 'point'],
    ['wick', 'Said they were going to be FIRST TO THE SEASIDE. I said, that’s a handle, that’s not a truck. They said they’d got the important bit.'],
    ['wick', 'Went off through THE ALLOTMENTS. West, past the INN. You’ll not have trouble following. They went through everything side by side.'],
  );
  await c.in();
  c.look();
};

/** THE ALLOTMENTS, and BERYL, who's cross. */
const plots: Scene = async (c) => {
  if (!c.is('morning') || c.is('plots')) return;
  c.set('plots');
  await c.wait(400);
  await c.walk('ultraguy', 37, 17.2, 3); c.face('beryl', 'e');
  await c.out('w');
  c.look(36, 16.4, 0.8);
  await c.say(
    ['beryl', 'You’re not walking on my beans as well, are you?', 'cross'],
    ['rivet', 'We’re after two fellas with a handle.'],
    ['beryl', 'I’m after two fellas with a handle! Right through the runners, side by side, shoving. “After me!” “No, after ME!” I’ve got a gap in there you could get a bus down.', 'cross'],
    ['beryl', 'And they’ve woke the GNOMES up. They’re patient, gnomes are. They’ll sit there with a rod for a hundred years. But they do NOT like being gone in front of.', 'cross'],
    ['beryl', 'Down the far end, by the compost. It’s a dead end. They’ll be arguing about whose fault that is.'],
  );
  await c.in();
  c.look();
};
/** Two of them, and one handle. */
const pairUp: Scene = async (c) => {
  const first = !c.is('pairmet');
  await c.walk('ultraguy', 10.8, 19.4, 3); await c.out('w');
  c.look(8.8, 18.6, 0.78);
  if (first) {
    c.set('pairmet');
    await c.say(
      ['firstcome', 'If you’d let me go FIRST we’d be THERE by now!'],
      ['firstserved', 'If I’D gone first I wouldn’t have gone into a COMPOST HEAP!'],
      ['firstcome', 'You DID go first! We went in it at the SAME TIME!'],
      ['firstserved', '...Did we? Who won?'],
      ['rivet', 'Excuse me. That’s my handle.', 'cross', 'point'],
    );
    await c.emote('firstcome', '!', 600);
    await c.say(['firstcome', 'It’s the one off the GATE! With the friend with NO NUMBER!'], ['firstserved', 'Well, we’ve got a number! We’ve got the BEST number! Get behind us!'], ['firstcome', 'Behind ME!'], ['firstserved', 'Behind ME!']);
  } else await c.say(['firstcome', 'They’ve come back! I saw them first!'], ['firstserved', 'I saw them BEFORE you saw them!']);
  c.t.save();
  await c.fight(['firstcome', 'firstserved'], 'plots', { boss: true, tune: 'boss', lines: { start: [['', 'They’re both shouting at once. When one of them goes twice, or three times, there’s a ring for every one of them.']] } });
  c.tune('tender');
  c.f.put('ultraguy', 10.8, 19.4);
  await c.out('w');
  c.look(8.6, 18.4, 0.72);
  await c.say(
    ['firstcome', 'Ow. ...I went down first.'],
    ['firstserved', 'I think you’ll find that I'],
    ['rivet', 'Hey. Stop it. The pair of you. Let’s see these numbers, then.', 'cross'],
  );
  await c.wait(500);
  await c.say(['', 'They get their tickets out. They’ve been folded up very small, and unfolded a lot.'], ['', '001, says the one. 001, says the other.']);
  await c.emote('rivet', '...', 1000);
  await c.say(
    ['rivet', 'They’re the same.', 'shock'],
    ['firstserved', 'The small one in the hat ran out of ones, and did another. It said, sort it out between you.'],
    ['firstcome', 'So we’ve been sorting it out.'],
    ['rivet', 'And what happens to whoever’s second?'],
    ['firstcome', '...'],
    ['firstserved', 'Nobody ever said.'],
    ['firstcome', 'We just thought it must be AWFUL.'],
  );
  await c.wait(600);
  await c.say(['', 'ULTRAGUY holds the little gate open, at the end of the plots. He stands to one side of it. He’s got all day.']);
  await c.wait(400);
  await c.say(['firstcome', '...After you.'], ['firstserved', 'No, no. After YOU.'], ['firstcome', 'I couldn’t possibly.'], ['firstserved', 'I insist.']);
  await c.say(['rivet', 'Oh, for goodness’ sake. They’ll be there till Christmas.', 'worried']);
  await Promise.all([c.f.fadeOut('firstcome', 1500), c.f.fadeOut('firstserved', 1500)]);
  await c.say(['', '(They go through together, in the end. It’s a bit of a squeeze.)']);
  await c.in();
  c.set('handle', 'ch2');
  c.noise('clear');
  await c.got('He’s got the STARTING HANDLE!');
  await c.say(['rivet', 'That’s us, then. Back to the HAULER. You can turn it, and I’ll steer.', 'glad', 'cheer'], ['rivet', 'HOLDING-ON-SEA. I’ve not been back there in years.']);
  c.look();
  c.tune('nearly');
};

export const TOP = {
  talk: {
    beryl: async (c: Cue) => (!c.is('gate') ? c.say(['', 'She’s got a trowel in one hand, and a marrow in the other. She’s stopped half way through deciding.']) : c.is('handle') ? chat('beryl', [[['beryl', 'Got your handle? Good. Mind the runners on the way out.', 'glad']], [['beryl', 'I had a marrow in for Best in Show. Second prize. I said to them, second to WHAT? It was the only marrow.', 'cross']]]) : c.say(['beryl', 'Down the far end, by the compost. And go ROUND the beans.', 'cross'])),
    firstcome: pairUp, firstserved: pairUp, turnstile: gate,
  } as Record<string, Scene>,
  things: {
    sign_ropes: (c: Cue) => c.say(['', 'PLEASE FOLLOW THE ROPES. WAITING TIME FROM THIS POINT: (It’s been crossed out, and done again, and crossed out.)']),
    horn4: (c: Cue) => (c.is('gate') ? c.say(['', 'It’s off. There’s a robin moved in already.']) : c.say(['horn', 'NUMBER TWENTY-THREE. NUMBER TWENTY-THREE. ...I CAN WAIT.'])),
    sign_plots2: (c: Cue) => c.say(['', 'THE ALLOTMENTS. Everybody gets the same size. Somebody’s got down on their hands and knees and checked.']),
    scarecrow: (c: Cue) => c.say(['', 'It’s a scarecrow. It’s the only one here that’s MEANT to stand still, and it looks a bit put out about everybody else.']),
    door_shed: (c: Cue) => c.say(['', 'BERYL’s shed. There’s a padlock on it the size of a marrow. It’s where the marrow is.']),
    hauler: async (c: Cue) => (c.is('morning') ? c.say(['rivet', 'She’ll not start without the handle, love. THE ALLOTMENTS. West, past the INN.']) : c.is('home') ? c.say(['rivet', 'In the morning. I’ve had a long week. I’ve had the same day of it seven times.', 'sad']) : c.say(['', 'The HAULER. RIVET’s got the keys. The seat’s still warm.'])),
    inn_bed: async (c: Cue) => { if (c.is('do') && !c.is('morning')) await night(c); else if (c.is('done') && !c.is('six')) await thirteen(c); },
  } as Record<string, Scene>,
  spots: [
    { map: 'gate', x0: 9, z0: 6, x1: 26, z1: 13.4, when: (f: Record<string, boolean>) => !f.gate, run: gate },
    { map: 'plots', x0: 3, z0: 12, x1: 12.4, z1: 24, when: (f: Record<string, boolean>) => !!f.morning && !f.handle, run: pairUp },
  ],
  enter: { gate: ropes, halfway: home, plots } as Record<string, Scene>,
};
