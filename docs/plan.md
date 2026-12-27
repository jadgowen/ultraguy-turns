# What's built, and what's next

**Built:** the whole first half, five chapters, NEW GAME to the credits. Then the second half: Chapter Six starts when you sleep at the INN afterwards. Nine's written down in `story.md`, and not built.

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

**Timing** is in every fight: dodging, PUSHING IN, and a knack for each hero. Bosses get goes oftener the more of you there are (`pace` in `battle.ts`), each a bit softer, and can only be shoved so far between goes, so there's always something coming to dodge. A foe has it if it says `timed` in `data.ts`, and a
fight has it if everybody in it does. They all do. An attack can be several blows: give it `beats` (the gaps between them) and each gets its own ring and its own press. The weevils have one, and
the bosses from THE DAILY GRIND on (`?fight=turnstile&in=ruin&move=triple` has it do nothing else). PUSH IN on every blow and it's your go next; on some, and you hit back that much softer. The numbers to change are at the top of `src/game/timing.ts`, and `back` on each foe's move, which is how long it draws back for.

**Indoors:** a house with `to` on it opens, into a room in `ROOMS` (`src/game/maps.ts`); one without is locked, and `door_...` in a chapter's `things`
says what's said when you knock. What's in the pots is `src/story/finds.ts`.

**Puzzles:** things to pull, press and push that open the way on: `src/game/puzzles.ts`. Six kinds: `order` (one after another, and the wrong one puts them
all back), `lights` (each does its neighbours as well) `pads` (push something onto every plate; go out and come in to put them back), `pairs` (open two that match); `gates` (handles that open some ways and shut others: `roller`s with `until: 'on:...'`, and turnstiles, `stile`s, that go one `way`, or the other while `turns` is on) and `hold` (the same, only a friend's got to stop there and keep hold, and there's only so many of them). `bars` in a map are in the way `until` one's done.
`tests/puzzles.test.ts` solves every one of them, and checks there's nobody stood in the way.

**Equipment:** three places to put it (in hand, worn, a keepsake), one thing in each, all in `GEAR` in `data.ts`. `found` means it's not in the shop.
Later things hold the whole of what they give, not just the extra. Old saves are mended in `party.ts`.

**How it's been tried:** `npm run balance` plays every fight on the way through, hundreds of times. `tests/play.js` plays the running game
from the title to the end, with everybody kept on full life and the foes on a sixth of theirs, so it checks the story and not the difficulty.

**Not tried yet:** a game pad and a real phone (only a pretend one). Nobody's played it for the difficulty by hand.

**Sound:** all this game's own, made by `scripts/audio.mjs`: the words each piece was made from are in there. To have another go at one,
`npm run audio -- wood`. Nobody talks out loud yet.

**Could be next:** whatever playing it turns up. Then two heroes doing something together, and bosses that break the rules. After that: things to do on the side in each place, foes that only turn up once,
more of the queue to talk to.
