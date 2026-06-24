export const CANVAS_WIDTH = 1280;
export const CANVAS_HEIGHT = 720;

export const TEAM_BLUE = '#3da5ff';
export const TEAM_RED = '#ff5d57';
export const TEAM_BLUE_DARK = '#1a5f91';
export const TEAM_RED_DARK = '#8c2d2a';

export const PLAYER_SPAWN = { x: 180, y: CANVAS_HEIGHT / 2 };
export const RED_SPAWNS = [
  { x: 1080, y: 260 },
  { x: 1110, y: 360 },
  { x: 1080, y: 460 },
];

export const CONTROL_POINT = {
  x: CANVAS_WIDTH / 2,
  y: CANVAS_HEIGHT / 2,
  radius: 92,
};

export const CONTROL_SCORE_PER_SECOND = 8;
export const WIN_SCORE = 100;
export const RESPAWN_SECONDS = 2.8;
export const BLUE_BOT_COUNT = 4;
export const RED_BOT_COUNT = 5;
export const ULTIMATE_DAMAGE_CHARGE_FACTOR = 0.34;
export const ULTIMATE_HEAL_CHARGE_FACTOR = 0.24;
export const KILL_FEED_SECONDS = 5;

export const BOT_SIGHT_RANGE = 620;
export const BOT_STOP_RANGE = 280;
export const BOT_FIRE_COOLDOWN = 0.72;
export const BOT_DAMAGE = 13;
export const BOT_PROJECTILE_SPEED = 560;

export const WALLS = [
  { x: 355, y: 130, width: 150, height: 38 },
  { x: 360, y: 552, width: 165, height: 38 },
  { x: 765, y: 130, width: 150, height: 38 },
  { x: 755, y: 552, width: 165, height: 38 },
  { x: 585, y: 214, width: 38, height: 128 },
  { x: 657, y: 378, width: 38, height: 128 },
  { x: 170, y: 235, width: 80, height: 250 },
  { x: 1030, y: 235, width: 80, height: 250 },
];

export const PROJECTILE_RADIUS = 5;
export const PELLET_RADIUS = 3.5;
export const DASH_DECAY_PER_FRAME = 0.88;
export const DAMAGE_REDUCTION_SECONDS = 1.8;
export const BURN_TICK_SECONDS = 0.2;
