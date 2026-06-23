import type { Game } from './Game';

export type Team = 'blue' | 'red';
export type HeroType = 'ranger' | 'bulwark' | 'medic';
export type ControlOwner = Team | 'neutral';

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

export interface Actor {
  id: number;
  team: Team;
  heroName: string;
  position: Vector2;
  velocity: Vector2;
  dashVelocity: Vector2;
  lastMove: Vector2;
  aimAngle: number;
  radius: number;
  speed: number;
  health: number;
  maxHealth: number;
  alive: boolean;
  respawnTimer: number;
  primaryCooldown: number;
  abilityCooldown: number;
  shiftCooldown: number;
  damageReductionTimer: number;
  damageReductionMultiplier: number;
}

export interface HeroDefinition {
  type: HeroType;
  name: string;
  maxHealth: number;
  speed: number;
  radius: number;
  primaryCooldown: number;
  abilityCooldown: number;
  shiftCooldown: number;
  abilityLabel: string;
  shiftLabel: string;
  primary: (actor: Actor, aim: Vector2, game: Game) => void;
  ability: (actor: Actor, aim: Vector2, game: Game) => void;
  shift: (actor: Actor, aim: Vector2, game: Game) => void;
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
