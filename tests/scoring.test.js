import test from "node:test";
import assert from "node:assert/strict";
import { multiplierForChain, Scoring } from "../js/scoring.js";

test("chain multipliers follow the score bands", () => {
  assert.deepEqual(
    [1, 4, 5, 9, 10, 14, 15, 19, 20, 42].map(multiplierForChain),
    [1, 1, 2, 2, 3, 3, 4, 4, 5, 5]
  );
});

test("correct catches apply the chain multiplier and track accuracy", () => {
  const scoring = new Scoring();
  assert.deepEqual(scoring.recordCatch("cyan", 5, 100, 200), {
    points: 20,
    multiplier: 2,
    score: 20
  });
  scoring.recordWrongCatch(100, 200);
  assert.equal(scoring.accuracy, 50);
  assert.equal(scoring.highestChain, 5);
});
