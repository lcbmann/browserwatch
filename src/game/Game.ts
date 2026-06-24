import { createHero } from '../heroes';
import { AbilityEffect, ShieldWallEffect } from '../entities/Ability';
import { Bot } from '../entities/Bot';
import { ControlPoint } from '../entities/ControlPoint';
import { Player } from '../entities/Player';
import { Projectile } from '../entities/Projectile';
import { Wall } from '../entities/Wall';
import { CollisionSystem } from '../systems/CollisionSystem';
import { CombatSystem } from '../systems/CombatSystem';
import { ObjectiveSystem } from '../systems/ObjectiveSystem';
import { Input } from './Input';
import { Renderer } from './Renderer';
import {
  BLUE_BOT_COUNT,
  KILL_FEED_SECONDS,
  RED_BOT_COUNT,
  ULTIMATE_DAMAGE_CHARGE_FACTOR,
  ULTIMATE_HEAL_CHARGE_FACTOR,
  WIN_SCORE,
} from './constants';
import { getArenaMap } from './maps';
import type { Actor, ArenaMap, HeroType, MapId, Team, Vector2 } from './types';
import { distance } from './types';

export interface KillFeedEvent {
  text: string;
  team: Team;
  time: number;
}

export class Game {
  readonly input: Input;
  readonly renderer: Renderer;
  readonly collision: CollisionSystem;
  readonly combat = new CombatSystem();
  readonly objective = new ObjectiveSystem();
  readonly map: ArenaMap;
  readonly walls: Wall[];
  readonly controlPoint: ControlPoint;
  readonly player: Player;
  readonly bots: Bot[];
  readonly projectiles: Projectile[] = [];
  readonly effects: AbilityEffect[] = [];
  readonly killFeed: KillFeedEvent[] = [];
  winner: Team | null = null;
  overtime = false;
  matchTime = 0;
  private frameId = 0;
  private lastTime = 0;

  constructor(canvas: HTMLCanvasElement, heroType: HeroType, mapId: MapId) {
    this.input = new Input(canvas);
    this.renderer = new Renderer(canvas);
    this.map = getArenaMap(mapId);
    this.walls = [...this.map.walls, ...this.map.cover].map((wall) => new Wall(wall));
    this.controlPoint = new ControlPoint(this.map.controlPoint);
    this.collision = new CollisionSystem(this);
    this.player = new Player(createHero(heroType), this.map.playerSpawn);
    const blueHeroes: HeroType[] = ['bulwark', 'medic', 'ranger', 'warden'];
    const redHeroes: HeroType[] = ['striker', 'bulwark', 'medic', 'warden', 'shade'];
    const blueBots = Array.from(
      { length: BLUE_BOT_COUNT },
      (_, index) => new Bot('blue', createHero(blueHeroes[index % blueHeroes.length]), index, this.map.blueSpawns[index % this.map.blueSpawns.length]),
    );
    const redBots = Array.from(
      { length: RED_BOT_COUNT },
      (_, index) => new Bot('red', createHero(redHeroes[index % redHeroes.length]), index, this.map.redSpawns[index % this.map.redSpawns.length]),
    );
    this.bots = [...blueBots, ...redBots];
  }

  get actors(): Actor[] {
    return [this.player, ...this.bots];
  }

  start(): void {
    this.lastTime = performance.now();
    this.frameId = window.requestAnimationFrame(this.loop);
  }

  stop(): void {
    window.cancelAnimationFrame(this.frameId);
    this.input.destroy();
  }

  addProjectile(projectile: Projectile): void {
    this.projectiles.push(projectile);
  }

  addEffect(effect: AbilityEffect): void {
    this.effects.push(effect);
  }

  findActorById(id: number | undefined): Actor | undefined {
    return id === undefined ? undefined : this.actors.find((actor) => actor.id === id);
  }

  damageActor(target: Actor, amount: number, sourceId?: number): void {
    const source = this.findActorById(sourceId);
    const killed = this.combat.damage(target, amount);

    if (source && source.team !== target.team) {
      source.damageDone += amount;
      source.ultimateCharge = Math.min(100, source.ultimateCharge + amount * ULTIMATE_DAMAGE_CHARGE_FACTOR);
    }

    if (killed) {
      if (source && source.team !== target.team) {
        source.eliminations += 1;
        source.ultimateCharge = Math.min(100, source.ultimateCharge + 18);
        this.pushKillFeed(`${source.heroName} eliminated ${target.heroName}`, source.team);
      } else {
        this.pushKillFeed(`${target.heroName} was eliminated`, target.team === 'blue' ? 'red' : 'blue');
      }
    }
  }

  healActor(target: Actor, amount: number, sourceId?: number): void {
    const healed = this.combat.heal(target, amount);
    const source = this.findActorById(sourceId);

    if (source && healed > 0) {
      source.healingDone += healed;
      source.ultimateCharge = Math.min(100, source.ultimateCharge + healed * ULTIMATE_HEAL_CHARGE_FACTOR);
    }
  }

  damageInRadius(sourceTeam: Team, position: Vector2, radius: number, damage: number, sourceId?: number): void {
    for (const actor of this.actors) {
      if (actor.team === sourceTeam || !actor.alive) {
        continue;
      }

      if (distance(actor.position, position) <= radius + actor.radius) {
        this.damageActor(actor, damage, sourceId);
      }
    }
  }

  healInRadius(team: Team, position: Vector2, radius: number, amount: number, sourceId?: number): void {
    for (const actor of this.actors) {
      if (actor.team !== team || !actor.alive) {
        continue;
      }

      if (distance(actor.position, position) <= radius + actor.radius) {
        this.healActor(actor, amount, sourceId);
      }
    }
  }

  private readonly loop = (time: number): void => {
    const dt = Math.min((time - this.lastTime) / 1000, 0.05);
    this.lastTime = time;

    this.update(dt);
    this.renderer.render(this);

    this.frameId = window.requestAnimationFrame(this.loop);
  };

  private update(dt: number): void {
    if (this.winner) {
      return;
    }

    this.matchTime += dt;
    this.player.update(this, dt);
    for (const bot of this.bots) {
      bot.update(this, dt);
    }

    for (const effect of this.effects) {
      effect.update(this, dt);
    }

    for (const projectile of this.projectiles) {
      projectile.update(dt);
    }

    this.resolveProjectileHits();
    this.objective.update(this.controlPoint, this.actors, dt);
    this.updateKillFeed(dt);
    this.removeDeadTransientState();
    this.updateWinner();
  }

  private resolveProjectileHits(): void {
    for (const projectile of this.projectiles) {
      if (!projectile.alive) {
        continue;
      }

      if (this.collision.circleTouchesAnyWall(projectile.position, projectile.radius)) {
        projectile.alive = false;
        continue;
      }

      const shield = this.effects.find(
        (effect) =>
          effect instanceof ShieldWallEffect &&
          this.collision.circleRectOverlap(projectile.position, projectile.radius, effect.rect),
      );
      if (shield) {
        projectile.alive = false;
        continue;
      }

      for (const actor of this.actors) {
        if (!actor.alive || actor.team === projectile.team || actor.id === projectile.ownerId) {
          continue;
        }

        if (distance(actor.position, projectile.position) <= actor.radius + projectile.radius) {
          this.damageActor(actor, projectile.damage, projectile.ownerId);
          projectile.alive = false;
          break;
        }
      }
    }
  }

  private removeDeadTransientState(): void {
    for (let index = this.projectiles.length - 1; index >= 0; index -= 1) {
      if (!this.projectiles[index].alive) {
        this.projectiles.splice(index, 1);
      }
    }

    for (let index = this.effects.length - 1; index >= 0; index -= 1) {
      if (!this.effects[index].alive) {
        this.effects.splice(index, 1);
      }
    }
  }

  private updateWinner(): void {
    this.overtime =
      this.controlPoint.contested &&
      (this.controlPoint.blueScore >= WIN_SCORE || this.controlPoint.redScore >= WIN_SCORE);

    if (this.overtime) {
      return;
    }

    if (this.controlPoint.blueScore >= WIN_SCORE) {
      this.winner = 'blue';
    } else if (this.controlPoint.redScore >= WIN_SCORE) {
      this.winner = 'red';
    }
  }

  private pushKillFeed(text: string, team: Team): void {
    this.killFeed.unshift({ text, team, time: KILL_FEED_SECONDS });
    this.killFeed.splice(5);
  }

  private updateKillFeed(dt: number): void {
    for (const event of this.killFeed) {
      event.time -= dt;
    }

    for (let index = this.killFeed.length - 1; index >= 0; index -= 1) {
      if (this.killFeed[index].time <= 0) {
        this.killFeed.splice(index, 1);
      }
    }
  }
}
