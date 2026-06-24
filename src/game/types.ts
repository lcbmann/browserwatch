import type { Game } from './Game';

export type Team = 'blue' | 'red';
export type HeroType = 'ranger' | 'bulwark' | 'medic' | 'striker' | 'warden' | 'shade';
export type ControlOwner = Team | 'neutral';
export type HeroRole = 'Damage' | 'Tank' | 'Support' | 'Control' | 'Flank';
export type HeroShape = 'circle' | 'shield' | 'cross' | 'triangle' | 'hex' | 'diamond';
export type MapId = 'crossfire' | 'warehouse' | 'gardens';

export interface Vector2 {
  x: number;
  y: number;
}

export interface Rect {
  x: number;
  y: number;
  width: number;
  height: number;
}

export interface ArenaMap {
  id: MapId;
  name: string;
  description: string;
  floor: string;
  grid: string;
  wallFill: string;
  wallStroke: string;
  accent: string;
  playerSpawn: Vector2;
  blueSpawns: Vector2[];
  redSpawns: Vector2[];
  controlPoint: {
    x: number;
    y: number;
    radius: number;
  };
  walls: Rect[];
  cover: Rect[];
}

export interface Actor {
  id: number;
  team: Team;
  heroType: HeroType;
  heroName: string;
  role: HeroRole;
  color: string;
  accent: string;
  shape: HeroShape;
  position: Vector2;
  velocity: Vector2;
  dashVelocity: Vector2;
  lastMove: Vector2;
  aimAngle: number;
  radius: number;
  speed: number;
  health: number;
  maxHealth: number;
  ammo: number;
  maxAmmo: number;
  reloadTimer: number;
  reloadDuration: number;
  alive: boolean;
  respawnTimer: number;
  primaryCooldown: number;
  abilityCooldown: number;
  shiftCooldown: number;
  damageReductionTimer: number;
  damageReductionMultiplier: number;
  slowTimer: number;
  slowMultiplier: number;
  burnTimer: number;
  burnDamagePerSecond: number;
  ultimateCharge: number;
  eliminations: number;
  deaths: number;
  damageDone: number;
  healingDone: number;
  objectiveTime: number;
}

export interface HeroDefinition {
  type: HeroType;
  name: string;
  role: HeroRole;
  tagline: string;
  primaryLabel: string;
  maxHealth: number;
  speed: number;
  radius: number;
  color: string;
  accent: string;
  shape: HeroShape;
  magazineSize: number;
  reloadSeconds: number;
  primaryCooldown: number;
  abilityCooldown: number;
  shiftCooldown: number;
  abilityLabel: string;
  shiftLabel: string;
  ultimateLabel: string;
  primary: (actor: Actor, aim: Vector2, game: Game) => void;
  ability: (actor: Actor, aim: Vector2, game: Game) => void;
  shift: (actor: Actor, aim: Vector2, game: Game) => void;
  ultimate: (actor: Actor, aim: Vector2, game: Game) => void;
}

export const vec = (x = 0, y = 0): Vector2 => ({ x, y });

export const add = (a: Vector2, b: Vector2): Vector2 => ({ x: a.x + b.x, y: a.y + b.y });

export const subtract = (a: Vector2, b: Vector2): Vector2 => ({ x: a.x - b.x, y: a.y - b.y });

export const scale = (value: Vector2, amount: number): Vector2 => ({
  x: value.x * amount,
  y: value.y * amount,
});

export const length = (value: Vector2): number => Math.hypot(value.x, value.y);

export const normalize = (value: Vector2): Vector2 => {
  const currentLength = length(value);
  if (currentLength <= 0.0001) {
    return vec();
  }

  return { x: value.x / currentLength, y: value.y / currentLength };
};

export const distance = (a: Vector2, b: Vector2): number => length(subtract(a, b));

export const fromAngle = (angle: number): Vector2 => ({ x: Math.cos(angle), y: Math.sin(angle) });

export const angleOf = (value: Vector2): number => Math.atan2(value.y, value.x);

export const clamp = (value: number, min: number, max: number): number => Math.max(min, Math.min(max, value));
