# What's built, and what's next

**Built:** all of it, nine chapters, NEW GAME to THE END, with a comma on. The second half starts when you sleep at the INN after Chapter Five. Then ODD JOBS, and ANOTHER GO.

| | Where | Joins | Boss |
|---|---|---|---|
| 1 | HALFWAY, THE LONG WAY ROUND, NEARLY, THE REST OF THE WAY, THE OLD GATE, THE ALLOTMENTS | PIP, RIVET | HEAD TOUT, THE DAILY GRIND, the TURNSTILE, FIRST COME and FIRST SERVED |
| 2 | HOLDING-ON-SEA (four houses), UNDER THE CLIFF, THE CLIFF ROAD, THE RELAY HUT | CULL | the ANSWERPHONE, the OPERATOR |
| 3 | SOMEWHERE JUNCTION, THE WORKS, THE WEIGHTS, TICK'S AND TOCK'S | TOCK | the CUCKOO, TICK |
| 4 | THE BACK OF THE QUEUE, JOIN THE DOTS, THE MARK BOOK, EARLIER GOES | nobody. Then everybody | THE RED PEN, THE BACKLOG |
| 5 | THE DESK, THE BOTTOM DRAWER | | THE STAPLER, NEXT (don't hit it: everybody WAITs, one after another) |
| 6 | HALFWAY and NEARLY again, gone grey, THE CHUTES, THE SORTING OFFICE | DASH. (TOCK and RIVET stay behind) | THE FRANKER |
| 7 | LOST PROPERTY, THE STACKS, THE COUNTING ROOM | nobody. (CULL's crossed out) | THE AUDIT |
| 8 | THE OVERFLOW (two houses), THE TICKET HALL, WINDOWS 1 TO 999 | STILE. (PIP's turned to stone, and NEXT stays with it) | WINDOW NINE, THE BOARD |
| 9 | THE FAR END, INSIDE THE ENVELOPE, THE CORNER, and all the way home | RIVET, then PIP, then everybody | THE SEAL, GUY, THE FULL STOP |

**One more place in every chapter** (`src/story/more.ts`), each with a puzzle and a boss: the short cut and THE FINGERPOST (1), the lighthouse and THE FRET (2), the sidings and the LEAVES (3), a page of rhymes and
WRITER'S BLOCK (4), the window sill and the SPIDER PLANT (5), dead letters and the CHAIN LETTER (6), lost marbles and somebody's TEMPER (7), the canteen and the VENDING MACHINE (8), the basket and the BAG FOR LIFE (9).

**The long ways between** (`src/game/trails.ts`, words in `src/story/trails.ts`): eleven routes as long as the forest or longer, put in between places that used to be next door, so nothing that was already there had to move. BEHIND THE DESK and THE BOOKSHELF (5), THE ROUND and LAST POSTING DATE (6),
THE UMBRELLA WOOD (7), THE MIDDLE OF THE QUEUE and THE BACK OFFICES (8), THE WORKING OUT and ALONG THE DOTTED LINE (9), THE COAST PATH (2), ROUND THE BACK (3). A fire half way, three side paths, people to talk to, and no switches. `grove` on a map (`src/art/groves.ts`) says what stands where the trees would be.

**Four at a time** (`FRONT` in `party.ts`). Anybody after that's on the bench: `lineUp` out of a fight, SWAP in one. THE FULL STOP seals people away (`dot`, then gone), so you have to send somebody else on. It can't do ULTRAGUY: he never had a turn to come to the end of.

**ODD JOBS** (`src/story/odd.ts`): nine gnomes, a marrow, a fish, three clocks, six letters, a door, a full BESTIARY, and THE HOOVER, down the back of NAN's sofa, which is the hardest thing there is. Each gives the best thing there is for somebody. `ODD_AT` gets first go when you talk to anybody, and `jobs` is
the page in the menu. The marrow, the fish, the door and THE HOOVER say `grows`: they're never easier than your level.

**ANOTHER GO:** `again` in `party.ts` keeps your level, your things and your BESTIARY, and forgets the story. `round` counts up. `tough.ts` works out how hard everybody is from it. `GEAR` has a `+`, `++` and `+++` of everything, made up from the first one, and `bestow` swaps yours for it.

**Timing** is in every fight: dodging, PUSHING IN, and a knack for each hero. Bosses get goes oftener the more of you there are (`pace` in `battle.ts`), each a bit softer, and can only be shoved so far between goes, so there's always something coming to dodge. A foe has it if it says `timed` in `data.ts`, and a
fight has it if everybody in it does. They all do. An attack can be several blows: give it `beats` (the gaps between them) and each gets its own ring and its own press. The weevils have one, and
the bosses from THE DAILY GRIND on (`?fight=turnstile&in=ruin&move=triple` has it do nothing else). PUSH IN on every blow and it's your go next; on some, and you hit back that much softer. The numbers to change are at the top of `src/game/timing.ts`, and `back` on each foe's move, which is how long it draws back for.

**Indoors:** a house with `to` on it opens, into a room in `ROOMS` (`src/game/maps.ts`); one without is locked, and `door_...` in a chapter's `things`
says what's said when you knock. What's in the pots is `src/story/finds.ts`.

**Puzzles:** things to pull, press and push that open the way on: `src/game/puzzles.ts`. Six kinds: `order` (one after another, and the wrong one puts them
all back), `lights` (each does its neighbours as well) `pads` (push something onto every plate; go out and come in to put them back), `pairs` (open two that match); `gates` (handles that open some ways and shut others: `roller`s with `until: 'on:...'`, and turnstiles, `stile`s, that go one `way`, or the other while `turns` is on) and `hold` (the same, only a friend's got to stop there and keep hold, and there's only so many of them). `bars` in a map are in the way `until` one's done.
`tests/puzzles.test.ts` solves every one of them, and checks there's nobody stood in the way.

**Equipment:** three places to put it (in hand, worn, a keepsake), one thing in each, all in `GEAR` in `data.ts`. `found` means it's not in the shop. **Shops:** who’s selling and what they say is `src/story/shops.ts`, the screen is `src/ui/shop.ts`: a shelf for the bag and one for each place, and what anything would do for whoever it’s for, before it’s paid for.
Later things hold the whole of what they give, not just the extra. Old saves are mended in `party.ts`.

**How it's been tried:** `npm run balance` plays every fight on the way through, hundreds of times. `tests/play.js` plays the running game
from the title to the end, with everybody kept on full life and the foes on a sixth of theirs, so it checks the story and not the difficulty.

**Not tried yet:** a game pad and a real phone (only a pretend one). Nobody's played it for the difficulty by hand.

**Sound:** all this game's own, made by `scripts/audio.mjs`: the words each piece was made from are in there. To have another go at one,
`npm run audio -- wood`. Anything that comes back silent is refused (one did, and nobody noticed for ages). From Chapter Four the fights have their own tune, and again from
Seven; bosses change from Six. `c.tune('lost')` in a scene means whichever bit of it you're in (`BIT_OF`, in `src/story/cue.ts`).

**Voices:** there aren't any, for now. There were, and they weren't good enough. What was made is in `spare/voices`, and who said what is `TALK` in `scripts/audio.mjs`; it all came out in one commit, so that's where to look to put it back. PIP still says bwee (`bwee()` in `src/sound.ts`): that's a noise.

**Windows:** `src/ui/look.ts` has the colours, patterns and borders. Shops and paper have their own and don't change. A colour too bright to read
pale words on is turned down as it's put on, so nobody can lose the menu.

**The map:** `src/game/atlas.ts` has where everywhere is, what's inside it and how it joins up; `src/art/atlas.ts` draws it. A new place needs a line in the first and a picture in the second, or the tests say so. `been` in the save is where you've been; an older save has it guessed from how far you've got.

**Straight there:** pick somewhere on the map, and you're off. `src/story/roads.ts` only offers what you could walk to this minute without anything happening on the way, so it can't get you past the story. Anything new you have to *ask* to take you somewhere (a lift, a train) wants a line in `ASKED`.

**Two of you:** thirteen things it takes two for, under TOGETHER in a fight. A skill in `data.ts` with a `duo` and an `lv` is one; it wants a bit of business in `src/duets.ts` too. It costs both of them EN and the other one half a go. `SOLOS`, in there as well, is the best thing each of them does on their own, with the camera in on it.

**Not playing fair:** a skill in `data.ts` with a `trick`. FIRST COME and TICK have your go for you, THE OPERATOR and THE BOARD jumble the queue, THE REVOLVING DOOR turns it round, WRITER’S BLOCK makes you forget what the menu says, and THE AUDIT has your GOES. Never on a first go, never twice running, and never if everybody gets out of the way.

**Hardly ever:** `HARDLY` in `data.ts` says what might turn up where instead of the usual, one time in sixteen (`ODDS`), till you've seen it off. They leave after three goes. `tests/tricks.test.ts` checks that's a race: about half the time with no timing, nearly always with some.

**Walkovers:** when everybody'd drop the lot of them in a go each, or they're fifteen levels behind you and it'd be two at the most, nobody has to press anything (`Battle.walkover`). `src/wallop.ts` is what it looks like: there's three ways it goes. You get just the same for it. Only for things you've bumped into: never anybody big, anything in the story, or a hardly-ever. WALKOVERS, in OPTIONS, turns it off.

**Trophies:** `src/game/trophies.ts`, one line each. Most of them are worked out from the game as it stands; anything else gets counted with `count(g, 'what')`. MISS LAY’s book doesn't need the hardly-evers.

**By the fire:** `src/story/fires.ts`, one each time you sit down. `when` ones only make sense for a while, so they're said first.

**What ULTRAGUY looks like:** there are four of him in `src/art/ug.ts` (`classic`, `helmet`, `traveller`, `knight`), and `LOOK` picks. Change that word and he's changed everywhere, GUY included, unless whoever's playing has picked another in OPTIONS. `?ug=knight` tries one on while it's being made.

**What everybody's got on:** `src/art/worn.ts` has a look for everything in `GEAR`: hats, bags, what's on the end of his arm, and little charms (a few dots) for the odds and ends. Whoever's wearing it is drawn again with it on, in fights, walking about and in the menus. A new thing to wear wants a line in there: `tests/worn.test.ts` says if you couldn't tell it was on. GEAR, in OPTIONS, hides it all.

**Copies:** `src/backup.ts` squashes a whole game into a bit of text you can keep (`UGTT1.…`), and looks it over on the way back in. BACK UP, on the title and in OPTIONS. Anything new in `Game` needs a line in `proper`, or it won't come back (the test'll say).

**Rumble:** `src/rumble.ts`. Whatever shakes the picture shakes the pad.

**Acting out skills:** `src/rehearsal.ts`, which is a real fight on a pretend game, so a new skill turns up there by itself.

**Could be next:** whatever playing it turns up. Then more of the queue to talk to.

**How hard:** `g.how` is GENTLE, HARD, or not there (as it comes); `HOW` in `tough.ts` is what that does to them, and the BESTIARY and walkovers go by it too. Before level 8 or so HARD's a bit less so. `npm run balance` goes all the way round on both. It's asked when you start, kept with the game, and can be changed in OPTIONS whenever.

**Easier on you:** `src/prefs.ts` has TEXT SIZE (`--big`, which everything's measured in), SHAKING (`shaky()`) and FLASHES (`soft()`: no white, no spinning, dimmer lights, and nothing going in and out). If somebody's computer's been asked to keep still, the last two start off that way. BUTTONS is `Keys` in `src/pads.ts`: `assign` never leaves anything with nothing to press, and `KEY`/`key()` always say whatever it is now, so never write a button's name out.

**Not too much of anything:** `src/game/scarce.ts`. There used to be 95 chests, 278 pots and drawers, and a fire down every path, and nobody ever bought so much as a bun. `FEWER` and `PLAIN` are what's been put away; take something out of there and it's back. There are no fires on the long ways. Food does its share of however much LIFE you've got (`worthTo`) and gets dearer as you go (`costs`), so a shop's worth stopping at. `ROUTE` in the balance test has about what there really is to find.

## After the first time all the way through

Six things, asked for once it had been finished. Each goes out when it's done, and the game's playable in between.

1. No voices for now (done: they're in `spare/voices/`)
2. Fewer things to pick up, so shops matter (done: `src/game/scarce.ts`)
3. Fights that look like where you were stood (done: every long way has its own `arena`, and a test keeps it that way)
4. The train, and anything else that looks plain, drawn again (done: `src/render/train.ts`, and `src/render/skin.ts` paints every box)
5. The end: more between GUY and THE FULL STOP, and somewhere of its own to fight it (done: `src/story/last.ts`, `src/game/lastpage.ts`, `src/render/sun.ts`)
6. TICK and TOCK's tower, going up (done: `src/game/tower.ts`, `src/story/tower.ts`)
7. More height, and more length, in other places (done: `src/game/climbs.ts`: up THE LIGHTHOUSE, THE TOP SHELVES, THE BACK STAIRS. Anywhere else that goes up is a `Storeys`, in `src/game/storeys.ts`)

## And then the acting

Seven more, all done.

1. **Fights:** everybody's got a wind-up, a swing and a follow-through (`FIGHT` in `src/art/pix.ts`; `frame()` in `src/battleScene.ts` picks which).
2. **Faces:** `src/art/moods.ts`. The third thing in a `Line` is a mood: `glad`, `worried`, `cross`, `shock`, `sad`. Mouths move by themselves.
3. **Poses:** the fourth thing in a `Line`, or `c.act(id, 'sit')` in a scene: `point`, `hug`, `up`, `sit`, `slump`, `gasp`, `lift`, `cheer`, `laugh` (`ACTS`). `c.hug(a, b)` does both of them.
4. **Big moments:** `c.wide()` for the deep black bars, `c.hop`, `c.blast` and `c.all` for a crowd.
5. **How it started:** `beginning()` in `src/art/pictures.ts`, painted in code like everything else; `src/ui/pictures.ts` shows them.
6. **Bosses:** `src/bosses.ts`: one line each, for how it turns up, how it goes down, and what it says under its name. A test wants one for every boss. You only sit through the whole arrival once; any button hurries it up.
7. **How it ended:** `ending()` in `src/art/endings.ts`. What's in it goes by what you did: EDIE's cake, TARRY's fish, the gnomes, the clocks, the last six letters, what colour NEXT and GUY got to be. It's on the title, once you've finished.

## And then everything round the edges

- **What a skill looks like** is in `src/looks.ts`, one `case` per `look` in `src/game/data.ts`. The things that get thrown about are drawn in `src/art/stuff.ts` (`THINGS`), and so is what's left on the floor (`MARKS`). `Fx` (`src/render/fx.ts`) does both: `thing`, `spray`, `puff`, `mark`, `arc`, as well as the light. Where it's too pale for light to show (`PALE`, in `battleScene.ts`), the light's done in paint.
- **The front of each chapter** is in `src/art/openers.ts`. `c.card('CHAPTER TWO', …)` finds its picture by the first bit, in `CHAPTERS`. Whoever's with you is in it.
- **What goes on without you** is in `src/render/life.ts`: what falls out of the sky (by season), showers (about one visit in five, in the gold and the coast places, never while it's stopped; it rains on the fight as well), puddles, fog, smoke, windows, and animals (drawn in `src/art/critters.ts`). It all stops when the place does. People looking about and having a word with each other is `gossip` in `src/field.ts`.
- **What they're like in a fight** is `MANNERS` in `src/manners.ts`: a habit, something it mutters, what it says when it's nearly beaten (a quarter left), what it says when it's lost its place, and what falls off it. A new foe needs a row; there's a test.
