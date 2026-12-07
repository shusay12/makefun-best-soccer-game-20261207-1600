// config.js — every fixed number for Tidebreakers vs Ember Rovers.
// One place for pitch size, teams, match rules and physics tuning.

export const CANVAS_W = 1280;
export const CANVAS_H = 720;

// The pitch rectangle inside the canvas; the stands sit above and below it.
export const PITCH = {
  left: 90,
  top: 118,
  right: 1190,
  bottom: 602,
};
export const GOAL_MOUTH = 150; // goal mouth height, in pitch units
export const GOAL_DEPTH = 26;

export const MATCH_SECONDS = 180; // a 3-minute match
export const WIN_GOALS = 3; // or first to 3 ends it early

export const TEAMS = [
  {
    id: 0,
    name: 'Tidebreakers',
    short: 'TID',
    kit: '#0fa3a3',
    trim: '#e8f6f3',
    attackDir: 1, // attacks the right-hand goal
    home: true,
  },
  {
    id: 1,
    name: 'Ember Rovers',
    short: 'EMB',
    kit: '#e8a13a',
    trim: '#2b1d08',
    attackDir: -1, // attacks the left-hand goal
    home: false,
  },
];

export const PLAYER = {
  radius: 13,
  walkSpeed: 168,
  sprintSpeed: 238,
  accel: 1500,
  drag: 0.86,
  staminaMax: 100,
  sprintDrain: 26, // per second while sprinting
  staminaRegen: 13, // per second while not sprinting
  tiredBelow: 28, // under this, top speed falls off
};

export const BALL = {
  radius: 9,
  friction: 0.62, // per second of velocity kept
  maxSpeed: 760,
  passSpeed: 430,
  shotSpeed: 640,
  dribbleGap: 20,
};

export const AI = {
  pressRadius: 240, // nearest defender chases inside this
  supportSpread: 150, // how far teammates spread from their spot
  keeperRush: 46, // how far the keeper comes off the line
  passLead: 0.35, // seconds the passer leads a moving target
};
