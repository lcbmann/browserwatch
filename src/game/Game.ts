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
import { WALLS, WIN_SCORE } from './constants';
import type { Actor, HeroType, Team, Vector2 } from './types';
import { distance } from './types';

export class Game {
  readonly input: Input;
  readonly renderer: Renderer;
  readonly collision: CollisionSystem;
  readonly combat = new CombatSystem();
  readonly objective = new ObjectiveSystem();
  readonly walls = WALLS.map((wall) => new Wall(wall));
  readonly controlPoint = new ControlPoint();
  readonly player: Player;
  readonly bots: Bot[] = [new Bot(0), new Bot(1), new Bot(2)];
  readonly projectiles: Projectile[] = [];
  readonly effects: AbilityEffect[] = [];
  winner: Team | null = null;
  private frameId = 0;
  private lastTime = 0;

  constructor(canvas: HTMLCanvasElement, heroType: HeroType) {
    this.input = new Input(canvas);
    this.renderer = new Renderer(canvas);
    this.collision = new CollisionSystem(this);
    this.player = new Player(createHero(heroType));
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

  damageInRadius(sourceTeam: Team, position: Vector2, radius: number, damage: number): void {
    for (const actor of this.actors) {
      if (actor.team === sourceTeam || !actor.alive) {
        continue;
      }

      if (distance(actor.position, position) <= radius + actor.radius) {
        this.combat.damage(actor, damage);
      }
    }
  }

  healInRadius(team: Team, position: Vector2, radius: number, amount: number): void {
    for (const actor of this.actors) {
      if (actor.team !== team || !actor.alive) {
        continue;
      }

      if (distance(actor.position, position) <= radius + actor.radius) {
        this.combat.heal(actor, amount);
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
          this.combat.damage(actor, projectile.damage);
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
    if (this.controlPoint.blueScore >= WIN_SCORE) {
      this.winner = 'blue';
    } else if (this.controlPoint.redScore >= WIN_SCORE) {
      this.winner = 'red';
    }
  }
}
