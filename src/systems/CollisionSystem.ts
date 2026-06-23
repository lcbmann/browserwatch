import { CANVAS_HEIGHT, CANVAS_WIDTH } from '../game/constants';
import type { Game } from '../game/Game';
import type { Actor, Rect, Vector2 } from '../game/types';
import { clamp } from '../game/types';

export class CollisionSystem {
  constructor(private readonly game: Game) {}

  keepActorInArena(actor: Actor): void {
    actor.position.x = clamp(actor.position.x, actor.radius, CANVAS_WIDTH - actor.radius);
    actor.position.y = clamp(actor.position.y, actor.radius, CANVAS_HEIGHT - actor.radius);
  }

  resolveActorWalls(actor: Actor): void {
    for (const wall of this.game.walls) {
      this.resolveCircleRect(actor.position, actor.radius, wall.rect);
    }
  }

  circleTouchesAnyWall(position: Vector2, radius: number): boolean {
    return this.game.walls.some((wall) => this.circleRectOverlap(position, radius, wall.rect));
  }

  circleRectOverlap(position: Vector2, radius: number, rect: Rect): boolean {
    const closestX = clamp(position.x, rect.x, rect.x + rect.width);
    const closestY = clamp(position.y, rect.y, rect.y + rect.height);
    return Math.hypot(position.x - closestX, position.y - closestY) <= radius;
  }

  hasLineOfSight(from: Vector2, to: Vector2): boolean {
    return !this.game.walls.some((wall) => this.segmentIntersectsRect(from, to, wall.rect));
  }

  private resolveCircleRect(position: Vector2, radius: number, rect: Rect): void {
    const closestX = clamp(position.x, rect.x, rect.x + rect.width);
    const closestY = clamp(position.y, rect.y, rect.y + rect.height);
    const dx = position.x - closestX;
    const dy = position.y - closestY;
    const distance = Math.hypot(dx, dy);

    if (distance > 0 && distance < radius) {
      const push = radius - distance;
      position.x += (dx / distance) * push;
      position.y += (dy / distance) * push;
      return;
    }

    if (distance === 0 && position.x >= rect.x && position.x <= rect.x + rect.width) {
      const left = Math.abs(position.x - rect.x);
      const right = Math.abs(rect.x + rect.width - position.x);
      const top = Math.abs(position.y - rect.y);
      const bottom = Math.abs(rect.y + rect.height - position.y);
      const min = Math.min(left, right, top, bottom);

      if (min === left) position.x = rect.x - radius;
      else if (min === right) position.x = rect.x + rect.width + radius;
      else if (min === top) position.y = rect.y - radius;
      else position.y = rect.y + rect.height + radius;
    }
  }

  private segmentIntersectsRect(from: Vector2, to: Vector2, rect: Rect): boolean {
    if (this.pointInRect(from, rect) || this.pointInRect(to, rect)) {
      return true;
    }

    const left = rect.x;
    const right = rect.x + rect.width;
    const top = rect.y;
    const bottom = rect.y + rect.height;

    return (
      this.segmentsIntersect(from, to, { x: left, y: top }, { x: right, y: top }) ||
      this.segmentsIntersect(from, to, { x: right, y: top }, { x: right, y: bottom }) ||
      this.segmentsIntersect(from, to, { x: right, y: bottom }, { x: left, y: bottom }) ||
      this.segmentsIntersect(from, to, { x: left, y: bottom }, { x: left, y: top })
    );
  }

  private pointInRect(point: Vector2, rect: Rect): boolean {
    return point.x >= rect.x && point.x <= rect.x + rect.width && point.y >= rect.y && point.y <= rect.y + rect.height;
  }

  private segmentsIntersect(a: Vector2, b: Vector2, c: Vector2, d: Vector2): boolean {
    const direction = (p: Vector2, q: Vector2, r: Vector2): number =>
      (r.x - p.x) * (q.y - p.y) - (q.x - p.x) * (r.y - p.y);

    const d1 = direction(c, d, a);
    const d2 = direction(c, d, b);
    const d3 = direction(a, b, c);
    const d4 = direction(a, b, d);

    return ((d1 > 0 && d2 < 0) || (d1 < 0 && d2 > 0)) && ((d3 > 0 && d4 < 0) || (d3 < 0 && d4 > 0));
  }
}
