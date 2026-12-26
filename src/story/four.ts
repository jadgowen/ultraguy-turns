// CHAPTER FOUR: THE BACK OF THE QUEUE. Everything that was thought of, and never got round to. In a line, being good about it.
import { rest } from '../game/party';
import type { HeroId } from '../game/data';
import { chat, type Chapter, type Scene } from './cue';

const OTHERS: readonly HeroId[] = ['pip', 'rivet', 'cull', 'tock'];

const arrive: Scene = async (c) => {
  if (c.is('back')) return;
  c.set('back', 'ch4'); c.g.fire = { map: 'back', x: 18.5, z: 81 };
  await c.card('CHAPTER FOUR', 'THE BACK OF THE QUEUE');
  c.look(18, 72, 1.25);
  await c.t.light(1800);
  await c.wait(2200);
  c.look();
  await c.out('n');
  await c.say(
    ['', 'There isn’t any more colour. It stopped a mile or so back. After that it was only lines.'],
    ['tock', 'This is the end of the line. I don’t mean the railway.'],
    ['cull', 'THIS IS PAPER.'],
    ['rivet', 'And there they all are. Look. Right the way up.'],
    ['', 'There’s a queue. It isn’t pushing. It’s been here since the first day.'],
  );
  await c.in();
};

const talk: Record<string, readonly (readonly [string, string])[][]> = {
  wait0: [[['idea', 'Hello. I’m A BLUE DOG. They thought of me on a Wednesday.'], ['idea', 'They said, “ooh, that’s good. I’ll do that after lunch.”']], [['idea', 'No, no. You go on. I’m sure it’s nearly after lunch.']]],
  wait1: [[['idea', 'I’m THE NOISE A THURSDAY MAKES. They never worked out how you’d draw me.'], ['idea', '...I don’t mind. I’m told I’m difficult.']]],
  wait2: [[['idea', 'A SECOND MOON. Just a little one. So the big one’d have somebody.']], [['idea', 'It’s all right. It’s good to be thought of.']]],
  wait3: [[['idea', 'I’m SOMEBODY FOR THE BENCH. There’s a bench, on a sea front. They drew it first. I was going to go on it.']], [['idea', 'Is it still there? Is it a nice bench?'], ['rivet', '...It’s a lovely bench, love. It’s worn right down in the middle.']]],
  wait4: [[['idea', 'I’m YOU, BUT WITH A HAT. ...Oh. You’re already out.'], ['idea', 'No hat, though. I see. So they went the other way with it.']]],
  wait5: [[['idea', 'I’m WHAT HAPPENS AFTER THE END. I’m near the front now. I think. You can’t really see, from in it.']]],
};
const shopidea: Scene = (c) => c.say(['idea', 'I’m AN IDEA FOR A SHOP. Nobody ever drew any stock. So I’ve had to imagine it. It’s all very good.']);

/** The list, and the gap in it. Then a fire, and him not being there in the morning. */
const list: Scene = async (c) => {
  if (c.is('list')) return c.say(['', 'The list. The world, in order. With a gap in it.']);
  c.tune(null);
  await c.walk('ultraguy', 18.5, 31.4, 3);
  c.look(18.5, 30, 0.85);
  await c.out('n');
  await c.say(
    ['', 'There’s a post, with a long bit of paper nailed on it. It goes all the way down, and along the ground, and off.'],
    ['cull', 'IT IS THE LIST.'],
    ['rivet', 'What list?'],
    ['cull', 'THE LIST. ALL OF IT. I WAS NOT ALLOWED TO SEE IT.'],
    ['cull', '“GROUND. SKY. A HILL. ANOTHER HILL, FOR BALANCE. A RIVER. SOMEWHERE FOR IT TO GO. THE MAYOR. THE MAYOR’S HAT.”'],
    ['tock', 'Are we on it? ...“A STATION CLOCK, WITH TWO LITTLE” oh. Oh, that’s us. There’s a drawing. We’re holding HANDS.'],
    ['cull', 'THEY ARE ALL CROSSED OFF. ONE THING, AND THEN THE NEXT THING. ALL THE WAY DOWN TO HERE.'],
  );
  await c.wait(600);
  await c.say(['cull', 'THEN THERE IS A GAP. SOMEBODY HAS WRITTEN SOMETHING IN IT. AFTERWARDS. IT IS SQUEEZED IN.'], ['rivet', 'Go on.']);
  await c.emote('cull', '...', 1100);
  await c.say(['cull', '“CAN’T SEE IT ALL FROM UP HERE. DREW SOMEBODY TO DO THE LOOKING FOR ME. ORANGE, SO I CAN FIND HIM.”']);
  await c.wait(1100);
  for (const id of ['pip', 'rivet', 'tock']) c.face(id, id === 'pip' ? 'e' : 'w');
  await c.say(['rivet', '...That’s you, love.'], ['cull', 'AND THEN, UNDERNEATH, THERE IS ONLY ONE MORE THING. IT IS NOT CROSSED OFF. IT DOES NOT SAY WHAT IT IS. IT ONLY SAYS: NEXT.'], ['cull', 'AND THEN THERE IS A RING, FROM A CUP OF TEA.']);
  await c.wait(900);
  c.tune('memories');
  await c.say(['tock', 'So it was NEXT’s turn. It was stood there. And then...'], ['tock', 'Oh. That’s why you’ve not got a number.'], ['', 'ULTRAGUY pushed in.']);
  await c.emote('ultraguy', '...', 1600);
  await c.say(['rivet', 'You never. You were PUT. That’s not the same. You didn’t know there was a queue!'], ['pip', 'bwee. bwee, bwee.'], ['rivet', 'It’s late. It’s... is it late? It’s white. We’ll have a fire, and a think, and in the morning we’ll all go and see it. All of us.'], ['', '(He’s looking up the line. He doesn’t say anything. He doesn’t, usually. This is a different one.)']);
  c.set('list');
  // The night
  await c.t.dark(1400);
  rest(c.g);
  await c.in();
  c.f.put('ultraguy', 24.6, 40.4); c.g.fire = { map: 'back', x: 24.5, z: 40.5 };
  c.add('n_rivet', 'rivet', 22.6, 39.4, 'e'); c.add('n_cull', 'cull', 26.6, 39.2, 'w'); c.add('n_tock', 'tock', 23.4, 37.4, 's'); c.f.loose = true; c.f.put('pip', 26, 40.8); c.face('pip', 'w');
  c.look(24.5, 39, 0.85); c.face('ultraguy', 'n');
  await c.wait(600);
  await c.t.light(1600);
  await c.say(['tock', 'I’ll do the first watch. I’ll be a bit late starting it.'], ['cull', 'I DO NOT SLEEP. I WILL CLOSE MY EYE, TO BE POLITE.'], ['rivet', 'Get your head down, love. It’ll keep.']);
  await c.t.dark(1100); await c.wait(900); await c.t.light(1500);
  await c.say(['', 'They’ve all gone off. Even the one that doesn’t.']);
  c.face('ultraguy', 'w'); await c.wait(800); c.face('ultraguy', 'e'); await c.wait(800); c.face('ultraguy', 'n'); await c.wait(700);
  await c.say(['', 'He’s still got the ticket. The one off the step. ADMIT ONE.'], ['', 'He puts it down by the fire, under a stone, where they’ll find it.']);
  c.g.party = c.g.party.filter((m) => m.id === 'ultraguy');
  c.set('alone');
  await c.walk('ultraguy', 21.8, 36.2, 1.7); c.face('ultraguy', 's');
  await c.wait(1000);
  await c.say(['', 'If it’s his place, he’ll be the one to give it back. Nobody else ought to have to wait on his account.']);
  await c.walk('ultraguy', 18.4, 31.8, 2);
  c.look();
  await c.wait(400);
  await c.t.dark(600);
  // (So there's nobody following him)
  c.t.go('back', 18.4, 31.4, 'n');
  await c.t.light(700);
};

const backlog: Scene = async (c) => {
  const first = !c.is('logmet');
  if (!c.is('alone')) { await c.say(['rivet', 'There’s something in the way. We’d best know what we’re about, first. There’s a list, back there, on a post.']); await c.walk('ultraguy', 18, 21, 4); return; }
  c.set('alone');
  await c.walk('ultraguy', 18, 15.4, 2.6);
  c.look(18, 12.6, 1.1);
  await c.wait(500);
  if (first) {
    c.set('logmet');
    await c.say(
      ['', 'It’s a pile of paper. It’s everything there was still to do. It’s got up.'],
      ['backlog', 'Oh, what NOW? Can’t you see I’m? I’ve got the TIDES to do, I’ve got all of FEBRUARY, nobody’s even STARTED on'],
      ['backlog', 'Are you here to help? No. They never are. Put yourself on the pile. I’ll get to you.'],
    );
    await c.emote('ultraguy', '!');
  } else await c.say(['backlog', 'You’re still on the pile! You’re near the TOP of the pile!']);
  c.t.save();
  await c.fight(['backlog'], 'blank', {
    boss: true, tune: 'boss', rescue: OTHERS,
    lines: {
      start: [['', 'There’s only him. It’s how it started. It seemed bigger, then, with only him in it.']],
      join: [
        ['rivet', 'You left your TICKET!'], ['pip', 'BWEE!'],
        ['rivet', '“ADMIT ONE.” You know what I thought, when I found that? I thought: one WHAT?'],
        ['cull', 'WE DISCUSSED IT. IT DOES NOT SAY ONE PERSON.'], ['tock', 'It could be one LOT. We’re one lot. Sorry we’re late, that was me.'],
        ['rivet', 'So that’s us admitted. All one of us. Now BUDGE UP.'],
      ],
    },
  });
  c.f.put('ultraguy', 18, 15.4); c.f.gather();
  c.set('together'); c.tune('memories');
  await c.out('n');
  await c.say(
    ['backlog', 'I can’t. I can’t do any more. Is it finished? Have I finished it?'],
    ['cull', 'NO.'],
    ['backlog', '...Oh.'],
    ['rivet', 'It doesn’t get finished, love. That’s not what it’s for. Who’s been helping you with it?'],
    ['backlog', '...HELPING?'],
  );
  await c.wait(700);
  await c.say(['rivet', 'Right. Give us February.'], ['tock', 'I’ll have the tides. They’re only a bit late.'], ['cull', 'I WILL TAKE “KNOTS”.'], ['pip', 'bwee!'], ['', '(PIP’s taken the biggest one it could lift. It says MISC.)']);
  await c.emote('backlog', '!', 700);
  await c.f.fadeOut('backlog', 1800);
  c.set('backlog');
  await c.say(['', 'There’s a way through, behind where it was. There’s a light on.']);
  await c.emote('ultraguy', '...', 900);
  await c.say(['rivet', 'And you. If you EVER do that again, I’ll weld you to the seat.'], ['rivet', 'You think it’s your fault you got a go? Everybody that’s here got somebody else’s go. You don’t give it BACK.'], ['tock', 'You could share it, though. I’d think.'], ['', 'They look at the light. It’s small, and it’s yellow, and it’s been left on.']);
  await c.in(); c.look();
  c.noise('clear');
  await c.got('Everybody’s back. The way’s open, to the north.');
  c.tune('creator');
};

const home: Scene = async (c) => {
  if (c.is('alone') && !c.is('together')) return c.say(['', 'There’s a train back. He looks at it. He doesn’t get on it.']);
  if ((await c.pick('The 5:04, going back?', 'SOMEWHERE JUNCTION', 'STAY HERE')) !== 0) return;
  await c.t.travel('junction', 14.5, 11.6, 's');
};

export const FOUR: Chapter = {
  talk: { ...Object.fromEntries(Object.entries(talk).map(([id, of]) => [id, ((c) => (id === 'wait3' && c.g.party.length < 2 ? c.say(['idea', 'Is it still there? Is it a nice bench?'], ['', '(He nods.)']) : chat(id, of))) as Scene])), shopidea, backlog,
    z_rivet: (c) => c.say(['', 'She’s asleep. She’s got one hand on a spanner.']), z_cull: (c) => c.say(['', 'It’s closed its eye, to be polite. It’s snoring, to be politer.']), z_tock: (c) => c.say(['', 'He’s meant to be on watch. He’ll be starting any minute.']), z_pip: (c) => c.say(['', '“...bwee.”'], ['', '(He nearly wakes it up. He doesn’t.)']) },
  things: { list, home },
  spots: [
    { map: 'back', x0: 9, z0: 29.6, x1: 27, z1: 33.4, when: (f) => !f.list, run: list },
    { map: 'back', x0: 7, z0: 5, x1: 29, z1: 18, when: (f) => !f.backlog, run: backlog },
  ],
  enter: { back: arrive },
  chests: { c_back1: { bag: { flask: 2, battery: 1 }, bolts: 200 }, c_back2: { bag: { fuse: 2, battery: 1 }, note: 4 }, c_back3: { bag: { flask: 3, fuse: 1 } } },
  goals: [
    [(f) => !!f.back && !f.list, 'Up the queue. All the way up.'],
    [(f) => !!f.list && !f.backlog, 'On his own. North, to the front.'],
    [(f) => !!f.backlog && !f.next, 'There’s a light on, to the north. Buy anything you need first.'],
  ],
};
