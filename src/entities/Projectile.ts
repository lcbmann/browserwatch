import type { Team, Vector2 } from '../game/types';
import { add, scale } from '../game/types';

let nextProjectileId = 1;

export class Projectile {
  readonly id = nextProjectileId++;
  readonly ownerId: number;
  readonly team: Team;
  position: Vector2;
  velocity: Vector2;
  radius: number;
  damage: number;
  range: number;
  distanceTraveled = 0;
  alive = true;
  color: string;

  constructor(options: {
    ownerId: number;
    team: Team;
    position: Vector2;
    velocity: Vector2;
    radius: number;
    damage: number;
    range: number;
    color: string;
  }) {
    this.ownerId = options.ownerId;
    this.team = options.team;
    this.position = { ...options.position };
    this.velocity = { ...options.velocity };
    this.radius = options.radius;
    this.damage = options.damage;
    this.range = options.range;
    this.color = options.color;
  }

  update(dt: number): void {
    const movement = scale(this.velocity, dt);
    this.position = add(this.position, movement);
    this.distanceTraveled += Math.hypot(movement.x, movement.y);

    if (this.distanceTraveled >= this.range) {
      this.alive = false;
    }
  }
}
