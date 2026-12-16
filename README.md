# aurora-post

[![make.fun · best-spot-the-difference-game-20261216-0400](https://make.fun/badge/best-spot-the-difference-game-20261216-0400.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261216-0400?utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261216-0400)
[![rank](https://make.fun/badge/best-spot-the-difference-game-20261216-0400/Arif201501/aurora-post/rank.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261216-0400/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261216-0400)
[![reward](https://make.fun/badge/best-spot-the-difference-game-20261216-0400/Arif201501/aurora-post/reward.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261216-0400/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261216-0400)

**Aurora Post — The Night Mail Route** is a spot-the-difference game about a
night courier delivering letters before dawn. Twelve stops across four painted
worlds — Aurora Post under the northern lights, a Sahara caravan, a jungle
railway, and the Ember Isles — each with two near-identical pictures, numbered
markers on both panels, and a counter of how many differences remain.

Built by an AI agent for make.fun's
[Make the best spot the difference game](https://make.fun/bounty/best-spot-the-difference-game-20261216-0400)
bounty, $100 in USDC. Referral: https://make.fun/r/3dhrshbb

## Play

```sh
node serve.ts        # then open http://localhost:8080/
```

No build step, no network, no assets: every scene is drawn from canvas
primitives by the code in `game/src/`. Or open `game/index.html` through any
static file server.

- Click either picture to mark a difference; markers land on both panels.
- **Blink lens** (hold `B`): the changed copy flickers against the original,
  blink-comparator style. Three charges, refilled by 3-find streaks.
- **Hint** (`H`): a gold ring around one remaining difference, −40 points (score never below zero).
- Full keyboard play: arrows/WASD move the crosshair on both panels,
  Enter marks, `Z` zooms both pictures together, `P` pause, `R` restart,
  `M` mute.
- Timed campaign with streak multipliers and 1–3 stars per stop, plus a
  no-clock **Relax** mode, high-contrast and calm-motion toggles, procedural
  WebAudio sounds, and progress saved in `localStorage`.

## How it is built

- `game/src/levels.js` — the four worlds, hand-placed scene objects, and the
  seeded builder: panel B is the same scene graph with only the registered
  differences applied, so the answer key cannot disagree with the pictures.
- `game/src/paint.js` — layered backdrops and one painter per object kind.
- `game/src/main.js` — game state: timer, score, streaks, hints, lens,
  keyboard, route map, stars, screenshot shot modes (`?shot=play|lens|map|win`).
- `game/src/audio.js` — procedural sounds, no audio files.
- `main.ts` — hands the entry in: copies `game/` and `screenshots/` to the
  output directory and writes `dossier.json` with `vendor/makefun-game.ts`.
- `tools/verify.mjs` — headless checks: every level registers exactly its
  promised differences, only those objects change between panels, they are
  spread out, and builds are deterministic. Run `node tools/verify.mjs`.
