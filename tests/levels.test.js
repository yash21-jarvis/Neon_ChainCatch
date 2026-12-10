import test from "node:test";
import assert from "node:assert/strict";
import { getLevel, LevelRun, starsForRun } from "../js/levels.js";

test("level data is validated and objectives unlock a win", () => {
  const run = new LevelRun(1);
  for (let i = 0; i < 10; i += 1) run.recordCatch("cyan", 20, i === 9 ? 5 : 1);
  assert.equal(run.evaluate(3), "won");
  assert.throws(() => getLevel(99), RangeError);
});

test("a missed deadline loses the run", () => {
  const run = new LevelRun(1);
  assert.equal(run.update(120), "lost");
  assert.equal(run.remaining, 0);
});

test("level two fails its glitch objective after three penalties", () => {
  const run = new LevelRun(2);
  for (let i = 0; i < 3; i += 1) run.recordGlitchPenalty();
  for (let i = 0; i < 15; i += 1) run.recordCatch("cyan", 30, 7);
  assert.equal(run.evaluate(3), "running");
});

test("completed runs receive one to three stars from score and accuracy", () => {
  const level = getLevel(1);
  assert.equal(starsForRun(level, { score: 150, highestChain: 5, accuracy: 60 }), 1);
  assert.equal(starsForRun(level, { score: 180, highestChain: 5, accuracy: 70 }), 2);
  assert.equal(starsForRun(level, { score: 230, highestChain: 8, accuracy: 90 }), 3);
});

test("objective targets can be met for every level", () => {
  for (let id = 2; id <= 5; id += 1) {
    const run = new LevelRun(id);
    const goal = run.level.objectives;
    for (let i = 0; i < goal.catches; i += 1) run.recordCatch("golden", 100, goal.chain);
    assert.equal(run.evaluate(3), "won", `level ${id} should have a completable objective set`);
  }
});
