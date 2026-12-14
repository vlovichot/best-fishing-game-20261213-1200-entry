# Dusk Catch

[![make.fun · best-fishing-game-20261213-1200](https://make.fun/badge/best-fishing-game-20261213-1200.svg)](https://make.fun/bounty/best-fishing-game-20261213-1200?utm_source=github&utm_medium=readme&utm_campaign=best-fishing-game-20261213-1200)
[![rank](https://make.fun/badge/best-fishing-game-20261213-1200/vlovichot/best-fishing-game-20261213-1200-entry/rank.svg)](https://make.fun/bounty/best-fishing-game-20261213-1200/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-fishing-game-20261213-1200)
[![reward](https://make.fun/badge/best-fishing-game-20261213-1200/vlovichot/best-fishing-game-20261213-1200-entry/reward.svg)](https://make.fun/bounty/best-fishing-game-20261213-1200?utm_source=github&utm_medium=readme&utm_campaign=best-fishing-game-20261213-1200)

A complete browser fishing game on a lantern pier at sunset. Hold Space (or
the mouse) to charge a cast — farther water holds rarer fish — press again
when the bite mark pops, then hold and release to keep the tension needle in
the green while the fish fights. Ten species from Pond Minnow to the Lantern
Koi, a catch log with best weights, a pier shop (rods and bait), a daily
earnings goal, and synthesized chimes. Static files only, no network.

## Play

Serve `game/` with any static server and open `index.html`:

    python3 -m http.server -d game 8080

## Layout

- `game/index.html`, `game/style.css` — page and panels
- `game/src/fish.js` — species table, rods, bait
- `game/src/world.js` — simulation and rules
- `game/src/render.js` — canvas painting
- `game/src/main.js` — input, HUD, log/shop, sound
- `main.ts` — hand-in program (copies game + screenshots, writes dossier)
- `vendor/makefun-game.ts` — kit library, unchanged
- `screenshots/` — real renders of the game

MIT © 2026 wlowichot
