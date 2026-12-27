# ULTRAGUY: TAKING TURNS

An old-school role-playing game in the world of [Ultraguy](https://github.com/jadgowen/ultraguy): flat people, deep places, and
everybody has to wait their go. TypeScript, Three.js and Vite, in the browser.

**Play it:** https://turns.ultraguy.net/

```bash
npm install
npm run dev        # http://localhost:5177
npm test
npm run balance    # a bot plays through the fights, and says how they went
npm run build
npm run audio      # makes any music or noises that are missing (ElevenLabs; needs a key, and ffmpeg)
npm run deploy     # builds, then publishes to turns.ultraguy.net (GitHub Pages, the gh-pages branch)
```

**Playing:** arrows or WASD walk, ENTER (or SPACE) picks and talks, ESC backs out, M is the menu, Q and E spend a GO in a fight. Game
pads and touch work too, and the game shows the buttons for whichever you touched last (PlayStation, Xbox, Switch, keys or thumbs). It saves by itself, all the time: there's nothing to press.

**Timing:** when something comes at you, a ring closes. Press just before it shuts to dodge; press right as it shuts and you
PUSH IN: it misses, you hit back, and it's your go next. Your own attacks have a knack each: ULTRAGUY holds and lets go, PIP says a tune and you
say it back, RIVET swings three times, quicker and quicker, CULL's frame swings across them till it's dead on, TOCK's ring turns up late, and DASH's is as many letters through the box as you can manage, and STILE lets in whoever's got a ticket, and nobody who hasn't. Miss them all and it's still an ordinary fight. TIMING in the menu makes it easier, or has it do itself.

## Layout
- `src/game/`: the rules. Pure (no drawing), all plain data, so it can be saved, tested, and played by a bot.
  - `data.ts`: who you can be, skills, foes, things to buy. **Add a foe or a skill here.**
  - `battle.ts`: a fight, a turn at a time: the QUEUE, GRIP, and GOES. Hands back what happened as events.
  - `timing.ts`: how close is close enough, and what each hero's knack is worth. The rings themselves are `src/ui/knack.ts`.
  - `party.ts`: what you've got on you, and levels. `maps.ts`: the places.
- `src/art/`: everybody and everything, drawn in code, sixteen pixels to a square.
- `src/render/`: the look of it: lit cut-outs in deep places, the lens, water, sparks.
- `src/battleScene.ts` acts a fight out. `src/field.ts` is walking about. `src/main.ts` is what comes after what.
- `src/story/`: the words, and the scenes. A chapter each (`one.ts` to `nine.ts`), in stage directions (`cue.ts`).
- `docs/story.md`: the whole story, start to finish. `docs/plan.md`: what's built, and what's next.
- `tests/walk.js`: plays the running game through its own keys, for trying things out. `tests/play.js` plays the whole story: in the console,
  `await import('/tests/play.js'); play('title', 'one', 'wood', 'nearly', 'deep', 'home', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine')`. `tests/hands.js` does the timing.

While it's being made: `?at=wood,16,60` starts somewhere, `?fight=tout,moth` starts a fight, `&lv=4` sets the level, `&flags=mayor,wood` what's happened, `&party=pip,rivet` who's with you, `&once=100` fills the bar, `&move=triple` has foes do nothing else.

Fonts and libraries: [Three.js](https://threejs.org) (MIT, with Mapbox's Earcut inside it, ISC) and Jersey 15 (SIL Open Font License); their notices are in `public/licenses/`.
