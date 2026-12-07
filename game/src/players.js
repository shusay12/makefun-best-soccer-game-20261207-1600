// players.js — the squads: creation, movement, stamina and the controlled
// player. Five a side: a keeper, two defenders, two forwards per team.

import { BALL, PITCH, PLAYER, TEAMS } from './config.js';

const ROLES = ['keeper', 'defender', 'defender2', 'forward', 'forward2'];
const NAMES = {
  0: ['Marlow', 'Kestrel', 'Bracken', 'Sorrel', 'Wren'],
  1: ['Ashford', 'Cinder', 'Flint', 'Rowan', 'Ember'],
};

export function createPlayers() {
  const players = [];
  for (const team of TEAMS) {
    ROLES.forEach((role, i) => {
      players.push({
        id: team.id * 5 + i,
        team: team.id,
        role,
        name: NAMES[team.id][i],
        number: i + 1,
        x: 0,
        y: 0,
        vx: 0,
        vy: 0,
        radius: PLAYER.radius,
        stamina: 100,
        sprinting: false,
        hasBall: false,
        facing: team.attackDir,
        cooldown: 0,
        controlled: false,
        targetX: 0,
        targetY: 0,
      });
    });
  }
  return players;
}

export function playerSpeed(p) {
  const tired = p.stamina < PLAYER.tiredBelow;
  const top = p.sprinting && !tired ? PLAYER.sprintSpeed : PLAYER.walkSpeed;
  return tired ? top * 0.72 : top;
}

// Steer a player toward a point with acceleration and drag.
export function steerPlayer(p, tx, ty, dt, sprint) {
  const dx = tx - p.x;
  const dy = ty - p.y;
  const dist = Math.hypot(dx, dy);
  if (dist < 4) {
    p.vx *= Math.pow(0.02, dt);
    p.vy *= Math.pow(0.02, dt);
    p.sprinting = false;
    return;
  }
  const speed = playerSpeed(p);
  p.vx += (dx / dist) * PLAYER.accel * dt;
  p.vy += (dy / dist) * PLAYER.accel * dt;
  const v = Math.hypot(p.vx, p.vy);
  if (v > speed) {
    p.vx = (p.vx / v) * speed;
    p.vy = (p.vy / v) * speed;
  }
  p.vx *= Math.pow(PLAYER.drag, dt); // drag is velocity kept per second
  p.vy *= Math.pow(PLAYER.drag, dt);
  p.facing = Math.abs(p.vx) > 12 ? Math.sign(p.vx) : p.facing;
  p.sprinting = sprint && v > speed * 0.55;
}

export function movePlayer(p, dt) {
  p.x += p.vx * dt;
  p.y += p.vy * dt;
  // Keep everyone on the pitch (keepers may step into their goal mouth).
  const margin = p.role === 'keeper' ? 26 : 0;
  p.x = Math.max(PITCH.left - margin, Math.min(PITCH.right + margin, p.x));
  p.y = Math.max(PITCH.top + p.radius, Math.min(PITCH.bottom - p.radius, p.y));
  if (p.cooldown > 0) p.cooldown -= dt;
}

export function updateStamina(p, dt) {
  if (p.sprinting) {
    p.stamina = Math.max(0, p.stamina - PLAYER.sprintDrain * dt);
  } else {
    p.stamina = Math.min(PLAYER.staminaMax, p.stamina + PLAYER.staminaRegen * dt);
  }
}

// The human controls the outfield player on their team nearest the ball.
// Re-pick whenever possession changes or the ball runs loose.
export function pickControlled(players, ball, teamId) {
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
  for (const p of players) p.controlled = false;
  if (best) best.controlled = true;
  return best;
}

export function controlledPlayer(players) {
  return players.find((p) => p.controlled) || null;
}

// Separate overlapping players with a soft push.
export function separatePlayers(players) {
  for (let i = 0; i < players.length; i++) {
    for (let j = i + 1; j < players.length; j++) {
      const a = players[i];
      const b = players[j];
      const dx = b.x - a.x;
      const dy = b.y - a.y;
      const d = Math.hypot(dx, dy);
      const min = a.radius + b.radius - 2;
      if (d > 0.01 && d < min) {
        const push = (min - d) / 2;
        const nx = dx / d;
        const ny = dy / d;
        a.x -= nx * push;
        a.y -= ny * push;
        b.x += nx * push;
        b.y += ny * push;
      }
    }
  }
}

export function drawPlayer(ctx, p) {
  const team = TEAMS[p.team];
  // Shadow.
  ctx.fillStyle = 'rgba(0,0,0,0.25)';
  ctx.beginPath();
  ctx.ellipse(p.x, p.y + p.radius * 0.85, p.radius * 0.9, p.radius * 0.35, 0, 0, Math.PI * 2);
  ctx.fill();
  // Body: kit circle with trim ring and number.
  ctx.fillStyle = team.kit;
  ctx.beginPath();
  ctx.arc(p.x, p.y, p.radius, 0, Math.PI * 2);
  ctx.fill();
  ctx.lineWidth = 2;
  ctx.strokeStyle = team.trim;
  ctx.stroke();
  // Direction tick: which way the player faces.
  ctx.fillStyle = team.trim;
  ctx.beginPath();
  ctx.arc(p.x + p.facing * (p.radius - 3), p.y, 3, 0, Math.PI * 2);
  ctx.fill();
  // Number.
  ctx.fillStyle = p.team === 0 ? '#ffffff' : '#2b1d08';
  ctx.font = 'bold 11px system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(String(p.number), p.x, p.y + 0.5);
  // Controlled-player ring.
  if (p.controlled) {
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.arc(p.x, p.y, p.radius + 5, 0, Math.PI * 2);
    ctx.stroke();
  }
  // Stamina bar under tired players.
  if (p.stamina < PLAYER.tiredBelow) {
    const w = 26;
    ctx.fillStyle = 'rgba(0,0,0,0.45)';
    ctx.fillRect(p.x - w / 2, p.y + p.radius + 5, w, 4);
    ctx.fillStyle = p.stamina < 12 ? '#e84c4c' : '#f2c14e';
    ctx.fillRect(p.x - w / 2, p.y + p.radius + 5, w * (p.stamina / PLAYER.staminaMax), 4);
  }
}
