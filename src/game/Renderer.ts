import {
  CANVAS_HEIGHT,
  CANVAS_WIDTH,
  TEAM_BLUE,
  TEAM_BLUE_DARK,
  TEAM_RED,
  TEAM_RED_DARK,
  WIN_SCORE,
} from './constants';
import type { Game } from './Game';
import type { Actor, ControlOwner } from './types';
import { clamp } from './types';
import { ExplosionEffect, GrenadeEffect, ShieldWallEffect } from '../entities/Ability';

export class Renderer {
  private readonly ctx: CanvasRenderingContext2D;

  constructor(private readonly canvas: HTMLCanvasElement) {
    const context = canvas.getContext('2d');
    if (!context) {
      throw new Error('Canvas 2D context is unavailable');
    }

    this.ctx = context;
  }

  render(game: Game): void {
    this.clear();
    this.drawArena();
    this.drawControlPoint(game);
    this.drawWalls(game);
    this.drawEffects(game);
    this.drawProjectiles(game);
    this.drawActors(game);
    this.drawHud(game);
  }

  private clear(): void {
    this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);
  }

  private drawArena(): void {
    this.ctx.fillStyle = '#151b20';
    this.ctx.fillRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);

    this.ctx.strokeStyle = 'rgba(255, 255, 255, 0.035)';
    this.ctx.lineWidth = 1;
    for (let x = 0; x <= CANVAS_WIDTH; x += 40) {
      this.ctx.beginPath();
      this.ctx.moveTo(x, 0);
      this.ctx.lineTo(x, CANVAS_HEIGHT);
      this.ctx.stroke();
    }
    for (let y = 0; y <= CANVAS_HEIGHT; y += 40) {
      this.ctx.beginPath();
      this.ctx.moveTo(0, y);
      this.ctx.lineTo(CANVAS_WIDTH, y);
      this.ctx.stroke();
    }
  }

  private drawControlPoint(game: Game): void {
    const point = game.controlPoint;
    const ownerColor = this.ownerColor(point.owner);

    this.ctx.save();
    this.ctx.translate(point.position.x, point.position.y);
    this.ctx.fillStyle = point.contested ? 'rgba(245, 214, 92, 0.16)' : `${ownerColor}24`;
    this.ctx.strokeStyle = point.contested ? '#f5d65c' : ownerColor;
    this.ctx.lineWidth = 5;
    this.ctx.beginPath();
    this.ctx.arc(0, 0, point.radius, 0, Math.PI * 2);
    this.ctx.fill();
    this.ctx.stroke();

    this.ctx.fillStyle = '#f5f7fb';
    this.ctx.font = '700 18px Inter, sans-serif';
    this.ctx.textAlign = 'center';
    this.ctx.fillText(point.contested ? 'CONTESTED' : point.owner.toUpperCase(), 0, 6);
    this.ctx.restore();
  }

  private drawWalls(game: Game): void {
    for (const wall of game.walls) {
      this.ctx.fillStyle = '#2e3740';
      this.ctx.fillRect(wall.rect.x, wall.rect.y, wall.rect.width, wall.rect.height);
      this.ctx.strokeStyle = '#47525e';
      this.ctx.lineWidth = 2;
      this.ctx.strokeRect(wall.rect.x, wall.rect.y, wall.rect.width, wall.rect.height);
    }
  }

  private drawEffects(game: Game): void {
    for (const effect of game.effects) {
      if (effect instanceof GrenadeEffect) {
        this.ctx.fillStyle = '#ffb347';
        this.ctx.beginPath();
        this.ctx.arc(effect.position.x, effect.position.y, effect.radius, 0, Math.PI * 2);
        this.ctx.fill();

        this.ctx.strokeStyle = 'rgba(255, 179, 71, 0.6)';
        this.ctx.beginPath();
        this.ctx.arc(effect.position.x, effect.position.y, effect.explosionRadius, 0, Math.PI * 2);
        this.ctx.stroke();
      }

      if (effect instanceof ExplosionEffect) {
        const progress = 1 - effect.remaining / effect.startDuration;
        this.ctx.fillStyle = effect.color;
        this.ctx.beginPath();
        this.ctx.arc(effect.position.x, effect.position.y, effect.radius * progress, 0, Math.PI * 2);
        this.ctx.fill();
      }

      if (effect instanceof ShieldWallEffect) {
        const alpha = clamp(effect.remaining / effect.startDuration, 0.25, 1);
        this.ctx.fillStyle = effect.team === 'blue' ? `rgba(61, 165, 255, ${0.28 * alpha})` : `rgba(255, 93, 87, ${0.28 * alpha})`;
        this.ctx.strokeStyle = effect.team === 'blue' ? TEAM_BLUE : TEAM_RED;
        this.ctx.lineWidth = 3;
        this.ctx.fillRect(effect.rect.x, effect.rect.y, effect.rect.width, effect.rect.height);
        this.ctx.strokeRect(effect.rect.x, effect.rect.y, effect.rect.width, effect.rect.height);
      }
    }
  }

  private drawProjectiles(game: Game): void {
    for (const projectile of game.projectiles) {
      this.ctx.fillStyle = projectile.color;
      this.ctx.beginPath();
      this.ctx.arc(projectile.position.x, projectile.position.y, projectile.radius, 0, Math.PI * 2);
      this.ctx.fill();
    }
  }

  private drawActors(game: Game): void {
    for (const actor of game.actors) {
      if (!actor.alive) {
        this.drawRespawnMarker(actor);
        continue;
      }

      const fill = actor.team === 'blue' ? TEAM_BLUE : TEAM_RED;
      const dark = actor.team === 'blue' ? TEAM_BLUE_DARK : TEAM_RED_DARK;

      this.ctx.fillStyle = fill;
      this.ctx.strokeStyle = dark;
      this.ctx.lineWidth = 4;
      this.ctx.beginPath();
      this.ctx.arc(actor.position.x, actor.position.y, actor.radius, 0, Math.PI * 2);
      this.ctx.fill();
      this.ctx.stroke();

      this.ctx.strokeStyle = '#f5f7fb';
      this.ctx.lineWidth = 4;
      this.ctx.beginPath();
      this.ctx.moveTo(actor.position.x, actor.position.y);
      this.ctx.lineTo(
        actor.position.x + Math.cos(actor.aimAngle) * (actor.radius + 18),
        actor.position.y + Math.sin(actor.aimAngle) * (actor.radius + 18),
      );
      this.ctx.stroke();

      if (actor.damageReductionTimer > 0) {
        this.ctx.strokeStyle = '#f5d65c';
        this.ctx.lineWidth = 3;
        this.ctx.beginPath();
        this.ctx.arc(actor.position.x, actor.position.y, actor.radius + 6, 0, Math.PI * 2);
        this.ctx.stroke();
      }

      this.drawHealthBar(actor);
    }
  }

  private drawHealthBar(actor: Actor): void {
    const width = actor.radius * 2.6;
    const x = actor.position.x - width / 2;
    const y = actor.position.y - actor.radius - 16;
    const healthPercent = clamp(actor.health / actor.maxHealth, 0, 1);

    this.ctx.fillStyle = 'rgba(0, 0, 0, 0.45)';
    this.ctx.fillRect(x, y, width, 5);
    this.ctx.fillStyle = healthPercent > 0.4 ? '#61d394' : '#ffcc66';
    this.ctx.fillRect(x, y, width * healthPercent, 5);
  }

  private drawRespawnMarker(actor: Actor): void {
    this.ctx.fillStyle = 'rgba(255, 255, 255, 0.3)';
    this.ctx.font = '600 14px Inter, sans-serif';
    this.ctx.textAlign = 'center';
    this.ctx.fillText(`${actor.heroName} respawn ${actor.respawnTimer.toFixed(1)}`, actor.position.x, actor.position.y);
  }

  private drawHud(game: Game): void {
    const player = game.player;
    this.ctx.fillStyle = 'rgba(8, 10, 12, 0.72)';
    this.ctx.fillRect(18, 18, 362, 128);
    this.ctx.strokeStyle = 'rgba(255, 255, 255, 0.12)';
    this.ctx.strokeRect(18, 18, 362, 128);

    this.ctx.fillStyle = '#f5f7fb';
    this.ctx.font = '700 20px Inter, sans-serif';
    this.ctx.textAlign = 'left';
    this.ctx.fillText(player.heroName, 34, 48);

    this.ctx.font = '500 15px Inter, sans-serif';
    this.ctx.fillText(`Health ${Math.ceil(player.health)} / ${player.maxHealth}`, 34, 76);
    this.drawCooldownText(`E ${player.hero.abilityLabel}`, player.abilityCooldown, 34, 104);
    this.drawCooldownText(`Shift ${player.hero.shiftLabel}`, player.shiftCooldown, 180, 104);
    this.drawCooldownText('Primary', player.primaryCooldown, 34, 130);

    this.ctx.fillStyle = 'rgba(8, 10, 12, 0.72)';
    this.ctx.fillRect(CANVAS_WIDTH - 378, 18, 360, 96);
    this.ctx.strokeStyle = 'rgba(255, 255, 255, 0.12)';
    this.ctx.strokeRect(CANVAS_WIDTH - 378, 18, 360, 96);

    this.ctx.fillStyle = '#f5f7fb';
    this.ctx.font = '700 18px Inter, sans-serif';
    this.ctx.fillText(`Point: ${game.controlPoint.contested ? 'contested' : game.controlPoint.owner}`, CANVAS_WIDTH - 360, 48);
    this.ctx.font = '600 15px Inter, sans-serif';
    this.ctx.fillStyle = TEAM_BLUE;
    this.ctx.fillText(`Blue ${Math.floor(game.controlPoint.blueScore)} / ${WIN_SCORE}`, CANVAS_WIDTH - 360, 78);
    this.ctx.fillStyle = TEAM_RED;
    this.ctx.fillText(`Red ${Math.floor(game.controlPoint.redScore)} / ${WIN_SCORE}`, CANVAS_WIDTH - 220, 78);

    this.drawScoreBars(game);

    if (game.winner) {
      this.ctx.fillStyle = 'rgba(8, 10, 12, 0.76)';
      this.ctx.fillRect(CANVAS_WIDTH / 2 - 190, CANVAS_HEIGHT / 2 - 48, 380, 96);
      this.ctx.fillStyle = game.winner === 'blue' ? TEAM_BLUE : TEAM_RED;
      this.ctx.font = '800 34px Inter, sans-serif';
      this.ctx.textAlign = 'center';
      this.ctx.fillText(`${game.winner.toUpperCase()} WINS`, CANVAS_WIDTH / 2, CANVAS_HEIGHT / 2 + 12);
    }
  }

  private drawCooldownText(label: string, value: number, x: number, y: number): void {
    this.ctx.fillStyle = value <= 0 ? '#a8f0c6' : '#f5d65c';
    this.ctx.fillText(`${label}: ${value <= 0 ? 'ready' : value.toFixed(1)}`, x, y);
  }

  private drawScoreBars(game: Game): void {
    const barX = CANVAS_WIDTH - 360;
    const y = 92;
    const width = 318;

    this.ctx.fillStyle = 'rgba(255, 255, 255, 0.12)';
    this.ctx.fillRect(barX, y, width, 8);
    this.ctx.fillStyle = TEAM_BLUE;
    this.ctx.fillRect(barX, y, width * (game.controlPoint.blueScore / WIN_SCORE), 8);
    this.ctx.fillStyle = TEAM_RED;
    this.ctx.fillRect(barX + width - width * (game.controlPoint.redScore / WIN_SCORE), y, width * (game.controlPoint.redScore / WIN_SCORE), 8);
  }

  private ownerColor(owner: ControlOwner): string {
    if (owner === 'blue') {
      return TEAM_BLUE;
    }

    if (owner === 'red') {
      return TEAM_RED;
    }

    return '#d8dde6';
  }
}
