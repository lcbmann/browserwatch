import { CANVAS_HEIGHT, CANVAS_WIDTH } from './constants';
import { normalize, vec, type Vector2 } from './types';

export class Input {
  private readonly keys = new Set<string>();
  private readonly canvas: HTMLCanvasElement;
  mouse = vec(CANVAS_WIDTH / 2, CANVAS_HEIGHT / 2);
  primaryHeld = false;
  private abilityQueued = false;
  private shiftQueued = false;
  private reloadQueued = false;
  private ultimateQueued = false;

  constructor(canvas: HTMLCanvasElement) {
    this.canvas = canvas;
    window.addEventListener('keydown', this.onKeyDown);
    window.addEventListener('keyup', this.onKeyUp);
    window.addEventListener('mousemove', this.onMouseMove);
    window.addEventListener('mousedown', this.onMouseDown);
    window.addEventListener('mouseup', this.onMouseUp);
    window.addEventListener('contextmenu', this.onContextMenu);
  }

  destroy(): void {
    window.removeEventListener('keydown', this.onKeyDown);
    window.removeEventListener('keyup', this.onKeyUp);
    window.removeEventListener('mousemove', this.onMouseMove);
    window.removeEventListener('mousedown', this.onMouseDown);
    window.removeEventListener('mouseup', this.onMouseUp);
    window.removeEventListener('contextmenu', this.onContextMenu);
  }

  getMoveVector(): Vector2 {
    const x = (this.keys.has('KeyD') ? 1 : 0) - (this.keys.has('KeyA') ? 1 : 0);
    const y = (this.keys.has('KeyS') ? 1 : 0) - (this.keys.has('KeyW') ? 1 : 0);
    return normalize({ x, y });
  }

  consumeAbility(): boolean {
    const queued = this.abilityQueued;
    this.abilityQueued = false;
    return queued;
  }

  consumeShift(): boolean {
    const queued = this.shiftQueued;
    this.shiftQueued = false;
    return queued;
  }

  consumeReload(): boolean {
    const queued = this.reloadQueued;
    this.reloadQueued = false;
    return queued;
  }

  consumeUltimate(): boolean {
    const queued = this.ultimateQueued;
    this.ultimateQueued = false;
    return queued;
  }

  private readonly onKeyDown = (event: KeyboardEvent): void => {
    this.keys.add(event.code);

    if (!event.repeat && event.code === 'KeyE') {
      this.abilityQueued = true;
    }

    if (!event.repeat && event.code === 'KeyR') {
      this.reloadQueued = true;
    }

    if (!event.repeat && event.code === 'KeyQ') {
      this.ultimateQueued = true;
    }

    if (!event.repeat && (event.code === 'ShiftLeft' || event.code === 'ShiftRight')) {
      this.shiftQueued = true;
    }
  };

  private readonly onKeyUp = (event: KeyboardEvent): void => {
    this.keys.delete(event.code);
  };

  private readonly onMouseMove = (event: MouseEvent): void => {
    const rect = this.canvas.getBoundingClientRect();
    this.mouse = {
      x: ((event.clientX - rect.left) / rect.width) * CANVAS_WIDTH,
      y: ((event.clientY - rect.top) / rect.height) * CANVAS_HEIGHT,
    };
  };

  private readonly onMouseDown = (event: MouseEvent): void => {
    if (event.button === 0) {
      this.primaryHeld = true;
    }

    if (event.button === 2) {
      this.abilityQueued = true;
    }
  };

  private readonly onMouseUp = (event: MouseEvent): void => {
    if (event.button === 0) {
      this.primaryHeld = false;
    }
  };

  private readonly onContextMenu = (event: MouseEvent): void => {
    event.preventDefault();
  };
}
