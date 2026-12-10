import { Game } from "./game.js";
import { Menu } from "./menu.js";
import { Player } from "./player.js";
import { Controls } from "./controls.js";
import { OrbField } from "./objects.js";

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
    this.controls.enter();
  },
  exit() {
    this.controls?.exit();
    this.orbs?.clear();
    game.screenLayer.style.pointerEvents = "none";
  },
  update(delta) {
    this.player.update(delta, this.controls.getAxis());
    this.orbs.update(delta);
  },
  render(ctx) {
    ctx.fillStyle = "#080d23";
    ctx.fillRect(0, 0, game.width, game.height);
    this.orbs.render(ctx);
    this.player.render(ctx);
  }
};

game.addState("menu", menu);
game.addState("gameplay", gameplay);

game.start();
