// CHAPTER FIVE: YOU'RE NEXT. A desk, with the lamp left on.
import { bestow, rest } from '../game/party';
import { chat, type Chapter, type Scene } from './cue';

const arrive: Scene = async (c) => {
  if (c.is('desk')) return;
  c.set('desk'); c.g.fire = { map: 'desk', x: 20.5, z: 23.5 };
  await c.card('CHAPTER FIVE', 'YOU’RE NEXT');
  c.look(16, 9, 1.2);
  await c.t.light(2000);
  await c.wait(2400);
  c.look();
  await c.out('n');
  await c.say(['', 'It’s a desk. You’re stood on it. The lamp’s the size of a church.'], ['', 'There’s a chair, a long way off, pushed back. There’s nobody in it.'], ['cull', 'THIS IS WHERE THEY SAT.', undefined, 'point'], ['tock', 'They’ve left the light on.', 'worried'], ['rivet', 'Well, you do. If you’re only going to be a minute.', 'sad']);
  await c.emote('pip', '!', 700);
  await c.say(['pip', '...bwee.', 'sad'], ['', 'There’s somebody up there. They’re standing very still, and very straight, like you do when somebody’s about to look at you.']);
  await c.in();
};

const drawerIn: Scene = async (c) => {
  if (c.is('drawerin')) return;
  c.set('drawerin');
  await c.wait(300); await c.out('n');
  await c.say(['rivet', 'It’s the bottom drawer. Everybody’s got one.'], ['tock', 'It’s all the things that were going to come in useful.'], ['cull', 'IF THEY WROTE DOWN WHAT NEXT WAS GOING TO BE, IT WILL BE IN HERE. THEN WE COULD TELL IT.'], ['rivet', '...That’s a kind thought, that is.', 'glad'], ['cull', 'I HAVE HAD SEVERAL.', 'glad']);
  await c.in();
};
const unlocked: Scene = async (c) => { await c.out('n'); await c.say(['tock', 'Ground, sky, a hill, a river, and a man with a hat. That’s everything you need, really.', 'glad'], ['rivet', 'It’s a good order. I’d have done the kettle sooner.', 'glad']); await c.in(); };
/** Holding everything together. By itself. */
const stapler: Scene = async (c) => {
  await c.walk('ultraguy', 13, 8.9, 3);
  c.look(13, 6, 0.9);
  await c.out('n');
  if (!c.is('stapmet')) {
    c.set('stapmet');
    await c.say(['stapler', 'NOBODY. TOUCH. ANYTHING.'], ['', 'It’s a stapler. It’s got everything in the drawer stapled to everything else in the drawer. It’s got itself stapled to the drawer.'], ['stapler', 'THEY SAID. KEEP IT TOGETHER. TILL I’M BACK.'], ['rivet', 'Oh, love. By yourself?', 'worried'], ['stapler', 'IF I STOP. IT’LL ALL. COME APART.']);
  } else await c.say(['stapler', 'STILL. TOGETHER. JUST ABOUT.']);
  c.t.save();
  await c.fight(['stapler'], 'desk', { boss: true, tune: 'boss', lines: { half: [['stapler', 'I’M FINE. I’M FINE. I’M'], ['', '(It jams.)'], ['rivet', 'It’s all right. It’s allowed to jam. That’s only paper getting caught.', 'glad']] } });
  c.set('stapled'); c.tune('tender');
  await c.out('n');
  await c.say(['stapler', 'It’s come apart.'], ['', 'It has. There’s paper all over the drawer. It’s come down like snow.'], ['stapler', '...It’s all still here.'], ['tock', 'Things mostly are. After.']);
  await c.wait(700);
  await c.say(['rivet', 'I’ll give you a drop of oil. And you’re to sit down. When did you last sit down?'], ['stapler', 'I’m. A stapler.'], ['rivet', 'Then you’ll be good at it.', 'glad']);
  bestow(c.g, 'staple');
  await c.f.fadeOut('stapler', 900); await c.in(); c.look();
  await c.got('Got a BIG STAPLE. Behind where it was, there’s a folder. It’s got NEXT on the front.');
};
/** What NEXT was going to be. */
const folder: Scene = async (c) => {
  if (c.is('folder')) return c.say(['', 'NEXT. It’s empty. There’s a ring on it, from a cup of tea.']);
  await c.out('n');
  await c.say(['cull', 'IT SAYS NEXT. IT IS IN THEIR BEST WRITING.'], ['rivet', 'Go on, then. What’s it meant to be?']);
  await c.emote('cull', '...', 1400);
  await c.say(['cull', 'IT IS BLANK.', 'worried'], ['cull', 'NO. THERE IS ONE LINE. “NOT SURE YET. SOMETHING NICE.”']);
  await c.wait(1000);
  c.set('folder');
  await c.say(['tock', 'So they didn’t know either.', 'worried'], ['rivet', 'They’d not forgotten it. They’d just... not made their mind up. And they went to have a cup of tea about it.', 'sad'], ['cull', 'WE CANNOT TELL IT THAT.', 'worried'], ['rivet', 'I think it’s the only thing we CAN tell it, love.']);
  await c.in();
  c.noise('crumble', 0.8, 0.7);
  await c.got('Up on the desk, something green’s got hold of one of the pencils. It gives it a waggle. It’s coming from THE WINDOW SILL.');
};

export const COLOURS = ['orange', 'blue', 'green', 'pink'] as const;
const next: Scene = async (c) => {
  const first = !c.is('nextmet');
  await c.walk('ultraguy', 16, 13, 2.6);
  c.look(16, 9.4, 1.3);
  await c.out('n');
  if (first) {
    c.set('nextmet');
    c.tune(null);
    await c.say(['next', 'hello.'], ['next', 'is it my turn?', 'worried']);
    await c.wait(1200);
    await c.say(['rivet', '...Hello, love. How long’ve you been stood there?', 'shock'], ['next', 'since they said. they were sat just there. they did a hill, and a river, and a man with a hat. and then they looked right at me.'], ['next', 'they said: you’re next.'], ['next', 'and then they got up.', 'sad']);
    await c.wait(900);
    await c.say(['next', 'i’ve been very good. i haven’t moved.', 'glad'], ['next', 'i thought, if everybody takes turns, properly, then it’s got to be me. sooner or later. it’s got to be.', 'worried'], ['next', 'but there’s always one more. there’s always one more in front.', 'sad']);
    await c.emote('next', '?', 900);
    await c.say(['next', 'you’re him. you’re orange.', 'shock'], ['next', 'it was me, and then it was you.', 'sad'], ['next', 'you had my go.', 'cross']);
    await c.emote('ultraguy', '...', 1300);
    await c.say(['next', 'was it good?', 'worried']);
    await c.wait(1300);
    await c.say(['', '(He thinks about it. The river. The oranges. Being shouted at by RIVET.)'], ['', '(He nods.)'], ['next', '...']);
    c.wide(); c.look(16, 9, 0.8); await c.wait(900);
    await c.say(['next', 'i want it back.', 'cross']);
    c.t.flash(); await c.blast(16, 8.6, 1.5, 'ultraguy', 'rivet', 'cull', 'tock', 'pip');
  } else await c.say(['next', 'is it my turn NOW?', 'cross']);
  c.t.save();
  await c.fight(['next'], 'desk', {
    boss: true, tune: 'finalboss',
    lines: {
      half: [
        ['next', 'why isn’t it WORKING? i’m next! i’ve had everybody else! there’s only you! why isn’t it ME?', 'cross'],
        ['tock', 'Oh, no. Oh, I see. It can’t. It can’t EVER be its go. There’s always somebody in front of it.', 'shock'],
        ['rivet', 'Who’s in front of it? There’s nobody left! There’s only...', 'worried'],
        ['cull', 'US.', 'shock'],
        ['pip', 'bwee?', 'worried'],
        ['rivet', '...So stop hitting it. We’ve all got a go saved up, haven’t we? All of us. WAIT. One after another. Let the poor thing past.', 'worried'],
      ],
    },
  });
  // After you
  c.tune('tender');
  c.f.put('ultraguy', 16, 13);
  c.look(16, 9.4, 1.3);
  await c.out('n');
  await c.t.light(1400);
  await c.say(['next', 'you’ve stopped.', 'worried'], ['next', 'why’ve you stopped? it’s your go. it’s all of your go.', 'worried']);
  await c.wait(700);
  await c.walk('ultraguy', 14.6, 12.2, 1.5); c.face('ultraguy', 'e');
  c.wide(); c.act('ultraguy', 'point');
  await c.say(['', '(He’s stepped to one side. He holds out the ticket. ADMIT ONE.)']);
  await c.wait(900);
  await c.say(['next', '...me?', 'shock'], ['rivet', 'After you, love.', 'glad', 'laugh']);
  await c.wait(900);
  await c.walk('next', 16, 11.4, 1);
  await c.say(['next', 'oh.', 'shock'], ['next', 'what do i do? i’ve only practised the waiting.', 'worried'], ['rivet', 'Anything you like.', 'glad'], ['next', 'i don’t know what i AM. they never got that far. i’m only a head. they did the hands, and then they went.', 'sad']);
  await c.emote('cull', '!', 700);
  await c.say(['cull', 'I HAVE A PENCIL.'], ['cull', 'I USED TO TAKE THINGS OUT WITH IT. I AM BETTER AT THIS.', 'glad'], ['cull', 'I HAVE FOUR COLOURS. IT WAS A SET. WHICH WOULD YOU LIKE?', 'glad'], ['next', 'can he pick? he’s had a go. he’d know a good one.', 'glad']);
  const i = Math.max(0, await c.pick('What colour’s NEXT?', 'ORANGE. LIKE HIM', 'BLUE. LIKE THE SEA', 'GREEN. LIKE THE LONG WAY ROUND', 'PINK. WHY NOT')), colour = COLOURS[i];
  c.noise('powerUp'); c.t.flash();
  c.gone('next'); c.set('next', `next_${colour}`);
  c.add('nextdone', `next_${colour}`, 16, 11.4, 's');
  c.look(16, 11.4, 0.8);
  await c.wait(1800);
  await c.emote('nextdone', '!', 900);
  void c.hop('nextdone', 2);
  await c.say(['next', 'oh!', 'shock'], ['next', 'oh, look. look at my hands.', 'glad', 'cheer'], ['rivet', 'You’re only LITTLE.', 'shock'], ['next', 'i was on tiptoe. so they’d see me.']);
  await c.wait(900);
  await c.say(['next', 'is that it? is that my go? do i have to stop now?', 'worried'], ['tock', 'No. No, that’s... I think that’s just you started.', 'glad'], ['next', 'what happens to the turns?', 'worried']);
  await c.wait(600);
  await c.say(['', 'Everybody looks at ULTRAGUY. He looks at the ticket. He tears it in half, and in half again, and there’s a bit each.'], ['rivet', 'I think we just all have a go, love. At once. It’s a bit of a racket, but you get used to it.', 'glad']);
  await c.wait(700);
  await c.say(['', 'There’s one more bit of paper on the desk. It’s been under NEXT’s feet the whole time. It’s in the Creator’s writing.'], ['', '“Everybody gets a go. That was the whole idea. Back in a minute.”']);
  if (!c.g.notes.includes(5)) c.g.notes.push(5);
  await c.emote('cull', '...', 1000);
  await c.say(['cull', 'SHOULD WE TURN OFF THE LIGHT?'], ['rivet', '...No. Leave it on.', 'sad'], ['pip', 'bwee.', 'glad']);
  await c.t.dark(1800);
  await home(c, colour);
};

/** Home, and everybody in the square. */
const home = async (c: Parameters<Scene>[0], colour: string): Promise<void> => {
  rest(c.g);
  c.set('clocked');
  c.t.go('halfway', 19, 18.6, 'n');
  c.tune('ending');
  c.add('n1', `next_${colour}`, 17.8, 18.7, 'e'); c.add('h1', 'major', 16.2, 16.4, 'e'); c.add('h2', 'joy', 14.6, 17.6, 'e'); c.add('h3', 'idea', 14.2, 20, 's'); c.add('h4', 'hetty', 21.6, 14.4, 's');
  await c.out('n');
  c.look(18.8, 16.4, 1.15);
  await c.t.light(2200);
  await c.wait(1500);
  await c.say(
    ['mayor', 'and in CONCLUSION, on behalf of HALFWAY, which has, I’m told, been going for a week and three days without a stop', 'glad', 'cheer'],
    ['major', 'He’s been doing this since half past two.', 'glad'],
    ['mayor', 'I would like to welcome our newest resident! Who’s going in the old lamp house! And who’s asked me to keep it SHORT!', 'glad', 'cheer'],
    ['next', 'you can have as long as you like. i don’t mind. i’m not waiting for anything.', 'glad'],
  );
  await c.wait(700);
  c.clockwards(0.86);
  await c.wait(1500);
  await c.say(['', 'There’s a clock, up on the roof of the workshop. It isn’t little. RIVET did the works, and CULL did the face.'], ['rivet', 'I’d the bits lying about. It goes up to twelve, and then it goes round again. I’ve checked.', 'glad', 'point']);
  c.clock?.strike(); c.noise('bell', 0.8);
  await c.wait(1100);
  await c.say(['', 'It’s got two little doors in it, at the bottom, and they’re each on their own bit of wood.']);
  c.look(19, 11.5, 0.8);
  await c.wait(900);
  c.add('t1', 'tick', 18.2, 9.8, 's'); c.add('t2', 'tock', 20, 9.8, 's'); c.f.leave('tock');
  await Promise.all([c.walk('t1', 18.4, 11.3, 1), c.walk('t2', 19.7, 11.3, 1)]);
  await c.emote('t1', '!', 800);
  await c.say(['tick', 'You’ve sewn my button on.', 'shock'], ['tock', 'I drew it. CULL helped. Is it straight?', 'glad', 'cheer'], ['tick', 'It’s exactly right.', 'glad', 'laugh'], ['tock', '...Tea?', 'glad'], ['tick', 'Is it hot?', 'glad'], ['', 'It’s hot.']);
  await c.wait(900);
  c.f.loose = true; c.f.put('pip', 16.4, 17.6); c.f.put('cull', 15, 18.4); c.f.put('rivet', 21.8, 18.8);
  c.look(19, 18.2, 0.72);
  c.face('ultraguy', 'w'); await c.wait(1200);
  await c.say(['next', 'can i ask you something?'], ['next', 'what’s next?']);
  await c.emote('ultraguy', '...', 1500);
  await c.wait(500);
  await c.walk('ultraguy', 19.2, 18.7, 1.2); c.face('ultraguy', 's'); c.face('n1', 's');
  c.wide(); c.act('ultraguy', 'sit'); c.noise('move', 0.6);
  await c.wait(700);
  await c.say(['', '(He sits down, right where he is. He budges up.)']);
  await c.walk('n1', 18.1, 18.74, 1.6); c.act('n1', 'sit'); await c.wait(500);
  await Promise.all([c.walk('pip', 17, 18.9, 3), c.walk('rivet', 20.4, 18.8, 2.4), c.walk('cull', 15.8, 18.6, 2.4)]); c.all('sit', 'pip', 'rivet', 'cull');
  await c.wait(2000);
  await c.t.dark(2600);
  c.set('done');
  await c.crawl(['ULTRAGUY', 'TAKING TURNS', '', 'WITH PIP, RIVET, CULL AND TOCK', 'AND TICK, WHO WAS EARLY', 'JOY AT THE EXCHANGE IS HAVING A CUP OF TEA', 'THE BLUE DOG IS AFTER LUNCH', 'SOMEBODY IS ON THE BENCH', 'THE CUCKOO IS ABOUT TEN MINUTES EARLY', '', 'THERE ARE FOUR MORE CHAPTERS. IT ONLY LOOKS LIKE THE END']);
  await c.card('THAT WAS CHAPTER FIVE', 'TO BE CONTINUED');
  await c.wait(600);
  // And you can wander about in it, afterwards. (`bedtime` says where the rest of it is)
  c.t.go('halfway', 19, 18.6, 's');
  await c.t.light(1400);
};

/** It isn't the end. Somebody'd better say so, and where the rest of it is. */
const bedtime: Scene = async (c) => {
  c.set('bedtime'); await c.wait(400); await c.out('n');
  await c.emote('ultraguy', '...', 900);
  await c.say(['rivet', 'You’re asleep on your feet, love. When did you last go to bed?', 'worried'], ['', 'He thinks about it. It’s been five chapters.'], ['tock', 'There’s a BED at the INN! It’s got the red roof, just up there on the left. It’s ever so quiet!', 'glad', 'point']);
  c.look(8.5, 15, 0.9); await c.wait(1500); c.look();
  await c.say(['rivet', 'Have a wander first, if you want. See how they’re all getting on. Then get your head down.', 'glad'], ['cull', 'WE WILL SEE WHAT IS NEXT IN THE MORNING.']);
  await c.got('It’s not the end. CHAPTER SIX starts when he goes to BED, at the INN.');
  await c.in();
};

export const FIVE: Chapter = {
  talk: {
    next, stapler,
    resident: (c) => chat('resident', [[['next', 'i had an orange. then i had ANOTHER one. nobody stopped me.', 'glad']], [['next', 'i went first at cards. i went first TWICE. DOT says that’s cheating. isn’t it good?', 'glad']], [['next', 'do you ever just stand somewhere, and it isn’t for anything?'], ['', '(He does, as it goes.)']]]) as ReturnType<Scene>,
  },
  things: { folder,
    sign_drawer: (c) => c.say(['', 'BOTTOM DRAWER. (MISC.) (REALLY MISC.)']),
    sign_lock: (c) => c.say(['', 'So I don’t forget: it’s the first five things I ever drew. BROWN’s the GROUND, and light blue’s the SKY. Green for the HILL. Dark blue’s the RIVER. RED’s for the MAYOR’S HAT. In the order they’re on the LIST. (Not hats first. I ALWAYS want to do hats first.) -C']) },
  solved: { lock: unlocked },
  finds: {
    dk_papers: { look: 'A drawing of the desk, on the desk. On the desk in the drawing there’s a very small orange dot.', bolts: 80, again: 'He waves at it. He feels a bit daft. Then he looks up, just in case.' },
    dk_phone: { look: 'It’s the other end of the line. It’s off the hook. JOY was only ever waiting for somebody to pick this one up.', again: '“...hello? Is that HALFWAY?” It’s only the MAYOR, ringing round to see who’s in.' },
    dw_bands: { look: 'A ball of elastic bands. It’s the size of a house. PIP’s in love.', bag: { fuse: 1 }, again: 'PIP’s bounced off it four times. That’s five.' },
    dw_tin: { look: 'A tin of foreign coins, dead batteries and one live one. There’s always one.', bag: { battery: 2 }, bolts: 110, again: 'There’s a key in here, too. Nobody’s ever going to know what it’s for.' },
    dw_jar: { look: 'Buttons. One of them’s off a red coat. TOCK goes very quiet, and puts it in his top pocket.', again: 'He keeps patting the pocket.' },
    dw_crate: { look: 'Every pencil that was too short to use. They couldn’t throw them out. They’d worked so hard.', bag: { flask: 1 }, again: 'CULL salutes.' },
    dw_bills: { look: 'FINAL REMINDER. FINAL REMINDER. FINAL FINAL REMINDER. It’s from the blue people. They’d like their blue back.' },
  },
  spots: [{ map: 'drawer', x0: 11, z0: 5, x1: 16, z1: 9.4, when: (f) => !!f.lock && !f.stapled, run: stapler }, { map: 'desk', x0: 8, z0: 5, x1: 24, z1: 14.4, when: (f) => !f.next, run: next },
    { map: 'halfway', x0: 0, z0: 0, x1: 99, z1: 99, when: (f) => !!f.done && !f.six && !f.bedtime, run: bedtime }],
  enter: { desk: arrive, drawer: drawerIn },
  chests: { c_drawer: { bag: { flask: 3, battery: 1 }, bolts: 150 } },
  goals: [[(f) => !!f.desk && !f.folder, 'There’s a row of pencils in the way. Through the arch on the left, BEHIND THE DESK and all the way round, is the BOTTOM DRAWER. If they ever wrote down what NEXT was going to be, it’s in there.'], [(f) => !!f.folder && !f.next, 'It’s right there. It’s been waiting.']],
};
