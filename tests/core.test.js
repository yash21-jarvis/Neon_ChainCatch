import test from "node:test";
import assert from "node:assert/strict";
import { SequenceLogic } from "../js/collision.js";
import { CoreMechanics } from "../js/hazards.js";
import { Scoring } from "../js/scoring.js";

test("core overload, sequence shift, grouped glitch attack, and rush trigger", () => {
  const core = new CoreMechanics();
  core.overloadIn = 0.1;
  core.shiftIn = 0.1;
  core.glitchIn = 0.1;
  const sequence = new SequenceLogic(["cyan", "purple", "blue"]);
  const run = { remaining: 19, level: { spawnRate: 0.65 } };
  const field = { speedScale: 1, spawnInterval: 0.65, types: [], spawn(type) { this.types.push(type); } };
  const background = { waves: 0, triggerWave() { this.waves += 1; } };
  const messages = [];
  core.update(0.1, run, field, sequence, background, (message) => messages.push(message));
  assert.deepEqual(sequence.sequence, ["purple", "blue", "cyan"]);
  assert.equal(field.speedScale, 1.7);
  assert.equal(field.types.length, 3);
  assert.ok(core.finalRush);
  assert.ok(background.waves);
  assert.ok(messages.some((message) => message.includes("SEQUENCE SHIFT")));
});

test("final rush awards bonus base points before applying the chain multiplier", () => {
  const scoring = new Scoring();
  assert.equal(scoring.recordCatch("cyan", 5, 0, 0, 10).points, 40);
});
