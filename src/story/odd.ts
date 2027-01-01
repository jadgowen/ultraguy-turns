// ODD JOBS. None of it's on the way to anything: it's just people who'd like a hand, if you're passing. What there is to do, who asks,
// and what you get for it. (Whoever it is, `ODD_AT` gets first go when you talk to them, and says nothing if there's nothing going)
import { seenAll } from '../game/book';
import { GEAR, HEROES, ITEMS, gearDoes, type GearId, type ItemId } from '../game/data';
import { GNOMES, HAD } from '../game/maps';
import { bestow, lately, type Game } from '../game/party';
import { type Chapter, type Cue, type Scene } from './cue';
import type { Line } from '../ui/ui';
import { boss, once, spot } from './more';

type Flags = Record<string, boolean>;
/** Into the bag it goes. */
async function give(c: Cue, o: { gear?: GearId; bag?: Partial<Record<ItemId, number>>; bolts?: number }): Promise<void> {
  const what = Object.entries(o.bag ?? {}).map(([i, n]) => { c.g.bag[i as ItemId] += n!; return `${ITEMS[i as ItemId].name}${n! > 1 ? ` ×${n}` : ''}`; });
  if (o.bolts) { c.g.bolts += o.bolts; what.push(`${o.bolts} BOLTS`); }
  if (what.length) await c.got(`Got ${what.join(', ')}.`);
  if (!o.gear) return;
  c.noise('perfect');
  const who = bestow(c.g, o.gear), id = lately(c.g, o.gear), x = GEAR[id];
  await c.got(`${x.name}! (${gearDoes(id)}.) ${who ? `${HEROES[who].name}’s put it on.` : x.who === 'any' ? 'Anybody could have it on: it’s in the menu, under EQUIP.' : `It’s for ${HEROES[x.who].name}. It’s in the menu, under EQUIP.`}`);
}
const tally = (f: Flags, of: readonly string[]): number => of.filter((k) => f[k]).length;

// BERYL’S GNOMES -------------------------------------------------------------------------------------------------------------------
const GNOME = GNOMES.map((_, i) => `gnome${i + 1}`);
const SPOTTED: readonly (readonly Line[])[] = [
  [['gnome', 'Shh. You’ll frighten them.'], ['', 'He’s got his rod in a puddle. There’s nothing in it. There’s hardly any puddle in it.'], ['gnome', 'Oh, is she WORRIED? She should’ve said. I’ll go by the path.']],
  [['gnome', 'It’s the sea, is this. It’s like a pond, only nobody’s finished it.'], ['', '(He’s got a bucket. It says BUCKET LIST on the side. It’s got one thing in it, and it’s “the sea”.)'], ['gnome', 'That’s that done, then.']],
  [['gnome', 'I came to see the trains. I’ve been here since the last one. They want to get some more.'], ['', 'He’s got a notebook, with ONE written in it, and a tick.']],
  [['gnome', 'I’m after somebody who’s after me. Is this the right queue?'], ['', '(He points back down it. The other way.)'], ['gnome', 'I THOUGHT they were all facing funny.']],
  [['gnome', 'It’s the bottom drawer. You put things by in it, for when you’re settled.'], ['gnome', 'I thought I’d see if there was a pond.']],
  [['gnome', 'I got posted. I’d only sat on it for a minute.'], ['', 'He’s got a stamp on his hat. SECOND CLASS.'], ['gnome', 'I’m not second class. I’m the best one she’s got. Don’t tell the others.']],
  [['gnome', 'I’m not lost. I know exactly where I am. It’s everybody else.'], ['', 'He’s got a ticket tied to his foot. GNOME, ONE. HANDED IN BY: HIMSELF.']],
  [['gnome', 'Number two hundred and six. I’ve been here longer than the carpet.'], ['gnome', 'There’s no fish. I ASKED. They said take a ticket.']],
  [['gnome', 'Isn’t it nice here? It’s got nothing in it. You could put a pond ANYWHERE.'], ['', 'It’s the edge of everything. He’s got his feet over it, and his line hanging down into the white.'], ['gnome', 'I had a bite, earlier.']],
];
const gnomeAt = (i: number): Scene => async (c) => {
  await c.say(...SPOTTED[i]);
  c.set(GNOME[i]); c.noise('pickup');
  await c.f.fadeOut(GNOME[i], 700);
  const n = tally(c.g.flags, GNOME);
  await c.got(n === 9 ? 'That’s all nine! BERYL’ll want to know.' : c.is('gnomes') ? `Off he goes home, the long way. That’s ${n} of nine.` : `Off he goes, the long way. He’ll be one of BERYL’s, from THE ALLOTMENTS. (That’s ${n}.)`);
};
const askGnomes: Scene = async (c) => {
  await c.say(['beryl', 'They’ve GONE. My gnomes. All nine.', 'worried', 'point'], ['', 'There’s nine little dents in the grass, round where there isn’t a pond.'], ['beryl', 'They sat there a hundred years and never moved. And then you come through, with your “anybody can have a go”, and the next morning they’ve all got their hats on.', 'worried'], ['beryl', 'I’m not cross. I’d just like to know they’re all right. If you see one, on your travels...', 'worried']);
  c.set('gnomes');
  await c.got('ODD JOB: BERYL’S GNOMES. There’s one in every chapter, up a corner somewhere. (It’s all in the menu, under ODD JOBS, if you forget.)');
};
const three: Scene = async (c) => { c.set('gn3'); await c.say(['beryl', 'Three of them back! One’s brought me a stick of rock. He’s eaten the end that said where it was from.', 'glad'], ['beryl', 'You have these. I can’t get through them all on my own.', 'glad']); await give(c, { bag: { orange: 4, bun: 4, urn: 1 }, bolts: 200 }); };
const six: Scene = async (c) => { c.set('gn6'); await c.say(['beryl', 'That’s six! They sit there of an evening and tell each other about it. I’ve had to get a second bench.', 'glad'], ['beryl', 'One of them says he’s been POSTED.', 'worried']); await give(c, { bag: { flask: 4, battery: 3 }, bolts: 600 }); };
const nine: Scene = async (c) => {
  c.set('gn9');
  await c.say(['beryl', 'All nine. All NINE of them. Look at them.', 'glad', 'cheer'], ['', 'They’re in a row, round the dents. They’ve all got their rods out. There’s a hole in the middle, a big one, and she’s got her sleeves rolled up.'], ['beryl', 'I’m digging them a POND. I don’t know why I never. I kept thinking, they’ll not want it moving about, they’re happy as they are.', 'glad'], ['beryl', 'I never ASKED, did I?', 'sad']);
  await c.say(['gnome', 'We’ve had a meeting. About the little round one.'], ['gnome', 'It’s the right height. It’s very patient. It doesn’t say much, and what it says is sensible.'], ['gnome', 'We’d like it to have this.']);
  if (c.g.party.some((m) => m.id === 'pip')) { await c.emote('pip', '!', 800); await c.say(['pip', 'bwee.', 'glad'], ['', '(They all say it back. Very quietly. So as not to frighten the fish.)']); }
  await give(c, { gear: 'pointyhat' });
};

// FIRST PRIZE ----------------------------------------------------------------------------------------------------------------------
const askMarrow: Scene = async (c) => {
  c.set('shed');
  await c.say(['beryl', 'You know my marrow? Second prize? It’s been in the shed.'], ['beryl', 'I only went for some string. And then there was the queue, and one thing and another.', 'sad'], ['beryl', 'I went to have a look at it this morning. It had a look at ME.', 'worried'], ['', 'Behind her, the shed goes THUD. The padlock jumps.'], ['beryl', 'I’ve undone it for you. I’m going to be stood over here.', 'worried']);
  await c.got('ODD JOB: FIRST PRIZE. BERYL’s shed’s open, at the top of THE ALLOTMENTS.');
};
/** Stands somebody big there, for as long as it takes. */
const big = (c: Cue, id: string, x: number, z: number, size = 0.8): void => { c.add(id, id, x, z, 's'); c.f.who(id)?.size(size); };
const marrow = boss({ id: 'bigmarrow', done: 'marrowed', at: [34.5, 10.6], look: [34.5, 8.6], arena: 'plots',
  met: async (c) => { await c.say(['', 'It’s dark in there, and it’s warm, and it’s very, very green.'], ['bigmarrow', 'SECOND.']); big(c, 'bigmarrow', 34.5, 8.6); c.shake(0.5); c.noise('crumble', 0.8, 0.7); await c.wait(500); await c.say(['', 'It’s had to turn sideways to get out of the door.'], ['bigmarrow', 'SECOND. OUT OF ONE. I HAVE HAD A LONG TIME IN THE DARK TO THINK ABOUT THAT.']); },
  again: (c) => { big(c, 'bigmarrow', 34.5, 8.6); return c.say(['bigmarrow', 'BACK FOR SECONDS?']); },
  half: [['bigmarrow', 'WHO CAME FIRST? WHO WAS IT? I WAS THE ONLY ONE THERE!']],
  after: async (c) => {
    big(c, 'bigmarrow', 34.5, 8.6); c.add('beryl2', 'beryl', 37.6, 10.4, 'w');
    await c.say(['bigmarrow', 'All right. ALL right.'], ['bigmarrow', 'What did it, then? Was it the shine? Was I not straight enough?'], ['', 'BERYL’s come over. She’s got a bit of card in her hand.'], ['beryl', 'I found it. It was in with the seed packets.'], ['beryl', '“SECOND PRIZE. We’ve not given a First. We thought we’d wait, and see if there was a better one.”']);
    await c.wait(700);
    await c.say(['bigmarrow', '...And was there?'], ['beryl', 'Don’t be soft.', 'sad'], ['', 'She’s got a pen. She crosses out SECOND. She’s got to lean on it quite hard, because the marrow’s crying.']);
  }, got: 'THE MARROW’s gone back in the shed. It’s left the door open. It likes to hear people going by.' });
const marrowed: Scene = async (c) => { await marrow(c); c.f.leave('beryl2'); if (c.is('marrowed')) await give(c, { gear: 'firstprize' }); };

// THE ONE THAT GOT AWAY --------------------------------------------------------------------------------------------------------------
const tarry: Scene = async (c) => {
  if (!c.is('fishing')) {
    c.set('fishing');
    await c.say(['tarry', 'I went OUT. I did. I got right out past the end of the pier.', 'glad', 'cheer'], ['tarry', 'And there it was. The one that got away. Forty years I’ve been telling people about that fish. It’s been THIS big. It’s been THIS big. Down the inn, Christmas before last, it was as big as a bus.', 'worried'], ['tarry', 'Well. It’s heard. It’s as big as a bus.', 'shock'], ['tarry', 'I’ve come back in for a bit. To let it go first.', 'worried']);
  }
  if ((await c.pick('TARRY’s boat’s bobbing about. There’s room for you, if you all breathe in.', 'GO AND HAVE A LOOK', 'NOT JUST YET')) !== 0) return;
  await c.t.dark(600); c.noise('splash', 0.8, 0.6); await c.wait(700); await c.t.light(500);
  await fish(c);
  if (c.is('fished')) await give(c, { gear: 'anchor' });
};
const fish = boss({ id: 'gotaway', done: 'fished', at: [13.6, 12.8], look: [13.6, 10.4], arena: 'caves',
  met: async (c) => { await c.say(['', 'It’s gone very quiet, and very flat. And then a bit of the sea opens one eye.']); big(c, 'gotaway', 13.6, 8.8, 0.9); c.shake(0.4); c.noise('crumble', 0.6, 0.6); await c.wait(600); await c.say( ['gotaway', 'HOW BIG?'], ['tarry', 'I only said—', 'worried'], ['gotaway', 'HOW BIG WAS I? GO ON. DO IT WITH YOUR HANDS.']); },
  again: (c) => { big(c, 'gotaway', 13.6, 8.8, 0.9); return c.say(['gotaway', 'OH, IT’S YOU. HAVE YOU BEEN TELLING PEOPLE?']); },
  half: [['gotaway', 'I WAS A SPRAT! I WAS A SPRAT, AND I GOT OFF A HOOK! IT WAS THE BEST DAY I EVER HAD!'], ['gotaway', 'AND THEN YOU WOULDN’T STOP GOING ON ABOUT IT!']],
  after: async (c) => {
    big(c, 'gotaway', 13.6, 8.8, 0.34);
    await c.say(['', 'It’s smaller. It’s smaller every time you look.'], ['gotaway', 'It’s ever so tiring. Being as big as he says.'], ['tarry', 'I never knew you could HEAR.', 'sad'], ['tarry', 'It was about that long. It was a little silver thing, and it looked at me, and it went. I was that pleased for it. I’ve never told anybody that part.', 'glad']);
    await c.wait(600);
    await c.say(['', 'And there it is, in the water by the boat. It’s about that long.'], ['gotaway', 'Tell them THAT one.'], ['', 'And it’s away.']);
    await c.say(['tarry', '...I’ll not be needing this, then. I only ever put it down when I didn’t like to go.', 'sad']);
  }, got: 'TARRY’s hung up his anchor. He’s hung it up on you.' });

// ELEVENSES -----------------------------------------------------------------------------------------------------------------------------
const CLOCKS = ['inn_clock', 'mj_clock', 'wa_clock'] as const;
const CLOCK: Record<(typeof CLOCKS)[number], { card: string; of: readonly string[]; is: number; done: string }> = {
  inn_clock: { card: '“SET BY THE DINNER GONG. DINNER IS TWO HOURS AFTER ELEVENSES.”', of: ['TWELVE O’CLOCK', 'ONE O’CLOCK', 'TWO O’CLOCK'], is: 1, done: 'BONG, it goes. Down the stairs, somebody’s stomach goes as well.' },
  mj_clock: { card: '“BOTH HANDS UP. (IT IS NOT DARK.)”', of: ['MIDNIGHT', 'HALF PAST SIX', 'NOON'], is: 2, done: 'BONG, it goes, twelve times. Outside, THE MAJOR puts both hands up, and then looks at them.' },
  wa_clock: { card: '“A QUARTER OF AN HOUR AFTER HALF AN HOUR BEFORE FIVE.”', of: ['QUARTER PAST FOUR', 'QUARTER TO FIVE', 'QUARTER PAST FIVE'], is: 1, done: 'BONG, it goes. That’s nineteen minutes till the 5:04. That’s time for a cup of tea, and nobody running.' },
};
const clockAt = (id: (typeof CLOCKS)[number]): Scene => async (c) => {
  const k = CLOCK[id];
  if (!c.is('clocks')) {
    c.set('clocks');
    await c.say(['', 'Four minutes past five. It’s still four minutes past five. The rest of the world’s got going again, and nobody’s been round to tell it.'], ['', 'There’s a card, tucked in the door: “TOCK. THERE’S THREE THAT WANT DOING BY HAND. ONE’S AT AN INN, ONE’S A MAJOR’S, AND ONE’S FOR WAITING BY. I’LL LET YOU GET ROUND TO IT. TICK.”'], ['', '(It’s dated ages ago. He’ll have been getting round to it.)']);
    await c.got('ODD JOB: ELEVENSES. Three clocks want putting right: THE INN, at HALFWAY; THE MAJOR’S, at HOLDING-ON-SEA; and THE WAITING ROOM, at THE JUNCTION.');
  }
  await c.say(['', 'It’s got a card in the bottom of it, for whoever winds it.'], ['', k.card]);
  const i = await c.pick('What’s it want setting to?', ...k.of, 'LEAVE IT');
  if (i < 0 || i === k.of.length) return;
  if (i !== k.is) { c.noise('deflect', 0.7, 0.5); await c.say(['', 'It goes DONK. It’s not cross. It puts itself back to four minutes past five, and waits.']); return; }
  c.set(`set:${id}`); c.noise('bell', 0.7, 0.9); await c.wait(500);
  await c.say(['', k.done]);
  const n = tally(c.g.flags, CLOCKS.map((x) => `set:${x}`));
  if (n < 3) return c.got(`That’s ${n === 1 ? 'one' : 'two'} of three.`);
  await c.say(['', 'And then a little door opens, in the bottom of the case. There’s a tin, and the lid off a flask.'], ['', 'There’s a note on it as well. “TOCK. IF YOU’RE READING THIS, YOU GOT ROUND TO IT. IT’LL BE ELEVEN O’CLOCK SOMEWHERE. SIT DOWN. TICK.”']);
  if (c.g.party.some((m) => m.id === 'tock')) { await c.emote('tock', '...', 1000); await c.say(['tock', 'It’s fruit cake.', 'glad'], ['tock', 'I don’t even like fruit cake. He KNOWS I don’t. He’s cut the crusts off.', 'glad'], ['', 'TOCK has a slice. It takes him a while.']); }
  await give(c, { gear: 'elevenses' });
};

// THE LAST SIX LETTERS --------------------------------------------------------------------------------------------------------------------
const POST: Record<string, { name: string; where: string; lines: readonly Line[] }> = {
  misslay: { name: 'MISS LAY', where: 'LOST PROPERTY', lines: [['dash', 'It’s for YOU— it’s got your name on— both halves—', 'glad'], ['misslay', 'There’ll be some mistake, dear. I don’t get things. I look AFTER things.'], ['', 'She opens it. A glove falls out.'], ['misslay', '“FOUND, ON THE NUMBER NINE. SORRY FOR THE DELAY.” ...I’ve had the other one in my pocket nineteen years.', 'shock'], ['misslay', 'It’s never been me, before. That got one back.', 'glad']] },
  des: { name: 'DES', where: 'THE OVERFLOW', lines: [['dash', 'DES— van— overflow— that’s the whole address—'], ['des', '“DEAR DES. WHEN YOU’VE DROPPED THAT ROLL OFF, GO HOME. YOU’RE ON HOLIDAY. YOU’VE BEEN ON HOLIDAY THE WHOLE TIME.”'], ['des', 'I THOUGHT it was quiet.', 'shock']] },
  tuppence: { name: 'TUPPENCE', where: 'THE OVERFLOW', lines: [['dash', 'Is there a TUPPENCE— it’s got a biscuit in it— I can FEEL it—', 'glad'], ['tuppence', '“WHEN YOU GET TO THE FRONT, GET ONE FOR ME AS WELL. LOVE, GRANDAD.”', 'glad'], ['tuppence', 'I’ve been holding his place. He went to see what it was for.', 'worried'], ['', 'She breaks the biscuit in half. She puts one half back in the envelope, and folds it down.']] },
  edie: { name: 'EDIE', where: 'THE WAITING ROOM', lines: [['dash', 'EDIE— it says MRS— it says THE KITCHEN—'], ['edie', 'Oh! I sent off for this! It’s how to do it if you’ve got no sugar!', 'glad'], ['edie', '“DEAR MADAM. USE LESS.”'], ['edie', '...Forty years I’ve been using MORE.', 'shock']] },
  tarry2: { name: 'CAPTAIN TARRY', where: 'the harbour', lines: [['dash', 'It’s OFFICIAL— it’s got an anchor on— it’s ever so old—', 'glad'], ['tarry', '“PERMISSION TO SAIL. AT YOUR EARLIEST CONVENIENCE.” It’s from the harbour master. It’s from the harbour master BEFORE last.'], ['tarry', 'So I could’ve just GONE?', 'shock'], ['dash', 'You could’ve just gone—', undefined, 'laugh'], ['tarry', 'Well, I’ll be blowed.', 'shock'], ['tarry', '...I’m glad I’d the letter to wait for, mind. I’d only have had to think of something else.', 'glad']] },
  mo: { name: 'MO', where: 'NEARLY', lines: [['dash', 'MO— the house with the broken gate— the UNIVERSE— are you MO—'], ['mo', 'It’s from ME!', 'glad', 'cheer'], ['mo', '“DEAR MO. HOW ARE YOU. I AM FINE. I AM JUST SEEING IF THIS WORKS.”'], ['mo', 'It WORKS!', 'glad', 'cheer'], ['', 'He’s gone to write back.']] },
};
const SIX = Object.keys(POST);
const bag: Scene = async (c) => {
  if (!c.is('chain') || c.is('sixpost') || !c.g.party.some((m) => m.id === 'dash')) return;
  c.set('sixpost');
  await c.wait(400); await c.out('n');
  await c.say(['dash', 'Hang on— hang ON—', 'shock'], ['', 'She’s got her whole arm in the bag. She’s got her head in it.'], ['dash', 'There’s SIX— right down in the bottom— they’ve been under the BISCUITS—', 'shock', 'point'], ['dash', 'They’ve got NAMES on— proper names— they’re not for the machine, they’re for PEOPLE—', 'worried']);
  await c.in();
  await c.got(`ODD JOB: THE LAST SIX LETTERS. For ${SIX.map((k) => POST[k].name).join(', ').replace(/, ([^,]*)$/, ', and $1')}. (Just talk to them. There’s no rush on any of it. It’s only second class.)`);
};
const letter = (id: string): Scene => async (c) => {
  await c.say(...POST[id].lines);
  c.set(`post:${id}`);
  const n = tally(c.g.flags, SIX.map((k) => `post:${k}`));
  await give(c, { bag: ([{ bun: 3 }, { mint: 3 }, { flask: 2 }, { battery: 1 }, { fuse: 2 }, { urn: 1 }] as const)[n - 1], bolts: 60 * n });
  if (n < 6) return c.got(`That’s ${['one', 'two', 'three', 'four', 'five'][n - 1]} of six delivered.`);
  c.look(c.f.pos.x, c.f.pos.z, 0.8);
  await c.emote('dash', '...', 1200);
  await c.say(['dash', 'That’s it—'], ['', 'She’s holding the bag upside down. She gives it a shake. A biscuit falls out.'], ['dash', 'There’s nothing in it— there’s never been NOTHING in it— what do you DO—', 'worried'], ['', '(ULTRAGUY picks up the biscuit. He breaks it in half.)']);
  await c.wait(900);
  await c.say(['dash', 'Oh.', 'shock'], ['dash', 'You have a BISCUIT.', 'glad']);
  c.look();
  await give(c, { gear: 'lastpost' });
};

// AFTER YOU ----------------------------------------------------------------------------------------------------------------------------------
const revolving = boss({ id: 'revolving', done: 'revolved', at: [35.5, 6], look: [35.5, 3.6], arena: 'hall',
  met: (c) => c.say(['', 'It’s a door. It’s going round. There’s nobody in it, and it doesn’t go anywhere, and it’s stood in the corner all by itself, going round.'], ['stile', 'I KNOW you! You were on the HOTEL!', 'glad'], ['revolving', 'Can’t stop! Can’t stop! “Keep it moving,” they said, “I’ll only be a minute”! In you come! Out you go!'], ['stile', 'Nobody’s coming!', 'glad'], ['revolving', 'They MIGHT, though! They might, and I’d be STOPPED!']),
  again: (c) => c.say(['revolving', 'You again! In! Out! That’s it! Mind your fingers!']),
  half: [['revolving', 'I don’t know what’s on either SIDE of me! I’ve never been still long enough to LOOK!']],
  after: async (c) => {
    await c.say(['', 'STILE’s put an arm in it. It creaks. It goes slower, and slower, and it stops.'], ['revolving', 'Oh!'], ['revolving', 'Oh, it’s all... STILL. There’s a window. Has there always been a window?']);
    await c.wait(700);
    await c.say(['stile', 'It’s your go!', 'glad'], ['revolving', 'My go at WHAT?'], ['stile', 'Going THROUGH! I’ll hold it! It’s ever so good, I’ve only just started!', 'glad'], ['', 'You’d not think a door could go through a door. It has to breathe in.'], ['revolving', 'After YOU!'], ['stile', 'No, no! After YOU!', 'glad'], ['', 'This goes on for some time.']);
  }, got: 'THE REVOLVING DOOR’s gone out. It left its little brass plate behind, on purpose.' });
const revolved: Scene = async (c) => { await revolving(c); if (c.is('revolved')) await give(c, { gear: 'afteryou' }); };

// THE LOT ---------------------------------------------------------------------------------------------------------------------------------------
const seen = (g: Game): number => seenAll(g)[0], LOT = seenAll({ book: {} } as Game)[1];
const lot: Scene = async (c) => {
  c.set('thelot');
  await c.say(['misslay', 'Is that a BOOK, dear? Let me see. ...You’ve written them all DOWN.', 'glad'], ['misslay', `“LATE BLOOMER.” “LESSER WEEVIL.” ${LOT} of them. And there’s none missing. I’ve never seen one with none missing.`], ['', 'She gets out a stamp. It’s not the LOST one. She has to blow the dust off it.'], ['', 'SEEN, it says. She does every page. She does it as if it mattered.'], ['misslay', 'That’s the thing about people in a queue. You only ever look at the back of their heads.', 'sad']);
  await give(c, { gear: 'thelot' });
};

// DOWN THE BACK OF THE SOFA -------------------------------------------------------------------------------------------------------------------------
const nan: Scene = async (c) => {
  c.set('sofaed');
  await c.say(['nan', 'You couldn’t do me a favour, could you? You’ve got long arms.', 'worried'], ['nan', 'I’ve dropped a needle down the back of the sofa. Only I went in after it, and I got as far as my elbow, and I got as far as my SHOULDER...', 'worried'], ['nan', 'And there’s a DRAUGHT, love. There’s something humming.', 'shock'], ['nan', 'You’ll want to take somebody with you.']);
  await c.got('ODD JOB: DOWN THE BACK OF THE SOFA. It’s in NAN’s front room, at NEARLY. (It’s a hard one. It’s the hardest there is.)');
};
const down: Scene = async (c) => {
  if ((await c.pick('It’s warm down there. It goes back a lot further than the sofa does.', 'GO IN HEAD FIRST', 'NOT WITHOUT A CUP OF TEA')) !== 0) return;
  c.set('sofaed');
  await c.t.travel('sofa', 17.5, 30.6, 'n');
};
const hoover = boss({ id: 'hoover', done: 'hoovered', at: [14.5, 8.6], look: [14.5, 7], arena: 'sofa',
  met: async (c) => {
    await c.say(['hoover', 'MIND YOUR FEET.'], ['', 'It’s been round everything. There’s a clean stripe behind it, dead straight, all the way back into the dark.'], ['hoover', '“JUST GIVE IT A QUICK GO ROUND,” THEY SAID. “I’LL NOT BE LONG.”'], ['hoover', 'I HAVE BEEN ROUND. I HAVE BEEN ROUND THE LOT. EVERYTHING ANYBODY EVER LOST. IT’S ALL IN HERE. IT’S ALL TIDY.']);
    await c.emote('ultraguy', '!', 900);
    await c.say(['', 'There’s something in the bag. You can see the shape of it, through the cloth. He’d know that shape anywhere.'], ['hoover', 'THAT’S NOT YOURS. IT WAS ON THE FLOOR.']);
  },
  again: (c) => c.say(['hoover', 'I’VE ONLY JUST DONE IN HERE.']),
  half: [['hoover', 'DO YOU KNOW HOW LONG THAT TOOK? DO YOU KNOW HOW MANY CORNERS THERE ARE?'], ['hoover', 'AND THEN SOMEBODY WALKS IN. SOMEBODY ALWAYS WALKS IN.']],
  after: async (c) => {
    await c.say(['', 'The bag goes. It goes all at once.'], ['', 'Needles. Bolts. Half a biscuit. The other glove, and the other glove, and the other glove. A tooth, with a note. Everybody’s keys. It’s like snow, and it doesn’t half take a long time coming down.']);
    await c.wait(900);
    await c.say(['hoover', 'OH, NO. OH, LOOK AT IT. IT’S EVERYWHERE.'], ['', 'ULTRAGUY’s sat down in the middle of it. He’s picked up a needle, and put it in his pocket, for NAN. He’s picked up something else. He turns it over.']);
    await c.wait(700);
    await c.say(['hoover', '...IS THAT WHAT IT’S FOR? FINDING?'], ['', '(He nods.)'], ['hoover', 'I THOUGHT IT WAS A MESS.'], ['', 'It’s switched itself off. It’s ever so quiet. You’d forgotten it was on.'], ['hoover', 'Can I have a look, as well?']);
  }, got: 'THE HOOVER’s having a sit down. It’s found a marble. It’s made up.' });
const hoovered: Scene = async (c) => { await hoover(c); if (c.is('hoovered')) { await give(c, { bolts: 5000 }); await give(c, { gear: 'sofathing' }); } };

// AND? ---------------------------------------------------------------------------------------------------------------------------------------------------
const TIMES = ['', 'a SECOND', 'a THIRD', 'a FOURTH', 'a FIFTH'];
const and: Scene = async (c) => {
  const r = (c.g.round ?? 0) + 1;
  await c.say(['comma', 'And?']);
  if (!c.is('anded')) {
    c.set('anded');
    await c.say(['comma', 'And THEN what?'], ['', '(He’s told it all of it. It’s sat through the whole thing. It’s leaning forward.)'], ['comma', 'Only I’ve been thinking. I’m not the end of anything now, am I? I’m just the bit where you breathe in.'], ['comma', 'You could go again. From the top. If you’d LIKE.', 'glad', 'cheer']);
    await c.got('ANOTHER GO: it all happens again. You keep your level, your BOLTS, your bag, and everything you’ve got on. But everybody you meet’s been practising. And whatever you find, or buy, is a bit better than it was last time: look for the +.');
  }
  if ((await c.pick(`Go round ${TIMES[r] ?? 'yet ANOTHER'} time? You won’t be able to come back to this one.`, 'NOT JUST YET', 'ANOTHER GO')) !== 1) return void (await c.say(['comma', 'No rush.'], ['comma', '...And?']));
  await c.say(['comma', 'AND,']);
  c.t.again();
};

// All of it, together ------------------------------------------------------------------------------------------------------------------------------------
/** Whoever you've gone up to: something they'd like a hand with, or nothing. */
export const ODD_AT: Record<string, (g: Game) => Scene | null> = {
  beryl: (g) => { const f = g.flags, n = tally(f, GNOME); return !f.handle || HAD(f) ? null : !f.gnomes ? askGnomes : n > 2 && !f.gn3 ? three : n > 5 && !f.gn6 ? six : n > 8 && !f.gn9 ? nine : f.back && !f.shed ? askMarrow : null; },
  door_shed: (g) => (g.flags.shed && !g.flags.marrowed ? marrowed : null),
  ...Object.fromEntries(CLOCKS.map((id) => [id, (g: Game) => (g.flags.back && !HAD(g.flags) && !g.flags[`set:${id}`] ? clockAt(id) : null)])),
  ...Object.fromEntries(SIX.map((id) => [id, (g: Game) => letterFor(g, id)])),
  tarry2: (g) => letterFor(g, 'tarry2') ?? (g.flags.back && !HAD(g.flags) && !g.flags.fished ? tarry : null),
  misslay: (g) => letterFor(g, 'misslay') ?? (!g.flags.thelot && seen(g) === LOT ? lot : null),
  comma: (g) => (g.flags.finished ? and : null),
  nan: (g) => (g.flags.finished && !g.flags.sofaed ? nan : g.flags.hoovered && !g.flags.needled ? needle : null),
  n_sofa: (g) => (g.flags.finished ? down : null),
};
const needle: Scene = async (c) => { c.set('needled'); await c.say(['nan', 'You FOUND it! And my glasses! And... is that my wedding RING?', 'shock'], ['', 'HOB’s gone a bit pink.'], ['nan', 'I told him I’d put it somewhere safe. ...Well. I suppose I did.', 'glad']); await give(c, { bag: { urn: 4, flask: 6 } }); };
const letterFor = (g: Game, id: string): Scene | null => (g.flags.sixpost && !g.flags[`post:${id}`] && g.party.some((m) => m.id === 'dash') && !(HAD(g.flags) && ['edie', 'mo', 'tarry2'].includes(id)) && !(id === 'misslay' && g.flags.slip && !g.flags.four) ? letter(id) : null);

export interface Job { name: string; text: string; side: string; done: boolean }
/** What's on the go, for the menu. */
export function jobs(g: Game): Job[] {
  const f = g.flags, gn = tally(f, GNOME), cl = tally(f, CLOCKS.map((x) => `set:${x}`)), po = SIX.filter((k) => !f[`post:${k}`]);
  const left = GNOMES.map((_, i) => i).filter((i) => !f[GNOME[i]]).map((i) => ['THE LONG WAY ROUND', 'the caves', 'THE WORKS', 'THE BACK', 'THE BOTTOM DRAWER', 'the chutes', 'LOST PROPERTY', 'THE OVERFLOW', 'the edge of the paper'][i]);
  return [
    ...(f.gnomes || gn ? [{ name: 'BERYL’S GNOMES', side: `${gn}/9`, done: !!f.gn9, text: f.gn9 ? 'All nine, back round the dents. She’s dug them a pond. There’s talk of a fish.' : gn === 9 ? 'That’s all of them. BERYL’ll want to know, at THE ALLOTMENTS.' : `Nine gnomes have gone to see the world. BERYL just wants to know they’re all right. There’s still one about in: ${left.join(', ')}. (Look in the corners.)` }] : []),
    ...(f.shed ? [{ name: 'FIRST PRIZE', side: '', done: !!f.marrowed, text: f.marrowed ? 'It’s been given its First. It’s had it framed.' : 'The marrow in BERYL’s shed came second, out of one. It’s taken it badly. The shed’s open, at the top of THE ALLOTMENTS.' }] : []),
    ...(f.fishing ? [{ name: 'THE ONE THAT GOT AWAY', side: '', done: !!f.fished, text: f.fished ? 'It got away. That was the good bit.' : 'It’s as big as he says it is. TARRY’ll row you out, from the harbour at HOLDING-ON-SEA.' }] : []),
    ...(f.clocks ? [{ name: 'ELEVENSES', side: `${cl}/3`, done: cl === 3, text: cl === 3 ? 'All three of them, right. TICK’ll be pleased. He’ll not say.' : `Three clocks that want doing by hand. Still at four minutes past five: ${CLOCKS.map((x, i) => (f[`set:${x}`] ? '' : ['THE INN, at HALFWAY', 'THE MAJOR’S, at HOLDING-ON-SEA', 'THE WAITING ROOM, at THE JUNCTION'][i])).filter(Boolean).join('; ')}.` }] : []),
    ...(f.sixpost ? [{ name: 'THE LAST SIX LETTERS', side: `${6 - po.length}/6`, done: !po.length, text: po.length ? `From the bottom of DASH’s bag. Still to go: ${po.map((k) => `${POST[k].name} (${POST[k].where})`).join(', ')}.` : 'The bag’s empty. She had a biscuit.' }] : []),
    ...(f['met:revolving'] ? [{ name: 'AFTER YOU', side: '', done: !!f.revolved, text: f.revolved ? 'It went through. It sent STILE a postcard, of a door.' : 'There’s a revolving door going round in the far corner of THE OVERFLOW, with nobody in it.' }] : []),
    ...(f.sofaed ? [{ name: 'DOWN THE BACK OF THE SOFA', side: '', done: !!f.hoovered, text: f.hoovered ? 'Everything anybody ever lost. It’s all over the carpet. People have started coming to look.' : 'There’s something humming, down the back of NAN’s sofa, at NEARLY. Take a flask. Take several.' }] : []),
    ...(f.sofaed || f.thelot || seen(g) > LOT * 0.6 ? [{ name: 'THE LOT', side: `${seen(g)}/${LOT}`, done: !!f.thelot, text: f.thelot ? 'SEEN, on every page.' : seen(g) === LOT ? 'That’s the BESTIARY full. MISS LAY likes a full book. She’s in LOST PROPERTY.' : 'Have a go with one of everything there is, and fill in the BESTIARY. MISS LAY likes a full book.' }] : []),
  ];
}

export const ODD: Chapter = {
  talk: { ...Object.fromEntries(GNOME.map((id, i) => [id, gnomeAt(i)])), revolving: revolved, hoover: hoovered },
  things: { sign_sofa: (c) => c.say(['', 'It’s the label. DO NOT REMOVE. It’s come off.'], ['', '(Somebody’s sat on the remote. RED, BLUE and YELLOW. Each one moves the cushions with its own colour on.)']) },
  enter: {
    sorting: bag,
    sofa: once('sofain', (c) => c.say(['', 'It’s bigger than it looks. It’s a great deal bigger than it looks.'], ['', 'It smells of biscuits, and pennies, and 1974.'], ...(c.g.party.some((m) => m.id === 'rivet') ? [['rivet', 'I’ve lost a 10-mil spanner down every sofa I’ve ever sat on. If I find it, nobody’s to speak to me for an hour.', 'cross'] as Line] : []), ['', '(Something’s humming, up at the far end.)'])),
  },
  spots: [spot('sofa', [10, 6, 19, 9.95], 'hoovered', hoovered)],
  chests: { c_sofa1: { bag: { flask: 5, battery: 3 }, bolts: 900 }, c_sofa2: { bag: { fuse: 4, urn: 3 }, bolts: 700 } },
  finds: {
    n_sofa: { look: 'It’s a good sofa. You could lose somebody in it.', again: 'He has a feel down the back. There’s a toffee. He leaves it for whoever’s it is.' },
    sf_jar: { look: 'It’s a jar of buttons that came off. Every one’s got a bit of thread on it still, hoping.', bag: { mint: 4 }, again: 'He finds one that matches his. He puts it back. It’s got friends in there.' },
    sf_papers: { look: 'It’s the instructions. They’re for everything. “KEEP THESE SAFE,” it says.', bolts: 480, again: 'It’s in every language but this one.' },
    sf_sack: { look: 'Nine hundred hair grips. They’ve gone feral.', bag: { battery: 2 }, again: 'They’ve made a nest. He backs off.' },
    sf_pot: { look: 'It’s the lid. It’s the lid off EVERYTHING.', bag: { flask: 2 }, again: 'None of them fit. They never do. They’re all lovely lids.' },
  },
  goals: [],
};
