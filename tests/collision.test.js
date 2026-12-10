import test from "node:test";
import assert from "node:assert/strict";
import { SequenceLogic, circleHitsCatcher, resolveCollisions } from "../js/collision.js";
import { OrbField } from "../js/objects.js";

test("correct catches advance the sequence and a required miss reduces the chain", () => {
  const sequence = new SequenceLogic(["cyan", "purple", "blue"]);
  assert.equal(sequence.catch({ type: "cyan" }).correct, true);
  assert.equal(sequence.catch({ type: "purple" }).chain, 2);
  assert.equal(sequence.miss({ type: "blue" }), true);
  assert.equal(sequence.chain, 1);
  assert.equal(sequence.requiredType, "cyan");
});

test("wrong catches break the chain and restart the required order", () => {
  const sequence = new SequenceLogic(["cyan", "purple", "blue"]);
  sequence.catch({ type: "cyan" });
  assert.equal(sequence.catch({ type: "blue" }).correct, false);
  assert.equal(sequence.chain, 0);
  assert.equal(sequence.requiredType, "cyan");
});

test("circle-to-catcher collision resolves and returns caught orbs to the pool", () => {
  const field = new OrbField(960, 540);
  const player = { x: 480, y: 460, width: 124, height: 18 };
  const sequence = new SequenceLogic(["cyan"]);
  const orb = field.spawn("cyan");
  orb.x = player.x;
  orb.y = 447;
  assert.equal(circleHitsCatcher(orb, player), true);
  let caught = 0;
  resolveCollisions(field, player, sequence, () => { caught += 1; });
  assert.equal(caught, 1);
  assert.equal(field.active.length, 0);
  assert.equal(field.pool.length, 1);
});
