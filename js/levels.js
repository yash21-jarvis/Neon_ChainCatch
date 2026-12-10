export const LEVELS = Object.freeze([
  {
    id: 1,
    name: "Neon Training",
    difficulty: "Easy",
    timeLimit: 120,
    fallSpeed: 145,
    spawnRate: 1.35,
    sequence: ["cyan", "purple", "blue"],
    objectives: { catches: 10, score: 150, chain: 5 },
    hazards: [],
    background: "training",
    mechanics: ["tutorial"]
  },
  {
    id: 2,
    name: "Cyber Chaos",
    difficulty: "Medium",
    timeLimit: 105,
    fallSpeed: 190,
    spawnRate: 1.05,
    sequence: ["cyan", "purple", "blue", "cyan"],
    objectives: { catches: 15, score: 300, chain: 7, maxGlitchPenalties: 2 },
    hazards: ["lasers"],
    background: "chaos",
    mechanics: ["gradual-speed", "moving-ads", "glitch-orbs"]
  },
  {
    id: 3,
    name: "Quantum Overload",
    difficulty: "Hard",
    timeLimit: 100,
    fallSpeed: 220,
    spawnRate: 0.88,
    sequence: ["purple", "cyan", "blue", "golden"],
    objectives: { catches: 20, score: 500, chain: 10, golden: 3 },
    hazards: ["portals"],
    background: "quantum",
    mechanics: ["teleport-warning", "movement-energy"]
  },
  {
    id: 4,
    name: "Neon Storm",
    difficulty: "Very Hard",
    timeLimit: 95,
    fallSpeed: 270,
    spawnRate: 0.68,
    sequence: ["cyan", "blue", "purple", "golden", "blue"],
    objectives: { catches: 25, score: 750, chain: 12, survive: true },
    hazards: ["moving-lasers", "lightning"],
    background: "storm",
    mechanics: ["rain", "speed-surges", "random-patterns"]
  },
  {
    id: 5,
    name: "Cyber Core Final Overload",
    difficulty: "Extreme",
    timeLimit: 110,
    fallSpeed: 285,
    spawnRate: 0.65,
    sequence: ["cyan", "purple", "blue", "golden", "purple"],
    objectives: { catches: 30, score: 1000, chain: 15, golden: 5 },
    hazards: ["core-waves", "glitch-groups"],
    background: "core",
    mechanics: ["core-overload", "sequence-shift", "glitch-attack", "energy-rush"]
  }
]);

export function getLevel(id) {
  const level = LEVELS.find((item) => item.id === Number(id));
  if (!level) throw new RangeError(`Unknown level: ${id}`);
  return level;
}

export class LevelRun {
  constructor(levelId) {
    this.load(levelId);
  }

  load(levelId) {
    this.level = getLevel(levelId);
    this.remaining = this.level.timeLimit;
    this.elapsed = 0;
    this.progress = { catches: 0, score: 0, chain: 0, golden: 0, glitchPenalties: 0 };
    this.status = "running";
  }

  update(delta) {
    if (this.status !== "running") return this.status;
    this.elapsed += delta;
    this.remaining = Math.max(0, this.remaining - delta);
    if (this.remaining === 0) this.status = "lost";
    return this.status;
  }

  recordCatch(type, points, chain) {
    if (this.status !== "running") return;
    this.progress.catches += 1;
    this.progress.score += points;
    this.progress.chain = Math.max(this.progress.chain, chain);
    if (type === "golden") this.progress.golden += 1;
  }

  recordGlitchPenalty() {
    this.progress.glitchPenalties += 1;
  }

  meetsObjectives(lives) {
    const goal = this.level.objectives;
    const progress = this.progress;
    return (
      progress.catches >= (goal.catches || 0) &&
      progress.score >= (goal.score || 0) &&
      progress.chain >= (goal.chain || 0) &&
      progress.golden >= (goal.golden || 0) &&
      progress.glitchPenalties <= (goal.maxGlitchPenalties ?? Infinity) &&
      (!goal.survive || lives > 0)
    );
  }

  evaluate(lives) {
    if (this.status === "running" && this.meetsObjectives(lives)) this.status = "won";
    return this.status;
  }

  reset() {
    this.load(this.level.id);
  }
}
