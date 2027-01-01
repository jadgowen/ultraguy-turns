// CHAPTER SIX: HAD YOUR TURN. Everybody's had a go. Somebody's written to thank them for it.
import { GRIP, STUCK } from '../game/grip';
import { bestow, rest } from '../game/party';
import { chat, type Chapter, type Cue, type Scene } from './cue';

const LETTER = '“THANK YOU. YOU’VE HAD YOUR TURN.”';

/** The first night anybody slept in, after the end of it. The clock goes round, and then it goes a bit further. */
export const thirteen: Scene = async (c) => {
  c.tune(null);
  await c.t.dark(1200);
  rest(c.g);
  c.set('six');
  await c.card('CHAPTER SIX', 'HAD YOUR TURN');
  c.t.go('halfway', 19, 19, 'n');
  c.g.fire = { map: 'halfway', x: 19, z: 19 };
  // It's all right, to start with. So's everybody
  const square = ['agnes', 'percy', 'plum', 'miles', 'dot', 'mayor'], bong = async (rate: number, vol: number, ms: number) => { c.noise('bell', rate, vol); c.clock?.strike(); await c.wait(ms); };
  const still = c.f.still; c.f.still = false;
  for (const id of square) c.f.thaw(id, true);
  c.clock?.show('runs'); c.clock?.turn(0, 0);
  c.clockwards(0.72); c.f.snap();
  for (let i = 0; i < 3; i++) { c.noise('bell', 0.7, 0.4); await c.wait(620); }
  void c.t.light(1600);
  for (let i = 0; i < 3; i++) await bong(0.7, 0.6, 760);
  await c.say(['', 'Ten. Eleven. Twelve.']);
  await c.wait(1100);
  await c.say(['', 'That’s the lot. That’s all there is.']);
  await c.wait(900);
  // And it goes a bit further
  c.noise('chargeShot', 0.5, 0.7); c.clock?.turn(STUCK.hour, 0.1, 900); c.shake(0.3);
  await c.wait(900);
  c.clock?.thirteen(); c.clock?.strike(1.6); c.noise('bell', 0.42, 1); c.noise('quake', 0.6, 0.6); c.shake(0.9);
  await c.wait(1500);
  await c.say(['', 'Thirteen.']);
  // Round it goes, and every time it does there's one less of them
  c.look(17.6, 16.6, 1.12);
  await c.wait(1100);
  c.f.still = still;
  for (const [i, id] of square.entries()) { c.clock?.turn(STUCK.hour, 0.1 + (i + 1) * 0.105, 160); c.noise('select', 0.5, 1); c.noise('bell', 0.36, 0.35); c.f.thaw(id, false); await c.wait(560); }
  await c.wait(600);
  await c.out('n');
  c.look(18.6, 15.6, 0.9);
  await c.say(
    ['', 'Everybody’s out in the square. They’ve all got a letter. They’ve all got the same nice, polite smile on.'],
    ['rivet', 'Morning! Did you hear that clock? I only put twelve in it, I’ve not got the', 'glad', 'cheer'],
    ['rivet', '...MAYOR?', 'worried'],
    ['', 'He’s gone grey. He’s grey all the way through, like a drawing with the colour let out. It isn’t like last time. Last time he was in the middle of something.'],
    ['', 'He looks as if he’s finished.'],
  );
  await c.emote('cull', '!', 700);
  await c.say(['cull', 'THERE IS A LETTER IN HIS HAND. IT SAYS:'], ['cull', `${LETTER} “PLEASE LEAVE THINGS AS YOU FOUND THEM. SOMEBODY WILL BE ALONG TO COLLECT YOU.”`], ['tock', 'They’ve all got one. DOT’s got one. BRAM’s got one, he’s using it as a coaster.', 'shock'], ['pip', 'bwee...', 'sad']);
  await c.wait(500);
  c.tune('tender');
  // Along the terrace, and up
  c.look(24, 8, 0.95, 1.4);
  c.add('six_tick', 'tick', 19.4, 9.4, 'e');
  await c.say(['tick', 'No. No, no, NO, there’s only TWELVE—', 'cross']);
  await c.walk('six_tick', 24.1, 8.2, 6.5);
  c.clockwards(0.74);
  c.noise('whoosh', 1.1);
  await c.f.leap('six_tick', GRIP.tick.x, 7.25, GRIP.tick.up, 720, 1.5);
  c.noise('move', 0.5, 1); c.shake(0.4); c.clock?.strike(0.5); c.clock?.turn(STUCK.hour, STUCK.minute, 500);
  await c.wait(800);
  await c.say(['', 'TICK’s got hold of the minute hand. He’s got both feet against the clock.'], ['tick', 'It went to THIRTEEN! There ISN’T a thirteen! And every time it gets a minute past, there’s another lot gone! I’ve got it at half a minute. I can’t feel my elbows.', 'shock', 'slump']);
  c.clock?.turn(STUCK.hour + 0.5, STUCK.minute, 700); c.noise('crumble', 1.4, 0.5); c.shake(0.4);
  await c.say(['tick', 'The OTHER one’s going! TOCK! TOCK, get UP here, I can’t hold both of them!', 'shock']);
  c.look(20.5, 13, 0.95);
  await c.emote('tock', '!', 800);
  await c.say(['tock', 'You’ll want somebody on the hour hand.']);
  await c.walk('tock', 18.6, 13.2, 7); await c.walk('tock', 18.8, 9.8, 7);
  c.clockwards(0.86, 3.4);
  await c.walk('tock', 28.8, 8.2, 8);
  c.noise('whoosh', 0.9); c.clockwards(0.7);
  await c.f.leap('tock', GRIP.tock.x, 7.25, GRIP.tock.up, 760, 1.9);
  c.noise('move', 0.45, 1); c.noise('bell', 0.55, 0.5); c.shake(0.7); c.clock?.strike(0.8); c.clock?.turn(STUCK.hour, STUCK.minute, 420);
  await c.wait(1200);
  await c.say(['', 'It stops.']);
  await c.wait(700);
  await c.say(['tock', 'It’s two bits of wood, you see. It wants one of us on each.'], ['tock', 'You go on. I’ll be along. I’ll be...', 'worried'], ['tick', 'He’ll be STAYING HERE.', 'cross'], ['tock', 'I’ll be staying here. I’m on time, look! I’m exactly where I’m meant to be. It’s awful.', 'sad']);
  c.g.party = c.g.party.filter((m) => m.id !== 'tock'); c.set('tockstays');
  c.gone('tock'); c.gone('six_tick'); c.f.stay('tick6'); c.f.stay('tock6');
  await c.wait(400);
  await c.say(['rivet', 'Letters don’t walk in by themselves. Somebody’s been round with these.', 'worried']);
  c.look(21, 16, 0.8);
  c.noise('whoosh', 1.2);
  c.add('six_dash', 'dash', 33, 16.6, 'w');
  await c.walk('six_dash', 22.4, 17.6, 13);
  await c.say(['dash', 'Morning— post— can’t stop— that’s you done— lovely clock—', 'glad'], ['rivet', 'OI!', 'cross', 'point'], ['dash', 'Got NEARLY by ten and it’s five to— mind your backs—', undefined, 'point']);
  c.noise('whoosh', 1.4);
  await c.walk('six_dash', 19, 1.6, 15);
  c.gone('six_dash');
  await c.wait(500);
  await c.say(['', 'There’s a bit of a breeze. There’s a rubber band, going round and round on the ground.'], ['rivet', 'Did you see that? That was a POSTIE. Up the LONG WAY ROUND. And if NEARLY’s next... oh, no. HOB. And NAN. And the KIDS.', 'shock', 'point'], ['cull', 'THE PAPER IS ODD. IT IS NOT PROPER PAPER. IT IS THE BACK OF AN ENVELOPE.']);
  await c.emote('ultraguy', '...', 1300);
  await c.say(['rivet', 'We’ll walk it. The HAULER’s got one on her windscreen.', 'sad']);
  await c.in(); c.look();
  c.tune('halfway');
};

/** The mill's coming down, and they're all stood under it. */
const mill: Scene = async (c) => {
  c.set('mill6');
  c.tune(null);
  await c.wait(300);
  await c.walk('ultraguy', 18.6, 22.4, 3.4);
  c.look(15.6, 18, 0.95);
  c.noise('crumble', 0.7); c.shake(0.6);
  await c.out('n');
  await c.say(
    ['', 'HOB’s got a letter. NAN’s got a letter. MO and FLO have got one between them, to share.'],
    ['', 'HOB had just been going to oil the wheel. It’s going round on its own, faster than it ought to, with nobody minding it. The whole front of the mill’s started to lean.'],
    ['rivet', 'That’s coming down. That’s coming DOWN, and they’re all stood UNDER it!', 'shock', 'point'],
  );
  c.wide(); c.noise('quake', 0.7); c.shake(0.8); c.all('gasp', 'cull', 'pip', 'ultraguy');
  await c.walk('rivet', 15.4, 18.3, 9);
  c.noise('punch', 0.6); c.noise('explode', 0.5, 0.7); c.shake(1.5); c.t.flash(); c.act('rivet', 'lift'); c.look(15.4, 17.6, 0.6);
  await c.wait(1300); c.all(null, 'cull', 'pip', 'ultraguy');
  await c.say(['', 'She gets her shoulder in under the beam. It stops. It all stops. There’s a bit of dust.'], ['rivet', '...Right. That’s... yes. That’s got it.', 'worried'], ['rivet', 'Nobody make me laugh.', 'cross']);
  c.tune('tender');
  await c.emote('pip', '!', 800);
  await c.say(
    ['cull', 'I WILL HOLD THE OTHER SIDE.'], ['rivet', 'You’ve not got shoulders, love. You’ve got a lens cap.', 'glad', 'laugh'],
    ['rivet', 'I can prop it. I can put it RIGHT, give me a week, and the wood out of that bridge. But I can’t let go of it to come and help you. If I let go of it, that’s them.', 'worried'],
  );
  await c.walk('ultraguy', 16.6, 18.5, 6); c.act('ultraguy', 'lift'); c.noise('move', 0.5); c.shake(0.3);
  await c.say(
    ['', 'ULTRAGUY’s already got his hands under the beam.'],
    ['rivet', 'No. Give over. You’re wanted up the road.', 'cross'],
  );
  await c.wait(700);
  await c.say(
    ['rivet', 'Go on. Somebody’s got to have a word with that postie, and it can’t be me, I’d only shout.', 'worried'],
    ['rivet', 'You’ve never known what to do when it’s not your go to help. I’ve noticed that about you.', 'sad'],
    ['rivet', 'It’s my go. All right? You’ll get another one.', 'glad'],
  );
  await c.emote('ultraguy', '...', 1500);
  c.act('ultraguy', null); await c.walk('pip', 14.5, 18.6, 3);
  await c.say(['rivet', 'PIP. You look after him.'], ['pip', '...bwee.', 'sad'], ['rivet', 'I know. I know, love. It’s only a week.', 'sad'], ['rivet', 'And take this. It’s the GOOD one. You’re not to lend it to anybody.', 'glad']);
  c.set('rivetstays'); c.g.party = c.g.party.filter((m) => m.id !== 'rivet');
  c.gone('rivet'); c.f.add('rivet6', 'rivet', 15.4, 18.3, 'n'); c.act('rivet6', 'lift');
  await c.got('Got RIVET’S GOOD SPANNER. It’s heavier than it looks. She’s stopped behind, at NEARLY, holding up a mill.');
  // And the postie, coming out of somebody's gate
  c.look(29, 22, 0.9);
  c.add('six_dash', 'dash', 27.6, 19.8, 's');
  await c.emote('six_dash', '!', 700);
  await c.say(['dash', 'That’s NEARLY done— nearly— ha— they never get tired of that—', 'glad'], ['cull', 'STOP. WHAT IS IN THOSE LETTERS?', 'cross'], ['dash', 'Couldn’t tell you— don’t read ’em— deliver ’em— “get these round sharpish”, he says— so I’m sharpish—'], ['dash', 'Four hundred still to sort— can’t stop— never have—', 'worried']);
  await c.walk('six_dash', 29.5, 22, 8);
  c.noise('door', 1.8); c.gone('six_dash');
  await c.wait(700);
  await c.say(['', 'She’s gone in the postbox. The flap’s still going.'], ['cull', 'THAT IS A VERY SMALL HOLE.'], ['pip', 'bwee?', 'glad'], ['cull', 'WE COULD POST OURSELVES. I HAVE A STAMP. IT IS OF A HILL.']);
  await c.in(); c.look();
  c.tune('nearly');
};
const mill6 = (c: Cue): Promise<void> => c.is('six') && !c.is('mill6') ? mill(c) : Promise.resolve();

/** Everywhere there's a red one. */
export const BOXES: readonly (readonly [flag: string, map: string, name: string, x: number, z: number])[] = [
  ['posted', 'halfway', 'HALFWAY', 23.5, 15.4], ['posted', 'nearly', 'NEARLY', 29.5, 24.6], ['posted', 'harbour', 'HOLDING-ON-SEA', 26.5, 31.6], ['posted', 'junction', 'SOMEWHERE JUNCTION', 20.5, 26.6], ['chutes', 'sorting', 'THE SORTING OFFICE', 16.5, 28.4], ['lost', 'lost', 'LOST PROPERTY', 24.5, 16.6], ['serving', 'serving', 'THE TICKET HALL', 10.5, 26.4],
];
/** Where the chute spits you out. */
export const LANDS = [11.5, 20.6] as const;
export const postbox: Scene = async (c) => {
  if (!c.is('mill6')) return c.say(['', 'It’s a postbox. NEXT COLLECTION: it doesn’t say when. It just says NEXT COLLECTION.']);
  if (!c.is('posted') && c.is('chutes')) {
    // There and back: you can always nip home for a bun
    const back = c.g.map === 'sorting';
    if ((await c.pick(back ? 'It’s a postbox, in a post office. It must know a short cut.' : 'The flap’s still warm.', back ? 'BACK TO NEARLY' : 'BACK TO SORTING', 'NOWHERE')) !== 0) return;
    c.noise('door', 1.8); c.noise('whoosh', 0.8);
    const [, m, , x, z] = BOXES.find(([, m]) => m === (back ? 'nearly' : 'sorting'))!;
    await c.t.travel(m, x, z, back ? 's' : 'n');
    return;
  }
  if (!c.is('posted')) {
    if ((await c.pick('It’s a very small hole.', 'POST YOURSELVES', 'NOT JUST YET')) !== 0) return;
    await c.say(['', 'CULL puts the stamp on. It goes on ULTRAGUY, in the middle of the forehead.'], ['cull', 'FIRST CLASS.', 'glad', 'cheer']);
    c.noise('door', 1.8); c.noise('whoosh', 0.7);
    await c.t.travel('chutes', ...LANDS, 'n');
    return;
  }
  const to = BOXES.filter(([f, m]) => c.is(f) && m !== c.g.map), i = await c.pick('Where’s it going?', ...to.map(([, , n]) => n), 'NOWHERE');
  if (i < 0 || i >= to.length) return;
  c.noise('door', 1.8); c.noise('whoosh', 0.8);
  const [, m, , x, z] = to[i];
  await c.t.travel(m, x, z, 's');
};

const chutesIn: Scene = async (c) => {
  if (c.is('chutes')) return;
  c.set('chutes'); c.g.fire = { map: 'chutes', x: LANDS[0], z: LANDS[1] };
  c.noise('crumble', 1.3, 0.6);
  await c.wait(500); await c.out('n');
  await c.say(['', 'They come out of a chute, one at a time, onto some sacks. PIP comes out last. It’s got “DO NOT BEND” on it.'], ['cull', 'THIS IS WHERE LETTERS GO. IT IS ALL PLANKS, AND A LONG WAY DOWN.', 'worried'], ['', 'It goes quiet. It’s the bit where RIVET would have said something.']);
  await c.emote('pip', '...', 1000);
  await c.say(['cull', '“THAT WANTS A HANDRAIL.”'], ['pip', 'bwee!', 'glad'], ['cull', 'I WAS BEING RIVET. WAS IT ALL RIGHT?', 'worried'], ['', '(He nods. It was quite good.)']);
  await c.in();
};
const officeIn: Scene = async (c) => {
  if (c.is('office')) return;
  c.set('office');
  await c.wait(400); await c.out('n');
  await c.say(['cull', 'THREE PARCELS. THREE SCALES. IT IS LIKE THE CLOCK, BUT WITH STRING.'], ['', '(There’s a sign: ALL PARCELS TO BE WEIGHED BEFORE THE SHUTTER GOES UP. IF YOU GET ONE STUCK, GO OUT AND COME IN AGAIN.)']);
  await c.in();
};
const weighedIn: Scene = async (c) => c.say(['', 'All three needles go round and stop. The shutter goes up. Behind it, there’s a wall of pigeonholes, and no pigeons.']);
const pigeon: Scene = async (c) => { await c.out('n'); await c.say(['cull', 'EVERY LIGHT IS ON. EVERYBODY HAS POST.'], ['pip', 'bwee.', 'sad'], ['cull', 'NO. THERE IS NONE FOR ULTRAGUY. I HAVE LOOKED TWICE.', 'sad']); await c.in(); };

/** Everything that comes in goes out. It's had a very long shift. */
const franker: Scene = async (c) => {
  await c.walk('ultraguy', 17, 8.6, 3);
  c.look(17, 5.6, 0.95);
  await c.out('n');
  if (!c.is('frankmet')) {
    c.set('frankmet');
    c.add('d6', 'dash', 21.6, 6.6, 'w');
    await c.say(['dash', 'You POSTED yourselves— that’s against— well there isn’t a rule— that’s brilliant—', 'glad', 'cheer'], ['cull', 'EVERYBODY YOU HAVE DELIVERED TO HAS GONE GREY.'], ['dash', 'They’re just pleased— people are quiet when they’re pleased—', 'glad'], ['cull', 'HAVE YOU EVER LOOKED BACK?']);
    await c.emote('d6', '...', 900);
    await c.say(['dash', '...I don’t— there’s always the next one— if you look back you’re late—', 'worried']);
    c.noise('crumble', 0.7); c.shake(0.4);
    await c.say(['franker', 'NEXT. ITEM.'], ['', 'It’s a machine the size of a chapel. It’s got an ink pad, and a slot, and a stamp on the end of an arm. It’s been printing THANK YOU since Tuesday, and it’s printing one now.'], ['franker', 'EVERYTHING. THAT COMES IN. GOES OUT. FOUR ITEMS. NOT. FRANKED.']);
  } else await c.say(['franker', 'RETURNED. ITEMS. HOLD STILL.']);
  c.t.save();
  await c.fight(['franker'], 'office', {
    boss: true, tune: 'boss', rescue: ['dash'],
    lines: {
      join: [
        ['franker', 'ITEM. FOUR HUNDRED AND ONE. TO: DASH.'], ['dash', 'That’s— there’s one for ME—', 'shock'],
        ['dash', '“THANK YOU. YOU’VE HAD YOUR—”'], ['dash', 'No— no I’ve not— I’ve not even had my LUNCH—', 'worried'],
        ['cull', 'DO NOT READ THE REST OF IT.', 'worried'], ['dash', 'Four hundred of these— I took FOUR HUNDRED of these round— I put them in people’s HANDS—', 'sad'],
        ['dash', 'Right— shove up— I know where it jams—', 'cross', 'point'],
      ],
    },
  });
  c.gone('d6'); c.set('franked', 'dash'); c.f.gather();
  c.tune('tender');
  await c.out('n');
  await c.say(['franker', 'NOTHING. LEFT. TO GO OUT.'], ['franker', '...IS THAT. ALLOWED?'], ['dash', 'It’s called the weekend— I’ve heard of it—'], ['', 'It goes ting. Its little arm comes down, slowly, and it leans on it.']);
  await c.wait(700);
  await c.say(
    ['dash', 'I was told “get these round sharpish”— so I did— I was so EARLY with them—', 'worried'],
    ['dash', 'I’m always early— you turn up early, nobody’s in— you put it through the door and you’re gone— I’ve never seen anybody OPEN one—', 'sad'],
  );
  await c.emote('ultraguy', '...', 1000);
  await c.say(['', '(He holds the sack open. He looks at the four letters in the bottom of it. He looks at her.)'], ['dash', 'Those are the last ones— PIP— CULL— and one for RIVET and one for TOCK— and there’s one says NEXT, that’s not even a NAME—', 'worried']);
  await c.say(['cull', 'DO NOT DELIVER THEM.'], ['dash', '...I’ve never NOT—', 'shock'], ['pip', 'bwee.', 'glad'], ['dash', '...All right— all right. I’ll hang on to them. I’ll be— what’s the word—', 'worried'], ['cull', 'LATE.'], ['dash', 'LATE. Ooh. That’s horrible. Is it always like that?', 'shock']);
  await c.wait(500);
  await c.say(['cull', 'WHO SENDS THEM?'], ['dash', 'Never met him— comes down the pipe— there’s only an address on the back—'], ['dash', '“GUY. THE FAR END.”']);
  await c.emote('ultraguy', '!', 1200);
  await c.say(['dash', 'And the people— once they’ve had their letter— the van comes round— they all go to LOST PROPERTY. That’s the end of my round— I’ve never been past the counter—', 'worried'], ['cull', 'THEN THAT IS NEXT.']);
  c.look(17, 12, 0.9);
  c.add('n6', nextIs(c), 17, 13.6, 'n');
  await c.emote('n6', '?', 800);
  await c.say(['next', 'did somebody say me?', 'glad']);
  await c.walk('n6', 17, 10.4, 2.4);
  await c.say(['cull', 'HOW DID YOU GET HERE?'], ['next', 'i posted myself. i saw you do it. i went to HALFWAY, and then i went to the seaside by accident, and then i came here.'], ['next', 'everybody’s gone quiet at home. DOT won’t play cards. can i come with you? i’ve never been anywhere. i’ve only been next.', 'sad']);
  await c.say(['dash', 'I like it— it’s keen—', 'glad'], ['cull', 'IT IS TOO SMALL. IT HAS NOT GOT A WEAPON.', 'cross'], ['next', 'you could lend me your pencil.', 'glad'], ['cull', 'NO.', 'cross'], ['cull', '...YOU MAY HOLD IT WHEN IT IS NOT DANGEROUS.', 'glad']);
  c.set('nextcomes', 'posted', 'seven');
  bestow(c.g, 'satchel');
  c.noise('clear');
  await c.got('DASH has joined the queue. She was early for it. NEXT’s come too.');
  await c.say(['dash', 'Any postbox— anywhere I’ve been— I can get us there before we’ve set off—', 'glad', 'point'], ['dash', 'LOST PROPERTY’s through the hatch— up the back there— mind the step— there’s no step— mind it anyway—', undefined, 'point']);
  c.gone('n6');
  await c.in(); c.look();
  c.tune('post');
};
/** What colour it is, these days. */
export const nextIs = (c: Cue): string => `next_${(['orange', 'blue', 'green', 'pink'] as const).find((k) => c.is(`next_${k}`)) ?? 'orange'}`;

/** People who've had a letter. */
const GREY: Record<string, string> = {
  mayor: 'The MAYOR’s got his hat over his heart. He’s finished his speech. It’s the first time he’s ever finished one.', dot: 'DOT’s grey, right down to the apron. She’s left the tin out, and the bit of card. Even now.',
  percy: 'PERCY’s signed his picture. He never signs them. He says it’s bad luck, it means they’re done.', plum: 'PLUM’s put her hammer away. In the box. In the right place.', wick: 'WICK’s wound his line in. There’s a fish sat next to him, looking worried.',
  miles: 'MILES has got his hat on his knee, like you do at the end of a shift.', agnes: 'AGNES has got a letter with her own name on it. She’ll have been so pleased.', pike: 'PIKE’s folded his map up. It’s the first time anybody’s ever got one to go back the right way.',
  hob: 'HOB’s got an oil can in his hand. He’s smiling at NAN. It’s a nice smile. There’s nobody in it.', nan: 'NAN’s knitting’s cast off. She’d only got one sleeve done.', mo: 'MO’s holding one side of a letter.', flo: 'FLO’s holding the other side.',
  brew: 'BREW’s turned the urn off. She’s left a cup out.', vi: 'VI’s put the shutters half down, and then she’s stopped.', edie: 'EDIE’s got the tin on her knee. It’s empty. It’s been washed up.',
};
/** What there is to say to somebody who's had their turn. */
export const grey = (id: string): Scene => (c) => c.say(['', GREY[id] ?? 'Grey, and smiling, and holding a letter. THANK YOU. YOU’VE HAD YOUR TURN. You could knock on them. It’d sound like a door.']);

/** Somebody's got to tell her. */
const told: Scene = async (c) => {
  c.set('toldrivet');
  await c.say(['rivet', 'There you are. Budge up, let’s have a look at you. Where’s the big lad?', 'glad']);
  await c.emote('ultraguy', '...', 1500);
  await c.say(['dash', 'He’s— it was— he stood in front of—', 'worried'], ['rivet', '...Oh.', 'shock'], ['', 'She doesn’t say anything for a bit. The beam creaks. She gives it a look, and it stops.'], ['rivet', 'He offered to hold the other side of this. He’s not even got SHOULDERS.', 'sad'], ['rivet', 'Is there a shelf? With his name on it? Then that’s not gone. That’s PUT somewhere. I’ve got a whole van of things that are only put somewhere.', 'cross'], ['rivet', 'You go and get this GUY. I’ll get this mill stood up. And then we’ll see about the big lad.', 'cross']);
};
export const SIX: Chapter = {
  talk: {
    franker: (c) => (c.is('franked') ? chat('franker', [[['franker', 'NOTHING. TO DO. IT IS. VERY QUIET.'], ['franker', 'I. LIKE IT.']], [['franker', 'I HAVE. FRANKED. MY OWN FOOT. TO SEE.'], ['', 'It says THANK YOU.']]]) : franker(c)),
    rivet6: (c) => c.is('culled') && !c.is('toldrivet') ? told(c) : chat('rivet6', [
      [['rivet', 'I’m FINE. I’ve got a flask. I can very nearly reach it.', 'glad', 'laugh'], ['', '(He passes it to her.)'], ['rivet', '...Ta, love.', 'glad']],
      [['rivet', 'I’ve got two props in. It’s only on one shoulder, now. I can scratch my nose.', 'glad']],
      [['rivet', 'I talk to them, you know. HOB and NAN, and the kids. I tell them how it’s going. MO’d want to know about the beams.', 'glad'], ['rivet', 'It’s not that they don’t answer. It’s that they look so HAPPY about it.', 'sad']],
    ]),
    tick6: (c) => (c.clockwards(0.72), chat('tick6', [[['tick', 'Half a minute past! It’s been half a minute past since BREAKFAST!', 'shock'], ['tick', 'You be quick. No. You be PROPER. Be proper, and we’ll be here.', 'worried']], [['tick', 'He’s stronger than he looks. Don’t tell him. He’ll look down, and see how he’s doing it.', 'glad']]])),
    tock6: (c) => (c.clockwards(0.72), chat('tock6', [[['tock', 'I’ve not been late for anything since you left. I don’t know what to do with myself.', 'worried']], [['tock', 'We’ve been talking. We’ve got both our hands full, so there’s only talking. He likes trains. I never KNEW that. I live in a STATION.', 'glad']]])),
  },
  things: {
    box_halfway: postbox, box_nearly: postbox, box_harbour: postbox, box_junction: postbox, box_sorting: postbox, box_lost: postbox,
    hauler6: (c) => c.say(['', 'There’s a letter under the wiper. “THANK YOU FOR DRIVING.” The engine’s smiling. You wouldn’t think an engine could.'], ['', '(It’s shanks’s pony, then. Or the post.)']),
    hatch: (c) => (c.is('seven') ? c.t.travel('lost', 18, 17, 'n') : c.say(['', 'A hatch. LOST PROPERTY. RING FOR ATTENTION. (There’s no bell. There’s a bell-shaped bit where there was one.)'])),
    sign_scales: (c) => c.say(['', 'ALL PARCELS TO BE WEIGHED BEFORE THE SHUTTER GOES UP. IF YOU GET ONE STUCK, GO OUT AND COME IN AGAIN. (WE ALL DO.)']),
    sign_pigeon: (c) => c.say(['', 'PIGEONHOLES. PRESS ONE, AND IT DOES ITS NEIGHBOURS AS WELL (UP, DOWN, AND EITHER SIDE). ALL SIX LIT MEANS EVERYBODY’S GOT THEIR POST.']),
    sign_chutes: (c) => c.say(['', 'TO SORTING. HOLD ON TO YOUR HAT. IF YOU HAVE ALREADY LET GO OF YOUR HAT: IT’S DOWN THERE.']),
  },
  solved: { parcels: weighedIn, pigeon },
  spots: [
    { map: 'nearly', x0: 12, z0: 17, x1: 30, z1: 26, when: (f) => !!f.six && !f.mill6, run: mill6 },
    { map: 'sorting', x0: 4, z0: 3, x1: 31, z1: 9.4, when: (f) => !!f.pigeon && !f.franked, run: franker },
  ],
  enter: { chutes: chutesIn, sorting: officeIn },
  chests: { c_chutes1: { bag: { flask: 3, fuse: 2 }, bolts: 240 }, c_chutes2: { gear: 'rubberband', bolts: 120 }, c_chutes3: { bag: { battery: 2 }, bolts: 200 }, c_sorting: { bag: { flask: 2, battery: 1 }, note: 7 } },
  finds: {
    so_sack: { look: 'Letters to somebody called OCCUPIER. They must be ever so popular.', bolts: 90, again: 'OCCUPIER still hasn’t been in.' },
    so_table: { look: 'A jigsaw. It’s addressed. Somebody’s put a stamp on every single piece, and posted them one at a time.', again: 'There’s one missing. It’ll be in the post.' },
    so_press: { look: 'DEAD LETTERS, it says. There’s a Q in there, and it’s not looking well.', bag: { fuse: 1 }, again: 'He leaves the Q some water.' },
    so_jar: { look: 'A jar of stamps that never got licked. They’re all of the same hill.', bag: { mint: 1 }, again: 'CULL’s got his eye on one.' },
    ch_sack2: { look: 'It broke their fall. There’s a dent in it, the shape of PIP.', bag: { bun: 1 }, again: 'He plumps it up a bit, for whoever’s next.' },
    ch_crate2: { look: 'THIS WAY UP. It’s upside down. He turns it over. Something inside says “thank you”.', bolts: 110, again: 'THIS WAY UP. It is, now.' },
  },
  keys: [
    { when: (f) => !!f.rivetstays && !f.rivetback, name: 'RIVET’S GOOD SPANNER', text: 'She’s not to be without it long. He’s wrapped it in his other scarf. He hasn’t got another scarf. It’s in the first one.' },
    { when: (f) => !!f.franked && !f.again, name: 'THE LAST LETTERS', text: 'PIP. CULL. RIVET. TOCK. NEXT. They’re all still sealed. DASH has got them down the front of her jacket, and she can feel every one of them.' },
  ],
  goals: [
    [(f) => !!f.done && !f.six, 'CHAPTER SIX starts when he goes to BED. It’s at the INN, in HALFWAY: the red roof, up on the left.'],
    [(f) => !!f.six && !f.mill6, 'Up THE LONG WAY ROUND, north out of HALFWAY, after the postie. She said NEARLY was next.'],
    [(f) => !!f.mill6 && !f.chutes, 'She went in the postbox, at NEARLY, by the houses on the right. It’s a very small hole.'],
    [(f) => !!f.chutes && !f.office, 'Along the planks, and all the way round THE ROUND, to the SORTING OFFICE.'],
    [(f) => !!f.office && !f.parcels, 'The shutter’s down till all three parcels are on the scales.'],
    [(f) => !!f.parcels && !f.pigeon, 'The next shutter wants all six pigeonholes lit.'],
    [(f) => !!f.pigeon && !f.franked, 'Something’s going THUMP, up at the top of the SORTING OFFICE.'],
  ],
};
