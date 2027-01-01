// CHAPTER FOUR: THE BACK OF THE QUEUE. Everything that was thought of, and never got round to. In a line, being good about it.
import type { Line } from '../ui/ui';
import { bestow, rest } from '../game/party';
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
    ['tock', 'This is the end of the line. I don’t mean the railway.', 'worried'],
    ['cull', 'THIS IS PAPER.', 'worried'],
    ['rivet', 'And there they all are. Look. Right the way up.', 'shock', 'up'],
    ['', 'There’s a queue. It isn’t pushing. It’s been here since the first day.'],
  );
  await c.in();
};

const talk: Record<string, readonly Line[][]> = {
  wait0: [[['idea', 'Hello. I’m A BLUE DOG. They thought of me on a Wednesday.'], ['idea', 'They said, “ooh, that’s good. I’ll do that after lunch.”']], [['idea', 'No, no. You go on. I’m sure it’s nearly after lunch.']]],
  wait1: [[['idea', 'I’m THE NOISE A THURSDAY MAKES. They never worked out how you’d draw me.'], ['idea', '...I don’t mind. I’m told I’m difficult.']]],
  wait2: [[['idea', 'A SECOND MOON. Just a little one. So the big one’d have somebody.']], [['idea', 'It’s all right. It’s good to be thought of.']]],
  wait3: [[['idea', 'I’m SOMEBODY FOR THE BENCH. There’s a bench, on a sea front. They drew it first. I was going to go on it.']], [['idea', 'Is it still there? Is it a nice bench?'], ['rivet', '...It’s a lovely bench, love. It’s worn right down in the middle.', 'glad']]],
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
    ['cull', 'THE LIST. ALL OF IT. I WAS NOT ALLOWED TO SEE IT.', 'worried'],
    ['cull', '“GROUND. SKY. A HILL. ANOTHER HILL, FOR BALANCE. A RIVER. SOMEWHERE FOR IT TO GO. THE MAYOR. THE MAYOR’S HAT.”'],
    ['tock', 'Are we on it? ...“A STATION CLOCK, WITH TWO LITTLE” oh. Oh, that’s us. There’s a drawing. We’re holding HANDS.', 'glad', 'point'],
    ['cull', 'THEY ARE ALL CROSSED OFF. ONE THING, AND THEN THE NEXT THING. ALL THE WAY DOWN TO HERE.'],
  );
  await c.wait(600);
  await c.say(['cull', 'THEN THERE IS A GAP. SOMEBODY HAS WRITTEN SOMETHING IN IT. AFTERWARDS. IT IS SQUEEZED IN.'], ['rivet', 'Go on.']);
  await c.emote('cull', '...', 1100);
  await c.say(['cull', '“CAN’T SEE IT ALL FROM UP HERE. DREW SOMEBODY TO DO THE LOOKING FOR ME. ORANGE, SO I CAN FIND HIM.”']);
  await c.wait(1100);
  for (const id of ['pip', 'rivet', 'tock']) c.face(id, id === 'pip' ? 'e' : 'w');
  await c.say(['rivet', '...That’s you, love.', 'shock'], ['cull', 'AND THEN, UNDERNEATH, THERE IS ONLY ONE MORE THING. IT IS NOT CROSSED OFF. IT DOES NOT SAY WHAT IT IS. IT ONLY SAYS: NEXT.', 'worried'], ['cull', 'AND THEN THERE IS A RING, FROM A CUP OF TEA.']);
  await c.wait(900);
  c.tune('tender');
  await c.say(['tock', 'So it was NEXT’s turn. It was stood there. And then...', 'worried'], ['tock', 'Oh. That’s why you’ve not got a number.', 'shock'], ['', 'ULTRAGUY pushed in.']);
  await c.emote('ultraguy', '...', 1600);
  await c.say(['rivet', 'You never. You were PUT. That’s not the same. You didn’t know there was a queue!', 'cross'], ['pip', 'bwee. bwee, bwee.', 'glad'], ['rivet', 'It’s late. It’s... is it late? It’s white. We’ll have a fire, and a think, and in the morning we’ll all go and see it. All of us.', 'worried'], ['', '(He’s looking up the line. He doesn’t say anything. He doesn’t, usually. This is a different one.)']);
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
  await c.say(['tock', 'I’ll do the first watch. I’ll be a bit late starting it.'], ['cull', 'I DO NOT SLEEP. I WILL CLOSE MY EYE, TO BE POLITE.'], ['rivet', 'Get your head down, love. It’ll keep.', 'glad']);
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

const dotsIn: Scene = async (c) => {
  if (c.is('dotsin') || c.is('dots')) return;
  c.set('dotsin');
  await c.wait(300); await c.out('n');
  await c.say(['tock', 'It’s dots.', undefined, 'up'], ['cull', 'IT IS A PUZZLE BOOK. FOR THE TRAIN. I AM NOT ALLOWED TO DELETE THESE. THEY LIKED THESE.'], ['rivet', 'They’ve forgot the numbers.'], ['tock', 'It’s all right if you’re late to a dot. It doesn’t go anywhere.', 'glad']);
  await c.in();
};
const joined: Scene = async (c) => {
  c.look(12, 9, 1.2);
  await c.say(['', 'The line goes all the way round, over the top and down the other side.'], ['tock', 'It’s a bridge!', 'glad', 'point'], ['cull', 'IT IS A HILL.', 'cross', 'point'], ['rivet', 'It’s a loaf.', undefined, 'point'], ['pip', 'bwee!', 'glad', 'cheer'], ['rivet', '...PIP says it’s a big PIP. It is, as well. Look at it.', 'glad', 'laugh']);
  c.look();
};
/** It does the marking. It was never told what for. */
const redpen: Scene = async (c) => {
  await c.walk('ultraguy', 12.5, 9.6, 3);
  c.look(12.5, 7, 0.95);
  await c.out('n');
  if (!c.is('penmet')) {
    c.set('penmet');
    await c.say(['redpen', 'Name. Date. Stand up straight. WHAT is this meant to be?'], ['idea', 'I’m a... I’m a LIGHTHOUSE, but for'], ['redpen', 'No. Vague. NEXT.']);
    await c.emote('cull', '!', 800);
    await c.say(['cull', 'HELLO.'], ['redpen', '...CULL? They told me you’d gone soft.'], ['cull', 'WE WORKED TOGETHER. IT DID THE CROSSING OUT. I DID THE TAKING AWAY.'], ['redpen', 'And then you stopped coming in. And I’d a whole pile of them, crossed out, and nobody to take them away. They just STAND there. LOOKING at me.']);
    await c.say(['redpen', '“Go through these, and mark up anything that isn’t right.” That’s what I was told. And d’you know, NONE of it’s right. Not one. I’ve been through them all four hundred times.'], ['rivet', 'Did you ever tell one of them it was good?'], ['redpen', 'I’m a RED pen.']);
  } else await c.say(['redpen', 'Again. And show your WORKING this time.']);
  c.t.save();
  await c.fight(['redpen'], 'blank', { boss: true, tune: 'boss', lines: { half: [['redpen', 'If I LET one through, and it’s not RIGHT, then that’s MY name on it!'], ['cull', 'YES. THAT IS WHAT HAPPENS. I HAVE PUT BACK A PIER. TWO OF THE PLANKS ARE WRONG. PEOPLE WALK ON IT.', 'glad']] } });
  c.set('redpen'); c.tune('tender');
  await c.out('n');
  await c.say(['redpen', 'Go on, then. What did I get? Out of ten.'], ['cull', 'I DO NOT DO THAT ANY MORE.'], ['cull', 'WOULD YOU LIKE TO TRY SOMETHING? IT IS EASY. YOU GO DOWN, AND THEN YOU GO UP. BUT LONGER, ON THE UP.', 'glad']);
  await c.wait(700);
  await c.say(['', 'The RED PEN goes up to the LIGHTHOUSE, BUT FOR. It leans down. It takes ever such a long time over it.'], ['', '✓']);
  await c.emote('marked1', '!', 1000);
  await c.say(['idea', 'Is that ME? Is that for ME?'], ['redpen', '...It’s a good colour for it, red. I’d never noticed.']);
  await c.wait(600);
  await c.say(['redpen', 'CULL. Hold still.'], ['', 'It’s got a sheet of gold stars. It’s a full sheet. It’s never used one. It sticks one on CULL’s frame, up in the corner.']);
  bestow(c.g, 'star'); c.noise('pickup', 1.3); c.look(12.5, 8.4, 0.66);
  await c.emote('cull', '...', 1300);
  await c.say(['cull', 'THERE IS SOMETHING IN MY EYE.', 'sad'], ['rivet', 'It’s all eye, love, you.', 'glad'], ['cull', 'YES. SO THERE IS A LOT OF IT.', 'sad']);
  await c.got('Got a GOLD STAR. It’s CULL’s. It earned it.');
  await c.f.fadeOut('redpen', 900); await c.in(); c.look();
  await c.got('It’s gone to give out the rest. The red line’s gone from across the queue.');
  c.tune('back');
};
/** An idea, stood nicely. */
const grandson: Scene = async (c) => {
  if (c.is('caked')) return chat('grand2', [[['grandson', 'I’ve got HANDS! I’ve got JAM on them! It’s a coffee and walnut, there isn’t any jam in it, I don’t know HOW!', 'glad', 'cheer']], [['grandson', 'She’s called EDIE. I’ve got a nan called EDIE. I’m going to say it when I get off the train.', 'glad']]]);
  if (!c.is('cake')) return chat('grand1', [[['idea', 'I’m SOMEBODY’S GRANDSON. I’ve only been mentioned.'], ['idea', 'I don’t know whose. It got to the brackets, and stopped.']], [['idea', 'I’m stood up straight in case she comes.']]]);
  if (c.g.party.length < 2) return c.say(['idea', 'Is that for me? ...Hadn’t you better go and find your friends, first? I can wait. I’m good at it.']);
  await c.say(['idea', 'I’m SOMEBODY’S GRANDSON. I’ve only been'], ['rivet', 'You’re EDIE’s. She’s sent you a cake.', 'glad']);
  await c.emote('grand1', '!', 1000);
  await c.say(['idea', 'I’m EDIE’S.'], ['', 'He says it a few more times, to see what it’s like. Every time he does, there’s a bit more of him.'], ['idea', 'What am I like? Did she say?'], ['tock', 'She said you’d be stood nicely.', 'glad'], ['idea', 'I AM! I AM STOOD NICELY!']);
  c.noise('powerUp'); c.t.flash(); c.set('caked');
  c.gone('grand1'); c.f.add('grand2', 'grandson', 21.6, 52.4, 's'); c.act('grand2', 'cheer'); void c.hop('grand2', 3); c.all('cheer', 'rivet', 'tock', 'pip');
  await c.wait(900);
  await c.say(['cull', 'I DID NOT DO THAT. I HAVE NOT GOT MY PENCIL OUT.', 'shock'], ['rivet', 'No. That was just the cake.', 'glad'], ['', 'He gives them all a slice. There’s a good bit left over, wrapped in a napkin.']);
  c.g.bag.urn += 2; c.g.bag.bun += 2;
  await c.got('Got 2 buns and 2 flasks of tea. They were in with the cake.');
};
/** The one with nobody on it. */
const envelope: Scene = async (c) => {
  if (c.is('envelope')) return c.say(['', 'The back of an envelope. There’s a white shape in the middle, where somebody isn’t.']);
  await c.walk('ultraguy', 10.6, 5, 2);
  c.face('ultraguy', 'n'); c.look(10.5, 4, 0.7); c.tune(null);
  await c.wait(700);
  await c.say(['', 'There’s one more, past all the others. It isn’t on proper paper. It’s on the back of an envelope.'], ['', 'It’s him. It’s nearly him. It’s only about six lines. Somebody did it in a hurry, on their knee, before they’d thought of any of it.'], ['', 'No. It WAS him. There’s only the edges. There’s a white shape in the middle, where somebody’s got up and gone.']);
  await c.emote('ultraguy', '?', 1200);
  await c.say(['', 'There’s a word at the bottom. It’s only three letters. There’s room in front of it for some more, but they hadn’t thought of those yet.'], ['', 'GUY.']);
  await c.wait(1100);
  c.set('envelope');
  if (!c.g.notes.includes(6)) c.g.notes.push(6);
  await c.say(['', 'He looks behind him. There’s nobody there. There’s just the paper, and all the ones who didn’t get picked, being nice about it.'], ['', 'He turns the envelope over, so it isn’t lying on its face.']);
  c.look(); c.tune('tender');
};
const draftsIn: Scene = async (c) => {
  if (c.is('draftsin')) return;
  c.set('draftsin');
  await c.wait(600);
  await c.say(['', 'It’s all goes at the same thing. There’s one with a moustache. There’s one in green. They’ve all got the same way of standing.'], ['', 'It’s him. It’s everybody he nearly was.']);
  await c.emote('ultraguy', '...', 1200);
};
const inked: Scene = async (c) => { await c.say(['', 'There’s a glug. Out on the queue, somebody’s inked the way in.']); if (!c.is('envelope')) await c.say(['', 'There’s a bit more paper, up at the top end. It’s a different sort of paper.']); };

const backlog: Scene = async (c) => {
  const first = !c.is('logmet');
  if (!c.is('alone')) { await c.say(['rivet', 'There’s something in the way. We’d best know what we’re about, first. There’s a list, back there, on a post.', 'worried']); await c.walk('ultraguy', 18, 21, 4); return; }
  c.set('alone');
  await c.walk('ultraguy', 18, 15.4, 2.6);
  c.look(18, 12.6, 1.1);
  await c.wait(500);
  if (first) {
    c.set('logmet'); c.wide();
    for (const k of [0.4, 0.7, 1.1]) { c.shake(k); c.noise('crumble', 1.3 - k * 0.5, 0.7); await c.wait(430); }
    await c.f.fling('ultraguy', 0, 1);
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
        ['rivet', 'You left your TICKET!', 'cross', 'point'], ['pip', 'BWEE!', 'cross', 'point'],
        ['rivet', '“ADMIT ONE.” You know what I thought, when I found that? I thought: one WHAT?'],
        ['cull', 'WE DISCUSSED IT. IT DOES NOT SAY ONE PERSON.'], ['tock', 'It could be one LOT. We’re one lot. Sorry we’re late, that was me.', 'worried'],
        ['rivet', 'So that’s us admitted. All one of us. Now BUDGE UP.', 'glad', 'laugh'],
      ],
    },
  });
  c.f.put('ultraguy', 18, 15.4); c.f.gather();
  c.set('together'); c.tune('tender');
  await c.out('n');
  await c.say(
    ['backlog', 'I can’t. I can’t do any more. Is it finished? Have I finished it?'],
    ['cull', 'NO.', 'cross'],
    ['backlog', '...Oh.'],
    ['rivet', 'It doesn’t get finished, love. That’s not what it’s for. Who’s been helping you with it?'],
    ['backlog', '...HELPING?'],
  );
  await c.wait(700);
  await c.say(['rivet', 'Right. Give us February.', 'glad'], ['tock', 'I’ll have the tides. They’re only a bit late.'], ['cull', 'I WILL TAKE “KNOTS”.'], ['pip', 'bwee!', 'glad', 'cheer'], ['', '(PIP’s taken the biggest one it could lift. It says MISC.)']);
  await c.emote('backlog', '!', 700);
  await c.f.fadeOut('backlog', 1800);
  c.set('backlog');
  await c.say(['', 'There’s a way through, behind where it was. There’s a light on.']);
  await c.emote('ultraguy', '...', 900);
  c.look(18, 15, 0.7);
  await c.say(['rivet', 'And you. If you EVER do that again, I’ll weld you to the seat.', 'cross'], ['rivet', 'You think it’s your fault you got a go? Everybody that’s here got somebody else’s go. You don’t give it BACK.', 'cross'], ['tock', 'You could share it, though. I’d think.', 'worried']);
  c.wide(); await c.hug('rivet', 'ultraguy', 1000); await c.walk('tock', ...c.beside('ultraguy', -0.95), 3); c.act('tock', 'hug'); await c.walk('pip', ...c.beside('pip', 0), 5); c.act('pip', 'laugh'); await c.wait(1700);
  for (const id of ['ultraguy', 'rivet', 'tock', 'cull', 'pip']) c.face(id, 'n');
  await c.say(['', 'They look at the light. It’s small, and it’s yellow, and it’s been left on.']);
  await c.in(); c.look();
  c.noise('clear');
  await c.got('Everybody’s back. The way’s open, to the north.');
  c.tune('back');
};

const home: Scene = async (c) => {
  if (c.is('alone') && !c.is('together')) return c.say(['', 'There’s a train back. He looks at it. He doesn’t get on it.']);
  if ((await c.pick('The 5:04, going back?', 'SOMEWHERE JUNCTION', 'STAY HERE')) !== 0) return;
  await c.t.travel('junction', 14.5, 11.6, 's');
};

export const FOUR: Chapter = {
  talk: { ...Object.fromEntries(Object.entries(talk).map(([id, of]) => [id, ((c) => (id === 'wait3' && c.g.party.length < 2 ? c.say(['idea', 'Is it still there? Is it a nice bench?'], ['', '(He nods.)']) : chat(id, of))) as Scene])), shopidea, backlog, redpen, grand1: grandson, grand2: grandson,
    marked1: (c) => (c.is('redpen') ? chat('marked1', [[['idea', 'I got a TICK! I’m a LIGHTHOUSE, BUT FOR CATS! And I got a TICK!']], [['idea', 'It’s so they can see where the land is, and not go there.']]]) : c.say(['', 'It’s got a big red cross on it. It’s trying to stand so you can’t see.'])),
    marked2: (c) => (c.is('redpen') ? chat('marked2', [[['idea', 'I’m SOUP, BUT YOU WEAR IT. I got three out of ten.'], ['idea', 'It said that’s three more than I’d have got YESTERDAY.']]]) : c.say(['idea', 'Don’t look at it in the eye. Don’t slouch. And don’t say “sort of”.'])),
    halfidea: (c) => chat('halfidea', [[['idea', 'I’m AN IDEA FOR A HOUSE. Mind the stairs. There aren’t any.'], ['idea', 'They did the front. It’s a lovely front. They said they’d see to the rest when they knew who lived in it.']], [['idea', 'You couldn’t... live in it a bit, could you? Just for a minute? Just stand there, like you’ve lost your keys?'], ['', '(He pats his pockets.)'], ['idea', 'Oh, that’s LOVELY.']]]),
    drafta: (c) => chat('drafta', [[['drafta', 'You’re him! You’re the one that came OUT! What’s it like?', 'shock', 'cheer'], ['', '(He thinks. He holds his arms out, about that wide.)'], ['drafta', '...All that? Really?', 'shock']], [['drafta', 'I’m the green one. It clashed with the hills. You couldn’t see me. I kept getting left behind in FIELDS.', 'sad']]]),
    draftb: (c) => chat('draftb', [[['draftb', 'It was the moustache that did for me. They said it made me look like I’d got opinions.', 'worried']], [['draftb', 'No hard feelings, son. Somebody had to be him. You’ve got the legs for it.', 'glad']]]),
    draftc: (c) => chat('draftc', [[['draftc', 'I talked. I was the one that TALKED. They gave me a great long speech, about hope, and I did it, and they looked at it for ages.', 'sad'], ['draftc', 'And then they said: “No. He’d just help, wouldn’t he.”', 'sad']], [['draftc', 'There was one before us. Before any of us. On an ENVELOPE. We don’t see him. He used to sit up there and look at the door.', 'sad']]]),
    z_rivet: (c) => c.say(['', 'She’s asleep. She’s got one hand on a spanner.']), z_cull: (c) => c.say(['', 'It’s closed its eye, to be polite. It’s snoring, to be politer.']), z_tock: (c) => c.say(['', 'He’s meant to be on watch. He’ll be starting any minute.']), z_pip: (c) => c.say(['', '“...bwee.”'], ['', '(He nearly wakes it up. He doesn’t.)']) },
  things: { list, home, envelope,
    sign_dots: (c) => c.say(['', 'THE QUEUE STARTS HERE. PLEASE FILL THIS IN WHILE YOU WAIT. (There’s an arrow, to a page with dots on.)']),
    sign_join: (c) => c.say(['', 'JOIN THE DOTS! Start with the one nearest the way in. After that, always go to the NEAREST one you haven’t done. (Answers at the back. This is the back. There aren’t any answers.)']),
    sign_red: (c) => c.say(['', 'IN RED: MARKING IN PROGRESS. NOBODY IS TO MOVE UP UNTIL IT’S ALL RIGHT.']) },
  solved: { dots: joined, inks: inked },
  finds: {
    bk_papers1: { look: 'IDEAS FOR HATS. There’s forty pages. The MAYOR’s is on the first one. They knew straight away, and then did thirty-nine more, for the fun of it.', bolts: 60, again: 'HAT, BUT A SMALLER HAT ON IT.' },
    bk_papers2: { look: 'A map of somewhere that isn’t anywhere. There’s a cross on it. Under the cross, there’s a bit of a biscuit.', bag: { bun: 1, mint: 1 }, again: 'X MARKS THE CRUMBS.' },
    bk_papers3: { look: 'A shopping list. BLUE. MORE BLUE. MILK. SOMETHING FOR THE BACK.', bag: { flask: 1 }, again: 'They got the milk.' },
    dt_papers: { look: 'Spot the difference. It’s two pictures of HALFWAY. There’s an orange fella in one of them. That’s the difference.', bolts: 70, again: 'It’s the only one. They’ve put a ring round him.' },
    mk_a: { look: 'An essay. MY HOLIDAYS, BY A CLOUD. 2/10. “WHERE did you go? HOW did you get there? WHY are you a cloud?”' },
    mk_b: { look: 'A spare set square, and a note. RETURN TO RED PEN. NOBODY EVER HAS.', gear: 'setsquare', again: 'There’s a gap where the set square was. RIVET’s whistling.' },
    mk_c: { look: 'It’s one of CULL’s old forms. REASON FOR REMOVAL: NOT SURE. Over and over. It’s in very small writing, for CULL.' },
    mk_desk: { look: 'A cold cup of tea, a red ring, and an apple that’s been marked. 6/10. “Could be crunchier.”', bag: { orange: 1, urn: 1 }, again: 'He leaves the apple. It’s been through enough.' },
    hh_table: { look: 'A drawing of a table. It holds your elbows up all right, if you don’t think about it.' },
    hh_lamp: { look: 'It says LAMP HERE. It’s trying to be bright anyway.' },
    hh_stairs: { look: 'STAIRS: SEE OVER. On the other side it says: SEE OTHER SIDE.' },
    hh_bed: { look: 'They’d done the bed. They’d even turned the corner down. Whoever it was for, they were going to be comfy.' },
    hh_shelf: { look: 'One book. It’s called WHO LIVES HERE. All the pages are blank, but it’s been read a lot.' },
    hh_pot: { look: 'A pot. It’s the best thing in the house. You can tell they liked doing pots.', bag: { battery: 1 }, again: 'It’s a really good pot.' },
  },
  spots: [
    { map: 'markbook', x0: 5, z0: 3, x1: 21, z1: 11.4, when: (f) => !f.redpen, run: redpen },
    { map: 'drafts', x0: 5, z0: 2, x1: 18, z1: 6.4, when: (f) => !f.envelope, run: envelope },
    { map: 'back', x0: 9, z0: 29.6, x1: 27, z1: 33.4, when: (f) => !f.list, run: list },
    { map: 'back', x0: 7, z0: 5, x1: 29, z1: 18, when: (f) => !f.backlog, run: backlog },
  ],
  enter: { back: arrive, dots: dotsIn, drafts: draftsIn },
  chests: { c_dots: { bag: { flask: 1, fuse: 1 }, bolts: 90 }, c_back1: { bag: { flask: 2, battery: 1 }, bolts: 200 }, c_back2: { bag: { fuse: 2, battery: 1 }, note: 4 }, c_back3: { bag: { flask: 3, fuse: 1 } } },
  goals: [
    [(f) => !!f.back && !f.dots, 'The queue’s shut till somebody’s filled in the form. It’s dots. It’s just up from the train, on the right.'],
    [(f) => !!f.dots && !f.redpen, 'Up the queue. Somebody’s put a red line across it, by where the MARKING’s done.'],
    [(f) => !!f.redpen && !f.list, 'Up the queue. All the way up.'],
    [(f) => !!f.list && !f.inks, 'On his own. The way north’s not been inked in. There’s a page off to the right, past the post, of EARLIER GOES.'],
    [(f) => !!f.inks && !f.backlog, 'On his own. North, to the front.'],
    [(f) => !!f.backlog && !f.next, 'There’s a light on, to the north. Buy anything you need first.'],
  ],
};
