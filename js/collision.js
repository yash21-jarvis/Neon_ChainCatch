export class SequenceLogic {
  constructor(sequence = ["cyan", "purple", "blue"]) {
    this.setSequence(sequence);
    this.chain = 0;
    this.highestChain = 0;
    this.catches = 0;
    this.wrongCatches = 0;
    this.missedRequired = 0;
  }

  setSequence(sequence) {
    if (!Array.isArray(sequence) || sequence.length === 0) {
      throw new Error("A required sequence must contain at least one orb type");
    }
    this.sequence = [...sequence];
    this.pointer = 0;
  }

  get requiredType() {
    return this.sequence[this.pointer];
  }

  catch(orb) {
    this.catches += 1;
    if (orb.type !== this.requiredType) {
      this.wrongCatches += 1;
      this.chain = 0;
      this.pointer = 0;
      return { correct: false, chain: 0, expected: this.requiredType };
    }
    this.chain += 1;
    this.highestChain = Math.max(this.highestChain, this.chain);
    this.pointer = (this.pointer + 1) % this.sequence.length;
    return { correct: true, chain: this.chain, completedSequence: this.pointer === 0 };
  }

  miss(orb) {
    if (orb.type !== this.requiredType) return false;
    this.missedRequired += 1;
    this.chain = Math.max(0, this.chain - 1);
    this.pointer = 0;
    return true;
  }
}

export function circleHitsCatcher(orb, player) {
  const halfWidth = player.width / 2;
  const halfHeight = player.height / 2;
  const dx = Math.max(Math.abs(orb.x - player.x) - halfWidth, 0);
  const dy = Math.max(Math.abs(orb.y - player.y) - halfHeight, 0);
  return dx * dx + dy * dy <= orb.radius * orb.radius;
}

export function resolveCollisions(field, player, sequence, onCatch = () => {}, onMiss = () => {}) {
  for (let i = field.active.length - 1; i >= 0; i -= 1) {
    const orb = field.active[i];
    if (circleHitsCatcher(orb, player)) {
      const result = sequence.catch(orb);
      onCatch(orb, result);
      field.releaseAt(i);
    } else if (orb.y - orb.radius > player.y + player.height / 2) {
      const requiredMiss = sequence.miss(orb);
      onMiss(orb, requiredMiss);
      field.releaseAt(i);
    }
  }
}
