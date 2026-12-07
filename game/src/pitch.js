// pitch.js — draws the ground: striped grass, lines, boxes, arcs, goals,
// and the stands with a crowd that reacts to the match.

import { CANVAS_H, CANVAS_W, GOAL_DEPTH, GOAL_MOUTH, PITCH } from './config.js';

const LINE = '#f4fbf2';
const GRASS_A = '#3f9e4d';
const GRASS_B = '#379145';

export function drawStands(ctx, excitement, time) {
  // Stands above and below the pitch, packed with a dot crowd.
  drawCrowdBand(ctx, 0, 0, CANVAS_W, PITCH.top - 14, excitement, time, 0);
  drawCrowdBand(ctx, 0, PITCH.bottom + 14, CANVAS_W, CANVAS_H - PITCH.bottom - 14, excitement, time, 1);
  // Hoardings between stands and pitch.
  ctx.fillStyle = '#274b2e';
  ctx.fillRect(0, PITCH.top - 14, CANVAS_W, 14);
  ctx.fillRect(0, PITCH.bottom, CANVAS_W, 14);
  ctx.fillStyle = '#e8f6f3';
  ctx.font = 'bold 11px system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('TIDEBREAKERS  •  HARBOUR LIGHTS STADIUM  •  EMBER ROVERS', CANVAS_W / 2, PITCH.top - 7);
  ctx.fillText('PASS  •  PRESS  •  SHOOT  —  FIRST TO 3 OR 3:00 WINS', CANVAS_W / 2, PITCH.bottom + 7);
}

function drawCrowdBand(ctx, x, y, w, h, excitement, time, band) {
  ctx.fillStyle = band === 0 ? '#1d3a24' : '#22452a';
  ctx.fillRect(x, y, w, h);
  const cols = Math.floor(w / 14);
  const rows = Math.floor(h / 12);
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      // A stable pseudo-random colour per seat from its coordinates.
      const seed = (c * 73 + r * 191 + band * 31) % 97;
      const palette = ['#f2c14e', '#e86a6a', '#7fb3e8', '#f2f2f2', '#9be07a', '#e89ac0'];
      ctx.fillStyle = palette[seed % palette.length];
      // Excited fans jump: a sine hop scaled by excitement, phased per seat.
      const hop = excitement * Math.max(0, Math.sin(time * 9 + c * 0.9 + r * 1.7)) * 5;
      const sx = x + c * 14 + 4 + ((seed * 7) % 5);
      const sy = y + r * 12 + 6 - hop;
      ctx.beginPath();
      ctx.arc(sx, sy, 3.1, 0, Math.PI * 2);
      ctx.fill();
    }
  }
}

export function drawPitch(ctx) {
  const { left, top, right, bottom } = PITCH;
  const w = right - left;
  const h = bottom - top;
  // Mown stripes.
  const stripes = 10;
  for (let i = 0; i < stripes; i++) {
    ctx.fillStyle = i % 2 === 0 ? GRASS_A : GRASS_B;
    ctx.fillRect(left + (w / stripes) * i, top, w / stripes + 1, h);
  }
  ctx.strokeStyle = LINE;
  ctx.lineWidth = 3;
  ctx.fillStyle = 'rgba(0,0,0,0)';
  // Boundary.
  ctx.strokeRect(left, top, w, h);
  // Halfway line and centre circle.
  const cx = (left + right) / 2;
  const cy = (top + bottom) / 2;
  ctx.beginPath();
  ctx.moveTo(cx, top);
  ctx.lineTo(cx, bottom);
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(cx, cy, 62, 0, Math.PI * 2);
  ctx.stroke();
  ctx.fillStyle = LINE;
  ctx.beginPath();
  ctx.arc(cx, cy, 4, 0, Math.PI * 2);
  ctx.fill();
  // Penalty boxes, six-yard boxes, penalty spots and arcs, both ends.
  for (const side of [-1, 1]) {
    const gx = side === -1 ? left : right;
    const dir = side === -1 ? 1 : -1;
    ctx.strokeRect(side === -1 ? left : right - 150, cy - 130, 150, 260);
    ctx.strokeRect(side === -1 ? left : right - 62, cy - 78, 62, 156);
    ctx.beginPath();
    ctx.arc(gx + dir * 108, cy, 4, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.arc(gx + dir * 108, cy, 52, side === -1 ? -Math.PI / 3.2 : Math.PI - Math.PI / 3.2, side === -1 ? Math.PI / 3.2 : Math.PI + Math.PI / 3.2);
    ctx.stroke();
    // Corner arcs.
    for (const cy2 of [top, bottom]) {
      ctx.beginPath();
      ctx.arc(gx, cy2, 16, side === -1 ? (cy2 === top ? 0 : -Math.PI / 2) : (cy2 === top ? Math.PI / 2 : Math.PI), side === -1 ? (cy2 === top ? Math.PI / 2 : 0) : (cy2 === top ? Math.PI : Math.PI / 2));
      ctx.stroke();
    }
  }
}

export function drawGoals(ctx) {
  const { left, top, right, bottom } = PITCH;
  const cy = (top + bottom) / 2;
  const half = GOAL_MOUTH / 2;
  for (const side of [-1, 1]) {
    const gx = side === -1 ? left : right;
    const x0 = side === -1 ? gx - GOAL_DEPTH : gx;
    // Net.
    ctx.fillStyle = 'rgba(244,251,242,0.16)';
    ctx.fillRect(x0, cy - half, GOAL_DEPTH, GOAL_MOUTH);
    ctx.strokeStyle = 'rgba(244,251,242,0.55)';
    ctx.lineWidth = 1;
    for (let i = 1; i < 5; i++) {
      ctx.beginPath();
      ctx.moveTo(x0 + (GOAL_DEPTH / 5) * i, cy - half);
      ctx.lineTo(x0 + (GOAL_DEPTH / 5) * i, cy + half);
      ctx.stroke();
    }
    for (let i = 1; i < 6; i++) {
      ctx.beginPath();
      ctx.moveTo(x0, cy - half + (GOAL_MOUTH / 6) * i);
      ctx.lineTo(x0 + GOAL_DEPTH, cy - half + (GOAL_MOUTH / 6) * i);
      ctx.stroke();
    }
    // Posts and crossbar.
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.moveTo(gx, cy - half);
    ctx.lineTo(gx, cy + half);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(gx - (side === -1 ? GOAL_DEPTH : 0), cy - half);
    ctx.lineTo(gx - (side === -1 ? GOAL_DEPTH : 0), cy + half);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(gx, cy - half);
    ctx.lineTo(gx - (side === -1 ? GOAL_DEPTH : 0), cy - half);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(gx, cy + half);
    ctx.lineTo(gx - (side === -1 ? GOAL_DEPTH : 0), cy + half);
    ctx.stroke();
  }
}

// Is the ball fully across a goal line inside the mouth? Returns the team
// that scored (the one attacking that goal), or -1.
export function goalScoredAt(ball) {
  const cy = (PITCH.top + PITCH.bottom) / 2;
  const half = GOAL_MOUTH / 2;
  if (Math.abs(ball.y - cy) > half) return -1;
  if (ball.x < PITCH.left - 2) return 1; // right-attacking team (id 1 attacks left)
  if (ball.x > PITCH.right + 2) return 0; // left-attacking team (id 0 attacks right)
  return -1;
}
