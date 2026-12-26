// CHAPTER THREE: THE 5:04. It's due. It's always due.
import { join } from '../game/party';
import { chat, type Chapter, type Scene } from './cue';

const arrive: Scene = async (c) => {
  if (c.is('junction')) { if (c.is('tick')) c.tune('memories'); return; }
  c.set('junction');
  await c.card('CHAPTER THREE', 'THE 5:04');
  c.look(23.5, 18, 1.25);
  await c.t.light(1500);
  await c.wait(2300);
  c.look();
  await c.out('n');
  await c.say(
    ['rivet', 'Well, it’s somewhere.'],
    ['', 'It’s snowing. It was snowing. It’s stopped, half way down. You can walk about in between it.'],
    ['cull', 'I HAVE COUNTED THE FLAKES. THEY ARE ALL DIFFERENT. SOMEBODY WENT TO A LOT OF TROUBLE.'],
    ['rivet', 'Four minutes past five. That’s what it said on the church, at home. That’s when it all went.'],
    ['pip', 'bwee!'],
    ['', 'There’s a light on, in the clock.'],
  );
  await c.in();
};
/** Out of the clock, late. */
const clock: Scene = async (c) => {
  await c.walk('ultraguy', 23.5, 22.6, 3);
  c.look(23.5, 19, 1);
  await c.out('n');
  c.noise('bell', 0.7, 0.8); c.shake(0.3);
  await c.wait(900);
  await c.say(['', 'The clock goes BO']);
  await c.wait(1200);
  c.noise('bell', 0.7, 0.8); c.shake(0.3);
  await c.say(['', 'NG.']);
  c.noise('door', 0.8);
  c.add('tockin', 'tock', 23.5, 19.2, 's');
  await c.emote('tockin', '!', 700);
  await c.walk('tockin', 23.5, 20.6, 2);
  await c.say(
    ['tock', 'Sorry. Sorry! Sorry I’m late. Have I missed it? I’ve missed it, haven’t I.'],
    ['rivet', 'Missed what?'],
    ['tock', 'Five. I do five past. Well. I do about six minutes past, if I’m honest. TICK comes out ON the hour, dead on, ever so smart, and then he goes in, and then I...'],
    ['tock', '...Why’s everybody stood so still?'],
  );
  await c.emote('cull', '...', 800);
  await c.say(
    ['cull', 'EVERYTHING STOPPED. ON TUESDAY.'],
    ['tock', 'Did it? Oh, no. I expect I was meant to and all. I’ll have been late for it.'],
    ['', '(He has a think. Nothing happens. He carries on not having stopped.)'],
    ['rivet', 'A little man in a hat. Red coat. Always in a hurry. Gives out tickets.'],
    ['tock', 'That’s TICK! Is he all right? What’s he like?'],
    ['rivet', 'You WORK with him.'],
    ['tock', 'We’ve never met. When he comes out, I go in. It’s all one bit of wood, you see, it swings. I’ve seen his elbow.'],
    ['tock', 'He leaves me a cup of tea. It’s always gone cold by the time I get there. It’s a lovely thought, though.'],
  );
  await c.wait(500);
  await c.say(['rivet', 'He’s stopped the world, love.'], ['tock', '...He wouldn’t. Not unless he thought it was the right time.'], ['tock', 'He’s up at the top, in the works. I know the way. I’ll only slow you down, mind.'], ['pip', 'bwee.'], ['tock', 'Is that a yes?']);
  c.f.leave('tockin'); c.set('tock'); join(c.g, 'tock'); c.noise('clear');
  await c.got('TOCK has joined the queue. Eventually.');
  await c.in();
};

const stopped = (id: string, still: string, after: readonly (readonly [string, string])[][]): Scene => (c) => (c.is('tick') ? chat(id, after) : c.say(['', still]));
const hetty = stopped('hetty', 'HETTY’s got the whistle in her mouth, and her flag half up. You could hang a coat on her.', [[['hetty', 'The 5:04 to THE BACK! All aboard! It’s only drawn in PENCIL, so mind how you lean!']], [['hetty', 'Thirty years I’ve had this whistle. That’s the first time I’ve got to the end of it.']]]);
const ollie = stopped('ollie', 'OLLIE’s been told he can see the train. He’s right on his tiptoes.', [[['ollie', 'It’s got NO WHEELS ON THE OTHER SIDE! I LOOKED! It’s only got ONE SIDE! It’s the BEST TRAIN!']]]);
const gus = stopped('gus', 'GUS is clearing the snow. There’s a shovelful in the air. It’s been in the air a while.', [[['gus', 'That snow landed right back where I got it from. I’m not even cross.']]]);
const stood = stopped('stood', 'He’s looking at his watch. You can’t see his face. There’s only being late, and a hat.', [[['', 'He looks at his watch. He looks at the train. He lets out a breath he’s been holding since Tuesday.']]]);
const brew: Scene = async (c) => { if (c.is('tick')) await c.say(['brew', 'Tea, soup, or soup! It’s going like hot cakes. We haven’t got any hot cakes.']); else if (!c.is('brew')) { c.set('brew'); await c.say(['brew', 'I was half way through nodding off. It must’ve thought I’d stopped already.'], ['brew', 'Tea? It’s stayed hot. That’s the ONE thing I’ll say for it.']); } else await c.say(['brew', 'What can I get you, my loves?']); };

const worksIn: Scene = async (c) => {
  if (c.is('worksin')) return;
  c.set('worksin'); c.g.fire = { map: 'works', x: 17.5, z: 57 };
  await c.wait(400);
  await c.out('n');
  await c.say(
    ['rivet', 'Oh, now THAT’S a proper bit of work. Look at the teeth on that.'],
    ['tock', 'It’s two hundred and twelve steps. I’ve been meaning to do something about the loose ones.'],
    ['tock', 'Not the steps. The cogs. Some of them’ve got a bit... they bite.'],
    ['cull', 'WHO LOOKS AFTER IT?'],
    ['tock', 'He does the going round. I do the oh dear.'],
  );
  await c.in();
};

const ticktop: Scene = async (c) => {
  const first = !c.is('tickmet');
  await c.walk('ultraguy', 17.5, 10.6, 3);
  c.look(17.5, 8.4, 1.05);
  await c.out('n');
  if (first) {
    c.set('tickmet');
    await c.say(['tick', 'You’re early.'], ['rivet', 'We’re what?'], ['tick', 'I’d got you down for quarter past. It doesn’t matter. I’m always ready. I’m always ready AGES before.']);
    await c.emote('tick', '...', 800);
    await c.say(
      ['tick', 'I’m not a bad man, you know. Everybody’ll be put back. In order. When it’s DONE.'],
      ['cull', 'WHEN WHAT IS DONE?'],
      ['tick', 'NEXT. It’s been waiting since the first day. Nobody ever got to it. All it wants is its GO. So: everybody stops, and everybody goes one at a time, and it’ll come round to it. It’s only SUMS.'],
      ['rivet', 'And how many’s in front of it?'],
      ['tick', '...That’s the thing. There’s always one more.'],
      ['tick', 'But it PROMISED. When it’s had its turn, everybody can come out TOGETHER. All at the same time. Do you know how long I’ve stood on that bit of wood, and gone out, and there’s nobody'],
    );
    await c.wait(500);
    await c.say(['tock', '...TICK?'], ['', '(He says it a bit late. TICK’s already turned round.)'], ['tick', 'It’s nearly five. I can’t stop. I can’t STOP, I’ve got it all wound up.']);
  } else await c.say(['tick', 'You’re early AGAIN.']);
  c.t.save();
  await c.fight(['tick'], 'works', { boss: true, tune: 'boss', lines: { half: [['tock', 'TICK! It’s me! It’s TOCK!'], ['tick', 'You’re not due yet! You’re never due when I’m'], ['tock', 'I know! I came early!']] } });
  c.f.put('ultraguy', 17.5, 10.6);
  c.tune(null);
  await c.out('n');
  await c.say(['tick', 'It’s run down. It’s all run down. I’ve nothing left to wind.']);
  await c.wait(500);
  c.tune('memories');
  await c.walk('tock', 17.5, 8.2, 1.6);
  await c.wait(900);
  await c.emote('tick', '!', 900);
  await c.say(['tick', 'You’re shorter than I thought.'], ['tock', 'You’re exactly like your elbow.']);
  await c.wait(700);
  await c.say(['tick', 'You’re late.'], ['tock', 'You’re early.']);
  await c.wait(900);
  await c.say(['tick', '...No. Do you know, I think we’re both on time.']);
  await c.say(['', 'And the clock strikes five.']);
  const said: readonly (readonly [string, string])[] = [['tock', 'Thank you for the tea.'], ['tick', 'Was it all right? I never knew if it was still hot.'], ['tock', 'It was always hot. Every time.'], ['tick', '...You’re a terrible liar.'], ['tock', 'Same time tomorrow?']];
  for (const l of said) { c.noise('bell', 0.6, 0.9); c.shake(0.2); await c.wait(900); await c.say(l); }
  await c.wait(600);
  await c.say(['', 'That’s five. It’s all one bit of wood. When the one’s out, the other’s in.'], ['tick', 'It’s at the BACK. NEXT is. Right at the back, past everything. You’ll want the 5:04, it’s the only one that goes there.'], ['tick', 'It isn’t wicked. I’d want you to know that. It’s only ever been told the one thing.'], ['tick', 'And look after him. He’ll say he’s all right. He’ll be ever so slightly behind.']);
  await c.f.fadeOut('tick', 2200);
  c.set('tick');
  await c.wait(600);
  await c.say(['tock', '...He’d got a button missing. On his coat. I’d have liked to sew that on.']);
  await c.emote('cull', '...', 900);
  await c.say(['cull', 'I HAVE A PENCIL.'], ['tock', 'That’d be... yes. Next time. Thank you.']);
  c.t.flash(); c.f.wake(); c.noise('wind', 1, 0.7);
  await c.wait(1200);
  await c.say(['', 'It all starts to turn. Every wheel in the place. Outside, all at once, it’s snowing.'], ['', 'And a long way off, there’s a whistle.'], ['tock', 'That’s the 5:04! It’s... what time is it?'], ['', 'It’s six minutes past.'], ['tock', 'It’s LATE! Oh, that’s wonderful. Come ON!']);
  await c.in(); c.look();
  c.noise('clear');
  await c.got('The 5:04’s come in. It’s at the platform, up behind the clock.');
  c.tune('vault');
};

const train: Scene = async (c) => {
  if (!c.is('tick')) return c.say(['', 'PLATFORM 1. THE 5:04: DUE. (It’s been due for some time.)']);
  if (!c.is('trained')) await c.say(['rivet', 'It’s only been pencilled in.'], ['cull', 'IT WILL HOLD. THE LINES ARE CONFIDENT.'], ['tock', 'Whoever drew it never said where it goes. It just says TO: THE BACK.'], ['pip', 'bwee...']);
  if ((await c.pick('The 5:04 to THE BACK?', 'ALL ABOARD', 'NOT YET')) !== 0) return;
  c.set('trained'); c.noise('wind', 0.7, 0.8);
  await c.t.travel('back', 18.5, 82, 'n');
};

export const THREE: Chapter = {
  talk: { hetty, ollie, gus, brew, stood, tick: ticktop },
  things: {
    train, sign_train: (c) => c.say(['', 'TO THE PLATFORM. NO RUNNING. (NO ANYTHING, at the moment.)']),
    bench_a: (c) => c.say(['', 'There’s a newspaper on it. It’s all tomorrow’s news. It says: TO FOLLOW.']),
    clock: (c) => c.say(['', 'Two little doors, one either side. One of them’s got a very clean step.']),
    sign_works: (c) => c.say(['', 'STAFF ONLY. BOTH OF YOU.']),
    bench_works: async (c) => { await c.say(['', 'There’s a cup of tea on the bench. There’s a saucer on top, to keep it warm.'], ['', 'It’s stone cold.']); if (c.is('tock') && !c.is('tea')) { c.set('tea'); await c.out('s'); await c.say(['tock', '...He puts two sugars in. I don’t take sugar. I’ve never liked to say.']); await c.in(); } },
  },
  spots: [
    { map: 'junction', x0: 18, z0: 18.6, x1: 29, z1: 24, when: (f) => !f.tock, run: clock },
    { map: 'works', x0: 9, z0: 3, x1: 27, z1: 12, when: (f) => !f.tick, run: ticktop },
  ],
  enter: { junction: arrive, works: worksIn },
  chests: { c_junction: { bag: { flask: 2 }, bolts: 80 }, c_works1: { bag: { flask: 1, battery: 1 } }, c_works2: { bag: { fuse: 2 }, note: 3 }, c_works3: { bag: { battery: 2, flask: 1 }, bolts: 120 } },
  goals: [
    [(f) => !!f.ch3 && !f.junction, 'Back down to the HAULER, at the harbour. SOMEWHERE JUNCTION’s next.'],
    [(f) => !!f.junction && !f.tock, 'There’s a light on in the station clock.'],
    [(f) => !!f.tock && !f.tick, 'In at the foot of the clock, and up through the works to TICK.'],
    [(f) => !!f.tick && !f.back, 'The 5:04’s in. Up the steps, west of the clock, to the platform.'],
  ],
};
