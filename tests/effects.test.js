import test from "node:test";
import assert from "node:assert/strict";
import { VisualEffects } from "../js/effects.js";

test("graphics quality scales catch burst particle counts", () => {
  const effects = new VisualEffects(960, 540);
  effects.setQuality("low");
  effects.burst(100, 100, "#41f6ff", 20);
  const lowCount = effects.particles.length;
  effects.particles.length = 0;
  effects.setQuality("high");
  effects.burst(100, 100, "#41f6ff", 20);
  assert.ok(effects.particles.length > lowCount);
});

test("fireworks and glitch transitions are timed effects", () => {
  const effects = new VisualEffects(960, 540);
  effects.launchFireworks(2);
  effects.glitch(1);
  effects.update(0.1);
  assert.ok(effects.particles.length > 0);
  assert.ok(effects.glitchRemaining > 0);
  effects.update(1.1);
  assert.equal(effects.glitchRemaining, 0);
});
