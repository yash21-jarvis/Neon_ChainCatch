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
    this.player.update(delta, this.controls.getAxis());
    this.orbs.update(delta);
    this.scoring.update(delta);
    resolveCollisions(
      this.orbs,
      this.player,
      this.sequence,
      (orb, result) => {
        if (result.correct) this.scoring.recordCatch(orb.type, result.chain, orb.x, orb.y);
        else this.scoring.recordWrongCatch(orb.x, orb.y);
      }
    );
  },
  toggleDebug() {
    this.debugHitboxes = !this.debugHitboxes;
  },
  render(ctx) {
    ctx.fillStyle = "#080d23";
    ctx.fillRect(0, 0, game.width, game.height);
    this.orbs.render(ctx);
    this.player.render(ctx);
    this.scoring.render(ctx);
    this.hud.render(ctx, {
      score: this.scoring.score,
      sequence: this.sequence.sequence,
      pointer: this.sequence.pointer,
      chain: this.sequence.chain,
      timer: 60,
      lives: 3
    });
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
  }
};

game.addState("menu", menu);
game.addState("gameplay", gameplay);

game.start();
