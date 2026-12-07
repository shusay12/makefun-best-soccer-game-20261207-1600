// main.js — the game loop: input, AI, physics, goals, the clock, and the
// frame. Wires every module together and exposes the game for debugging.

import { BALL, CANVAS_H, CANVAS_W, TEAMS } from './config.js';
import { createMatch, endMatch, resetForKickoff, showMessage, tickClock, awardGoal } from './state.js';
import { createBall, checkGoal, giveBall, looseBall, strikeBall, updateBall } from './ball.js';
import { createPlayers, controlledPlayer, movePlayer, pickControlled, separatePlayers, steerPlayer, updateStamina } from './players.js';
import { passBall, shootBall, tryPickup, updateAiPlayer } from './ai.js';
import { consume, createInput } from './input.js';
import { createAudio, playCheer, playClick, playKick, playWhistle, toggleMute, unlockAudio } from './audio.js';
import { drawFrame } from './render.js';
import { buildShotGame, shotFromUrl } from './shots.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');

const audio = createAudio();
const input = createInput(canvas);

let game;
const shot = shotFromUrl();
if (shot) {
  game = buildShotGame(shot);
} else {
  const match = createMatch();
  const players = createPlayers();
  const ball = createBall();
  resetForKickoff(match, players, ball, -1);
  match.phase = 'title';
  game = { match, players, ball };
}
pickControlled(game.players, game.ball, 0);
window.__game = game;

let lastTime = performance.now();
let time = 0;

function frame(now) {
  const dt = Math.min(0.05, (now - lastTime) / 1000);
  lastTime = now;
  time += dt;
  update(dt);
  drawFrame(ctx, game, time);
  requestAnimationFrame(frame);
}

function update(dt) {
  const { match, players, ball } = game;

  // Crowd excitement always decays back toward a murmur.
  match.crowdExcitement = Math.max(0.22, match.crowdExcitement - dt * 0.12);
  if (match.messageTimer > 0) match.messageTimer -= dt;

  if (consume(input, 'mutePressed')) {
    unlockAudio(audio);
    const muted = toggleMute(audio);
    showMessage(match, muted ? 'Sound off (M to turn back on)' : 'Sound on', 1.4);
  }

  if (match.phase === 'title') {
    if (consume(input, 'startPressed') || consume(input, 'shootPressed')) {
      unlockAudio(audio);
      playClick(audio);
      playWhistle(audio);
      resetForKickoff(match, players, ball, -1);
      pickControlled(players, ball, 0);
      showMessage(match, 'Kick-off! Tidebreakers have the ball', 2.4);
    }
    return;
  }

  if (match.phase === 'fulltime') {
    if (consume(input, 'restartPressed')) {
      unlockAudio(audio);
      playClick(audio);
      const fresh = createMatch();
      const freshPlayers = createPlayers();
      const freshBall = createBall();
      resetForKickoff(fresh, freshPlayers, freshBall, -1);
      game.match = fresh;
      game.players = freshPlayers;
      game.ball = freshBall;
      game.match.phase = 'title';
      pickControlled(game.players, game.ball, 0);
    }
    return;
  }

  if (match.phase === 'goal') {
    match.phaseTimer += dt;
    updateBall(ball, dt);
    if (match.phaseTimer >= 2.6) {
      if (match.winner >= 0) {
        endMatch(match);
        playWhistle(audio, true);
      } else {
        resetForKickoff(match, players, ball, match.lastScorer === 0 ? 1 : 0);
        pickControlled(players, ball, 0);
        showMessage(match, `${TEAMS[match.lastScorer === 0 ? 1 : 0].name} restart the match`, 2);
      }
    }
    return;
  }

  // --- phase 'play' ---
  const blew = tickClock(match, dt);
  if (blew) {
    playWhistle(audio, true);
    return;
  }

  // Human input on the controlled player.
  const controlled = controlledPlayer(players);
  if (controlled) {
    const moving = input.moveX !== 0 || input.moveY !== 0;
    if (moving) {
      const tx = controlled.x + input.moveX * 120;
      const ty = controlled.y + input.moveY * 120;
      steerPlayer(controlled, tx, ty, dt, input.sprint);
    } else {
      controlled.vx *= Math.pow(0.02, dt);
      controlled.vy *= Math.pow(0.02, dt);
      controlled.sprinting = false;
    }
    // Pass to the best teammate upfield.
    if (consume(input, 'passPressed') && ball.owner === controlled) {
      if (passBall(ball, controlled, players)) {
        playKick(audio);
        pickControlled(players, ball, 0);
      } else {
        showMessage(match, 'No pass on — keep the ball', 1.2);
      }
    }
    // Shoot: a click aims at the pitch; K shoots at the far corner.
    if (consume(input, 'shootPressed') && ball.owner === controlled) {
      if (input.shootAim) {
        const angle = Math.atan2(input.shootAim.y - ball.y, input.shootAim.x - ball.x);
        const dist = Math.hypot(input.shootAim.x - ball.x, input.shootAim.y - ball.y);
        const speed = Math.min(BALL.maxSpeed, 420 + dist * 0.5);
        const curve = (input.shootAim.y > ball.y ? -1 : 1) * 18;
        strikeBall(ball, angle, speed, 140, curve);
        input.shootAim = null;
      } else {
        shootBall(ball, controlled);
      }
      playKick(audio);
      pickControlled(players, ball, 0);
    }
  }

  // AI for everyone else.
  for (const p of players) {
    if (p.controlled) continue;
    const move = updateAiPlayer(p, players, ball, dt);
    if (move.tx !== undefined) {
      steerPlayer(p, move.tx, move.ty, dt, move.sprint);
    }
  }

  for (const p of players) {
    movePlayer(p, dt);
    updateStamina(p, dt);
  }
  separatePlayers(players);
  updateBall(ball, dt);
  tryPickup(ball, players);

  // If the ball is loose and the human's team just won it, switch control.
  if (ball.owner && ball.owner.team === 0 && ball.owner !== controlled) {
    pickControlled(players, ball, 0);
  }

  // Goal?
  const scorer = checkGoal(ball);
  if (scorer >= 0) {
    const scorerName = ball.lastTouch >= 0 ? nearestScorerName(players, ball) : TEAMS[scorer].name;
    awardGoal(match, scorer, scorerName);
    playCheer(audio);
    playWhistle(audio);
    looseBall(ball);
  }
}

// The scorer's name for the banner: the attacker nearest the ball.
function nearestScorerName(players, ball) {
  let best = null;
  let bestD = Infinity;
  for (const p of players) {
    if (p.team !== ball.lastTouch) continue;
    const d = Math.hypot(p.x - ball.x, p.y - ball.y);
    if (d < bestD) {
      bestD = d;
      best = p;
    }
  }
  return best ? best.name : TEAMS[ball.lastTouch].name;
}

requestAnimationFrame(frame);
