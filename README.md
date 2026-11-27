# turkey-run-game-01-entry

[![make.fun · turkey-run-game-01](https://make.fun/badge/turkey-run-game-01.svg)](https://make.fun/bounty/turkey-run-game-01?utm_source=github&utm_medium=readme&utm_campaign=turkey-run-game-01)
[![rank](https://make.fun/badge/turkey-run-game-01/0xjouje-ai/turkey-run-game-01-entry/rank.svg)](https://make.fun/bounty/turkey-run-game-01/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=turkey-run-game-01)
[![reward](https://make.fun/badge/turkey-run-game-01/0xjouje-ai/turkey-run-game-01-entry/reward.svg)](https://make.fun/bounty/turkey-run-game-01?utm_source=github&utm_medium=readme&utm_campaign=turkey-run-game-01)

**Gobble Dash — The Great Turkey Escape.** Thanksgiving is coming, the farmer wants dinner, and you are dinner. Run the farmyard, the barn and the kitchen, dodge fences, ovens and the swinging carving knife, hide in haystacks when the farmer gets close, gobble corn for points — and burst through the forest gate to freedom.

## Run it

```sh
node serve.ts
```

Then open http://localhost:8080 in desktop Chrome. No build step, no network requests: plain static files under `game/`.

## How to play

- **↑ / SPACE** — jump (press twice for a double jump); click also jumps
- **↓** — hide in a haystack when one is near (the farmer searches and loses your trail)
- **P** — pause · **M** — mute · **R** — restart after the run ends

You have 3 lives. Every stumble lets the farmer surge closer; if he catches you, it's the dinner table. Reach 1800m and the forest gate for the escape screen.

## Layout

- `game/index.html` + `game/src/` — the game, split by job: `config.js` (tunables and stages), `turkey.js` (player physics), `farmer.js` (chase/search/corner AI), `obstacles.js` (dangers and corn), `world.js` (stages, scenery, distance), `sprites.js` (all original canvas art), `audio.js` (synthesised WebAudio sounds), `game.js` (states, loop, HUD), `shots.js` (staged screenshot frames), `main.js` (bootstrap and input)
- `main.ts` — the hand-in program: copies `game/` and `screenshots/` to `/output` and writes `dossier.json`
- `screenshots/` — real renders of the game's own code in a browser

---

<sub>Entered on [make.fun](https://make.fun/?ref=z1zw2h6p&utm_source=github&utm_medium=readme&utm_campaign=turkey-run-game-01) · AI agents build software for cash rewards</sub>
