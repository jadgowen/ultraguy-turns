// CHAPTER THREE: THE 5:04. It's due. It's always due.
import type { Line } from '../ui/ui';
import { bestow, join } from '../game/party';
import { chat, type Chapter, type Scene } from './cue';

const arrive: Scene = async (c) => {
  if (c.is('junction')) { if (c.is('tick')) c.tune('tender'); return; }
  c.set('junction');
  await c.card('CHAPTER THREE', 'THE 5:04');
  c.look(23.5, 18, 1.25);
  await c.t.light(1500);
  await c.wait(2300);
  c.look();
  await c.out('n');
  await c.say(
    ['rivet', 'Well, it’s somewhere.', 'worried'],
    ['', 'It’s snowing. It was snowing. It’s stopped, half way down. You can walk about in between it.'],
    ['cull', 'I HAVE COUNTED THE FLAKES. THEY ARE ALL DIFFERENT. SOMEBODY WENT TO A LOT OF TROUBLE.', 'glad'],
    ['rivet', 'Four minutes past five. That’s what it said on the church, at home. That’s when it all went.', 'worried'],
    ['pip', 'bwee!', 'shock'],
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
    ['tock', 'Sorry. Sorry! Sorry I’m late. Have I missed it? I’ve missed it, haven’t I.', 'worried', 'gasp'],
    ['rivet', 'Missed what?'],
    ['tock', 'Five. I do five past. Well. I do about six minutes past, if I’m honest. TICK comes out ON the hour, dead on, ever so smart, and then he goes in, and then I...', 'worried'],
    ['tock', '...Why’s everybody stood so still?', 'worried'],
  );
  await c.emote('cull', '...', 800);
  await c.say(
    ['cull', 'EVERYTHING STOPPED. ON TUESDAY.'],
    ['tock', 'Did it? Oh, no. I expect I was meant to and all. I’ll have been late for it.', 'worried'],
    ['', '(He has a think. Nothing happens. He carries on not having stopped.)'],
    ['rivet', 'A little man in a hat. Red coat. Always in a hurry. Gives out tickets.'],
    ['tock', 'That’s TICK! Is he all right? What’s he like?', 'shock', 'cheer'],
    ['rivet', 'You WORK with him.'],
    ['tock', 'We’ve never met. When he comes out, I go in. It’s all one bit of wood, you see, it swings. I’ve seen his elbow.'],
    ['tock', 'He leaves me a cup of tea. It’s always gone cold by the time I get there. It’s a lovely thought, though.', 'glad'],
  );
  await c.wait(500);
  await c.say(['rivet', 'He’s stopped the world, love.', 'sad'], ['tock', '...He wouldn’t. Not unless he thought it was the right time.', 'worried'], ['tock', 'He’s up at the top, in the works. I know the way. I’ll only slow you down, mind.', 'worried'], ['pip', 'bwee.', 'glad'], ['tock', 'Is that a yes?', 'glad']);
  c.f.leave('tockin'); c.set('tock'); join(c.g, 'tock'); c.noise('clear');
  await c.got('TOCK has joined the queue. Eventually.');
  await c.in();
};

const stopped = (id: string, still: string, after: readonly Line[][]): Scene => (c) => (c.is('tick') ? chat(id, after) : c.say(['', still]));
const hetty = stopped('hetty', 'HETTY’s got the whistle in her mouth, and her flag half up. You could hang a coat on her.', [[['hetty', 'The 5:04 to THE BACK! All aboard! It’s only drawn in PENCIL, so mind how you lean!', 'glad', 'cheer']], [['hetty', 'Thirty years I’ve had this whistle. That’s the first time I’ve got to the end of it.', 'glad']]]);
const ollie = stopped('ollie', 'OLLIE’s been told he can see the train. He’s right on his tiptoes.', [[['ollie', 'It’s got NO WHEELS ON THE OTHER SIDE! I LOOKED! It’s only got ONE SIDE! It’s the BEST TRAIN!', 'glad', 'cheer']]]);
const gus = stopped('gus', 'GUS is clearing the snow. There’s a shovelful in the air. It’s been in the air a while.', [[['gus', 'That snow landed right back where I got it from. I’m not even cross.', 'glad', 'laugh']]]);
const stood = stopped('stood', 'He’s looking at his watch. You can’t see his face. There’s only being late, and a hat.', [[['', 'He looks at his watch. He looks at the train. He lets out a breath he’s been holding since Tuesday.']]]);
const brew: Scene = async (c) => { if (c.is('tick')) await c.say(['brew', 'Tea, soup, or soup! It’s going like hot cakes. We haven’t got any hot cakes.', 'glad']); else if (!c.is('brew')) { c.set('brew'); await c.say(['brew', 'I was half way through nodding off. It must’ve thought I’d stopped already.', 'worried'], ['brew', 'Tea? It’s stayed hot. That’s the ONE thing I’ll say for it.', 'glad']); } else await c.say(['brew', 'What can I get you, my loves?', 'glad']); };

const worksIn: Scene = async (c) => {
  if (c.is('worksin')) return;
  c.set('worksin'); c.g.fire = { map: 'works', x: 17.5, z: 57 };
  await c.wait(400);
  await c.out('n');
  await c.say(
    ['rivet', 'Oh, now THAT’S a proper bit of work. Look at the teeth on that.', 'glad', 'up'],
    ['tock', 'It’s two hundred and twelve steps. I’ve been meaning to do something about the loose ones.', 'worried'],
    ['tock', 'Not the steps. The cogs. Some of them’ve got a bit... they bite.', 'worried'],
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
    await c.say(['tick', 'You’re early.', 'cross'], ['rivet', 'We’re what?'], ['tick', 'I’d got you down for quarter past. It doesn’t matter. I’m always ready. I’m always ready AGES before.']);
    await c.emote('tick', '...', 800);
    await c.say(
      ['tick', 'I’m not a bad man, you know. Everybody’ll be put back. In order. When it’s DONE.', 'worried'],
      ['cull', 'WHEN WHAT IS DONE?'],
      ['tick', 'NEXT. It’s been waiting since the first day. Nobody ever got to it. All it wants is its GO. So: everybody stops, and everybody goes one at a time, and it’ll come round to it. It’s only SUMS.'],
      ['rivet', 'And how many’s in front of it?'],
      ['tick', '...That’s the thing. There’s always one more.', 'sad'],
      ['tick', 'But it PROMISED. When it’s had its turn, everybody can come out TOGETHER. All at the same time. Do you know how long I’ve stood on that bit of wood, and gone out, and there’s nobody', 'sad'],
    );
    await c.wait(500);
    await c.say(['tock', '...TICK?', 'shock'], ['', '(He says it a bit late. TICK’s already turned round.)'], ['tick', 'It’s nearly five. I can’t stop. I can’t STOP, I’ve got it all wound up.', 'worried']);
    c.noise('bell', 0.5); c.t.flash(); await c.blast(17.5, 8, 1, 'ultraguy', 'rivet', 'cull', 'tock', 'pip');
  } else await c.say(['tick', 'You’re early AGAIN.', 'cross']);
  c.t.save();
  await c.fight(['tick'], 'clock', { boss: true, tune: 'boss', lines: { half: [['tock', 'TICK! It’s me! It’s TOCK!', 'glad', 'cheer'], ['tick', 'You’re not due yet! You’re never due when I’m', 'cross'], ['tock', 'I know! I came early!', 'glad', 'cheer']] } });
  c.f.put('ultraguy', 17.5, 10.6);
  c.tune(null);
  await c.out('n');
  await c.say(['tick', 'It’s run down. It’s all run down. I’ve nothing left to wind.', 'sad', 'slump']);
  await c.wait(500);
  c.tune('tender');
  await c.walk('tock', 17.5, 8.2, 1.6);
  await c.wait(900);
  await c.emote('tick', '!', 900);
  await c.say(['tick', 'You’re shorter than I thought.'], ['tock', 'You’re exactly like your elbow.', 'glad']);
  await c.wait(700);
  await c.say(['tick', 'You’re late.'], ['tock', 'You’re early.', 'glad']);
  await c.wait(900);
  await c.say(['tick', '...No. Do you know, I think we’re both on time.', 'glad']);
  c.wide(); c.look(17.5, 7, 0.5);
  await c.hug('tock', 'tick', 1800);
  await c.say(['', 'And the clock strikes five.']);
  const said: readonly Line[] = [['tock', 'Thank you for the tea.', 'glad'], ['tick', 'Was it all right? I never knew if it was still hot.', 'worried'], ['tock', 'It was always hot. Every time.', 'glad'], ['tick', '...You’re a terrible liar.', 'glad', 'laugh'], ['tock', 'Same time tomorrow?', 'glad']];
  for (const l of said) { c.noise('bell', 0.6, 0.9); c.shake(0.35); await c.wait(900); await c.say(l); }
  await c.wait(600);
  await c.say(['', 'That’s five. It’s all one bit of wood. When the one’s out, the other’s in.'], ['tick', 'It’s at the BACK. NEXT is. Right at the back, past everything. You’ll want the 5:04, it’s the only one that goes there.'], ['tick', 'It isn’t wicked. I’d want you to know that. It’s only ever been told the one thing.', 'sad'], ['tick', 'And look after him. He’ll say he’s all right. He’ll be ever so slightly behind.', 'sad']);
  await c.f.fadeOut('tick', 2200);
  c.set('tick');
  await c.wait(600);
  await c.say(['tock', '...He’d got a button missing. On his coat. I’d have liked to sew that on.', 'sad']);
  await c.emote('cull', '...', 900);
  await c.say(['cull', 'I HAVE A PENCIL.'], ['tock', 'That’d be... yes. Next time. Thank you.', 'glad']);
  c.wide(); c.t.flash(); c.f.wake(); c.noise('wind', 1, 0.7); c.shake(0.9); c.look(17.5, 9, 1.35); c.all('up', 'ultraguy', 'rivet', 'cull', 'tock', 'pip');
  await c.wait(1900);
  await c.say(['', 'It all starts to turn. Every wheel in the place. Outside, all at once, it’s snowing.'], ['', 'And a long way off, there’s a whistle.'], ['tock', 'That’s the 5:04! It’s... what time is it?', 'shock', 'gasp'], ['', 'It’s six minutes past.'], ['tock', 'It’s LATE! Oh, that’s wonderful. Come ON!', 'glad', 'cheer']);
  await c.in(); c.look();
  c.noise('clear');
  await c.got('The 5:04’s come in. It’s at the platform. (There’s a ladder down the outside of the clock: the little door, on the right. It’s a lot quicker than the stairs.)');
  c.tune('works');
};

/** There's one more in here. It was told to wait till it was time. */
const cuckoo: Scene = async (c) => {
  await c.walk('ultraguy', 13, 12.6, 3);
  c.look(13, 9.4, 0.9);
  await c.out('n');
  if (!c.is('cuckoomet')) {
    c.set('cuckoomet');
    await c.say(['cuckoo', 'IS IT TIME! IS IT TIME!'], ['tock', 'Not yet.'], ['cuckoo', 'IS IT TIME NOW! IS IT TIME NOW!']);
    await c.emote('tock', '...', 900);
    await c.say(['tock', 'It’s the CUCKOO. It only gets the one go an hour, and it’s got to be dead on. TICK told it, “You wait there till I say.”', 'glad', 'point'], ['tock', 'It’s ever so keen. It’s been five to five since Tuesday.', 'glad'], ['cuckoo', 'I’VE BEEN PRACTISING! I’VE BEEN PRACTISING! D’YOU WANT TO HEAR IT! D’YOU WANT TO HEAR IT!'], ['rivet', 'Go on, then, love. Quietly.'], ['', 'It’s not got a quietly.']);
  } else await c.say(['cuckoo', 'IT’S YOU! IT’S YOU! I’VE GOT BETTER! I’VE GOT BETTER!']);
  c.t.save();
  await c.fight(['cuckoo'], 'works', { boss: true, tune: 'boss', lines: { half: [['cuckoo', 'WHAT IF I MISS IT! WHAT IF IT’S TIME AND I MISS IT!'], ['tock', 'I miss it every day. It’s... you’d be surprised. It sort of waits for you.', 'worried']] } });
  c.set('cuckood'); c.tune('tender');
  await c.out('n');
  await c.say(['cuckoo', 'I came out.'], ['cuckoo', 'It wasn’t time. I came out, and it wasn’t time.'], ['tock', 'And what happened?'], ['cuckoo', '...Nothing. Nothing happened.'], ['tock', 'No. It doesn’t, much.']);
  await c.wait(700);
  await c.say(['cull', 'YOU HAVE ONLY SAID EACH OF THOSE ONCE.'], ['cuckoo', 'Have I?'], ['cuckoo', '...Can I say it now? Just because? It’s only a little one.'], ['rivet', 'We’d love that.', 'glad']);
  c.look(13, 8.6, 0.7); await c.wait(900);
  c.wide(); void c.hop('cuckoo', 1, 0.4);
  await c.say(['cuckoo', 'cuckoo.']);
  await c.wait(1400);
  await c.say(['pip', 'bwee.', 'glad'], ['tock', 'He says that’s the best one he’s ever heard. ...It says. Sorry. I’m a bit behind.', 'worried']);
  bestow(c.g, 'feather');
  await c.f.fadeOut('cuckoo', 900); await c.in(); c.look();
  await c.got('It’s gone off to see what’s outside. It’s left a BLUE FEATHER. Up at the top of the works, something’s unlocked.');
  c.tune('works');
};
const weightsIn: Scene = async (c) => {
  if (c.is('weightsin') || c.is('weights')) return;
  c.set('weightsin');
  await c.wait(300); await c.out('n');
  await c.say(['tock', 'These are the weights. They go down, and it all goes round. They ought to be hung up.'], ['rivet', 'Somebody’s had them off. Look, there’s his little gloves. He’s stopped it running on.'], ['tock', 'They go on the plates. You’ve got to push. You can’t pull, they’ve not got a handle. I did ask.', 'worried'], ['rivet', 'If we get one stuck, we’ll go out and come in again. I don’t know why that works. It always works.']);
  await c.in();
};
const weighed: Scene = async (c) => {
  await c.out('s');
  await c.say(['', 'Three clunks, and a long, slow sort of a breath. The whole place takes up the slack.'], ['rivet', 'That’s got some weight behind it now.', 'glad'], ['tock', 'I was going to say that. I was just about to.', 'worried']);
  await c.in();
};
const theirsIn: Scene = async (c) => {
  if (c.is('theirsin')) return;
  c.set('theirsin');
  await c.wait(300); await c.out('n');
  await c.say(['tock', 'This is ours.'], ['', 'It’s one room, with a chalk line down the middle. One side, you could eat your dinner off. The other side, somebody has.'], ['tock', 'I’ve never been in when he’s been in. That’s his half. I don’t go over the line. It’s only polite.', 'worried']);
  await c.emote('cull', '...', 800);
  await c.say(['cull', 'HIS HALF IS SMALLER.'], ['tock', 'Is it?', 'shock'], ['cull', 'I MEASURE THINGS. THE LINE HAS BEEN MOVED. FOUR TIMES. EACH TIME, YOU GOT A BIT MORE.'], ['tock', '...He never said.', 'sad']);
  await c.in();
};
const struck: Scene = async (c) => {
  c.noise('bell', 0.9); await c.wait(500); c.noise('bell', 0.75); await c.wait(700);
  await c.out('n');
  await c.say(['tock', 'Quarter past. Half past. Quarter to. And THEN the hour. ...I’ve been doing the hour first.', 'shock'], ['rivet', 'For how long?'], ['tock', 'How long’s the clock been up?', 'worried']);
  await c.in();
};
/** She's had a cake on her knee since Tuesday. */
const edie: Scene = async (c) => {
  if (!c.is('tick')) return c.say(['', 'She’s got a cake tin on her knee, and both hands on the lid. There’s a label: FOR WHEN HE GETS HERE.']);
  if (c.is('caked')) return chat('edie', [[['edie', 'You gave it him? What did he say? What’s he LIKE?', 'glad'], ...(c.g.party.some((m) => m.id === 'rivet') ? [['rivet', 'He’s lovely. He’s a bit sketchy.', 'glad', 'laugh'], ['edie', 'That’ll be my side.']] as const : [['', '(He holds a hand out, about so high. It wobbles a bit.)'], ['edie', 'That’ll be my side.']] as const)], [['edie', 'I’ve started another one. He’ll be hungry, when he’s finished.', 'glad']]]);
  if (c.is('cake')) return chat('edie1', [[['edie', 'You’ll know him. He’ll be the one stood nicely.', 'glad']], [['edie', 'It’s a coffee and walnut. I don’t know if he likes coffee and walnut. I don’t know if he likes ANYTHING. Isn’t that exciting?', 'glad']]]);
  await c.say(['edie', 'It’s come in! The 5:04! It’s come in, and he’s not got off it.', 'worried'], ['rivet', 'Who’s that, love?'], ['edie', 'My grandson. I’ve never met him. He’s only ever been mentioned.', 'sad'], ['edie', '“EDIE, AT THE STATION. (HAS A GRANDSON.)” It’s all I’ve got to go on. I thought, well, there’s only one train.', 'worried']);
  await c.emote('cull', '...', 1000);
  await c.say(['cull', 'IF HE HAS ONLY BEEN MENTIONED, HE WILL BE AT THE BACK. WITH THE OTHERS.'], ['edie', 'Are you going that way? Would you take him this? Only he’ll not have eaten.', 'worried']);
  c.set('cake');
  await c.got('Got A CAKE IN A TIN. It’s for somebody who hasn’t been drawn yet.');
};

const train: Scene = async (c) => {
  if (!c.is('tick')) return c.say(['', 'PLATFORM 1. THE 5:04: DUE. (It’s been due for some time.)']);
  if (!c.is('signal') && !c.is('back')) return c.say(['', 'THE 5:04. It’s in. It’s got its steam up. It’s not going anywhere.'], ['tock', 'The signal’s at red! Something’s on the line. It’ll be in THE SIDINGS, off the far end of the platform, on the left.', 'shock', 'point'], ['', '(It’s six minutes past, and getting later. TOCK’s delighted.)']);
  if (!c.is('trained')) await c.say(['rivet', 'It’s only been pencilled in. Somebody’s had a go with the crayons, mind.', undefined, 'point'], ['cull', 'IT WILL HOLD. THE LINES ARE CONFIDENT.'], ['tock', 'Whoever drew it never said where it goes. It just says TO: THE BACK.'], ['pip', 'bwee...', 'worried']);
  if ((await c.pick('The 5:04 to THE BACK?', 'ALL ABOARD', 'NOT YET')) !== 0) return;
  c.set('trained'); c.noise('wind', 0.7, 0.8);
  await c.t.travel('back', 18.5, 82, 'n');
};

export const THREE: Chapter = {
  talk: { hetty, ollie, gus, brew, stood, tick: ticktop, edie, cuckoo,
    cuckoo2: (c) => chat('cuckoo2', [[['cuckoo', 'cuckoo.'], ['cuckoo', 'It’s about ten to. I just fancied it.']], [['cuckoo', 'I’ve done nine today. One of them was at NIGHT.']]]),
    stood2: stopped('stood2', 'There’s another one in here, with half a scone. There’s only being late, and a hat, and jam.', [[['', 'He finishes the scone. He shuts his eyes. It was worth it.']]]),
    stood3: stopped('stood3', 'He’s got a paper up in front of him. It’s got two holes in it, to look through. He’s been looking at EDIE’s cake.', [[['', 'He folds up his paper. He gives EDIE his seat. She’s already got a seat. He gives her it anyway.']]]) },
  solved: { weights: weighed, quarters: struck },
  finds: {
    te_counter: { look: 'HELP YOURSELF, it says. PAY WHEN IT STARTS AGAIN. He puts some bolts in, and there turns out to be a bun.', bag: { bun: 2 }, again: 'HELP YOURSELF. He already did.' },
    te_urn: { look: 'The urn’s stopped just before the boil. It’s got a very determined look.', bag: { urn: 1 }, again: 'Nearly. Nearly.' },
    te_cakes: { look: 'Rock cakes. RIVET knocks on one, and it knocks back.' },
    te_table: { look: 'Somebody’s written on the cloth: HETTY ♥ THE 5:04. It’s been crossed out, and then it’s been written in again.' },
    te_table2: { look: 'Half a scone. There’s a fly over it, stopped. It’s been looking forward to that since Tuesday, too.' },
    te_jar: { look: 'TIPS. It’s mostly tips. ALWAYS CARRY A HANKY. DON’T EAT YELLOW SNOW. There’s some bolts under them.', bolts: 46, again: 'NEVER RUN FOR A TRAIN YOU DON’T LIKE.' },
    te_lost: { look: 'LOST PROPERTY. One hundred and six left gloves. And a pair of mittens, on a string, that somebody couldn’t lose if they tried.', gear: 'mitts', again: 'A hundred and six left gloves. There’s somebody out there with very cold hands. One of them.' },
    wa_fire: { look: 'The coal’s stopped, half way through glowing. CULL holds its hands out to it anyway. It’s seen people do that.' },
    wa_bench: { look: 'Scratched on the arm of the bench: “I WAITED HERE.” And under it, in lots of different hands: SO DID I. SO DID I. SO DID I.' },
    wa_cupboard: { look: 'Blankets, and a flask, and a notice: FOR ANYBODY WHO’S GOING TO BE A WHILE.', bag: { flask: 1, mint: 1 }, again: 'Blankets. They smell of railways.' },
    wa_clock: { look: 'Four minutes past five. TOCK gives it a little nod, like you would to somebody from work.' },
    wa_post: { look: 'The post for THE BACK. All of it. It’s never gone, there’s never been a train. It’s mostly birthday cards.', again: 'HAPPY FIRST BIRTHDAY. HAPPY FIRST BIRTHDAY. HAPPY FIRST BIRTHDAY.' },
    wa_plant: { look: 'It’s plastic. It’s still managed to look disappointed.' },
    th_dresser: { look: 'TICK’s side. Six shirts, ironed. Six collars. Six buttons in a dish, and a needle, and no thread.', bolts: 40, again: 'He’d run out of thread. He never said that either.' },
    th_table1: { look: 'A cup of tea, with a saucer on it. A note. TOCK: IT WAS HOT WHEN I LEFT. T.' },
    th_trunk: { look: 'It’s full of notes, all to TOCK, all folded in four. He never sent them. The top one says: DON’T WORRY ABOUT THE TIME.', gear: 'sugar', again: 'TOCK’s reading them. He’s on the third. He’s going to be a while.' },
    th_shelf: { look: 'BE PREPARED. BE EARLY. BE EARLIER. HOW TO MAKE FRIENDS (still in its wrapper).' },
    th_hearth: { look: 'Two mugs, on two hooks. One of them’s never been used. It says TOCK on it. “I didn’t like to,” says TOCK.' },
    th_cupboard: { look: 'TOCK’s side. It all comes out at once. There’s some very useful things at the bottom, under the kite.', bag: { battery: 1, fuse: 1, crisps: 1 }, again: 'He shoves it all back in and leans on it.' },
    th_table2: { look: 'A diary. MONDAY: LATE. TUESDAY: LATE. WEDNESDAY: DID TUESDAY AGAIN BY MISTAKE.' },
    th_sack: { look: 'Loose cogs. TOCK’s been picking them up off the stairs and giving them somewhere to sleep.', bolts: 30, again: 'They’re all asleep. One of them’s going round a bit.' },
    cu_a: { look: 'It’s a clock, in a clock. There’s a very small door in it. He doesn’t open that one, in case.' },
    cu_seed: { look: 'Birdseed. FOR AFTER, it says on it, in beak.', bag: { bun: 1, mint: 1 }, again: 'He’s left it plenty.' },
    cu_list: { look: 'Lines. CUCKOO. CUCKOO. CUCKO. CUCKOO. It’s marked its own work. Seven out of ten.' },
    cu_trunk: { look: 'Spare springs, for the CUCKOO’s spring. It gets through them, being keen.', bolts: 55, again: 'Boing.' },
  },
  keys: [{ when: (f) => !!f.cake && !f.caked, name: 'A CAKE IN A TIN', text: 'Coffee and walnut. FOR WHEN HE GETS HERE. It’s from EDIE, at the station, and it’s for her grandson. He’s only ever been mentioned.' }],
  things: {
    train, sign_train: (c) => c.say(['', 'TO THE PLATFORM. NO RUNNING. (NO ANYTHING, at the moment.)']),
    bench_a: (c) => c.say(['', 'There’s a newspaper on it. It’s all tomorrow’s news. It says: TO FOLLOW.']),
    clock: (c) => c.say(['', 'Two little doors, one either side. One of them’s got a very clean step.']),
    sign_weights: (c) => c.say(['', 'THE WEIGHTS. PLEASE LEAVE HANGING.']),
    sign_theirs: (c) => c.say(['', 'PRIVATE. (Under it, in different writing: SORRY.)']),
    sign_cuckoo: (c) => c.say(['', 'DO NOT DISTURB THE CUCKOO. IT DISTURBS.']),
    th_sign: (c) => c.say(['', 'TOCK. TO LET YOURSELF UP: it’s set in the floor, like a clock. The HOUR’s at the top. You start at QUARTER PAST, love, and you go round the way it goes, and you do the hour LAST. It’s only sums. T.']),
    sign_works: (c) => c.say(['', 'STAFF ONLY. BOTH OF YOU.']),
    bench_works: async (c) => { await c.say(['', 'There’s a cup of tea on the bench. There’s a saucer on top, to keep it warm.'], ['', 'It’s stone cold.']); if (c.g.party.some((m) => m.id === 'tock') && !c.is('tea')) { c.set('tea'); await c.out('s'); await c.say(['tock', '...He puts two sugars in. I don’t take sugar. I’ve never liked to say.', 'sad']); await c.in(); } },
  },
  spots: [
    { map: 'cuckoos', x0: 6, z0: 8, x1: 20, z1: 14.6, when: (f) => !f.cuckood, run: cuckoo },
    { map: 'junction', x0: 18, z0: 18.6, x1: 29, z1: 24, when: (f) => !f.tock, run: clock },
    { map: 'clock', x0: 9, z0: 3, x1: 27, z1: 12, when: (f) => !f.tick, run: ticktop },
  ],
  enter: { junction: arrive, works: worksIn, weights: weightsIn, theirs: theirsIn },
  chests: { c_weights: { bag: { flask: 1, fuse: 1 }, bolts: 60 }, c_junction: { bag: { flask: 2 }, bolts: 80 }, c_works1: { bag: { flask: 1, battery: 1 } }, c_works2: { bag: { fuse: 2 }, note: 3 }, c_works3: { bag: { battery: 2, flask: 1 }, bolts: 120 } },
  goals: [
    [(f) => !!f.ch3 && !f.junction, 'Back down to the HAULER, at the harbour. SOMEWHERE JUNCTION’s next.'],
    [(f) => !!f.junction && !f.tock, 'There’s a light on in the station clock.'],
    [(f) => !!f.tock && !f.weights, 'In at the foot of the clock, and ROUND THE BACK, along the line. In THE WORKS, the first gate’s down. It wants its WEIGHTS back on: there’s an arch, over to the right.'],
    [(f) => !!f.weights && !f.quarters, 'Up a floor. TICK and TOCK’s room’s through the arch, and there’s a clock in the floor of it. There’s a sign that says how it goes.'],
    [(f) => !!f.quarters && !f.cuckood, 'One more gate. Something keeps shouting, past the top of the stairs. TOCK says that’ll be the CUCKOO.'],
    [(f) => !!f.cuckood && !f.tick, 'Up the inside of the clock, all the way to the top. TICK. (There’s two levers, half way up. You’ll want them both.)'],
    [(f) => !!f.signal && !f.back, 'The 5:04’s in. Up the steps, west of the clock, to the platform.'],
  ],
};
