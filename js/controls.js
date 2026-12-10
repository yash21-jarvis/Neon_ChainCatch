export class Controls {
  constructor(game, player, { sensitivity = 1 } = {}) {
    this.game = game;
    this.player = player;
    this.sensitivity = sensitivity;
    this.player.sensitivity = sensitivity;
    this.keys = new Set();
    this.pointerId = null;
    this.handleKeyDown = this.handleKeyDown.bind(this);
    this.handleKeyUp = this.handleKeyUp.bind(this);
    this.handlePointerMove = this.handlePointerMove.bind(this);
    this.handlePointerDown = this.handlePointerDown.bind(this);
    this.handlePointerUp = this.handlePointerUp.bind(this);
    this.clearKeys = this.clearKeys.bind(this);
  }

  enter() {
    window.addEventListener("keydown", this.handleKeyDown);
    window.addEventListener("keyup", this.handleKeyUp);
    this.game.canvas.addEventListener("pointermove", this.handlePointerMove);
    this.game.canvas.addEventListener("pointerdown", this.handlePointerDown);
    window.addEventListener("pointerup", this.handlePointerUp);
    window.addEventListener("blur", this.clearKeys);
  }

  exit() {
    window.removeEventListener("keydown", this.handleKeyDown);
    window.removeEventListener("keyup", this.handleKeyUp);
    this.game.canvas.removeEventListener("pointermove", this.handlePointerMove);
    this.game.canvas.removeEventListener("pointerdown", this.handlePointerDown);
    window.removeEventListener("pointerup", this.handlePointerUp);
    window.removeEventListener("blur", this.clearKeys);
    this.keys.clear();
    this.pointerId = null;
  }

  getAxis() {
    const left = this.keys.has("ArrowLeft") || this.keys.has("KeyA");
    const right = this.keys.has("ArrowRight") || this.keys.has("KeyD");
    return Number(right) - Number(left);
  }

  handleKeyDown(event) {
    if (["ArrowLeft", "ArrowRight", "KeyA", "KeyD"].includes(event.code)) {
      event.preventDefault();
      this.keys.add(event.code);
    }
    if (event.code === "KeyD" && !event.repeat) {
      this.game.currentState?.toggleDebug?.();
    }
    if (event.code === "Escape") this.game.currentState?.togglePause?.();
  }

  handleKeyUp(event) {
    this.keys.delete(event.code);
  }

  handlePointerDown(event) {
    if (event.pointerType === "touch") {
      this.pointerId = event.pointerId;
      this.game.canvas.setPointerCapture(event.pointerId);
      this.trackPointer(event);
    }
  }

  handlePointerMove(event) {
    if (event.pointerType === "mouse" || event.pointerId === this.pointerId) {
      this.trackPointer(event);
    }
  }

  handlePointerUp(event) {
    if (event.pointerId === this.pointerId) this.pointerId = null;
  }

  trackPointer(event) {
    const rect = this.game.canvas.getBoundingClientRect();
    const x = (event.clientX - rect.left - this.game.offsetX) / this.game.scale;
    this.player.setTarget(x);
  }

  clearKeys() {
    this.keys.clear();
  }
}
