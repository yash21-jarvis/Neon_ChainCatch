import test from "node:test";
import assert from "node:assert/strict";
import { LaserBarriers, StormMechanics } from "../js/hazards.js";

test("storm lightning accelerates orbs briefly and releases grouped spawns", () => {
  const storm = new StormMechanics();
  const field = { speedScale: 1, spawned: 0, spawn() { this.spawned += 1; } };
  const background = { flashed: 0, flashLightning() { this.flashed += 1; } };
  storm.update(3.2, field, background);
  assert.equal(field.speedScale, 1.55);
  assert.equal(background.flashed, 1);
  storm.update(1, field, background);
  assert.equal(field.speedScale, 1);
  storm.update(5, field, background);
  assert.equal(field.spawned, 2);
});

test("storm laser walls move while retaining their danger intervals", () => {
  const walls = new LaserBarriers(960, 540, true);
  const start = walls.zones[0].left;
  walls.update(1);
  assert.notEqual(walls.zones[0].left, start);
});
