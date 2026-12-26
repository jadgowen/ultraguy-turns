// CHAPTER TWO: PLEASE HOLD. A harbour where everybody's on the telephone, and nobody's been put through.
import { join } from '../game/party';
import { chat, type Chapter, type Scene } from './cue';

const arrive: Scene = async (c) => {
  if (c.is('harbour')) return;
  c.set('harbour');
  await c.card('CHAPTER TWO', 'PLEASE HOLD');
  c.look(23, 14, 1.15);
  await c.t.light(1500);
  await c.wait(2200);
  c.look();
  await c.out('n');
  await c.say(
    ['rivet', 'There. Smell that. Chips, and rust. I did my apprenticeship on that pier.'],
    ['pip', 'bwee?'],
    ['rivet', 'No, it’s meant to go in and out, love. The sea. That’s the main thing about it.'],
    ['', 'There’s a wave, half way up the beach. It’s been half way up the beach since Tuesday.'],
    ['', 'And there’s people. They’re not stopped, quite. They’re all stood very still, with a telephone each, nodding.'],
  );
  await c.emote('rivet', '?');
  await c.say(['rivet', 'Right. Find somebody who’s not on the phone.']);
  await c.in();
};

const held = (id: string, before: readonly (readonly [string, string])[][], after: readonly (readonly [string, string])[][]): Scene => (c) => chat(`${id}${c.is('operator') ? '2' : ''}`, c.is('operator') ? after : before);
const major = held('major',
  [[['major', 'Yes. Yes, I’ll hold. No, I’m still here.'], ['major', 'I’m ringing my brother. He’s a MAYOR, you know. Halfway up the... well, HALFWAY.'], ['major', 'I only wanted to ask how he was. That was in the spring.']], [['major', 'I’m fourth in the queue. I was third, yesterday. I expect that’s a good sign.']]],
  [[['major', 'I got THROUGH! He talked for an hour and ten minutes! I didn’t get a word in!'], ['major', '...It was lovely. I’m ringing him again on Sunday.']]]);
const norm = held('norm',
  [[['norm', 'Shh. I’m on hold. I’m ringing up to complain about being on hold.'], ['norm', 'You don’t want to go down the end of that pier. IT’S down there.'], ['norm', 'It had half of this pier off, that thing. Snip, snip. One minute there’s a helter-skelter, and the next minute there never was.']], [['norm', 'I’ll say this, mind. There’s more pier than there was last week. I’ve paced it. I’ve not told anybody. They’d think I’d been at the sherry.']]],
  [[['norm', 'It’s only gone and put the HELTER-SKELTER back. It’s wonky. It’s got no way down.'], ['norm', '...It’s the thought that counts.']]]);
const salt = held('salt',
  [[['salt', 'Forty years I’ve looked at that sea. First time it’s looked back.']], [['salt', 'The voice on the telephone’s up at the EXCHANGE, top of the cliff. Used to be a nice girl. Ever so patient. That’s the trouble, isn’t it.']]],
  [[['salt', 'In. Out. In. Out. I’d forgotten the second bit.']]]);
const bea = held('bea',
  [[['bea', 'I run the B AND B. Nobody’s checked out since Tuesday. Nobody’s checked IN, either, they’re all in the hall, holding.']], [['bea', 'There’s a light on the pier, nights. Something goes up and down with a pencil. I leave it a biscuit.'], ['bea', 'It leaves me the plate back. Drawn, like. It’s a very good plate.']]],
  [[['bea', 'Your big friend with the one eye’s welcome any time. Tell it that. Tell it there’s a biscuit.']]]);
const vi: Scene = async (c) => { if (c.is('operator')) await c.say(['vi', 'They’re all hungry, all at ONCE! It’s wonderful! What’ll it be?']); else await c.say(['vi', 'I’ve got the receiver under my chin, so I can still do chips. What’ll it be, love? Don’t make me laugh or I’ll drop it.']); };

/** Out at the end of the pier. */
const pier: Scene = async (c) => {
  await c.walk('ultraguy', 23.5, 6.6, 3);
  c.look(23.5, 5, 0.85);
  await c.out('n');
  await c.emote('rivet', '!');
  await c.say(
    ['rivet', 'Oh, no. No. Get behind me, PIP.'],
    ['cull', 'I AM NOT DOING ANYTHING.'],
    ['rivet', 'That’s what you said the LAST time. You said it, and then there wasn’t a bandstand.'],
  );
  await c.wait(600);
  c.face('cullpier', 's');
  await c.say(['cull', 'THERE WERE FORTY-ONE PEOPLE ON THE BANDSTAND. THEY WERE PLAYING SOMETHING WITH A TUBA IN IT. I KNOW. I COUNTED THEM, WHEN I TOOK THEM OUT.']);
  await c.emote('ultraguy', '?');
  await c.say(['', 'It’s holding a pencil. There’s a plank, by its feet. Half of the plank’s wood. The other half’s only lines.']);
  await Promise.all([c.walk('pip', 22.9, 4.4, 5)]);
  await c.say(
    ['pip', 'bwee...?'],
    ['cull', 'IT IS NOT VERY GOOD. DO NOT STAND ON THAT END.'],
    ['rivet', '...You’re putting it back.'],
    ['cull', 'ONE EACH NIGHT. WHEN THEY ARE NOT LOOKING. I DO NOT WISH TO BE THANKED FOR IT. IT WAS THERE BEFORE.'],
    ['rivet', 'You’ve done the knots. In the wood. You’ve drawn all the KNOTS.'],
    ['cull', 'THERE WERE KNOTS. I REMEMBER ALL OF THEM. THAT IS THE DIFFICULTY.'],
  );
  await c.emote('rivet', '...', 1000);
  await c.say(
    ['rivet', 'There’s a tree, up in the LONG WAY ROUND. Somebody’d drawn the back of it.'],
    ['cull', 'IT LOOKED COLD.'],
    ['rivet', 'How come you’re not on hold? Everybody else is.'],
    ['cull', 'I AM A RULE. RULES DO NOT QUEUE. IT RANG ME. IT SAID: PLEASE HOLD. I SAID: NO.'],
    ['cull', 'IT CRIED, A BIT. THEN IT ASKED ME IF IT WAS ITS TURN. I DID NOT KNOW WHAT TO SAY. I HAVE BEEN THINKING ABOUT IT.'],
    ['cull', 'YOU ARE GOING TO THE EXCHANGE. I WOULD LIKE TO COME. I WILL STAND AT THE BACK.'],
  );
  await c.wait(500);
  await c.walk('ultraguy', 23.5, 5.2, 2);
  await c.say(['', '(He holds out a hand. He’s had to reach up a bit.)'], ['cull', '...WHAT IS IT FOR?'], ['rivet', 'You hold it, love.'], ['cull', 'I SEE. FOR HOW LONG?'], ['rivet', 'Till you’re done.']);
  c.f.leave('cullpier'); c.set('cull');
  join(c.g, 'cull'); c.noise('clear');
  await c.got('CULL has joined the queue. At the back.');
  await c.say(['rivet', 'And if you delete my Hauler, I’ll have your batteries out.'], ['cull', 'THAT IS FAIR.']);
  await c.in();
};
const notYet: Scene = async (c) => {
  await c.say(['rivet', 'Hang on. Who’s that, out on the end of the pier? I don’t like the shape of them.'], ['rivet', 'I’m not going up a cliff with THAT behind us. Come on. We’ll have a look.']);
  await c.walk('ultraguy', 41, 21, 4);
};

const cliffIn: Scene = async (c) => {
  if (c.is('cliffin')) return;
  c.set('cliffin'); c.g.fire = { map: 'cliff', x: 16.5, z: 60 };
  await c.wait(400);
  for (let i = 0; i < 2; i++) { c.noise('bell', 1.7, 0.7); await c.wait(550); }
  await c.out('n');
  await c.say(
    ['', 'All the way up the cliff, telephones. All of them ringing.'],
    ['operator', 'thank you for climbing. your climb is important to us. please turn round, and go home, and hold.'],
    ['rivet', 'Put us through to whoever’s in charge!'],
    ['operator', 'whoever is in charge has stepped out. they will only be a minute.'],
    ['cull', 'THEY ALWAYS SAY THAT.'],
  );
  await c.in();
};
const box = (lines: readonly (readonly [string, string])[]): Scene => async (c) => { c.noise('bell', 1.7, 0.5); await c.wait(400); await c.say(...(c.is('operator') ? [['', 'Brrrrrr. It’s a dial tone. It’s the nicest thing you’ve heard all week.'] as const] : lines)); };

const operator: Scene = async (c) => {
  const first = !c.is('opmet');
  await c.walk('ultraguy', 18.5, 10.6, 3);
  c.look(18.5, 8.6, 1.05);
  await c.out('n');
  if (first) {
    c.set('opmet');
    await c.say(
      ['operator', 'connecting you. connecting you. con. nect. ing. you.'],
      ['rivet', 'There’s a real person in there. Look. Under all those wires.'],
      ['operator', 'somebody rang. right at the start, before there was anybody. they said: hold the line, please. i’ll only be a minute.'],
      ['operator', 'so i held it. it has been a very long minute. and then other people rang, and i thought, well. they can hold, as well.'],
      ['cull', 'YOU MAY LET GO OF IT NOW.'],
      ['operator', 'i can’t. what if they ring back? what if they ring back, and there’s nobody'],
    );
    await c.wait(500);
    await c.say(['operator', 'all our lines are busy.']);
  } else await c.say(['operator', 'you are. number. one. in the queue. well done.']);
  c.t.save();
  await c.fight(['operator'], 'exchange', { boss: true, tune: 'boss', lines: { half: [['operator', 'if i let go, it’s just quiet. you don’t KNOW how quiet.'], ['pip', 'bwee.'], ['', 'PIP says it does, actually. It was stuck in the air for a week.']] } });
  c.f.put('ultraguy', 18.5, 10.6);
  c.tune('memories');
  await c.out('n');
  await c.say(
    ['operator', '...oh. my hand hurts.'],
    ['rivet', 'I’m not surprised. Sit down, love. I’ve a flask. What’s your name?'],
    ['operator', 'it’s... hang on. it’s been ever such a while. it’s JOY.'],
    ['rivet', 'When did you last have a cup of tea, JOY?'],
    ['operator', 'i don’t think i ever have. what’s it like?'],
  );
  await c.wait(700);
  await c.say(['operator', '...there’s a lady down there wants her brother. shall i? i’ve never actually put one through.']);
  c.noise('select', 1.4); await c.wait(400); c.noise('checkpoint');
  c.set('operator');
  await c.wait(700); c.t.flash(); c.f.wake(); c.noise('splash', 0.7);
  c.look(10, 12, 1.2);
  await c.wait(1700);
  await c.say(['', 'A long way down, the sea goes out. Then it thinks about it, and it comes back in.'], ['', 'All along the front, people are saying “hello?”, and somebody’s saying “hello!” back.']);
  c.look(18.5, 8.6, 0.95);
  await c.wait(500);
  await c.say(['operator', 'there’s still one lit up. right at the end. it’s not one of mine. it’s been there longer than i have.'], ['operator', 'do you want it?']);
  c.tune(null);
  await c.emote('ultraguy', '!', 700);
  await c.wait(600);
  await c.say(['nextv', '...hello?'], ['nextv', 'is it my turn?']);
  await c.wait(900);
  await c.say(['rivet', 'Who’s this?'], ['nextv', 'i’m next.'], ['rivet', 'Next what, love?'], ['nextv', 'just next. they said. they looked right at me, and they said, you’re next.']);
  await c.wait(700);
  await c.say(['nextv', 'is it soon?']);
  await c.wait(500); c.noise('powerDown', 1.2, 0.5);
  await c.say(['', 'Click.']);
  await c.wait(900);
  await c.say(
    ['cull', 'IT IS NOT WICKED.'],
    ['rivet', 'No. That’s what’s bothering me.'],
    ['operator', 'the tickets come from a station. there’s a little man, in a hat. always early. he picks them up off the 5:04.'],
    ['rivet', 'Where’s the station?'],
    ['operator', 'it’s only ever said the one thing on the sign. it says SOMEWHERE JUNCTION.'],
  );
  c.f.leave('operator'); await c.in(); c.look();
  c.set('ch3'); c.noise('clear');
  await c.got('The HAULER can take you to SOMEWHERE JUNCTION.');
  c.tune('climb');
};

export const TWO: Chapter = {
  talk: { joy: (c) => chat('joy', [[['joy', 'I went out! On the pier! I walked all the way to the end of it, and then I walked BACK.'], ['joy', 'Nobody rang.']], [['joy', 'I’ve had four cups of tea. I think I’m for it.']]]), major, norm, salt, bea, vi, cullpier: pier, operator },
  things: {
    phone_a: box([['', '“You are number. Six hundred. And twelve.” Then the music again.']]), phone_b: box([['', 'It’s for the MAJOR. It’s only telling her to hold, though.']]), phone_c: box([['', '“If you’d like to hold, please hold. If you wouldn’t like to hold, please hold.”']]), phone_d: box([['', 'Somebody’s humming along to the hold music. They’ve got quite good.']]),
    phone_e: box([['', '“Your call is important to us.” It sounds as if it means it. That’s the worst of it.']]),
    phone_f: box([['', 'There’s nobody on this one. There’s just somebody breathing. Then, very quietly:'], ['nextv', 'is that them?'], ['', 'Click.']]),
    bench_sea: (c) => c.say(['', '“FOR ANYBODY WHO’S WAITING.” It’s a nice bench. It’s worn right down in the middle.']),
    sign_cliff: (c) => c.say(['', 'THE EXCHANGE, up the cliff. (Under it, somebody’s written: WE’RE SORRY TO KEEP YOU.)']),
    sign_sea: (c) => c.say(['', 'HOLDING-ON-SEA. Twinned with HALFWAY.']),
  },
  spots: [
    { map: 'harbour', x0: 21, z0: 1, x1: 26, z1: 7.4, when: (f) => !f.cull, run: pier },
    { map: 'harbour', x0: 42.6, z0: 16, x1: 48, z1: 24, when: (f) => !f.cull, run: notYet },
    { map: 'cliff', x0: 9, z0: 3, x1: 28, z1: 12, when: (f) => !f.operator, run: operator },
  ],
  enter: { harbour: arrive, cliff: cliffIn },
  chests: { c_sea: { bag: { orange: 3, crisps: 1 }, bolts: 40 }, c_cliff1: { bag: { flask: 1 }, bolts: 50 }, c_cliff2: { bag: { fuse: 1, crisps: 2 }, note: 2 }, c_cliff3: { bag: { flask: 2, battery: 1 } } },
  goals: [
    [(f) => !!f.ch2 && !f.harbour, 'Back to HALFWAY, over the bridge, and into the HAULER. HOLDING-ON-SEA.'],
    [(f) => !!f.harbour && !f.cull, 'Everybody’s on the telephone. There’s somebody on the end of the pier who isn’t.'],
    [(f) => !!f.cull && !f.operator, 'Up the cliff road, east of the harbour, to the EXCHANGE.'],
  ],
};
