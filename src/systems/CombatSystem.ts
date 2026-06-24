import { RESPAWN_SECONDS } from '../game/constants';
import type { Actor } from '../game/types';
import { clamp } from '../game/types';

export class CombatSystem {
  damage(actor: Actor, amount: number): boolean {
    if (!actor.alive) {
      return false;
    }

    const reduction = actor.damageReductionTimer > 0 ? actor.damageReductionMultiplier : 1;
    actor.health -= amount * reduction;

    if (actor.health <= 0) {
      actor.health = 0;
      actor.alive = false;
      actor.respawnTimer = RESPAWN_SECONDS;
      actor.dashVelocity = { x: 0, y: 0 };
      actor.slowTimer = 0;
      actor.burnTimer = 0;
      actor.damageReductionTimer = 0;
      actor.deaths += 1;
      return true;
    }

    return false;
  }

  heal(actor: Actor, amount: number): number {
    if (!actor.alive) {
      return 0;
    }

    const before = actor.health;
    actor.health = clamp(actor.health + amount, 0, actor.maxHealth);
    return actor.health - before;
  }
}
