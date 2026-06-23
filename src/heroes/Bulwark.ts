import {
  DAMAGE_REDUCTION_SECONDS,
  PELLET_RADIUS,
  PROJECTILE_RADIUS,
  TEAM_BLUE,
  TEAM_RED,
} from '../game/constants';
import { ShieldWallEffect } from '../entities/Ability';
import { Projectile } from '../entities/Projectile';
import type { Actor, HeroDefinition, Vector2 } from '../game/types';
import { add, angleOf, fromAngle, scale } from '../game/types';
import type { Game } from '../game/Game';

export const createBulwark = (): HeroDefinition => ({
  type: 'bulwark',
  name: 'Bulwark',
  maxHealth: 235,
  speed: 190,
  radius: 22,
  primaryCooldown: 0.72,
  abilityCooldown: 8,
  shiftCooldown: 8.5,
  abilityLabel: 'Shield',
  shiftLabel: 'Fortify',
  primary: (actor, aim, game) => fireShotgun(actor, aim, game),
  ability: (actor, aim, game) => deployShield(actor, aim, game),
  shift: (actor) => {
    actor.damageReductionTimer = DAMAGE_REDUCTION_SECONDS;
    actor.damageReductionMultiplier = 0.4;
  },
});

function fireShotgun(actor: Actor, aim: Vector2, game: Game): void {
  const baseAngle = angleOf(aim);
  const color = actor.team === 'blue' ? TEAM_BLUE : TEAM_RED;

  for (let index = 0; index < 7; index += 1) {
    const spread = (index - 3) * 0.095;
    const pelletAim = fromAngle(baseAngle + spread);
    const start = add(actor.position, scale(pelletAim, actor.radius + PROJECTILE_RADIUS));
    game.addProjectile(
      new Projectile({
        ownerId: actor.id,
        team: actor.team,
        position: start,
        velocity: scale(pelletAim, 640),
        radius: PELLET_RADIUS,
        damage: 10,
        range: 255,
        color,
      }),
    );
  }
}

function deployShield(actor: Actor, aim: Vector2, game: Game): void {
  const horizontalAim = Math.abs(aim.x) > Math.abs(aim.y);
  const center = add(actor.position, scale(aim, actor.radius + 58));

  const rect = horizontalAim
    ? { x: center.x - 10, y: center.y - 62, width: 20, height: 124 }
    : { x: center.x - 62, y: center.y - 10, width: 124, height: 20 };

  game.addEffect(new ShieldWallEffect(actor.team, rect, 4.4));
}
