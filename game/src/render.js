// render.js — everything on screen: the scoreboard and clock, the title,
// goal flash and full-time screens, and the frame that ties it together.

import { CANVAS_H, CANVAS_W, MATCH_SECONDS, PITCH, TEAMS } from './config.js';
import { drawGoals, drawPitch, drawStands } from './pitch.js';
import { drawBall } from './ball.js';
import { drawPlayer } from './players.js';
import { formatClock } from './state.js';

export function drawScoreboard(ctx, match) {
  const w = 460;
  const h = 54;
  const x = (CANVAS_W - w) / 2;
  const y = 18;
  ctx.fillStyle = 'rgba(10, 26, 16, 0.88)';
  roundRect(ctx, x, y, w, h, 10);
  ctx.fill();
  ctx.strokeStyle = 'rgba(244,251,242,0.35)';
  ctx.lineWidth = 1.5;
  roundRect(ctx, x, y, w, h, 10);
  ctx.stroke();
  ctx.textBaseline = 'middle';
  // Team names and score.
  ctx.font = 'bold 19px system-ui, sans-serif';
  ctx.textAlign = 'right';
  ctx.fillStyle = TEAMS[0].kit;
  ctx.fillText(TEAMS[0].name.toUpperCase(), x + 168, y + 19);
  ctx.textAlign = 'left';
  ctx.fillStyle = TEAMS[1].kit;
  ctx.fillText(TEAMS[1].name.toUpperCase(), x + w - 168, y + 19);
  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 26px system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText(`${match.score[0]}  –  ${match.score[1]}`, CANVAS_W / 2, y + 19);
  // Clock and match note.
  ctx.font = '13px system-ui, sans-serif';
  ctx.fillStyle = '#cfe8d4';
  ctx.fillText(`${formatClock(match.clock)}  •  FIRST TO 3 OR 3:00`, CANVAS_W / 2, y + 42);
}

function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

export function drawFrame(ctx, game, time) {
  const { match, players, ball } = game;
  ctx.clearRect(0, 0, CANVAS_W, CANVAS_H);
  ctx.fillStyle = '#1d3a24';
  ctx.fillRect(0, 0, CANVAS_W, CANVAS_H);
  drawStands(ctx, match.crowdExcitement, time);
  drawPitch(ctx);
  drawGoals(ctx);
  // Players, sorted so lower ones draw over higher ones.
  const sorted = [...players].sort((a, b) => a.y - b.y);
  for (const p of sorted) drawPlayer(ctx, p);
  drawBall(ctx, ball);
  drawScoreboard(ctx, match);
  drawHints(ctx, match);
  if (match.phase === 'title') drawTitle(ctx, match);
  if (match.phase === 'goal') drawGoalFlash(ctx, match);
  if (match.phase === 'fulltime') drawFullTime(ctx, match);
  if (match.messageTimer > 0) drawToast(ctx, match);
}

function drawHints(ctx, match) {
  if (match.phase !== 'play') return;
  ctx.font = '12px system-ui, sans-serif';
  ctx.fillStyle = 'rgba(232,246,243,0.85)';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('WASD / ARROWS move  •  SPACE pass  •  K or CLICK shoot  •  SHIFT sprint  •  M mute', CANVAS_W / 2, CANVAS_H - 8);
}

function drawToast(ctx, match) {
  const w = 340;
  const h = 34;
  const x = (CANVAS_W - w) / 2;
  const y = PITCH.top + 12;
  ctx.fillStyle = 'rgba(10, 26, 16, 0.85)';
  roundRect(ctx, x, y, w, h, 8);
  ctx.fill();
  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 15px system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(match.message, CANVAS_W / 2, y + h / 2 + 1);
}

function drawTitle(ctx) {
  veil(ctx, 0.55);
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 64px system-ui, sans-serif';
  ctx.fillText('HARBOUR LIGHTS', CANVAS_W / 2, 218);
  ctx.font = 'bold 30px system-ui, sans-serif';
  ctx.fillStyle = '#f2c14e';
  ctx.fillText('TIDEBREAKERS  vs  EMBER ROVERS', CANVAS_W / 2, 272);
  ctx.fillStyle = '#d7ecdc';
  ctx.font = '18px system-ui, sans-serif';
  ctx.fillText('Five-a-side under the lights. First to 3 goals, or the best of 3:00, takes the match.', CANVAS_W / 2, 322);
  ctx.font = 'bold 17px system-ui, sans-serif';
  ctx.fillStyle = '#ffffff';
  ctx.fillText('WASD / ARROWS — move the ringed player      SPACE — pass', CANVAS_W / 2, 372);
  ctx.fillText('K or CLICK — shoot at goal      SHIFT — sprint (watch stamina)', CANVAS_W / 2, 398);
  ctx.fillStyle = '#f2c14e';
  ctx.font = 'bold 22px system-ui, sans-serif';
  ctx.fillText('Press ENTER or click to kick off', CANVAS_W / 2, 452);
  ctx.fillStyle = '#9db8a4';
  ctx.font = '14px system-ui, sans-serif';
  ctx.fillText('Shape the move: pass, press, then shoot. Chasing the ball tires you out.', CANVAS_W / 2, 492);
}

function drawGoalFlash(ctx, match) {
  // A bright flash that fades across the celebration.
  const alpha = Math.max(0, 0.45 - match.phaseTimer * 0.25);
  if (alpha > 0) {
    ctx.fillStyle = `rgba(242,193,78,${alpha.toFixed(2)})`;
    ctx.fillRect(0, 0, CANVAS_W, CANVAS_H);
  }
  veil(ctx, 0.25);
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  const team = TEAMS[match.lastScorer];
  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 84px system-ui, sans-serif';
  ctx.fillText('GOAL!', CANVAS_W / 2, 300);
  ctx.font = 'bold 26px system-ui, sans-serif';
  ctx.fillStyle = team.kit;
  ctx.fillText(`${match.goalScorerName} scores for ${team.name}`, CANVAS_W / 2, 366);
  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 34px system-ui, sans-serif';
  ctx.fillText(`${TEAMS[0].short} ${match.score[0]} – ${match.score[1]} ${TEAMS[1].short}`, CANVAS_W / 2, 414);
}

function drawFullTime(ctx, match) {
  veil(ctx, 0.62);
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = '#f2c14e';
  ctx.font = 'bold 30px system-ui, sans-serif';
  ctx.fillText('FULL TIME', CANVAS_W / 2, 208);
  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 54px system-ui, sans-serif';
  if (match.isDraw) {
    ctx.fillText('A DRAW', CANVAS_W / 2, 272);
  } else {
    ctx.fillText(`${TEAMS[match.winner].name.toUpperCase()} WIN`, CANVAS_W / 2, 272);
  }
  ctx.font = 'bold 40px system-ui, sans-serif';
  ctx.fillText(`${match.score[0]}  –  ${match.score[1]}`, CANVAS_W / 2, 336);
  ctx.fillStyle = '#d7ecdc';
  ctx.font = '18px system-ui, sans-serif';
  ctx.fillText(
    match.isDraw
      ? 'Honours even under the Harbour Lights. Run it back?'
      : `${TEAMS[match.winner].name} take the match — ${match.score[match.winner]} goal${match.score[match.winner] === 1 ? '' : 's'} to ${match.score[1 - match.winner]}.`,
    CANVAS_W / 2,
    392,
  );
  ctx.fillStyle = '#f2c14e';
  ctx.font = 'bold 22px system-ui, sans-serif';
  ctx.fillText('Press R to play again', CANVAS_W / 2, 448);
}

function veil(ctx, alpha) {
  ctx.fillStyle = `rgba(8, 20, 12, ${alpha})`;
  ctx.fillRect(0, 0, CANVAS_W, CANVAS_H);
}

export function matchSummary(match) {
  return `${TEAMS[0].short} ${match.score[0]}-${match.score[1]} ${TEAMS[1].short} · ${formatClock(match.clock)}`;
}
