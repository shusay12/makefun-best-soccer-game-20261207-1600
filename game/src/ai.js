// ai.js — the other nine players: pressing, marking, supporting runs,
// keeper positioning, and the pass / shoot decisions that shape a move.

import { AI, BALL, PITCH, TEAMS } from './config.js';
import { giveBall, strikeBall } from './ball.js';

// Where a player stands when the ball is elsewhere: a home spot that shifts
// with the ball, so the team keeps its shape instead of chasing.
export function homeSpot(p, ball) {
  const dir = TEAMS[p.team].attackDir;
  const L = PITCH.left;
  const R = PITCH.right;
  const T = PITCH.top;
  const B = PITCH.bottom;
  const midY = (T + B) / 2;
  const anchor = dir === 1 ? L : R;
  const fwd = dir;
  const ballPull = (ball.x - (L + R) / 2) * 0.22;
  switch (p.role) {
    case 'keeper':
      return {
        x: anchor + fwd * 34,
        y: midY + (ball.y - midY) * 0.62,
      };
    case 'defender':
      return { x: anchor + fwd * 210 + ballPull, y: midY - (B - T) * 0.22 + (ball.y - midY) * 0.18 };
    case 'defender2':
      return { x: anchor + fwd * 210 + ballPull, y: midY + (B - T) * 0.22 + (ball.y - midY) * 0.18 };
    case 'forward':
      return { x: anchor + fwd * 430 + ballPull * 1.4, y: midY - (B - T) * 0.12 + (ball.y - midY) * 0.25 };
    case 'forward2':
      return { x: anchor + fwd * 430 + ballPull * 1.4, y: midY + (B - T) * 0.12 + (ball.y - midY) * 0.25 };
    default:
      return { x: anchor + fwd * 300, y: midY };
  }
}

// Pick the best pass target for a carrier: a teammate ahead of the ball
// with the clearest lane to the opponent goal.
export function bestPassTarget(carrier, players) {
  const dir = TEAMS[carrier.team].attackDir;
  let best = null;
  let bestScore = -Infinity;
  for (const p of players) {
    if (p.team !== carrier.team || p === carrier) continue;
    const dx = p.x - carrier.x;
    const dy = p.y - carrier.y;
    const dist = Math.hypot(dx, dy);
    if (dist < 30 || dist > 520) continue;
    const forwardness = (dx * dir) / dist; // 1 = straight upfield
    const openness = openLane(carrier, p, players);
    const score = forwardness * 2 + openness * 1.5 - dist / 600;
    if (score > bestScore) {
      bestScore = score;
      best = p;
    }
  }
  return best;
}

// How clear the lane between two players is: 1 when no opponent is near it.
function openLane(from, to, players) {
  let worst = 1;
  for (const p of players) {
    if (p.team === from.team) continue;
    const d = distanceToSegment(p.x, p.y, from.x, from.y, to.x, to.y);
    if (d < 70) worst = Math.min(worst, d / 70);
  }
  return worst;
}

function distanceToSegment(px, py, x1, y1, x2, y2) {
  const dx = x2 - x1;
  const dy = y2 - y1;
  const len2 = dx * dx + dy * dy;
  let t = len2 === 0 ? 0 : ((px - x1) * dx + (py - y1) * dy) / len2;
  t = Math.max(0, Math.min(1, t));
  return Math.hypot(px - (x1 + t * dx), py - (y1 + t * dy));
}

export function passBall(ball, carrier, players) {
  const target = bestPassTarget(carrier, players);
  if (!target) return false;
  const lead = AI.passLead;
  const tx = target.x + target.vx * lead;
  const ty = target.y + target.vy * lead;
  const angle = Math.atan2(ty - ball.y, tx - ball.x);
  const dist = Math.hypot(tx - ball.x, ty - ball.y);
  const speed = Math.min(BALL.maxSpeed, Math.max(BALL.passSpeed, dist * 1.6));
  strikeBall(ball, angle, speed, 30, 0);
  ball.lastTouch = carrier.team;
  return true;
}

// Shoot at the far corner of the opponent goal, with lift and bend.
export function shootBall(ball, shooter) {
  const dir = TEAMS[shooter.team].attackDir;
  const goalX = dir === 1 ? PITCH.right : PITCH.left;
  const cy = (PITCH.top + PITCH.bottom) / 2;
  const farCorner = cy + (shooter.y > cy ? -52 : 52);
  const angle = Math.atan2(farCorner - ball.y, goalX - ball.x);
  const curve = (shooter.y > cy ? -1 : 1) * 26;
  strikeBall(ball, angle, BALL.shotSpeed, 150, curve);
  ball.lastTouch = shooter.team;
}

// One AI tick for a single non-controlled player.
export function updateAiPlayer(p, players, ball, dt) {
  const team = TEAMS[p.team];
  const myBall = ball.owner && ball.owner.team === p.team;
  const iHaveIt = ball.owner === p;
  let tx;
  let ty;
  let sprint = false;

  if (p.role === 'keeper') {
    // The keeper shadows the ball along the line and rushes a close shot.
    const spot = homeSpot(p, ball);
    const ballDist = Math.hypot(ball.x - p.x, ball.y - p.y);
    const shotComing = ball.owner === null && ball.vx * team.attackDir < 0 && Math.abs(ball.x - p.x) < 320;
    if (shotComing) {
      // Dive: cut across to where the ball is heading, not where it is.
      tx = p.x + team.attackDir * 18;
      ty = ball.y + ball.vy * 0.18;
      sprint = true;
    } else if (!myBall && ballDist < 200 && ball.vx * team.attackDir > 60) {
      tx = p.x + team.attackDir * AI.keeperRush;
      ty = ball.y;
    } else {
      tx = spot.x;
      ty = spot.y;
    }
    // A keeper with the ball at his feet clears it upfield.
    if (iHaveIt && p.cooldown <= 0) {
      shootBall(ball, p);
      p.cooldown = 1.2;
    }
  } else if (iHaveIt) {
    // The carrier dribbles upfield, shoots in range, passes under pressure.
    const goalX = team.attackDir === 1 ? PITCH.right : PITCH.left;
    const distToGoal = Math.abs(goalX - p.x);
    const nearestFoe = nearestOpponent(p, players);
    const foeDist = nearestFoe ? Math.hypot(nearestFoe.x - p.x, nearestFoe.y - p.y) : 999;
    if (p.cooldown <= 0 && distToGoal < 280) {
      shootBall(ball, p);
      p.cooldown = 1.4;
    } else if (p.cooldown <= 0 && foeDist < 62) {
      if (passBall(ball, p, players)) p.cooldown = 0.9;
    } else {
      tx = p.x + team.attackDir * 130;
      ty = p.y + (Math.sin(p.id * 2.1 + p.x * 0.01) * 40);
      sprint = distToGoal > 380 && p.stamina > 40;
    }
  } else if (myBall) {
    // Teammates of the carrier: hold shape, drift into space.
    const spot = homeSpot(p, ball);
    tx = spot.x;
    ty = spot.y;
  } else {
    // Defending: the nearest outfield player presses when close enough,
    // the rest hold their shape instead of chasing across the pitch.
    const presser = nearestPresser(players, ball, p.team);
    const pressDist = Math.hypot(ball.x - p.x, ball.y - p.y);
    if (presser === p && pressDist < AI.pressRadius) {
      tx = ball.x;
      ty = ball.y;
      sprint = pressDist > 120 && p.stamina > 35;
    } else {
      const spot = homeSpot(p, ball);
      tx = spot.x;
      ty = spot.y;
    }
  }
  if (tx !== undefined) {
    p.targetX = tx;
    p.targetY = ty;
  }
  return { tx: p.targetX, ty: p.targetY, sprint };
}

function nearestOpponent(p, players) {
  let best = null;
  let bestD = Infinity;
  for (const q of players) {
    if (q.team === p.team) continue;
    const d = Math.hypot(q.x - p.x, q.y - p.y);
    if (d < bestD) {
      bestD = d;
      best = q;
    }
  }
  return best;
}

function nearestPresser(players, ball, teamId) {
  let best = null;
  let bestD = Infinity;
  for (const p of players) {
    if (p.team !== teamId || p.role === 'keeper') continue;
    const d = Math.hypot(p.x - ball.x, p.y - ball.y);
    if (d < bestD) {
      bestD = d;
      best = p;
    }
  }
  return best;
}

// A loose ball is won by whoever reaches it first; the nearest player of
// either team gets a small magnet so tackles actually land.
export function tryPickup(ball, players) {
  if (ball.owner || ball.z > 26) return;
  let best = null;
  let bestD = Infinity;
  for (const p of players) {
    if (p.cooldown > 0) continue;
    const d = Math.hypot(p.x - ball.x, p.y - ball.y);
    if (d < bestD) {
      bestD = d;
      best = p;
    }
  }
  if (best && bestD < best.radius + BALL.radius + 6) {
    giveBall(ball, best);
  }
}
