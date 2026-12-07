# BUILD-REPORT — Harbour Lights (Tidebreakers vs Ember Rovers)

Competition: `best-soccer-game-20261207-1600` — "Make the best soccer game"
Built: 2026-12-07 (WIB), from scratch, in this session. No file was copied
from the kit's starter game or from any other entry, repo or site; only
`vendor/makefun-game.ts` is the kit's copy, unchanged (sha256 matches the
kit), as the rules require. All game code was written in this session via
write/edit calls, and several files were revised in later messages
(friction fix, keeper dive, pressing radius, shot-state fixes, CSS fix).

## What it is

A complete five-a-side soccer game on a 1280×720 canvas, plain canvas 2D,
no libraries: Tidebreakers (teal) vs Ember Rovers (amber) at Harbour Lights
Stadium. First to 3 goals, or the best of a 3:00 match, takes it.

- A marked pitch: touchlines, halfway line, centre circle, penalty and
  six-yard boxes, penalty spots and arcs, corner arcs, two netted goals.
- Two readable kits with shirt numbers; the ball has a motion trail so it
  reads at speed; a scoreboard shows team names, score and the match clock.
- Playable with keyboard (WASD/arrows to move the ringed player, Space to
  pass, K or mouse click to shoot — a click aims the shot, Shift to sprint)
  plus AI teammates and opponents: passing to the best upfield lane,
  pressing only when close, marking and support runs, a keeper that shadows
  the ball and dives at a shot. Stamina drains on sprint and slows a tired
  player, so shaping a move beats chasing the ball.
- Feel: passes travel, shots rise (ball height + shadow) and bend slightly,
  the crowd in the stands jumps and cheers on a goal, with a goal flash,
  "GOAL!" banner, scorer line and score update. All sound is synthesised
  WebAudio (kick thump, whistle, cheer, click) — no audio files, no network
  requests, all art canvas-drawn.
- A match that ends: 3:00 on the clock or first to 3 goals, then a full-time
  screen with the result and restart (R). Title screen with instructions
  (Enter / click to kick off).

## Verification performed

- **Headless logic playthrough (Node, `/tmp/soccer-test.mjs`):** 10/10
  checks pass — a shot from 200px crosses the line and scores (1–0, phase
  `goal`, crowd excitement maxed); a full AI-only match plays 180s, scores
  2 goals and reaches full time; a goalless match ends a draw at 0:00;
  first-to-3 sets the winner on the 3rd goal. (An early run failed 3
  checks: friction/drag were applied per-frame instead of per-second so
  the ball died instantly. Fixed in `ball.js`/`players.js`; the keeper
  then got a dive and a tighter shooting range, and the AI match went
  from 3 goals in 36s to a full 180s match with 2 goals.)
- **Live render (headless Chromium, real browser):** served over local HTTP
  and screenshotted at 1280×720 in all four `?shot=` states; each image
  was inspected visually. Scoreboard, clock, pitch markings, both goals,
  both teams, ball and crowd are all visible and readable at a glance.
  (First pass had the scoreboard clipped by flex centring; fixed the page
  CSS to top-align and re-took all four shots.)
- **Entrypoint:** `main.ts` (Node 22, standard library only) copies `game/`
  and `screenshots/` and writes `dossier.json` via the kit's `buildDossier`.
  Run twice with `MAKEFUN_OUTPUT_DIR` set to two different dirs; `diff -r`
  reports the outputs byte-for-byte identical.
- **Gate limits checked:** `game/index.html` 1,022 bytes (≤1 MiB);
  `game/` 12 files, 53,378 bytes (≤993 entries, ≤48 MiB); no symlinks;
  4 screenshots, each 1280×720 JPEG ≤ 256 KiB; `dossier.json` 799,965
  bytes (≤1.5 MiB); no `http:`/`https:` references, `eval`, `new Function`,
  cookies, service worker, `fetch` or XHR anywhere under `game/`.
  The only `http://` strings in the repo are in `serve.ts` (a local dev
  server, not part of the handed-in game).

## Screenshots

Real renders of the game's own code, taken in headless Chromium, cropped to
the canvas and encoded JPEG (each ≤ 256 KiB):

- `1-start.jpg` — title screen over the full pitch: "HARBOUR LIGHTS",
  Tidebreakers vs Ember Rovers, controls, scoreboard 0–0 at 3:00.
- `2-play.jpg` — live match 1–0 at 1:36: the ringed Tidebreakers forward
  on the ball at the edge of the box, Ember pressing, keeper set.
- `3-goal.jpg` — "GOAL! Sorrel scores for Tidebreakers", TID 2–1 EMB at
  0:41, ball in the net, crowd up.
- `4-end.jpg` — full time: "TIDEBREAKERS WIN 3–2", 0:00, press R to play
  again.

## Caveats (honest)

- The judge sees screenshots and a source outline, never a live
  playthrough; the game itself was verified live in headless Chromium and
  by a Node playthrough, but no automated grader ran it and the kit's
  `makefun check` command was not run here (it needs the transcript
  bundle, which the parent assembles at submission).
- The AI-only match is one deterministic-ish run (no seeded RNG in the
  game; outcomes vary run to run). Human play was not tested with a real
  keyboard in this session — the input paths are the same code the
  `?shot=` states and the playthrough exercise, but a human play-test
  before submission would still be worthwhile.
- Art is code-drawn flat illustration; the crowd is coloured dots, not
  sprites. The keeper dive and shot balance were tuned against the AI
  playthrough, not against human players.
- Practice scores: none were run (no grade-local was provided in the kit);
  nothing in this report is a final score.
