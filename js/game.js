export class Game {
  constructor(canvas, screenLayer) {
    this.canvas = canvas;
    this.ctx = canvas.getContext("2d");
    this.screenLayer = screenLayer;
    this.width = 960;
    this.height = 540;
    this.scale = 1;
    this.offsetX = 0;
    this.offsetY = 0;
    this.states = new Map();
    this.currentState = null;
    this.stateName = "";
    this.lastTime = 0;
    this.running = false;
    this.frame = this.frame.bind(this);
    this.resize = this.resize.bind(this);
    window.addEventListener("resize", this.resize);
    this.resize();
  }

  addState(name, state) {
    this.states.set(name, state);
    return this;
  }

  changeState(name, payload) {
    const next = this.states.get(name);
    if (!next) throw new Error(`Unknown game state: ${name}`);
    this.currentState?.exit?.();
    this.currentState = next;
    this.stateName = name;
    this.currentState.enter?.(payload);
  }

  resize() {
    const ratio = window.devicePixelRatio || 1;
    const viewportWidth = window.innerWidth;
    const viewportHeight = window.innerHeight;
    const portrait = viewportHeight > viewportWidth;
    this.width = portrait ? 540 : 960;
    this.height = portrait ? 1170 : 540;
    this.canvas.width = Math.round(viewportWidth * ratio);
    this.canvas.height = Math.round(viewportHeight * ratio);
    this.scale = Math.min(viewportWidth / this.width, viewportHeight / this.height);
    this.offsetX = (viewportWidth - this.width * this.scale) / 2;
    this.offsetY = (viewportHeight - this.height * this.scale) / 2;
    this.ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
    this.ctx.fillStyle = "#070b1d";
    this.ctx.fillRect(0, 0, viewportWidth, viewportHeight);
    this.ctx.setTransform(
      ratio * this.scale,
      0,
      0,
      ratio * this.scale,
      ratio * this.offsetX,
      ratio * this.offsetY
    );
    this.currentState?.resize?.(this.width, this.height);
  }

  start(initialState = "menu") {
    if (this.running) return;
    this.running = true;
    this.changeState(initialState);
    this.lastTime = performance.now();
    requestAnimationFrame(this.frame);
  }

  stop() {
    this.running = false;
  }

  frame(timestamp) {
    if (!this.running) return;
    const delta = Math.min((timestamp - this.lastTime) / 1000, 0.05);
    this.lastTime = timestamp;
    this.ctx.setTransform(1, 0, 0, 1, 0, 0);
    this.ctx.fillStyle = "#070b1d";
    this.ctx.fillRect(0, 0, this.canvas.width, this.canvas.height);
    this.ctx.setTransform(
      (window.devicePixelRatio || 1) * this.scale,
      0,
      0,
      (window.devicePixelRatio || 1) * this.scale,
      (window.devicePixelRatio || 1) * this.offsetX,
      (window.devicePixelRatio || 1) * this.offsetY
    );
    this.currentState?.update?.(delta);
    this.currentState?.render?.(this.ctx, delta);
    requestAnimationFrame(this.frame);
  }
}
