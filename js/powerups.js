import { circleHitsCatcher } from "./collision.js";

export const POWERUP_TYPES = Object.freeze({
  timeFreeze: { label: "Time Freeze", icon: "Ⅱ", color: "#59ecff", duration: 5.5 },
  magnetCatch: { label: "Magnet Catch", icon: "◎", color: "#ff64bc", duration: 8 },
  doubleScore: { label: "Double Score", icon: "×2", color: "#ffd76b", duration: 8 },
  shield: { label: "Shield", icon: "⬡", color: "#8effbe", duration: 12 },
  energyBoost: { label: "Energy Boost", icon: "ϟ", color: "#b78cff", duration: 7 }
});

export class PowerUps {
  constructor(schedule = [], width = 960, height = 540) {
    this.schedule = schedule.map((item) => ({ ...item, spawned: false }));
    this.width = width;
    this.height = height;
    this.drops = [];
    this.effects = new Map();
  }

  updateEffects(delta) {
    for (const [type, effect] of this.effects) {
      effect.remaining = Math.max(0, effect.remaining - delta);
      if (effect.remaining === 0) this.effects.delete(type);
    }
  }

  updateDrops(delta, elapsed, player, onCollect = () => {}) {
    for (const item of this.schedule) {
      if (!item.spawned && elapsed >= item.at) {
        item.spawned = true;
        this.drops.push({
          type: item.type,
          x: 30 + Math.random() * (this.width - 60),
          y: -18,
          radius: 15,
          speed: 105,
          phase: Math.random() * Math.PI * 2
        });
      }
    }
    for (let i = this.drops.length - 1; i >= 0; i -= 1) {
      const drop = this.drops[i];
      drop.y += drop.speed * delta;
      drop.phase += delta * 4;
      if (circleHitsCatcher(drop, player)) {
        this.activate(drop.type);
        onCollect(drop.type);
        this.drops.splice(i, 1);
      } else if (drop.y - drop.radius > this.height + 20) {
        this.drops.splice(i, 1);
      }
    }
  }

  activate(type) {
    const definition = POWERUP_TYPES[type];
    if (!definition) throw new Error(`Unknown power-up: ${type}`);
    this.effects.set(type, { remaining: definition.duration, duration: definition.duration });
  }

  isActive(type) {
    return this.effects.has(type);
  }

  consumeShield() {
    if (!this.isActive("shield")) return false;
    this.effects.delete("shield");
    return true;
  }

  getActiveEffects() {
    return [...this.effects].map(([type, effect]) => ({
      type,
      ...POWERUP_TYPES[type],
      remaining: effect.remaining
    }));
  }

  render(ctx) {
    for (const drop of this.drops) {
      const definition = POWERUP_TYPES[drop.type];
      ctx.save();
      ctx.translate(drop.x, drop.y);
      ctx.rotate(Math.sin(drop.phase) * 0.12);
      ctx.shadowColor = definition.color;
      ctx.shadowBlur = 20;
      ctx.fillStyle = "rgba(12,18,42,.92)";
      ctx.strokeStyle = definition.color;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.roundRect(-drop.radius, -drop.radius, drop.radius * 2, drop.radius * 2, 6);
      ctx.fill();
      ctx.stroke();
      ctx.shadowBlur = 0;
      ctx.fillStyle = "#fff";
      ctx.font = "700 15px Orbitron, sans-serif";
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText(definition.icon, 0, 1);
      ctx.restore();
    }
  }

  clear() {
    this.drops.length = 0;
    this.effects.clear();
  }
}
