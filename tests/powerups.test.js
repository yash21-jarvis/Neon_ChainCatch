import test from "node:test";
import assert from "node:assert/strict";
import { POWERUP_TYPES, PowerUps } from "../js/powerups.js";
import { Scoring } from "../js/scoring.js";

test("power-ups expire and the shield absorbs exactly one penalty", () => {
  const powerups = new PowerUps();
  powerups.activate("shield");
  assert.equal(powerups.consumeShield(), true);
  assert.equal(powerups.consumeShield(), false);
  powerups.activate("timeFreeze");
  powerups.updateEffects(5.5);
  assert.equal(powerups.isActive("timeFreeze"), false);
});

test("double score combines with the chain multiplier", () => {
  const powerups = new PowerUps();
  const scoring = new Scoring();
  powerups.activate("doubleScore");
  assert.equal(scoring.recordCatch("blue", 5, 0, 0, 0, 2).points, 60);
});

test("all five power-ups can be activated and are exposed to the HUD", () => {
  const powerups = new PowerUps();
  for (const type of Object.keys(POWERUP_TYPES)) powerups.activate(type);
  assert.equal(powerups.getActiveEffects().length, 5);
  assert.equal(powerups.isActive("magnetCatch"), true);
  assert.equal(powerups.isActive("energyBoost"), true);
});
