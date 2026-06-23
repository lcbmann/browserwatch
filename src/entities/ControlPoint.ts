import { CONTROL_POINT } from '../game/constants';
import type { ControlOwner, Vector2 } from '../game/types';

export class ControlPoint {
  position: Vector2 = { x: CONTROL_POINT.x, y: CONTROL_POINT.y };
  radius = CONTROL_POINT.radius;
  owner: ControlOwner = 'neutral';
  contested = false;
  blueScore = 0;
  redScore = 0;
}
