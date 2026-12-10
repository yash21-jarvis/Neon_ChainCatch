const STORAGE_KEY = "neon-chaincatch-save-v1";

const DEFAULT_SETTINGS = Object.freeze({
  musicEnabled: true,
  effectsEnabled: true,
  musicVolume: 0.28,
  effectsVolume: 0.7,
  fullscreen: false,
  graphicsQuality: "medium",
  controlSensitivity: 1
});

function freshSave() {
  return {
    unlockedLevels: 1,
    stars: {},
    highScores: {},
    totalCompletions: 0,
    settings: { ...DEFAULT_SETTINGS }
  };
}

export class GameStorage {
  constructor(storage = globalThis.localStorage) {
    if (!storage) throw new Error("Local storage is unavailable");
    this.storage = storage;
  }

  read() {
    const serialized = this.storage.getItem(STORAGE_KEY);
    if (serialized === null) return freshSave();
    const data = JSON.parse(serialized);
    if (!data || typeof data !== "object" || !Number.isInteger(data.unlockedLevels)) {
      throw new Error("Saved game data is invalid");
    }
    return {
      ...freshSave(),
      ...data,
      stars: data.stars || {},
      highScores: data.highScores || {},
      settings: { ...DEFAULT_SETTINGS, ...(data.settings || {}) }
    };
  }

  write(data) {
    this.storage.setItem(STORAGE_KEY, JSON.stringify(data));
  }

  recordRunScore(levelId, score) {
    if (!Number.isInteger(levelId) || levelId < 1 || levelId > 5 || !Number.isFinite(score) || score < 0) {
      throw new RangeError("Invalid level or score");
    }
    const data = this.read();
    const key = String(levelId);
    data.highScores[key] = Math.max(data.highScores[key] || 0, Math.floor(score));
    this.write(data);
    return data.highScores[key];
  }

  recordLevelComplete(levelId, { score, stars }) {
    if (!Number.isInteger(levelId) || levelId < 1 || levelId > 5 ||
        !Number.isFinite(score) || score < 0 ||
        !Number.isInteger(stars) || stars < 1 || stars > 3) {
      throw new RangeError("Invalid level completion");
    }
    const data = this.read();
    const key = String(levelId);
    data.highScores[key] = Math.max(data.highScores[key] || 0, Math.floor(score));
    data.stars[key] = Math.max(data.stars[key] || 0, stars);
    data.totalCompletions += 1;
    data.unlockedLevels = Math.min(5, Math.max(data.unlockedLevels, levelId + 1));
    this.write(data);
    return data;
  }

  getLevelProgress() {
    const data = this.read();
    return Array.from({ length: 5 }, (_, index) => {
      const id = index + 1;
      return {
        id,
        unlocked: id <= data.unlockedLevels,
        stars: data.stars[String(id)] || 0,
        bestScore: data.highScores[String(id)] || 0
      };
    });
  }

  getMenuStats() {
    const data = this.read();
    return {
      highScore: Math.max(0, ...Object.values(data.highScores)),
      completed: data.totalCompletions
    };
  }

  getNextLevel() {
    return this.read().unlockedLevels;
  }

  getSettings() {
    return this.read().settings;
  }

  saveSettings(settings) {
    const data = this.read();
    data.settings = { ...data.settings, ...settings };
    this.write(data);
    return data.settings;
  }
}
