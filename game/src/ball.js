// ball.js — the ball: free physics, dribbling, passes, shots that rise and
// bend, and the goal-line check that ends a move.

import { BALL, GOAL_DEPTH, GOAL_MOUTH, PITCH, TEAMS } from './config.js';
import { goalScoredAt } from './pitch.js';

export function createBall() {
  return {
    x: (PITCH.left + PITCH.right) / 2,
    y: (PITCH.top + PITCH.bottom) / 2,
    z: 0, // height above the ground: shots rise, then drop
    vx: 0,
    vy: 0,
    vz: 0,
    spin: 0, // lateral curve on a struck ball
    owner: null,
    lastTouch: -1,
    trail: [],
  };
}

export function giveBall(ball, player) {
  if (ball.owner) ball.owner.hasBall = false;
  ball.owner = player;
  ball.lastTouch = player.team;
  if (player) {
    player.hasBall = true;
    ball.vx = 0;
    ball.vy = 0;
    ball.vz = 0;
    ball.z = 0;
    ball.spin = 0;
  }
}

export function looseBall(ball) {
  if (ball.owner) ball.owner.hasBall = false;
  ball.owner = null;
}

// A struck ball: speed, direction, lift and a touch of curve.
export function strikeBall(ball, angle, speed, lift, curve) {
  looseBall(ball);
  ball.vx = Math.cos(angle) * speed;
  ball.vy = Math.sin(angle) * speed;
  ball.vz = lift;
  ball.spin = curve;
  ball.z = 0.5;
}

export function updateBall(ball, dt) {
  if (ball.owner) {
    // Dribble: the ball rides just ahead of its carrier.
    const p = ball.owner;
    ball.x = p.x + p.facing * BALL.dribbleGap;
    ball.y = p.y + p.vy * 0.02;
    ball.z = 0;
    pushTrail(ball);
    return;
  }
  ball.x += ball.vx * dt;
  ball.y += ball.vy * dt;
  ball.z += ball.vz * dt;
  // Curve: spin bends the flight sideways while the ball is up.
  if (ball.z > 1) {
    const px = -Math.sin(Math.atan2(ball.vy, ball.vx));
    const py = Math.cos(Math.atan2(ball.vy, ball.vx));
    ball.vx += px * ball.spin * dt;
    ball.vy += py * ball.spin * dt;
  }
  // Gravity pulls a lifted ball back down.
  if (ball.z > 0 || ball.vz > 0) {
    ball.vz -= 520 * dt;
    if (ball.z <= 0) {
      ball.z = 0;
      ball.vz = 0;
      ball.spin *= 0.4;
    }
  }
  const keep = Math.pow(BALL.friction, dt); // friction is velocity kept per second
  ball.vx *= keep;
  ball.vy *= keep;
  if (Math.hypot(ball.vx, ball.vy) < 6) {
    ball.vx = 0;
    ball.vy = 0;
  }
  // Bounce off the touchlines and the goal-line outside the mouth.
  const cy = (PITCH.top + PITCH.bottom) / 2;
  const inMouth = Math.abs(ball.y - cy) < GOAL_MOUTH / 2;
  if (ball.y < PITCH.top + BALL.radius) {
    ball.y = PITCH.top + BALL.radius;
    ball.vy = Math.abs(ball.vy) * 0.55;
  }
  if (ball.y > PITCH.bottom - BALL.radius) {
    ball.y = PITCH.bottom - BALL.radius;
    ball.vy = -Math.abs(ball.vy) * 0.55;
  }
  if (!inMouth) {
    if (ball.x < PITCH.left + BALL.radius) {
      ball.x = PITCH.left + BALL.radius;
      ball.vx = Math.abs(ball.vx) * 0.55;
    }
    if (ball.x > PITCH.right - BALL.radius) {
      ball.x = PITCH.right - BALL.radius;
      ball.vx = -Math.abs(ball.vx) * 0.55;
    }
  }
  // Inside the goal net: stop the ball dead.
  if (ball.x < PITCH.left - GOAL_DEPTH + 4 || ball.x > PITCH.right + GOAL_DEPTH - 4) {
    if (inMouth) {
      ball.vx *= 0.2;
      ball.vy *= 0.2;
    }
  }
  pushTrail(ball);
}

// A goal counts only once the whole ball is over the line inside the mouth.
export function checkGoal(ball) {
  return goalScoredAt(ball);
}

function pushTrail(ball) {
  ball.trail.push({ x: ball.x, y: ball.y, z: ball.z });
  if (ball.trail.length > 14) ball.trail.shift();
}

export function drawBall(ctx, ball) {
  // Motion trail: fades behind a fast ball so it reads at speed.
  const speed = Math.hypot(ball.vx, ball.vy);
  if (speed > 180 && ball.trail.length > 2) {
    for (let i = 0; i < ball.trail.length; i++) {
      const t = ball.trail[i];
      const a = (i / ball.trail.length) * 0.35;
      ctx.fillStyle = `rgba(255,255,255,${a.toFixed(2)})`;
      ctx.beginPath();
      ctx.arc(t.x, t.y, BALL.radius * (0.4 + (i / ball.trail.length) * 0.5), 0, Math.PI * 2);
      ctx.fill();
    }
  }
  // Shadow shrinks as the ball rises.
  const height = ball.z;
  const shadowScale = Math.max(0.45, 1 - height / 160);
  ctx.fillStyle = 'rgba(0,0,0,0.3)';
  ctx.beginPath();
  ctx.ellipse(ball.x, ball.y + BALL.radius + 2, BALL.radius * shadowScale, BALL.radius * 0.4 * shadowScale, 0, 0, Math.PI * 2);
  ctx.fill();
  // The ball itself, lifted by its height, with pentagon patches.
  const bx = ball.x;
  const by = ball.y - height * 0.55;
  const r = BALL.radius + height * 0.02;
  ctx.fillStyle = '#f8f8f2';
  ctx.beginPath();
  ctx.arc(bx, by, r, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#2b2b2b';
  ctx.lineWidth = 1.4;
  ctx.stroke();
  ctx.fillStyle = '#2b2b2b';
  ctx.beginPath();
  ctx.arc(bx, by, r * 0.34, 0, Math.PI * 2);
  ctx.fill();
  for (let i = 0; i < 5; i++) {
    const a = (i / 5) * Math.PI * 2 + 0.5;
    ctx.beginPath();
    ctx.arc(bx + Math.cos(a) * r * 0.72, by + Math.sin(a) * r * 0.72, r * 0.16, 0, Math.PI * 2);
    ctx.fill();
  }
}

export function ballSpeed(ball) {
  return Math.hypot(ball.vx, ball.vy);
}
