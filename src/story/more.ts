// One more place in every chapter (src/game/annex.ts), and who's in the way there. All nine of them were told the same thing.
import type { Line } from '../ui/ui';
import type { FoeId } from '../game/data';
import { PUZZLES, pitch } from '../game/puzzles';
import type { Tune } from '../sound';
import { chat, type Chapter, type Cue, type Scene } from './cue';

/** The first time you come in. */
export const once = (flag: string, run: Scene): Scene => async (c) => { if (c.is(flag)) return; c.set(flag); await c.wait(300); await c.out('n'); await run(c); await c.in(); c.look(); };
/** Up to them, a word, a fight, and then what they were really there for. */
export const boss = (o: { id: FoeId; done: string; at: [number, number]; look: [number, number]; arena: string; met: Scene; again: Scene; half: readonly Line[]; after: Scene; got: string; fades?: false; sinks?: string }): Scene => async (c) => {
  const seen = `met:${o.id}`;
  await c.walk('ultraguy', ...o.at, 3); c.look(...o.look, 0.9); await c.out('n');
  if (!c.is(seen)) { c.set(seen); await o.met(c); } else await o.again(c);
  c.t.save();
  await c.fight([o.id], o.arena, { boss: true, tune: 'boss', lines: { half: o.half } });
  c.set(o.done); c.tune('tender'); c.look(...o.look, 0.9); await c.out('n');
  await o.after(c);
  if (o.fades !== false) await c.f.fadeOut(o.id, 1400);
  await c.in(); c.look();
  if (o.sinks) { c.noise('crumble', 0.9, 0.7); await c.f.world.sink(o.sinks); }
  c.tune(c.f.map.music as Tune);
  await c.got(o.got);
};
/** How it goes. (And whatever he'd done of it, he starts again) */
const playback = async (c: Cue, id: string): Promise<void> => {
  const p = PUZZLES.find((x) => x.id === id)!;
  p.song!.forEach((_, i) => { c.g.flags[`at:${id}:${i}`] = false; });
  for (const s of p.song!) { c.f.world.flip(s, true); c.noise('bell', pitch(p, s), 0.8); await c.wait(430); c.f.world.flip(s, false); await c.wait(170); }
};

// ONE
const fingerpost = boss({ id: 'fingerpost', done: 'short', at: [14.5, 8.2], look: [14.5, 6.4], arena: 'wood', sinks: 'sh_bars',
  met: (c) => c.say(['fingerpost', 'LEFT! No. RIGHT! No, hang on. Where’d you want to go?'], ['', '(He points. Past it.)'], ['fingerpost', 'Oh, I couldn’t tell you that. I’ve got nothing WRITTEN on me. “I’ll put the names on once I know what’s there,” they said. “You just point.”'], ['fingerpost', 'So I’ve POINTED. I’ve pointed at ALL of it. And nobody’s ever got anywhere!'], ['pip', 'bwee?', 'worried'], ['fingerpost', 'And I’m not having YOU go and be the first.']),
  again: (c) => c.say(['fingerpost', 'You again! It was the other way! I think! LEFT!']),
  half: [['fingerpost', 'What if I send somebody WRONG? What if there’s nothing THERE?'], ['pip', 'bwee.']],
  after: async (c) => {
    await c.say(['fingerpost', '...Have you BEEN, then? Both ways?'], ['', '(He nods.)'], ['fingerpost', 'What’s there?']);
    await c.emote('ultraguy', '...', 900);
    await c.say(['', 'He licks his finger, and rubs the soot off the end of the blaster, and writes on it. It takes him two goes to fit it on.'], ['', 'On the arm that points back, it says BACK. On the arm that points on, it says ON.']);
    await c.wait(500);
    await c.say(['fingerpost', 'Is that all there is to it?'], ['pip', 'bwee.'], ['fingerpost', '...“ON.” That’s good, that is. You can’t go wrong with ON.']);
  }, got: 'The gate goes down, and THE FINGERPOST hops off to stand somewhere it’ll be useful.' });
const shortIn = once('shortin', (c) => c.say(['', 'It’s a maze. Somebody’s planted it, and clipped it, and put up a sign saying THE SHORT CUT.'], ['pip', 'bwee.'], ['', 'It takes a good long while to read a sign that wrong.']));

// TWO
const fret = boss({ id: 'fret', done: 'lit', at: [13, 6.4], look: [13, 4], arena: 'light',
  met: (c) => c.say(['fret', 'Is it LATE? It’s late, isn’t it. Something’s happened.'], ['rivet', 'It’s a sea fret. It’s a fog. We get them.'], ['fret', '“Keep an eye on things,” they said. “I’ll not be long. Only start worrying if I’m not back by TEATIME.”'], ['', 'It’s been a good few teatimes.'], ['fret', 'And now you’ve lit the LAMP. What if somebody SEES it? What if they come, and it’s ROCKS?'], ['cull', 'THAT IS WHAT THE LAMP IS FOR.'], ['fret', 'That’s what THEY said!']),
  again: (c) => c.say(['fret', 'I KNEW you’d be back. I was worried you would. I was worried you wouldn’t.']),
  half: [['fret', 'What if I STOP? What if I stop, and that’s when it HAPPENS?'], ['rivet', 'Then it’ll have happened, love, and you’ll have had a sit down.', 'glad']],
  after: async (c) => {
    await c.say(['fret', '...What if they never come?'], ['cull', 'THEN THERE WILL HAVE BEEN A LIGHT ON.'], ['', 'It has a think about that. It’s hard to think, when you’re a fog. It goes a bit thin in the middle.']);
    await c.emote('pip', '!', 700);
    await c.say(['', 'You can see the sea through it. You can see all the way out. There’s nobody on the rocks. There’s nobody anywhere, and it’s flat calm, and the lamp goes round.'], ['fret', 'Oh. It’s NICE, isn’t it. I’d never looked. I was only ever looking for what was wrong with it.']);
  }, got: 'You can see right up the cliff. At the top of the road, by itself, the last gate opens. It must have been waiting till it could see who it was.' });

// THREE
const leaves = boss({ id: 'leaves', done: 'signal', at: [19.6, 9.2], look: [19.6, 7], arena: 'lineside',
  met: (c) => c.say(['tock', 'That’s why it won’t go! There’s LEAVES on the line!', 'worried', 'point'], ['leaves', 'the wrong sort.'], ['tock', 'I beg your pardon?'], ['leaves', 'they said. “that’s the wrong sort of leaves.” they swept us up, and said wait there a minute, and went to find out what the right sort was.'], ['cull', 'AND WHAT IS IT?'], ['leaves', 'nobody’s SAID.'], ['rivet', 'Oh, love. That’s last AUTUMN, that is.', 'sad']),
  again: (c) => c.say(['leaves', 'still here. still wrong.']),
  half: [['leaves', 'we were GREEN, once. nobody told us to wait THEN.'], ['tock', 'You can’t stay on the tree. I did ask. It’s to do with the time of year.', 'sad']],
  after: async (c) => {
    await c.say(['leaves', 'what do the right sort do?'], ['rivet', 'Same as you. They come down, and they lie about, and then they’re something else. BERYL’d give her good trowel for you.', 'glad'], ['leaves', 'something ELSE?'], ['rivet', 'Marrows, mostly.', 'glad']);
    await c.wait(500);
    await c.say(['', 'There’s a lot of whispering. It goes on for some time. You can hear “marrows” in it.'], ['cull', 'I USED TO TAKE THINGS OUT IF THEY WERE THE WRONG SORT.', 'sad'], ['cull', 'I NEVER ASKED WHAT THE RIGHT SORT WAS EITHER.', 'sad']);
    c.noise('wind', 1.2, 0.8);
  }, got: 'Away they go, over the roof, all at once. Down the line, a signal drops with a clunk. The 5:04 can go!' });

// FOUR
const writersblock = boss({ id: 'writersblock', done: 'rhymed', at: [14, 6.2], look: [14, 3.8], arena: 'blank',
  met: (c) => c.say(['writersblock', 'SHH. I’VE NEARLY GOT IT.'], ['rivet', 'Got what, love?'], ['writersblock', 'THE NEXT LINE. THEY WERE GOING ALONG LOVELY, AND THEN THEY PUT “ORANGE” AT THE END OF ONE.'], ['tock', 'Oh, dear.', 'worried'], ['writersblock', 'AND THEY SAT THERE. AND THEY SAID, “I’LL COME BACK TO THAT.” AND THEY PUT ME HERE. SO AS NOT TO LOSE THE PLACE.'], ['cull', 'NOTHING RHYMES WITH ORANGE.'], ['writersblock', 'THEN NOTHING’S COMING PAST.']),
  again: (c) => c.say(['writersblock', '“...FORANGE”? NO. “...DOOR HINGE.” NO. OH, IT’S YOU.']),
  half: [['writersblock', 'I HAD IT! IT WAS RIGHT THERE! YOU’VE PUT ME OFF!'], ['pip', 'bwee.'], ['writersblock', 'THAT DOESN’T RHYME EITHER!']],
  after: async (c) => {
    await c.say(['writersblock', 'WHAT IF IT NEVER RHYMES?'], ['tock', 'Then it doesn’t. You just go on to the next line. It’s only the one word.'], ['writersblock', 'YOU CAN DO THAT?'], ['rivet', 'Half the good ones do.', 'glad']);
    await c.wait(500);
    await c.say(['', 'He gets down on his knees, and finishes it off for them. It’s not very neat. It says:'], ['', '“I once had a hat that was ORANGE.\nIt didn’t rhyme. I liked it, though.”'], ['writersblock', '...IT’S RUBBISH.'], ['writersblock', 'I LOVE IT.']);
  }, got: 'It goes to bits. They’re quite nice bits: you could build something with those. Further up, the last rope across the queue comes down.' });

// FIVE
const spiderplant = boss({ id: 'spiderplant', done: 'watered', at: [14, 6.3], look: [14, 4], arena: 'sill',
  met: (c) => c.say(['spiderplant', 'IS THAT THE WATER?'], ['rivet', 'Hello, love. No. We’re just—', 'glad'], ['spiderplant', '“TUESDAYS,” THEY SAID. “JUST A CUPFUL. IT’LL BE FINE TILL I’M BACK.” I HEARD THEM. THEY SAID IT TO THE LAMP.'], ['cull', 'THE LAMP CANNOT CARRY A CUP.'], ['spiderplant', 'NO. IT’S BEEN A DIFFICULT TIME FOR BOTH OF US.'], ['spiderplant', 'AND I’VE HAD ELEVEN CHILDREN. AND THEY’RE THIRSTY. AND YOU LOOK VERY. DAMP.']),
  again: (c) => c.say(['spiderplant', 'IS IT TUESDAY YET?']),
  half: [['spiderplant', 'DO YOU KNOW WHAT IT’S LIKE? YOU CAN SEE THE TAP FROM HERE.'], ['pip', 'bwee.']],
  after: async (c) => {
    await c.say(['', 'He’s gone. He’s just walked off, in the middle of it. They all look at each other.'], ['rivet', '...He’ll have had an idea.', 'glad']);
    c.noise('splash', 1, 0.7); await c.wait(700); c.noise('splash', 1.2, 0.6); await c.wait(500);
    await c.say(['', 'He’s got the can. It’s bigger than he is. He’s got it on his head.'], ['', 'It takes nine goes. Nobody says anything. You can hear it going in.'], ['spiderplant', '...Is it Tuesday?'], ['tock', 'It’s been Tuesday for ages. It’s the only day we had. I think you’re owed about forty.', 'glad'], ['spiderplant', 'Only I didn’t want to have any before I was supposed to.']);
    await c.emote('ultraguy', '...', 900);
  }, got: 'It’s gone as green as anything. It leans over, and lifts the pencils out of the way, one at a time. It says it’s the least it can do.', fades: false });

// SIX
const chainletter = boss({ id: 'chainletter', done: 'chain', at: [13.5, 6.8], look: [13.5, 4.6], arena: 'office',
  met: (c) => c.say(['chainletter', 'DO NOT BREAK THE CHAIN.'], ['pip', 'bwee?'], ['chainletter', 'COPY ME OUT SEVEN TIMES, AND PASS ME ON TO SEVEN PEOPLE BY FRIDAY. A LADY IN HULL DID, AND SHE FOUND A FIVER. A MAN IN LEEDS DIDN’T.'], ['cull', 'WHAT HAPPENED TO THE MAN IN LEEDS?'], ['chainletter', 'HE KNOWS WHAT HE DID.'], ['cull', 'WHO TOLD YOU TO DO THIS?', 'cross'], ['chainletter', '“SEND THIS ON. I’LL SEE WHERE IT GETS TO.” THAT WAS ELEVEN TIMES ROUND THE WORLD AGO. PASS ME ON. OR ELSE.']),
  again: (c) => c.say(['chainletter', 'IT IS NEARLY FRIDAY.']),
  half: [['chainletter', 'OR ELSE. OR ELSE. OR ELSE.'], ['cull', 'OR ELSE WHAT?', 'cross'], ['chainletter', '...NOBODY HAS EVER ASKED THAT.']],
  after: async (c) => {
    await c.say(['cull', 'I AM STILL ASKING.'], ['chainletter', '...OR ELSE THAT IS THE END OF ME.'], ['chainletter', 'NOBODY KEEPS ONE OF THESE. THEY ONLY EVER SEND IT ON, SO AS NOT TO HAVE IT. IF ONE PERSON DID NOT, I WOULD JUST. STOP. SOMEWHERE.']);
    await c.emote('cull', '...', 1200);
    await c.say(['cull', 'GIVE IT TO ME.', 'cross'], ['chainletter', 'YOU WILL PASS IT ON?'], ['cull', 'NO.', 'cross'], ['', 'CULL reads it. All of it, down to the bottom, and the other side. Then CULL folds it up very small, and puts it in with THE LIST.'], ['cull', 'THERE. NOW YOU HAVE GOT WHERE YOU WERE GOING.', 'glad']);
    await c.wait(700);
  }, got: 'A long chain goes slack, all the way along the wall. Next door, the last of the shutters rattles up.' });

// SEVEN
const temper = boss({ id: 'temper', done: 'temper', at: [8.5, 6.2], look: [8.5, 4], arena: 'stacks',
  met: (c) => c.say(['temper', 'WHAT? WHAT ARE YOU LOOKING AT?'], ['dash', 'It’s a LOST TEMPER— somebody’s handed it in—', 'shock'], ['temper', 'SIX HOURS! SIX HOURS ON A JIGSAW! AND THERE’S A PIECE MISSING! IT’S THE LAST PIECE! IT’S A BIT OF SKY!'], ['cull', 'WHERE ARE THEY NOW? THE PERSON WHO LOST YOU.'], ['temper', 'THEY WENT OUT FOR SOME AIR! THEY SAID “I’LL COME BACK WHEN I’VE CALMED DOWN!”'], ['temper', 'WELL, THEY’VE CALMED DOWN! I’VE GOT IT ALL IN HERE!']),
  again: (c) => c.say(['temper', 'I’D ONLY JUST GOT IT BACK! NOW I’VE LOST ME AGAIN!']),
  half: [['temper', 'I’M COUNTING! I’M COUNTING TO TEN! IT DOESN’T WORK!'], ['cull', 'HOW FAR HAVE YOU EVER GOT?'], ['temper', '...FOUR!']],
  after: async (c) => {
    await c.say(['dash', 'Do it with me— go on— I’ll have to go slow— I HATE going slow— one—', 'cross'], ['temper', 'TWO!'], ['cull', 'THREE.'], ['pip', 'bwee.'], ['temper', '...Four was the wrong one. I always got stuck on four.']);
    await c.wait(500);
    await c.say(['dash', 'Five— six— seven—'], ['temper', 'Eight. Nine.']);
    await c.wait(1100);
    await c.say(['temper', 'What comes after nine?'], ['', 'He sits down next to it. He’s found something on the floor, under the trunk. It’s very small, and it’s blue, and it’s got a bit of cloud on.'], ['temper', '...Oh. It’s only SKY.']);
  }, got: 'It’s gone out. It’s left a warm patch. At the top of THE STACKS, whatever was glowing red across the way in isn’t.' });

// EIGHT
const vending = boss({ id: 'vending', done: 'fed', at: [14, 6.4], look: [14, 3.6], arena: 'hall', fades: false,
  met: (c) => c.say(['vending', 'SELECTION. VALID.'], ['stile', 'Oh, WELL done, everybody!', 'glad'], ['vending', 'PLEASE INSERT. ONE. EXACT. CHANGE.'], ['dash', 'We’ve only got bolts— it’s ALL only bolts—', 'worried'], ['vending', 'THIS MACHINE DOES NOT GIVE CHANGE. THIS MACHINE DOES NOT LIKE CHANGE.'], ['stile', 'I’m sure we could come to some ARRANGEMENT! I’m so sorry! It’s only that there’s eleven hundred people out there who’ve not had their lunch!', 'worried'], ['vending', 'THEY SAID “HANG ON, I’VE GOT IT HERE SOMEWHERE.” THEY WENT TO LOOK IN THEIR OTHER COAT.'], ['vending', 'I AM HANGING ON.']),
  again: (c) => c.say(['vending', 'YOU HAVE BEEN. REFUNDED. SELECT AGAIN.']),
  half: [['vending', 'B4 HAS NEVER DROPPED. PEOPLE HAVE SHAKEN ME.'], ['stile', 'How RUDE!', 'cross'], ['vending', 'NOBODY EVER ASKED. IF I WAS READY. TO LET GO.']],
  after: async (c) => {
    await c.say(['vending', 'I HAVE. ONE. CUSTOMER. OWED.'], ['stile', 'They did mean to come back, you know. I’m sure they did. People do MEAN to.', 'worried'], ['vending', 'WHAT IF THEY COME. AND IT HAS GONE.'], ['dash', 'Then you’d give them a different one— you’re FULL of them—', 'worried']);
    await c.wait(700);
    c.noise('select', 0.7); await c.wait(900); c.noise('deflect', 0.8, 0.8); c.shake(0.3); await c.wait(400);
    await c.say(['', 'B4 drops.'], ['', 'It’s a packet of crisps. It’s cheese and onion. Everybody looks at it for quite some time.'], ['vending', '...OH. THAT FELT. LOVELY.']);
    c.noise('deflect', 0.9, 0.7); await c.wait(140); c.noise('deflect', 1.1, 0.7); await c.wait(120); c.noise('deflect', 1.3, 0.7);
    await c.say(['', 'And then it doesn’t stop. It’s all coming down. It’s going out of the door. You can hear people out there, saying “Ooh, is that the prawn?”']);
    c.g.bag.crisps += 4;
  }, got: 'Got four packets of CRISPS. All along WINDOWS 1 TO 999, the BACK IN FIVE MINUTES signs go down. They’ve had their lunch.' });

// NINE
const bagforlife = boss({ id: 'bagforlife', done: 'bagged', at: [9, 6.3], look: [9, 4.2], arena: 'basket',
  met: (c) => c.say(['bagforlife', 'HAVE YOU BROUGHT A BAG?'], ['rivet', '...Do you know, I haven’t.', 'shock'], ['bagforlife', 'NOBODY EVER DOES. THEY GO AND BUY ANOTHER ONE. I’M BY THE DOOR. I’M ON THE HOOK, BY THE DOOR. THEY WALKED RIGHT PAST ME.'], ['stile', 'I’m sure it wasn’t PERSONAL!', 'worried'], ['bagforlife', '“JUST NIPPING OUT. MILK, EGGS, BREAD.” AND THEN THE DOOR WENT. AND I THOUGHT: THEY’LL BE BACK. THEY’VE FORGOTTEN THEIR BAG.'], ['', 'It’s quiet, for a bit.'], ['bagforlife', 'IT SAYS “FOR LIFE” ON ME. I TOOK THAT TO BE A PROMISE.']),
  again: (c) => c.say(['bagforlife', 'UNEXPECTED ITEM.']),
  half: [['bagforlife', 'THERE’S FORTY OF US UNDER THE SINK! FORTY! WE’RE ALL FOR LIFE!'], ['rivet', 'I’ve got a drawer like that. I’m not proud of it.', 'worried']],
  after: async (c) => {
    await c.say(['dash', 'So THAT’S where they went— the shop—', 'shock'], ['stile', 'It’s only the SHOP! You can come back from the shop! People come back from there all the TIME!', 'glad'], ['rivet', 'It’s been a good while for a pint of milk, love.', 'worried']);
    await c.emote('ultraguy', '...', 1200);
    await c.say(['', 'He goes and gets the milk. He gets the bread. He carries the eggs up one at a time, in both hands. He puts the eggs in last, on the top.'], ['bagforlife', '...YOU PUT THE EGGS ON THE TOP.'], ['rivet', 'Well, he’s not an ANIMAL.'], ['bagforlife', 'THEN IT’S ALL HERE. FOR WHEN THEY’RE BACK. THEY’LL NOT EVEN HAVE TO GO.']);
    await c.wait(700);
    await c.say(['', 'It goes and hangs itself back on the hook, by the door. It’s very full. It looks as if it’s stood up straighter.']);
  }, got: 'There’s nobody in the way north.' });

export const spot = (map: string, [x0, z0, x1, z1]: readonly [number, number, number, number], done: string, run: Scene, needs?: string) => ({ map, x0, z0, x1, z1, when: (f: Record<string, boolean>) => !f[done] && (!needs || !!f[needs]), run });
const HELLO = (id: string, line: string): Scene => (c) => c.say([id, line]);

export const MORE: Chapter = {
  talk: { fingerpost: HELLO('fingerpost', 'LEFT!'), fret: HELLO('fret', 'What if?'), leaves: HELLO('leaves', 'the wrong sort.'), writersblock: HELLO('writersblock', 'SHH.'), chainletter: HELLO('chainletter', 'PASS IT ON.'), temper: HELLO('temper', 'WHAT?'), bagforlife: HELLO('bagforlife', 'HAVE YOU BROUGHT A BAG?'),
    spiderplant: (c) => (c.is('watered') ? chat('spiderplant', [[['spiderplant', 'That’s Tuesday done. I’m good till Tuesday.']], [['spiderplant', 'Number seven’s got her first leaf. She’s called it Leaf.']]]) : c.say(['spiderplant', 'IS THAT THE WATER?'])),
    vending: (c) => (c.is('fed') ? chat('vending', [[['vending', 'THANK YOU. PLEASE CALL. AGAIN.'], ['vending', 'I MEAN IT. PLEASE DO.']], [['vending', 'I HAVE LEARNED. A NEW ONE. IT IS “KEEP THE CHANGE.”']]]) : c.say(['vending', 'PLEASE. MAKE. A SELECTION.'], ['', '(There’s four big buttons along the front, and a menu on a stand.)'])) },
  enter: {
    short: shortIn,
    light: once('lightin', (c) => c.say(['', 'It’s one round room, at the top of a lot of stairs. The lamp’s out. It’s been out for long enough that somebody’s hung a coat on it.'], ['rivet', 'There’s four levers, one for each colour. And there’s how it goes, up on the wall. It’s a tune, near enough.'], ['cull', 'IF THE LAMP WAS LIT, WE COULD SEE WHAT IS HOLDING THE LAST GATE.'], ['pip', 'bwee.', 'glad'], ['rivet', 'And it could see us. That’s generally how it goes with gates.', 'worried'])),
    sidings: once('sidingsin', (c) => c.say(['tock', 'It’s the SIDINGS! It’s where they put the wagons till they want them.', 'glad', 'point'], ['rivet', 'And do they ever want them?'], ['tock', 'They’ve not so far!', 'glad'], ['cull', 'THE SIGNAL IS AT RED. THERE IS SOMETHING SAT ON THE LINE, AT THE TOP.'], ['rivet', 'Right. Work the points, move the wagons. Each lever does the ones that are painted to match.', undefined, 'point'])),
    verse: once('versein', (c) => c.say(['tock', 'It’s all first halves! Look. “There once was a man with a kettle...”', 'glad', 'point'], ['rivet', 'And then what?'], ['tock', 'It doesn’t say. It just goes off the edge.', 'worried'], ['cull', 'THE SECOND HALVES ARE IN THE OTHER DRAWERS. PUT THE TWO TOGETHER. IT IS CALLED RHYMING. I HAVE READ ABOUT IT. I WAS AGAINST IT.', 'worried'])),
    sill: once('sillin', (c) => c.say(['', 'It’s warm up here. There’s sun coming in, and a window the size of the sky, and on the other side of it there’s the garden, going on without anybody.'], ['rivet', 'There’s a drip coming through. Three of them. Somebody’s left three saucers out, look, and not one of them’s under a drip.'], ['pip', 'bwee!', 'glad'], ['rivet', 'Well, it’s a start, love. They’d got the saucers.', 'glad'])),
    dead: once('deadin', async (c) => {
      await c.say(['', 'It’s floor to ceiling. None of it’s ever got anywhere.'], ['cull', '“THE MAN WITH THE DOG. THE BLUE HOUSE. YOU KNOW THE ONE.” “GRANDMA.” “FATHER CHRISTMAS.” “TO WHOEVER FINDS THIS.”'], ['pip', '...bwee.', 'sad'], ['cull', 'THERE IS ONE HERE IN CRAYON. IT HAS A VERY LONG ADDRESS. IT IS ONLY THAT THE SORTING MACHINE COULD NOT TELL WHAT ORDER IT WENT IN.']);
    }),
    marbles: once('marblesin', (c) => c.say(['dash', 'It’s where they go— when people LOSE them— it’s MARBLES—', 'shock'], ['cull', 'THEY ROLL UNTIL SOMETHING STOPS THEM.'], ['dash', 'I like them— I like them very much—', 'glad'], ['', '(Something in the back room throws a chair.)'])),
    canteen: once('canteenin', (c) => c.say(['stile', 'It’s the CANTEEN! I’ve HEARD of this! They have a TROLLEY!', 'glad', 'cheer'], ['dash', 'There’s no trolley— there’s nobody here— there’s just THAT—', 'worried'], ['vending', 'PLEASE. MAKE. A SELECTION.'], ['', 'There’s four big buttons along the front of it. On a stand in the middle, there’s a menu.'])),
    basket: once('basketin', (c) => c.say(['', 'It’s the back of the list. It’s where the shopping’s supposed to go. It’s all still here, waiting to be got.'], ['rivet', 'There’s eggs loose. Mind your feet.', undefined, 'point'], ['stile', 'They won’t STOP! They just go and go till they BUMP into something! I’ve never related to an EGG before!', 'worried'], ['rivet', 'There’s three little dents, there. That’ll be the egg box.'])),
    windows: async (c) => { if (!c.is('windows') || c.is('fed') || c.is('slip') || c.is('lunchin')) return; c.set('lunchin'); await c.out('n'); await c.say(['', 'BACK IN FIVE MINUTES, it says. It says it nine hundred and ninety-nine times. There’s a shutter down, right across.'], ['stile', 'They’re at LUNCH! Oh, no. They’ll be waiting for it to come out of the machine. It’s through there on the right, the CANTEEN. It never DOES come out of the machine!', 'worried']); await c.in(); },
  },
  spots: [
    spot('short', [11, 5, 18, 8.9], 'short', fingerpost), spot('light', [5, 2, 21, 6.9], 'lit', fret, 'lamps'), spot('sidings', [17, 6, 23.4, 9.95], 'signal', leaves), spot('verse', [3, 1, 25, 6.9], 'rhymed', writersblock, 'rhymes'), spot('sill', [3, 2, 27, 6.9], 'watered', spiderplant, 'drips'),
    spot('dead', [3, 2, 25, 7.9], 'chain', chainletter, 'address'), spot('marbles', [2, 2, 15, 7.9], 'temper', temper, 'marbles'), spot('canteen', [4, 2, 24, 16], 'fed', vending, 'code'), spot('basket', [1, 1, 15, 7.9], 'bagged', bagforlife, 'eggs'),
  ],
  things: {
    sign_short: (c) => c.say(['', 'THE SHORT CUT. (Somebody’s written underneath: IT ISN’T.)'], ['', 'EACH POST MOVES THE HEDGES WITH ITS OWN COLOUR ON. SOME GO, AND SOME COME BACK.']),
    sign_lamps: async (c) => { await c.say(['', 'IF THE LAMP SHOULD GO OUT, IT’S LIKE THIS:']); await playback(c, 'lamps'); await c.say(['', '(Red, green, green, blue, yellow, red. Then, in smaller writing: NOT HARD, IS IT, GERALD.)']); },
    sign_points: (c) => c.say(['', 'POINTS. RED, BLUE, YELLOW. EACH LEVER SHUNTS THE WAGONS PAINTED TO MATCH.'], ['', '(PLEASE LEAVE THE SIDINGS AS YOU WOULD WISH TO FIND THEM. Nobody’s found them.)']),
    sign_sidings: (c) => c.say(['', '← THE SIDINGS. SIGNAL BOX, AND WAGONS NOT WANTED AT PRESENT.']),
    sign_verse: (c) => c.say(['', 'RHYMES. EIGHT DRAWERS, FOUR OF THEM FIRST HALVES AND FOUR OF THEM SECOND HALVES. OPEN TWO THAT GO TOGETHER, AND THEY’LL STAY OPEN.']),
    sign_sill: (c) => c.say(['', 'A sticky note, stuck to the window. “DRIP!! PUT SAUCERS UNDER. (3)” It’s got a tick next to PUT SAUCERS. There’s no tick next to UNDER.'], ['', '(If one gets stuck in a corner, go out and come back in.)']),
    sign_dead: (c) => c.say(['', 'THE DEAD LETTER OFFICE. IT’S ONLY DEAD TILL SOMEBODY READS THE FRONT PROPERLY.'], ['', 'One’s been left on the stand. It’s in crayon. It goes: MO. THE HOUSE WITH THE BROKEN GATE. NEARLY. THE WOOD. THE WORLD. THE UNIVERSE.'], ['', 'There’s six slots, all in the wrong order, and it wants putting through every one of them.']),
    sign_marbles: (c) => c.say(['', 'MARBLES, LOST: THROUGH HERE →'], ['', '(ALSO: UMBRAGE, TAKEN. PATIENCE, RUN OUT OF. TEMPER. DO NOT FEED.)']),
    sign_shove: (c) => c.say(['', 'GIVE ONE A SHOVE, AND IT ROLLS TILL SOMETHING STOPS IT. TWO MARBLES, TWO HOLES. EITHER’LL DO FOR EITHER.'], ['', '(IF YOU’VE LOST THEM AGAIN, GO OUT AND COME BACK IN.)']),
    sign_menu: async (c) => { await c.say(['', 'TODAY’S CODE, says the menu. FOR A SELECTION, PRESS:']); await playback(c, 'code'); await c.say(['', '(Blue, yellow, red, red, green, yellow, blue. It’s been today for some time.)']); },
    sign_eggs: (c) => c.say(['', 'EGGS (3). THEY ROLL TILL SOMETHING STOPS THEM. THEY GO IN THE DENTS.'], ['', '(IF IT’S ALL GONE WRONG, GO OUT AND COME BACK IN. NOBODY’LL KNOW. THEY’RE VERY GOOD EGGS.)']),
  },
  solved: {
    lamps: async (c) => { c.look(13, 6, 0.95); await c.out('n'); await c.say(['', 'Up above, something enormous clears its throat, and starts going round.'], ['rivet', 'It’s lit! Oh, look at that. You’ll be able to see that from...', 'glad', 'up'], ['', '(Upstairs, somebody says “Oh no oh no oh no.”)']); await c.in(); c.look(); },
    rhymes: async (c) => { await c.out('n'); await c.say(['tock', '“It’s warm, and it’s happy. It’s inside the CLOCK.” That’s where that went!', 'glad', 'point'], ['cull', 'I FEEL AS IF SOMETHING HAS BEEN PUT DOWN THE RIGHT WAY UP.', 'glad'], ['', '(At the back, somebody says “SHH.”)']); await c.in(); },
    drips: async (c) => { await c.out('n'); await c.say(['', 'Plink. Plink. Plink. It’s quite a nice noise, once it’s got something to land in.'], ['spiderplant', 'WHAT’S THAT? IS THAT WATER? WHO’S GOT WATER?']); await c.in(); },
    address: async (c) => {
      await c.out('n');
      await c.say(['', 'It goes through every one, and comes out at the other end with a stamp on, just as if it was a proper letter.'], ['cull', 'IT WAS NOT STUCK DOWN. IT SAYS:'], ['', '“DEAR MO. HOW ARE YOU. I AM FINE. I AM JUST SEEING IF THIS WORKS. LOVE, MO.”']);
      await c.emote('pip', '...', 900);
      await c.say(['pip', 'bwee.'], ['cull', 'YES. I THINK HE WILL BE VERY PLEASED TO HEAR FROM HIMSELF.', 'glad']); await c.in();
    },
    marbles: async (c) => { await c.out('n'); await c.say(['dash', 'We’ve got them— we’ve got our marbles— all of them—', 'glad', 'cheer'], ['', '(“AND YOU CAN ALL SHUT UP AS WELL!” says somebody in the back room.)']); await c.in(); },
    eggs: async (c) => { await c.out('n'); await c.say(['stile', 'All three! And not ONE of them cracked! I’m so PROUD of them!', 'glad', 'cheer'], ['', '(Something rustles.)']); await c.in(); },
  },
  chests: {
    c_short: { bag: { orange: 2, bun: 2, mint: 1 }, bolts: 40 }, c_light: { bag: { flask: 1, fuse: 1, crisps: 2 }, bolts: 70 }, c_sidings: { bag: { flask: 1, battery: 1 }, bolts: 110 }, c_verse: { bag: { flask: 1, mint: 2 }, bolts: 160 }, c_sill: { bag: { flask: 2, battery: 1 }, bolts: 160 },
    c_dead: { bag: { flask: 2, fuse: 1 }, bolts: 220 }, c_marbles: { bag: { flask: 1, battery: 1, mint: 2 }, bolts: 260 }, c_canteen: { bag: { bun: 4, flask: 1 }, bolts: 280 }, c_basket: { bag: { flask: 2, battery: 1, bun: 2 }, bolts: 340 },
  },
  finds: {
    sh_sack: { look: 'A sack of hedge clippings, and a very old sandwich. And, at the bottom, somebody’s bus fare.', bolts: 14, again: 'The sandwich has started to clip itself.' },
    sh_bench: { look: 'A bench, for people who’ve given up. There’s a little brass plate: “GERALD. HE ONLY POPPED IN.” Somebody’s left him an ORANGE.', bag: { orange: 1 }, again: 'He sits on it for a minute. He gets back up. It feels important to.' },
    sh_barrel: { look: 'It’s full of rainwater. There’s a frog in it. It looks at him. He looks at it. They leave it at that.', again: 'It’s still there. They nod.' },
    li_trunk: { look: 'Forty-one pairs of thick socks, and a book called KNOTS I HAVE KNOWN. There’s some bolts in the toe of a sock.', bolts: 30, again: 'He’s learned a bowline. He’s not sure how to unlearn it.' },
    li_stove: { look: 'It’s got a kettle on it, and the kettle’s got a fuse in it. RIVET says you mustn’t do that. She has the fuse.', bag: { fuse: 1 }, again: 'It’s only a kettle now. It’s happier.' },
    li_barrel: { look: 'SHIP’S BISCUITS. They’ve gone on the rocks. (They were called ROCKS.)', bag: { bun: 1 }, again: 'He tries another. It’s how you’d imagine.' },
    li_log: { look: 'The log. “MON: nothing. TUES: nothing. TUES: nothing. TUES: nothing. TUES: a gull. TUES: nothing.”', again: 'He writes: “TUES: came to see.” He signs it with an orange dot.' },
    sd_crate: { look: 'THIS WAY UP, it says, on all six sides.', bag: { battery: 1 }, again: 'He’s turned it over. It still says it.' },
    sd_trunk: { look: 'LEFT LUGGAGE. It’s been left. There’s a hat in it, for somebody’s wedding, and some bolts for the taxi.', bolts: 44, again: 'He puts the hat back carefully. They might still make it.' },
    sd_barrel: { look: 'Grit. It’s for when it snows. It’s been snowing the whole time.', again: 'He has a handful, for the look of it.' },
    vs_orange: { look: 'It’s a printing press, with the one line set up in it. “I ONCE HAD A HAT THAT WAS ORANGE,” and then a gap. You can tell they were there a good long while. There’s a ring from a cup.', bolts: 60, again: 'He has a think. “Ultra-orange.” No.' },
    vs_haiku: { look: '“Five syllables here. / Then you want seven in this. / And then I lost cou”', again: 'He counts it on his fingers. He runs out of fingers.' },
    vs_ode: { look: '“ODE TO A BISCUIT.” There’s a bite out of the corner. There’s a good deal more of it than you’d think, and it’s very moving.', bag: { bun: 1 }, again: '“...O crumb! O thou that wert so round!” PIP’s got something in its eye.' },
    vs_jar: { look: 'A jar of full stops. They’ve put the lid on tight.', bag: { mint: 1 }, again: 'He gives it a shake. It goes “. . . . .”' },
    sl_fly: { look: 'A jam jar with a fly in it, and a lid with holes in. The fly’s got a tiny chair. Somebody cared about this fly.', bag: { crisps: 1 }, again: 'It’s taken the lid off by itself. It was only ever stopping for the jam.' },
    sl_cactus: { look: 'It’s a cactus. It’s had no water at all, and it’s having the time of its life.', bolts: 40, again: 'It’s got a flower. It’s ever so smug about it.' },
    sl_can: { look: 'It’s the watering can. It’s full. It’s been full this whole time, eight inches away.', again: 'He gives it a pat.' },
    dl_bottle: { look: 'A message in a bottle. “HELP. AM ON AN ISLAND. IT’S LOVELY. SEND SUN CREAM.”', bag: { flask: 1 }, again: 'He’s put a P.S. on it: “FACTOR?”' },
    dl_santa: { look: 'A whole sack for THE NORTH POLE. There’s one that just says “the same as last year please, it was really good.”', bolts: 70, again: 'He’s moved it to the top of the pile. It’s never too early.' },
    dl_bones: { look: '“TO THE DOG AT NUMBER NINE.” There’s a biscuit in it. It’s for a dog. It’s still a biscuit.', bag: { bun: 1 }, again: 'PIP’s had it. PIP says it was fine.' },
    mb_patience: { look: 'PATIENCE, it says on the lid, and it’s empty. Somebody ran out. They’ve left their bolts.', bolts: 90, again: 'He waits, in case there’s some more. There is, a bit.' },
    mb_jar: { look: 'The jar they’re all supposed to go in. There’s room for two more.', bag: { mint: 2 }, again: 'There’s still room. There’s always room.' },
    cn_urn: { look: 'TEA, says the urn. It says it like it’s a threat.', bag: { urn: 1 }, again: 'It’s been stewing since they put the machine in. You could stand a spoon in it. Somebody has.' },
    cn_bin: { look: 'It’s the bin. It’s all wooden forks. Some of them are still in love.', bolts: 60, again: 'He leaves them to it.' },
    cn_rota: { look: 'THE WASHING UP ROTA. It’s DEREK. It’s all DEREK, all the way down.', bag: { battery: 1 }, again: 'He writes himself in for Thursday. It’s the least he can do for DEREK.' },
    bk_milk: { look: 'MILK. It’s a pint, with a gold top. It’s not gone off. It’s been WAITING to go off, but nobody said.', bag: { flask: 1 }, again: 'He gives it a sniff. It’s fine. It’s honestly fine.' },
    bk_bread: { look: 'BREAD. It’s a whole sliced loaf, and it’s the size of a bus. There’s a twist of paper in the end of the bag, with some bolts in.', bolts: 120, again: 'It’s the crusts he likes.' },
  },
  goals: [
    [(f) => !!f.shortin && !f.short && !f.gate, 'It’s called THE SHORT CUT. Each signpost moves the hedges that are painted to match. North, somehow.'],
    [(f) => !!f.answered && !f.lit, 'The last gate on the cliff road can’t see who’s there. There’s a LIGHTHOUSE, across the road from the caves, and the lamp’s gone out. It goes the way it goes on the wall.'],
    [(f) => !!f.tick && !f.signal, 'The 5:04’s in, but the signal’s at red. THE SIDINGS are off the far left end of the platform, up the steps, west of the clock.'],
    [(f) => !!f.redpen && !f.rhymed && !f.list, 'There’s another rope across the queue, further up. The arch on the right, just before it, goes to RHYMES. Put the two halves together.'],
    [(f) => !!f.folder && !f.watered, 'The pencils want lifting, and there’s only one thing on the desk that could. It’s up on THE WINDOW SILL, on the right.'],
    [(f) => !!f.pigeon && !f.chain, 'The last shutter’s got a chain on it. It goes in through the door on the right, to THE DEAD LETTER OFFICE.'],
    [(f) => !!f.marblesin && !f.temper, 'Something in LOST MARBLES has lost its temper, and it’s glowing all the way across the top of THE STACKS. Get both of the marbles in the holes.'],
    [(f) => !!f.lunchin && !f.fed && !f.slip, 'All of WINDOWS 1 TO 999’s at lunch, and they’ll not be back till they’ve had it. THE CANTEEN’s on the right, on the way in. The code’s on the menu.'],
    [(f) => !!f.basketin && !f.bagged, 'MILK, EGGS, BREAD. The eggs go in the three dents. Something’s rustling, past them.'],
  ],
};
