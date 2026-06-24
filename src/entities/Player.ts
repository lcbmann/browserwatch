import { CANVAS_HEIGHT, CANVAS_WIDTH, DASH_DECAY_PER_FRAME, RESPAWN_SECONDS } from '../game/constants';
import type { Game } from '../game/Game';
import type { Actor, HeroDefinition, HeroRole, HeroShape, HeroType, Team, Vector2 } from '../game/types';
import { add, angleOf, length, normalize, scale, subtract, vec } from '../game/types';

let nextActorId = 1;

export class Player implements Actor {
  readonly id = nextActorId++;
  readonly team: Team = 'blue';
  readonly heroType: HeroType;
  readonly heroName: string;
  readonly role: HeroRole;
  readonly color: string;
  readonly accent: string;
  readonly shape: HeroShape;
  position: Vector2;
  velocity: Vector2 = vec();
  dashVelocity: Vector2 = vec();
  lastMove: Vector2 = vec(1, 0);
  aimAngle = 0;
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
  primaryCooldown = 0;
  abilityCooldown = 0;
  shiftCooldown = 0;
  damageReductionTimer = 0;
  damageReductionMultiplier = 1;
  slowTimer = 0;
  slowMultiplier = 1;
  burnTimer = 0;
  burnDamagePerSecond = 0;
  ultimateCharge = 35;
  eliminations = 0;
  deaths = 0;
  damageDone = 0;
  healingDone = 0;
  objectiveTime = 0;

  constructor(public readonly hero: HeroDefinition, spawn: Vector2) {
    this.heroType = hero.type;
    this.heroName = hero.name;
    this.role = hero.role;
    this.color = hero.color;
    this.accent = hero.accent;
    this.shape = hero.shape;
    this.radius = hero.radius;
    this.speed = hero.speed;
    this.maxHealth = hero.maxHealth;
    this.health = hero.maxHealth;
    this.maxAmmo = hero.magazineSize;
    this.ammo = hero.magazineSize;
    this.reloadDuration = hero.reloadSeconds;
    this.position = { ...spawn };
  }

  update(game: Game, dt: number): void {
    this.tickTimers(game, dt);

    if (!this.alive) {
      this.updateRespawn(game, dt);
      return;
    }

    const aim = normalize(subtract(game.input.mouse, this.position));
    this.aimAngle = angleOf(aim);

    const move = game.input.getMoveVector();
    if (length(move) > 0) {
      this.lastMove = move;
    }

    const speedMultiplier = this.slowTimer > 0 ? this.slowMultiplier : 1;
    this.velocity = add(scale(move, this.speed * speedMultiplier), this.dashVelocity);
    this.position = add(this.position, scale(this.velocity, dt));
    this.dashVelocity = scale(this.dashVelocity, Math.pow(DASH_DECAY_PER_FRAME, dt * 60));
    game.collision.keepActorInArena(this);
    game.collision.resolveActorWalls(this);

    if (game.input.consumeReload()) {
      this.startReload();
    }

    if (game.input.primaryHeld && this.primaryCooldown <= 0 && this.reloadTimer <= 0) {
      if (this.ammo <= 0) {
        this.startReload();
      } else {
        this.ammo -= 1;
        this.hero.primary(this, aim, game);
        this.primaryCooldown = this.hero.primaryCooldown;
      }
    }

    if (this.ammo <= 0 && this.reloadTimer <= 0) {
      this.startReload();
    }

    if (game.input.consumeUltimate() && this.ultimateCharge >= 100) {
      this.hero.ultimate(this, aim, game);
      this.ultimateCharge = 0;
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
    this.ultimateCharge = Math.min(100, this.ultimateCharge + dt * 3.5);

    if (this.burnTimer > 0) {
      this.burnTimer = Math.max(0, this.burnTimer - dt);
      game.damageActor(this, this.burnDamagePerSecond * dt);
    }
  }

  private updateRespawn(game: Game, dt: number): void {
    this.respawnTimer -= dt;

    if (this.respawnTimer <= 0) {
      this.alive = true;
      this.health = this.maxHealth;
      this.position = { ...game.map.playerSpawn };
      this.dashVelocity = vec();
      this.velocity = vec();
      this.ammo = this.maxAmmo;
      this.reloadTimer = 0;
      this.slowTimer = 0;
      this.burnTimer = 0;
      this.damageReductionTimer = 0;
      this.respawnTimer = RESPAWN_SECONDS;
      this.position.x = Math.min(Math.max(this.position.x, this.radius), CANVAS_WIDTH - this.radius);
      this.position.y = Math.min(Math.max(this.position.y, this.radius), CANVAS_HEIGHT - this.radius);
    }
  }

  private startReload(): void {
    if (this.ammo >= this.maxAmmo || this.reloadTimer > 0) {
      return;
    }

    this.reloadTimer = this.reloadDuration;
  }
}
