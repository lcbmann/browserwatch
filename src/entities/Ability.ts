import type { Game } from '../game/Game';
import type { Rect, Team, Vector2 } from '../game/types';
import { add, scale } from '../game/types';

export interface AbilityEffect {
  alive: boolean;
  update: (game: Game, dt: number) => void;
}

export class GrenadeEffect implements AbilityEffect {
  alive = true;
  readonly team: Team;
  position: Vector2;
  velocity: Vector2;
  radius = 7;
  timer: number;
  damage: number;
  explosionRadius: number;

  constructor(options: {
    team: Team;
    position: Vector2;
    velocity: Vector2;
    timer: number;
    damage: number;
    explosionRadius: number;
  }) {
    this.team = options.team;
    this.position = { ...options.position };
    this.velocity = { ...options.velocity };
    this.timer = options.timer;
    this.damage = options.damage;
    this.explosionRadius = options.explosionRadius;
  }

  update(game: Game, dt: number): void {
    this.position = add(this.position, scale(this.velocity, dt));
    this.timer -= dt;

    if (game.collision.circleTouchesAnyWall(this.position, this.radius)) {
      this.velocity = scale(this.velocity, -0.25);
    }

    if (this.timer <= 0) {
      this.alive = false;
      game.damageInRadius(this.team, this.position, this.explosionRadius, this.damage);
      game.addEffect(new ExplosionEffect(this.position, this.explosionRadius, 0.34, 'rgba(255, 179, 71, 0.45)'));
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
