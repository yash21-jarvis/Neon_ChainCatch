import { Game } from "./game.js";

const game = new Game(
  document.querySelector("#game-canvas"),
  document.querySelector("#screen-layer")
);

game.addState("menu", {
  render(ctx) {
    ctx.fillStyle = "#070b1d";
    ctx.fillRect(0, 0, game.width, game.height);
  }
});

game.start();
