import test from "node:test";
import assert from "node:assert/strict";
import { QuantumMechanics } from "../js/hazards.js";

test("quantum teleport warns before moving an orb to another lane", () => {
  const mechanics = new QuantumMechanics(960);
  mechanics.teleportCooldown = 0;
  const orb = { x: 120, y: 200, active: true, activationId: 1, teleportWarning: false };
  const field = { active: [orb] };
  const player = { y: 470, x: 400, targetX: 400, velocity: 0 };
  mechanics.update(0.1, player, 0, field);
  assert.equal(orb.teleportWarning, true);
  assert.equal(orb.x, 120);
  mechanics.update(1.2, player, 0, field);
  assert.equal(orb.teleportWarning, false);
  assert.notEqual(orb.x, 120);
});

test("rapid movement drains energy and stationary time restores it", () => {
  const mechanics = new QuantumMechanics(960);
  const player = { velocity: 0, targetX: 400, x: 400 };
  mechanics.update(2, player, 1, { active: [] });
  assert.equal(mechanics.energy, 52);
  mechanics.update(2, player, 0, { active: [] });
  assert.equal(mechanics.energy, 82);
});
