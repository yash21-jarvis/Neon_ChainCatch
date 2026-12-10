import test from "node:test";
import assert from "node:assert/strict";
import { AudioSystem } from "../js/audio.js";

test("audio toggles suppress effects and clamp volume settings", () => {
  let contexts = 0;
  const audio = new AudioSystem({
    contextFactory() {
      contexts += 1;
      return {};
    }
  });
  audio.setEffectsEnabled(false);
  audio.play("catch");
  assert.equal(contexts, 0);
  audio.setEffectsVolume(1.5);
  audio.setMusicVolume(-1);
  assert.equal(audio.effectsVolume, 1);
  assert.equal(audio.musicVolume, 0);
});
