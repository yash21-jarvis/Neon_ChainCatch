const canvas = document.querySelector("#game-canvas");
const context = canvas.getContext("2d");

function resizeCanvas() {
  const ratio = window.devicePixelRatio || 1;
  canvas.width = Math.round(window.innerWidth * ratio);
  canvas.height = Math.round(window.innerHeight * ratio);
  context.setTransform(ratio, 0, 0, ratio, 0, 0);
}

function frame() {
  context.fillStyle = "#070b1d";
  context.fillRect(0, 0, window.innerWidth, window.innerHeight);
  requestAnimationFrame(frame);
}

window.addEventListener("resize", resizeCanvas);
resizeCanvas();
requestAnimationFrame(frame);
