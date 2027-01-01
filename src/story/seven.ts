// CHAPTER SEVEN: LOST PROPERTY. It's not where things go when nobody wants them. It's where they go to be called for.
import { bestow } from '../game/party';
import { chat, type Chapter, type Cue, type Scene } from './cue';
import { nextIs } from './six';

const lostIn: Scene = async (c) => {
  if (c.is('lost')) return;
  c.set('lost');
  await c.card('CHAPTER SEVEN', 'LOST PROPERTY');
  await c.t.light(900);
  c.tune('lost');
  await c.wait(400);
  await c.walk('ultraguy', 16, 11.6, 3);
  await c.out('n');
  c.add('n7', nextIs(c), 17.6, 12.6, 'n');
  c.look(13.6, 9.6, 0.95);
  await c.say(
    ['misslay', 'Good morning. LOST PROPERTY. I’m MISS LAY. What have you lost?', 'glad'],
    ['cull', 'A MAYOR. A SHOPKEEPER. A MILLER, AND HIS WIFE. A CLOCK, IN PART. A GREAT MANY PEOPLE, AND A TUESDAY.', 'sad', 'point'],
    ['misslay', 'And when did you last see them?'],
    ['dash', 'This morning— I gave them all a letter— it was me— I did it—', 'sad'],
    ['misslay', 'Mm. Colour?'],
    ['cull', '...GREY.', 'sad'],
  );
  await c.emote('misslay', '...', 900);
  await c.say(
    ['misslay', 'Then they’re not lost, dear. They’re finished with. That’s a different form.'],
    ['misslay', 'The van goes round on Friday. They come in through the back, and I find them a shelf, and I dust them. I do dust them. Nobody can say I don’t dust them.', 'worried'],
    ['next', 'what’s lost?'],
    ['misslay', 'Lost is when it’s still there, and somebody’s looking for it. Forgotten is when it’s still there, and nobody is.'],
    ['next', '...i was that one.', 'sad'],
  );
  await c.wait(700);
  await c.say(
    ['misslay', 'Well. You can’t go in the back. It’s STAFF, and it’s things that have been handed in. You’re neither.'],
    ['cull', 'COULD WE HAND IN PIP?'], ['pip', 'BWEE!', 'cross'], ['cull', 'ONLY BRIEFLY.', 'glad'],
    ['misslay', 'You could HELP, I suppose. I’m not allowed to turn away help. There’s eight drawers of odd socks, there. I’ve been at them since I was a girl. There’s four pairs in there, and I never can remember which drawer I’ve just looked in.', 'worried'],
    ['', '(Open two. If they match, they’ll stay open. If they don’t, they won’t.)'],
  );
  await c.in(); c.gone('n7'); c.look();
};
const socks: Scene = async (c) => {
  c.noise('clear');
  c.look(13, 8.4, 0.92);
  await c.say(['', 'Four pairs. She comes round the counter. She lays them all out in a row, and puts her glasses up, and has a look at them.'], ['misslay', 'Well, look at that. Look at you. You found each other.', 'glad', 'cheer']);
  await c.emote('misslay', '!', 900);
  await c.say(['misslay', 'I haven’t had a thing go OUT of here in forty years. It’s only ever in. People put things down, and they mean to come back.', 'sad'], ['misslay', 'You take a pair. No, go on. Not a MATCHING pair, I’ve only just got them straight. There’s two more here that never had anybody. They can have each other.', 'glad']);
  bestow(c.g, 'oddsocks');
  await c.got('Got A PAIR OF ODD SOCKS. One’s got whales on. The other’s just got a look about it.');
  await c.say(['misslay', 'It’s through there. THE STACKS. The shelves roll, so mind your fingers. Whoever sends all the letters, his paperwork’s right up at the top, in with THE AUDIT.', undefined, 'point'], ['misslay', '...I wouldn’t bother THE AUDIT. It’s counting.', 'worried']);
  c.look();
};

const stacksIn: Scene = async (c) => {
  if (c.is('stacks')) return;
  c.set('stacks');
  await c.wait(400); await c.out('n');
  await c.say(
    ['cull', 'ALPHABETICAL. THEN BY SIZE. THEN BY HOW SORRY YOU WERE.'], ['cull', 'I AM VERY COMFORTABLE HERE.', 'glad'],
    ['dash', 'It’s all SHELVES— where’s the way up—', 'worried', 'up'], ['cull', 'THE SHELVES ARE THE WAY UP. EACH HANDLE MOVES THE ONES THAT ARE PAINTED TO MATCH. IT OPENS SOME, AND IT SHUTS SOME. IT IS CALLED BEING ORGANISED.', undefined, 'point'],
    ['', '(There’s a yellow handle, over on the right.)'],
  );
  await c.in();
};

/** There were eleven ducks. The list said ten. */
const bill: Scene = async (c) => {
  if (c.is('billed')) return c.is('culled') ? undefined : chat('bill', [[['bill', 'quack.'], ['cull', 'HE SAYS IT IS THE BLUE ONE NEXT. HE DOES NOT KNOW THAT. HE IS A DUCK.', 'glad']], [['bill', 'quack.'], ['cull', 'I KNOW. I SAID SO AT THE TIME.']]]);
  c.set('billed');
  c.look(19.4, 19, 0.88);
  await c.out('n');
  await c.say(['', 'It’s a different sort of shelf, this one. The labels are all in the same handwriting. It’s very neat. It’s all in capitals.']);
  await c.say(['dash', '“BENCH. DELETED.” “FOOTPATH. DELETED.” “HALF A PIER. DELETED.” “ONE DUCK—” who DOES that— who deletes a DUCK—', 'shock'], ['', 'Nobody says anything.']);
  await c.emote('cull', '...', 1500);
  await c.say(['cull', 'THERE WERE ELEVEN DUCKS. THE LIST SAID TEN.']);
  await c.walk('bill', 19.6, 18.2, 1.6);
  await c.say(['bill', 'quack.']);
  await c.wait(700);
  await c.say(
    ['cull', 'HELLO, BILL.', 'shock'], ['cull', 'I DID NOT KNOW IT WENT ANYWHERE. I THOUGHT IT WAS JUST GONE. I THOUGHT THAT WAS WHAT DELETED WAS.', 'sad'],
    ['cull', 'I HAVE BEEN PUTTING THINGS BACK. I HAVE DONE SEVEN. YOU WERE GOING TO BE EIGHT. I COULD NOT GET THE FEET RIGHT.', 'sad'],
    ['bill', 'quack.'],
  );
  await c.wait(400);
  await c.say(['', 'BILL has a look at CULL’s drawing of his feet. It’s not a bad drawing. He walks round it, twice. Then he goes and sits on CULL’s foot.'], ['cull', '...HE IS SITTING ON ME.', 'glad'], ['cull', 'NOBODY MOVE.', 'worried']);
  await c.emote('ultraguy', '!', 900);
  await c.say(['', '(They don’t move for about ten minutes.)'], ['cull', 'I AM SORRY ABOUT THE POND, BILL.', 'sad'], ['bill', 'quack.'], ['cull', 'EIGHT.', 'glad']);
  bestow(c.g, 'billfeather');
  await c.got('Got BILL’S FEATHER. He’s got others.');
  await c.in(); c.look();
};

/** Whether it's there or not. */
let ruled = 0;
const RED = ['#e8303a', '#ff2030'];
/** A red line, across the floor, coming on. */
async function rule(c: Cue, from: number, to: number, ms: number): Promise<void> {
  const t0 = performance.now(), me = ++ruled;
  for (;;) { const k = Math.min(1, (performance.now() - t0) / ms), z = from + (to - from) * k - 0.5; if (me !== ruled) return; c.f.world.join([{ x: 8, z }, { x: 21, z }], RED); if (k >= 1) return; await c.wait(30); }
}

/** It's got to come out even. */
const audit: Scene = async (c) => {
  await c.walk('ultraguy', 15, 9.4, 3);
  c.look(15, 6, 0.95);
  await c.out('n');
  if (!c.is('auditmet')) {
    c.set('auditmet');
    await c.say(['audit', 'FOUR THOUSAND AND NINE. FOUR THOUSAND AND TEN. FOUR THOUSAND AND ELEVEN. FOUR THOUSAND AND TWELVE.']);
    await c.wait(600);
    await c.say(['audit', '...FOUR THOUSAND AND THIRTEEN.']);
    c.shake(0.4); c.noise('powerDown', 0.7);
    await c.say(
      ['audit', 'NO. NO, NO. THERE ARE FOUR THOUSAND AND TWELVE THINGS. IT SAYS SO. IT HAS ALWAYS SAID SO.'], ['audit', 'SOMEBODY HAS MADE ONE MORE, AND NOT WRITTEN IT DOWN.'],
      ['cull', 'WHO TOLD YOU TO COUNT?', 'cross'], ['audit', 'HE SAID, “MAKE SURE IT’S ALL THERE, I’LL BE BACK IN A BIT.” SO I AM MAKING SURE. I HAVE MADE SURE ELEVEN THOUSAND TIMES.'],
      ['audit', 'IT DOES NOT ADD UP. ONE OF YOU DOES NOT ADD UP. HOLD STILL.'],
    );
  } else await c.say(['audit', 'FROM THE TOP, THEN. ONE.']);
  c.t.save();
  await c.fight(['audit'], 'stacks', { boss: true, tune: 'boss' });
  c.set('audited');
  c.tune(null);
  c.look(15, 10.4, 0.96);
  await c.out('n');
  c.add('n7', nextIs(c), 15, 11.8, 'n');
  await c.say(
    ['audit', 'ALL RIGHT. ALL RIGHT. I AM SITTING DOWN.'], ['dash', 'So that’s that— good fight— is there a lift—', 'glad', 'point'],
    ['audit', 'YOU DO NOT UNDERSTAND. I HAVE ALREADY DRAWN THE LINE. I DREW IT BEFORE YOU HIT ME. I CANNOT RUB OUT. I AM IN PEN.'],
  );
  c.noise('powerDown', 1.3);
  void rule(c, 6.9, 7.6, 2600);
  await c.say(
    ['', 'There’s a red line, across the floor. It’s moving. It isn’t moving very fast.'],
    ['audit', 'THINGS WRITTEN DOWN: FOUR THOUSAND AND TWELVE. THINGS THERE ARE: FOUR THOUSAND AND THIRTEEN. IT WANTS ONE CROSSED OUT, AND IT WANTS THE ONE THAT WAS NEVER WRITTEN DOWN.'],
    ['next', 'is it me?', 'worried'],
  );
  await c.wait(700);
  await c.say(['audit', 'IT IS NOTHING PERSONAL.'], ['next', 'no. it never is.', 'sad']);
  c.tune('tender');
  c.f.gather();
  await c.walk('ultraguy', 16.8, 8.9, 6);
  void rule(c, 7.6, 8.3, 2200);
  await c.say(['', 'ULTRAGUY’s stood in front of it. It goes round him. He’s in the book. He’s on the first page.'], ['', 'PIP flies straight at it, and out the other side. PIP’s in the book as well. Under SPARES.']);
  c.wide(); void c.walk('n7', 13.3, 12, 2).then(() => c.face('n7', 'e'));
  await c.walk('cull', 15, 10.2, 1.8);
  c.face('cull', 'n'); c.look(15, 9.8, 0.72);
  await c.say(['cull', 'EXCUSE ME.'], ['cull', 'I KNOW HOW THIS WORKS. I USED TO DO IT.']);
  await c.wait(500);
  await c.say(
    ['cull', 'IT WANTS ONE THING CROSSED OUT. THAT IS ALL IT WANTS. IT DOES NOT MIND WHICH. THEY NEVER DO.'],
    ['dash', 'CULL— no— come out of the way—', 'shock'],
    ['cull', 'I HAVE CROSSED OUT TWO HUNDRED AND SIX THINGS. I HAVE PUT BACK EIGHT.'], ['cull', 'THIS WOULD BE NINE.'],
  );
  await c.emote('ultraguy', '!', 900);
  await c.say(['cull', 'NEXT. HOLD THIS.'], ['', 'It’s his pencil.'], ['next', 'you said i could only hold it when it’s not dangerous.', 'worried']);
  await c.wait(900);
  await c.say(['cull', 'IT IS NOT DANGEROUS. I AM STANDING IN FRONT OF IT.']);
  await c.wait(900);
  await c.say(['cull', 'I SHOULD LIKE IT WRITTEN DOWN THAT I AM NOT AFRAID.', 'worried'], ['audit', 'THERE IS NO COLUMN FOR THAT.'], ['cull', 'THEN PUT IT IN THE MARGIN.']);
  await rule(c, 8.3, 10.3, 2400);
  c.noise('deflect', 0.5);
  c.shake(0.9); c.t.flash(); c.all('gasp', 'dash', 'pip', 'ultraguy');
  await c.say(['cull', 'OH.', 'shock'], ['cull', 'IT IS NOT LIKE ANYTHING. IT IS ONLY A BIT DRAUGHTY.']);
  void c.walk('ultraguy', 15.9, 10.1, 5).then(() => c.act('ultraguy', 'hug')); void c.walk('pip', 14.2, 10.1, 4);
  const go = c.f.fadeOut('cull', 5200);
  await c.wait(1500);
  await c.say(['cull', 'SOMEBODY WILL HAVE TO FEED THE DUCK.', 'sad']);
  await go;
  c.face('ultraguy', 'w'); c.all('slump', 'ultraguy', 'pip'); c.act('dash', 'sit');
  ruled++; c.f.world.join([]);
  c.g.party = c.g.party.filter((m) => m.id !== 'cull'); c.set('culled');
  await c.wait(2200);
  await c.say(['audit', 'FOUR THOUSAND AND TWELVE.'], ['audit', '...BALANCED.']);
  await c.wait(1600);
  await c.say(['audit', 'I THOUGHT I WOULD LIKE THAT MORE.']);
  await c.emote('n7', '...', 1600);
  await c.say(['next', 'he’s left it sharp.', 'sad']);
  await c.wait(700);
  await c.say(
    ['dash', 'His letter— I’ve still got his LETTER— he never had it— it’s not been opened—', 'sad'],
    ['dash', 'So he’s not— you’re not FINISHED if you’ve not had your letter— that’s the RULES— that’s the whole POINT of the—', 'shock'],
    ['pip', 'bwee?', 'worried'], ['dash', 'I’m going to be SO late with this— I’m going to be the latest anybody’s ever BEEN—', 'worried'],
  );
  c.add('lay', 'misslay', 12.4, 18.4, 'n');
  await c.walk('lay', 12.4, 12.2, 2.6);
  await c.say(['misslay', 'I heard it go quiet.', 'sad'], ['', 'She looks at the floor, where he was. She gets out a label, and a pen, and she writes on it for quite a long time.']);
  c.look(9.6, 10.6, 0.92);
  await c.walk('lay', 7, 10.7, 2);
  c.face('lay', 'n');
  await c.say(['', 'CULL. ONE. MUCH LOVED. HANDS OFF. *WILL BE CALLED FOR.*'], ['', 'She ties it on an empty shelf. It’s a good one. It’s the one nearest the door.'], ['misslay', 'That’s what it’s FOR, you know, all this. It isn’t where things go when nobody wants them. It’s where they go so there’s somewhere to come and ask.', 'glad']);
  c.add('b7', 'bill', 10, 18.6, 'n');
  await c.walk('b7', 5.6, 10.9, 2.6);
  c.face('b7', 's');
  void c.hop('b7', 1, 0.25);
  await c.say(['bill', 'quack.'], ['', 'He sits down underneath it.']);
  await c.wait(1300);
  c.look(14, 10.8, 0.96);
  await c.walk('lay', 12.2, 11.6, 2.6);
  await c.say(['misslay', 'You want the lift, in the corner. It goes up to NOW SERVING. All that paperwork of his comes down from there. I’ve never been. You have to take a ticket.', undefined, 'point'], ['next', 'i don’t think i like tickets.', 'worried'], ['misslay', 'No, dear. Nobody does.', 'sad']);
  c.set('eight');
  await c.got('CULL’s gone. NEXT’s got his pencil. It’s holding it with both hands.');
  c.gone('n7'); c.gone('lay'); c.gone('b7');
  await c.in(); c.look();
  c.tune('lost');
};

export const SEVEN: Chapter = {
  talk: {
    misslay: (c) => (c.is('culled') ? chat('misslay3', [
      [['misslay', 'He’s still there. I looked in at eleven.'], ['misslay', 'Everything on the counter’s ninety days and over. It’s only fair somebody has the use of it.', 'glad']],
      [['misslay', 'I’ve given BILL a saucer. He looks at it, and then he looks at the shelf.', 'sad']],
    ]) : c.is('socks') ? chat('misslay2', [
      [['misslay', 'After ninety days it goes on the counter. It breaks my heart, but it’s that or a bigger building.', 'sad']],
      [['misslay', 'I’ve a whole shelf of single earrings. They’re not lost. They’re the ones that STAYED.', 'sad']],
      [['misslay', 'Somebody came in for an umbrella, once. I had nine hundred. He looked at every one of them. “No,” he says. “It was raining when I lost it.”']],
    ]) : chat('misslay1', [
      [['misslay', 'Eight drawers, four pairs. Open two. I always think I’ll remember, and then somebody rings.', 'worried']],
      [['misslay', 'Everything on the counter’s ninety days and over. You can have the use of it.']],
    ])),
    bill,
    bill7: () => chat('bill7', [[['bill', 'quack.'], ['', '(He gives him a bit of bun.)']], [['bill', 'quack.'], ['next', 'he says he’s not hungry. i think that’s what he says.']]]),
    audit: (c) => (c.is('audited') ? chat('audit', [[['audit', 'IT IS ALL HERE. THAT IS WHAT I WAS ASKED. IT IS ALL HERE.'], ['audit', 'I HAVE STARTED A NEW COLUMN. IT IS CALLED “MARGIN”.']], [['audit', 'I HAVE LOOKED UP “NINE”. HE HAD THE SUM WRONG. YOU SHOULD NOT COUNT YOURSELF. IT IS STILL EIGHT.'], ['audit', '...I HAVE WRITTEN NINE.']]]) : audit(c)),
  },
  things: {
    lo_counter: (c) => c.say(['', 'There’s a bell. There’s a label on the bell. FOUND ON A TRAM.']),
    sign_lost: (c) => c.say(['', 'IF IT’S YOURS, SAY SO. IF YOU ONLY WISH IT WAS, PUT IT BACK. (Drawers: open two. A pair stays open.)']),
    sign_stacks: (c) => c.say(['', 'ROLLING SHELVES. A HANDLE MOVES EVERY SHELF PAINTED TO MATCH IT: OPEN GOES TO SHUT, AND SHUT GOES TO OPEN. LOOK BOTH WAYS. LISTEN FOR COLLEAGUES.']),
    sign_cull: (c) => c.say(['', 'CULL. ONE. MUCH LOVED. HANDS OFF. WILL BE CALLED FOR.'], ['', '(He straightens it. It was straight.)']),
    sign_count: (c) => c.say(['', c.is('culled') ? 'QUIET PLEASE. COUNTING. (Somebody’s crossed out COUNTING.)' : 'QUIET PLEASE. COUNTING. DO NOT ADD ANYTHING. DO NOT TAKE ANYTHING AWAY.']),
    lift: (c) => c.say(['', c.is('eight') ? 'The lift. UP: NOW SERVING. It’s on its way. It says it’s on its way. ' : 'The lift. It’s got a card on the door: COUNT FIRST.']),
  },
  solved: { socks },
  enter: { lost: lostIn, stacks: stacksIn },
  spots: [
    { map: 'stacks', x0: 13, z0: 15, x1: 23, z1: 21, when: (f) => !!f.stacks && !f.billed, run: bill },
    { map: 'count', x0: 4, z0: 3, x1: 26, z1: 11, when: (f) => !!f.stacks && !f.audited, run: audit },
  ],
  chests: { c_lost: { bag: { flask: 3, battery: 1 }, bolts: 240 }, c_stacks1: { bag: { flask: 2, mint: 2 }, bolts: 180 }, c_stacks2: { bag: { battery: 2 }, note: 8 }, c_stacks3: { bag: { flask: 3, fuse: 2 }, bolts: 260 }, c_count: { bag: { battery: 2, urn: 1 }, bolts: 300 } },
  finds: {
    lo_brollies: { look: 'Umbrellas. Nine hundred of them, all told, and this is just the good ones.', bolts: 60, again: 'One of them opens a bit, and shuts again. It’s dreaming.' },
    lp_trunk: { look: 'A trunk. It’s full of other people’s holidays. There’s sand in it.', bag: { orange: 2 }, again: 'You can hear the sea, if you put your head right in. He puts his head right in.' },
    lo_marbles: { look: 'Somebody’s marbles. They lost them one at a time, by the look of it.', bolts: 70, again: 'There’s still one missing. Isn’t there always.' },
    lp_sack: { look: 'Single gloves. They’ve all got one hand up, as if they know the answer.', bag: { bun: 1 }, again: 'He gives one of them a high five.' },
    st_temper: { look: 'It’s a box. It’s rattling. LOST: ONE TEMPER. DO NOT SHAKE.', bag: { fuse: 1 }, again: 'He leaves it to calm down.' },
    st_voice: { look: 'A voice, in a jar. He takes the lid off. “—and ANOTHER thing,” it says. He puts the lid back on.', bag: { mint: 1 }, again: 'It’s humming.' },
    st_plot: { look: 'THE PLOT. Somebody lost it, about halfway through. They kept going, though.', bolts: 130, again: 'It was the butler. It’s always as well to know.' },
    st_weekend: { look: 'A lost weekend. It’s still got its hat on.', bag: { urn: 1 }, again: 'He’d ask where it’s been, but it doesn’t know.' },
    st_train: { look: 'A train of thought. It’s only got two carriages. It’s waiting for a', bag: { battery: 1 }, again: 'What was he doing? Oh, yes. The' },
    st_touch: { look: 'A jar with SOMEBODY’S TOUCH in it. They used to be ever so good.', bolts: 150, again: 'It’s still got it. It just wants asking.' },
    ct_ledger: { look: 'The book. Page one, line one: ULTRAGUY, 1. Then there’s about four thousand lines. NEXT has a look for itself, twice.', bag: { fuse: 1 }, again: 'Somebody’s written something in the margin. It’s very small. NOT AFRAID.' },
  },
  keys: [{ when: (f) => !!f.culled && !f.redrawn, name: 'CULL’S PENCIL', text: 'It’s got teeth marks in it. He hasn’t got teeth. NEXT won’t put it down.' }],
  goals: [
    [(f) => !!f.seven && !f.lost, 'LOST PROPERTY’s through the hatch, up at the back of the SORTING OFFICE. Any red POSTBOX will take you anywhere there’s another one.'],
    [(f) => !!f.lost && !f.socks, 'Eight drawers, four pairs of socks. Open two at a time. MISS LAY’ll let you in the back.'],
    [(f) => !!f.socks && !f.stacks, 'THE STACKS. Out of the big doorway, at the back of LOST PROPERTY, and through THE UMBRELLA WOOD.'],
    [(f) => !!f.stacks && !f.auditmet, 'Up through THE STACKS. Each handle moves the shelves that are painted to match. Some open, and some shut.'],
    [(f) => !!f.auditmet && !f.audited, 'THE AUDIT’s in the COUNTING ROOM, all the way up THE TOP SHELVES, at the back of THE STACKS. It’s still counting.'],
    [(f) => !!f.eight && !f.overflow, 'The lift, in the COUNTING ROOM, goes up to NOW SERVING. It’s come. RIVET doesn’t know about CULL. Somebody ought to tell her.'],
  ],
};
