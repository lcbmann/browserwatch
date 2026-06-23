import {
  BOT_DAMAGE,
  BOT_FIRE_COOLDOWN,
  BOT_PROJECTILE_SPEED,
  BOT_SIGHT_RANGE,
  BOT_STOP_RANGE,
  DASH_DECAY_PER_FRAME,
  PROJECTILE_RADIUS,
  RED_SPAWNS,
  RESPAWN_SECONDS,
  TEAM_RED,
} from '../game/constants';
import type { Game } from '../game/Game';
import type { Actor, Team, Vector2 } from '../game/types';
import { add, angleOf, distance, normalize, scale, subtract, vec } from '../game/types';
import { Projectile } from './Projectile';

let nextBotId = 1000;

export class Bot implements Actor {
  readonly id = nextBotId++;
  readonly team: Team = 'red';
  readonly heroName = 'Red Bot';
  position: Vector2;
  velocity: Vector2 = vec();
  dashVelocity: Vector2 = vec();
  lastMove: Vector2 = vec(-1, 0);
  aimAngle = Math.PI;
  radius = 18;
  speed = 185;
  health = 125;
  maxHealth = 125;
  alive = true;
  respawnTimer = 0;
  primaryCooldown = Math.random() * BOT_FIRE_COOLDOWN;
  abilityCooldown = 0;
  shiftCooldown = 0;
  damageReductionTimer = 0;
  damageReductionMultiplier = 1;
  private readonly spawnIndex: number;

  constructor(spawnIndex: number) {
    this.spawnIndex = spawnIndex;
    this.position = { ...RED_SPAWNS[spawnIndex] };
  }

  update(game: Game, dt: number): void {
    this.primaryCooldown = Math.max(0, this.primaryCooldown - dt);

    if (!this.alive) {
      this.updateRespawn(dt);
      return;
    }

    const player = game.player;
    const canSeePlayer =
      player.alive &&
      distance(this.position, player.position) <= BOT_SIGHT_RANGE &&
      game.collision.hasLineOfSight(this.position, player.position);

    const target = canSeePlayer ? player.position : game.controlPoint.position;
    const toTarget = subtract(target, this.position);
    const desired = normalize(toTarget);
    this.aimAngle = angleOf(desired);

    const shouldAdvance = !canSeePlayer || distance(this.position, player.position) > BOT_STOP_RANGE;
    this.velocity = shouldAdvance ? scale(desired, this.speed) : vec();
    this.position = add(this.position, scale(this.velocity, dt));
    this.dashVelocity = scale(this.dashVelocity, Math.pow(DASH_DECAY_PER_FRAME, dt * 60));
    this.lastMove = desired;
    game.collision.keepActorInArena(this);
    game.collision.resolveActorWalls(this);

    this.steerAwayFromAllies(game);

    if (canSeePlayer && this.primaryCooldown <= 0) {
      this.fireAtPlayer(game, normalize(subtract(player.position, this.position)));
      this.primaryCooldown = BOT_FIRE_COOLDOWN + Math.random() * 0.28;
    }
  }

  private steerAwayFromAllies(game: Game): void {
    for (const actor of game.actors) {
      if (actor.id === this.id || actor.team !== this.team || !actor.alive) {
        continue;
      }

      const gap = distance(this.position, actor.position);
      const minGap = this.radius + actor.radius + 8;
      if (gap > 0 && gap < minGap) {
        const push = scale(normalize(subtract(this.position, actor.position)), (minGap - gap) * 0.45);
        this.position = add(this.position, push);
      }
    }
  }

  private fireAtPlayer(game: Game, aim: Vector2): void {
    game.addProjectile(
      new Projectile({
        ownerId: this.id,
        team: this.team,
        position: add(this.position, scale(aim, this.radius + 8)),
        velocity: scale(aim, BOT_PROJECTILE_SPEED),
        radius: PROJECTILE_RADIUS,
        damage: BOT_DAMAGE,
        range: BOT_SIGHT_RANGE,
        color: TEAM_RED,
      }),
    );
  }

  private updateRespawn(dt: number): void {
    this.respawnTimer -= dt;

    if (this.respawnTimer <= 0) {
      this.alive = true;
      this.health = this.maxHealth;
      this.position = { ...RED_SPAWNS[this.spawnIndex] };
      this.velocity = vec();
      this.respawnTimer = RESPAWN_SECONDS;
    }
  }
}
