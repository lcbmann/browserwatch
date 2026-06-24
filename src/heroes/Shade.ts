import { BeamEffect, ExplosionEffect } from '../entities/Ability';
import { Projectile } from '../entities/Projectile';
import { PROJECTILE_RADIUS, TEAM_BLUE, TEAM_RED } from '../game/constants';
import type { Game } from '../game/Game';
import type { Actor, HeroDefinition, Vector2 } from '../game/types';
import { add, distance, scale, subtract } from '../game/types';

export const createShade = (): HeroDefinition => ({
  type: 'shade',
  name: 'Shade',
  role: 'Damage',
  tagline: 'Precision skirmisher with a rail shot and evasive phase step.',
  primaryLabel: 'Shard',
  maxHealth: 115,
  speed: 255,
  radius: 16,
  color: '#ff75c8',
  accent: '#2c1232',
  shape: 'diamond',
  magazineSize: 7,
  reloadSeconds: 1.35,
  primaryCooldown: 0.5,
  abilityCooldown: 7.5,
  shiftCooldown: 5.8,
  abilityLabel: 'Rail Shot',
  shiftLabel: 'Phase',
  ultimateLabel: 'Void Lance',
  primary: (actor, aim, game) => fireShard(actor, aim, game),
  ability: (actor, aim, game) => railShot(actor, aim, game),
  shift: (actor, aim, game) => {
    actor.dashVelocity = add(actor.dashVelocity, scale(aim, -460));
    actor.damageReductionTimer = 0.7;
    actor.damageReductionMultiplier = 0.2;
    game.addEffect(new ExplosionEffect(actor.position, 70, 0.28, 'rgba(255, 117, 200, 0.32)'));
  },
  ultimate: (actor, aim, game) => voidLance(actor, aim, game),
});

function fireShard(actor: Actor, aim: Vector2, game: Game): void {
  game.addProjectile(
    new Projectile({
      ownerId: actor.id,
      team: actor.team,
      position: add(actor.position, scale(aim, actor.radius + 9)),
      velocity: scale(aim, 790),
      radius: PROJECTILE_RADIUS - 1,
      damage: 20,
      range: 700,
      color: actor.team === 'blue' ? TEAM_BLUE : TEAM_RED,
    }),
  );
}

function railShot(actor: Actor, aim: Vector2, game: Game): void {
  const range = 760;
  const end = add(actor.position, scale(aim, range));
  let bestTarget: Actor | null = null;
  let bestDistance = Number.POSITIVE_INFINITY;

  for (const target of game.actors) {
    if (target.team === actor.team || !target.alive) {
      continue;
    }

    const toTarget = subtract(target.position, actor.position);
    const projection = toTarget.x * aim.x + toTarget.y * aim.y;
    if (projection < 0 || projection > range) {
      continue;
    }

    const closestPoint = add(actor.position, scale(aim, projection));
    const missDistance = distance(target.position, closestPoint);
    if (missDistance <= target.radius + 12 && projection < bestDistance && game.collision.hasLineOfSight(actor.position, target.position)) {
      bestTarget = target;
      bestDistance = projection;
    }
  }

  if (bestTarget) {
    game.damageActor(bestTarget, 48, actor.id);
    bestTarget.burnTimer = 1.8;
    bestTarget.burnDamagePerSecond = 8;
  }

  const beamEnd = bestTarget ? bestTarget.position : end;
  game.addEffect(new BeamEffect(actor.position, beamEnd, 0.18, 'rgba(255, 117, 200, 0.82)', 7));
  game.addEffect(new ExplosionEffect(beamEnd, bestTarget ? 42 : 18, 0.22, 'rgba(255, 117, 200, 0.32)'));
}

function voidLance(actor: Actor, aim: Vector2, game: Game): void {
  const range = 820;
  const end = add(actor.position, scale(aim, range));
  let hitCount = 0;

  for (const target of game.actors) {
    if (target.team === actor.team || !target.alive) {
      continue;
    }

    const toTarget = subtract(target.position, actor.position);
    const projection = toTarget.x * aim.x + toTarget.y * aim.y;
    if (projection < 0 || projection > range) {
      continue;
    }

    const closestPoint = add(actor.position, scale(aim, projection));
    if (distance(target.position, closestPoint) <= target.radius + 24 && game.collision.hasLineOfSight(actor.position, target.position)) {
      game.damageActor(target, 62, actor.id);
      target.burnTimer = 2.2;
      target.burnDamagePerSecond = 12;
      hitCount += 1;
    }
  }

  game.addEffect(new BeamEffect(actor.position, end, 0.28, 'rgba(255, 117, 200, 0.88)', 13));
  game.addEffect(new ExplosionEffect(end, hitCount > 0 ? 74 : 26, 0.28, 'rgba(255, 117, 200, 0.34)'));
}
