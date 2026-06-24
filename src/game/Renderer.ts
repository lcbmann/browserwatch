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
import { BeamEffect, ExplosionEffect, FieldEffect, GrenadeEffect, ShieldWallEffect } from '../entities/Ability';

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
    this.drawArena(game);
    this.drawControlPoint(game);
    this.drawWalls(game);
    this.drawEffects(game);
    this.drawProjectiles(game);
    this.drawActors(game);
    this.drawPlayerIndicator(game);
    this.drawCrosshair(game);
    this.drawHud(game);
    this.drawKillFeed(game);
  }

  private clear(): void {
    this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);
  }

  private drawArena(game: Game): void {
    this.ctx.fillStyle = game.map.floor;
    this.ctx.fillRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);

    this.ctx.strokeStyle = game.map.grid;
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

    this.ctx.fillStyle = `${game.map.accent}12`;
    this.ctx.fillRect(0, 0, CANVAS_WIDTH, 8);
    this.ctx.fillRect(0, CANVAS_HEIGHT - 8, CANVAS_WIDTH, 8);
  }

  private drawControlPoint(game: Game): void {
    const point = game.controlPoint;
    const ownerColor = this.ownerColor(point.owner);

    this.ctx.save();
    this.ctx.translate(point.position.x, point.position.y);
    this.ctx.fillStyle = point.contested ? 'rgba(245, 214, 92, 0.16)' : `${ownerColor}24`;
    this.ctx.strokeStyle = point.contested ? '#f5d65c' : ownerColor;
    this.ctx.lineWidth = 6;
    this.ctx.beginPath();
    this.ctx.arc(0, 0, point.radius, 0, Math.PI * 2);
    this.ctx.fill();
    this.ctx.stroke();

    this.ctx.strokeStyle = `${ownerColor}55`;
    this.ctx.lineWidth = 2;
    this.ctx.setLineDash([10, 8]);
    this.ctx.beginPath();
    this.ctx.arc(0, 0, point.radius + 14, 0, Math.PI * 2);
    this.ctx.stroke();
    this.ctx.setLineDash([]);

    this.ctx.restore();
  }

  private drawWalls(game: Game): void {
    for (const wall of game.walls) {
      this.ctx.fillStyle = game.map.wallFill;
      this.ctx.fillRect(wall.rect.x, wall.rect.y, wall.rect.width, wall.rect.height);
      this.ctx.strokeStyle = game.map.wallStroke;
      this.ctx.lineWidth = 2;
      this.ctx.strokeRect(wall.rect.x, wall.rect.y, wall.rect.width, wall.rect.height);
    }
  }

  private drawEffects(game: Game): void {
    for (const effect of game.effects) {
      if (effect instanceof GrenadeEffect) {
        this.ctx.fillStyle = effect.color.replace('0.45', '0.95').replace('0.48', '0.95').replace('0.38', '0.95');
        this.ctx.beginPath();
        this.ctx.arc(effect.position.x, effect.position.y, effect.radius, 0, Math.PI * 2);
        this.ctx.fill();

        this.ctx.strokeStyle = effect.color;
        this.ctx.beginPath();
        this.ctx.arc(effect.position.x, effect.position.y, effect.explosionRadius * (1 - effect.timer * 0.12), 0, Math.PI * 2);
        this.ctx.stroke();
      }

      if (effect instanceof ExplosionEffect) {
        const progress = 1 - effect.remaining / effect.startDuration;
        this.ctx.fillStyle = effect.color;
        this.ctx.beginPath();
        this.ctx.arc(effect.position.x, effect.position.y, effect.radius * progress, 0, Math.PI * 2);
        this.ctx.fill();

        this.ctx.strokeStyle = effect.color.replace('0.32', '0.8').replace('0.34', '0.8').replace('0.45', '0.8');
        this.ctx.lineWidth = 3;
        this.ctx.beginPath();
        this.ctx.arc(effect.position.x, effect.position.y, effect.radius * progress, 0, Math.PI * 2);
        this.ctx.stroke();
      }

      if (effect instanceof BeamEffect) {
        const alpha = clamp(effect.remaining / effect.startDuration, 0, 1);
        this.ctx.strokeStyle = effect.color.replace('0.82', `${0.82 * alpha}`);
        this.ctx.lineWidth = effect.width;
        this.ctx.lineCap = 'round';
        this.ctx.beginPath();
        this.ctx.moveTo(effect.from.x, effect.from.y);
        this.ctx.lineTo(effect.to.x, effect.to.y);
        this.ctx.stroke();
        this.ctx.lineCap = 'butt';
      }

      if (effect instanceof FieldEffect) {
        const alpha = clamp(effect.remaining / effect.startDuration, 0.15, 1);
        this.ctx.fillStyle = effect.color.replace('0.28', `${0.24 * alpha}`);
        this.ctx.strokeStyle = effect.color.replace('0.28', `${0.78 * alpha}`);
        this.ctx.lineWidth = 3;
        this.ctx.beginPath();
        this.ctx.arc(effect.position.x, effect.position.y, effect.radius, 0, Math.PI * 2);
        this.ctx.fill();
        this.ctx.stroke();

        this.ctx.strokeStyle = effect.team === 'blue' ? TEAM_BLUE : TEAM_RED;
        this.ctx.lineWidth = 1.5;
        this.ctx.setLineDash([6, 8]);
        this.ctx.beginPath();
        this.ctx.arc(effect.position.x, effect.position.y, effect.radius * 0.68, 0, Math.PI * 2);
        this.ctx.stroke();
        this.ctx.setLineDash([]);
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

      const fill = actor.team === 'blue' ? actor.color : actor.color;
      const dark = actor.team === 'blue' ? TEAM_BLUE_DARK : TEAM_RED_DARK;

      this.ctx.fillStyle = fill;
      this.ctx.strokeStyle = dark;
      this.ctx.lineWidth = 4;
      this.drawHeroShape(actor);

      this.ctx.strokeStyle = actor.accent;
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

      if (actor.slowTimer > 0) {
        this.ctx.strokeStyle = '#65f0ff';
        this.ctx.lineWidth = 2;
        this.ctx.setLineDash([4, 4]);
        this.ctx.beginPath();
        this.ctx.arc(actor.position.x, actor.position.y, actor.radius + 10, 0, Math.PI * 2);
        this.ctx.stroke();
        this.ctx.setLineDash([]);
      }

      if (actor.burnTimer > 0) {
        this.ctx.fillStyle = 'rgba(255, 128, 64, 0.35)';
        this.ctx.beginPath();
        this.ctx.arc(actor.position.x, actor.position.y, actor.radius + 8, -Math.PI / 3, Math.PI / 3);
        this.ctx.fill();
      }

      this.drawHealthBar(actor);
    }
  }

  private drawPlayerIndicator(game: Game): void {
    const player = game.player;
    if (!player.alive) {
      return;
    }

    const pulse = 0.5 + Math.sin(game.matchTime * 7) * 0.5;
    const ringRadius = player.radius + 14 + pulse * 4;

    this.ctx.save();
    this.ctx.translate(player.position.x, player.position.y);

    this.ctx.strokeStyle = '#ffffff';
    this.ctx.lineWidth = 5;
    this.ctx.beginPath();
    this.ctx.arc(0, 0, ringRadius, 0, Math.PI * 2);
    this.ctx.stroke();

    this.ctx.strokeStyle = '#f5d65c';
    this.ctx.lineWidth = 3;
    this.ctx.setLineDash([8, 7]);
    this.ctx.beginPath();
    this.ctx.arc(0, 0, ringRadius + 8, 0, Math.PI * 2);
    this.ctx.stroke();
    this.ctx.setLineDash([]);

    this.ctx.fillStyle = '#f5d65c';
    this.ctx.beginPath();
    this.ctx.moveTo(0, -player.radius - 46);
    this.ctx.lineTo(-10, -player.radius - 29);
    this.ctx.lineTo(10, -player.radius - 29);
    this.ctx.closePath();
    this.ctx.fill();

    this.ctx.fillStyle = 'rgba(5, 8, 11, 0.88)';
    this.ctx.fillRect(-25, -player.radius - 72, 50, 20);
    this.ctx.strokeStyle = '#f5d65c';
    this.ctx.lineWidth = 2;
    this.ctx.strokeRect(-25, -player.radius - 72, 50, 20);
    this.ctx.fillStyle = '#ffffff';
    this.ctx.font = '800 12px Inter, sans-serif';
    this.ctx.textAlign = 'center';
    this.ctx.fillText('YOU', 0, -player.radius - 58);
    this.ctx.restore();
  }

  private drawCrosshair(game: Game): void {
    const mouse = game.input.mouse;

    this.ctx.save();
    this.ctx.strokeStyle = 'rgba(255, 255, 255, 0.88)';
    this.ctx.lineWidth = 2;
    this.ctx.beginPath();
    this.ctx.moveTo(mouse.x - 12, mouse.y);
    this.ctx.lineTo(mouse.x - 4, mouse.y);
    this.ctx.moveTo(mouse.x + 4, mouse.y);
    this.ctx.lineTo(mouse.x + 12, mouse.y);
    this.ctx.moveTo(mouse.x, mouse.y - 12);
    this.ctx.lineTo(mouse.x, mouse.y - 4);
    this.ctx.moveTo(mouse.x, mouse.y + 4);
    this.ctx.lineTo(mouse.x, mouse.y + 12);
    this.ctx.stroke();
    this.ctx.strokeStyle = 'rgba(245, 214, 92, 0.78)';
    this.ctx.beginPath();
    this.ctx.arc(mouse.x, mouse.y, 3, 0, Math.PI * 2);
    this.ctx.stroke();
    this.ctx.restore();
  }

  private drawHeroShape(actor: Actor): void {
    this.ctx.save();
    this.ctx.translate(actor.position.x, actor.position.y);
    this.ctx.rotate(actor.aimAngle);
    this.ctx.beginPath();

    if (actor.shape === 'triangle') {
      this.ctx.moveTo(actor.radius + 4, 0);
      this.ctx.lineTo(-actor.radius * 0.85, -actor.radius * 0.78);
      this.ctx.lineTo(-actor.radius * 0.55, 0);
      this.ctx.lineTo(-actor.radius * 0.85, actor.radius * 0.78);
      this.ctx.closePath();
    } else if (actor.shape === 'shield') {
      this.ctx.moveTo(actor.radius * 0.9, 0);
      this.ctx.lineTo(actor.radius * 0.25, -actor.radius * 0.9);
      this.ctx.lineTo(-actor.radius * 0.8, -actor.radius * 0.65);
      this.ctx.lineTo(-actor.radius, 0);
      this.ctx.lineTo(-actor.radius * 0.8, actor.radius * 0.65);
      this.ctx.lineTo(actor.radius * 0.25, actor.radius * 0.9);
      this.ctx.closePath();
    } else if (actor.shape === 'cross') {
      const r = actor.radius;
      this.ctx.rect(-r * 0.35, -r, r * 0.7, r * 2);
      this.ctx.rect(-r, -r * 0.35, r * 2, r * 0.7);
    } else if (actor.shape === 'hex') {
      for (let i = 0; i < 6; i += 1) {
        const angle = (Math.PI * 2 * i) / 6;
        const x = Math.cos(angle) * actor.radius;
        const y = Math.sin(angle) * actor.radius;
        if (i === 0) this.ctx.moveTo(x, y);
        else this.ctx.lineTo(x, y);
      }
      this.ctx.closePath();
    } else if (actor.shape === 'diamond') {
      this.ctx.moveTo(actor.radius, 0);
      this.ctx.lineTo(0, -actor.radius);
      this.ctx.lineTo(-actor.radius, 0);
      this.ctx.lineTo(0, actor.radius);
      this.ctx.closePath();
    } else {
      this.ctx.arc(0, 0, actor.radius, 0, Math.PI * 2);
    }

    this.ctx.fill();
    this.ctx.stroke();
    this.ctx.restore();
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
    const blueActors = game.actors.filter((actor) => actor.team === 'blue');
    const redActors = game.actors.filter((actor) => actor.team === 'red');
    const blueAlive = blueActors.filter((actor) => actor.alive).length;
    const redAlive = redActors.filter((actor) => actor.alive).length;

    this.drawPanel(CANVAS_WIDTH / 2 - 330, 16, 660, 78, 0.78);
    this.ctx.textAlign = 'center';
    this.ctx.font = '800 17px Inter, sans-serif';
    this.ctx.fillStyle = game.overtime ? '#f5d65c' : '#f5f7fb';
    this.ctx.fillText(game.overtime ? 'OVERTIME' : game.map.name, CANVAS_WIDTH / 2, 40);

    this.ctx.font = '800 22px Inter, sans-serif';
    this.ctx.fillStyle = TEAM_BLUE;
    this.ctx.fillText(`${Math.floor(game.controlPoint.blueScore)}`, CANVAS_WIDTH / 2 - 220, 58);
    this.ctx.fillStyle = TEAM_RED;
    this.ctx.fillText(`${Math.floor(game.controlPoint.redScore)}`, CANVAS_WIDTH / 2 + 220, 58);

    this.ctx.font = '700 13px Inter, sans-serif';
    this.ctx.fillStyle = '#cfd8e3';
    this.ctx.fillText(`${blueAlive}/${blueActors.length} alive`, CANVAS_WIDTH / 2 - 220, 78);
    this.ctx.fillText(`${redAlive}/${redActors.length} alive`, CANVAS_WIDTH / 2 + 220, 78);

    const pointText = game.controlPoint.contested ? 'CONTESTED' : game.controlPoint.owner.toUpperCase();
    this.ctx.fillStyle = game.controlPoint.contested ? '#f5d65c' : this.ownerColor(game.controlPoint.owner);
    this.ctx.fillText(pointText, CANVAS_WIDTH / 2, 62);
    this.drawTopScoreBars(game);

    const hudX = CANVAS_WIDTH / 2 - 390;
    const hudY = CANVAS_HEIGHT - 132;
    this.drawPanel(hudX, hudY, 780, 112, 0.82);
    this.ctx.textAlign = 'left';

    this.ctx.fillStyle = '#f5f7fb';
    this.ctx.font = '800 20px Inter, sans-serif';
    this.ctx.fillText(player.heroName, hudX + 22, hudY + 30);
    this.ctx.font = '700 13px Inter, sans-serif';
    this.ctx.fillStyle = '#9fb1c3';
    this.ctx.fillText(player.role, hudX + 22, hudY + 50);

    this.drawLabeledBar('HP', player.health / player.maxHealth, hudX + 170, hudY + 18, 190, 16, '#61d394');
    this.drawLabeledBar('Ammo', player.ammo / player.maxAmmo, hudX + 170, hudY + 48, 190, 14, player.reloadTimer > 0 ? '#f5d65c' : '#80d9ff');
    if (player.reloadTimer > 0) {
      this.ctx.font = '700 12px Inter, sans-serif';
      this.ctx.fillStyle = '#f5d65c';
      this.ctx.fillText(`Reloading ${player.reloadTimer.toFixed(1)}`, hudX + 372, hudY + 59);
    }

    this.drawLabeledBar('Ult', player.ultimateCharge / 100, hudX + 170, hudY + 78, 190, 14, player.ultimateCharge >= 100 ? '#f5d65c' : '#a78bfa');
    this.ctx.font = '700 12px Inter, sans-serif';
    this.ctx.fillStyle = player.ultimateCharge >= 100 ? '#f5d65c' : '#cfd8e3';
    this.ctx.fillText(`Q ${player.hero.ultimateLabel}`, hudX + 372, hudY + 89);

    this.drawAbilitySlot('E', player.hero.abilityLabel, player.abilityCooldown, hudX + 474, hudY + 18, 128, 36);
    this.drawAbilitySlot('Shift', player.hero.shiftLabel, player.shiftCooldown, hudX + 614, hudY + 18, 146, 36);

    this.ctx.font = '500 15px Inter, sans-serif';
    this.ctx.fillStyle = '#aeb8c5';
    this.ctx.fillText(`K/D ${player.eliminations}/${player.deaths}`, hudX + 474, hudY + 84);
    this.ctx.fillText(`Damage ${Math.floor(player.damageDone)}`, hudX + 572, hudY + 84);
    this.ctx.fillText(`Healing ${Math.floor(player.healingDone)}`, hudX + 690, hudY + 84);

    if (game.winner) {
      this.drawWinnerOverlay(game);
    }
  }

  private drawPanel(x: number, y: number, width: number, height: number, alpha: number): void {
    this.ctx.fillStyle = `rgba(7, 10, 14, ${alpha})`;
    this.ctx.fillRect(x, y, width, height);
    this.ctx.strokeStyle = 'rgba(255, 255, 255, 0.14)';
    this.ctx.lineWidth = 1;
    this.ctx.strokeRect(x, y, width, height);
  }

  private drawTopScoreBars(game: Game): void {
    const x = CANVAS_WIDTH / 2 - 138;
    const y = 74;
    const width = 276;

    this.ctx.fillStyle = 'rgba(255, 255, 255, 0.1)';
    this.ctx.fillRect(x, y, width, 7);
    this.ctx.fillStyle = TEAM_BLUE;
    this.ctx.fillRect(x, y, width * (game.controlPoint.blueScore / WIN_SCORE), 7);
    this.ctx.fillStyle = TEAM_RED;
    this.ctx.fillRect(x + width - width * (game.controlPoint.redScore / WIN_SCORE), y, width * (game.controlPoint.redScore / WIN_SCORE), 7);
  }

  private drawLabeledBar(label: string, percent: number, x: number, y: number, width: number, height: number, color: string): void {
    const clamped = clamp(percent, 0, 1);
    this.ctx.font = '800 11px Inter, sans-serif';
    this.ctx.fillStyle = '#9fb1c3';
    this.ctx.textAlign = 'right';
    this.ctx.fillText(label, x - 8, y + height - 3);
    this.ctx.fillStyle = 'rgba(255, 255, 255, 0.1)';
    this.ctx.fillRect(x, y, width, height);
    this.ctx.fillStyle = color;
    this.ctx.fillRect(x, y, width * clamped, height);
    this.ctx.strokeStyle = 'rgba(255, 255, 255, 0.16)';
    this.ctx.strokeRect(x, y, width, height);
    this.ctx.textAlign = 'left';
  }

  private drawAbilitySlot(key: string, label: string, cooldown: number, x: number, y: number, width: number, height: number): void {
    const ready = cooldown <= 0;
    this.ctx.fillStyle = ready ? 'rgba(33, 70, 53, 0.78)' : 'rgba(75, 58, 23, 0.78)';
    this.ctx.fillRect(x, y, width, height);
    this.ctx.strokeStyle = ready ? 'rgba(168, 240, 198, 0.8)' : 'rgba(245, 214, 92, 0.8)';
    this.ctx.strokeRect(x, y, width, height);

    this.ctx.fillStyle = '#ffffff';
    this.ctx.font = '800 12px Inter, sans-serif';
    this.ctx.fillText(key, x + 10, y + 15);
    this.ctx.font = '700 12px Inter, sans-serif';
    this.ctx.fillStyle = ready ? '#a8f0c6' : '#f5d65c';
    this.ctx.fillText(ready ? 'ready' : cooldown.toFixed(1), x + 10, y + 30);
    this.ctx.fillStyle = '#dce7f4';
    this.ctx.textAlign = 'right';
    this.ctx.fillText(label, x + width - 10, y + 23);
    this.ctx.textAlign = 'left';
  }

  private drawWinnerOverlay(game: Game): void {
    this.drawPanel(CANVAS_WIDTH / 2 - 205, CANVAS_HEIGHT / 2 - 56, 410, 112, 0.88);
    this.ctx.fillStyle = game.winner === 'blue' ? TEAM_BLUE : TEAM_RED;
    this.ctx.font = '900 36px Inter, sans-serif';
    this.ctx.textAlign = 'center';
    this.ctx.fillText(`${game.winner?.toUpperCase()} WINS`, CANVAS_WIDTH / 2, CANVAS_HEIGHT / 2 + 6);
    this.ctx.fillStyle = '#cfd8e3';
    this.ctx.font = '700 14px Inter, sans-serif';
    this.ctx.fillText('Refresh to play another match', CANVAS_WIDTH / 2, CANVAS_HEIGHT / 2 + 32);
    this.ctx.textAlign = 'left';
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

  private drawKillFeed(game: Game): void {
    if (game.killFeed.length === 0) {
      return;
    }

    const x = CANVAS_WIDTH - 334;
    const y = 112;
    const height = 32 + game.killFeed.length * 24;
    this.drawPanel(x, y, 316, height, 0.64);
    this.ctx.font = '700 13px Inter, sans-serif';
    this.ctx.fillStyle = '#f5f7fb';
    this.ctx.fillText('Eliminations', x + 14, y + 20);

    this.ctx.font = '600 13px Inter, sans-serif';
    game.killFeed.forEach((event, index) => {
      this.ctx.fillStyle = event.team === 'blue' ? TEAM_BLUE : TEAM_RED;
      this.ctx.fillText(event.text, x + 14, y + 46 + index * 24);
    });
  }
}
