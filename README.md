# Neon Catch

A browser-based neon arcade game about catching the correct falling orbs in sequence. Build long chains, use power-ups, and survive five increasingly demanding cyberpunk levels.

## Features

- Five distinct levels with unique scenery, objectives, hazards, and special mechanics.
- Chain-based scoring, multipliers, lives, accuracy tracking, and level stars.
- Five power-ups: Time Freeze, Magnet Catch, Double Score, Shield, and Energy Boost.
- Keyboard, mouse, and touch controls; responsive landscape and portrait playfields.
- Pause, restart, level select, local progression saves, and configurable settings.
- Synthesized Web Audio effects and an electronic background music loop.
- No runtime dependencies or build step; progress and preferences are stored in browser local storage.

## Run locally

The game uses JavaScript modules, so open it through a local static HTTP server instead of loading `index.html` directly as a file.

1. Install Python 3 if it is not already available.
2. From the repository directory, run:

   ```powershell
   python -m http.server 8000
   ```

3. Open [http://localhost:8000](http://localhost:8000) in a modern browser.
4. To run the unit-style checks, use Node.js 20 or newer:

   ```powershell
   npm test
   ```

## Controls

| Input | Action |
| --- | --- |
| A / D or Left / Right arrows | Move the catcher |
| Mouse | Track the catcher horizontally |
| Touch | Drag horizontally |
| D | Toggle debug hitboxes |
| Escape | Pause or resume |

Use the **HOW TO PLAY** menu for sequence, multiplier, hazard, and power-up details.

## Levels

1. **Neon Training** — A slower city course that introduces three-orb sequences.
2. **Cyber Chaos** — Faster drops, red glitch orbs, and pulsing laser barriers.
3. **Quantum Overload** — Teleporting orbs with warning rings and limited movement energy.
4. **Neon Storm** — Heavy rain, moving laser walls, grouped drops, and lightning speed surges.
5. **Cyber Core Final Overload** — A reactor arena with overload waves, sequence shifts, grouped glitches, and a final energy rush.

## Screenshots

Add published screenshots of the main menu, gameplay HUD, and level selection here.

## GitHub Pages

After enabling Pages, the game will be available at:

<https://yash21-jarvis.github.io/Neon_ChainCatch/>

To enable deployment:

1. Open the repository on GitHub and select **Settings**.
2. In the sidebar, open **Pages**.
3. Under **Build and deployment**, choose **Deploy from a branch**.
4. Select branch **main** and folder **/ (root)**, then click **Save**.
5. Wait for the Pages deployment to finish; refresh the Pages settings screen for the published URL.
