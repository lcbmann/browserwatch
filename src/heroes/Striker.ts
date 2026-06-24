import { PROJECTILE_RADIUS, TEAM_BLUE, TEAM_RED } from '../game/constants';
import { ExplosionEffect, GrenadeEffect } from '../entities/Ability';
import { Projectile } from '../entities/Projectile';
import type { Game } from '../game/Game';
import type { Actor, HeroDefinition, Vector2 } from '../game/types';
import { add, angleOf, fromAngle, scale } from '../game/types';

export const createStriker = (): HeroDefinition => ({
  type: 'striker',
  name: 'Striker',
  role: 'Flank',
  tagline: 'Fast duelist with burst fire, micro rockets, and a blink dash.',
  primaryLabel: 'Burst SMG',
  maxHealth: 125,
  speed: 270,
  radius: 16,
  color: '#8fd4ff',
  accent: '#fff06a',
  shape: 'triangle',
  magazineSize: 36,
  reloadSeconds: 1.05,
  primaryCooldown: 0.1,
  abilityCooldown: 7.2,
  shiftCooldown: 5,
  abilityLabel: 'Rocket Fan',
  shiftLabel: 'Blink',
  ultimateLabel: 'Rocket Storm',
  primary: (actor, aim, game) => fireSmg(actor, aim, game),
  ability: (actor, aim, game) => rocketFan(actor, aim, game),
  shift: (actor, aim, game) => {
    actor.position = add(actor.position, scale(aim, 104));
    actor.dashVelocity = add(actor.dashVelocity, scale(aim, 240));
    actor.damageReductionTimer = 0.35;
    actor.damageReductionMultiplier = 0.55;
    game.addEffect(new ExplosionEffect(actor.position, 58, 0.22, 'rgba(143, 212, 255, 0.28)'));
  },
  ultimate: (actor, aim, game) => rocketStorm(actor, aim, game),
});

function fireSmg(actor: Actor, aim: Vector2, game: Game): void {
  const start = add(actor.position, scale(aim, actor.radius + 8));
  game.addProjectile(
    new Projectile({
      ownerId: actor.id,
      team: actor.team,
      position: start,
      velocity: scale(aim, 680),
      radius: PROJECTILE_RADIUS - 1,
      damage: 9,
      range: 520,
      color: actor.team === 'blue' ? TEAM_BLUE : TEAM_RED,
    }),
  );
}

function rocketFan(actor: Actor, aim: Vector2, game: Game): void {
  const baseAngle = angleOf(aim);

  for (let index = 0; index < 3; index += 1) {
    const rocketAim = fromAngle(baseAngle + (index - 1) * 0.16);
    game.addEffect(
      new GrenadeEffect({
        team: actor.team,
        ownerId: actor.id,
        position: add(actor.position, scale(rocketAim, actor.radius + 14)),
        velocity: scale(rocketAim, 430),
        timer: 0.48,
        damage: 32,
        explosionRadius: 66,
        color: 'rgba(143, 212, 255, 0.38)',
      }),
    );
  }
}

function rocketStorm(actor: Actor, aim: Vector2, game: Game): void {
  const baseAngle = angleOf(aim);

  for (let index = 0; index < 9; index += 1) {
    const rocketAim = fromAngle(baseAngle + (index - 4) * 0.11);
    game.addEffect(
      new GrenadeEffect({
        team: actor.team,
        ownerId: actor.id,
        position: add(actor.position, scale(rocketAim, actor.radius + 18)),
        velocity: scale(rocketAim, 500),
        timer: 0.36 + index * 0.035,
        damage: 25,
        explosionRadius: 58,
        color: 'rgba(143, 212, 255, 0.42)',
      }),
    );
  }
}
