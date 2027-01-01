// CHAPTER NINE: THE FAR END. The back of an envelope, and the fella who was on it.
import { held } from '../game/puzzles';
import { bestow, join, rest } from '../game/party';
import { chat, type Chapter, type Cue, type Scene } from './cue';
import { EIGHT } from './eight';
import { SEVEN } from './seven';
import { rolled } from './last';
import { nextIs } from './six';

const farendIn: Scene = async (c) => {
  if (c.is('farend')) return;
  c.set('farend');
  await c.card('CHAPTER NINE', 'THE FAR END');
  await c.t.light(900);
  c.tune('farend');
  await c.walk('ultraguy', 11.4, 35, 2.6);
  await c.out('n');
  await c.say(['', 'The lift goes ting. The doors open. After that, there isn’t any more lift, or any more building. It just stops, a bit wonkily, where somebody’s pencil did.']);
  await c.say(['dash', 'It’s— it’s brown— why’s it CRACKLING—', 'worried'], ['stile', 'It’s got WRITING on it! Somebody’s written on the ground!', 'shock', 'point']);
  c.look(31, 27.6, 0.72);
  await c.wait(2300);
  await c.say(['', 'There’s four long lines. You’d have to be a lot further up to read them. They’re backwards, as well. They’ve come through from the other side.']);
  c.look(35, 8, 0.8);
  await c.wait(2600);
  await c.say(['', 'And there’s a stamp.']);
  c.look();
  await c.wait(500);
  await c.say(['dash', 'I know what this is— I’ve carried ten thousand of these—'], ['dash', 'It’s an ENVELOPE. We’re on the back of the ENVELOPE.', 'shock']);
  await c.emote('ultraguy', '...', 1500);
  await c.say(['', '(He’s seen it before. There was a white shape in the middle, where somebody wasn’t.)'], ['stile', 'It’s not very BIG, is it? For somewhere to live?', 'worried']);
  await c.in(); c.look();
};

/** They've each been waiting for the other one. */
const oxo: Scene = async (c) => {
  c.tune(null);
  c.look(11.5, 20.6, 0.8);
  c.noise('perfect');
  await c.say(['nought', 'Oh!', 'shock'], ['cross', 'Oh!', 'shock'], ['nought', '...That’s three.', 'glad'], ['cross', 'That’s a line, that is. That’s you WON.', 'glad', 'cheer']);
  await c.emote('nought', '!', 900);
  await c.say(['nought', 'I thought it was YOUR go.', 'worried'], ['cross', 'I thought it was YOUR go! I’ve been stood here being POLITE!', 'cross']);
  await c.wait(700);
  await c.say(['nought', 'So that’s it, then. That’s the game.'], ['cross', 'Good game.', 'glad'], ['nought', 'Good game.', 'glad']);
  await c.wait(1200);
  await c.say(['cross', '...Best of three?']);
  await c.emote('nought', '?', 1000);
  await c.say(['nought', 'Can you do that? Can you have ANOTHER one?', 'shock'], ['cross', 'I don’t see who’d stop us.', 'glad'], ['', 'They both look at ULTRAGUY, in case it’s him.'], ['nought', 'ME first.', 'glad'], ['cross', 'You went first LAST time!', 'cross'], ['', '(They’re ever so happy.)']);
  c.tune('farend');
};

/** Told to stay. */
const seal: Scene = async (c) => {
  await c.walk('ultraguy', 23, 8.4, 3);
  c.look(23, 5.6, 0.92);
  await c.out('n');
  if (!c.is('sealmet')) {
    c.set('sealmet');
    await c.say(['', 'It’s where the flap’s stuck down. There’s a seal on it.'], ['dash', 'That’s a SEAL— that’s an actual—', 'shock'], ['seal', 'arf.']);
    await c.say(['stile', 'Good morning! We’d like to go through, please!', 'glad', 'cheer'], ['seal', 'arf.'], ['', 'It doesn’t budge. It’s got a note tied on. It’s a very old note.'], ['', '“STAY. THERE’S A GOOD BOY. BACK IN A MINUTE. -C”']);
    await c.wait(800);
    await c.say(['dash', 'How long’s it been STAYING—', 'worried'], ['', 'There’s a bowl. It’s been licked so clean you can see the sky in it.'], ['', 'It’s not cross. It wags the whole back half of itself. It’s only that it’s ever such a good boy.'], ['seal', 'ARF.']);
  } else await c.say(['seal', 'arf.'], ['', '(It’s still staying.)']);
  c.t.save();
  await c.fight(['seal'], 'paper', { boss: true, tune: 'boss', rescue: ['rivet'], lines: { join: [
    ['', 'There’s a noise like an old van coming through a post office. Backwards.'], ['rivet', 'ROOM FOR A LITTLE ONE?', 'glad', 'cheer'], ['rivet', 'Took me a while to find reverse. Who’s this, then? Who’s a big lad?', 'glad'],
  ] } });
  c.set('rivetback', 'sealed');
  await c.t.dark(300); c.t.go('farend', 23, 8.4, 'n'); await c.t.light(700);
  c.tune('farend');
  c.gone('seal2'); c.add('sl', 'seal', 23, 4.2, 's');
  c.look(23, 4.8, 1.1);
  await c.out('n');
  await c.say(['seal', 'arf...'], ['rivet', 'I know, love. I know. You were told.', 'sad']);
  await c.walk('rivet', 23.6, 6.6, 2);
  await c.say(['rivet', 'You’ve been told to stay, and you’ve stayed. And nobody’s ever come and told you that you can STOP.', 'sad'], ['', 'She puts her hand on its nose.'], ['rivet', 'That’ll do. That’ll do, now. GOOD boy.', 'glad']);
  await c.emote('sl', '!', 1200);
  await c.say(['seal', 'ARF!!']);
  c.shake(0.7); c.noise('crumble', 0.6);
  await c.walk('sl', 17, 6.4, 5);
  await c.say(['', 'It rolls right over. There’s a long, slow, sticky noise, like an envelope being opened by somebody who’s going to keep it.']);
  bestow(c.g, 'beachball');
  await c.got('It’s dropped THE BALL at his feet. It’d like it thrown back. (It’s in EQUIP.)');
  await c.wait(400);
  await c.say(['dash', 'You’re meant to be holding up a MILL—', 'shock'], ['rivet', 'Four props, a cartwheel, and I gave it a good talking to. It’ll stand a week.', 'glad'], ['rivet', 'And nobody’d ever opened the HAULER’s letter. She’s an engine. She CAN’T. So I took it off her windscreen, and she started first time.', 'glad']);
  await c.say(['rivet', 'I came up through that hall.', 'sad']);
  await c.wait(900);
  await c.say(['rivet', 'Don’t any of you say sorry. I’ve sat with it a bit. NEXT’s been telling it about some ducks.', 'sad'], ['stile', '...Hello! I’m STILE!', 'worried'], ['rivet', 'I know who you are, love. It’s all right. We’re going to get it back.', 'glad']);
  await c.wait(600);
  await c.say(['rivet', 'Now. This is for you. I stopped at LOST PROPERTY for some water for the radiator, and that MISS LAY comes running out. She’d been having a look, after you’d gone. Under E.'], ['', 'It’s a form. It’s so old it’s gone the colour of tea.']);
  await c.say(['', '“ENQUIRY. *LOST:* ONE ENVELOPE, USED. *DESCRIPTION:* HAS A FELLA ON THE BACK.”'], ['', '“HAD IT ON THE SIDE. MUST HAVE POSTED IT BY MISTAKE. HAVE LOOKED EVERYWHERE. WILL CALL AGAIN.”']);
  await c.wait(900);
  await c.say(['rivet', 'Look at the stamps.', undefined, 'point'], ['', 'It’s been stamped eleven times. They’re eleven different days.'], ['', 'It’s signed. It’s only one letter. It’s a C.']);
  await c.emote('ultraguy', '!', 1500);
  await c.say(['dash', 'So they never— nobody threw him AWAY—', 'shock'], ['rivet', 'They came back and asked for him ELEVEN TIMES. And I’ll bet you a pound nobody’s ever told him.', 'worried']);
  await c.got('Got MISS LAY’S FORM. (Lost is when it’s still there, and somebody’s looking for it.)');
  c.gone('sl');
  await c.t.dark(300); c.t.go('farend', 23, 8.4, 'n'); await c.t.light(400);
};

// Somebody's got to hold the door --------------------------------------------------------------------------------------------------
const foldIn: Scene = async (c) => {
  if (c.is('fold')) return;
  c.set('fold');
  await c.wait(300); await c.out('n');
  await c.say(['stile', 'It’s ever so blue! It’s all little squiggles!', 'glad', 'up'], ['rivet', 'That’s so you can’t read it with a lamp behind it. Whoever’s in here’s a private sort of person.']);
  c.look(14, 20.6, 0.84);
  await c.say(['rivet', 'It’s handles, look. And I’ll tell you what, there’s no catch on them. That door’s only open while you’ve got hold of it.'], ['dash', 'So somebody’s got to stop here— and hold it— while everybody else goes—', 'worried']);
  await c.wait(900);
  await c.say(['stile', '...On.', 'sad'], ['', 'Nobody says anything. They’ve all met somebody who got told that.']);
  c.look();
  await c.say(['rivet', 'And then we come BACK for them.'], ['dash', 'Do you promise—', 'worried'], ['rivet', 'He doesn’t promise, love. He just does it.', 'glad'], ['', '(PULL a handle, and somebody’ll keep hold of it for you: every door that colour’s open while they do. PULL it again, and they come along. He’s not leaving here without everybody.)']);
  await c.in();
};
const SAYS: Record<string, readonly [on: readonly string[], back: readonly string[]]> = {
  dash: [['Right— I’m holding it— I’m standing STILL— this is horrible—', 'Go on— go— I’m fine— don’t be LONG—'], ['You came back— you were ages— you were four MINUTES—', 'That’s me— right— where are we going—']],
  stile: [['I’m holding a DOOR! Look at me! After you!', 'You go on! I’ll count you through! That’s one!'], ['Oh! You came BACK! They don’t, usually!', 'That’s everybody! That’s one, that’s two...']],
  rivet: [['I’ve got it, love. Mind your fingers.', 'Off you go. I’ve held up worse.'], ['There you are. I was just going to have a biscuit.', 'Ta, love. My arm’d gone to sleep.']],
};
/** What they say about it, when you ask them, and when you come back. (src/main.ts, once somebody's got hold.) */
export async function HOLDS(c: Cue, who: string, on: boolean): Promise<void> {
  const L = SAYS[who];
  if (!L) return c.say([who as 'pip', on ? 'bwee!' : 'bwee.']);
  if (!on && !c.is('cameback')) {
    c.set('cameback');
    await c.say([who, 'You came back.'], ['', '(He looks at them as if it’s a funny thing to say.)'], [who, who === 'stile' ? 'No, I know! It’s only... I’ve heard “back in a minute” eleven thousand times. I’ve never SEEN one.' : who === 'dash' ? 'No— I know— I just— I’ve never been anywhere long enough to FIND out—' : 'I never doubted it. I just thought I’d say.']);
    return;
  }
  await c.say([who, L[on ? 0 : 1][held(c.g.flags).length % 2]]);
}
const notYet = (z: number): Scene => async (c) => {
  await c.say(['', chatty[(turns = (turns + 1) % chatty.length)]]);
  await c.walk('ultraguy', c.at.x, z, 3);
};
let turns = -1;
const chatty = ['He’s got one foot out of the door. He stops. He counts. He goes back for them.', 'There’s somebody still holding a door for him. He’s not going anywhere.'];

// Where he lives -----------------------------------------------------------------------------------------------------------------------
const cornerIn: Scene = async (c) => {
  if (c.is('corner')) return;
  c.set('corner');
  await c.walk('ultraguy', 13, 18.2, 2.6);
  await c.out('n');
  c.look(14.6, 12.4, 0.86);
  await c.say(['', 'It’s the corner. There’s a house on it. It’s about eleven lines. He’s swept the path.'], ['stile', 'Oh, it’s LOVELY.', 'glad', 'cheer'], ['rivet', 'He keeps it nice.', 'glad']);
  c.look(21, 13.4, 0.9);
  await c.say(['', 'There’s a bench, and it looks out over the edge. After that there isn’t any more paper.'], ['dash', 'I thought he’d be— I don’t know. I thought it’d be BIGGER. I thought there’d be a gate with SPIKES on.', 'worried']);
  c.look(11.6, 10, 0.8);
  await c.say(['', 'There’s a row of flowers under the window. He’s drawn every one of them himself. He’s watered them, as well. The ink’s run.']);
  await c.wait(700);
  await c.say(['', '(There’s a light on.)']);
  await c.in(); c.look();
};
const guy: Scene = async (c) => {
  await c.walk('ultraguy', 13, 11.6, 2);
  c.look(13, 9.8, 0.86);
  await c.out('n');
  if (!c.is('guymet')) {
    c.set('guymet');
    c.tune('tender');
    await c.say(['guy', 'Oh! Come in, come in. Mind the edge, it curls up a bit.', 'glad', 'cheer'], ['guy', 'You’ll want a cup of tea, coming all that way. It’s only a drawing of one, I’m afraid. It’s the thought.', 'glad'], ['', 'There’s a kettle on. It’s eight lines and a squiggle. He gets five cups down. He’s only got the one, so he draws the others.']);
    await c.emote('guy', '!', 1100);
    await c.say(['guy', '...Oh. It’s you. Isn’t it? You’re the one after.', 'shock']);
    await c.wait(700);
    await c.say(['guy', 'Look at you. You’ve got all your colouring in.', 'glad']);
    await c.emote('ultraguy', '...', 1500);
    await c.say(['dash', 'You’re GUY— you’re the one who sends the LETTERS—', 'shock'], ['guy', 'I am! Did they come? I never know if they’ve come.', 'glad', 'cheer'], ['rivet', 'They came, love. Everybody’s stopped.', 'cross'], ['guy', 'Oh, good. That’s good. I do worry they’ll not know.', 'glad']);
    await c.wait(800);
    await c.say(
      ['rivet', 'Not know WHAT?', 'cross'], ['guy', 'That that was it.'],
      ['guy', 'I had a go, you know. The very first one there was. It was about a minute and a half. I went left, and I jumped over a thing. It was SMASHING.', 'glad', 'cheer'],
      ['guy', 'And then it was over, and there wasn’t anybody there. So I stood about. I thought, was that it? Was that all of it? Did I do it right?', 'sad'],
    );
    await c.wait(700);
    await c.say(['guy', 'And nobody said.', 'sad'], ['guy', 'I didn’t mind it being over. That was the only bit I didn’t care for. Nobody SAID.']);
    await c.wait(700);
    await c.say(['guy', 'So I say. I write to all of them. “Thank you. You’ve had your turn.” So there’s never anybody left stood there, wondering.', 'glad']);
    await c.wait(1300);
    await c.say(['dash', '...Oh, that’s— that’s really NICE—', 'sad'], ['rivet', 'It is. It’s about the kindest thing I ever heard. And it’s WRONG.', 'cross'], ['guy', '...Is it?', 'worried'], ['rivet', 'HOB was halfway through a SANDWICH!', 'cross'], ['guy', 'But he’d had his go.'], ['rivet', 'He was having ANOTHER one!', 'cross']);
    await c.emote('guy', '?', 1200);
    await c.say(['guy', 'You don’t get another one.'], ['guy', 'You get the one. I gave mine back, in the end, so there’d be more for everybody else. It’s only fair.', 'glad']);
    await c.wait(800);
    await c.say(['guy', 'I’ve done yours. It’s taken me ages. I didn’t know how to put it. You’ve been ever so good at it.', 'worried'], ['', '(It’s got ULTRAGUY on the front, in his best writing. He’s had to squeeze the end bit in.)'], ['guy', 'And if the young lady’s still got those last five, I’ll take them round myself. I don’t mind the walk. And then that’s everybody, and they can all have a nice rest.', 'glad'], ['dash', 'No—', 'shock'], ['guy', 'They’ll be WONDERING, love.', 'worried']);
    await c.wait(700);
    await c.say(['', 'ULTRAGUY doesn’t take the letter.'], ['guy', '...Oh.', 'shock'], ['guy', 'Oh, dear. I’m ever so sorry about this.', 'worried'], ['', 'He puts his cup down first. He puts it on a coaster.']);
  } else await c.say(['guy', 'You’re back. Most people don’t come back. ...I’m ever so sorry about this.', 'worried']);
  c.t.save();
  await c.fight(['guy'], 'paper', { boss: true, tune: 'boss', lines: { half: [['guy', 'You just keep getting UP.', 'worried'], ['guy', 'How many goes have you HAD?', 'shock']] } });
  c.set('guyed');
};
/** It was on the side. */
const told: Scene = async (c) => {
  await c.t.dark(300); c.t.go('guys', 13, 11.6, 'n'); await c.t.light(700);
  c.tune('tender');
  c.look(13, 9.8, 0.86);
  await c.out('n');
  await c.say(['guy', '...Sorry. I’ve got a bit of a stitch.', 'worried'], ['guy', 'I’ve not done that before. I’ve not done anything TWICE before.', 'shock']);
  await c.wait(700);
  await c.say(['guy', 'How many HAVE you had? Goes?', 'worried'], ['', 'ULTRAGUY thinks about it. He counts on his fingers. He runs out. He starts again. He starts on RIVET’s.'], ['guy', '...And they LET you?', 'shock'], ['rivet', 'Nobody LETS you, you daft thing. You just get up and have it.', 'cross']);
  await c.wait(900);
  await c.say(['', 'ULTRAGUY’s got something for him, as it goes. He gets it out, and smooths it flat on the table, and turns it round so it’s the right way up.']);
  await c.wait(900);
  await c.say(['guy', '“Lost. One envelope, used.”'], ['guy', '“Has a fella on the back.”']);
  await c.emote('guy', '...', 1700);
  await c.say(['guy', 'That’ll be some other envelope.', 'worried'], ['', 'ULTRAGUY points at the stamps. He points at all of them, one at a time. It takes a while.']);
  await c.wait(900);
  await c.say(['guy', '“Have looked everywhere.”'], ['guy', '“Will call again.”']);
  await c.wait(2000);
  await c.say(['', 'He turns it over, to see if there’s any more. There isn’t. He turns it back, and reads it again.']);
  await c.wait(900);
  await c.say(['guy', 'I thought I’d been finished with.', 'shock'], ['rivet', 'You were on the SIDE, love.', 'glad']);
  await c.emote('guy', '!', 1500);
  await c.wait(800);
  await c.say(['dash', 'And they’ve kept your number LIT— all this time—', 'shock'], ['guy', 'What number?'], ['', '(TICKET NUMBER 4. He turns it over, and there’s his thumb.)'], ['guy', 'Oh, but I gave that BACK. I looked round, and there were all those people. I didn’t want to keep anybody.', 'worried'], ['stile', 'You’ve kept ALL of them! They’ve gone to stone! There’s MOSS on them! I’m so sorry!', 'shock', 'gasp']);
  await c.emote('guy', '!', 1300);
  await c.say(['guy', 'They were meant to go on without me.', 'sad'], ['dash', 'It’s four and THEN five— that’s how it goes— it can’t get past you—', 'shock'], ['guy', 'I only stood to one side.', 'worried']);
  await c.wait(1000);
  await c.say(['rivet', 'You can let somebody go first. He’s always doing it. But you’ve still got to GO, love. You can’t give it away. It only leaves a hole, and everybody stops at the edge of it.']);
  await c.wait(1300);
  await c.say(['guy', '...What if I get up there, and I don’t know what to say?', 'worried'], ['stile', 'I’d never been through anything! And then I went THROUGH! You just sort of go! After you!', 'glad'], ['guy', 'Oh, no. After you.', 'worried'], ['stile', 'No, no! After YOU!', 'glad'], ['guy', 'I couldn’t possibly.', 'glad'], ['stile', 'I INSIST!', 'glad'], ['guy', 'No, really, I...', 'worried'], ['rivet', 'Oh, for goodness’ SAKE. BOTH of you. OUT.', 'cross']);
  await c.got('GUY’s coming to the window. He’s turned the gas off. (It’s a drawing of the gas.)');
  c.set('called');
  await c.in();
  await c.t.dark(700);
  rest(c.g);
  c.t.go('serving', 16.8, 9.6, 'n');
};

// To the window ------------------------------------------------------------------------------------------------------------------------
const number4: Scene = async (c) => {
  c.g.fire = { map: 'serving', x: 15.5, z: 23.8 };
  c.f.gather();
  c.tune(null);
  await c.out('n');
  c.look(15.8, 7.4, 0.88);
  c.add('g9', 'guy', 22.4, 9.2, 'w'); c.f.who('g9')?.size(1.25);
  await c.t.light(900);
  await c.serving('4', 1900);
  await c.walk('g9', 17.4, 7.2, 1.3);
  c.face('g9', 'n');
  await c.wait(900);
  await c.say(['guy', 'Er. Hello. That’s me. Sorry I’m late.', 'worried']);
  await c.wait(1300);
  await c.emote('board', '!', 1300);
  await c.say(['board', 'FOUR.'], ['board', 'YOU CAME UP.'], ['guy', 'I did, yes.', undefined, 'laugh'], ['board', 'I KEPT IT LIT.'], ['guy', 'I can see that. It’s ever so bright. Thank you.', 'glad']);
  await c.wait(900);
  c.tune('tender');
  await c.say(['board', 'I HAD THOUGHT OF SOME THINGS TO SAY. IT HAS BEEN A WHILE. I HAVE FORGOTTEN THEM.'], ['board', '...WHAT WOULD YOU LIKE?'], ['guy', 'Is that what it’s FOR?', 'shock'], ['board', 'I DO NOT KNOW. NOBODY HAS EVER GOT THIS FAR.']);
  await c.emote('g9', '...', 1600);
  await c.say(['guy', 'Could I... it’s probably not allowed. Could I have another go?', 'worried'], ['board', 'HOW MANY?']);
  await c.wait(800);
  await c.say(['guy', 'How many ARE there?', 'shock'], ['board', 'IT IS A ROLL. THERE ARE NINE HUNDRED TO A ROLL. THERE ARE FORTY ROLLS IN THE CUPBOARD.'], ['guy', 'It says TAKE ONE.', 'worried'], ['board', 'IT DOES SAY TAKE ONE.'], ['board', 'IT HAS NEVER SAID YOU CANNOT COME BACK.']);
  await c.wait(1700);
  c.noise('bell', 1.3);
  await c.got('GUY’s had his turn. He’s got another one. He’s holding it in both hands.');
  await c.wait(400);
  // And that lets everybody else by
  await c.serving('5', 1900);
  await c.say(['next', 'pip! that’s you! that’s PIP! it’s FIVE!', 'glad']);
  c.shake(0.9); c.noise('crumble', 0.8);
  await c.wait(900);
  c.t.flash();
  c.set('again'); join(c.g, 'pip'); bestow(c.g, 'bobble'); rest(c.g);
  c.t.go('serving', 16.8, 9.6, 'n');
  c.f.loose = true; c.f.put('pip', 15.6, 8.7); c.f.put('ultraguy', 17.4, 9.8);
  c.look(15.8, 7.8, 0.8);
  c.add('g9', 'guy', 17.6, 7.2, 'w'); c.f.who('g9')?.size(1.25);
  c.add('n9', nextIs(c), 13.8, 8.8, 'e');
  for (const [id, x, z] of [['rivet', 19, 9], ['dash', 13.4, 10.2], ['stile', 20.2, 9.6]] as const) c.add(id, id, x, z, 'w');
  c.noise('powerUp'); c.tune('ending');
  await c.wait(900);
  await c.say(['pip', '...ee!', 'glad']);
  await c.wait(600);
  await c.say(['next', 'that was the OTHER BIT! that’s the end of the BWEE!', 'glad']);
  await c.walk('rivet', 16.8, 8.4, 5);
  c.wide(); c.look(16, 8.4, 0.58);
  await c.say(['rivet', 'Come HERE, you.', 'glad', 'cheer']);
  await c.hug('rivet', 'pip', 1500); c.all('cheer', 'dash', 'stile', 'n9', 'ultraguy', 'g9'); await c.wait(900);
  await c.say( ['', 'She’s made it a new cosy. It’s got a bobble on. She did it with one hand.'], ['pip', 'bwee!', 'glad', 'cheer']);
  await c.walk('dash', 14.6, 9.9, 2);
  c.look(15.8, 8.6, 0.7);
  await c.say(['dash', 'I was late. I was only a minute, but I was— I’m so—', 'sad'], ['pip', 'bwee.', 'glad'], ['next', 'it says you’re not late. it says you’re here, aren’t you?', 'glad']);
  await c.emote('dash', '...', 1300);
  await c.say(['', 'There’s a bun by its foot. It’s gone a bit like a brick. PIP eats the whole thing, looking at ULTRAGUY.'], ['', '(PIP’s back.)']);
  // Everybody
  c.look(17, 13, 0.7);
  c.add('p1', 'agnes', 19.5, 7.5, 's'); c.add('p2', 'reed', 8, 12.4, 'e'); c.add('p3', 'beryl', 9.2, 12.4, 'w'); c.add('p4', 'joy', 23, 12, 's'); c.add('p5', 'miles', 24.4, 15.4, 'w'); c.add('p6', 'norm', 16, 16, 'n'); c.add('p7', 'percy', 7, 18, 'e'); c.add('p8', 'hetty', 15, 18.6, 'n');
  await c.say(['board', 'SIX.'], ['board', '...SEVEN. EIGHT. THEY ARE JUST AS NICE OUT LOUD.']);
  c.shake(0.5); c.noise('crumble', 0.9);
  await Promise.all([c.walk('p2', 9.6, 13.2, 1.6), c.walk('p3', 10.6, 12.6, 1.6), c.walk('p5', 20.6, 13, 2), c.walk('p7', 9.4, 16.4, 2)]);
  c.all('cheer', 'p1', 'p2', 'p4', 'p5', 'p7'); c.all('laugh', 'p3', 'p6', 'p8'); for (const id of ['p1', 'p2', 'p4', 'p5', 'p7']) void c.hop(id, 3, 0.35);
  await c.say(['', 'There’s a noise like a lot of gravel being pleased. All down the hall, they’re getting up. Somebody finishes a yawn. Two people finish a waltz. Somebody finishes a JOKE.'], ['', '(It was a good one. It was worth it.)']);
  c.look(18, 8.6, 0.84);
  c.add('des9', 'des', 23.6, 9.2, 'w');
  await c.walk('des9', 20.6, 8.2, 4);
  await c.say(['des', 'One bacon roll! For a MRS FENN! Sorry about the wait!', 'glad', 'cheer'], ['', 'MRS FENN has a bite of it. She shuts her eyes.'], ['', 'It’s still hot. He’d kept it in the hot box.']);
  await c.say(['board', 'FORTY! NINE HUNDRED! FOUR THOUSAND! I CAN GO AS HIGH AS I LIKE!']);
  c.look(15.8, 7.8, 0.85);
  c.add('tup', 'tuppence', 21, 10.4, 'w'); c.f.who('tup')?.size(0.76);
  await c.walk('tup', 16.6, 7, 4.4); c.face('tup', 'n');
  await c.say(['board', 'FORTY THOUSAND, ONE HUNDRED AND FOURTEEN.'], ['tuppence', 'One, please.', 'glad'], ['board', 'ONE WHAT?'], ['tuppence', 'SURPRISE me.', 'glad']);
  await c.wait(1500);
  await c.say(['board', '...SEVENTEEN.'], ['tuppence', 'OOH.', 'shock', 'cheer']);
  await c.wait(900);
  await c.say(['next', 'is that everybody?', 'worried'], ['board', 'THAT IS EVERYBODY.'], ['board', 'THERE IS NOBODY WAITING. I HAVE NEVER SAID THAT BEFORE. THERE IS NOBODY WAITING AT ALL.']);
  await c.wait(900);
};
/** Home, and everybody in the square. There's more of them than there was. */
const homeagain: Scene = async (c) => {
  rest(c.g);
  c.t.go('halfway', 19, 18.6, 'n');
  c.tune('ending');
  for (const id of ['tick6', 'tock6', 'agnes', 'plum', 'miles']) c.f.leave(id);
  c.add('g9', 'guy', 17, 17.2, 'e'); c.f.who('g9')?.size(1.25);
  c.add('n1', nextIs(c), 15.6, 18.6, 'e'); c.add('co', 'comma', 14.2, 18.9, 'e'); c.add('lay', 'misslay', 24.8, 15.6, 'w'); c.add('b9', 'bill', 25.8, 16.4, 'w'); c.add('hob9', 'hob', 13.4, 15.6, 'e'); c.add('nan9', 'nan', 14.6, 15.2, 'e'); c.add('tup', 'tuppence', 15.8, 14.4, 's'); c.f.who('tup')?.size(0.76);
  c.f.loose = true; c.f.put('pip', 18, 19.4);
  const put = (id: string, x: number, z: number, w: 'n' | 's' | 'e' | 'w') => c.add(id, id, x, z, w);
  put('rivet', 20.6, 17.8, 'w'); put('cull', 21.6, 19.2, 'w'); put('tock', 20.8, 16.4, 'w'); put('dash', 19.4, 16.6, 's'); put('stile', 14.8, 20.1, 'e');
  c.look(19, 16.6, 1.12);
  await c.t.light(2200);
  await c.wait(1300);
  await c.say(['mayor', 'and in CONCLUSION', 'glad'], ['', 'He stops. He looks at his notes. He looks at everybody.'], ['mayor', '...D’you know, I’d an ending all written out. And now I don’t care for it.', 'glad'], ['comma', 'And?'], ['mayor', 'And ANOTHER thing!', 'glad']);
  await c.wait(600);
  // What they do with them
  c.look(19.4, 17.4, 0.86);
  await c.say(['dash', 'I’ve got— I’ve still got these— five of them— I’m so late with these—', 'worried'], ['guy', 'Oh! Don’t give them THOSE. I’ve done new ones.', 'worried']);
  await c.walk('dash', 18.8, 18.4, 2.4);
  await c.say(['', 'She gives them out. PIP. CULL. RIVET. TOCK. NEXT. And then, for the first time ever, she stops where she is, to see.']);
  await c.wait(700);
  await c.say(['', 'PIP opens its letter.'], ['', '“YOUR GO AGAIN. -GUY”']);
  await c.emote('pip', '!', 1000);
  await c.say(['pip', 'bwee!!', 'glad', 'cheer']);
  await c.emote('dash', '!', 1300);
  await c.say(['dash', '...Is THAT what they do with them?', 'shock'], ['dash', 'Their whole FACE goes. I’ve been doing this for YEARS. Nobody told me about the FACE.', 'shock', 'cheer']);
  await c.wait(600);
  await c.say(['cull', 'MINE SAYS “SORRY ABOUT THE LINE.”', 'glad'], ['tock', 'Mine says I’ve to be there by five. It’s... oh. It’s ten to.', 'shock'], ['rivet', 'Mine’s just got a drawing of a sandwich. ...No, that’s fair.', 'glad', 'laugh']);
  // What he's telling it by
  c.clockwards(0.8);
  await c.wait(1500);
  await c.say(['rivet', 'How d’you know it’s ten to? It’s only got the one hand.', 'worried'], ['tock', '...I’ve got the other one. It came off when I let go. I was going to say.', 'worried'], ['nan', 'There’s a wooden spoon in my bag. It’s a good one. It’s only got jam on the one side.', 'glad']);
  c.t.flash(); c.clock?.show('mended'); c.clock?.strike(); c.noise('bell', 0.8);
  await c.wait(1500);
  await c.say(['', 'It’s ten to, near enough. (The thirteen’s come off. RIVET’s put it in a drawer, in case.)']);
  c.look(19.4, 17.4, 0.86);
  await c.wait(600);
  // Somebody's come for him
  c.look(23, 16.8, 0.86);
  await c.walk('lay', 23.4, 16.6, 1.8);
  await c.say(['misslay', 'Hello, dears. I shut the counter. I put a card up. I’ve never put a card up.', 'glad'], ['misslay', 'Only I’d a label out, and it said WILL BE CALLED FOR. And then I looked, and he HAD been.', 'glad']);
  await c.walk('b9', 23.4, 18, 2.4);
  await c.say(['bill', 'quack.'], ['cull', 'HELLO, BILL.'], ['cull', '...HE HAS BEEN FED. I CAN TELL.', 'cross']);
  await c.wait(600);
  await c.say(['misslay', 'And I’ve this to do, if somebody’s got the form.', 'glad'], ['', 'It’s a rubber stamp. The rubber’s still got its paper on. She’s had it since the day she started.'], ['', 'She breathes on it. She does it very carefully, in the box.']);
  c.noise('deflect', 0.6, 0.8);
  await c.wait(500);
  await c.say(['', '*FOUND.*']);
  c.look(17.4, 17.2, 0.8);
  await c.emote('g9', '...', 1900);
  await c.wait(500);
  // What colour
  await c.say(['next', 'can i ask you something?'], ['next', 'what colour’s your scarf?'], ['guy', 'It isn’t any. They were going to do it after.', 'sad'], ['next', 'it’s after NOW. cull’s got four colours. it’s a set. it’s how i got done.', 'glad'], ['cull', 'THERE IS SOME RED LEFT. AND SOME OF THE OTHERS.'], ['guy', '...I wouldn’t know what to pick. You pick. You’ve got a good eye for it.', 'worried']);
  const k = (['red', 'blue', 'green', 'yellow'] as const)[Math.max(0, await c.pick('What colour’s GUY’s scarf?', 'RED. LIKE A POSTBOX', 'BLUE. LIKE THE BIRO', 'GREEN. LIKE A GO', 'YELLOW. LIKE THE WINDOW WITH A LIGHT ON'))];
  c.noise('powerUp'); c.t.flash();
  c.set(`scarf_${k}`);
  c.gone('g9'); c.add('g9', `guy_${k}`, 17, 17.2, 's'); c.f.who('g9')?.size(1.25);
  c.wide(); c.look(17, 16.8, 0.55);
  await c.wait(1600);
  await c.say(['guy', 'Oh.', 'shock'], ['guy', 'Oh, look. That’s ME, that is.', 'glad', 'cheer']);
  await c.wait(1100);
  // And
  c.look(18, 18.2, 0.8);
  await c.walk('co', 16.8, 18.9, 2.2);
  await c.say(['comma', 'And?'], ['next', 'it keeps saying that.'], ['rivet', 'Well, go on, then. It’s a good question. And WHAT?', 'glad']);
  await c.emote('ultraguy', '...', 1700);
  c.face('ultraguy', 's');
  await c.wait(700);
  c.wide(); c.look(18.4, 18, 0.9);
  await c.say(['', 'Last time, he sat down.'], ['', 'He has a think about it. He looks at the road north, and the road south, and the van.'], ['', '(He holds out his hand. There’s room for everybody.)']);
  c.face('ultraguy', 'e'); c.act('ultraguy', 'point'); await c.wait(900);
  const lot = ['pip', 'rivet', 'cull', 'tock', 'dash', 'stile', 'g9', 'n1', 'mayor', 'nan9', 'hob9', 'tup', 'lay']; c.all('cheer', ...lot); for (const id of lot) void c.hop(id, 3, 0.4); c.noise('clear');
  await c.wait(1300);
  await c.t.dark(2600);
  await c.crawl(['ULTRAGUY', 'TAKING TURNS', '', 'WITH PIP, RIVET, CULL AND TOCK', 'AND DASH, WHO WAS LATE', 'AND STILE, WHO WENT THROUGH', 'HOB HAS FINISHED HIS SANDWICH', 'THE MILL’S STILL UP', 'MRS FENN WOULD LIKE ANOTHER BACON ROLL', 'NOUGHTS ARE WINNING, FOUR GAMES TO THREE', 'NUMBER FOUR HAS BEEN SEEN TO', 'THE SEAL IS A VERY GOOD BOY']);
  await c.card('THANK YOU FOR WAITING', 'THE END,');
  // One more
  c.t.go('desk', 15.5, 24.6, 'n');
  c.tune(null);
  c.look(16, 8.2, 0.86);
  c.f.who('ultraguy')?.root.position.set(0, -50, 0);
  await c.t.light(2600);
  await c.wait(1900);
  await c.say(['', 'Nobody’s here. The lamp’s still on. There’s a list, and a pencil, and it’s all just as it was.']);
  await c.wait(900);
  await c.say(['', 'There’s a cup of tea on the desk.'], ['', 'There wasn’t, before.']);
  await c.wait(1500);
  await c.say(['', 'It’s hot.']);
  c.noise('door', 0.8, 0.6);
  await c.wait(1700);
  await c.t.dark(2400);
  c.set('finished');
  c.t.go('halfway', 19, 18.6, 's');
  c.g.fire = { map: 'halfway', x: 18.5, z: 28 };
  c.tune('halfway');
  await c.t.light(1400);
  await c.got('That’s the end, comma. They’re all still about, if you’d like to see how they’re getting on. And the HAULER’s got a full tank. (If you’d like ANOTHER GO, have a word with THE COMMA. It’s been wondering.)');
};

const lift9: Scene = async (c) => { if ((await c.pick('The lift. Somebody’s drawn the other half of it.', 'UP TO NOW SERVING', 'NOT JUST YET')) === 0) await c.t.travel('serving', 24.5, 5.4, 's'); };
const PLAYING = (who: string): Scene => (c) => (c.is('oxo') ? chat(who, who === 'nought' ? [[['nought', 'Four games to three. I’m in FRONT.', 'glad', 'cheer'], ['nought', 'I didn’t know you could be in front. I thought you were only ever next.', 'glad']], [['nought', 'I did a corner first, that time. He never saw it coming.', 'glad']]] : [[['cross', 'He always goes for the corner. I let him. Don’t tell him.', 'glad']], [['cross', 'All that time being polite. We could have been on our four-hundredth.', 'worried']]])
  : c.say(...(who === 'nought' ? [['nought', 'Shh. It’s HIS go. He’s having a think.'], ['nought', 'It’s a tricky one. I don’t like to hurry him.', 'worried']] as const : [['cross', 'It’s HIS go. I’ve been ever so patient about it.', 'glad'], ['cross', 'You don’t like to say anything, do you? You just stand here. It’s been about nine years.', 'sad']] as const), ['', '(There’s a spare nought, lying about on the grass.)']));

export const NINE: Chapter = {
  talk: {
    nought: PLAYING('nought'), cross: PLAYING('cross'), seal, guy,
    seal2: () => chat('seal2', [[['seal', 'arf!'], ['', '(He throws it the ball. It throws it back. That’s the whole game. It’s the best game there is.)']], [['seal', 'arf.'], ['', '(It’s lying down. It checked first.)']]]),
    shopping: () => chat('shopping', [[['shopping', 'MILK. EGGS. BREAD. Something for TEA. That’s me. I got crossed off as far as the milk.', 'sad'], ['shopping', 'I do sell a few bits. I’m a LIST. It’s mostly bits.']], [['shopping', 'I was the first thing on here, you know. Before HIM. I got turned over so they could draw.'], ['shopping', 'I’m not bitter. I’d have been thrown away, else. Nobody keeps a shopping list.', 'sad']]]),
    lady: (c) => (c.is('sealed') ? chat('lady2', [[['lady', 'Has he gone in? I can only see to the LEFT. You must tell me these things.', 'worried']], [['lady', 'Second class. I ask you. I have been on a COIN.', 'cross']]]) : chat('lady', [[['lady', 'Do forgive me if I don’t look round. I’ve only got the one side.'], ['', '(He goes and stands where she can see him.)'], ['lady', '...Oh. How do you do.', 'shock']], [['lady', 'There’s a fella lives in the corner. Inside, and up. He walks past, of an evening, and he takes his hat off to me. He hasn’t got a hat. He draws one.', 'glad']], [['lady', 'He waters the flowers. They’re only drawn. One doesn’t like to say.', 'glad']]])),
    moggy: () => chat('moggy', [[['moggy', 'mrow.'], ['', 'It’s the front half of a cat. Somebody must have called them to the phone.']], [['moggy', 'mrow.'], ['', '(It goes to sit down. It thinks better of it.)']]]),
    comma: () => chat('comma', [[['comma', 'And?']], [['comma', 'And THEN what?'], ['', '(He tells it. It takes a while. It says “And?” in all the right places.)']], [['comma', 'I used to be the last thing there was. It was ever so quiet.'], ['comma', 'And then this happened, and...', 'sad']]]),
    guyhome: () => chat('guyhome', [[['guy', 'I’ve had nine goes. NINE. I went to the shop, and that was one, and then I came BACK, and DOT says that counts as another.', 'glad']], [['guy', 'I’m still writing to people. I’ve changed what I put. It’s mostly “How are you getting on?”', 'glad'], ['guy', 'They write BACK. Did you know they write BACK?', 'shock']], [['guy', 'Everybody keeps looking at my scarf.', 'worried'], ['guy', 'I hope they do.', 'glad']], [['guy', 'I jumped over a thing, this morning. It was only a bucket.', 'glad'], ['guy', '...It was SMASHING.', 'glad']]]),
    grandhome: () => chat('grandhome', [[['grandson', 'She’s asked me what I like. I said I don’t know. She said, “Isn’t that EXCITING.”', 'glad']], [['grandson', 'I got off the train. I’ve been practising. You just step down.', 'glad']]]),
    board: (c) => (c.is('commaed') ? chat('board3', [[['board', 'THERE IS NOBODY WAITING.'], ['board', 'I SAY IT EVERY MORNING. IT DOES NOT WEAR OFF.']], [['board', 'NUMBER FOUR POPPED IN. HE DID NOT WANT ANYTHING. HE JUST POPPED IN.']]]) : EIGHT.talk.board(c)),
    fern: (c) => (c.is('commaed') ? c.say(['fern', 'I KNOCKED. I knocked on every door in the house. “It’s you,” I said. “It’s your GO.” You should have seen them run.', 'glad']) : EIGHT.talk.fern(c)),
    des: (c) => (c.is('commaed') ? c.say(['des', 'She said it was the best bacon roll she’d ever had. I said, well, it’s had time to THINK.', 'glad']) : EIGHT.talk.des(c)),
    misslay: (c) => (c.is('finished') ? chat('misslay4', [[['misslay', 'That’s eleven gone OUT, this week. I’ve had to order more forms.', 'glad']], [['misslay', 'Somebody came in for that umbrella. He said, “It’s stopped raining. I thought I’d try again.”', 'glad'], ['misslay', '...It was the nine hundred and first.', 'glad']]]) : EIGHT.talk.misslay(c)),
  },
  things: {
    farend: async (c) => (c.is('boarded') ? c.t.travel('farend', 9.8, 35, 's') : EIGHT.things!.farend(c)),
    lift9,
    sign_address: (c) => c.say(['', 'He has to go along it a line at a time, and read it backwards. It’s an address.'], ['', 'It hasn’t got a street on. It hasn’t got a town. It’s just got a name, and then somebody’s stopped, because they couldn’t think where to send it.'], ['', '“AUNTY JEAN. (LOOK THIS UP.)”']),
    sign_oxo: (c) => c.say(['', 'HOUSE RULES. ONE: YOU TAKE TURNS. TWO: NOBODY GOES PAST TILL IT’S FINISHED.'], ['', c.is('oxo') ? '(Somebody’s added: THREE: BEST OF THREE.)' : '(It’s NOUGHT’s go. There’s a square lit up. If you push the spare one and it gets stuck, go out and come in again.)']),
    sign_fold: (c) => c.say(['', 'PLEASE HOLD THE DOOR.'], ['', '(PULL a handle and somebody stops there, and every door that colour’s open. PULL it again to fetch them. All of you, or none of you.)']),
    co_post: (c) => c.say(['', 'It’s where he posts them. He’s painted THANK YOU round the slot. It’s got a little brush of its own, on a hook, for the dust.']),
    hauler9: (c) => c.say(['', 'She’s come through the back of the paper. There’s a hole, exactly the shape of a van. RIVET says she’ll stick something over it.']),
    gy_bed: (c) => c.say(['', c.is('called') ? 'GUY’s bed. It’s made. He’s left the lamp on for whoever wants it.' : 'It’s only got the outside edge. He says you get used to it. “Go on,” he says. “You look done in.”']),
    sign_cull: (c) => (c.is('redrawn') ? c.say(['', 'It’s an empty shelf. It’s the good one, by the door. The label’s still on it.'], ['', 'WILL BE CALLED FOR. She’s put a line through WILL BE.']) : SEVEN.things!.sign_cull(c)),
  },
  solved: { oxo },
  enter: { farend: farendIn, fold: foldIn, corner: cornerIn },
  spots: [
    { map: 'farend', x0: 18, z0: 3, x1: 28, z1: 9.4, when: (f) => !!f.farend && !f.sealed, run: seal },
    { map: 'fold', x0: 3, z0: 0, x1: 12, z1: 2.4, when: (f) => held(f).length > 0, run: notYet(3.4) },
    { map: 'fold', x0: 12, z0: 25.6, x1: 20, z1: 29, when: (f) => held(f).length > 0, run: notYet(24.4) },
    { map: 'guys', x0: 0, z0: 0, x1: 26, z1: 26, when: (f) => !!f.guyed && !f.called, run: told },
    { map: 'serving', x0: 0, z0: 0, x1: 40, z1: 40, when: (f) => !!f.called && !f.again, run: number4 },
    { map: 'serving', x0: 0, z0: 0, x1: 40, z1: 40, when: (f) => !!f.again && !f.rolled && !f.stopped, run: rolled },
    // (What happens in between's in last.ts)
    ...['serving', 'lastpage'].map((map) => ({ map, x0: 0, z0: 0, x1: 40, z1: 120, when: (f: Record<string, boolean>) => !!f.commaed && !f.finished, run: homeagain })),
  ],
  chests: { c_farend1: { bag: { flask: 4, battery: 2 }, bolts: 420 }, c_farend2: { bag: { battery: 1, fuse: 2 }, bolts: 260, note: 10 }, c_fold1: { gear: 'mintstamp' }, c_fold2: { bag: { flask: 3, mint: 2, battery: 1 }, bolts: 380 }, c_corner: { bag: { flask: 3, battery: 2, fuse: 2 }, bolts: 300 } },
  finds: {
    fe_phone: { look: 'A phone number. It’s missing one off the end. Underneath, it says RING HER BACK, and then it says it again, harder.', bolts: 140, again: 'He writes “DID YOU?” next to it.' },
    fe_sum: { look: 'It’s a sum. It’s how much tea costs, take away how much there is in a jacket. It comes out at “TOAST”.', bag: { bun: 3 }, again: 'He checks it. It’s right.' },
    fe_flower: { look: 'It’s one of those flowers you do when you’re on the phone. It’s got ninety petals. It must have been a long call.', bag: { mint: 2 }, again: 'Ninety-one.' },
    fe_ring: { look: 'There’s a big brown ring on the ground. It goes all the way round the barrel. Somebody’s put a cup of tea down on the world.', bolts: 150, again: 'It’s still a tiny bit warm. It can’t be.' },
    fe_bowl: { look: 'GOOD BOY, it says, round the side. It’s been licked nearly off. It says OO BO.', bag: { crisps: 2 }, again: 'He fills it up.' },
    fe_tape: { look: 'PARCEL TAPE. There’s no end on it. There’s a lot of little scratches, all the way round, where somebody’s looked for the end.', bag: { fuse: 1 }, again: 'He nearly had it, then.' },
    fo_letter: { look: 'It’s a first try at one. “DEAR SIR OR MADAM. YOU HAVE HAD YOUR TURN. I HOPE IT WAS NICE. MINE WAS.” He’s crossed out “MINE WAS”.', bolts: 160, again: '“I HOPE IT WAS NICE.”' },
    fo_glue: { look: 'It’s where you lick it. It tastes of mint, and Tuesdays.', bag: { mint: 2 }, again: 'He has another lick. He wishes he hadn’t.' },
    fo_sack: { look: 'All the ones that came back. GONE AWAY. NOT KNOWN HERE. He’s written on every one: “I hope they’re all right.”', bag: { orange: 3 }, again: 'There’s one addressed to C. It’s come back eleven times.' },
    co_flowers: { look: 'He’s written what they are on little sticks. FLOWER. FLOWER. FLOWER (BLUE). FLOWER.', bolts: 90, again: 'The blue one’s his favourite. You can tell. It’s got two sticks.' },
    co_bench: { look: 'There’s a dip at one end, where somebody sits. He’s left room.', bag: { flask: 1 }, again: 'He sits in the other end. It’s quite a view, for nothing at all.' },
    gy_stove: { look: 'There’s a kettle on. It’s been on since he drew it. It’s never once boiled.', again: 'He draws it a bit of steam. It looks ever so pleased.' },
    gy_dresser: { look: 'One cup. One plate. One spoon. And a whole drawer of best china, FOR VISITORS. It’s still got the price on.', bolts: 170, again: 'He gets five of them out. It seems a shame not to.' },
    gy_shelf: { look: 'It’s one book. HOW TO DRAW PEOPLE. Somebody’s got as far as page four.', bag: { battery: 1 }, again: 'Page five’s “Hands”. Nobody ever gets past “Hands”.' },
    gy_desk: { look: 'Everybody’s name, on a list. He’s ticked them off as he’s done them. At the bottom it says GUY, and there’s no tick.', again: 'He wouldn’t have known who to send it to.' },
    gy_table: { look: 'He’s laid it for one. Then he’s moved the fork over a bit, so there’d be room.', bag: { bun: 2 }, again: 'There’s room.' },
    gy_trunk: { look: 'Drawings. They’re all of the same minute and a half. In this one he’s going left. In this one he’s jumping over a thing.', bolts: 200, again: 'He’s done the thing really well. You can see what a good jump it was.' },
    gy_plant: { look: 'It’s a real one. Goodness knows how it got in here. He’s given it the best spot.', again: 'It’s got a new leaf.' },
  },
  keys: [{ when: (f) => !!f.sealed && !f.finished, name: 'MISS LAY’S FORM', text: 'LOST: ONE ENVELOPE, USED. HAS A FELLA ON THE BACK. HAVE LOOKED EVERYWHERE. WILL CALL AGAIN. It’s been stamped eleven times.' }],
  goals: [
    [(f) => !!f.boarded && !f.farend, 'Number 4 went to THE FAR END. It’s the lift in the corner of the TICKET HALL. (RIVET might like to know about PIP, first.)'],
    [(f) => !!f.farend && !f.oxo, 'There’s a line across the way north, and nobody gets past till the game’s finished. NOUGHT and CROSS are over on the left. It’s NOUGHT’s go. There’s a spare one wants pushing onto the lit square.'],
    [(f) => !!f.oxo && !f.sealed, 'North, to where the envelope’s stuck down. There’s something big and red sat on it.'],
    [(f) => !!f.sealed && !f.corner, 'Up through THE WORKING OUT, and through the envelope. The doors are only open while somebody’s holding the handle that’s painted the same. Leave somebody holding it, and go back for them: it wants all of you at the top.'],
    [(f) => !!f.corner && !f.called, 'There’s a light on in the little house.'],
    [(f) => !!f.called && !f.finished, 'GUY’s going to the window.'],
    [(f) => !!f.finished, 'And?'],
  ],
};
