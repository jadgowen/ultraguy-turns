// THE LAST PAGE. The hall gets rolled up with everybody in it, and there's a long way up, and at the top of it there's the end.
import type { Line } from '../ui/ui';
import { GEAR, worthOf } from '../game/data';
import { bestow, lately, rest } from '../game/party';
import { chat, type Chapter, type Cue, type Scene } from './cue';
import { nextIs } from './six';

const US = ['rivet', 'dash', 'stile'] as const;
const everyone = (c: Cue): void => {
  c.add('p1', 'agnes', 19.5, 7.5, 's'); c.add('p2', 'reed', 9.6, 13.2, 'e'); c.add('p3', 'beryl', 10.6, 12.6, 'w'); c.add('p4', 'joy', 23, 12, 's'); c.add('p5', 'miles', 20.6, 13, 'w'); c.add('p6', 'norm', 16, 16, 'n'); c.add('p7', 'percy', 9.4, 16.4, 'e'); c.add('p8', 'hetty', 15, 18.6, 'n'); c.add('des9', 'des', 20.6, 8.2, 'w');
  c.add('tup', 'tuppence', 16.6, 7, 'n'); c.f.who('tup')?.size(0.76);
};
const stop = async (c: Cue, id: string, ms = 520): Promise<void> => { c.f.thaw(id, false); c.noise('deflect', 0.45, 0.5); await c.wait(ms); };

/** It'd been on order. */
export const rolled: Scene = async (c) => {
  c.t.go('serving', 16.8, 9.6, 'n');
  c.f.loose = true; c.f.put('pip', 15.6, 9.2);
  c.add('g9', 'guy', 14.4, 7.4, 'e'); c.f.who('g9')?.size(1.25);
  c.add('n9', nextIs(c), 13.2, 8.9, 'e');
  for (const [id, x, z] of [['rivet', 18, 10.2], ['dash', 14.8, 10.3], ['stile', 19.4, 9.7]] as const) c.add(id, id, x, z, 'n');
  everyone(c);
  c.look(17, 12, 0.72);
  await c.t.light(600);
  c.tune('ending');
  // Everybody's still at it
  await c.say(['', 'It goes on for ages. Nobody’s in a hurry. There’s nobody to be in a hurry FOR.'], ['agnes', 'You’ll have a bit of this bacon roll. Go on. I’ve been looking forward to not finishing it.', 'glad']);
  await Promise.all([c.walk('p2', 11, 14, 1.4), c.walk('p3', 12, 13.4, 1.4)]);
  await c.say(['dash', 'I’ve sat DOWN— look— I’m sat down— nobody’s waiting for ANYTHING—', 'glad', 'sit'], ['stile', 'I’ve been through that door FOUR TIMES! Nobody even wanted me to!', 'glad', 'cheer']);
  await c.emote('ultraguy', '♪', 1100);
  c.look(15.8, 7.6, 0.85);
  await c.say(['board', 'FORTY THOUSAND, ONE HUNDRED AND FIFTEEN! ANYTHING YOU LIKE!'], ['board', 'FORTY THOUSAND, ONE HUNDRED AND SIXTEEN! HOW LOVELY!'], ['board', 'FORTY THOUSAND, ONE HUNDRED AND']);
  c.tune(null);
  await c.wait(1800);
  await c.say(['guy', '...And seventeen?']);
  await c.wait(1300);
  // And then they aren't
  await stop(c, 'board', 900);
  await c.say(['tuppence', 'It’s gone off. HAVE I BROKEN IT? I only had a go of the', 'worried']);
  await stop(c, 'tup', 1100);
  await c.emote('ultraguy', '!', 900);
  c.look(17, 13, 0.7);
  for (const id of ['p8', 'p7', 'p6', 'p3', 'p2']) await stop(c, id, 460);
  await c.say(['joy', 'Did somebody turn the', 'worried']);
  await stop(c, 'p4', 700); await stop(c, 'p5', 500);
  await c.say(['des', 'Hang about, I’ve a tray of these going c', 'worried']);
  await stop(c, 'des9', 800);
  await c.say(['agnes', 'Oh, not AGAIN. I’d only just', 'cross']);
  await stop(c, 'p1', 1200);
  c.f.still = true;
  c.noise('powerDown', 0.5);
  await c.wait(1500);
  c.look(17, 8.6, 0.86);
  await c.say(['', 'It’s gone quiet. It isn’t a bad sort of quiet. It’s the sort you get at the bottom of a page.']);
  await c.serving('.', 2600);
  await c.say(['guy', 'Oh, no.', 'worried'], ['guy', 'Oh, I AM sorry. I’d forgotten. I ordered it ages ago. It was only second class.', 'worried'], ['dash', 'You ordered WHAT—', 'shock', 'gasp'], ['guy', 'Well, it’s for when everybody’s been. So it’s finished off properly.', 'worried']);
  // It's not very big, to start with
  c.all(null, 'dash', 'stile');
  for (const id of [...US, 'g9', 'n9', 'ultraguy', 'pip']) c.face(id, 'e');
  c.add('fs', 'fullstop', 27, 8, 's'); c.f.who('fs')?.size(0.1);
  c.noise('move', 0.5);
  await c.walk('fs', 21.8, 7.4, 2.4);
  await c.say(['', 'Something small and round comes in under the door. It rolls along the floor, and stops.'], ['stile', 'Aw! It’s only a DOT!', 'glad']);
  await c.wait(700);
  await c.say(['fullstop', 'EVERYBODY’S HERE. EVERYBODY’S HAD THEIR GO. THERE’S A BACON ROLL.'], ['fullstop', 'THAT’S WHAT IT LOOKS LIKE, AT THE END. I’VE BEEN TOLD WHAT TO LOOK FOR.'], ['next', 'but i’ve only just started.', 'sad']);
  // And then it is
  c.shake(0.6); c.noise('crumble', 0.5); c.f.who('fs')?.size(0.26);
  void c.f.world.roll_(21.8, 7.4, 6, 1700);
  for (const id of ['p1', 'des9']) { await c.walk(id, 21.6, 7.6, 7); c.gone(id); c.noise('whoosh', 0.6); }
  c.f.who('fs')?.size(0.4);
  await c.say(['rivet', 'It’s had MRS FENN. It’s rolled right UP her.', 'shock', 'point'], ['fullstop', 'THAT’S THAT, THEN.']);
  c.look(17, 11, 0.7); c.shake(0.9); c.noise('quake', 0.6);
  void c.f.world.roll_(21.8, 7.4, 13, 2300);
  await Promise.all(['p4', 'p5', 'p6'].map(async (id, i) => { await c.wait(i * 160); await c.walk(id, 21.6, 7.8, 9); c.gone(id); }));
  c.f.who('fs')?.size(0.58); c.noise('whoosh', 0.45);
  await c.say(['dash', 'The CHAIRS— it’s got the ROPES— it’s taking the whole HALL—', 'shock', 'point'], ['fullstop', 'IT’S A NICE PLACE TO STOP. THERE’S NOT MANY GET ONE AS NICE AS THIS.']);
  c.shake(1.3); c.noise('quake', 0.45);
  void c.f.world.roll_(21.8, 7.4, 60, 2000);
  await Promise.all(['p2', 'p3', 'p7', 'p8', 'tup', 'board'].map(async (id, i) => { await c.wait(i * 110); await c.walk(id, 21.6, 7.8, 12); c.gone(id); }));
  c.f.who('fs')?.size(0.76); c.shake(1.5); c.noise('explode', 0.5);
  await c.say(['', 'It’s right, is the trouble. It’s a lovely place to stop.']);
  await c.emote('ultraguy', '...', 1700);
  await c.say(['', 'ULTRAGUY has a look at PIP. He looks at the gap next to NEXT, about as wide as somebody in capitals.'], ['', 'He shakes his head.'], ['rivet', 'He says not yet.', undefined, 'point']);
  await c.wait(400);
  await c.say(['fullstop', 'I DON’T GO ROUND THINGS. I’M A FULL STOP.']);
  c.t.flash(); c.noise('explode', 0.4); c.shake(2);
  await c.t.dark(260);
  await c.wait(1700);
  c.set('rolled');
  // Whatever's left when you've taken all of it away
  await c.card('THE LAST THING THERE IS', 'THE LAST PAGE');
  rest(c.g);
  c.g.fire = { map: 'lastpage', x: 17, z: 101.6 };
  c.t.go('lastpage', 18.5, 101.6, 'n');
  c.tune('tender');
  c.f.loose = true; c.f.put('pip', 17.2, 102.4);
  for (const [id, x, z] of [['rivet', 20, 102], ['dash', 16.4, 101.4], ['stile', 21.2, 101.2]] as const) c.add(id, id, x, z, 'n');
  c.add('g9', 'guy', 19.6, 99.8, 'w'); c.f.who('g9')?.size(1.25); c.add('n9', nextIs(c), 17.4, 99.6, 'e');
  c.look(17, 6, 1.25); c.f.snap();
  await c.t.light(1600);
  await c.wait(1600);
  await c.say(['', 'It’s at the top. It’s about as big as the sky is. All of it’s gone in.']);
  for (const [x, z] of [[20, 24], [19, 40], [19, 54], [20, 70], [18, 84]] as const) { c.look(x, z, 1.1); await c.wait(1150); }
  c.look(18.4, 100.6, 0.9);
  await c.wait(1300);
  await c.say(['dash', 'That’s HALFWAY— that’s the harbour— that’s MY TRAIN— it’s all just been SCREWED UP—', 'shock', 'point'], ['rivet', 'It’s not lost, love. It’s only been put in a heap. I’ve had sheds like this.']);
  await c.say(['guy', 'I only wanted it to be neat.', 'sad'], ['next', 'it’s all right. i can do it again. i’ve got the pencil. i only need about as long as it takes to walk up there.', 'glad'], ['next', 'and somewhere to lean.']);
  await c.wait(500);
  await c.say(['guy', 'I’ll hold the paper for you. ...You go on. We’ll catch you up.', 'glad'], ['stile', 'After YOU, ULTRAGUY!', 'glad']);
  await c.emote('ultraguy', '!', 900);
  await Promise.all([c.walk('n9', 11, 103, 3), c.walk('g9', 12.4, 102.4, 3)]);
  await c.say(['', '(SHOPPING’s down here as well. It’s the last shop there is. After this, there’s nowhere to buy a bun.)']);
  await c.in(); c.look();
};

/** On the way up, it has a word. */
const word = (flag: string, near: number, run: (c: Cue) => Promise<void>): Scene => async (c) => { c.set(flag); c.look(c.at.x, c.at.z - 3, near); await c.out('n'); await run(c); await c.in(); c.look(); };
const one = word('lp1', 0.95, async (c) => {
  c.shake(0.5); c.noise('crumble', 0.5);
  await c.say(['fullstop', 'THERE’S NO NEED TO COME UP. I’LL BE DOWN.'], ['rivet', 'That’s NEARLY’s lamp. That’s my lamp. I put that bulb in.', 'sad', 'point'], ['', 'She gives it a wipe with her sleeve. It comes up lovely.']);
});
const two = word('lp2', 0.95, async (c) => {
  await c.say(['fullstop', 'YOU’VE DONE VERY WELL. YOU DON’T HAVE TO KEEP DOING IT.'], ['dash', 'That’s what it— that’s ALL I ever wanted somebody to say to me—', 'sad'], ['dash', '...I don’t like it as much as I thought.', 'worried']);
});
const three = word('lp3', 0.95, async (c) => {
  c.shake(0.6); c.noise('crumble', 0.45);
  await c.say(['fullstop', 'WHAT HAPPENS NEXT, THEN? IF YOU’RE SO CLEVER.'], ['', 'ULTRAGUY thinks about it. He hasn’t the faintest idea.'], ['', 'He’s got a big grin on.']);
});
const four = word('lp4', 0.95, async (c) => {
  await c.say(['', 'You can see all of it from up here. The mill, and the boat, and the train, and the ropes with nobody in. It didn’t look like much, a bit at a time.'], ['pip', 'bwee.', 'sad'], ['rivet', 'It is. It’s a long way for somebody with legs that size. You’ve done ever so well.', 'glad'], ['stile', 'We went through ALL of that! We went THROUGH it!', 'glad', 'cheer']);
});

/** What they'll have on, when they get here. */
const dressed = (c: Cue): void => { for (const x of ['thirdbutton', 'minutehand'] as const) { bestow(c.g, x); const who = x === 'thirdbutton' ? 'cull' : 'tock', on = (c.g.on[who] ??= {}), slot = x === 'thirdbutton' ? 'body' : 'hands', now = on[slot]; if (!now || worthOf(GEAR[now].gives) < worthOf(GEAR[lately(c.g, x)].gives)) on[slot] = lately(c.g, x); } };
const top: Scene = async (c) => {
  c.g.fire = { map: 'lastpage', x: 17.4, z: 13 };
  c.tune(null);
  await c.walk('ultraguy', 17.4, 9.6, 3);
  await c.out('n');
  c.look(17.4, 6.4, 1.05);
  if (!c.is('stopmet')) {
    c.set('stopmet');
    await c.wait(900);
    c.add('fs', 'fullstop', 17.4, 1, 's'); c.f.who('fs')?.size(0.3);
    c.shake(0.8); c.noise('quake', 0.5);
    void c.walk('fs', 17.4, 5.2, 2); for (const k of [0.4, 0.5, 0.6, 0.72]) { await c.wait(520); c.f.who('fs')?.size(k); c.shake(0.7); }
    await c.wait(500);
    await c.say(['fullstop', 'YOU WALKED UP.'], ['fullstop', 'NOBODY WALKS UP. PEOPLE GENERALLY JUST SORT OF ARRIVE.']);
    await c.wait(700);
    await c.say(['fullstop', 'I’M NOT CROSS. I DON’T GET CROSS. IT WAS A GOOD ONE, AND EVERYBODY GOT THEIR GO, AND NOW IT’S DONE.'], ['fullstop', 'WHAT DID YOU THINK WAS GOING TO BE UP HERE?']);
    await c.emote('ultraguy', '...', 1500);
    await c.say(['', 'He gets a bit of paper out. It’s only small. He holds it up, so it can see.'], ['', '“YOUR GO AGAIN.”']);
    await c.wait(1100);
    await c.say(['fullstop', '...THAT’S NOT HOW IT’S SPELT.'], ['rivet', 'Right. Coats off.', 'cross']);
  } else { c.add('fs', 'fullstop', 17.4, 5.2, 's'); c.f.who('fs')?.size(0.72); await c.say(['fullstop', 'STILL HERE. I’VE NOWHERE ELSE TO BE. I’M THE LAST THING THERE IS.']); }
  dressed(c);
  c.t.save();
  await c.fight(['fullstop'], 'lastpage', { boss: true, tune: 'finalboss', rescue: ['cull', 'tock'], lines: { join: [
    ['next', 'i’ve DONE him! i did him from memory! i’ve DONE him!', 'glad'], ['cull', 'I AM LOPSIDED.'], ['next', 'i couldn’t remember if you had two buttons or three.', 'worried'], ['cull', '...IT CAN STAY.', 'glad'],
    ['tock', 'Sorry. Sorry, I’m... it all started again, and I ran, and I... is it over? Have I missed it?', 'worried'], ['tock', 'Oh. Oh, it’s NOT over. I’m EARLY!', 'glad', 'cheer'],
  ], sealed: [
    ['fullstop', 'THERE. ALL FINISHED. THAT’S HOW YOU WANT TO LEAVE A PERSON.'], ['next', 'they weren’t FINISHED! they were in the MIDDLE of something!', 'cross'],
    ['fullstop', 'I’LL DO THE REST OF YOU. I CAN’T SEEM TO GET THE ORANGE ONE. HE NEVER HAD A TURN TO COME TO THE END OF.'],
  ], unsealed: [
    ['next', 'cull! there’s a pink bit on the other end of the pencil!', 'shock'], ['cull', 'THAT IS THE RUBBER. IT IS FOR MISTAKES.'], ['next', 'THAT’S a mistake. and THAT’S a mistake. and—', 'cross'], ['', '(NEXT turns it over, puts its tongue out, and rubs out every full stop but the big one.)'],
  ] } });
  c.set('redrawn', 'tockback', 'stopped');
  await turned(c);
};

const round = (c: Cue): void => {
  c.f.loose = true; c.f.put('ultraguy', 17.4, 9.8); c.f.put('pip', 16.2, 9.4); c.face('ultraguy', 'n');
  for (const [id, x, z] of [['rivet', 18.8, 9.8], ['dash', 14.8, 10], ['stile', 20.2, 9.9], ['cull', 23, 9.5], ['tock', 21.6, 9.8]] as const) c.add(id, id, x, z, 'n');
  c.add('n9', nextIs(c), 13.2, 8.6, 'e'); c.add('g9', 'guy', 11.6, 7.6, 'e'); c.f.who('g9')?.size(1.25);
};
/** You can't stop a full stop. That's when you find out what it was the end OF. */
const turned: Scene = async (c) => {
  await c.t.dark(300);
  c.t.go('lastpage', 17.4, 9.8, 'n');
  c.g.fire = { map: 'lastpage', x: 17.4, z: 13 };
  rest(c.g);
  c.tune(null);
  round(c);
  c.add('fs', 'fullstop', 17.4, 5.2, 's'); c.f.who('fs')?.size(0.72);
  c.look(17.4, 6.4, 1);
  await c.t.light(700);
  if (!c.is('endmet')) {
    c.set('endmet');
    await c.say(['', 'It’s stopped.'], ['stile', 'We did it! We stopped the FULL STOP!', 'glad', 'cheer']);
    await c.wait(900);
    await c.emote('tock', '...', 1200);
    await c.say(['tock', 'Only... that’s what it’s FOR, isn’t it. Stopping.', 'worried'], ['tock', 'So if it’s been stopped...', 'worried']);
    await c.wait(700);
    c.shake(0.7); c.noise('crumble', 0.4);
    await c.say(['fullstop', 'THAT’S RIGHT.'], ['fullstop', 'I WAS ONLY THE LAST BIT OF IT. I WAS HOLDING IT SHUT.']);
    // Everything that was in it
    for (const k of [0.82, 0.94, 1.08, 1.24]) { c.f.who('fs')?.size(k); c.shake(1); c.noise('quake', 0.85 - k * 0.3); await c.wait(520); }
    await c.say(['dash', 'It’s got WORDS in— it’s got everything anybody’s ever SAID in it—', 'shock'], ['cull', 'IT IS NOT A DOT. IT IS EVERY PAGE, FROM THE SIDE.']);
    c.look(17.4, 4.4, 1.5); c.shake(1.6); c.noise('explode', 0.4);
    void c.f.world.roll_(17.4, 2, 60, 2200);
    c.gone('fs'); c.add('fs', 'ending', 17.4, 4.6, 's'); c.f.who('fs')?.size(0.8); c.t.flash();
    await c.wait(1500);
    await c.say(['ending', 'IT’S VERY LATE.'], ['ending', 'EVERYBODY WANTS TO GO HOME. WHY WON’T YOU BE FINISHED?']);
    await c.wait(700);
    await c.say(['next', 'ultraguy! i’ve been doing them! i’ve been doing EVERYBODY! i got them all off the way up!', 'glad'], ['guy', 'I held the paper.', 'glad', 'point'], ['next', 'they all said the same thing. every single one.', 'glad']);
    await c.wait(600);
    await c.say(['', '(They said: IS IT MY GO?)']);
    await c.emote('ultraguy', '!', 1100);
  } else { c.look(17.4, 4.4, 1.5); c.gone('fs'); c.add('fs', 'ending', 17.4, 4.6, 's'); c.f.who('fs')?.size(0.8); await c.say(['ending', 'AND THAT WAS THE END. ...NO? STILL?']); }
  c.t.save();
  await c.fight(['ending'], 'theend', { boss: true, tune: 'finalboss' });
  c.set('ended');
};

export const comma: Scene = async (c) => {
  await c.t.dark(300);
  c.t.go('lastpage', 17.4, 9.8, 'n');
  rest(c.g);
  c.tune('tender');
  round(c);
  c.add('fs', 'fullstop', 18.2, 5.2, 's'); c.f.who('fs')?.size(0.5);
  c.look(17.4, 6.8, 0.96);
  await c.t.light(800);
  await c.say(['', 'It’s gone back to being the size it was. It looks a bit surprised.']);
  await c.say(['fullstop', '...IT’S GOT TO STOP SOMEWHERE.'], ['fullstop', 'IT’S ALL I’M FOR. IF IT DOESN’T STOP, WHERE DO I GO?']);
  await c.wait(1300);
  await c.say(['', 'Nobody’s got an answer to that. They’ve all been where it is.']);
  await c.emote('g9', '...', 1600);
  await c.say(['guy', 'Can I have a go?', 'worried'], ['cull', 'HE WANTS THE PENCIL.'], ['next', 'it’s yours. you said i could only hold it.'], ['cull', 'YOU HELD IT VERY WELL.', 'glad'], ['cull', 'GIVE IT TO HIM.', 'glad', 'point']);
  await c.wait(500);
  await c.say(['guy', 'I’ve only ever BEEN drawn. I’ve never been at this end of it.', 'worried']);
  await c.walk('g9', 16.2, 5.6, 1.6);
  c.look(17.6, 6, 0.84);
  await c.wait(700);
  await c.say(['', 'He puts his tongue out. He does one line. It’s only about so long. It’s a bit wobbly, and it goes down, and off to the left.']);
  c.noise('powerUp'); c.t.flash();
  c.gone('fs'); c.add('co', 'comma', 18.2, 5.5, 's');
  await c.wait(1500);
  await c.emote('co', '!', 1100);
  await c.say(['comma', 'Oh.'], ['comma', '...AND?']);
  await c.wait(700);
  await c.say(['next', 'it’s a COMMA! he’s made it a COMMA!', 'glad'], ['comma', 'And? And THEN what?'], ['guy', 'I don’t know. ...Isn’t it good?', 'glad']);
  // And it all starts up again, from the top down
  c.wide(); c.all('cheer', 'ultraguy', 'pip', 'rivet', 'dash', 'stile', 'cull', 'tock', 'g9', 'n9'); for (const id of ['rivet', 'dash', 'stile', 'tock', 'n9']) void c.hop(id, 3, 0.45); await c.wait(1300);
  c.f.wake(); c.noise('checkpoint'); c.shake(0.5); c.tune('ending');
  for (const [x, z] of [[17, 24], [18, 38], [18, 53], [19, 68], [18, 82]] as const) { c.look(x, z, 1.05); c.noise('bell', 1 + (100 - z) / 90, 0.7); await c.wait(1050); }
  await c.say(['', 'All the way down, they’re getting up. Somebody finishes a sentence. Somebody else starts one.'], ['hob', '...only a BUN, Nan, I said, it’s not the END OF THE WORLD.']);
  await c.wait(600);
  c.look(17, 8, 0.9);
  await c.say(['', 'And a long way off, something goes ting.'], ['board', 'FORTY THOUSAND, ONE HUNDRED AND SEVENTEEN.'], ['board', 'WOULD ANYBODY LIKE TO GO AGAIN?']);
  c.set('commaed');
  await c.t.dark(1500);
};

/** Half a sentence each, and what anybody's got to say about it. */
const half = (id: string, still: string, ...more: readonly Line[]): [string, Scene] => [`lp_${id}`, (c) => chat(`lp_${id}`, [[['', still], ...more], [['', 'It’s no good. There’s not any more of it. Not from down here.']]])];
const all = (map: string) => ({ map, x0: 0, z0: 0, x1: 40, z1: 120 }), strip = (z0: number, z1: number) => ({ map: 'lastpage', x0: 0, z0, x1: 40, z1 }), on = (f: Record<string, boolean>) => !!f.rolled && !f.stopped;
export const LAST: Chapter = {
  talk: Object.fromEntries([
    half('hob', 'It’s HOB. He’s got a bun in one hand. “I said, it’s only a”', ['rivet', 'Only a WHAT, you great lump. ...I’ll ask him after.', 'shock']),
    half('tarry', 'It’s CAPTAIN TARRY. He’s got one foot up on nothing. The boat’s gone from under it. “The tide’ll be in any”', ['dash', 'Any minute— it’s any MINUTE— he’s been saying it for a hundred years—', 'worried']),
    half('hetty', 'It’s HETTY, with her whistle in. “ALL AB”', ['stile', 'She never gets to do the OARD! It’s the best BIT!', 'glad']),
    half('edie', 'It’s EDIE. She’s got the tin open, and she’s holding out a slice. “You’ll not have”', ['', 'ULTRAGUY’s stomach makes a noise. It’s the only noise there is.']),
    half('misslay', 'It’s MISS LAY. She’s got a label tied on her finger, so she won’t forget. It says: LOOK UNDER THE', ['rivet', 'She’d want to know how that comes out.', 'worried']),
    half('des', 'It’s DES. He’s got a tray of seven bacon rolls. They’ve stopped steaming. The steam’s still there. “Sorry about the w”', ['dash', 'I KNOW, DES— I know—', 'cross']),
    half('seal', 'It’s the SEAL. He’s STAYING. For once, nobody told him to.', ['pip', 'bwee.', 'glad'], ['', 'PIP gives him a pat. It leaves the rest of its biscuit.']),
    half('mayor', 'It’s the MAYOR. “And so, in CONCL”', ['rivet', 'Nearest he’s ever got.', 'sad'], ['', 'It’d be the first time anybody ever wanted him to go on.']),
  ]),
  things: { sign_last9: (c) => c.say(['', 'There’s a bit of a page, with a corner off. Somebody’s written very small, all the way up the edge, because they’d run out of room and there was more.'], ['', '“P.S.”']) },
  spots: [
    { ...strip(80, 88), when: (f) => on(f) && !f.lp1, run: one },
    { ...strip(50.6, 56), when: (f) => on(f) && !f.lp2, run: two },
    { ...strip(35.6, 41), when: (f) => on(f) && !f.lp3, run: three },
    { ...strip(20.6, 26), when: (f) => on(f) && !f.lp4, run: four },
    { ...strip(0, 11.4), when: on, run: top },
    { ...strip(0, 11.4), when: (f) => !!f.stopped && !f.ended && !f.commaed, run: turned },
    { ...all('lastpage'), when: (f) => !!f.ended && !f.commaed, run: comma },
    // (Anybody who'd got this far when there was only the one of it)
    { ...all('serving'), when: (f) => !!f.stopped && !f.commaed, run: comma },
  ],
  chests: {},
  goals: [[(f) => !!f.rolled && !f.stopped, 'It’s at the top. It’s a long way up. (SHOPPING’s by the fire, if you want anything. It’s the last shop there is.)'], [(f) => !!f.stopped && !f.commaed, 'It’s THE END. It’s only at the top of the stairs. Everybody wants a go at it.']],
};
