/**
 * Captures keyboard (WASD, Shift, E) and mouse look (Pointer Lock + drag fallback)
 * without touching Vue reactivity.
 */
export class InputManager {
  constructor(canvas, options = {}) {
    this.canvas = canvas;
    this.onPointerLockChange = options.onPointerLockChange || null;
    this.onEscapeKey = options.onEscapeKey || null;

    this.keys = new Set();
    this.isPointerLocked = false;
    this._isDragging = false;
    this._mouseDeltaX = 0;
    this._mouseDeltaY = 0;
    this._interactQueued = false;
    this._enabled = true;

    this._onKeyDown = this._handleKeyDown.bind(this);
    this._onKeyUp = this._handleKeyUp.bind(this);
    this._onMouseMove = this._handleMouseMove.bind(this);
    this._onMouseDown = this._handleMouseDown.bind(this);
    this._onMouseUp = this._handleMouseUp.bind(this);
    this._onPointerLockChange = this._handlePointerLockChange.bind(this);
    this._onBlur = this.clearKeys.bind(this);

    window.addEventListener('keydown', this._onKeyDown);
    window.addEventListener('keyup', this._onKeyUp);
    window.addEventListener('mousemove', this._onMouseMove);
    window.addEventListener('mouseup', this._onMouseUp);
    window.addEventListener('blur', this._onBlur);
    document.addEventListener('pointerlockchange', this._onPointerLockChange);
    this.canvas.addEventListener('mousedown', this._onMouseDown);
  }

  setEnabled(enabled) {
    this._enabled = enabled;
    if (!enabled) {
      this.clearKeys();
      this._isDragging = false;
      this._mouseDeltaX = 0;
      this._mouseDeltaY = 0;
      this._interactQueued = false;
    }
  }

  requestPointerLock() {
    if (!this.canvas || document.pointerLockElement === this.canvas) {
      return;
    }
    if (typeof this.canvas.requestPointerLock === 'function') {
      try {
        const result = this.canvas.requestPointerLock();
        if (result && typeof result.catch === 'function') {
          result.catch(() => {});
        }
      } catch {
        // Fallback drag look remains active if browser blocks pointer lock
      }
    }
  }

  exitPointerLock() {
    if (document.pointerLockElement === this.canvas && typeof document.exitPointerLock === 'function') {
      document.exitPointerLock();
    }
  }

  clearKeys() {
    this.keys.clear();
  }

  getMoveInput() {
    if (!this._enabled) {
      return { forward: 0, right: 0, sprint: false };
    }

    let forward = 0;
    let right = 0;

    if (this.keys.has('KeyW') || this.keys.has('ArrowUp')) {
      forward += 1;
    }
    if (this.keys.has('KeyS') || this.keys.has('ArrowDown')) {
      forward -= 1;
    }
    if (this.keys.has('KeyD') || this.keys.has('ArrowRight')) {
      right += 1;
    }
    if (this.keys.has('KeyA') || this.keys.has('ArrowLeft')) {
      right -= 1;
    }

    const sprint = this.keys.has('ShiftLeft') || this.keys.has('ShiftRight');
    return { forward, right, sprint };
  }

  consumeMouseDelta() {
    const dx = this._mouseDeltaX;
    const dy = this._mouseDeltaY;
    this._mouseDeltaX = 0;
    this._mouseDeltaY = 0;
    return { dx, dy };
  }

  consumeInteractPressed() {
    const pressed = this._interactQueued;
    this._interactQueued = false;
    return pressed;
  }

  _handleKeyDown(event) {
    if (event.code === 'Escape') {
      if (typeof this.onEscapeKey === 'function') {
        this.onEscapeKey();
      }
      return;
    }

    if (!this._enabled) {
      return;
    }

    if (event.code === 'KeyE' && !event.repeat) {
      this._interactQueued = true;
    }

    this.keys.add(event.code);
  }

  _handleKeyUp(event) {
    this.keys.delete(event.code);
  }

  _handleMouseDown(event) {
    if (!this._enabled) {
      return;
    }
    if (event.button === 0) {
      this._isDragging = true;
      if (!this.isPointerLocked) {
        this.requestPointerLock();
      }
    }
  }

  _handleMouseUp() {
    this._isDragging = false;
  }

  _handleMouseMove(event) {
    if (!this._enabled) {
      return;
    }
    if (this.isPointerLocked || this._isDragging) {
      this._mouseDeltaX += event.movementX || 0;
      this._mouseDeltaY += event.movementY || 0;
    }
  }

  _handlePointerLockChange() {
    const locked = document.pointerLockElement === this.canvas;
    const changed = locked !== this.isPointerLocked;
    this.isPointerLocked = locked;
    if (!locked) {
      this._isDragging = false;
      this.clearKeys();
    }
    if (changed && typeof this.onPointerLockChange === 'function') {
      this.onPointerLockChange(locked);
    }
  }

  dispose() {
    this.exitPointerLock();
    window.removeEventListener('keydown', this._onKeyDown);
    window.removeEventListener('keyup', this._onKeyUp);
    window.removeEventListener('mousemove', this._onMouseMove);
    window.removeEventListener('mouseup', this._onMouseUp);
    window.removeEventListener('blur', this._onBlur);
    document.removeEventListener('pointerlockchange', this._onPointerLockChange);
    this.canvas.removeEventListener('mousedown', this._onMouseDown);
    this.keys.clear();
  }
}
