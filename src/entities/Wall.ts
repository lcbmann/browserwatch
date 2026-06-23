import type { Rect } from '../game/types';

export class Wall {
  rect: Rect;

  constructor(rect: Rect) {
    this.rect = rect;
  }
}
