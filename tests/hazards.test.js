import test from "node:test";
import assert from "node:assert/strict";
import { LaserBarriers } from "../js/hazards.js";

test("laser barriers stop the catcher only during an active pulse", () => {
  const barriers = new LaserBarriers(960, 540);
  const player = { x: 300, previousX: 200, width: 124, velocity: 150, targetX: 300 };
  barriers.resolvePlayer(player);
  assert.equal(player.x, 300);
  barriers.update(3.1);
  barriers.resolvePlayer(player);
  assert.equal(player.x, barriers.zones[0].left - player.width / 2);
  assert.equal(player.velocity, 0);
});
