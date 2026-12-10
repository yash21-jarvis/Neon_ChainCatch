export class LevelBackground {
  constructor(width, height) {
    this.width = width;
    this.height = height;
    this.time = 0;
    this.gridOffset = 0;
    this.lightningFlash = 0;
    this.energyWave = 0;
    this.rain = [];
    this.quality = "medium";
    this.setQuality(this.quality);
  }

  setQuality(quality) {
    const counts = { low: 65, medium: 125, high: 210 };
    if (!counts[quality]) throw new RangeError(`Unknown graphics quality: ${quality}`);
    this.quality = quality;
    this.rain = Array.from({ length: counts[quality] }, () => ({
      x: Math.random() * this.width,
      y: Math.random() * this.height,
      length: Math.random() * 14 + 8,
      speed: Math.random() * 260 + 260
    }));
  }

  update(delta) {
    this.time += delta;
    this.gridOffset = (this.gridOffset + delta * 22) % 46;
    this.lightningFlash = Math.max(0, this.lightningFlash - delta);
    this.energyWave = Math.max(0, this.energyWave - delta);
    for (const drop of this.rain) {
      drop.y += drop.speed * delta;
      if (drop.y > this.height + drop.length) {
        drop.y = -drop.length;
        drop.x = Math.random() * this.width;
      }
    }
  }

  flashLightning() {
    this.lightningFlash = 0.2;
  }

  triggerWave() {
    this.energyWave = 1.8;
  }

  render(ctx, level) {
    const backgrounds = {
      training: this.renderTraining,
      chaos: this.renderChaos,
      quantum: this.renderQuantum,
      storm: this.renderStorm,
      core: this.renderCore
    };
    (backgrounds[level.background] || this.renderGeneric).call(this, ctx);
  }

  renderTraining(ctx) {
    const { width, height } = this;
    const sky = ctx.createLinearGradient(0, 0, 0, height);
    sky.addColorStop(0, "#11183f");
    sky.addColorStop(0.65, "#25205a");
    sky.addColorStop(1, "#07152b");
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, width, height);
    ctx.fillStyle = "rgba(105,239,255,.18)";
    ctx.beginPath();
    ctx.arc(width * 0.72, 152, 72, 0, Math.PI * 2);
    ctx.fill();
    for (let x = 0; x < width; x += 53) {
      const buildingHeight = 125 + Math.abs(Math.sin(x * 3.13)) * 170;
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
    ctx.strokeStyle = "rgba(65,246,255,.26)";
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

  renderChaos(ctx) {
    const { width, height } = this;
    const sky = ctx.createLinearGradient(0, 0, 0, height);
    sky.addColorStop(0, "#160d2b");
    sky.addColorStop(0.65, "#211332");
    sky.addColorStop(1, "#090c1d");
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, width, height);
    for (let x = 0; x < width; x += 74) {
      const buildingHeight = 160 + Math.abs(Math.sin(x * 0.18)) * 150;
      ctx.fillStyle = x % 3 ? "#17162e" : "#20142c";
      ctx.fillRect(x, height - buildingHeight, 66, buildingHeight);
      ctx.fillStyle = "rgba(255,66,119,.42)";
      for (let y = height - buildingHeight + 20; y < height - 20; y += 28) {
        if (Math.sin(y * 0.16 + x) > 0) ctx.fillRect(x + 12, y, 22, 4);
      }
    }
    const adX = (width - (this.time * 68) % (width + 130)) - 130;
    ctx.fillStyle = "rgba(136,70,255,.22)";
    ctx.fillRect(adX, 126, 128, 40);
    ctx.strokeStyle = "rgba(255,67,133,.78)";
    ctx.strokeRect(adX, 126, 128, 40);
    ctx.fillStyle = "#ff85b4";
    ctx.font = "700 12px Orbitron, sans-serif";
    ctx.fillText("NIGHT//SHIFT", adX + 8, 151);
  }

  renderQuantum(ctx) {
    const { width, height } = this;
    const sky = ctx.createLinearGradient(0, 0, width, height);
    sky.addColorStop(0, "#09132d");
    sky.addColorStop(0.52, "#1c1647");
    sky.addColorStop(1, "#071326");
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, width, height);
    for (let i = 0; i < 6; i += 1) {
      const x = 95 + i * 155 + Math.sin(this.time * 0.5 + i) * 18;
      const y = 120 + (i % 3) * 82 + Math.cos(this.time + i) * 12;
      ctx.strokeStyle = i % 2 ? "rgba(65,246,255,.32)" : "rgba(167,107,255,.38)";
      ctx.beginPath();
      ctx.ellipse(x, y, 35 + Math.sin(this.time + i) * 6, 12, this.time * 0.3 + i, 0, Math.PI * 2);
      ctx.stroke();
      ctx.fillStyle = "rgba(120,105,255,.12)";
      ctx.fillRect(x - 24, y - 22, 48, 44);
    }
    ctx.globalAlpha = 0.12 + Math.sin(this.time * 13) * 0.025;
    ctx.fillStyle = "#ad84ff";
    for (let y = 0; y < height; y += 6) ctx.fillRect(0, y, width, 1);
    ctx.globalAlpha = 1;
  }

  renderStorm(ctx) {
    const { width, height } = this;
    const sky = ctx.createLinearGradient(0, 0, 0, height);
    sky.addColorStop(0, "#120b25");
    sky.addColorStop(0.7, "#211332");
    sky.addColorStop(1, "#080b19");
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, width, height);
    for (let x = 0; x < width; x += 65) {
      const buildingHeight = 130 + Math.abs(Math.sin(x * 0.08)) * 190;
      ctx.fillStyle = "#141126";
      ctx.fillRect(x, height - buildingHeight, 57, buildingHeight);
      ctx.fillStyle = "rgba(178,93,255,.55)";
      for (let y = height - buildingHeight + 20; y < height - 10; y += 28) {
        if (Math.sin(y + x * 2) > 0) ctx.fillRect(x + 12, y, 4, 8);
      }
    }
    ctx.strokeStyle = "rgba(125,215,255,.44)";
    for (const drop of this.rain) {
      ctx.beginPath();
      ctx.moveTo(drop.x, drop.y);
      ctx.lineTo(drop.x - 4, drop.y + drop.length);
      ctx.stroke();
    }
    const reflection = ctx.createLinearGradient(0, height - 60, 0, height);
    reflection.addColorStop(0, "rgba(183,71,255,.08)");
    reflection.addColorStop(1, "rgba(65,246,255,.18)");
    ctx.fillStyle = reflection;
    ctx.fillRect(0, height - 60, width, 60);
    if (this.lightningFlash > 0) {
      ctx.fillStyle = `rgba(224,220,255,${this.lightningFlash * 1.8})`;
      ctx.fillRect(0, 0, width, height);
    }
  }

  renderCore(ctx) {
    const { width, height } = this;
    const sky = ctx.createRadialGradient(width / 2, height * 0.43, 35, width / 2, height * 0.43, 520);
    sky.addColorStop(0, "#54194e");
    sky.addColorStop(0.35, "#241038");
    sky.addColorStop(1, "#080817");
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, width, height);
    const cx = width / 2;
    const cy = height * 0.43;
    for (let ring = 0; ring < 4; ring += 1) {
      ctx.save();
      ctx.translate(cx, cy);
      ctx.rotate(this.time * (ring % 2 ? -0.22 : 0.18));
      ctx.strokeStyle = ring % 2 ? "rgba(255,67,118,.5)" : "rgba(167,107,255,.62)";
      ctx.lineWidth = ring === 0 ? 4 : 2;
      ctx.shadowColor = ring % 2 ? "#ff456b" : "#a76bff";
      ctx.shadowBlur = 20;
      ctx.beginPath();
      ctx.ellipse(0, 0, 95 + ring * 35, 29 + ring * 9, 0, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    }
    const reactor = ctx.createRadialGradient(cx, cy, 5, cx, cy, 62);
    reactor.addColorStop(0, "#fff2ff");
    reactor.addColorStop(0.18, "#ff5fcb");
    reactor.addColorStop(0.6, "#a334ff");
    reactor.addColorStop(1, "rgba(164,52,255,0)");
    ctx.fillStyle = reactor;
    ctx.beginPath();
    ctx.arc(cx, cy, 62, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "rgba(255,71,122,.16)";
    ctx.fillRect(0, height - 52, width, 52);
    if (this.energyWave > 0) {
      const progress = 1 - this.energyWave / 1.8;
      ctx.strokeStyle = `rgba(255,113,225,${this.energyWave / 2})`;
      ctx.lineWidth = 5;
      ctx.beginPath();
      ctx.arc(cx, cy, 70 + progress * 520, 0, Math.PI * 2);
      ctx.stroke();
    }
  }
}
