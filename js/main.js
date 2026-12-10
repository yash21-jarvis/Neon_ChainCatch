import { Game } from "./game.js";
import { Menu } from "./menu.js";
import { Player } from "./player.js";
import { Controls } from "./controls.js";
import { OrbField } from "./objects.js";
import { SequenceLogic, resolveCollisions } from "./collision.js";
import { Scoring } from "./scoring.js";
import { HUD } from "./hud.js";

const game = new Game(
  document.querySelector("#game-canvas"),
  document.querySelector("#screen-layer")
);

const menu = new Menu(game, {
  onAction(action) {
    if (action === "play") return game.changeState("gameplay");
    if (action === "sound") return;
    menu.layer.querySelector(".menu-subtitle").textContent =
      action === "play" ? "Get ready to catch the sequence..." : `${action.toUpperCase()} — coming online soon`;
  }
});

const gameplay = {
  enter() {
    this.player = new Player(game);
    this.controls = new Controls(game, this.player);
    this.orbs = new OrbField(game.width, game.height);
    this.sequence = new SequenceLogic();
    this.scoring = new Scoring();
    this.debugHitboxes = false;
    this.paused = false;
    this.lives = 3;
    this.hitFlash = 0;
    this.shakeTime = 0;
    this.controls.enter();
    this.hud = new HUD(game, {
      onPause: () => { this.paused = true; },
      onResume: () => { this.paused = false; }
    });
    this.hud.show();
  },
  exit() {
    this.controls?.exit();
    this.orbs?.clear();
    this.hud?.hide();
  },
  update(delta) {
    if (this.paused) return;
    this.hitFlash = Math.max(0, this.hitFlash - delta);
    this.shakeTime = Math.max(0, this.shakeTime - delta);
    this.player.update(delta, this.controls.getAxis());
    this.orbs.update(delta);
    this.scoring.update(delta);
    resolveCollisions(
      this.orbs,
      this.player,
      this.sequence,
      (orb, result) => {
        if (result.correct) this.scoring.recordCatch(orb.type, result.chain, orb.x, orb.y);
        else {
          this.scoring.recordWrongCatch(orb.x, orb.y);
          if (orb.type !== "glitch") this.applyPenalty();
        }
        if (orb.type === "glitch") this.applyPenalty();
      },
      (_orb, requiredMiss) => {
        if (requiredMiss) this.applyPenalty();
      }
    );
    if (this.lives <= 0) this.showGameOver();
  },
  applyPenalty() {
    this.lives = Math.max(0, this.lives - 1);
    this.hitFlash = 0.22;
    this.shakeTime = 0.28;
    if (this.lives === 0) this.showGameOver();
  },
  showGameOver() {
    if (this.paused) return;
    this.paused = true;
    this.hud.gameOver({
      score: this.scoring.score,
      onRetry: () => game.changeState("gameplay"),
      onMenu: () => game.changeState("menu")
    });
  },
  toggleDebug() {
    this.debugHitboxes = !this.debugHitboxes;
  },
  render(ctx) {
    ctx.save();
    if (this.shakeTime > 0) {
      ctx.translate((Math.random() - 0.5) * 12, (Math.random() - 0.5) * 8);
    }
    ctx.fillStyle = "#080d23";
    ctx.fillRect(0, 0, game.width, game.height);
    this.orbs.render(ctx);
    this.player.render(ctx);
    this.scoring.render(ctx);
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
      score: this.scoring.score,
      sequence: this.sequence.sequence,
      pointer: this.sequence.pointer,
      chain: this.sequence.chain,
      timer: 60,
      lives: this.lives
    });
  }
};

game.addState("menu", menu);
game.addState("gameplay", gameplay);

game.start();
