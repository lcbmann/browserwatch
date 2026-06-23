import { PROJECTILE_RADIUS, TEAM_BLUE, TEAM_RED } from '../game/constants';
import { ExplosionEffect } from '../entities/Ability';
import { Projectile } from '../entities/Projectile';
import type { Actor, HeroDefinition, Vector2 } from '../game/types';
import { add, scale } from '../game/types';
import type { Game } from '../game/Game';

export const createMedic = (): HeroDefinition => ({
  type: 'medic',
  name: 'Medic',
  maxHealth: 135,
  speed: 245,
  radius: 17,
  primaryCooldown: 0.28,
  abilityCooldown: 7,
  shiftCooldown: 4.5,
  abilityLabel: 'Pulse',
  shiftLabel: 'Backstep',
  primary: (actor, aim, game) => fireMedicBolt(actor, aim, game),
  ability: (actor, _aim, game) => {
    game.healInRadius(actor.team, actor.position, 136, 46);
    game.addEffect(new ExplosionEffect(actor.position, 136, 0.32, 'rgba(55, 223, 166, 0.34)'));
  },
  shift: (actor, aim) => {
    actor.dashVelocity = add(actor.dashVelocity, scale(aim, -390));
  },
});

function fireMedicBolt(actor: Actor, aim: Vector2, game: Game): void {
  const start = add(actor.position, scale(aim, actor.radius + 8));
  game.addProjectile(
    new Projectile({
      ownerId: actor.id,
      team: actor.team,
      position: start,
      velocity: scale(aim, 600),
      radius: PROJECTILE_RADIUS,
      damage: 11,
      range: 620,
      color: actor.team === 'blue' ? TEAM_BLUE : TEAM_RED,
    }),
  );
}
