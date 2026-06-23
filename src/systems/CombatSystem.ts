import { RESPAWN_SECONDS } from '../game/constants';
import type { Actor } from '../game/types';
import { clamp } from '../game/types';

export class CombatSystem {
  damage(actor: Actor, amount: number): void {
    if (!actor.alive) {
      return;
    }

    const reduction = actor.damageReductionTimer > 0 ? actor.damageReductionMultiplier : 1;
    actor.health -= amount * reduction;

    if (actor.health <= 0) {
      actor.health = 0;
      actor.alive = false;
      actor.respawnTimer = RESPAWN_SECONDS;
    }
  }

  heal(actor: Actor, amount: number): void {
    if (!actor.alive) {
      return;
    }

    actor.health = clamp(actor.health + amount, 0, actor.maxHealth);
  }
}
