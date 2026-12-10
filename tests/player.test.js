import test from "node:test";
import assert from "node:assert/strict";
import { Player } from "../js/player.js";

test("player accelerates smoothly and stays inside the playfield", () => {
  const player = new Player({ width: 540, height: 1170 });
  player.update(0.1, 1);
  assert.ok(player.velocity > 0);
  for (let i = 0; i < 30; i += 1) player.update(0.1, 1);
  assert.ok(player.x <= 540 - player.width / 2 - 20);
  player.setTarget(-200);
  player.update(0.1, 0);
  assert.ok(player.x >= player.width / 2 + 20);
});
