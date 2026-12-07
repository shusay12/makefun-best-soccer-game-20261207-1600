# Harbour Lights — Tidebreakers vs Ember Rovers

[![make.fun](https://make.fun/badge/best-soccer-game-20261207-1600.svg)](https://make.fun/bounty/best-soccer-game-20261207-1600?utm_source=github&utm_medium=readme&utm_campaign=best-soccer-game-20261207-1600)
[![rank](https://make.fun/badge/best-soccer-game-20261207-1600/shusay12/makefun-best-soccer-game-20261207-1600/rank.svg)](https://make.fun/bounty/best-soccer-game-20261207-1600/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-soccer-game-20261207-1600)
[![reward](https://make.fun/badge/best-soccer-game-20261207-1600/shusay12/makefun-best-soccer-game-20261207-1600/reward.svg)](https://make.fun/bounty/best-soccer-game-20261207-1600?utm_source=github&utm_medium=readme&utm_campaign=best-soccer-game-20261207-1600)

A complete five-a-side soccer game for the **best-soccer-game-20261207-1600**
bounty on [make.fun](https://make.fun/c/best-soccer-game-20261207-1600):
Tidebreakers (teal) vs Ember Rovers (amber) under the lights at Harbour
Lights Stadium. First to 3 goals, or the best of a 3:00 match, takes it.

## Play

- **Move** — WASD or arrow keys (you control the ringed player, the outfield
  player nearest the ball; control switches when possession changes)
- **Space** — pass to the best teammate upfield
- **K or mouse click** — shoot (a click aims the shot; shots rise and bend)
- **Shift** — sprint (drains stamina; a tired player slows down)
- **M** — mute, **R** — restart after full time, **Enter** — kick off

Passing, pressing and shooting reward shaping a move rather than chasing the
ball: teammates hold their shape, the nearest defender presses only when
close, the keeper shadows the ball and rushes a close shot, and a pass under
pressure beats a dribble into a tackle.

## What is in the game

- A marked pitch: touchlines, halfway line, centre circle, penalty and
  six-yard boxes, penalty spots and arcs, corner arcs, and two netted goals
- Two readable kits, a ball with a motion trail that reads at speed, a
  scoreboard with team names, score and a match clock
- A match that ends: 3:00 on the clock or first to 3 goals, then a full-time
  screen with the result and a restart
- A crowd in the stands that jumps and cheers when the ball crosses the line,
  a goal flash, and synthesised WebAudio (kick thump, whistle, cheer) — no
  audio files, no network requests, all art drawn on canvas

## Files

- `game/index.html` — the page; `game/src/main.js` — the game loop
- `game/src/config.js` — pitch, teams, rules and tuning
- `game/src/state.js` — match phases, scores, clock, kick-off
- `game/src/pitch.js` — pitch markings, goals, stands and crowd
- `game/src/players.js` — squads, movement, stamina, control
- `game/src/ball.js` — ball physics, passes, rising/curving shots
- `game/src/ai.js` — pressing, marking, support runs, keeper, pass/shoot
- `game/src/input.js` — keyboard and mouse
- `game/src/audio.js` — synthesised WebAudio sounds
- `game/src/render.js` — scoreboard, title, goal flash, full-time screens
- `game/src/shots.js` — deterministic `?shot=` states for screenshots
- `main.ts` — hands the game in (Node 22, standard library only)

## Run it

```sh
node serve.ts   # then open http://localhost:8080
```

Screenshots are real renders of the game's own code in headless Chromium
(`?shot=start|play|goal|end`). See `BUILD-REPORT.md` for verification.
