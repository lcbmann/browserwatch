import { PROJECTILE_RADIUS, TEAM_BLUE, TEAM_RED } from '../game/constants';
import { Projectile } from '../entities/Projectile';
import { GrenadeEffect } from '../entities/Ability';
import type { Actor, HeroDefinition, Vector2 } from '../game/types';
import { add, length, normalize, scale } from '../game/types';
import type { Game } from '../game/Game';

export const createRanger = (): HeroDefinition => ({
  type: 'ranger',
  name: 'Ranger',
  role: 'Damage',
  tagline: 'Reliable mid-range rifle and explosive area pressure.',
  primaryLabel: 'Rifle',
  maxHealth: 150,
  speed: 235,
  radius: 18,
  color: '#3da5ff',
  accent: '#d8f0ff',
  shape: 'circle',
  magazineSize: 30,
  reloadSeconds: 1.25,
  primaryCooldown: 0.18,
  abilityCooldown: 6.5,
  shiftCooldown: 4.2,
  abilityLabel: 'Grenade',
  shiftLabel: 'Roll',
  ultimateLabel: 'Artillery',
  primary: (actor, aim, game) => fireRifle(actor, aim, game),
  ability: (actor, aim, game) => throwGrenade(actor, aim, game),
  shift: (actor, aim) => {
    const direction = length(actor.lastMove) > 0.1 ? actor.lastMove : aim;
    actor.dashVelocity = add(actor.dashVelocity, scale(direction, 420));
  },
  ultimate: (actor, aim, game) => artilleryBarrage(actor, aim, game),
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
      ownerId: actor.id,
      position: start,
      velocity: scale(normalize(aim), 360),
      timer: 0.82,
      damage: 58,
      explosionRadius: 96,
      color: 'rgba(255, 179, 71, 0.48)',
    }),
  );
}

function artilleryBarrage(actor: Actor, aim: Vector2, game: Game): void {
  for (let index = 0; index < 4; index += 1) {
    const offset = add(scale(aim, 170 + index * 78), scale({ x: -aim.y, y: aim.x }, (index - 1.5) * 34));
    game.addEffect(
      new GrenadeEffect({
        team: actor.team,
        ownerId: actor.id,
        position: add(actor.position, offset),
        velocity: scale(aim, 0),
        timer: 0.35 + index * 0.16,
        damage: 48,
        explosionRadius: 88,
        color: 'rgba(255, 210, 92, 0.46)',
      }),
    );
  }
}
