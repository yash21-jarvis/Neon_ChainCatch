import { Game } from "./game.js";
import { Menu } from "./menu.js";

const game = new Game(
  document.querySelector("#game-canvas"),
  document.querySelector("#screen-layer")
);

const menu = new Menu(game, {
  onAction(action) {
    if (action === "sound") return;
    menu.layer.querySelector(".menu-subtitle").textContent =
      action === "play" ? "Get ready to catch the sequence..." : `${action.toUpperCase()} — coming online soon`;
  }
});

game.addState("menu", menu);

game.start();
