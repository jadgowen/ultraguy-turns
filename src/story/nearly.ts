// NEARLY: a mill, a bridge, and a miller who could do with a go. And what comes after it, on the way up.
import { chat, type Cue, type Scene } from './cue';

const partOf = (c: Cue, id: string): void => { c.g.party = c.g.party.filter((m) => m.id !== id); };
/** The place again, as it is now: bridges down, and people where they've got to. */
const again = (c: Cue, x: number, z: number, way: 's' | 'n'): void => { c.t.flash(); c.t.go('nearly', x, z, way); c.f.free = false; };

const arrive: Scene = async (c) => {
  if (c.is('gate')) return c.is('reunion') ? undefined : reunion(c);
  if (c.is('nearly')) return;
  c.set('nearly');
  await c.wait(500);
  await c.walk('ultraguy', 20, 30.6, 3);
  await c.say(['', 'NEARLY. It’s a mill, and three houses, and a bench. There’s a sign with a smile painted on it: YOU’RE NEARLY THERE.'], ['pip', 'bwee!', 'glad']);
  c.look(14.8, 23, 0.8);
  await c.wait(900);
  await c.say(['', 'There’s two kids on the green, stopped on one leg.'], ['', 'They’ve got their tongues out. They weren’t caught by it. They were playing STATUES.'], ['', 'They’re winning.']);
  c.look(23, 14.5, 0.85);
  await c.wait(900);
  await c.say(['', 'And there’s the way on, over the river. Or there would be. The bridge is up.']);
  c.noise('bell', 0.6, 0.6);
  c.look(19.6, 9, 0.9);
  await c.say(['horn', 'NOW SERVING. TWENTY-TWO. NUMBER TWENTY-TWO TO THE GATE, PLEASE.']);
  await c.wait(900);
  await c.say(['', '(Somewhere, a long way off, a door opens. Somebody says “ooh, that’s m”. It shuts.)'], ['horn', 'THANK YOU. PLEASE WAIT.']);
  c.look();
};

/** The miller, and a ticket that isn't his. */
const hob: Scene = async (c) => {
  if (c.is('gate')) return cart(c);
  if (c.is('bridge2')) return c.say(['', 'HOB’s stopped, with one hand up. You can’t tell if it’s waving, or shading his eyes. He’s looking at NAN.']);
  if (c.is('lent') && c.is('grind')) return down(c);
  if (c.is('lent')) return chat('hob', [[['hob', 'It’s down the hatch, in the mill. Mind the third step. There isn’t one.']], [['hob', 'I keep looking at this ticket. I’ve not put it down yet. I’m a bit frightened to.', 'worried']]]);
  await c.say(['', 'He’s all over flour. It’s HOB; it’s on his apron. He’s got both hands on the handle that lets the bridge down, and he’s stopped.']);
  await c.walk('ultraguy', 24, 16.5, 3); c.face('ultraguy', 'n');
  c.look(24.4, 15.4, 0.7);
  await c.say(['', 'ULTRAGUY has a go at the handle. He has another go, with his foot up. It’s a miller’s handle. It wants a miller.']);
  await c.emote('ultraguy', '...', 900);
  c.f.loose = true;
  await c.walk('pip', 26, 15.8, 4); c.face('pip', 'w');
  await c.say(['pip', 'bwee?', 'worried'], ['', 'PIP’s looking at HOB. Then it looks at its ticket.']);
  await c.emote('ultraguy', '!', 700);
  await c.say(['', 'He shakes his head. He’s only just got it back.'], ['pip', 'bwee.'], ['', 'It says it’ll only be a minute.']);
  await c.wait(500);
  c.noise('pip_trill', 0.8);
  await c.say(['', 'PIP tucks the ticket into HOB’s top pocket. It pats it, twice. It’s about to say someth']);
  c.noise('powerDown', 1.6, 0.6);
  partOf(c, 'pip');
  c.set('lent');
  again(c, 24, 16.5, 'n');
  c.f.thaw('hob', true); c.f.thaw('pipn', false);
  c.look(24.8, 15.6, 0.7);
  await c.emote('hob', '!', 700);
  c.face('hob', 's');
  await c.say(
    ['hob', 'and a bit more, and a bit OH. Oh, my back. Who’s stopped my wheel?', 'shock'],
    ['hob', '...Who’s stopped my RIVER?', 'cross'],
  );
  await c.wait(400);
  await c.say(
    ['hob', 'It was her with the spanner wanted the bridge down. RIVET. I’d let her over, and put it up again, on account of what’s in the cellar. I didn’t want it getting out.'],
    ['hob', 'And then this voice says “TWENTY”, and I thought, well, that’s not me, I’m', 'shock'],
    ['hob', '...What’s this in my pocket?', 'worried'],
  );
  c.face('hob', 'e');
  await c.wait(700);
  await c.say(['hob', 'It’s that little one’s. Isn’t it? It’s given me its go.', 'shock'], ['hob', 'I’m sixty-one. I don’t think anybody’s ever given me their go.', 'sad']);
  c.face('hob', 's');
  await c.say(
    ['hob', 'Right. Then we’ll not waste it. The bridge runs off the wheel, and the wheel’s jammed. It’s the stones, down below. They’ve got a mind of their own.'],
    ['hob', 'I MEAN it. They started up on Tuesday, without me. SAME AGAIN, SAME AGAIN. It’s got weevils in, and they’ve got TICKETS.', 'cross'],
    ['hob', 'You’re the only one going. Here: that’s for the cellar. Stop the stones, and I’ll get you over.'],
  );
  c.look();
  await c.got('HOB’s given him THE CELLAR KEY.');
  await c.say(['', 'He’s on his own again, then. PIP’s just there. It’s got its eye open.'], ['', '(On your own there’s nobody to pick you up. Buns, a pot of tea, and WAIT.)']);
};

/** Wheel's turning: down comes the bridge. And he's still got the ticket. */
const down: Scene = async (c) => {
  await c.walk('ultraguy', 24, 16.5, 3); c.face('ultraguy', 'n');
  c.look(23.8, 15, 0.82);
  await c.say(['hob', 'Hear that? That’s her. That’s my wheel. Stand clear.', 'glad', 'point']);
  c.face('hob', 'w');
  c.noise('quake', 0.8, 0.6); c.shake(0.6);
  await c.wait(900);
  c.noise('crumble', 0.8, 0.7);
  c.set('bridge');
  again(c, 24, 16.5, 'n');
  c.f.thaw('hob', true); c.f.thaw('pipn', false);
  c.look(23.8, 15, 0.82);
  await c.wait(900);
  await c.say(['hob', 'There you go. Forty years, and she’s never once stuck.', 'glad', 'laugh']);
  c.tune('tender');
  c.look(29.6, 18.8, 0.94);
  c.face('hob', 'e');
  await c.wait(900);
  await c.say(['hob', '...That’s my wife, on the bench. NAN. She’s turning a heel.', 'glad'], ['hob', 'I’ve been looking at her this whole time, you know. While you were down there. I could see she was going to look up.', 'glad']);
  await c.wait(500);
  await c.say(
    ['hob', 'I could hang on to this. Couldn’t I? I could go and sit with her. I’d not be in anybody’s way.', 'worried'],
    ['hob', 'I could sit there as long as I liked.', 'sad'],
  );
  await c.emote('ultraguy', '...', 1100);
  await c.say(['', 'ULTRAGUY doesn’t say anything. He doesn’t put his hand out, either.']);
  await c.wait(900);
  await c.say(
    ['hob', 'Only I’d be sat there on my own. Wouldn’t I? She’d not look up. She’d just be always about to.', 'sad'],
    ['hob', 'No. I’ll wait my turn. I’d sooner have it when she’s having hers.'],
  );
  await c.wait(400);
  c.look(25, 15.6, 0.7);
  await c.say(['hob', 'Take it. Go on, quick, before I have a think about it.', 'worried']);
  await c.walk('hob', 25.5, 15.4, 2);
  await c.say(['hob', 'You tell them, up there. Tell them it’s her turn to pick where we go on Sun', 'shock']);
  c.f.thaw('hob', false); c.noise('powerDown', 1.4, 0.6);
  await c.wait(700);
  c.noise('powerUp'); c.t.flash();
  c.set('bridge2'); c.f.leave('pipn');
  const { join } = await import('../game/party');
  join(c.g, 'pip'); c.f.gather(); c.f.loose = true; c.f.put('pip', 26.6, 16);
  await c.say(['pip', 'ing!', 'glad']);
  await c.emote('pip', '?', 900);
  await c.say(['', 'It looks at the bridge. It looks at HOB. It looks at the ticket, back in its own claw.'], ['pip', '...bwee.', 'sad']);
  await c.walk('pip', 26, 15.2, 2); c.face('pip', 'w');
  await c.say(['', 'It pats his pocket, twice, where the ticket was.']);
  c.f.loose = false;
  c.look();
  c.noise('clear');
  c.tune('nearly');
  await c.got('PIP’s back in the queue! And the bridge is down.');
};

/** Everything going, and those two on the bench. */
const reunion: Scene = async (c) => {
  c.set('reunion');
  await c.wait(400);
  c.look(32.6, 21.6, 0.8);
  c.add('hob2', 'hob', 32.5, 22.75, 'e'); c.f.leave('hob'); c.face('nan', 'w');
  await c.wait(1000);
  await c.say(['nan', '...and I looked up, and there you were with flour in your eyebrows, same as ever. What are you blubbing for?', 'glad'], ['hob2', 'Nothing. Where d’you want to go on Sunday?', 'sad'], ['nan', 'I thought we might just stop here.', 'glad'], ['hob2', 'That’d be grand.', 'glad']);
  c.wide(); c.look(33.4, 22.6, 0.6); await c.hug('hob2', 'nan', 2200); c.wide(false);
  await c.wait(600);
  c.look(14.8, 23, 0.82);
  await c.say(['mo', 'YOU MOVED!', 'cross', 'cheer'], ['flo', 'EVERYBODY moved! That doesn’t COUNT!', 'cross']);
  c.look();
  await c.wait(300);
  await c.out('n');
  await c.say(['rivet', 'Look at that. The whole place. It’s only small, but there’s a lot going on in it.', 'glad', 'point'], ['rivet', 'HOB’ll take us down in the cart, if you ask him. Have a look round first, if you want. Nobody’s in a hurry. That’s the BEAUTY of it.', 'glad']);
  await c.in();
  c.gone('hob2');
  c.t.go('nearly', c.at.x, c.at.z, 's'); c.f.free = false;
};
const cart: Scene = async (c) => {
  if (c.is('home')) return chat('hob', [[['hob', 'She picked the bench. Forty years, I’ve said, we could go to the SEA. She says, what’s it got that the bench hasn’t?', 'glad']], [['hob', 'I’ve still got the pocket sewn up, where that ticket was. Daft, isn’t it.', 'glad']]]);
  await c.say(['hob', 'You did it, then. I was about to say “Sunday”. I’d got as far as “Sun”.', 'glad'], ['hob', 'I’m taking the bread down to HALFWAY. There’s to be a do. Hop on, if you’re coming.', 'glad']);
  if ((await c.pick('HOB’s cart, down to HALFWAY?', 'HOP ON', 'NOT JUST YET')) !== 0) return c.say(['hob', 'She’ll keep. So will the bread. I say that. Don’t be long.', 'glad']);
  await c.say(['', 'It’s a slow cart, and it’s a nice evening. RIVET’s asleep before the first bend, stood up. She’s got used to it.']);
  await c.t.travel('halfway', 18.6, 18.2, 'n');
};

const hatch: Scene = async (c) => {
  if (!c.is('lent') && !c.is('gate')) return c.say(['', 'It’s a hatch, and it’s padlocked. Something’s going round and round, underneath.'], ['', '“SAME AGAIN,” it’s saying. “SAME AGAIN. SAME AGAIN.”']);
  if (c.is('gate') && !c.is('grind')) return c.say(['', 'It’s quiet, down there.']);
  await c.t.travel('cellar', 13, 17.8, 'n');
};
const cellarIn: Scene = async (c) => {
  if (c.is('cellar')) return;
  c.set('cellar');
  await c.wait(400);
  await c.say(['', 'It’s dark, and it’s dusty, and something’s having its tea in the corner.'], ['', 'There’s four hundredweight of stone going round at the far end. It’s talking to itself.']);
};
/** It was told to keep going. */
const grind: Scene = async (c) => {
  const first = !c.is('ground');
  await c.walk('ultraguy', 13, 11, 3); c.face('ultraguy', 'n');
  c.look(13, 8.6, 0.74);
  if (first) {
    c.set('ground');
    await c.say(['grind', 'SAME AGAIN. SAME AGAIN. SAME AG']);
    await c.emote('grind', '?', 900);
    await c.say(['grind', 'YOU ARE NOT THE SAME.'], ['grind', 'I GO ROUND. THAT IS WHAT I DO. HE SAID “KEEP THAT GOING TILL I’M BACK”. HE DID NOT COME BACK.'], ['grind', 'THERE IS NO GRAIN. THERE HAS BEEN NO GRAIN SINCE TUESDAY. I AM GRINDING THE FLOOR.']);
    await c.emote('ultraguy', '...', 900);
    await c.say(['grind', 'IT IS NOT A VERY NICE FLOUR.'], ['grind', 'STAND THERE, PLEASE. SAME AGAIN.']);
  } else await c.say(['grind', 'SAME AGAIN.']);
  c.t.save();
  await c.fight(['grind'], 'mill', { boss: true, tune: 'boss', lines: { half: [['', 'It’s going faster. There’s bits coming off. When it COMES ROUND AGAIN, it comes round three times.']] } });
  c.tune('tender');
  await c.say(['grind', 'OH.'], ['grind', '...IS IT FRIDAY?']);
  await c.wait(600);
  await c.say(['', 'It isn’t. It’s Tuesday. It’s been Tuesday all week. ULTRAGUY has a think, and nods.']);
  await c.wait(500);
  await c.say(['grind', 'I HAVE NEVER GOT TO FRIDAY.'], ['grind', 'WHAT DO YOU DO ON ONE?']);
  await c.emote('ultraguy', '...', 1000);
  await c.say(['', 'He sits down with his back against the wall, to show it.'], ['grind', 'LIKE THIS?']);
  c.noise('rest', 0.8);
  await c.wait(900);
  await c.say(['grind', 'OH, THAT IS NICE.']);
  await c.f.fadeOut('grind');
  c.set('grind');
  c.noise('quake', 0.6, 0.4);
  await c.say(['', 'The stone’s just a stone. Up above, there’s a creak, and then a splash, and then another one. That’s the wheel.']);
  c.look();
  c.tune('ruin');
};

// THE REST OF THE WAY ---------------------------------------------------------------------------------------------------------
const deepIn: Scene = async (c) => {
  if (c.is('deep')) return;
  c.set('deep');
  await c.wait(400);
  await c.say(['', 'It gets steep. There’s loudspeakers up the trees, and there never used to be.'], ['horn', 'I CAN HEAR SOMEBODY WALKING. IT IS NOT ANYBODY’S TURN TO WALK.'], ['pip', 'bwee.'], ['', 'PIP starts flying a bit quieter.']);
};
/** RIVET stopped here. The fire's still going. */
const campfire: Scene = async (c) => {
  c.set('campfire');
  await c.walk('ultraguy', 24.6, 27.6, 3); await c.out('n');
  c.look(26, 26.2, 0.7);
  await c.wait(400);
  await c.say(['', 'There’s a fire, still lit. It hasn’t gone out, because it hasn’t had time to. There’s a flat bit in the grass, about the size of RIVET.'], ['', 'There’s two mugs. One’s been drunk. The other one’s been poured, and left, with a saucer on top to keep the heat in.']);
  await c.emote('ultraguy', '...', 1100);
  await c.say(['pip', 'bwee.'], ['', 'PIP sits down. It’s got something to say, and it’s going to need its hands.']);
  c.tune('tender');
  await c.say(
    ['pip', 'bwee. bwee bwee, bwee. BWEE.', 'glad'],
    ['', 'It says it was in a box. The box said SPARES. It was in there a long time. It thought it was a spare.'],
    ['pip', 'bwee bwee?'],
    ['', 'It didn’t know what of. It used to lie there and wonder what it was a spare ONE of, and if they’d ever break.'],
  );
  await c.wait(500);
  await c.say(
    ['pip', 'bwee! bwee. bwee bwee bwee.', 'glad'],
    ['', 'And then the lid came off, and there was RIVET, looking for a fuse. And she said, “Hello. What are you for?”'],
    ['', 'And PIP said bwee.'],
    ['', 'And she said, “Well, that’s good enough for me.”'],
  );
  await c.wait(700);
  await c.say(['pip', '...bwee?', 'worried'], ['', 'It wants to know if ULTRAGUY was ever in a box.']);
  await c.emote('ultraguy', '...', 1200);
  await c.say(['', 'He has a think. He doesn’t know. He can’t remember a box. He can’t remember a before.'], ['pip', 'bwee.'], ['', 'It says never mind. It says it’s good enough for PIP.']);
  await c.wait(500);
  await c.say(['', 'He drinks the tea. It’s still hot.']);
  await c.in();
  c.look();
  c.noise('clear');
  c.tune('wood');
  await c.say(['', '(Sit by the fire, if you want mending. She’s left a crate, as well.)']);
};
/** Two of them, and one gap. */
const pair: Scene = async (c) => {
  c.set('pair');
  await c.walk('ultraguy', 18.2, 10.6, 3); await c.out('n');
  c.look(18.2, 7.8, 0.74);
  c.face('firstcome', 'e'); c.face('firstserved', 'w');
  await c.say(
    ['firstcome', 'After me!'], ['firstserved', 'No, after ME!'], ['firstcome', 'I was here FIRST!'], ['firstserved', 'I was ABOUT to be here first!'],
    ['', 'There’s two of them, and one gap in the wall, and it’s just wide enough for one. By the look of the grass, they’ve been at this since Tuesday.'],
  );
  await c.emote('firstcome', '!', 600);
  await c.say(['firstcome', 'Who’s that? Are they in front of us?'], ['firstserved', 'NOBODY’S in front of us! What’s your NUMBER?']);
  await c.say(['pip', 'bwee!', 'glad'], ['', 'PIP holds the ticket up. It’s quite proud of it.']);
  await c.wait(400);
  await c.say(['firstserved', '...There’s no number on that.'], ['firstcome', 'If there’s no number on it, it could be ANY number.'], ['firstserved', 'It could be a number BEFORE ONE.'], ['firstcome', 'GIVE IT HERE!'], ['firstserved', 'Give it HERE!']);
  c.noise('punch'); c.shake(0.8);
  await Promise.all([c.walk('firstcome', 18.2, 8.2, 7), c.walk('firstserved', 18.5, 8.2, 7)]);
  c.noise('punch', 0.8);
  await c.say(['', 'They both go for it at once. They meet in the middle. It’s quite loud.'], ['', 'It’s a steep hill.']);
  await Promise.all([c.walk('firstcome', 25, 9.4, 9), c.walk('firstserved', 25.6, 8.8, 9)]);
  c.f.leave('firstcome'); c.f.leave('firstserved');
  c.noise('whoosh'); c.noise('crumble', 1.2, 0.6);
  await c.say(['firstcome', '...I GOT TO THE BOTTOM FIRST!'], ['firstserved', '...I LANDED ON YOU! THAT MAKES ME IN FRONT!']);
  await c.emote('ultraguy', '...', 900);
  await c.say(['pip', 'bwee.'], ['', 'It puts the ticket away.']);
  await c.in();
  c.look();
};

const horn = (...lines: string[]) => async (c: Cue): Promise<void> => (c.is('gate') ? c.say(['', 'It’s a loudspeaker. It’s stopped. It’s allowed to.']) : chat(lines[0], lines.map((l) => [['horn', l]] as const)));
export const NEAR = {
  talk: {
    hob, pipn: (c: Cue) => c.say(['', 'PIP’s stopped. It’s got one claw out, where the ticket was. It looks ever so pleased with itself.']),
    nan: async (c: Cue) => (!c.is('gate') ? c.say(['', 'She’s got white hair, and four needles, and half a sock. She’s just about to look up.']) : chat('nan', [[['nan', 'He says he waited for me. I said, you great pudding, where else were you going to go?', 'glad']], [['nan', 'Is that my jumper? It’s come up nice. I do them for anybody who looks as if they’ve not got one.', 'glad']], [['nan', 'He told me about the ticket. Took him two cups of tea. He thought I’d be cross. I said, HOB, I’d have been cross if you’d SAT there.', 'glad']]])),
    mo: async (c: Cue) => (!c.is('gate') ? c.say(['', 'MO’s stopped on one leg. He’s got a jam sandwich in his pocket. He was winning.']) : chat('mo', [[['mo', 'We did a WEEK. That’s the record. That’s the record for ANYBODY.', 'glad', 'cheer']], [['mo', 'I’m going to be a GATE when I grow up.', 'glad']]])),
    flo: async (c: Cue) => (!c.is('gate') ? c.say(['', 'FLO’s stopped on one leg. She’s got a wasp on her nose. The wasp’s stopped as well. She was winning.']) : chat('flo', [[['flo', 'I could see MO the whole time and he BLINKED.', 'cross']], [['flo', 'The shiny one waited with us. By the bridge. It was really good at it. It didn’t even cry.', 'glad']]])),
    grind,
  } as Record<string, Scene>,
  things: {
    windlass: (c: Cue) => (c.is('bridge') ? c.say(['', 'It’s let right out. The bridge is down.']) : hob(c)),
    drawbridge: (c: Cue) => c.say(['', 'The bridge is up. It’s a good solid bridge. It’s just pointing at the wrong thing.']),
    horn_nearly: horn('NOW SERVING. TWENTY-TWO. TWENTY-TWO. ...IT IS A NICE NUMBER. IT HAS TWO TWOS.', 'PLEASE DO NOT STAND IN GROUPS. GROUPS ARE HOW IT STARTS.'),
    horn_square: horn('IF YOU HAVE LOST YOUR TICKET, PLEASE WAIT FOR IT.', 'YOUR WAIT IS IMPORTANT TO US. IT IS ALL WE HAVE.'),
    horn1: horn('WILL NUMBER TWENTY-TWO PLEASE COME TO THE GATE. ...WILL ANYBODY.'), horn2: horn('IS THERE SOMEBODY THERE? ...IT DOES NOT MATTER. PLEASE TAKE A TICKET.'), horn3: horn('YOU ARE VERY CLOSE NOW. PEOPLE DO NOT USUALLY COME THIS CLOSE. I DO NOT KNOW WHAT HAPPENS NEXT.'),
    honesty: async () => undefined,
    l_hatch: hatch,
    chalk4: (c: Cue) => c.say(['', 'RIVET’s chalk. There’s only a stub of it left, on the grass.'], ['note', '“There’s a voice. It’s calling out numbers. It’s calling them ever so politely. I don’t think it’s cross. I think it’s LONELY.”']),
    chalk5: (c: Cue) => c.say(['', 'It’s RIVET’s writing. She’s run out of chalk. This one’s scratched on with a nail.'], ['note', '“Somebody’s been and talked that gate into this. Gates don’t want anything. Whoever it is, they’ve got little feet, and a hat, and they’re in a tearing hurry.”']),
    door_kids: (c: Cue) => (c.is('gate') ? c.say(['', 'It’s locked, and there’s a note on: GONE TO THE DO. MO: WIPE YOUR FEET. FLO: SO DO YOU.']) : c.say(['', 'MO AND FLO’S HOUSE, it says. NO GROWN UPS. It’s locked. You can see half a den through the letterbox.'])),
  } as Record<string, Scene>,
  spots: [
    { map: 'cellar', x0: 4, z0: 6, x1: 22, z1: 10.4, when: (f: Record<string, boolean>) => !f.grind, run: grind },
    { map: 'deep', x0: 20.6, z0: 23, x1: 31, z1: 31, when: (f: Record<string, boolean>) => !f.campfire && !f.gate, run: campfire },
    { map: 'deep', x0: 11, z0: 4, x1: 25, z1: 11.4, when: (f: Record<string, boolean>) => !f.pair, run: pair },
  ],
  enter: { nearly: arrive, cellar: cellarIn, deep: deepIn } as Record<string, Scene>,
};
