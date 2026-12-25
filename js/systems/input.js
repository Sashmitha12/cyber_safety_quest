/* ==========================================================
   CYBER SAFETY QUEST — Keyboard, Mouse & Mobile Touch Input
   ========================================================== */

export class InputManager {
  constructor(canvas, callbacks = {}) {
    this.canvas = canvas;
    this.callbacks = callbacks;
    this.keys = new Set();
    this.touchLeft = false;
    this.touchRight = false;
    this.pointerActive = false;
    this.pointerTargetX = null;

    this.handleKeyDown = this.handleKeyDown.bind(this);
    this.handleKeyUp = this.handleKeyUp.bind(this);
    this.handlePointerDown = this.handlePointerDown.bind(this);
    this.handlePointerMove = this.handlePointerMove.bind(this);
    this.handlePointerUp = this.handlePointerUp.bind(this);

    window.addEventListener("keydown", this.handleKeyDown, { passive: false });
    window.addEventListener("keyup", this.handleKeyUp);
    canvas.addEventListener("pointerdown", this.handlePointerDown);
    canvas.addEventListener("pointermove", this.handlePointerMove);
    window.addEventListener("pointerup", this.handlePointerUp);
    window.addEventListener("pointercancel", this.handlePointerUp);
  }

  destroy() {
    window.removeEventListener("keydown", this.handleKeyDown);
    window.removeEventListener("keyup", this.handleKeyUp);
    this.canvas.removeEventListener("pointerdown", this.handlePointerDown);
    this.canvas.removeEventListener("pointermove", this.handlePointerMove);
    window.removeEventListener("pointerup", this.handlePointerUp);
    window.removeEventListener("pointercancel", this.handlePointerUp);
  }

  handleKeyDown(e) {
    const code = e.code;
    if (["ArrowLeft", "ArrowRight", "ArrowUp", "ArrowDown", "Space"].includes(code)) {
      e.preventDefault();
    }
    const alreadyDown = this.keys.has(code);
    this.keys.add(code);

    if (alreadyDown) return;

    if (code === "Space") {
      this.callbacks.onPulse?.();
    } else if (code === "Digit1" || code === "KeyZ") {
      this.callbacks.onClassify?.(true);
    } else if (code === "Digit2" || code === "KeyX") {
      this.callbacks.onClassify?.(false);
    } else if (code === "KeyP" || code === "Escape") {
      this.callbacks.onPauseToggle?.();
    } else if (code === "KeyM") {
      this.callbacks.onMuteToggle?.();
    }
  }

  handleKeyUp(e) {
    this.keys.delete(e.code);
  }

  handlePointerDown(e) {
    const rect = this.canvas.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;

    // Give game a chance to select/lock a clicked card directly
    const hitCard = this.callbacks.onCanvasTap?.(x, y);
    if (hitCard) return;

    this.pointerActive = true;
    this.pointerTargetX = x;
  }

  handlePointerMove(e) {
    if (!this.pointerActive) return;
    const rect = this.canvas.getBoundingClientRect();
    this.pointerTargetX = e.clientX - rect.left;
  }

  handlePointerUp() {
    this.pointerActive = false;
    this.pointerTargetX = null;
  }

  setTouchMove(dir, active) {
    if (dir === "left") this.touchLeft = active;
    if (dir === "right") this.touchRight = active;
  }

  getAxis() {
    let x = 0;
    let y = 0;
    if (this.keys.has("ArrowLeft") || this.keys.has("KeyA") || this.touchLeft) x -= 1;
    if (this.keys.has("ArrowRight") || this.keys.has("KeyD") || this.touchRight) x += 1;
    if (this.keys.has("ArrowUp") || this.keys.has("KeyW")) y -= 1;
    if (this.keys.has("ArrowDown") || this.keys.has("KeyS")) y += 1;
    return {
      x,
      y,
      dash: this.keys.has("ShiftLeft") || this.keys.has("ShiftRight"),
      pointerTargetX: this.pointerTargetX,
    };
  }
}
