import {
  CANVAS_HEIGHT,
  CANVAS_WIDTH,
  DASH_DECAY_PER_FRAME,
  PLAYER_SPAWN,
  RESPAWN_SECONDS,
} from '../game/constants';
import type { Game } from '../game/Game';
import type { Actor, HeroDefinition, Team, Vector2 } from '../game/types';
import { add, angleOf, length, normalize, scale, subtract, vec } from '../game/types';

let nextActorId = 1;

export class Player implements Actor {
  readonly id = nextActorId++;
  readonly team: Team = 'blue';
  readonly heroName: string;
  position: Vector2 = { ...PLAYER_SPAWN };
  velocity: Vector2 = vec();
  dashVelocity: Vector2 = vec();
  lastMove: Vector2 = vec(1, 0);
  aimAngle = 0;
  radius: number;
  speed: number;
  health: number;
  maxHealth: number;
  alive = true;
  respawnTimer = 0;
  primaryCooldown = 0;
  abilityCooldown = 0;
  shiftCooldown = 0;
  damageReductionTimer = 0;
  damageReductionMultiplier = 1;

  constructor(public readonly hero: HeroDefinition) {
    this.heroName = hero.name;
    this.radius = hero.radius;
    this.speed = hero.speed;
    this.maxHealth = hero.maxHealth;
    this.health = hero.maxHealth;
  }

  update(game: Game, dt: number): void {
    this.tickTimers(dt);

    if (!this.alive) {
      this.updateRespawn(dt);
      return;
    }

    const aim = normalize(subtract(game.input.mouse, this.position));
    this.aimAngle = angleOf(aim);

    const move = game.input.getMoveVector();
    if (length(move) > 0) {
      this.lastMove = move;
    }

    this.velocity = add(scale(move, this.speed), this.dashVelocity);
    this.position = add(this.position, scale(this.velocity, dt));
    this.dashVelocity = scale(this.dashVelocity, Math.pow(DASH_DECAY_PER_FRAME, dt * 60));
    game.collision.keepActorInArena(this);
    game.collision.resolveActorWalls(this);

    if (game.input.primaryHeld && this.primaryCooldown <= 0) {
      this.hero.primary(this, aim, game);
      this.primaryCooldown = this.hero.primaryCooldown;
    }

    if (game.input.consumeAbility() && this.abilityCooldown <= 0) {
      this.hero.ability(this, aim, game);
      this.abilityCooldown = this.hero.abilityCooldown;
    }

    if (game.input.consumeShift() && this.shiftCooldown <= 0) {
      this.hero.shift(this, aim, game);
      this.shiftCooldown = this.hero.shiftCooldown;
    }
  }

  private tickTimers(dt: number): void {
    this.primaryCooldown = Math.max(0, this.primaryCooldown - dt);
    this.abilityCooldown = Math.max(0, this.abilityCooldown - dt);
    this.shiftCooldown = Math.max(0, this.shiftCooldown - dt);
    this.damageReductionTimer = Math.max(0, this.damageReductionTimer - dt);
  }

  private updateRespawn(dt: number): void {
    this.respawnTimer -= dt;

    if (this.respawnTimer <= 0) {
      this.alive = true;
      this.health = this.maxHealth;
      this.position = { ...PLAYER_SPAWN };
      this.dashVelocity = vec();
      this.velocity = vec();
      this.respawnTimer = RESPAWN_SECONDS;
      this.position.x = Math.min(Math.max(this.position.x, this.radius), CANVAS_WIDTH - this.radius);
      this.position.y = Math.min(Math.max(this.position.y, this.radius), CANVAS_HEIGHT - this.radius);
    }
  }
}
