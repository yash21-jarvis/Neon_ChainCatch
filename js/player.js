export class Player {
  constructor(game) {
    this.game = game;
    this.width = 124;
    this.height = 18;
    this.x = game.width / 2;
    this.y = game.height - 68;
    this.velocity = 0;
    this.previousX = this.x;
    this.acceleration = 2100;
    this.maxSpeed = 680;
    this.sensitivity = 1;
    this.targetX = this.x;
  }

  update(delta, axis = 0, mobility = 1) {
    this.previousX = this.x;
    const minX = this.width / 2 + 20;
    const maxX = this.game.width - minX;
    if (mobility <= 0) {
      this.velocity = 0;
      this.targetX = this.x;
      return;
    }
    if (axis) {
      this.velocity += axis * this.acceleration * this.sensitivity * mobility * delta;
      const maxSpeed = this.maxSpeed * mobility;
      this.velocity = Math.max(-maxSpeed, Math.min(maxSpeed, this.velocity));
      this.targetX = this.x;
    } else {
      this.velocity *= Math.exp(-9 * delta);
    }

    if (this.targetX !== this.x && !axis) {
      const difference = this.targetX - this.x;
      this.velocity = difference * Math.min(1, 13 * delta * mobility);
    }
    this.x += this.velocity * delta;
    this.x = Math.max(minX, Math.min(maxX, this.x));
    if (this.x === minX || this.x === maxX) this.velocity = 0;
    if (Math.abs(this.velocity) < 1) this.velocity = 0;
  }

  setTarget(x) {
    this.targetX = Math.max(this.width / 2 + 20, Math.min(this.game.width - this.width / 2 - 20, x));
  }

  render(ctx) {
    ctx.save();
    ctx.translate(this.x, this.y);
    ctx.shadowColor = "#41f6ff";
    ctx.shadowBlur = 24;
    const gradient = ctx.createLinearGradient(-this.width / 2, 0, this.width / 2, 0);
    gradient.addColorStop(0, "#a76bff");
    gradient.addColorStop(0.5, "#a6ffff");
    gradient.addColorStop(1, "#41f6ff");
    ctx.fillStyle = gradient;
    ctx.beginPath();
    ctx.roundRect(-this.width / 2, -this.height / 2, this.width, this.height, 9);
    ctx.fill();
    ctx.shadowBlur = 0;
    ctx.fillStyle = "rgba(255,255,255,.82)";
    ctx.fillRect(-this.width * 0.3, -2, this.width * 0.6, 2);
    ctx.restore();
  }
}
