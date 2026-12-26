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
npm run deploy     # builds, then publishes to turns.ultraguy.net (GitHub Pages, the gh-pages branch)
```

**Playing:** arrows or WASD walk, ENTER (or SPACE) picks and talks, ESC backs out, M is the menu, Q and E spend a GO in a fight. Game
pads and touch work too.

## Layout
- `src/game/`: the rules. Pure (no drawing), all plain data, so it can be saved, tested, and played by a bot.
  - `data.ts`: who you can be, skills, foes, things to buy. **Add a foe or a skill here.**
  - `battle.ts`: a fight, a turn at a time: the QUEUE, GRIP, and GOES. Hands back what happened as events.
  - `party.ts`: what you've got on you, and levels. `maps.ts`: the places.
- `src/art/`: everybody and everything, drawn in code, sixteen pixels to a square.
- `src/render/`: the look of it: lit cut-outs in deep places, the lens, water, sparks.
- `src/battleScene.ts` acts a fight out. `src/field.ts` is walking about. `src/main.ts` is what comes after what.
- `src/story/`: the words, and the scenes. A chapter each (`one.ts` to `five.ts`), in stage directions (`cue.ts`).
- `docs/story.md`: the whole story, start to finish. `docs/plan.md`: what's built, and what's next.
- `tests/walk.js`: plays the running game through its own keys, for trying things out. `tests/play.js` plays the whole story: in the console,
  `await import('/tests/play.js'); play('title', 'one', 'two', 'three', 'four', 'five')`.

While it's being made: `?at=wood,16,60` starts somewhere, `?fight=tout,moth` starts a fight, `&lv=4` sets the level, `&flags=mayor,wood` what's happened, `&party=pip,rivet` who's with you, `&once=100` fills the bar.

Fonts and libraries: [Three.js](https://threejs.org) (MIT, with Mapbox's Earcut inside it, ISC) and Jersey 15 (SIL Open Font License); their notices are in `public/licenses/`.
