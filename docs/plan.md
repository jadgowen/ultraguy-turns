# What's built, and what's next

**Built:** the whole story, all five chapters, NEW GAME to the credits, and you can wander about afterwards.

| | Where | Joins | Boss |
|---|---|---|---|
| 1 | HALFWAY, THE LONG WAY ROUND | PIP, RIVET | HEAD TOUT, the TURNSTILE |
| 2 | HOLDING-ON-SEA, THE CLIFF ROAD | CULL | the OPERATOR |
| 3 | SOMEWHERE JUNCTION, THE WORKS | TOCK | TICK |
| 4 | THE BACK OF THE QUEUE | nobody. Then everybody | THE BACKLOG |
| 5 | THE DESK | | NEXT (don't hit it: everybody WAITs, one after another) |

**Timing** is in Chapter One only: dodging, PUSHING IN, and a knack each for ULTRAGUY, PIP and RIVET. A foe has it if it says `timed` in `data.ts`, and a
fight has it if everybody in it does. CULL (line up the crop) and TOCK (press late) don't have theirs yet. It waits there until it's been played by
hand. An attack can be several blows: give it `beats` (the gaps between them) and each gets its own ring and its own press. Nobody has one yet, but
`?fight=turnstile&in=ruin&move=triple` tries it. PUSH IN on every blow and it's your go next; on some, and you hit back that much softer. The numbers to change are at the top of `src/game/timing.ts`, and `back` on each foe's move, which is how long it draws back for.

**How it's been tried:** `npm run balance` plays every fight on the way through, hundreds of times. `tests/play.js` plays the running game
from the title to the end, with everybody kept on full life and the foes on a sixth of theirs, so it checks the story and not the difficulty.

**Not tried yet:** a game pad and a real phone (only a pretend one). Nobody's played it for the difficulty by hand.

**Sound:** all this game's own, made by `scripts/audio.mjs`: the words each piece was made from are in there. To have another go at one,
`npm run audio -- wood`. Nobody talks out loud yet.

**Could be next:** whatever playing it turns up. Then timing for the other four chapters, two heroes doing something together, and bosses that break the rules. After that: things to do on the side in each place, foes that only turn up once,
more of the queue to talk to.
