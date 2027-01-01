// CHAPTER EIGHT: NOW SERVING. Everybody takes a ticket. PIP likes pressing buttons.
import type { Line } from '../ui/ui';
import { join } from '../game/party';
import { chat, type Chapter, type Cue, type Scene } from './cue';
import { SEVEN } from './seven';
import { SIX, nextIs } from './six';

const overflowIn: Scene = async (c) => {
  if (c.is('overflow')) return;
  c.set('overflow');
  await c.card('CHAPTER EIGHT', 'NOW SERVING');
  await c.t.light(900);
  c.tune('muzak');
  await c.wait(400);
  await c.walk('ultraguy', 8, 20.6, 3);
  await c.out('n');
  c.add('n8', nextIs(c), 5.3, 21.7, 'n');
  await c.say(['', 'It’s a street. There’s a bakery. There’s a street lamp somebody’s hung a basket on. And there’s a rope all the way down the middle of it.'], ['dash', 'A hundred and forty floors— I could have RUN it— what is this—', 'shock', 'up']);
  c.add('tup', 'tuppence', 19, 21.6, 'w');
  await c.walk('tup', 11, 20.8, 4.4);
  await c.say(
    ['tuppence', 'Are you the end? You’re stood where the end goes.'], ['next', 'the end of what?'], ['tuppence', 'The QUEUE. This is the queue. You’re in it.', 'glad'],
    ['dash', 'There’s HOUSES—', 'shock'], ['tuppence', 'Well, it’s a long queue.', 'glad'],
  );
  await c.wait(500);
  await c.say(
    ['tuppence', 'I’m TUPPENCE. I was born in it. I’ve never been anywhere that ISN’T it. What’s it like, not being in a queue? Is it draughty?', 'glad'],
    ['pip', 'bwee!', 'glad'], ['tuppence', 'I KNEW it’d be draughty.', 'glad', 'cheer'],
  );
  await c.say(
    ['tuppence', 'If you want the HALL, it’s stuck. The doors stick, if nobody’s done ROLL CALL. You ring all the bells, in the order we’re stood. In the order we WERE stood. People have gone a bit… sideways.', 'worried', 'point'],
    ['next', 'who’s first?'], ['tuppence', 'I don’t KNOW, do I? I only know who’s in front of ME.', 'cross'],
  );
  await c.walk('tup', 19, 21.6, 4.4);
  c.gone('tup'); c.gone('n8');
  await c.in(); c.look();
};
const rollcall: Scene = async (c) => {
  c.noise('clear');
  c.look(22, 7, 0.95);
  await c.say(['', 'Five bells, one after the other. All down the street people put down their knitting, and their tea, and shuffle up. One place.'], ['ogden', 'HERE!', 'glad'], ['ida', 'Here, dear.', 'glad'], ['tuppence', 'HERE! HERE HERE HERE!', 'glad', 'cheer'], ['maude', 'Here.'], ['bert', 'Here. Same as ever. Behind her.', 'glad']);
  await c.say(['', 'And the doors open. They’ve got a mat, and everything.']);
  c.look();
};

/** Stood in the line, and a bit greyer each time you come by. */
const greyer = (c: Cue): void => { c.f.who('pip8')?.fx.uFlash.value.set(0.52, 0.55, 0.64, c.is('slip') ? 0.66 : c.is('stile') ? 0.36 : 0.12); };
const hallIn: Scene = async (c) => {
  if (c.is('four') && !c.is('late')) return late(c);
  if (c.is('serving')) return greyer(c);
  c.set('serving');
  await c.t.light(700);
  await c.walk('ultraguy', 16, 24.4, 3);
  await c.out('n');
  c.add('n8', nextIs(c), 14.6, 26, 'n');
  c.look(16, 9, 0.8);
  await c.wait(900);
  await c.serving('4', 2200);
  await c.say(['', 'There’s a queue in here as well. It’s a better class of queue. It’s very quiet. Nobody’s fidgeting.']);
  await c.say(['dash', 'Excuse me— sorry— is this the— excuse me—', 'worried'], ['', 'She taps one on the shoulder. It goes *tock*.']);
  c.look(16, 18, 0.85);
  await c.emote('dash', '!', 900);
  await c.say(
    ['dash', 'They’re STONE—', 'shock'], ['next', 'they’re not cross. look. they’re just waiting.'],
    ['', 'There’s one with a newspaper. There’s one halfway through a yawn. There’s moss on the bits that face up.'],
    ['next', 'i nearly did that. you go a bit heavy, first. then you think, i’ll just sit still for a minute.', 'worried'],
  );
  await c.wait(600);
  c.look(17.5, 22.5, 0.9);
  await c.say(['board', 'PLEASE TAKE A TICKET.'], ['', 'It’s from everywhere, that. It’s one of those voices. There’s a red machine by the rope, with a button on.'], ['pip', 'BWEE!!', 'shock']);
  c.gone('n8');
  await c.in(); c.look();
};
const take: Scene = async (c) => {
  if (c.is('took')) return c.say(['', c.is('boarded') ? 'TAKE ONE. The button’s gone in, and it’s not coming out. It knows what it did.' : 'ONE TICKET PER PARTY. It’s had one ticket. You’re a party.']);
  await c.walk('ultraguy', 16.3, 24.6, 3);
  await c.out('n');
  c.add('n8', nextIs(c), 14.4, 23.4, 'e');
  await c.say(['', 'TAKE ONE. ONE TICKET PER PARTY. DO NOT LET GO OF IT. DO NOT LEAVE THE LINE.'], ['dash', 'So whoever takes it’s got to STAND here— so we want to think about who— somebody patient— somebody who—', 'worried']);
  await c.walk('pip', 17.5, 24.2, 6);
  c.face('pip', 'n');
  await c.hop('pip', 1, 0.7); c.noise('select', 1.6); await c.wait(260); c.noise('bell', 1.4);
  await c.say(['', '*Click.*'], ['pip', 'bwee!', 'glad', 'cheer']);
  await c.wait(700);
  await c.say(['dash', '...PIP’s pressed it.', 'shock', 'point'], ['', 'PIP’s ever so pleased. PIP’s got a ticket. It’s got a 5 on.']);
  await c.emote('n8', '!', 900);
  await c.say(['next', 'five! and it’s on four! pip, you’re NEXT!', 'shock'], ['dash', 'We’ve not even been here five MINUTES— that’s the best luck anybody’s ever—', 'glad']);
  await c.say(['board', 'NUMBER FIVE IS FREE. IT HAS ONLY JUST COME UP.'], ['next', '...why has it?', 'worried']);
  c.look(19.6, 7.4, 0.85);
  await c.wait(1300);
  await c.say(['', 'There’s one stood right up by the window, closer than anybody. She’s got her coat done up, and her ticket held out ready. It’s got a 5 on.'], ['', 'It’s got moss on, as well.']);
  await c.wait(600);
  c.look();
  await c.say(
    ['dash', 'How long’s it BEEN on four—', 'worried'], ['board', 'NOW SERVING NUMBER FOUR.'], ['dash', 'Yes but how LONG—', 'worried'], ['board', 'NOW SERVING. NUMBER FOUR.'],
    ['', 'PIP looks at the ticket. PIP looks at the line. There’s a gap in it, just the right size. There’s always a gap.'],
  );
  await c.walk('pip', 12.5, 20.8, 2.4);
  c.face('pip', 'n');
  await c.say(['pip', 'bwee.', 'glad'], ['next', 'it says it doesn’t mind. it says it’s good at waiting.', 'glad'], ['next', '...it IS good at waiting. it waited in that wood for ages.', 'worried']);
  await c.walk('n8', 10.8, 21.4, 2.6);
  await c.say(['next', 'i’ll hold its hand. i know how you do it. you go and find who’s four.', 'glad']);
  await c.emote('ultraguy', '...', 1500);
  await c.say(['dash', 'We’ll be quick— I’m QUICK— it’s the only thing I’m—', 'worried'], ['pip', 'bwee!', 'glad']);
  c.set('took'); c.g.party = c.g.party.filter((m) => m.id !== 'pip');
  await c.got('PIP’s in the queue. PIP’s number 5.');
  await c.in(); c.gone('n8');
  await c.t.dark(500); c.t.go('serving', 15.5, 23.8, 'n'); greyer(c); c.t.light(600);
};

/** It's never been through itself. */
const stile: Scene = async (c) => {
  if (!c.is('took')) return c.say(['stile', 'Good morning! Tickets, please! Oh, you haven’t got one! That’s all right! It’s that machine, there! After you!', 'glad', 'cheer'], ['stile', 'I’ll be here! I’m bolted down!', 'glad']);
  c.look(26, 23.4, 0.9);
  await c.out('e');
  await c.say(
    ['stile', 'Good morning! Welcome to the BACK OFFICES! After you!', 'glad'], ['dash', 'Thanks— we just need to—', 'worried'], ['stile', 'No, no! After YOU!', 'glad'], ['dash', 'You’re in the WAY—', 'cross'],
    ['stile', 'I AM in the way! It’s what I’m for! Isn’t it LOVELY?', 'glad'],
  );
  await c.wait(500);
  await c.say(['stile', 'Only I can’t actually go round. It’s staff only, and you’re not staff. I’m ever so sorry. I’ve got to stay shut till somebody comes. They said they’d send somebody.', 'worried'], ['dash', 'When did they—'], ['stile', 'I was a gate, then.']);
  await c.emote('stile', '...', 1200);
  await c.say(
    ['stile', 'Can I ask you something? You’ve got ever such an outdoors sort of face. Is there one of us at a place called the OLD GATE? Big fella? Stone? He’s my uncle.', 'glad'],
    ['', 'ULTRAGUY nods. He does an impression. It’s mostly standing still.'], ['stile', 'That’s HIM! Is he well? Is he still SHUT?', 'glad', 'cheer'],
    ['', 'ULTRAGUY shakes his head. He opens his arms, as wide as they’ll go.'],
  );
  await c.emote('stile', '!', 1100);
  await c.say(['stile', '...He OPENED?', 'shock']);
  await c.wait(900);
  await c.say(['stile', 'I’ve let eleven thousand people through. I count them in. That’s one! That’s two! I’ve seen the backs of all their heads. And I’ve never once been through, myself. I don’t know what’s ON the other side.', 'glad']);
  c.noise('crumble', 1.7, 0.6); c.shake(0.3);
  await c.say(['', 'There’s a noise like four bolts coming undone.'], ['stile', 'Oh! They weren’t even done up! They were just RESTING there!', 'shock', 'cheer']);
  await c.walk('stile', 25.6, 24.6, 2);
  await c.say(['stile', 'After you. No, honestly. After you. Then ME!', 'glad']);
  c.set('stile'); join(c.g, 'stile'); c.gone('stile'); c.f.gather();
  c.noise('clear');
  await c.got('STILE’s come along. It’s got feet. It keeps looking at them.');
  await c.in(); c.look(); greyer(c);
};

const windowsIn: Scene = async (c) => {
  if (c.is('windows')) return;
  c.set('windows');
  await c.wait(400); await c.out('n');
  await c.say(
    ['stile', 'Oh, LOOK. It’s all my cousins!', 'shock', 'cheer'], ['dash', 'It’s a maze— it’s a maze made of TURNSTILES—', 'worried'],
    ['stile', 'They each go one way. There’s an arrow on the floor. You can’t go back through one, it’s no good asking, they’d be mortified. But if it’s painted, there’s a handle somewhere to match, and that turns them round!', 'glad'],
    ['stile', 'Nobody’s ever got stuck! Some people have been a while.', 'glad', 'point'], ['', '(WINDOW NINE’s at the very top, in the middle.)'],
  );
  await c.in();
};
const nine: Scene = async (c) => {
  await c.walk('ultraguy', 16.8, 5.9, 3);
  c.look(17, 4.4, 0.92);
  await c.out('n');
  if (!c.is('ninemet')) {
    c.set('ninemet');
    await c.say(['jobsworth', 'CLOSED.'], ['dash', 'You’re OPEN— I can see you— you’re sat there—', 'cross'], ['jobsworth', 'I am sat here, being closed.']);
    await c.say(['stile', 'We’re looking for number four! Good morning!', 'glad'], ['jobsworth', 'Enquiries about persons is a form nine. Form nines is window ten. Window ten wants a chitty. Chitties is me.'], ['dash', 'Then can we have a—', 'worried'], ['jobsworth', 'I’m closed.']);
    await c.wait(600);
    await c.say(['jobsworth', 'She said, “Mind my window, I’m just popping to lunch.” So I have minded it. It has been minded. There’s nobody can say what has happened at this window, because NOTHING HAS.'], ['', 'There’s a sandwich on the counter, in a bit of greaseproof. It’s got a name on. It isn’t his.'], ['jobsworth', 'Kindly step away from the glass.']);
  } else await c.say(['jobsworth', 'You again. Still closed.']);
  c.t.save();
  await c.fight(['jobsworth'], 'hall', { boss: true, tune: 'boss' });
  c.set('jobbed');
  c.tune('muzak');
  await c.out('n');
  await c.say(['jobsworth', '...I raised my voice.'], ['jobsworth', 'I’ve not raised my voice in this building in thirty-one years. It was rather nice.'], ['stile', 'It was LOVELY! It went right down the corridor!', 'glad']);
  await c.say(['', 'He opens a drawer. It’s full of slips. He doesn’t have to look. He’s only ever had the one enquiry he couldn’t answer.']);
  await c.say(['', 'NUMBER 4. CALLED. DID NOT COME FORWARD. TICKET FOUND ON FLOOR. *HANDED IN.*'], ['dash', 'Handed in— handed in WHERE— oh— OH— I know where that is—', 'shock'], ['dash', 'There’s a postbox in the hall— come ON—', 'glad', 'point']);
  c.set('slip');
  await c.got('Got A SLIP. It’s been stamped so many times it’s gone soft.');
  await c.say(['', 'As they go, he turns his sign round. He’s got to blow the dust off first. It says OPEN.'], ['jobsworth', '...Next?']);
  await c.in(); c.look();
};

/** The first thing that ever went out. */
const outgoing: Scene = async (c) => {
  await c.out('n');
  await c.say(['misslay', 'Hello, dear. No, he’s still there. I looked in at— oh. What’s that you’ve got?', 'shock']);
  await c.say(['', 'He gives her the slip. She puts her glasses down off her head, and reads it. Then she takes them off, and cleans them, and reads it again.']);
  await c.emote('misslay', '!', 1100);
  await c.say(
    ['misslay', 'Somebody’s come FOR something.', 'glad'], ['misslay', 'I’ve a form for that. I’ve never filled it in. I used to get it out and look at it. Hold on, I’ve got a special PEN.', 'glad'],
    ['', 'It takes her a while. She does it in her best writing. There’s a box that says ANY OTHER REMARKS, and she puts, *I am so pleased.*'],
    ['misslay', 'Here it is. One ticket. Number four. I remember it coming in. He brought it back himself.', 'sad'],
  );
  await c.wait(500);
  await c.say(
    ['dash', 'He what—', 'shock'], ['misslay', 'He’d found it on the floor, he said. It was his own. Nice polite fella. Sort of orange. A bit… you could see the lines. As if somebody’d done him in a hurry.', 'sad'],
    ['misslay', 'I said, don’t you want it, dear? And he said, no, you’re all right. I’ve had my turn. Somebody else might need it.'],
  );
  await c.emote('ultraguy', '...', 1600);
  await c.say(['misslay', 'Then he looked round, at all this. And he said it seemed a shame to keep everybody waiting.'], ['misslay', 'He had a scarf. Like yours. It hadn’t been coloured in.', 'sad']);
  c.set('four'); c.noise('clear');
  await c.got('Got TICKET NUMBER 4. It’s the first thing that’s ever gone OUT.');
  await c.say(['dash', 'Then that’s IT— we give it to the board— four’s been— and it’s PIP— come on come on come on—', 'glad'], ['stile', 'Thank you ever so much! Goodbye! After YOU!', 'glad', 'cheer']);
  await c.in();
};

/** Is it always like that? */
async function late(c: Cue): Promise<void> {
  await c.t.light(500);
  c.g.fire = { map: 'serving', x: c.at.x, z: c.at.z };
  c.f.gather();
  await c.walk('ultraguy', 15.8, 22.4, 6);
  await c.out('n');
  await c.say(['dash', 'Got it— we’ve got it— PIP— we’ve GOT it— told you I was—', 'glad', 'cheer']);
  c.look(13.4, 20.8, 0.78);
  c.tune(null);
  await c.wait(2200);
  await c.say(['next', 'it was talking to me. just now. just a minute ago.', 'sad']);
  await c.wait(900);
  await c.say(['next', 'it said bwee. and i said, i know. and then it didn’t say the other bit.', 'sad']);
  await c.emote('ultraguy', '...', 2000);
  await c.say(['', 'PIP’s stone. PIP’s looking up at the board, with the ticket held out ready. It’s even got the light right.']);
  await c.wait(800);
  c.tune('tender');
  c.wide(); c.act('ultraguy', 'slump');
  await c.say(['dash', 'I’m late.', 'shock', 'slump'], ['dash', 'I’ve never been late. I’ve been early for EVERYTHING. I didn’t know it was like this.', 'sad']);
  await c.wait(700);
  c.act('dash', 'sit');
  await c.say(['dash', 'Is it always like this?', 'sad', 'sit'], ['', 'ULTRAGUY nods. He knew a fella who could have told her all about it.'], ['stile', '...I counted it in. I said, that’s one.', 'sad']);
  await c.wait(900);
  c.look(15.6, 7, 0.86);
  await c.say(['board', 'NUMBER FOUR. THIS IS THE LAST CALL FOR NUMBER FOUR.'], ['dash', 'HERE— it’s here— we’ve got it— number four—', 'shock', 'cheer']);
  await c.wait(500);
  await c.say(['board', 'THAT IS A TICKET.'], ['board', 'THAT IS NOT A NUMBER FOUR. A NUMBER FOUR HAS SOMEBODY ON THE END OF IT.'], ['dash', 'He’s not— he didn’t—', 'sad'], ['board', 'THEN HE DID NOT COME FORWARD.']);
  await c.wait(1000);
  await c.serving('5', 2200);
  await c.say(['board', 'NUMBER FIVE, TO THE WINDOW. NUMBER FIVE WILL BE STRUCK OFF, IF NUMBER FIVE DOES NOT COME TO THE WINDOW.']);
  c.look(12.6, 20.6, 0.8);
  await c.say(['next', 'that’s pip. that’s PIP! it’s your turn! pip, you’re NOW!', 'shock']);
  await c.wait(1200);
  await c.say(
    ['next', 'it can’t walk.', 'worried'], ['next', 'can we walk it?'],
    ['stile', 'You can’t go under the ropes. I’m so sorry. It’s got to be all the way round. It doesn’t count, if you go under.', 'worried'], ['dash', 'Then we go ROUND—', 'cross'],
    ['', '(PUSH PIP to the window: right, and up, and back, and up. If you get it stuck, go out and come in again.)'],
  );
  c.set('late');
  await c.in(); c.look();
}
const came: Scene = async (c) => {
  c.noise('bell');
  c.f.gather();
  await c.walk('ultraguy', 16.8, 9.6, 3);
  c.look(15.6, 7, 0.9);
  await c.out('n');
  c.add('n8', nextIs(c), 13.8, 8.8, 'n'); c.gone('next8');
  await c.say(['board', 'NUMBER FIVE. STATE YOUR BUSINESS.']);
  await c.wait(1500);
  await c.say(['board', 'NUMBER FIVE.']);
  await c.wait(1500);
  await c.say(['next', '...bwee.', 'sad']);
  await c.wait(1100);
  await c.say(['board', 'THAT WAS NOT NUMBER FIVE.'], ['next', 'it’s what it would have said.', 'sad'], ['board', 'NUMBER FIVE DID NOT ANSWER. NUMBER FIVE IS STRUCK—']);
  c.shake(0.8); c.noise('deflect', 0.5);
  c.wide(); c.act('ultraguy', 'hug'); c.look(16, 7.6, 0.62);
  await c.say(['', 'ULTRAGUY’s put his hand in the shutter.'], ['board', 'TAKE YOUR HAND OUT OF THE SHUTTER.'], ['stile', 'He’s ever so sorry! He isn’t going to!', 'worried']);
  await c.say(['board', 'THEN I SHALL CALL ALL OF THEM. I SHALL CALL EVERY NUMBER THERE IS. AND THEN THERE WILL BE NOBODY LEFT WAITING, AND I CAN STOP.']);
  for (const n of ['6', '7', '8', '40', '900', '4,000']) { c.shake(0.5); await c.serving(n, 210); }
  await c.blast(15.6, 6.4, 1.3, 'ultraguy', 'dash', 'stile');
  await board(c);
};
const board: Scene = async (c) => {
  c.t.save();
  await c.fight(['board'], 'hall', { boss: true, tune: 'boss' });
  c.set('boarded');
  await c.t.dark(300); c.t.go('serving', 16.8, 9.6, 'n'); await c.t.light(700);
  c.tune('tender');
  c.look(15.6, 7, 0.9);
  await c.out('n');
  await c.serving('4', 1600);
  await c.say(['board', '...FOUR.'], ['dash', 'You’ve gone BACK—', 'shock'], ['board', 'I ALWAYS GO BACK. I SAID FIVE. DID YOU HEAR ME? I DID NOT LIKE IT.']);
  await c.wait(800);
  await c.say(
    ['board', 'HE HUNG ME UP HIMSELF. HE SAID, “START WITH THIS FELLA, HE’S A FRIEND OF MINE.” SO I SAID, NUMBER FOUR. I SAID IT AS NICELY AS I COULD. IT WAS MY FIRST ONE.'],
    ['board', 'AND HE CAME UP. HE CAME ALL THE WAY TO THE WINDOW. AND THEN HE LOOKED ROUND, AT EVERYBODY BEHIND HIM.'], ['board', 'HE SAID, “NO, YOU’RE ALL RIGHT. I’LL NOT KEEP THEM.” AND HE PUT HIS TICKET DOWN, AND WENT OUT THE BACK.'],
  );
  await c.wait(900);
  await c.say(['board', 'I THOUGHT, HE’LL BE BACK. I’LL JUST KEEP IT LIT.']);
  await c.emote('board', '...', 1500);
  await c.say(['next', 'if he came back. if he came to the window. would it be pip next?', 'worried'], ['board', 'FOUR. THEN FIVE. THAT IS HOW IT GOES. THAT IS THE ONLY THING I KNOW.'], ['next', 'and then would everybody stop being heavy?', 'worried'], ['board', 'THEY ARE NOT ANYTHING. THEY ARE ONLY WAITING. IT WOULD BE THEIR TURN.']);
  await c.wait(600);
  await c.say(
    ['dash', 'PIP’s letter— I’ve got it HERE— it’s never been opened— so that’s not FINISHED— that’s two of them not finished—', 'worried'], ['dash', 'So we go and GET him— where’d he go— out the back WHERE—', 'cross'],
    ['board', 'THE FAR END. IT IS THE LIFT IN THE CORNER. HE HAS NEVER ONCE COME UP IN IT.'],
  );
  await c.say(['next', 'i’m going to stop here.'], ['next', 'you can’t do it by yourself. nobody tells you that. it goes much slower if there’s two of you.', 'sad']);
  await c.wait(700);
  await c.say(['next', 'i’ll tell it what’s happening. nothing’s happening. i’ll tell it that.'], ['board', '...I COULD SAY THE NUMBER, NOW AND THEN. QUIETLY.'], ['next', 'it’d like that.', 'glad']);
  await c.emote('ultraguy', '...', 1500);
  await c.say(['', 'He gets a bun out, and puts it down by PIP’s foot. For after.'], ['stile', 'I’m not going to say “after you”.', 'sad'], ['stile', 'I’m going to say, “back in a minute”. And then we’ve GOT to be.', 'cross']);
  await c.got('The board’s holding at 4. So’s everybody.');
  await c.in(); c.look();
  c.tune('muzak');
};

/** She's not going to like it. */
const toldpip: Scene = async (c) => {
  c.set('toldpip');
  await c.say(['rivet', 'Where’s PIP?', 'worried']);
  await c.emote('ultraguy', '...', 1400);
  await c.say(['dash', 'PIP took a ticket— and we were— I was—', 'worried'], ['rivet', '...Stone.', 'sad'], ['rivet', 'I made that a tea cosy.', 'sad'], ['', 'The beam creaks. She doesn’t give it a look, this time. She gives it a shove, and it goes up four inches, and stops there.'], ['stile', 'Hello! I’m STILE! I’m ever so sorry to meet you like this!', 'worried'], ['rivet', 'Hello, love. You look after him. He won’t say if his feet hurt.', 'glad'], ['rivet', 'And when you find this GUY, you tell him from me he’s got a queue.', 'cross']);
};

const talkTo = (id: string, clue: readonly Line[], ...after: (readonly Line[])[]): Scene => (c) => (c.is('rollcall') ? chat(id, after) : c.say(...clue));
export const EIGHT: Chapter = {
  talk: {
    ogden: talkTo('ogden', [['ogden', 'OGDEN. Forty thousand, one hundred and twelve. There’s nobody in front of ME but the door.'], ['ogden', 'I’ve not gone in. It’s stuck. Somebody wants to ring my bell. I’m not ringing my own bell. It’d look pushy.', 'worried']],
      [['ogden', 'It’s open, then. I’ll go in directly. I’ll just finish my tea.', 'glad'], ['', '(He hasn’t got a tea.)']], [['ogden', 'My brother went in there. He said, “It’s only a formality.” I can see the back of his head, from here. He’s keeping ever so still.', 'sad']]),
    ida: talkTo('ida', [['ida', 'I’m IDA. I could draw you the back of OGDEN’s hat from memory. I HAVE drawn it. It won second prize.', 'glad'], ['ida', 'I’ve let the little one in behind me. She couldn’t see, further back.', 'glad']],
      [['ida', 'You make your own fun, in a queue. We’d a choir. It was only the one song, and we never got to our bit.', 'glad']], [['ida', 'I had a ticket, once. I looked at it every day till I couldn’t tell what it said. It was a nine. Or it was a six, and I’d been holding it like that.', 'worried']]),
    tuppence: talkTo('tuppence', [['tuppence', 'I’m after IDA. She’s ever so warm. And then it’s MUM, and she does my hair.', 'glad'], ['tuppence', 'Every bell’s painted the same as somebody’s coat. I did that. I did it so I could reach.', 'glad']],
      [['tuppence', 'When I get to the front I’m going to say, “One, please.” And they’ll say one WHAT. And I’ll say, SURPRISE me.', 'glad']], [['tuppence', 'Does your PIP want a go on my hoop? When it’s finished? I don’t mind waiting.', 'glad'], ['', '(She doesn’t, either.)']]),
    maude: talkTo('maude', [['maude', 'MAUDE. I’m behind our TUPPENCE, so I can see what she’s up to.'], ['maude', 'And himself’s behind me. Where else would he be?', 'glad']],
      [['maude', 'Forty years I’d had this fella breathing on my neck. And one day I turned round, to say something about it.', 'cross'], ['maude', '...Well. There’s a house, now.', 'glad']], [['maude', 'I’m knitting a scarf. It was going to be for the front of the queue. It’s got as far as the bakery.', 'glad']]),
    bert: talkTo('bert', [['bert', 'BERT. I’m last, of us lot. I’m behind MAUDE. She’d a green scarf on. I thought, that’s a nice back of a head.', 'glad'], ['bert', 'Best queue I was ever in.', 'glad']],
      [['bert', 'People say, don’t you mind it, all that time? And I say, all what time?', 'glad']], [['bert', 'She turned round, you know. You’re not supposed to turn round. I said, “It’s that way,” and she said, “I know which way it is.”', 'glad']]),
    des: () => chat('des', [[['des', 'Teas! Hot teas! I’m not IN the queue, me, I’m a van. Everybody forgets you can just be a van.', 'glad']], [['des', 'I started out delivering one bacon roll, to a lady at the front. It’s in the hot box. It’s got her name on.'], ['', '(MRS FENN, it says.)']]]),
    fern: (c) => (c.is('boarded') ? chat('fern2', [[['fern', 'You’ve got it to go BACK to four? On purpose? ...No, no. I think I see.', 'shock'], ['fern', 'I’ll do that little one of yours a room. For when. It can have the one with the button by the bed.', 'glad']]]) : chat('fern', [[['fern', 'THE LONG WAIT. Rooms by the night, or by the number. You go up, dear, have a lie down. I’ll knock if anything moves.'], ['fern', '...I’ve never had to knock.', 'sad']], [['fern', 'They go in, and they’re ever so excited, and they sit down. That’s what does it. It’s the sitting down.', 'sad']]])),
    board: (c) => (c.is('boarded') ? chat('board2', [[['board', 'NOW SERVING NUMBER FOUR.'], ['board', '(NUMBER FIVE IS DOING VERY WELL.)']], [['board', 'I HAVE BEEN PRACTISING. “SIX.” “SEVEN.” I SAY THEM IN THE NIGHT, WHEN IT DOESN’T COUNT.']]])
      : c.is('came') ? came(c) : c.is('late') ? c.say(['board', 'NUMBER FIVE. TO THE WINDOW.'], ['', '(PIP can’t come by itself. It wants pushing, round the ropes, onto the yellow mark.)'])
        : chat('board', [[['board', 'NOW SERVING NUMBER FOUR.'], ['', 'It’s kept that 4 ever so clean.']], [['board', 'IF YOU ARE NUMBER FOUR, COME TO THE WINDOW. IF YOU ARE NOT NUMBER FOUR, IT WILL NOT BE LONG.'], ['', '(There’s moss on the bit where it says IT WILL NOT BE LONG.)']]])),
    stile,
    pip8: (c) => (c.is('slip') ? c.say(['pip', 'bw...', 'sad'], ['next', 'it’s just having a rest between the letters. you’d better go, though. you’d better go NOW.', 'worried'], ['', '(The postbox. LOST PROPERTY.)']) : c.is('stile') ? c.say(['pip', 'bwee... ee.', 'sad'], ['', 'It’s gone a funny colour. It’s cold, when you pat it. It’s still pleased about the ticket.']) : c.say(['pip', 'bwee!', 'glad'], ['', '(It shows him the ticket again. 5.)'])),
    next8: (c) => (c.is('boarded') ? chat('next8c', [[['next', 'i told it about the ducks. i did all the voices. there’s only one voice. it’s quack.', 'glad']], [['next', 'nothing’s happened yet. i’ve told it.'], ['next', 'go on. we’re fine. we’re waiting for YOU, that’s much better than just waiting.', 'glad']]])
      : c.is('late') ? c.say(['next', 'one place at a time. that’s how you do it. i’ll shout if it’s crooked.']) : chat('next8', [[['next', 'we’re playing i spy. it’s all b for bwee.', 'glad']], [['next', 'its hand’s gone heavy. it’s all right. mine did.', 'sad']]])),
    jobsworth: (c) => (c.is('jobbed') ? chat('jobsworth', [[['jobsworth', 'I’ve had a customer. He wanted window ten. I said, “It’s just there.” I didn’t even make him fill anything in.']], [['jobsworth', 'I ate the sandwich. I thought, she’d want me to.'], ['jobsworth', 'It was cheese.']]]) : nine(c)),
    misslay: (c) => (c.is('slip') && !c.is('four') ? outgoing(c) : SEVEN.talk.misslay(c)),
    rivet6: (c) => (c.is('boarded') && c.is('toldrivet') && !c.is('toldpip') ? toldpip(c) : SIX.talk.rivet6(c)),
  },
  things: {
    lift: (c) => (c.is('eight') ? c.t.travel('overflow', 8, 22.4, 'n') : SEVEN.things!.lift(c)),
    lift8: async (c) => { if ((await c.pick('The lift. It’s still here. It’s too tired to go anywhere else.', 'DOWN TO LOST PROPERTY', 'NOT JUST YET')) === 0) await c.t.travel('count', 19.5, 4, 's'); },
    door_hall: (c) => c.say(['', c.is('rollcall') ? 'NOW SERVING. After you.' : 'NOW SERVING. The doors are stuck. It says: IN THE EVENT OF DOORS, PLEASE HOLD ROLL CALL.']),
    sign_roll: (c) => c.say(['', 'ROLL CALL. RING EVERYBODY’S BELL ONCE, FRONT OF THE QUEUE FIRST. IF YOU ARE NOT SURE WHO IS BEHIND WHO: ASK THEM. THEY WILL TELL YOU. YOU WILL NOT BE ABLE TO STOP THEM.'], ['', '(Underneath, in crayon: *the bells are the same coler as there coats. T.*)']),
    sign_serving: (c) => c.say(['', 'ONE TICKET PER PARTY. PLEASE WAIT UNTIL YOUR NUMBER IS CALLED. DO NOT GO UNDER THE ROPES. DO NOT SIT DOWN. (Somebody’s added that last one by hand.)']),
    sign_windows: (c) => c.say(['', 'ONE WAY. FOLLOW THE ARROW. PAINTED TURNSTILES ARE TURNED ROUND BY THE HANDLE THAT MATCHES. RED DOES RED. BLUE DOES BLUE. NOBODY DOES GREY.']),
    takeone: take, box_serving: SIX.things!.box_lost,
    farend: (c) => c.say(['', 'A lift. THE FAR END. There’s dust on the button. PLEASE WAIT UNTIL YOUR NUMBER IS CALLED.']),
    sv_fenn: (c) => c.say(['', 'MRS FENN. She was number five. She’s got her coat done up, and her bag on her arm. She’s been one away for longer than anybody.'], ['', '(There’s a card in her pocket. DES’S TEAS. ONE BACON ROLL, TO COME.)']),
    sv_waltz: (c) => c.say(['', 'There’s two of them, here, face to face. They must’ve got talking. One of them’s got a foot out. You can nearly hear the music.']),
    sv_joke: (c) => c.say(['', 'He’s got one finger up. He’s got to the bit just before the end of the joke.'], ['', 'ULTRAGUY waits for a second. In case.']),
    sv_miles: (c) => c.say(['', 'He’s looking at his watch. The watch is stone as well. It’s right twice a day.']),
    sv_book: (c) => c.say(['', 'Last page. She’s got her thumb in the last page, and she’s looking up, because she thought she heard her number.']),
    sv_yawn: (c) => c.say(['', 'It’s the middle of a yawn.'], ['', '...ULTRAGUY yawns. He can’t help it. He’d better not stand here.']),
  },
  solved: { rollcall, came },
  enter: { overflow: overflowIn, serving: hallIn, windows: windowsIn },
  spots: [
    { map: 'windows', x0: 13, z0: 2, x1: 21, z1: 7, when: (f) => !f.jobbed, run: nine },
    // (If it was shut and opened again halfway through)
    { map: 'serving', x0: 0, z0: 0, x1: 40, z1: 40, when: (f) => !!f.four && !f.late, run: late },
    // Lost to it, and come back
    { map: 'serving', x0: 12, z0: 5, x1: 20, z1: 10, when: (f) => !!f.came && !f.boarded, run: async (c) => { await c.say(['board', 'NUMBER FIVE DID NOT ANSWER. I SHALL BEGIN AGAIN.']); await board(c); } },
  ],
  chests: { c_overflow: { gear: 'cushion', bolts: 240 }, c_serving: { bag: { flask: 3, battery: 1, fuse: 1 }, bolts: 280 }, c_windows1: { bag: { flask: 2, mint: 2 }, bolts: 200 }, c_windows2: { gear: 'ticketroll' }, c_windows3: { bag: { battery: 1 }, bolts: 220, note: 9 } },
  finds: {
    ov_marrow: { look: 'It’s a marrow. It’s got a number on. It’s forty thousand and something. It’s in the queue.', bolts: 90, again: 'It’s moved up one.' },
    ov_bench: { look: 'IN MEMORY OF MY PLACE IN THE QUEUE. I ONLY WENT TO GET A SANDWICH.', bag: { bun: 2 }, again: 'He has a sit down. Only a quick one. He’s seen what happens.' },
    ov_pot: { look: 'Somebody’s been watering this for three generations. It’s a stick.', bolts: 80, again: 'It’s a very well looked after stick.' },
    ov_canes: { look: 'Beans, in a line. They’ve been told to grow one at a time.', bag: { orange: 2 }, again: 'The one at the front’s taking its time about it.' },
    ov_barrel: { look: 'A rain barrel. There’s a boat in it, made of a ticket.', bag: { mint: 1 }, again: 'It’s going round and round. It looks happy enough.' },
    ov_plant: { look: 'There’s a note on it. PLEASE DO NOT WATER, I AM DOING IT, SIGNED, EVERYBODY.', again: 'It’s drowning, politely.' },
    bt_hearth: { look: 'Two chairs, one behind the other. They tried them side by side, once. It felt forward.', again: 'It’s a lovely fire. You can only see it from the front chair. They take turns.' },
    bt_dresser: { look: 'Forty mugs. They’re all in a line.', bag: { urn: 1 }, again: 'He puts one back out of line. He can’t stand it. He puts it straight.' },
    bt_shelf: { look: 'TUPPENCE’s height, up the side of the shelf. Next to every mark it says how far along they were.', bolts: 110, again: 'She’s grown a foot. They’ve moved four.' },
    bt_table: { look: 'It’s laid for three. And one more, at the end, in case somebody lets somebody in.', bag: { bun: 1 }, again: 'He straightens the spare fork.' },
    bt_trunk: { look: 'A packed case. FOR WHEN WE GET THERE. It’s got a bucket and spade in it.', bag: { fuse: 1 }, again: 'TUPPENCE has drawn the sea on the lid. It’s got a queue for it.' },
    bt_jar: { look: 'A jar of tickets. They’re all sixes. Or they’re all nines.', again: 'He turns the jar over. It doesn’t help.' },
    lw_counter: { look: 'The guest book. Everybody’s put how long they’re staying. Everybody’s put “ONLY THE ONE NIGHT.”', bolts: 100, again: 'Some of them have put it four hundred times.' },
    lw_cupboard: { look: 'Clean towels. The top ones say WELCOME. The bottom ones say WELCOME BACK. They’ve never been used.', bag: { mint: 1 }, again: 'He pats the bottom ones.' },
    lw_shelf: { look: 'HOW TO WAIT, volumes one to nine. Volume ten’s on order.', bolts: 90, again: 'He reads the end of volume nine. “...to be continued.”' },
    lw_clock: { look: 'Somebody’s stuck a bit of paper over the face. DON’T LOOK AT IT, YOU’LL ONLY MAKE IT WORSE.', again: 'He looks at it. He’s only made it worse.' },
    lw_table: { look: 'A jigsaw of a queue. All the bits are the same bit.', bag: { battery: 1 }, again: 'He finds one that goes. No, he doesn’t.' },
    lw_table2: { look: 'Noughts and crosses. It’s nought’s go. It’s been nought’s go for years.', again: 'He puts a nought in. Well, somebody had to.' },
    lw_tuba: { look: 'LEFT BY A GUEST. He’d got a concert, after.', bolts: 120, again: 'He gives it a blow. Somebody upstairs shouts “IS IT ME?”' },
    lw_pot: { look: 'An umbrella stand, with one umbrella. It’s stone. It must have been holding on to somebody.', again: 'It’s still got its tag on. FOUND.' },
    sv_counter: { look: 'Leaflets. SO YOU’VE TURNED TO STONE.', bag: { mint: 1 }, again: '“Page one. Do not panic. You can’t.”' },
    sv_counter2: { look: 'A pen on a chain. The chain goes into the wall. The wall’s got more pens in it.', bolts: 130, again: 'He gives it a tug. Something gives it a tug back.' },
    sv_plant: { look: 'It’s plastic. It’s had a very quiet life.', again: 'It’s got one real leaf. It’s trying to keep it to itself.' },
    sv_bench: { look: 'There’s a shine on it. That’s how you can tell there used to be people who got up again.', bag: { bun: 1 }, again: 'He doesn’t sit down.' },
    wn_files: { look: 'Forms. Form one’s a request for form two. He follows it all the way along. Form nine hundred’s a request for form one.', bag: { fuse: 1 }, again: 'He files himself, under U. Then he gets out again.' },
    wn_pot: { look: 'It’s for umbrellas. There’s a note in it. BACK IN FIVE MINUTES. It’s in a lot of different handwriting.', bolts: 120, again: 'Everybody’s signed it.' },
    wn_forms: { look: 'NAME. ADDRESS. REASON FOR WAITING. Somebody’s filled in the last one. It says “In case.”', bolts: 100, again: 'He thinks that’s a very good reason.' },
    wn_phone: { look: 'YOUR CALL IS IMPORTANT TO US, it says. It says it as if it’s only just thought of it.', bag: { flask: 1 }, again: '“You are number,” it says, and then it goes off to look.' },
    wn_jar: { look: 'It’s a jar of full stops. For when it’s FINAL.', bag: { battery: 1 }, again: 'He takes one, in case. It’s very heavy, for what it is.' },
    wn_crate: { look: 'RED TAPE, 1 GROSS. DO NOT CUT. There’s a pair of scissors in with it, looking tempted.', bolts: 110, again: 'He doesn’t. He thinks about it.' },
    wn_sack: { look: 'Suggestions. SUGGESTION: BE QUICKER. SUGGESTION: CHAIRS. SUGGESTION: *NOT* CHAIRS.', bag: { orange: 2 }, again: 'SUGGESTION: SAY SORRY. That one’s been read a lot.' },
  },
  keys: [
    { when: (f) => !!f.slip && !f.four, name: 'A SLIP', text: 'NUMBER 4. CALLED. DID NOT COME FORWARD. TICKET FOUND ON FLOOR. HANDED IN.' },
    { when: (f) => !!f.four && !f.again, name: 'TICKET NUMBER 4', text: 'It’s got a thumbprint on it, in orange. He’d held on to it for a good while before he put it down.' },
  ],
  goals: [
    [(f) => !!f.overflow && !f.rollcall, 'The TICKET HALL’s doors are stuck. Ring the five bells in the order people are in the queue. They all know who’s in front of them. A bell’s painted like its owner’s coat.'],
    [(f) => !!f.rollcall && !f.serving, 'The doors are open, at the top of the street. The TICKET HALL’s just the other side of THE MIDDLE OF THE QUEUE.'],
    [(f) => !!f.serving && !f.took, 'You’ve got to take a ticket. It’s the red machine, by the rope.'],
    [(f) => !!f.took && !f.stile, 'PIP’s number 5. It’s been on 4 for years. Somebody in the BACK OFFICES must know who 4 is: there’s a turnstile in the way, over on the right.'],
    [(f) => !!f.stile && !f.slip, 'Past STILE, through THE BACK OFFICES, and up THE BACK STAIRS. WINDOW NINE’s at the top of WINDOWS 1 TO 999, in the middle. Turnstiles only go the way of the arrow. A handle turns round all the ones it’s painted to match.'],
    [(f) => !!f.slip && !f.four, 'Number 4’s ticket was HANDED IN. That’s LOST PROPERTY. There’s a POSTBOX in the TICKET HALL. Be quick. PIP’s gone a funny colour.'],
    [(f) => !!f.four && !f.late, 'You’ve got TICKET NUMBER 4! Back to the TICKET HALL. Run!'],
    [(f) => !!f.late && !f.came, 'PIP’s been called. Push it to the window, round the ends of the ropes, and onto the yellow mark. (If it’s stuck, go out and come in.)'],
    [(f) => !!f.came && !f.boarded, 'THE BOARD’s going to call everybody. It wants stopping.'],
  ],
};
