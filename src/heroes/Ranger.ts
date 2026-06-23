import { PROJECTILE_RADIUS, TEAM_BLUE, TEAM_RED } from '../game/constants';
import { Projectile } from '../entities/Projectile';
import { GrenadeEffect } from '../entities/Ability';
import type { Actor, HeroDefinition, Vector2 } from '../game/types';
import { add, length, normalize, scale } from '../game/types';
import type { Game } from '../game/Game';

export const createRanger = (): HeroDefinition => ({
  type: 'ranger',
  name: 'Ranger',
  maxHealth: 150,
  speed: 235,
  radius: 18,
  primaryCooldown: 0.18,
  abilityCooldown: 6.5,
  shiftCooldown: 4.2,
  abilityLabel: 'Grenade',
  shiftLabel: 'Roll',
  primary: (actor, aim, game) => fireRifle(actor, aim, game),
  ability: (actor, aim, game) => throwGrenade(actor, aim, game),
  shift: (actor, aim) => {
    const direction = length(actor.lastMove) > 0.1 ? actor.lastMove : aim;
    actor.dashVelocity = add(actor.dashVelocity, scale(direction, 420));
  },
});

export function fireRifle(actor: Actor, aim: Vector2, game: Game): void {
  const start = add(actor.position, scale(aim, actor.radius + 9));
  game.addProjectile(
    new Projectile({
      ownerId: actor.id,
      team: actor.team,
      position: start,
      velocity: scale(aim, 720),
      radius: PROJECTILE_RADIUS,
      damage: 18,
      range: 760,
      color: actor.team === 'blue' ? TEAM_BLUE : TEAM_RED,
    }),
  );
}

function throwGrenade(actor: Actor, aim: Vector2, game: Game): void {
  const start = add(actor.position, scale(aim, actor.radius + 12));
  game.addEffect(
    new GrenadeEffect({
      team: actor.team,
      position: start,
      velocity: scale(normalize(aim), 360),
      timer: 0.82,
      damage: 58,
      explosionRadius: 96,
    }),
  );
}
