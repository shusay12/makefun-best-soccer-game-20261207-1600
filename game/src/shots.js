// shots.js — deterministic states for screenshots, driven by ?shot=.
// start: the title screen. play: a live mid-match moment. goal: the crowd
// mid-cheer after a goal. end: the full-time screen. Anything else: the
// normal game (title, then kick-off on Enter).

import { PITCH, TEAMS } from './config.js';
import { createBall } from './ball.js';
import { createPlayers } from './players.js';
import { createMatch, resetForKickoff } from './state.js';

export function shotFromUrl() {
  try {
    return new URLSearchParams(window.location.search).get('shot') || '';
  } catch {
    return '';
  }
}

// Build a fresh game fixed in the requested shot state. The positions are
// chosen by hand so every screenshot reads at a glance.
export function buildShotGame(shot) {
  const match = createMatch();
  const players = createPlayers();
  const ball = createBall();
  resetForKickoff(match, players, ball, -1);
  match.phase = 'play';

  const byId = (team, role) => players.find((p) => p.team === team && p.role === role);
  const midY = (PITCH.top + PITCH.bottom) / 2;

  if (shot === 'start') {
    match.phase = 'title';
    match.clock = 180;
    return { match, players, ball };
  }

  if (shot === 'play') {
    // Tidebreakers building an attack: carrier on the ball at the edge of
    // the box, a teammate making the far-post run, Ember pressing.
    match.score = [1, 0];
    match.clock = 96; // 1:36 left
    match.elapsed = 84;
    const carrier = byId(0, 'forward');
    carrier.x = 940;
    carrier.y = midY - 40;
    carrier.hasBall = true;
    ball.owner = carrier;
    ball.x = carrier.x + 20;
    ball.y = carrier.y;
    byId(0, 'forward2').x = 1010;
    byId(0, 'forward2').y = midY + 90;
    byId(0, 'defender').x = 700;
    byId(0, 'defender').y = midY - 90;
    byId(0, 'defender2').x = 720;
    byId(0, 'defender2').y = midY + 110;
    byId(0, 'keeper').x = PITCH.left + 34;
    byId(0, 'keeper').y = midY + 10;
    byId(1, 'keeper').x = PITCH.right - 34;
    byId(1, 'keeper').y = midY - 20;
    byId(1, 'defender').x = 980;
    byId(1, 'defender').y = midY - 10;
    byId(1, 'defender2').x = 900;
    byId(1, 'defender2').y = midY + 60;
    byId(1, 'forward').x = 760;
    byId(1, 'forward').y = midY - 130;
    byId(1, 'forward2').x = 640;
    byId(1, 'forward2').y = midY + 140;
    for (const p of players) p.controlled = false;
    carrier.controlled = true;
    match.crowdExcitement = 0.35;
    return { match, players, ball };
  }

  if (shot === 'goal') {
    // The ball has just crossed the line; the crowd is on its feet.
    match.score = [2, 1];
    match.clock = 41; // 0:41 left
    match.elapsed = 139;
    match.phase = 'goal';
    match.phaseTimer = 0.6;
    match.lastScorer = 0;
    match.goalScorerName = 'Sorrel';
    match.crowdExcitement = 1;
    ball.owner = null;
    for (const p of players) p.hasBall = false;
    ball.x = PITCH.right + 14;
    ball.y = midY - 20;
    ball.vx = 30;
    ball.vy = 10;
    const scorer = byId(0, 'forward');
    scorer.x = 1060;
    scorer.y = midY - 60;
    byId(0, 'forward2').x = 990;
    byId(0, 'forward2').y = midY + 70;
    byId(0, 'defender').x = 800;
    byId(0, 'defender').y = midY - 80;
    byId(0, 'keeper').x = PITCH.left + 34;
    byId(0, 'keeper').y = midY;
    byId(1, 'keeper').x = PITCH.right - 30;
    byId(1, 'keeper').y = midY + 40;
    byId(1, 'defender').x = 1000;
    byId(1, 'defender').y = midY + 10;
    byId(1, 'forward').x = 700;
    byId(1, 'forward').y = midY - 120;
    for (const p of players) p.controlled = false;
    return { match, players, ball };
  }

  if (shot === 'end') {
    match.score = [3, 2];
    match.clock = 0;
    match.elapsed = 180;
    match.phase = 'fulltime';
    match.phaseTimer = 0;
    match.winner = 0;
    match.isDraw = false;
    match.crowdExcitement = 0.8;
    ball.owner = null;
    for (const p of players) p.hasBall = false;
    ball.x = (PITCH.left + PITCH.right) / 2;
    ball.y = midY;
    for (const p of players) p.controlled = false;
    return { match, players, ball };
  }

  return { match, players, ball };
}
