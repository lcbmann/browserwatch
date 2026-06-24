import type { Game } from '../game/Game';
import type { Rect, Team, Vector2 } from '../game/types';
import { add, distance, scale } from '../game/types';

export interface AbilityEffect {
  alive: boolean;
  update: (game: Game, dt: number) => void;
}

export class GrenadeEffect implements AbilityEffect {
  alive = true;
  readonly team: Team;
  readonly ownerId?: number;
  position: Vector2;
  velocity: Vector2;
  radius = 7;
  timer: number;
  damage: number;
  explosionRadius: number;
  color: string;

  constructor(options: {
    team: Team;
    ownerId?: number;
    position: Vector2;
    velocity: Vector2;
    timer: number;
    damage: number;
    explosionRadius: number;
    color?: string;
  }) {
    this.team = options.team;
    this.ownerId = options.ownerId;
    this.position = { ...options.position };
    this.velocity = { ...options.velocity };
    this.timer = options.timer;
    this.damage = options.damage;
    this.explosionRadius = options.explosionRadius;
    this.color = options.color ?? 'rgba(255, 179, 71, 0.45)';
  }

  update(game: Game, dt: number): void {
    this.position = add(this.position, scale(this.velocity, dt));
    this.timer -= dt;

    if (game.collision.circleTouchesAnyWall(this.position, this.radius)) {
      this.velocity = scale(this.velocity, -0.25);
    }

    if (this.timer <= 0) {
      this.alive = false;
      game.damageInRadius(this.team, this.position, this.explosionRadius, this.damage, this.ownerId);
      game.addEffect(new ExplosionEffect(this.position, this.explosionRadius, 0.34, this.color));
    }
  }
}

export class ExplosionEffect implements AbilityEffect {
  alive = true;
  readonly position: Vector2;
  readonly radius: number;
  readonly startDuration: number;
  readonly color: string;
  remaining: number;

  constructor(position: Vector2, radius: number, duration: number, color: string) {
    this.position = { ...position };
    this.radius = radius;
    this.startDuration = duration;
    this.remaining = duration;
    this.color = color;
  }

  update(_game: Game, dt: number): void {
    this.remaining -= dt;
    this.alive = this.remaining > 0;
  }
}

export class BeamEffect implements AbilityEffect {
  alive = true;
  readonly from: Vector2;
  readonly to: Vector2;
  readonly color: string;
  readonly width: number;
  readonly startDuration: number;
  remaining: number;

  constructor(from: Vector2, to: Vector2, duration: number, color: string, width: number) {
    this.from = { ...from };
    this.to = { ...to };
    this.remaining = duration;
    this.startDuration = duration;
    this.color = color;
    this.width = width;
  }

  update(_game: Game, dt: number): void {
    this.remaining -= dt;
    this.alive = this.remaining > 0;
  }
}

export class FieldEffect implements AbilityEffect {
  alive = true;
  readonly team: Team;
  readonly ownerId?: number;
  readonly position: Vector2;
  readonly radius: number;
  readonly color: string;
  readonly startDuration: number;
  readonly damagePerSecond: number;
  readonly healPerSecond: number;
  readonly slowMultiplier: number;
  remaining: number;

  constructor(options: {
    team: Team;
    ownerId?: number;
    position: Vector2;
    radius: number;
    duration: number;
    color: string;
    damagePerSecond?: number;
    healPerSecond?: number;
    slowMultiplier?: number;
  }) {
    this.team = options.team;
    this.ownerId = options.ownerId;
    this.position = { ...options.position };
    this.radius = options.radius;
    this.startDuration = options.duration;
    this.remaining = options.duration;
    this.color = options.color;
    this.damagePerSecond = options.damagePerSecond ?? 0;
    this.healPerSecond = options.healPerSecond ?? 0;
    this.slowMultiplier = options.slowMultiplier ?? 1;
  }

  update(game: Game, dt: number): void {
    this.remaining -= dt;
    this.alive = this.remaining > 0;

    for (const actor of game.actors) {
      if (!actor.alive || distance(actor.position, this.position) > this.radius + actor.radius) {
        continue;
      }

      if (actor.team === this.team && this.healPerSecond > 0) {
        game.healActor(actor, this.healPerSecond * dt, this.ownerId);
      }

      if (actor.team !== this.team) {
        if (this.damagePerSecond > 0) {
          game.damageActor(actor, this.damagePerSecond * dt, this.ownerId);
        }

        if (this.slowMultiplier < 1) {
          actor.slowTimer = 0.16;
          actor.slowMultiplier = this.slowMultiplier;
        }
      }
    }
  }
}

export class ShieldWallEffect implements AbilityEffect {
  alive = true;
  readonly team: Team;
  readonly rect: Rect;
  readonly startDuration: number;
  remaining: number;

  constructor(team: Team, rect: Rect, duration: number) {
    this.team = team;
    this.rect = rect;
    this.startDuration = duration;
    this.remaining = duration;
  }

  update(_game: Game, dt: number): void {
    this.remaining -= dt;
    this.alive = this.remaining > 0;
  }
}
