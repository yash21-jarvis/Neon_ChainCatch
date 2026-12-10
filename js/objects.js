export const ORB_TYPES = Object.freeze({
  cyan: { label: "Cyan", points: 10, color: "#41f6ff", radius: 13 },
  purple: { label: "Purple", points: 20, color: "#bb75ff", radius: 13 },
  blue: { label: "Blue", points: 15, color: "#568dff", radius: 13 },
  golden: { label: "Golden", points: 30, color: "#ffd76b", radius: 15 },
  glitch: { label: "Red Glitch", points: 0, color: "#ff456b", radius: 15 }
});

class Orb {
  constructor() {
    this.active = false;
  }

  reset(type, x, y, speed, radius) {
    this.activationId = (this.activationId || 0) + 1;
    this.type = type;
    this.x = x;
    this.y = y;
    this.speed = speed;
    this.radius = radius;
    this.phase = Math.random() * Math.PI * 2;
    this.teleportWarning = false;
    this.active = true;
  }

  update(delta, speedScale = 1) {
    this.y += this.speed * speedScale * delta;
    this.phase += delta * 4;
  }

  render(ctx) {
    const type = ORB_TYPES[this.type];
    ctx.save();
    ctx.globalAlpha = this.type === "glitch" ? 0.8 + Math.sin(this.phase * 7) * 0.2 : 1;
    ctx.shadowColor = type.color;
    ctx.shadowBlur = this.type === "golden" ? 28 : 19;
    const gradient = ctx.createRadialGradient(
      this.x - this.radius * 0.35,
      this.y - this.radius * 0.4,
      1,
      this.x,
      this.y,
      this.radius
    );
    gradient.addColorStop(0, "#ffffff");
    gradient.addColorStop(0.24, type.color);
    gradient.addColorStop(1, `${type.color}66`);
    ctx.fillStyle = gradient;
    ctx.beginPath();
    ctx.arc(this.x, this.y, this.radius, 0, Math.PI * 2);
    ctx.fill();
    if (this.type === "glitch") {
      ctx.shadowBlur = 0;
      ctx.fillStyle = "#fff";
      ctx.fillRect(this.x - this.radius * 1.2, this.y - 2, this.radius * 2.4, 2);
    }
    if (this.teleportWarning) {
      ctx.setLineDash([4, 4]);
      ctx.strokeStyle = "#b8a0ff";
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(this.x, this.y, this.radius + 9 + Math.sin(this.phase * 4) * 2, 0, Math.PI * 2);
      ctx.stroke();
      ctx.setLineDash([]);
    }
    ctx.restore();
  }
}

export class OrbField {
  constructor(width, height) {
    this.width = width;
    this.height = height;
    this.active = [];
    this.pool = [];
    this.spawnTimer = 0;
    this.spawnInterval = 1.1;
    this.fallSpeed = 180;
    this.speedScale = 1;
    this.weights = { cyan: 0.38, purple: 0.28, blue: 0.25, golden: 0.09 };
    this.onSpawn = null;
  }

  configure({ spawnInterval, fallSpeed, speedScale, weights } = {}) {
    if (spawnInterval !== undefined) this.spawnInterval = Math.max(0.15, spawnInterval);
    if (fallSpeed !== undefined) this.fallSpeed = fallSpeed;
    if (speedScale !== undefined) this.speedScale = speedScale;
    if (weights) this.weights = { ...weights };
  }

  update(delta) {
    this.spawnTimer += delta;
    while (this.spawnTimer >= this.spawnInterval) {
      this.spawnTimer -= this.spawnInterval;
      this.spawn();
    }
    for (let i = this.active.length - 1; i >= 0; i -= 1) {
      const orb = this.active[i];
      orb.update(delta, this.speedScale);
      if (orb.y - orb.radius > this.height) this.releaseAt(i);
    }
  }

  spawn(type = this.chooseType()) {
    const definition = ORB_TYPES[type];
    if (!definition) throw new Error(`Unknown orb type: ${type}`);
    const radius = definition.radius;
    const x = radius + Math.random() * Math.max(0, this.width - radius * 2);
    const orb = this.pool.pop() || new Orb();
    orb.reset(type, x, -radius, this.fallSpeed, radius);
    this.active.push(orb);
    this.onSpawn?.(orb);
    return orb;
  }

  release(orb) {
    const index = this.active.indexOf(orb);
    if (index >= 0) this.releaseAt(index);
  }

  releaseAt(index) {
    const [orb] = this.active.splice(index, 1);
    orb.active = false;
    this.pool.push(orb);
  }

  chooseType() {
    const entries = Object.entries(this.weights).filter(([, weight]) => weight > 0);
    const total = entries.reduce((sum, [, weight]) => sum + weight, 0);
    let choice = Math.random() * total;
    for (const [type, weight] of entries) {
      choice -= weight;
      if (choice <= 0) return type;
    }
    return entries[0]?.[0] || "cyan";
  }

  clear() {
    while (this.active.length) this.releaseAt(this.active.length - 1);
    this.spawnTimer = 0;
  }

  render(ctx) {
    for (const orb of this.active) orb.render(ctx);
  }
}
