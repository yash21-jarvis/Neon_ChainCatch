export class LevelBackground {
  constructor(width, height) {
    this.width = width;
    this.height = height;
    this.time = 0;
    this.gridOffset = 0;
  }

  update(delta) {
    this.time += delta;
    this.gridOffset = (this.gridOffset + delta * 22) % 46;
  }

  render(ctx, level) {
    if (level.background === "training") this.renderTraining(ctx);
    else this.renderGeneric(ctx);
  }

  renderTraining(ctx) {
    const { width, height } = this;
    const sky = ctx.createLinearGradient(0, 0, 0, height);
    sky.addColorStop(0, "#11183f");
    sky.addColorStop(0.65, "#25205a");
    sky.addColorStop(1, "#07152b");
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, width, height);

    ctx.save();
    ctx.globalAlpha = 0.18;
    ctx.fillStyle = "#69efff";
    ctx.beginPath();
    ctx.arc(width * 0.72, 152, 72, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    for (let x = 0; x < width; x += 53) {
      const noise = Math.abs(Math.sin(x * 3.13));
      const buildingHeight = 125 + noise * 170;
      ctx.fillStyle = x % 2 ? "#11183a" : "#161c48";
      ctx.fillRect(x, height - buildingHeight, 45, buildingHeight);
      ctx.fillStyle = x % 4 ? "rgba(65,246,255,.52)" : "rgba(167,107,255,.64)";
      for (let y = height - buildingHeight + 15; y < height - 20; y += 24) {
        const row = Math.floor(y / 24);
        if (Math.sin(x * 0.23 + row * 2.2) > -0.15) ctx.fillRect(x + 10, y, 4, 8);
        if (Math.cos(x * 0.15 + row) > 0.2) ctx.fillRect(x + 28, y, 4, 8);
      }
    }

    const horizon = height - 46;
    ctx.save();
    ctx.strokeStyle = "rgba(65,246,255,.26)";
    ctx.lineWidth = 1;
    for (let i = 0; i <= 12; i += 1) {
      const y = horizon + this.gridOffset + i * i * 2.6;
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(width, y);
      ctx.stroke();
    }
    for (let i = -10; i <= 10; i += 1) {
      ctx.beginPath();
      ctx.moveTo(width / 2 + i * 20, horizon);
      ctx.lineTo(width / 2 + i * 75, height);
      ctx.stroke();
    }
    ctx.restore();
  }

  renderGeneric(ctx) {
    const { width, height } = this;
    const gradient = ctx.createLinearGradient(0, 0, 0, height);
    gradient.addColorStop(0, "#090d25");
    gradient.addColorStop(1, "#17113b");
    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, width, height);
    ctx.strokeStyle = "rgba(65,246,255,.08)";
    for (let y = 0; y < height; y += 38) {
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(width, y);
      ctx.stroke();
    }
  }
}
