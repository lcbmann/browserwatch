import { PROJECTILE_RADIUS, TEAM_BLUE, TEAM_RED } from '../game/constants';
import { ExplosionEffect, FieldEffect } from '../entities/Ability';
import { Projectile } from '../entities/Projectile';
import type { Game } from '../game/Game';
import type { Actor, HeroDefinition, Vector2 } from '../game/types';
import { add, scale } from '../game/types';

export const createWarden = (): HeroDefinition => ({
  type: 'warden',
  name: 'Warden',
  role: 'Control',
  tagline: 'Area controller with heavy orbs and a slowing gravity well.',
  primaryLabel: 'Pulse Orb',
  maxHealth: 165,
  speed: 212,
  radius: 19,
  color: '#b58cff',
  accent: '#65f0ff',
  shape: 'hex',
  magazineSize: 9,
  reloadSeconds: 1.45,
  primaryCooldown: 0.42,
  abilityCooldown: 8.5,
  shiftCooldown: 6.5,
  abilityLabel: 'Gravity Well',
  shiftLabel: 'Anchor',
  ultimateLabel: 'Singularity',
  primary: (actor, aim, game) => fireOrb(actor, aim, game),
  ability: (actor, aim, game) => {
    const center = add(actor.position, scale(aim, 170));
    game.addEffect(
      new FieldEffect({
        team: actor.team,
        ownerId: actor.id,
        position: center,
        radius: 124,
        duration: 3.6,
        color: 'rgba(181, 140, 255, 0.28)',
        damagePerSecond: 10,
        slowMultiplier: 0.48,
      }),
    );
  },
  shift: (actor, _aim, game) => {
    actor.damageReductionTimer = 1.15;
    actor.damageReductionMultiplier = 0.3;
    game.addEffect(new ExplosionEffect(actor.position, 92, 0.36, 'rgba(101, 240, 255, 0.26)'));
  },
  ultimate: (actor, aim, game) => {
    const center = add(actor.position, scale(aim, 210));
    game.addEffect(
      new FieldEffect({
        team: actor.team,
        ownerId: actor.id,
        position: center,
        radius: 180,
        duration: 5.2,
        color: 'rgba(181, 140, 255, 0.28)',
        damagePerSecond: 18,
        slowMultiplier: 0.35,
      }),
    );
    game.addEffect(new ExplosionEffect(center, 180, 0.42, 'rgba(181, 140, 255, 0.34)'));
  },
});

function fireOrb(actor: Actor, aim: Vector2, game: Game): void {
  const start = add(actor.position, scale(aim, actor.radius + 10));
  game.addProjectile(
    new Projectile({
      ownerId: actor.id,
      team: actor.team,
      position: start,
      velocity: scale(aim, 470),
      radius: PROJECTILE_RADIUS + 2,
      damage: 26,
      range: 660,
      color: actor.team === 'blue' ? TEAM_BLUE : TEAM_RED,
    }),
  );
}
