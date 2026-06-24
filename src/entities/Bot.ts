import { BOT_SIGHT_RANGE, BOT_STOP_RANGE, DASH_DECAY_PER_FRAME, RESPAWN_SECONDS } from '../game/constants';
import type { Game } from '../game/Game';
import type { Actor, HeroDefinition, HeroRole, HeroShape, HeroType, Team, Vector2 } from '../game/types';
import { add, angleOf, distance, normalize, scale, subtract, vec } from '../game/types';

let nextBotId = 1000;

export class Bot implements Actor {
  readonly id = nextBotId++;
  readonly heroType: HeroType;
  readonly heroName: string;
  readonly role: HeroRole;
  readonly color: string;
  readonly accent: string;
  readonly shape: HeroShape;
  position: Vector2;
  velocity: Vector2 = vec();
  dashVelocity: Vector2 = vec();
  lastMove: Vector2;
  aimAngle: number;
  radius: number;
  speed: number;
  health: number;
  maxHealth: number;
  ammo: number;
  maxAmmo: number;
  reloadTimer = 0;
  reloadDuration: number;
  alive = true;
  respawnTimer = 0;
  primaryCooldown = Math.random() * 0.4;
  abilityCooldown = 1.5 + Math.random() * 3;
  shiftCooldown = 1 + Math.random() * 4;
  damageReductionTimer = 0;
  damageReductionMultiplier = 1;
  slowTimer = 0;
  slowMultiplier = 1;
  burnTimer = 0;
  burnDamagePerSecond = 0;
  ultimateCharge = 15 + Math.random() * 25;
  eliminations = 0;
  deaths = 0;
  damageDone = 0;
  healingDone = 0;
  objectiveTime = 0;

  constructor(
    readonly team: Team,
    public readonly hero: HeroDefinition,
    private readonly spawnIndex: number,
    spawn: Vector2,
  ) {
    this.heroType = hero.type;
    this.heroName = team === 'blue' ? `Ally ${hero.name}` : `Red ${hero.name}`;
    this.role = hero.role;
    this.color = team === 'blue' ? hero.color : redRoleColor(hero.role);
    this.accent = team === 'blue' ? hero.accent : '#ffd0cc';
    this.shape = hero.shape;
    this.radius = hero.radius;
    this.speed = hero.speed * 0.92;
    this.maxHealth = hero.maxHealth;
    this.health = hero.maxHealth;
    this.maxAmmo = hero.magazineSize;
    this.ammo = hero.magazineSize;
    this.reloadDuration = hero.reloadSeconds;
    this.position = { ...spawn };
    this.lastMove = team === 'blue' ? vec(1, 0) : vec(-1, 0);
    this.aimAngle = team === 'blue' ? 0 : Math.PI;
  }

  update(game: Game, dt: number): void {
    this.tickTimers(game, dt);

    if (!this.alive) {
      this.updateRespawn(game, dt);
      return;
    }

    const target = this.findTarget(game);
    const canSeeTarget =
      target !== null &&
      distance(this.position, target.position) <= BOT_SIGHT_RANGE &&
      game.collision.hasLineOfSight(this.position, target.position);
    const supportTarget = this.findDamagedAlly(game);
    const destination = supportTarget && this.role === 'Support' ? supportTarget.position : canSeeTarget && target ? target.position : game.controlPoint.position;
    const desired = normalize(subtract(destination, this.position));
    this.aimAngle = angleOf(canSeeTarget && target ? subtract(target.position, this.position) : desired);

    const shouldAdvance = !canSeeTarget || (target !== null && distance(this.position, target.position) > BOT_STOP_RANGE);
    const speedMultiplier = this.slowTimer > 0 ? this.slowMultiplier : 1;
    this.velocity = shouldAdvance ? scale(desired, this.speed * speedMultiplier) : vec();
    this.position = add(this.position, scale(add(this.velocity, this.dashVelocity), dt));
    this.dashVelocity = scale(this.dashVelocity, Math.pow(DASH_DECAY_PER_FRAME, dt * 60));
    if (distance(desired, vec()) > 0.01) {
      this.lastMove = desired;
    }

    game.collision.keepActorInArena(this);
    game.collision.resolveActorWalls(this);
    this.steerAwayFromAllies(game);

    if (supportTarget && this.role === 'Support' && this.abilityCooldown <= 0) {
      this.hero.ability(this, normalize(subtract(supportTarget.position, this.position)), game);
      this.abilityCooldown = this.hero.abilityCooldown;
    } else if (canSeeTarget && target && this.abilityCooldown <= 0 && distance(this.position, target.position) < 330) {
      this.hero.ability(this, normalize(subtract(target.position, this.position)), game);
      this.abilityCooldown = this.hero.abilityCooldown + Math.random() * 2;
    }

    if (this.health / this.maxHealth < 0.45 && this.shiftCooldown <= 0 && target) {
      this.hero.shift(this, normalize(subtract(target.position, this.position)), game);
      this.shiftCooldown = this.hero.shiftCooldown;
    }

    if (canSeeTarget && target && this.ultimateCharge >= 100) {
      this.hero.ultimate(this, normalize(subtract(target.position, this.position)), game);
      this.ultimateCharge = 0;
    }

    if (canSeeTarget && target && this.primaryCooldown <= 0 && this.reloadTimer <= 0) {
      if (this.ammo <= 0) {
        this.startReload();
      } else {
        this.ammo -= 1;
        this.hero.primary(this, normalize(subtract(target.position, this.position)), game);
        this.primaryCooldown = this.hero.primaryCooldown + Math.random() * 0.16;
      }
    }

    if (this.ammo <= 0 && this.reloadTimer <= 0) {
      this.startReload();
    }
  }

  private tickTimers(game: Game, dt: number): void {
    const wasReloading = this.reloadTimer > 0;
    this.primaryCooldown = Math.max(0, this.primaryCooldown - dt);
    this.abilityCooldown = Math.max(0, this.abilityCooldown - dt);
    this.shiftCooldown = Math.max(0, this.shiftCooldown - dt);
    this.reloadTimer = Math.max(0, this.reloadTimer - dt);
    if (wasReloading && this.reloadTimer === 0) {
      this.ammo = this.maxAmmo;
    }

    this.damageReductionTimer = Math.max(0, this.damageReductionTimer - dt);
    this.slowTimer = Math.max(0, this.slowTimer - dt);
    this.ultimateCharge = Math.min(100, this.ultimateCharge + dt * 3);

    if (this.burnTimer > 0) {
      this.burnTimer = Math.max(0, this.burnTimer - dt);
      game.damageActor(this, this.burnDamagePerSecond * dt);
    }
  }

  private findTarget(game: Game): Actor | null {
    let best: Actor | null = null;
    let bestDistance = Number.POSITIVE_INFINITY;

    for (const actor of game.actors) {
      if (!actor.alive || actor.team === this.team) {
        continue;
      }

      const currentDistance = distance(this.position, actor.position);
      if (currentDistance < bestDistance) {
        best = actor;
        bestDistance = currentDistance;
      }
    }

    return best;
  }

  private findDamagedAlly(game: Game): Actor | null {
    let best: Actor | null = null;
    let lowestHealth = 0.72;

    for (const actor of game.actors) {
      if (!actor.alive || actor.team !== this.team || actor.id === this.id) {
        continue;
      }

      const healthPercent = actor.health / actor.maxHealth;
      if (healthPercent < lowestHealth && distance(this.position, actor.position) < 380) {
        best = actor;
        lowestHealth = healthPercent;
      }
    }

    return best;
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

  private updateRespawn(game: Game, dt: number): void {
    this.respawnTimer -= dt;

    if (this.respawnTimer <= 0) {
      this.alive = true;
      this.health = this.maxHealth;
      const spawns = this.team === 'blue' ? game.map.blueSpawns : game.map.redSpawns;
      this.position = { ...spawns[this.spawnIndex % spawns.length] };
      this.velocity = vec();
      this.dashVelocity = vec();
      this.ammo = this.maxAmmo;
      this.reloadTimer = 0;
      this.slowTimer = 0;
      this.burnTimer = 0;
      this.damageReductionTimer = 0;
      this.respawnTimer = RESPAWN_SECONDS;
    }
  }

  private startReload(): void {
    if (this.ammo >= this.maxAmmo || this.reloadTimer > 0) {
      return;
    }

    this.reloadTimer = this.reloadDuration;
  }
}

function redRoleColor(role: HeroRole): string {
  if (role === 'Tank') return '#d94b46';
  if (role === 'Support') return '#ff8f72';
  if (role === 'Control') return '#e768ff';
  if (role === 'Flank') return '#ff7b91';
  return '#ff5d57';
}
