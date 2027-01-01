// CHAPTER TWO: PLEASE HOLD. A harbour where everybody's on the telephone, and nobody's been put through.
import type { Line } from '../ui/ui';
import { bestow, join } from '../game/party';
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
    ['rivet', 'There. Smell that. Chips, and rust. I did my apprenticeship on that pier.', 'glad', 'up'],
    ['pip', 'bwee?', 'worried'],
    ['rivet', 'No, it’s meant to go in and out, love. The sea. That’s the main thing about it.', 'glad'],
    ['', 'There’s a wave, half way up the beach. It’s been half way up the beach since Tuesday.'],
    ['', 'And there’s people. They’re not stopped, quite. They’re all stood very still, with a telephone each, nodding.'],
  );
  await c.emote('rivet', '?');
  await c.say(['rivet', 'Right. Find somebody who’s not on the phone.']);
  await c.in();
};

const held = (id: string, before: readonly Line[][], after: readonly Line[][]): Scene => (c) => chat(`${id}${c.is('operator') ? '2' : ''}`, c.is('operator') ? after : before);
const major = held('major',
  [[['major', 'Yes. Yes, I’ll hold. No, I’m still here.', 'worried'], ['major', 'I’m ringing my brother. He’s a MAYOR, you know. Halfway up the... well, HALFWAY.'], ['major', 'I only wanted to ask how he was. That was in the spring.', 'sad']], [['major', 'I’m fourth in the queue. I was third, yesterday. I expect that’s a good sign.', 'worried']]],
  [[['major', 'I got THROUGH! He talked for an hour and ten minutes! I didn’t get a word in!', 'glad', 'cheer'], ['major', '...It was lovely. I’m ringing him again on Sunday.', 'glad']]]);
const norm = held('norm',
  [[['norm', 'Shh. I’m on hold. I’m ringing up to complain about being on hold.', 'cross', 'point'], ['norm', 'You don’t want to go down the end of that pier. IT’S down there.', 'worried'], ['norm', 'It had half of this pier off, that thing. Snip, snip. One minute there’s a helter-skelter, and the next minute there never was.', 'worried']], [['norm', 'I’ll say this, mind. There’s more pier than there was last week. I’ve paced it. I’ve not told anybody. They’d think I’d been at the sherry.']]],
  [[['norm', 'It’s only gone and put the HELTER-SKELTER back. It’s wonky. It’s got no way down.', 'glad'], ['norm', '...It’s the thought that counts.', 'glad']]]);
const salt = held('salt',
  [[['salt', 'Forty years I’ve looked at that sea. First time it’s looked back.', 'worried']], [['salt', 'The voice on the telephone’s up at the EXCHANGE, top of the cliff. Used to be a nice girl. Ever so patient. That’s the trouble, isn’t it.', 'sad']]],
  [[['salt', 'In. Out. In. Out. I’d forgotten the second bit.', 'glad']]]);
const bea = held('bea',
  [[['bea', 'I run the B AND B. Nobody’s checked out since Tuesday. Nobody’s checked IN, either, they’re all in the hall, holding.']], [['bea', 'There’s a light on the pier, nights. Something goes up and down with a pencil. I leave it a biscuit.'], ['bea', 'It leaves me the plate back. Drawn, like. It’s a very good plate.', 'glad']]],
  [[['bea', 'Your big friend with the one eye’s welcome any time. Tell it that. Tell it there’s a biscuit.', 'glad']]]);
const vi: Scene = async (c) => { if (c.is('operator')) await c.say(['vi', 'They’re all hungry, all at ONCE! It’s wonderful! What’ll it be?', 'glad']); else await c.say(['vi', 'I’ve got the receiver under my chin, so I can still do chips. What’ll it be, love? Don’t make me laugh or I’ll drop it.', 'glad']); };

/** JUNE's sister. She always comes first. */
const april: Scene = async (c) => {
  if (!c.is('operator')) return chat('april', [
    [['april', 'Yes. Yes, still here. I’m only ringing to say I’ll be late.', 'worried'], ['april', 'My sister’s stopping at the INN, in HALFWAY. She’ll have the dominoes out. I always go first. I’m the elder, by four minutes.'], ['april', 'And it said PLEASE HOLD, so. I’d not like to be rude.', 'worried']],
    [['april', 'You go on ahead, if you’re going that way. Tell her not to start without me.', 'worried'], ['', 'She hasn’t started. She hasn’t moved. It’s been her go since Tuesday.']],
  ]);
  await c.say(['april', 'She picked UP! She’s got the dominoes out! She said, “I’ve been waiting for you to go first, you ALWAYS go first.” And I said...', 'glad', 'cheer'], ['april', '...I said, no. It’s your go, JUNE. You go. I’ll be there by teatime.', 'glad']);
  c.noise('pickup');
  await c.say(['april', 'Here. I found this on the beach, waiting. You can hear the sea in it. I expect you’ve heard it now, but it’s nice to have.', 'glad']);
  bestow(c.g, 'shell'); c.set('april');
  await c.got('Got a LISTENING SHELL. Anybody could have it: it’s in the menu, under EQUIP.');
  await c.walk('april', 13, 13.6, 3.4); await c.f.fadeOut('april', 300);
  c.noise('door');
};
const tarry: Scene = async (c) => {
  if (c.is('operator')) return chat('tarry2', [[['tarry', 'She TURNED! Eleven o’clock, on the dot, out she went, and there’s my boat sat on the sand like a dog that’s been told!', 'glad', 'cheer'], ['tarry', 'I’m off on the next one. ...The one after. I’ve only just got the kettle on.', 'glad']], [['tarry', 'Forty years at sea, and I’d never stopped to look at it. It’s very big, isn’t it? It goes right up to the edge.']]]);
  await chat('tarry', [
    [['tarry', 'Mind the edge. CAPTAIN TARRY. I’m catching the tide.'], ['tarry', '“Wait for the tide”, he says. So I tied up in here, out of the wind, and I waited, and she came half way in and stopped. I’ve not dared sneeze.', 'worried'], ['rivet', 'Who says?'], ['tarry', 'Fella who drew me the chart. He’d got as far as the cliff. He went off to find his blue.']],
    [['tarry', 'The way up to the road’s through there. They ran the telephone wires in through my cave, you know. Didn’t ask. Rang me up to tell me, and then put me on hold.', 'cross'], ['cull', 'THE WIRES ALL GO TO A HUT. BY THE FIRE, UP TOP. I CAN SEE THEM THROUGH THE ROCK.'], ['tarry', 'That’s an eye and a half, that is.']],
    [['tarry', 'When she does turn, I’ll be off like a shot. I expect I’ll be the first one out. Been ready for weeks.', 'glad']],
  ]);
};
/** Up at the top end of the caves: the road's open. */
const sluiced: Scene = async (c) => {
  await c.out('n');
  await c.say(['', 'A long way off, water goes down a hole. Then, a lot further off and quite a bit higher up, something heavy goes clunk.'], ['rivet', 'That’ll be the gate on the road. All off the one pipe. That’s either very clever or it’s somebody who’d only got one pipe.'], ['pip', 'bwee.'], ['rivet', 'It’s usually that. Yes.', 'glad']);
  await c.in();
};
const caveIn: Scene = async (c) => {
  if (c.is('cavein')) return;
  c.set('cavein');
  await c.wait(300); await c.out('n');
  await c.say(['', 'It’s all jetties and black water, and it goes back a good long way. The water’s half way up the marks on the wall. It isn’t going either way.'], ['rivet', 'Sluices. Four of them, look, red and blue and green and yellow. You let the water out in the right order, and it lifts the gates.'], ['cull', 'AND IN THE WRONG ORDER?'], ['rivet', 'You get wet, love.']);
  await c.in();
};
const relayIn: Scene = async (c) => {
  if (c.is('relayin') || c.is('answered')) return;
  c.set('relayin');
  await c.wait(300); await c.out('n');
  await c.say(
    ['', 'It’s one room, and it’s all wires. There’s five big switches along the front, with labels on: MAJOR. NORM. BEA. VI. SALT.'],
    ['', 'And there’s an answerphone. It’s the size of a wardrobe. Its little red light’s going on, and off, and on.'],
    ['rivet', 'It’s holding everybody’s line at once. Look. Throw one, and it nudges the one next to it. We want the whole lot on together.', 'worried'],
    ['cull', 'IT IS LOOKING AT US.', 'worried'], ['rivet', 'It’s an answerphone. It doesn’t look, it... oh, no, you’re right. It is.', 'worried'],
  );
  await c.in();
};
/** All five lit, and it doesn't care for it. */
const answerphone: Scene = async (c) => {
  await c.walk('ultraguy', 13, 12.6, 3);
  c.look(13, 9, 0.8);
  if (!c.is('machine')) {
    c.set('machine');
    c.noise('bell', 1.8); await c.wait(300); c.noise('bell', 1.8); await c.wait(300);
    await c.say(['answerphone', '“HELLO. THERE IS NOBODY HERE.”'], ['rivet', 'There’s you.', 'shock', 'point'], ['answerphone', '“...THERE IS NOBODY HERE. PLEASE SPEAK AFTER THE TONE. I WILL KEEP IT. I KEEP ALL OF THEM.”'], ['cull', 'DO YOU GIVE THEM TO ANYBODY?'], ['answerphone', '“NOBODY HAS ASKED.”']);
  } else await c.say(['answerphone', '“HELLO. YOU HAVE. ONE. OLD. MESSAGE. IT IS YOU.”']);
  c.t.save();
  await c.fight(['answerphone'], 'hut', { boss: true, tune: 'boss', lines: { half: [['answerphone', '“IF YOU TAKE THE MESSAGES, I AM ONLY A BOX.”'], ['pip', 'bwee.'], ['rivet', 'PIP was only a box. PIP was in a box marked SPARES. It’s doing all right.', 'glad']] } });
  c.set('answered');
  c.tune('tender'); await c.out('n'); c.look(13, 9, 0.8);
  await c.say(['answerphone', '“...YOU MAY HEAR THEM. IF YOU WANT. YOU HAVE. FORTY. ONE. NEW. MESSAGES.”'], ['', 'Beep.']);
  await c.say(['tape', '“It’s only me. It’s your sister. Ring me when you get this.”'], ['', 'Beep.'], ['tape', '“It’s your sister again. I expect you’re busy being the MAYOR. Ring me when you get this.”'], ['', 'There’s thirty-eight of those. Then there’s one that’s older than all the others. It’s mostly crackle.']);
  await c.wait(500);
  await c.say(['', 'Beep.'], ['tape', '“Hello? It’s me. I know you’re all waiting. I’ve not forgotten. I’ve just got to finish the one thing, and then I’ll be straight back, and we’ll carry on. All right? All right. ...Is it still recording? How do I”'], ['', 'Beep.']);
  await c.wait(900);
  await c.say(['rivet', 'Well, who’s THAT?', 'shock'], ['cull', 'I KNOW THAT VOICE. IT IS THE ONE WHO SAID “TAKE OUT ANYTHING THAT ISN’T FINISHED”. IT SAID IT WOULD CHECK.', 'worried'], ['rivet', 'And did they?'], ['cull', 'I AM STILL HERE. SO: NO.']);
  await c.emote('ultraguy', '...', 1000);
  await c.say(['', 'He presses the button marked KEEP. The little red light goes out. It looks as if it’s been wanting to do that for a while.']);
  c.f.leave('answerphone'); c.noise('crumble', 0.8, 0.6); await c.in(); c.look();
  await c.got('Across the road, a gate goes clunk. There’s a path to the LIGHTHOUSE. Its lamp’s out. The last gate, at the top, hasn’t gone anywhere.');
  c.tune('cliff');
};

/** Out at the end of the pier. */
const pier: Scene = async (c) => {
  await c.walk('ultraguy', 23.5, 6.6, 3);
  c.look(23.5, 5, 0.85);
  await c.out('n');
  await c.emote('rivet', '!');
  c.shake(0.4); c.noise('crumble', 1.2, 0.5);
  void c.f.fling('pip', 0.2, 0.9); await c.walk('rivet', 24.35, 5.3, 7); c.face('rivet', 'w'); void c.walk('ultraguy', 22.75, 5.7, 3);
  await c.say(
    ['rivet', 'Oh, no. No. Get behind me, PIP.', 'worried'],
    ['cull', 'I AM NOT DOING ANYTHING.', 'worried'],
    ['rivet', 'That’s what you said the LAST time. You said it, and then there wasn’t a bandstand.', 'cross', 'point'],
  );
  await c.wait(600);
  c.face('cullpier', 's');
  await c.say(['cull', 'THERE WERE FORTY-ONE PEOPLE ON THE BANDSTAND. THEY WERE PLAYING SOMETHING WITH A TUBA IN IT. I KNOW. I COUNTED THEM, WHEN I TOOK THEM OUT.', 'sad']);
  await c.emote('ultraguy', '?');
  await c.say(['', 'It’s holding a pencil. There’s a plank, by its feet. Half of the plank’s wood. The other half’s only lines.']);
  await Promise.all([c.walk('pip', 22.6, 4.5, 5)]);
  await c.say(
    ['pip', 'bwee...?', 'worried'],
    ['cull', 'IT IS NOT VERY GOOD. DO NOT STAND ON THAT END.', 'sad'],
    ['rivet', '...You’re putting it back.', 'shock'],
    ['cull', 'ONE EACH NIGHT. WHEN THEY ARE NOT LOOKING. I DO NOT WISH TO BE THANKED FOR IT. IT WAS THERE BEFORE.', 'sad'],
    ['rivet', 'You’ve done the knots. In the wood. You’ve drawn all the KNOTS.', 'glad'],
    ['cull', 'THERE WERE KNOTS. I REMEMBER ALL OF THEM. THAT IS THE DIFFICULTY.', 'sad'],
  );
  await c.emote('rivet', '...', 1000);
  await c.say(
    ['rivet', 'There’s a tree, up in the LONG WAY ROUND. Somebody’d drawn the back of it.', 'glad'],
    ['cull', 'IT LOOKED COLD.', 'sad'],
    ['rivet', 'How come you’re not on hold? Everybody else is.', 'worried'],
    ['cull', 'I AM A RULE. RULES DO NOT QUEUE. IT RANG ME. IT SAID: PLEASE HOLD. I SAID: NO.'],
    ['cull', 'IT CRIED, A BIT. THEN IT ASKED ME IF IT WAS ITS TURN. I DID NOT KNOW WHAT TO SAY. I HAVE BEEN THINKING ABOUT IT.', 'sad'],
    ['cull', 'YOU ARE GOING TO THE EXCHANGE. I WOULD LIKE TO COME. I WILL STAND AT THE BACK.', 'worried'],
  );
  await c.wait(500);
  await c.walk('ultraguy', 22.7, 4.75, 2);
  c.wide(); c.look(23.5, 4.8, 0.62); c.face('ultraguy', 'e'); c.act('ultraguy', 'point');
  await c.say(['', '(He holds out a hand. He’s had to reach up a bit.)'], ['cull', '...WHAT IS IT FOR?'], ['rivet', 'You hold it, love.', 'glad'], ['cull', 'I SEE. FOR HOW LONG?'], ['rivet', 'Till you’re done.']);
  c.f.leave('cullpier'); c.set('cull');
  join(c.g, 'cull'); c.noise('clear');
  await c.got('CULL has joined the queue. At the back.');
  await c.say(['rivet', 'And if you delete my Hauler, I’ll have your batteries out.', 'cross'], ['cull', 'THAT IS FAIR.']);
  await c.in();
};
const notYet: Scene = async (c) => {
  await c.say(['rivet', 'Hang on. Who’s that, out on the end of the pier? I don’t like the shape of them.', 'worried', 'point'], ['rivet', 'I’m not going up a cliff with THAT behind us. Come on. We’ll have a look.', 'cross']);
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
    ['rivet', 'Put us through to whoever’s in charge!', 'cross', 'point'],
    ['operator', 'whoever is in charge has stepped out. they will only be a minute.'],
    ['cull', 'THEY ALWAYS SAY THAT.'],
  );
  await c.in();
};
const box = (lines: readonly Line[]): Scene => async (c) => { c.noise('bell', 1.7, 0.5); await c.wait(400); await c.say(...(c.is('operator') ? [['', 'Brrrrrr. It’s a dial tone. It’s the nicest thing you’ve heard all week.'] as const] : lines)); };

const operator: Scene = async (c) => {
  const first = !c.is('opmet');
  await c.walk('ultraguy', 18.5, 10.6, 3);
  c.look(18.5, 8.6, 1.05);
  await c.out('n');
  if (first) {
    c.set('opmet');
    await c.say(
      ['operator', 'connecting you. connecting you. con. nect. ing. you.'],
      ['rivet', 'There’s a real person in there. Look. Under all those wires.', 'shock', 'point'],
      ['operator', 'somebody rang. right at the start, before there was anybody. they said: hold the line, please. i’ll only be a minute.'],
      ['operator', 'so i held it. it has been a very long minute. and then other people rang, and i thought, well. they can hold, as well.'],
      ['cull', 'YOU MAY LET GO OF IT NOW.'],
      ['operator', 'i can’t. what if they ring back? what if they ring back, and there’s nobody'],
    );
    await c.wait(500);
    await c.say(['operator', 'all our lines are busy.']);
    c.look(18.5, 8, 0.8); await c.blast(18.5, 8, 1.2, 'ultraguy', 'rivet', 'cull', 'pip');
  } else await c.say(['operator', 'you are. number. one. in the queue. well done.']);
  c.t.save();
  await c.fight(['operator'], 'exchange', { boss: true, tune: 'boss', lines: { half: [['operator', 'if i let go, it’s just quiet. you don’t KNOW how quiet.'], ['pip', 'bwee.', 'glad'], ['', 'PIP says it does, actually. It was stuck in the air for a week.']] } });
  c.f.put('ultraguy', 18.5, 10.6);
  c.tune('tender');
  await c.out('n');
  await c.say(
    ['operator', '...oh. my hand hurts.'],
    ['rivet', 'I’m not surprised. Sit down, love. I’ve a flask. What’s your name?', 'glad'],
    ['operator', 'it’s... hang on. it’s been ever such a while. it’s JOY.'],
    ['rivet', 'When did you last have a cup of tea, JOY?', 'glad'],
    ['operator', 'i don’t think i ever have. what’s it like?'],
  );
  await c.wait(700);
  await c.say(['operator', '...there’s a lady down there wants her brother. shall i? i’ve never actually put one through.']);
  c.noise('select', 1.2); await c.wait(400); c.noise('checkpoint');
  // Down on the front, and everybody in the middle of a word
  await c.t.dark(450);
  c.t.go('harbour', 18, 32, 'n'); c.wide(); c.look(22, 10.5, 1.2); c.f.snap();
  await c.t.light(500); await c.wait(1100);
  c.set('operator'); c.t.flash(); c.f.wake(); c.noise('splash', 0.7); c.shake(1.1);
  for (const id of ['major', 'norm', 'salt', 'bea', 'vi']) { c.act(id, 'gasp', 700); void c.hop(id, 1, 0.5); }
  await c.wait(900); c.all('cheer', 'norm', 'salt', 'vi'); c.act('major', 'laugh'); c.noise('splash', 1.1);
  await c.say(['', 'A long way down, the sea goes out. Then it thinks about it, and it comes back in.'], ['', 'All along the front, people are saying “hello?”, and somebody’s saying “hello!” back.']);
  await c.t.dark(450);
  c.t.go('cliff', 18.5, 10.6, 'n'); c.add('joy2', 'operator', 18.5, 6); c.look(18.5, 8.6, 0.95); c.f.snap(); await c.out('n');
  await c.t.light(500); c.act('ultraguy', 'up'); await c.wait(500);
  await c.say(['operator', 'there’s still one lit up. right at the end. it’s not one of mine. it’s been there longer than i have.'], ['operator', 'do you want it?']);
  c.tune(null);
  await c.emote('ultraguy', '!', 700);
  await c.wait(600);
  c.look(18.5, 9.4, 0.62); c.all(null, 'rivet', 'pip');
  await c.say(['nextv', '...hello?'], ['nextv', 'is it my turn?']);
  await c.wait(900);
  await c.say(['rivet', 'Who’s this?'], ['nextv', 'i’m next.'], ['rivet', 'Next what, love?', 'worried'], ['nextv', 'just next. they said. they looked right at me, and they said, you’re next.']);
  await c.wait(700);
  await c.say(['nextv', 'is it soon?']);
  await c.wait(500); c.noise('powerDown', 1.2, 0.5);
  await c.say(['', 'Click.']);
  await c.wait(900);
  await c.say(
    ['cull', 'IT IS NOT WICKED.', 'sad'],
    ['rivet', 'No. That’s what’s bothering me.', 'worried'],
    ['operator', 'the tickets come from a station. there’s a little man, in a hat. always early. he picks them up off the 5:04.'],
    ['rivet', 'Where’s the station?'],
    ['operator', 'it’s only ever said the one thing on the sign. it says SOMEWHERE JUNCTION.'],
  );
  c.f.leave('operator'); await c.in(); c.look();
  c.set('ch3'); c.noise('clear');
  await c.got('The HAULER can take you to SOMEWHERE JUNCTION.');
  c.tune('cliff');
};

export const TWO: Chapter = {
  talk: { joy: (c) => chat('joy', [[['joy', 'I went out! On the pier! I walked all the way to the end of it, and then I walked BACK.', 'glad', 'cheer'], ['joy', 'Nobody rang.', 'sad']], [['joy', 'I’ve had four cups of tea. I think I’m for it.', 'glad']]]), major, norm, salt, bea, vi, april, april2: (c) => chat('april2', [[['april', 'She’s winning. She’s never won before. She’s UNBEARABLE.', 'cross'], ['april', '...Don’t tell her I’m letting her.', 'glad']], [['april', 'I hung on that telephone eleven days. D’you know what she said, when I got here? “You’re early.”', 'glad']]]), tarry, tarry2: tarry, answerphone: (c) => (c.is('relay') ? answerphone(c) : c.say(['answerphone', '“HELLO. THERE IS NOBODY HERE. PLEASE SPEAK AFTER THE TONE.”'], ['rivet', 'Hello! It’s RIVET! We’re stood right in FRONT of you!', 'cross'], ['answerphone', '“MESSAGE. KEPT.”'])), cullpier: pier, operator },
  solved: { sluice: sluiced },
  things: {
    phone_a: box([['', '“You are number. Six hundred. And twelve.” Then the music again.']]), phone_b: box([['', 'It’s for the MAJOR. It’s only telling her to hold, though.']]), phone_c: box([['', '“If you’d like to hold, please hold. If you wouldn’t like to hold, please hold.”']]), phone_d: box([['', 'Somebody’s humming along to the hold music. They’ve got quite good.']]),
    phone_e: box([['', '“Your call is important to us.” It sounds as if it means it. That’s the worst of it.']]),
    phone_f: box([['', 'There’s nobody on this one. There’s just somebody breathing. Then, very quietly:'], ['nextv', 'is that them?'], ['', 'Click.']]),
    bench_sea: (c) => c.say(['', '“FOR ANYBODY WHO’S WAITING.” It’s a nice bench. It’s worn right down in the middle.']),
    sign_cliff: (c) => c.say(['', 'THE EXCHANGE, up the cliff. (Under it, somebody’s written: WE’RE SORRY TO KEEP YOU.)']),
    sign_shut: (c) => c.say(['', 'ROAD ENGAGED. PLEASE TRY LATER, or go by the cave. (SLUICES CONTROL ALL GATES. DO NOT TOUCH THE SLUICES.)']),
    sign_tide: (c) => c.say(['', 'TO LET THE TIDE OUT. RED sky at night. BLUE sea by morning. GREEN about the gills by dinnertime. YELLOW custard for tea.'], ['', '(Under it, in pencil: I’ll do it myself when I get back. DON’T let it all out at once. -C)']),
    sign_sea: (c) => c.say(['', 'HOLDING-ON-SEA. Twinned with HALFWAY.']),
  },
  spots: [
    { map: 'harbour', x0: 21, z0: 1, x1: 26, z1: 7.4, when: (f) => !f.cull, run: pier },
    { map: 'harbour', x0: 42.6, z0: 16, x1: 48, z1: 24, when: (f) => !f.cull, run: notYet },
    { map: 'relay', x0: 6, z0: 8, x1: 20, z1: 15, when: (f) => !!f.relay && !f.answered, run: answerphone },
    { map: 'cliff', x0: 9, z0: 3, x1: 28, z1: 12, when: (f) => !f.operator, run: operator },
  ],
  enter: { harbour: arrive, cliff: cliffIn, caves: caveIn, relay: relayIn },
  chests: { c_sea: { bag: { orange: 3, crisps: 1 }, bolts: 40 }, c_cliff1: { bag: { flask: 1 }, bolts: 50 }, c_cliff2: { bag: { fuse: 1, crisps: 2 }, note: 2 }, c_cliff3: { bag: { flask: 2, battery: 1 } }, c_caves1: { gear: 'cord', bolts: 60 }, c_caves2: { bag: { flask: 1, mint: 2 } }, c_caves3: { gear: 'sou', bag: { crisps: 1 } } },
  finds: {
    bb_dresser: { look: 'Eleven clean plates, and one that’s only drawn on. It’s a very good drawing. It’s holding a real biscuit.', bag: { bun: 1 }, again: 'The biscuit was drawn, too. It still tasted of ginger.' },
    bb_shelf: { look: 'The visitors’ book. “LOVELY STAY.” “LOVELY STAY.” “STILL HERE.” “STILL HERE.” “IS THERE ANY MORE TOAST?”' },
    bb_pot: { look: 'An umbrella stand. It’s got a telephone bill in it, folded round some bolts. She’s been meaning to post it.', bolts: 24, again: 'Just the bill. It’s addressed to PLEASE HOLD.' },
    bb_table: { look: 'Four breakfasts, going cold since Tuesday. He has the toast off the one that’s nobody’s.', bag: { orange: 1 }, again: 'Three breakfasts, and a boiled egg with its hat on.' },
    bb_trunk: { look: 'LOST PROPERTY. A glove, a bandstand programme, a tuba mouthpiece. Everything in it’s out of something that isn’t there now.', bag: { mint: 2 }, again: 'CULL looks at the programme for a good while, and puts it back the right way up.' },
    lo_barrel: { look: 'SALT’s barrel of apples. They’re oranges. He’s never been told.', bag: { orange: 2 }, again: 'Two short. He’ll blame the sea.' },
    lo_crate: { look: 'Jam jars, with a bit of sea in each. MONDAY. HIGH TIDE. LOW TIDE. THE NICE ONE.' },
    lo_trunk: { look: 'Oilskins, and a flare, and a flask that’s seen some weather.', bag: { flask: 1 }, again: 'The oilskins stand up by themselves.' },
    lo_hearth: { look: 'A fire of driftwood. One bit’s got HELTER-SK on it.' },
    lo_sack: { look: 'Net. More net. A fuse, caught in the net.', bag: { fuse: 1 }, again: 'Net.' },
    lo_table: { look: 'A chart. The harbour, the pier, the cliff. After that somebody’s written: SEA GOES HERE. BLUE.' },
    lo_jar: { look: 'BAIT, it says. It’s bolts. You can catch some very odd fish with bolts.', bolts: 30, again: 'Empty. It still smells of fish, somehow.' },
    ch_counter: { look: 'NOW SERVING, on a little stand. You pull it and it goes up one. He doesn’t pull it. He’s off tickets.' },
    ch_stove: { look: 'The fat’s stopped, mid-spit. There’s a chip in the air.' },
    ch_press: { look: 'The cold cupboard. PEAS. FISH. SOMETHING OF NORM’S.', bag: { crisps: 2 }, again: 'He leaves whatever it is of NORM’s.' },
    ch_sack: { look: 'Spuds. There’s one shaped like the MAYOR.', bolts: 18, again: 'It really is very like him.' },
    ch_jar: { look: 'Pickled eggs. Nobody’s ever bought one. They’ve been there so long they’ve got names.' },
    ch_table: { look: 'Somebody’s been doing a jigsaw of the harbour. It’s got a hole in it, the shape of a bandstand. The piece is drawn in, in pencil.', again: 'CULL HAS COUNTED THE PIECES. THERE ARE STILL FORTY TO DO.' },
    mj_shelf: { look: 'The MAJOR’s diaries. “RANG HIM. ENGAGED.” “RANG HIM. ENGAGED.” “WENT TO POST A LEAFLET INSTEAD.”' },
    mj_desk: { look: 'A photograph: two children, one tuba. They’ve both got hold of it. Neither of them’s letting go.', bolts: 35, again: 'On the back: “HALF EACH.”' },
    mj_clock: { look: 'Four minutes past five. There’s a lot of it about.' },
    mj_tuba: { look: 'Half a tuba. It’s been cut very neatly down the middle. So that’s how they sorted it out.' },
    mj_table: { look: 'Tea for two. She lays it every day, in case he rings to say he’s coming.', bag: { urn: 1 }, again: 'She’d have wanted somebody to have it.' },
    mj_cupboard: { look: 'Medals. BEST SISTER, nineteen years running. Under it, very small: ONLY SISTER.' },
    mj_pot: { look: 'A pot, with a spare battery in it, for the torch, for looking out to sea with.', bag: { battery: 1 }, again: 'He has a look out to sea. It’s where it was.' },
    cv_crate: { look: 'TARRY’s stores. TEA. TEA. ROPE. TEA.', bag: { urn: 1 }, again: 'He’s left him two of the teas, and the rope.' },
    rl_press: { look: 'Little drawers, one for everybody in HOLDING-ON-SEA. They’re all full of what they’d have said.' },
    rl_press2: { look: 'The drawer at the bottom’s got no name on. There’s one card in it. NEXT: PLEASE HOLD.' },
    rl_phone: { look: 'It’s warm. It’s been picked up and put down a lot.' },
    rl_crate: { look: 'Spare wire, spare fuses, and somebody’s emergency crisps. RIVET says she’s no idea how they got there.', bag: { crisps: 1, fuse: 1 }, again: 'Wire.' },
    rl_desk: { look: 'A chart of who’s holding for who. It starts at the edges, and it all goes in to the middle, and in the middle there’s a ring from a mug of tea.', bolts: 28, again: 'It’s the sort of ring you’d leave if you were only popping out.' },
  },
  goals: [
    [(f) => !!f.ch2 && !f.harbour, 'Back to HALFWAY, over the bridge, and into the HAULER. HOLDING-ON-SEA.'],
    [(f) => !!f.harbour && !f.cull, 'Everybody’s on the telephone. There’s somebody on the end of the pier who isn’t.'],
    [(f) => !!f.cull && !f.cliffin, 'East out of the harbour, along THE COAST PATH, and up the cliff road to the EXCHANGE.'],
    [(f) => !!f.cliffin && !f.sluice, 'The cliff road’s gated off. There’s a cave, on the left on the way up, and the sluices for the gates are in it. The sign says what order.'],
    [(f) => !!f.sluice && !f.answered, 'The way up’s open. There’s a RELAY hut, by the fire at the top, and it’s got hold of everybody’s line. Light all five at once.'],
    [(f) => !!f.answered && !f.lit, 'The last gate won’t open, and you can’t see why. There’s a LIGHTHOUSE, up the cliff, and it’s not lit. It’s all the way up the stairs.'],
    [(f) => !!f.lit && !f.operator, 'Right up to the top of the cliff. THE OPERATOR.'],
  ],
};
