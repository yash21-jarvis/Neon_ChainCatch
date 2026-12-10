import { ORB_TYPES } from "./objects.js";

export function multiplierForChain(chain) {
  if (chain >= 20) return 5;
  if (chain >= 15) return 4;
  if (chain >= 10) return 3;
  if (chain >= 5) return 2;
  return 1;
}

export class Scoring {
  constructor() {
    this.reset();
  }

  reset() {
    this.score = 0;
    this.bestScore = 0;
    this.highestChain = 0;
    this.attempts = 0;
    this.correctCatches = 0;
    this.popups = [];
  }

  recordCatch(type, chain, x, y, bonus = 0, scoreBoost = 1) {
    const definition = ORB_TYPES[type];
    if (!definition) throw new Error(`Unknown scored orb type: ${type}`);
    const multiplier = multiplierForChain(chain);
    const points = (definition.points + bonus) * multiplier * scoreBoost;
    this.attempts += 1;
    this.correctCatches += 1;
    this.score += points;
    this.bestScore = Math.max(this.bestScore, this.score);
    this.highestChain = Math.max(this.highestChain, chain);
    this.popups.push({ text: `+${points}`, x, y, color: definition.color, age: 0 });
    if (multiplier > 1 && chain % 5 === 0) {
      this.popups.push({ text: `${multiplier}x CHAIN`, x, y: y - 22, color: "#ffd76b", age: 0 });
    }
    return { points, multiplier, score: this.score };
  }

  recordWrongCatch(x, y) {
    this.attempts += 1;
    this.popups.push({ text: "CHAIN BREAK", x, y, color: "#ff5574", age: 0 });
  }

  get accuracy() {
    return this.attempts ? Math.round((this.correctCatches / this.attempts) * 100) : 100;
  }

  update(delta) {
    for (const popup of this.popups) popup.age += delta;
    this.popups = this.popups.filter((popup) => popup.age < 1.15);
  }

  render(ctx) {
    ctx.save();
    ctx.textAlign = "center";
    ctx.font = "700 14px Orbitron, sans-serif";
    for (const popup of this.popups) {
      ctx.globalAlpha = Math.max(0, 1 - popup.age / 1.15);
      ctx.fillStyle = popup.color;
      ctx.shadowColor = popup.color;
      ctx.shadowBlur = 12;
      ctx.fillText(popup.text, popup.x, popup.y - popup.age * 38);
    }
    ctx.restore();
  }
}
