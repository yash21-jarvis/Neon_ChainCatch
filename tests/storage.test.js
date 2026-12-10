import test from "node:test";
import assert from "node:assert/strict";
import { GameStorage } from "../js/storage.js";

class MemoryStorage {
  constructor() {
    this.values = new Map();
  }
  getItem(key) {
    return this.values.get(key) ?? null;
  }
  setItem(key, value) {
    this.values.set(key, value);
  }
}

test("level completion stores best score, stars, totals, and unlocks in order", () => {
  const store = new GameStorage(new MemoryStorage());
  store.recordLevelComplete(1, { score: 200, stars: 2 });
  store.recordLevelComplete(1, { score: 180, stars: 3 });
  const progress = store.getLevelProgress();
  assert.equal(progress[0].bestScore, 200);
  assert.equal(progress[0].stars, 3);
  assert.equal(progress[1].unlocked, true);
  assert.equal(progress[2].unlocked, false);
  assert.equal(store.getMenuStats().completed, 2);
});

test("run scores persist even when a level is not completed", () => {
  const store = new GameStorage(new MemoryStorage());
  store.recordRunScore(3, 450);
  assert.equal(store.getLevelProgress()[2].bestScore, 450);
  assert.equal(store.getLevelProgress()[2].unlocked, false);
});

test("settings validation rejects unsupported quality and out-of-range controls", () => {
  const store = new GameStorage(new MemoryStorage());
  assert.throws(() => store.saveSettings({ graphicsQuality: "ultra" }), RangeError);
  assert.throws(() => store.saveSettings({ controlSensitivity: 2 }), RangeError);
  assert.equal(store.getSettings().graphicsQuality, "medium");
});
