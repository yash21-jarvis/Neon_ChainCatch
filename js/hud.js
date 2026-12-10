import { ORB_TYPES } from "./objects.js";
import { multiplierForChain } from "./scoring.js";

const style = `
  .hud-layer { position:absolute; inset:0; pointer-events:none; }
  .hud-pause {
    position:absolute; bottom:max(18px, env(safe-area-inset-bottom)); right:max(16px, env(safe-area-inset-right));
    min-width:48px; min-height:44px; padding:8px 13px; pointer-events:auto;
    font:700 12px var(--font-display);
  }
  .pause-layer {
    position:absolute; inset:0; display:grid; place-items:center; padding:20px;
    background:rgba(4,7,21,.72); backdrop-filter:blur(8px); pointer-events:auto;
  }
  .pause-card { width:min(390px,100%); padding:30px; text-align:center; }
  .pause-card h2 { margin:0 0 20px; font:700 26px var(--font-display); }
  .end-stats { display:grid; grid-template-columns:1fr 1fr; gap:9px; margin:18px 0; color:var(--muted); font-size:15px; }
  .end-stats strong { display:block; color:var(--ink); font:700 17px var(--font-display); }
  .star-rating { margin:10px 0; color:var(--gold); font:700 28px var(--font-display); letter-spacing:.18em; text-shadow:0 0 14px rgba(255,215,107,.8); }
  .result-kicker { color:var(--cyan); font:600 10px var(--font-display); letter-spacing:.25em; }
  .victory-screen h2 { font-size:clamp(22px,5vw,34px); }
  .victory-text { animation: core-shutdown 1.8s ease-in-out infinite alternate; }
  @keyframes core-shutdown {
    from { text-shadow: 0 0 12px rgba(255,72,178,.45); transform: scale(.99); }
    to { text-shadow: 0 0 34px rgba(255,72,178,.95); transform: scale(1.03); }
  }
  .pause-card .neon-button { width:100%; min-height:48px; margin:5px 0; font:700 12px var(--font-display); }
  @media(max-width:600px) {
    .hud-pause { min-height:50px; min-width:54px; }
    .pause-card { padding:24px; }
  }
`;

function roundedPanel(ctx, x, y, width, height, radius = 12) {
  ctx.beginPath();
  ctx.roundRect(x, y, width, height, radius);
  ctx.fill();
  ctx.stroke();
}

export class HUD {
  constructor(game, {
    onPause = () => {},
    onResume = () => {},
    onRestart = () => {},
    onMenu = () => {},
    onToggleMusic = () => {},
    onToggleEffects = () => {}
  } = {}) {
    this.game = game;
    this.layer = game.screenLayer;
    this.onPause = onPause;
    this.onResume = onResume;
    this.onRestart = onRestart;
    this.onMenu = onMenu;
    this.onToggleMusic = onToggleMusic;
    this.onToggleEffects = onToggleEffects;
    this.paused = false;
    this.notification = "";
    this.notificationAge = 0;
  }

  show() {
    this.paused = false;
    this.layer.style.pointerEvents = "none";
    this.layer.innerHTML = `<style>${style}</style>
      <div class="hud-layer">
        <button class="neon-button hud-pause" type="button" aria-label="Pause game">Ⅱ &nbsp; PAUSE</button>
      </div>`;
    this.layer.querySelector(".hud-pause").addEventListener("click", () => this.pause());
  }

  pause() {
    if (this.paused) return;
    this.paused = true;
    this.onPause();
    this.renderPause();
  }

  renderPause() {
    this.layer.style.pointerEvents = "auto";
    this.layer.innerHTML = `<style>${style}</style>
      <section class="pause-layer screen-enter">
      <div class="pause-card glass-panel neon-border">
        <h2 class="neon-gradient">PAUSED</h2>
        <button class="neon-button primary-action" data-resume>RESUME</button>
        <button class="neon-button" data-restart>RESTART LEVEL</button>
        <button class="neon-button" data-settings>SETTINGS</button>
        <button class="neon-button" data-menu>MAIN MENU</button>
      </div>
    </section>`;
    this.layer.querySelector("[data-resume]").addEventListener("click", () => this.resume());
    this.layer.querySelector("[data-restart]").addEventListener("click", this.onRestart);
    this.layer.querySelector("[data-settings]").addEventListener("click", () => this.openPauseSettings());
    this.layer.querySelector("[data-menu]").addEventListener("click", this.onMenu);
  }

  openPauseSettings() {
    this.layer.innerHTML = `<style>${style}</style>
      <section class="pause-layer screen-enter">
        <div class="pause-card glass-panel neon-border">
          <div class="menu-kicker">Local preferences</div>
          <h2 class="neon-gradient">SETTINGS</h2>
          <button class="neon-button" data-music>TOGGLE MUSIC</button>
          <button class="neon-button" data-effects>TOGGLE EFFECTS</button>
          <button class="neon-button primary-action" data-back>BACK TO PAUSE</button>
        </div>
      </section>`;
    this.layer.querySelector("[data-music]").addEventListener("click", this.onToggleMusic);
    this.layer.querySelector("[data-effects]").addEventListener("click", this.onToggleEffects);
    this.layer.querySelector("[data-back]").addEventListener("click", () => this.renderPause());
  }

  resume() {
    if (!this.paused) return;
    this.onResume();
    this.show();
  }

  gameOver({ score, highestChain = 0, catches = 0, accuracy = 0, highScore = score, onRetry, onMenu }) {
    this.paused = true;
    this.layer.style.pointerEvents = "auto";
    this.layer.innerHTML = `<style>${style}</style>
      <section class="pause-layer screen-enter" role="dialog" aria-modal="true" aria-label="Game over">
        <div class="pause-card glass-panel neon-border">
          <div class="menu-kicker">Signal lost</div>
          <h2 style="color:var(--red)">GAME OVER</h2>
          <div class="end-stats">
            <span>SCORE<strong>${score}</strong></span>
            <span>BEST CHAIN<strong>${highestChain}</strong></span>
            <span>CATCHES<strong>${catches}</strong></span>
            <span>ACCURACY<strong>${accuracy}%</strong></span>
            <span>HIGH SCORE<strong>${highScore}</strong></span>
          </div>
          <button class="neon-button primary-action" data-retry>TRY AGAIN</button>
          <button class="neon-button" data-menu>MAIN MENU</button>
        </div>
      </section>`;
    this.layer.querySelector("[data-retry]").addEventListener("click", onRetry);
    this.layer.querySelector("[data-menu]").addEventListener("click", onMenu);
  }

  levelComplete({ level, score, highestChain = 0, catches = 0, accuracy = 0, stars = 1, onNext, onReplay, onMenu }) {
    this.paused = true;
    this.layer.innerHTML = `<style>${style}</style>
      <section class="pause-layer screen-enter" role="dialog" aria-modal="true" aria-label="Level complete">
        <div class="pause-card glass-panel neon-border">
          <div class="result-kicker">OBJECTIVE COMPLETE</div>
          <h2 class="neon-gradient">LEVEL COMPLETE</h2>
          <p>${level.name}</p>
          <div class="star-rating" aria-label="${stars} out of 3 stars">${"★".repeat(stars)}${"☆".repeat(3 - stars)}</div>
          <div class="end-stats">
            <span>FINAL SCORE<strong>${score}</strong></span>
            <span>HIGHEST CHAIN<strong>${highestChain}</strong></span>
            <span>TOTAL CATCHES<strong>${catches}</strong></span>
            <span>ACCURACY<strong>${accuracy}%</strong></span>
          </div>
          <button class="neon-button primary-action" data-next>NEXT LEVEL</button>
          <button class="neon-button" data-replay>REPLAY</button>
          <button class="neon-button" data-menu>MAIN MENU</button>
        </div>
      </section>`;
    this.layer.querySelector("[data-next]").addEventListener("click", onNext);
    this.layer.querySelector("[data-replay]").addEventListener("click", onReplay);
    this.layer.querySelector("[data-menu]").addEventListener("click", onMenu);
  }

  victory({ score, highestChain, catches, accuracy, rating, onReplay, onMenu }) {
    this.paused = true;
    this.layer.style.pointerEvents = "auto";
    this.layer.innerHTML = `<style>${style}</style>
      <section class="pause-layer screen-enter victory-screen" role="dialog" aria-modal="true" aria-label="Cyber Core defeated">
        <div class="pause-card glass-panel neon-border">
          <div class="result-kicker">REACTOR SHUTDOWN COMPLETE</div>
          <h2 class="neon-gradient victory-text">NEON CATCH<br>CYBER CORE DEFEATED</h2>
          <div class="star-rating">${rating}</div>
          <div class="end-stats">
            <span>FINAL SCORE<strong>${score}</strong></span>
            <span>BEST CHAIN<strong>${highestChain}</strong></span>
            <span>TOTAL CATCHES<strong>${catches}</strong></span>
            <span>ACCURACY<strong>${accuracy}%</strong></span>
          </div>
          <button class="neon-button primary-action" data-replay>PLAY AGAIN</button>
          <button class="neon-button" data-menu>MAIN MENU</button>
        </div>
      </section>`;
    this.layer.querySelector("[data-replay]").addEventListener("click", onReplay);
    this.layer.querySelector("[data-menu]").addEventListener("click", onMenu);
  }

  tutorial(onStart) {
    this.paused = true;
    this.layer.style.pointerEvents = "auto";
    this.layer.innerHTML = `<style>${style}</style>
      <section class="pause-layer screen-enter">
        <div class="pause-card glass-panel neon-border">
          <div class="menu-kicker">Training simulation</div>
          <h2 class="neon-gradient">CATCH THE CHAIN</h2>
          <p>Catch the glowing orb shown next in the sequence. A correct catch builds your chain; missing or catching the wrong orb costs energy.</p>
          <p><strong>A / D</strong> or <strong>← / →</strong> to move. Move with your mouse or drag on touch.</p>
          <button class="neon-button primary-action" data-start>BEGIN TRAINING</button>
        </div>
      </section>`;
    this.layer.querySelector("[data-start]").addEventListener("click", onStart);
  }

  hide() {
    this.layer.replaceChildren();
    this.layer.style.pointerEvents = "none";
  }

  notify(message) {
    this.notification = message;
    this.notificationAge = 3;
  }

  update(delta) {
    this.notificationAge = Math.max(0, this.notificationAge - delta);
  }

  render(ctx, { level = "NEON TRAINING", score = 0, sequence, pointer = 0, chain = 0, timer = 60, lives = 3, energy, activeEffects = [] }) {
    const { width } = this.game;
    ctx.save();
    ctx.font = "600 12px Orbitron, sans-serif";
    ctx.textBaseline = "middle";
    ctx.fillStyle = "rgba(8,14,34,.84)";
    ctx.strokeStyle = "rgba(65,246,255,.35)";
    ctx.lineWidth = 1;
    roundedPanel(ctx, 22, 18, 184, 60);
    ctx.textAlign = "left";
    ctx.fillStyle = "#9dafcc";
    ctx.fillText(level.toUpperCase(), 38, 36);
    ctx.fillStyle = "#eaf6ff";
    ctx.font = "700 18px Orbitron, sans-serif";
    ctx.fillText(String(score).padStart(5, "0"), 38, 59);

    const sequenceWidth = sequence.length * 38 + (sequence.length - 1) * 9 + 32;
    ctx.fillStyle = "rgba(8,14,34,.84)";
    ctx.strokeStyle = "rgba(65,246,255,.35)";
    roundedPanel(ctx, (width - sequenceWidth) / 2, 18, sequenceWidth, 60);
    sequence.forEach((type, index) => {
      const x = (width - sequenceWidth) / 2 + 17 + index * 47;
      const color = ORB_TYPES[type].color;
      ctx.beginPath();
      ctx.fillStyle = color;
      ctx.globalAlpha = index === pointer ? 1 : 0.32;
      ctx.shadowColor = color;
      ctx.shadowBlur = index === pointer ? 15 : 0;
      ctx.arc(x + 13, 47, index === pointer ? 11 : 9, 0, Math.PI * 2);
      ctx.fill();
      ctx.globalAlpha = 1;
      ctx.shadowBlur = 0;
      ctx.fillStyle = index === pointer ? "#fff" : "#8fa1bd";
      ctx.font = "600 10px Orbitron, sans-serif";
      ctx.textAlign = "center";
      ctx.fillText(String(index + 1), x + 13, 72);
    });

    ctx.fillStyle = "rgba(8,14,34,.84)";
    ctx.strokeStyle = "rgba(65,246,255,.35)";
    roundedPanel(ctx, width - 196, 18, 174, 60);
    ctx.textAlign = "left";
    ctx.fillStyle = timer <= 10 ? "#ff5574" : "#eaf6ff";
    ctx.font = "700 15px Orbitron, sans-serif";
    ctx.fillText(`${Math.ceil(timer)}s`, width - 180, 39);
    ctx.font = "600 12px Orbitron, sans-serif";
    ctx.fillStyle = "#ff6d9c";
    ctx.fillText(`${"♥".repeat(Math.max(0, lives))}${"·".repeat(Math.max(0, 3 - lives))}`, width - 180, 62);

    const combo = multiplierForChain(chain);
    ctx.textAlign = "center";
    ctx.font = "700 19px Orbitron, sans-serif";
    ctx.fillStyle = chain ? "#ffd76b" : "#9dafcc";
    ctx.shadowColor = "#ffd76b";
    ctx.shadowBlur = chain ? 12 : 0;
    ctx.fillText(`${chain} CHAIN  ·  x${combo}`, width / 2, this.game.height - 37);
    ctx.shadowBlur = 0;
    ctx.fillStyle = "rgba(255,255,255,.12)";
    ctx.fillRect(width / 2 - 86, this.game.height - 21, 172, 4);
    ctx.fillStyle = "#41f6ff";
    ctx.fillRect(width / 2 - 86, this.game.height - 21, 172 * ((chain % 5) / 5), 4);
    if (energy !== undefined) {
      ctx.textAlign = "left";
      ctx.font = "600 10px Orbitron, sans-serif";
      ctx.fillStyle = "#a76bff";
      ctx.fillText("MOVE ENERGY", 24, this.game.height - 42);
      ctx.fillStyle = "rgba(255,255,255,.12)";
      ctx.fillRect(24, this.game.height - 30, 116, 5);
      ctx.fillStyle = "#a76bff";
      ctx.fillRect(24, this.game.height - 30, 116 * (energy / 100), 5);
    }
    activeEffects.forEach((effect, index) => {
      const x = width - 196;
      const y = 96 + index * 24;
      ctx.textAlign = "left";
      ctx.font = "600 10px Orbitron, sans-serif";
      ctx.fillStyle = effect.color;
      ctx.shadowColor = effect.color;
      ctx.shadowBlur = 7;
      ctx.fillText(`${effect.icon} ${effect.label.toUpperCase()} ${effect.remaining.toFixed(1)}s`, x, y);
      ctx.shadowBlur = 0;
    });
    if (this.notificationAge > 0) {
      ctx.globalAlpha = Math.min(1, this.notificationAge);
      ctx.textAlign = "center";
      ctx.font = "700 12px Orbitron, sans-serif";
      ctx.fillStyle = "#fff";
      ctx.shadowColor = "#a76bff";
      ctx.shadowBlur = 14;
      ctx.fillText(this.notification, width / 2, 103);
    }
    ctx.restore();
  }
}
