// state.js — the match object: scores, clock, phases, and the kick-off reset.
// Phases: 'title' -> 'play' -> 'goal' (brief celebration) -> 'play' ... -> 'fulltime'.

import { MATCH_SECONDS, PITCH, TEAMS, WIN_GOALS } from './config.js';

export function createMatch() {
  return {
    phase: 'title',
    score: [0, 0],
    clock: MATCH_SECONDS,
    elapsed: 0,
    phaseTimer: 0,
    lastScorer: -1,
    goalScorerName: '',
    winner: -1,
    isDraw: false,
    crowdExcitement: 0.25,
    message: '',
    messageTimer: 0,
    kickoffTeam: 0,
  };
}

// Put every player and the ball back for a kick-off. `scoredAgainst` is the
// team that just conceded (they restart with the ball), or -1 for the opener.
export function resetForKickoff(match, players, ball, scoredAgainst) {
  match.kickoffTeam = scoredAgainst >= 0 ? scoredAgainst : match.kickoffTeam;
  const cx = (PITCH.left + PITCH.right) / 2;
  const cy = (PITCH.top + PITCH.bottom) / 2;
  ball.x = cx;
  ball.y = cy;
  ball.z = 0;
  ball.vx = 0;
  ball.vy = 0;
  ball.vz = 0;
  ball.owner = null;
  ball.lastTouch = -1;

  for (const p of players) {
    const team = TEAMS[p.team];
    const dir = team.attackDir;
    // Formation: keeper, two defenders, two attackers, mirrored per side.
    const spots = formationSpots(p.role, p.team);
    p.x = spots.x;
    p.y = spots.y;
    p.vx = 0;
    p.vy = 0;
    p.stamina = 100;
    p.hasBall = false;
    p.facing = dir;
    p.cooldown = 0;
  }
  // The kick-off team's centre forward starts on the ball.
  const taker = players.find((p) => p.team === match.kickoffTeam && p.role === 'forward');
  if (taker) {
    taker.x = cx - TEAMS[match.kickoffTeam].attackDir * 26;
    taker.y = cy;
    taker.hasBall = true;
    ball.owner = taker;
  }
  match.phase = 'play';
  match.phaseTimer = 0;
}

// Home spots for each role; index 0 is the keeper, 1-2 defenders, 3-4 forwards.
function formationSpots(role, team) {
  const dir = TEAMS[team].attackDir;
  const L = PITCH.left;
  const R = PITCH.right;
  const T = PITCH.top;
  const B = PITCH.bottom;
  const midY = (T + B) / 2;
  const span = B - T;
  const anchor = dir === 1 ? L : R; // own goal side
  const fwd = dir === 1 ? 1 : -1;
  switch (role) {
    case 'keeper':
      return { x: anchor + fwd * 34, y: midY };
    case 'defender':
      return { x: anchor + fwd * 210, y: midY - span * 0.22 };
    case 'defender2':
      return { x: anchor + fwd * 210, y: midY + span * 0.22 };
    case 'forward':
      return { x: anchor + fwd * 430, y: midY - span * 0.12 };
    case 'forward2':
      return { x: anchor + fwd * 430, y: midY + span * 0.12 };
    default:
      return { x: anchor + fwd * 300, y: midY };
  }
}

export function awardGoal(match, scoringTeam, scorerName) {
  match.score[scoringTeam] += 1;
  match.lastScorer = scoringTeam;
  match.goalScorerName = scorerName;
  match.phase = 'goal';
  match.phaseTimer = 0;
  match.crowdExcitement = 1;
  match.message = '';
  if (match.score[scoringTeam] >= WIN_GOALS) {
    match.winner = scoringTeam;
  }
}

export function endMatch(match) {
  match.phase = 'fulltime';
  match.phaseTimer = 0;
  if (match.score[0] === match.score[1]) {
    match.winner = -1;
    match.isDraw = true;
  } else {
    match.winner = match.score[0] > match.score[1] ? 0 : 1;
    match.isDraw = false;
  }
  match.crowdExcitement = 0.8;
}

// Tick the clock down during play; returns true on the whistle.
export function tickClock(match, dt) {
  if (match.phase !== 'play') return false;
  match.clock -= dt;
  match.elapsed += dt;
  if (match.clock <= 0) {
    match.clock = 0;
    endMatch(match);
    return true;
  }
  return false;
}

export function formatClock(seconds) {
  const s = Math.max(0, Math.ceil(seconds));
  const m = Math.floor(s / 60);
  const r = s % 60;
  return `${m}:${String(r).padStart(2, '0')}`;
}

export function showMessage(match, text, seconds = 2.2) {
  match.message = text;
  match.messageTimer = seconds;
}
