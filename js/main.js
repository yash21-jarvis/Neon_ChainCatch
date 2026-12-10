import { Game } from "./game.js";
import { Menu } from "./menu.js";
import { Player } from "./player.js";
import { Controls } from "./controls.js";
import { OrbField } from "./objects.js";
import { SequenceLogic, resolveCollisions } from "./collision.js";
import { Scoring } from "./scoring.js";
import { HUD } from "./hud.js";
import { LEVELS, LevelRun, starsForRun } from "./levels.js";
import { LevelBackground } from "./environment.js";
import { LaserBarriers, QuantumMechanics, StormMechanics, CoreMechanics } from "./hazards.js";
import { PowerUps, POWERUP_TYPES } from "./powerups.js";
import { AudioSystem } from "./audio.js";
import { VisualEffects } from "./effects.js";
import { ORB_TYPES } from "./objects.js";
import { GameStorage } from "./storage.js";

const game = new Game(
  document.querySelector("#game-canvas"),
  document.querySelector("#screen-layer")
);
const audio = new AudioSystem();
const storage = new GameStorage();
const initialSettings = storage.getSettings();
audio.musicEnabled = initialSettings.musicEnabled;
audio.effectsEnabled = initialSettings.effectsEnabled;
audio.setMusicVolume(initialSettings.musicVolume);
audio.setEffectsVolume(initialSettings.effectsVolume);

const menu = new Menu(game, {
  getStats: () => ({
    ...storage.getMenuStats(),
    sound: audio.musicEnabled && audio.effectsEnabled
  }),
  onAction(action, levelId) {
    audio.unlock();
    if (action === "play") return game.changeState("gameplay", storage.getNextLevel());
    if (action === "levels") return menu.showLevelSelect(LEVELS, storage.getLevelProgress());
    if (action === "select-level") return game.changeState("gameplay", levelId);
    if (action === "back") return menu.show();
    if (action === "settings") return menu.showSettings(storage.getSettings(), applySettings);
    if (action === "howto") return menu.showHowToPlay();
    if (action === "sound") {
      const enabled = !audio.effectsEnabled || !audio.musicEnabled;
      applySettings({ musicEnabled: enabled, effectsEnabled: enabled });
      return menu.show();
    }
    menu.layer.querySelector(".menu-subtitle").textContent =
      action === "play" ? "Get ready to catch the sequence..." : `${action.toUpperCase()} — coming online soon`;
  }
});

const gameplay = {
  enter(levelId = 1) {
    this.player = new Player(game);
    this.basePlayerWidth = game.width < 600 ? 104 : 124;
    this.player.width = this.basePlayerWidth;
    this.player.y = game.height - 68;
    this.background = new LevelBackground(game.width, game.height);
    const settings = storage.getSettings();
    this.background.setQuality(settings.graphicsQuality);
    this.effects = new VisualEffects(game.width, game.height);
    this.effects.setQuality(settings.graphicsQuality);
    this.controls = new Controls(game, this.player, { sensitivity: settings.controlSensitivity });
    this.orbs = new OrbField(game.width, game.height);
    this.levelRun = new LevelRun(levelId);
    const level = this.levelRun.level;
    this.powerups = new PowerUps(level.powerups, game.width, game.height);
    this.orbs.onSpawn = () => audio.play("spawn");
    this.orbs.configure({
      spawnInterval: level.spawnRate,
      fallSpeed: level.fallSpeed,
      weights: level.id === 2 || level.id === 5
        ? { cyan: 0.3, purple: 0.25, blue: 0.25, golden: 0.1, glitch: 0.1 }
        : { cyan: 0.38, purple: 0.28, blue: 0.25, golden: 0.09 }
    });
    this.hazards = level.id === 2 || level.id === 4
      ? new LaserBarriers(game.width, game.height, level.id === 4)
      : null;
    this.quantum = level.id === 3 ? new QuantumMechanics(game.width) : null;
    this.storm = level.id === 4 ? new StormMechanics() : null;
    this.core = level.id === 5 ? new CoreMechanics() : null;
    this.sequence = new SequenceLogic(level.sequence);
    this.scoring = new Scoring();
    this.debugHitboxes = false;
    this.paused = false;
    this.tutorialMode = false;
    this.endScreen = false;
    this.lives = 3;
    this.hitFlash = 0;
    this.shakeTime = 0;
    this.controls.enter();
    audio.startMusic(level.id);
    this.hud = new HUD(game, {
      onPause: () => { this.paused = true; audio.pauseMusic(); },
      onResume: () => { this.paused = false; audio.resumeMusic(); },
      onRestart: () => game.changeState("gameplay", level.id),
      onMenu: () => game.changeState("menu"),
      onSettings: () => menu.showSettings(
        storage.getSettings(),
        applySettings,
        () => this.hud.renderPause()
      )
    });
    this.hud.show();
    if (level.id === 1) {
      this.paused = true;
      this.tutorialMode = true;
      this.hud.tutorial(() => {
        this.paused = false;
        this.tutorialMode = false;
        this.hud.show();
      });
    }
  },
  exit() {
    this.controls?.exit();
    this.orbs?.clear();
    this.powerups?.clear();
    this.hud?.hide();
    audio.stopMusic();
  },
  update(delta) {
    this.effects.update(delta);
    if (this.paused) return;
    this.hitFlash = Math.max(0, this.hitFlash - delta);
    this.shakeTime = Math.max(0, this.shakeTime - delta);
    this.powerups.updateEffects(delta);
    this.hud.update(delta);
    const axis = this.controls.getAxis();
    this.player.width = this.powerups.isActive("magnetCatch") ? this.basePlayerWidth * 1.5 : this.basePlayerWidth;
    this.quantum?.update(delta, this.player, axis, this.orbs);
    const movementBoost = this.powerups.isActive("energyBoost") ? 1.2 : 1;
    this.player.update(delta, axis, (this.quantum?.movementScale ?? 1) * movementBoost);
    this.effects.track(this.player.x, this.player.y);
    if (!this.powerups.isActive("timeFreeze")) {
      this.powerups.updateDrops(delta, this.levelRun.elapsed, this.player, (type) => {
        if (type === "energyBoost" && this.quantum) this.quantum.energy = 100;
        this.effects.burst(this.player.x, this.player.y - 20, POWERUP_TYPES[type].color, 20);
        audio.play("powerup");
      });
    }
    const frozen = this.powerups.isActive("timeFreeze");
    this.scoring.update(delta);
    if (!frozen) {
      this.background.update(delta);
      this.hazards?.update(delta);
      this.storm?.update(delta, this.orbs, this.background);
      if (this.levelRun.level.id === 2) {
        this.orbs.speedScale = 1 + Math.min(0.45, this.levelRun.elapsed * 0.004);
      }
      this.hazards?.resolvePlayer(this.player);
      this.orbs.update(delta);
      this.levelRun.update(delta);
      this.core?.update(
        delta,
        this.levelRun,
        this.orbs,
        this.sequence,
        this.background,
        (message) => this.hud.notify(message)
      );
      resolveCollisions(
        this.orbs,
        this.player,
        this.sequence,
        (orb, result) => {
          this.effects.burst(orb.x, orb.y, ORB_TYPES[orb.type].color, orb.type === "golden" ? 22 : 14);
          if (result.correct) {
            audio.play(orb.type === "golden" ? "golden" : "catch");
            if (result.chain > 0 && result.chain % 5 === 0) audio.play("combo");
            const scored = this.scoring.recordCatch(
              orb.type,
              result.chain,
              orb.x,
              orb.y,
              this.core?.finalRush ? 10 : 0,
              this.powerups.isActive("doubleScore") ? 2 : 1
            );
            this.levelRun.recordCatch(orb.type, scored.points, result.chain);
          } else {
            audio.play(orb.type === "glitch" ? "glitch" : "wrong");
            this.scoring.recordWrongCatch(orb.x, orb.y);
            if (orb.type !== "glitch") this.applyPenalty(false);
          }
          if (orb.type === "glitch") this.applyPenalty(true);
        },
        (orb, requiredMiss) => {
          if (requiredMiss) {
            this.effects.burst(orb.x, orb.y, "#ff5574", 8);
            this.applyPenalty(false);
          }
        }
      );
      const status = this.levelRun.evaluate(this.lives);
      if (status === "won") this.showLevelComplete();
      else if (status === "lost") this.showGameOver();
      if (this.lives <= 0) this.showGameOver();
    }
  },
  applyPenalty(glitch) {
    if (glitch) this.levelRun.recordGlitchPenalty();
    if (this.powerups.consumeShield()) {
      this.hitFlash = 0.12;
      return;
    }
    this.lives = Math.max(0, this.lives - 1);
    this.hitFlash = 0.22;
    this.shakeTime = 0.28;
    if (this.lives === 0) this.showGameOver();
  },
  showGameOver() {
    if (this.paused) return;
    audio.play("gameOver");
    audio.pauseMusic();
    this.effects.glitch();
    this.paused = true;
    this.endScreen = true;
    storage.recordRunScore(this.levelRun.level.id, this.scoring.score);
    const highScore = storage.getLevelProgress()[this.levelRun.level.id - 1].bestScore;
    this.hud.gameOver({
      score: this.scoring.score,
      highestChain: this.scoring.highestChain,
      catches: this.scoring.correctCatches,
      accuracy: this.scoring.accuracy,
      highScore,
      onRetry: () => game.changeState("gameplay", this.levelRun.level.id),
      onMenu: () => game.changeState("menu")
    });
  },
  showLevelComplete() {
    if (this.paused) return;
    audio.play(this.levelRun.level.id === 5 ? "victory" : "levelComplete");
    audio.pauseMusic();
    this.effects.launchFireworks(this.levelRun.level.id === 5 ? 7 : 4);
    this.paused = true;
    this.endScreen = true;
    const level = this.levelRun.level;
    const stars = starsForRun(level, this.scoring);
    storage.recordLevelComplete(level.id, { score: this.scoring.score, stars });
    if (level.id === 5) {
      this.hud.victory({
        score: this.scoring.score,
        highestChain: this.scoring.highestChain,
        catches: this.scoring.correctCatches,
        accuracy: this.scoring.accuracy,
        rating: starsForRun(level, this.scoring) === 3 ? "S RANK" : starsForRun(level, this.scoring) === 2 ? "A RANK" : "B RANK",
        onReplay: () => game.changeState("gameplay", 1),
        onMenu: () => game.changeState("menu")
      });
    } else {
      this.hud.levelComplete({
        level,
        score: this.scoring.score,
        highestChain: this.scoring.highestChain,
        catches: this.scoring.correctCatches,
        accuracy: this.scoring.accuracy,
        stars,
        onNext: () => game.changeState("gameplay", level.id + 1),
        onReplay: () => game.changeState("gameplay", level.id),
        onMenu: () => game.changeState("menu")
      });
    }
  },
  toggleDebug() {
    this.debugHitboxes = !this.debugHitboxes;
  },
  togglePause() {
    if (this.tutorialMode || this.endScreen) return;
    if (this.paused) this.hud.resume();
    else this.hud.pause();
  },
  resize(width, height) {
    if (!this.player) return;
    const oldWidth = this.background.width;
    const oldHeight = this.background.height;
    const scaleX = width / oldWidth;
    const scaleY = height / oldHeight;
    this.player.x *= scaleX;
    this.player.targetX *= scaleX;
    this.player.previousX *= scaleX;
    this.player.y = height - 68;
    this.basePlayerWidth = width < 600 ? 104 : 124;
    this.player.width = this.powerups.isActive("magnetCatch") ? this.basePlayerWidth * 1.5 : this.basePlayerWidth;
    this.background.width = width;
    this.background.height = height;
    this.background.setQuality(this.background.quality);
    this.effects.width = width;
    this.effects.height = height;
    this.effects.trail.forEach((point) => { point.x *= scaleX; point.y *= scaleY; });
    this.orbs.width = width;
    this.orbs.height = height;
    this.orbs.active.forEach((orb) => { orb.x *= scaleX; orb.y *= scaleY; });
    this.powerups.width = width;
    this.powerups.height = height;
    this.powerups.drops.forEach((drop) => { drop.x *= scaleX; drop.y *= scaleY; });
    if (this.hazards) {
      const elapsed = this.hazards.elapsed;
      this.hazards = new LaserBarriers(width, height, this.levelRun.level.id === 4);
      this.hazards.elapsed = elapsed;
    }
    if (this.quantum) this.quantum.width = width;
  },
  render(ctx) {
    ctx.save();
    if (this.shakeTime > 0) {
      ctx.translate((Math.random() - 0.5) * 12, (Math.random() - 0.5) * 8);
    }
    this.background.render(ctx, this.levelRun.level);
    this.hazards?.render(ctx);
    this.orbs.render(ctx);
    this.powerups.render(ctx);
    this.player.render(ctx);
    this.scoring.render(ctx);
    this.effects.render(ctx);
    if (this.debugHitboxes) {
      ctx.strokeStyle = "#ff5574";
      ctx.strokeRect(
        this.player.x - this.player.width / 2,
        this.player.y - this.player.height / 2,
        this.player.width,
        this.player.height
      );
      for (const orb of this.orbs.active) {
        ctx.beginPath();
        ctx.arc(orb.x, orb.y, orb.radius, 0, Math.PI * 2);
        ctx.stroke();
      }
    }
    ctx.restore();
    if (this.hitFlash > 0) {
      ctx.fillStyle = `rgba(255,45,91,${this.hitFlash * 0.62})`;
      ctx.fillRect(0, 0, game.width, game.height);
    }
    if (!this.hud.paused || this.lives > 0) this.hud.render(ctx, {
      level: this.levelRun.level.name,
      score: this.scoring.score,
      sequence: this.sequence.sequence,
      pointer: this.sequence.pointer,
      chain: this.sequence.chain,
      timer: this.levelRun.remaining,
      lives: this.lives,
      energy: this.quantum?.energy,
      activeEffects: this.powerups.getActiveEffects()
    });
  }
};

function applySettings(changes) {
  const settings = storage.saveSettings(changes);
  audio.setMusicEnabled(settings.musicEnabled);
  audio.setEffectsEnabled(settings.effectsEnabled);
  audio.setMusicVolume(settings.musicVolume);
  audio.setEffectsVolume(settings.effectsVolume);
  if (gameplay.controls) gameplay.controls.player.sensitivity = settings.controlSensitivity;
  gameplay.background?.setQuality(settings.graphicsQuality);
  gameplay.effects?.setQuality(settings.graphicsQuality);

  if (settings.fullscreen && !document.fullscreenElement) {
    if (document.documentElement.requestFullscreen) {
      document.documentElement.requestFullscreen().catch((error) => {
        console.error("Could not enter fullscreen:", error);
        storage.saveSettings({ fullscreen: false });
        const checkbox = game.screenLayer.querySelector('[data-setting="fullscreen"]');
        if (checkbox) checkbox.checked = false;
      });
    } else {
      console.error("Fullscreen is not supported by this browser");
      storage.saveSettings({ fullscreen: false });
      const checkbox = game.screenLayer.querySelector('[data-setting="fullscreen"]');
      if (checkbox) checkbox.checked = false;
    }
  } else if (!settings.fullscreen && document.fullscreenElement && document.exitFullscreen) {
    document.exitFullscreen().catch((error) => console.error("Could not exit fullscreen:", error));
  }
  return settings;
}

game.addState("menu", menu);
game.addState("gameplay", gameplay);

game.start();
