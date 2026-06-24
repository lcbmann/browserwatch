import { CONTROL_SCORE_PER_SECOND, WIN_SCORE } from '../game/constants';
import { ControlPoint } from '../entities/ControlPoint';
import type { Actor, Team } from '../game/types';
import { distance } from '../game/types';

export class ObjectiveSystem {
  update(controlPoint: ControlPoint, actors: Actor[], dt: number): void {
    const teamsInside = new Set<Team>();

    for (const actor of actors) {
      if (!actor.alive) {
        continue;
      }

      if (distance(actor.position, controlPoint.position) <= controlPoint.radius + actor.radius) {
        teamsInside.add(actor.team);
        actor.objectiveTime += dt;
      }
    }

    controlPoint.contested = teamsInside.size > 1;

    if (teamsInside.size === 1) {
      const owner = [...teamsInside][0];
      controlPoint.owner = owner;

      if (owner === 'blue') {
        controlPoint.blueScore = Math.min(WIN_SCORE, controlPoint.blueScore + CONTROL_SCORE_PER_SECOND * dt);
      } else {
        controlPoint.redScore = Math.min(WIN_SCORE, controlPoint.redScore + CONTROL_SCORE_PER_SECOND * dt);
      }
    }
  }
}
