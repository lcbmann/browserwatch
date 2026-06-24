import type { ControlOwner, Vector2 } from '../game/types';

export class ControlPoint {
  position: Vector2;
  radius: number;
  owner: ControlOwner = 'neutral';
  contested = false;
  blueScore = 0;
  redScore = 0;

  constructor(controlPoint: { x: number; y: number; radius: number }) {
    this.position = { x: controlPoint.x, y: controlPoint.y };
    this.radius = controlPoint.radius;
  }
}
