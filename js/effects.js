const QUALITY = Object.freeze({ low: 0.55, medium: 1, high: 1.65 });

export class VisualEffects {
  constructor(width, height) {
    this.width = width;
    this.height = height;
    this.quality = "medium";
    this.particles = [];
    this.trail = [];
    this.fireworksRemaining = 0;
    this.fireworkTimer = 0;
    this.glitchRemaining = 0;
  }

  setQuality(quality) {
    if (!QUALITY[quality]) throw new RangeError(`Unknown graphics quality: ${quality}`);
    this.quality = quality;
  }

  burst(x, y, color, count = 14) {
    const particleCount = Math.max(4, Math.round(count * QUALITY[this.quality]));
    for (let i = 0; i < particleCount; i += 1) {
      const angle = Math.random() * Math.PI * 2;
      const speed = 40 + Math.random() * 170;
      this.particles.push({
        x,
        y,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed,
        size: Math.random() * 3 + 1,
        color,
        life: 0.5 + Math.random() * 0.55,
        maxLife: 1.05
      });
    }
  }

  track(x, y) {
    const last = this.trail[this.trail.length - 1];
    if (!last || Math.abs(last.x - x) > 3) this.trail.push({ x, y, life: 0.34 });
    if (this.trail.length > 12) this.trail.shift();
  }

  launchFireworks(duration = 4) {
    this.fireworksRemaining = duration;
    this.fireworkTimer = 0;
  }

  glitch(duration = 0.65) {
    this.glitchRemaining = Math.max(this.glitchRemaining, duration);
  }

  update(delta) {
    this.glitchRemaining = Math.max(0, this.glitchRemaining - delta);
    this.fireworksRemaining = Math.max(0, this.fireworksRemaining - delta);
    this.fireworkTimer -= delta;
    if (this.fireworksRemaining > 0 && this.fireworkTimer <= 0) {
      const colors = ["#41f6ff", "#ff4f9a", "#ffd76b", "#a76bff"];
      this.burst(
        90 + Math.random() * (this.width - 180),
        80 + Math.random() * (this.height * 0.48),
        colors[Math.floor(Math.random() * colors.length)],
        25
      );
      this.fireworkTimer = 0.28 + Math.random() * 0.3;
    }
    for (const particle of this.particles) {
      particle.life -= delta;
      particle.x += particle.vx * delta;
      particle.y += particle.vy * delta;
      particle.vy += 100 * delta;
      particle.vx *= Math.exp(-1.5 * delta);
    }
    this.particles = this.particles.filter((particle) => particle.life > 0);
    for (const point of this.trail) point.life -= delta;
    this.trail = this.trail.filter((point) => point.life > 0);
  }

  render(ctx) {
    ctx.save();
    for (let i = 1; i < this.trail.length; i += 1) {
      const a = this.trail[i - 1];
      const b = this.trail[i];
      ctx.globalAlpha = Math.min(a.life, b.life) / 0.34;
      ctx.strokeStyle = "#41f6ff";
      ctx.lineWidth = 9 * ctx.globalAlpha;
      ctx.shadowColor = "#41f6ff";
      ctx.shadowBlur = 16;
      ctx.beginPath();
      ctx.moveTo(a.x, a.y);
      ctx.lineTo(b.x, b.y);
      ctx.stroke();
    }
    for (const particle of this.particles) {
      ctx.globalAlpha = Math.max(0, particle.life / particle.maxLife);
      ctx.fillStyle = particle.color;
      ctx.shadowColor = particle.color;
      ctx.shadowBlur = 12;
      ctx.beginPath();
      ctx.arc(particle.x, particle.y, particle.size, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();

    if (this.glitchRemaining > 0) {
      ctx.save();
      ctx.globalAlpha = Math.min(0.58, this.glitchRemaining);
      for (let i = 0; i < 9; i += 1) {
        const y = Math.random() * this.height;
        const height = 2 + Math.random() * 12;
        ctx.fillStyle = i % 2 ? "#ff315d" : "#41f6ff";
        ctx.fillRect((Math.random() - 0.5) * 50, y, this.width, height);
      }
      ctx.restore();
    }
  }
}
