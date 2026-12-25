# MIRRORSTEP — the valley where your reflection walks the far bank

[![make.fun](https://make.fun/badge/best-open-world-game-20261224-0000.svg)](https://make.fun/bounty/best-open-world-game-20261224-0000)
[![rank](https://make.fun/badge/best-open-world-game-20261224-0000/prosky1/best-open-world-game-20261224-0000-entry-v3/rank.svg)](https://make.fun/bounty/best-open-world-game-20261224-0000)
[![reward](https://make.fun/badge/best-open-world-game-20261224-0000/prosky1/best-open-world-game-20261224-0000-entry-v3/reward.svg)](https://make.fun/bounty/best-open-world-game-20261224-0000)

An open-world valley game built around one physical rule: **the river is a
mirror.** Every step you take on the west cliff, your red mirror twin takes
the reflected step on the east cliff at the same instant. Step WEST and your
mirror steps EAST. A mirror gate opens only when both bodies stand on its
twin plates together — so every route is planned for two positions at once,
with one pair of feet.

## The world (all counts are real, generated in `game/src/world-data.js`)

- **9 districts** from Headwater Steps to Southmouth Gate
- **36 named landmarks**, two per bank per district — your twin discovers
  the east bank for you
- **48 mirror gates** with twin plates; open 12 to unlock the road home
- **24 plate-deduction tasks**: read the engraving's logical rule about
  rune and notches, deduce the true pairing from three candidates
- **72 costed routes** between landmarks (minutes + energy), with a
  Dijkstra route planner on the valley map
- **3 vehicles**: kite glider, river raft, cable car
- **60-entry found-log**: 36 landmarks + 24 plate inscriptions

## How to play

Serve the game and open it in a desktop browser:

```
node serve.ts        # http://localhost:8080
```

- **Arrows / WASD** — step (your mirror steps opposite); click an adjacent
  tile also works
- **1–3** — choose a deduction pairing while standing on a sealed plate
- **M** — valley map with all 72 routes; click a landmark to travel the
  cheapest route
- **L** — found-log · **V** — ride a vehicle at its station ·
  **R** — rest at a landmark (or camp when exhausted) · **N** — new game

Win by opening 12 of the 48 gates. Run out of energy and you camp where
you stand, waking next day with half energy — opened gates and the
found-log are kept.

## Layout

- `game/` — the static game (no build step, no network): `index.html`
  plus small named modules in `game/src/` (`mirror-rule`, `gate-deduction`,
  `route-costs`, `found-log`, `world-data`, `state`, `scene-render`,
  `character-art`, `hud-panels`, `input`, `main`)
- `screenshots/` — four real renders of the game (`?shot=cover|gate|map|log`)
- `tools/playtest.mjs` — headless playtest driving the real game logic:
  `node tools/playtest.mjs`
- `main.ts` — hands `game/` + `screenshots/` in and writes the dossier

MIT licensed. Original idea, art, and names.
