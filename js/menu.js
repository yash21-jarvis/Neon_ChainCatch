const menuStyles = `
  .menu-screen {
    position: absolute;
    inset: 0;
    display: grid;
    place-items: center;
    padding: 28px;
    pointer-events: auto;
  }
  .menu-card {
    width: min(460px, 100%);
    padding: 36px 42px;
    text-align: center;
  }
  .menu-kicker {
    color: var(--cyan);
    font: 600 11px var(--font-display);
    letter-spacing: .38em;
    text-transform: uppercase;
  }
  .menu-logo {
    margin: 8px 0 2px;
    font: 800 clamp(44px, 8vw, 76px)/1 var(--font-display);
    letter-spacing: .06em;
    text-shadow: 0 0 20px rgba(65,246,255,.55), 0 0 48px rgba(167,107,255,.38);
  }
  .menu-subtitle {
    margin: 10px 0 24px;
    color: var(--muted);
    font-size: 19px;
    letter-spacing: .14em;
  }
  .menu-actions { display: grid; gap: 10px; }
  .menu-actions .neon-button {
    min-height: 48px;
    padding: 10px 18px;
    font: 700 14px var(--font-display);
  }
  .menu-actions .primary-action {
    color: #07101f;
    border-color: transparent;
    background: linear-gradient(100deg, var(--cyan), #96a9ff 60%, #d2a2ff);
    box-shadow: var(--glow-cyan);
  }
  .menu-stats {
    display: flex;
    justify-content: center;
    gap: 26px;
    margin-top: 24px;
    color: var(--muted);
    font-size: 15px;
    letter-spacing: .08em;
  }
  .menu-stats strong { color: var(--ink); font-family: var(--font-display); }
  .menu-sound {
    position: absolute;
    right: max(24px, env(safe-area-inset-right));
    top: max(24px, env(safe-area-inset-top));
    min-height: 42px;
    padding: 8px 14px;
    font: 600 12px var(--font-display);
  }
  @media (max-width: 560px) {
    .menu-screen { padding: 18px; }
    .menu-card { padding: 28px 22px; }
    .menu-actions .neon-button { min-height: 54px; }
    .menu-stats { gap: 16px; }
  }
`;

export class Menu {
  constructor(game, { onAction = () => {}, getStats = () => ({}) } = {}) {
    this.game = game;
    this.layer = game.screenLayer;
    this.onAction = onAction;
    this.getStats = getStats;
    this.particles = Array.from({ length: 65 }, () => ({
      x: Math.random() * game.width,
      y: Math.random() * game.height,
      r: Math.random() * 2 + 0.6,
      speed: Math.random() * 18 + 5,
      alpha: Math.random() * 0.55 + 0.2
    }));
    this.handleClick = this.handleClick.bind(this);
    this.layer.addEventListener("click", this.handleClick);
  }

  enter() {
    this.show();
  }

  exit() {
    this.layer.replaceChildren();
    this.layer.style.pointerEvents = "none";
  }

  show() {
    const stats = this.getStats();
    this.layer.style.pointerEvents = "auto";
    this.layer.innerHTML = `<style>${menuStyles}</style>
      <section class="menu-screen screen-enter" aria-label="Main menu">
        <button class="neon-button menu-sound" data-action="sound" aria-label="Toggle sound">${stats.sound === false ? "SOUND OFF" : "SOUND ON"}</button>
        <div class="menu-card glass-panel neon-border">
          <div class="menu-kicker">The city is yours</div>
          <h1 class="menu-logo neon-gradient logo-glow">NEON<br>CATCH</h1>
          <p class="menu-subtitle">Catch the sequence. Build the chain.</p>
          <nav class="menu-actions" aria-label="Main menu">
            <button class="neon-button primary-action" data-action="play">PLAY GAME</button>
            <button class="neon-button" data-action="levels">LEVEL SELECT</button>
            <button class="neon-button" data-action="howto">HOW TO PLAY</button>
            <button class="neon-button" data-action="settings">SETTINGS</button>
          </nav>
          <div class="menu-stats">
            <span>HIGH SCORE <strong>${stats.highScore || 0}</strong></span>
            <span>LEVELS <strong>${stats.completed || 0}/5</strong></span>
          </div>
        </div>
      </section>`;
  }

  showLevelSelect(levels, progress) {
    const cards = levels.map((level) => {
      const record = progress[level.id - 1];
      const lock = record.unlocked ? "" : "disabled";
      const status = record.unlocked ? level.difficulty : "LOCKED";
      return `<button class="level-card glass-panel" data-level-id="${level.id}" ${lock}>
        <span class="level-number">LEVEL ${String(level.id).padStart(2, "0")}</span>
        <strong>${level.name}</strong>
        <span class="level-difficulty">${status}</span>
        <span class="level-stars">${"★".repeat(record.stars)}${"☆".repeat(3 - record.stars)}</span>
        <span class="level-best">BEST ${record.bestScore}</span>
      </button>`;
    }).join("");
    this.layer.style.pointerEvents = "auto";
    this.layer.innerHTML = `<style>${menuStyles}
      .level-select { position:absolute; inset:0; display:flex; flex-direction:column; padding:24px min(6vw,72px); pointer-events:auto; }
      .level-select h2 { margin:6px 0 18px; font:700 clamp(24px,4vw,36px) var(--font-display); }
      .level-grid { display:grid; grid-template-columns:repeat(5,minmax(0,1fr)); gap:12px; margin:auto 0; }
      .level-card { min-height:220px; padding:18px 12px; display:flex; flex-direction:column; align-items:center; justify-content:center; gap:12px; color:var(--ink); text-align:center; cursor:pointer; }
      .level-card:disabled { opacity:.48; cursor:not-allowed; filter:saturate(.5); }
      .level-card strong { font:600 16px var(--font-display); }
      .level-number,.level-difficulty,.level-best { color:var(--muted); font:600 10px var(--font-display); letter-spacing:.12em; }
      .level-stars { color:var(--gold); font-size:22px; letter-spacing:.1em; }
      .level-back { align-self:flex-start; min-height:44px; padding:8px 18px; }
      @media(max-width:900px) { .level-grid { grid-template-columns:repeat(3,minmax(0,1fr)); overflow:auto; } .level-card { min-height:170px; } }
      @media(max-width:560px) { .level-select { padding:18px; } .level-grid { grid-template-columns:repeat(2,minmax(0,1fr)); gap:9px; } .level-card { min-height:150px; padding:12px 8px; } .level-card strong { font-size:13px; } }
    </style>
    <section class="level-select screen-enter" aria-label="Select a level">
      <button class="neon-button level-back" data-action="back">← MAIN MENU</button>
      <div class="menu-kicker">Select your drop zone</div>
      <h2 class="neon-gradient">LEVEL SELECT</h2>
      <div class="level-grid">${cards}</div>
    </section>`;
  }

  update(delta) {
    for (const particle of this.particles) {
      particle.y += particle.speed * delta;
      if (particle.y > this.game.height + 3) {
        particle.y = -3;
        particle.x = Math.random() * this.game.width;
      }
    }
  }

  render(ctx) {
    const { width, height } = this.game;
    const gradient = ctx.createLinearGradient(0, 0, 0, height);
    gradient.addColorStop(0, "#090d25");
    gradient.addColorStop(0.7, "#17113b");
    gradient.addColorStop(1, "#071326");
    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, width, height);
    ctx.fillStyle = "rgba(65,246,255,.06)";
    ctx.beginPath();
    ctx.ellipse(width * 0.52, height * 0.73, 350, 105, 0, 0, Math.PI * 2);
    ctx.fill();
    for (const particle of this.particles) {
      ctx.globalAlpha = particle.alpha;
      ctx.fillStyle = "#69efff";
      ctx.shadowColor = "#41f6ff";
      ctx.shadowBlur = 9;
      ctx.beginPath();
      ctx.arc(particle.x, particle.y, particle.r, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.globalAlpha = 1;
    ctx.shadowBlur = 0;
    for (let x = 0; x < width; x += 44) {
      const buildingHeight = 85 + (Math.sin(x * 12.32) + 1) * 86;
      ctx.fillStyle = x % 3 ? "#0c1631" : "#101534";
      ctx.fillRect(x, height - buildingHeight, 36, buildingHeight);
      ctx.fillStyle = x % 2 ? "rgba(65,246,255,.34)" : "rgba(167,107,255,.4)";
      for (let y = height - buildingHeight + 14; y < height - 12; y += 18) {
        if (Math.sin(x * 3 + y) > -0.15) ctx.fillRect(x + 8, y, 3, 5);
        if (Math.cos(x + y * 2) > 0.15) ctx.fillRect(x + 22, y, 3, 5);
      }
    }
    ctx.strokeStyle = "rgba(65,246,255,.12)";
    ctx.lineWidth = 1;
    for (let i = 0; i < 10; i += 1) {
      const y = height - 18 + i * i * 2.8;
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(width, y);
      ctx.stroke();
    }
  }

  handleClick(event) {
    const button = event.target.closest("[data-action]");
    if (button) {
      this.onAction(button.dataset.action);
      return;
    }
    const levelButton = event.target.closest("[data-level-id]");
    if (levelButton && !levelButton.disabled) {
      this.onAction("select-level", Number(levelButton.dataset.levelId));
    }
  }
}
