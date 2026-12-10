export class LaserBarriers {
  constructor(width, height, moving = false) {
    this.width = width;
    this.height = height;
    this.moving = moving;
    this.elapsed = 0;
    this.zones = [
      { left: width * 0.29, right: width * 0.37 },
      { left: width * 0.63, right: width * 0.71 }
    ];
    this.baseZones = this.zones.map((zone) => ({ ...zone }));
  }

  update(delta) {
    this.elapsed += delta;
    if (this.moving) {
      this.zones.forEach((zone, index) => {
        const base = this.baseZones[index];
        const shift = Math.sin(this.elapsed * 0.7 + index * 2) * 55;
        zone.left = base.left + shift;
        zone.right = base.right + shift;
      });
    }
  }

  get active() {
    const phase = this.elapsed % 6;
    return phase >= 3 && phase < 5.2;
  }

  resolvePlayer(player) {
    if (!this.active) return;
    const half = player.width / 2;
    for (const zone of this.zones) {
      const left = zone.left - half;
      const right = zone.right + half;
      if (player.x > left && player.x < right) {
        const previousX = player.previousX ?? player.x;
        player.x = previousX < zone.left ? left : previousX > zone.right ? right : (player.x - left < right - player.x ? left : right);
        player.targetX = player.x;
        player.velocity = 0;
      }
    }
  }

  render(ctx) {
    for (const zone of this.zones) {
      const warning = !this.active;
      ctx.save();
      ctx.globalAlpha = warning ? 0.2 + Math.sin(this.elapsed * 7) * 0.09 : 0.72;
      ctx.fillStyle = warning ? "#ff4f9a" : "#ff263f";
      ctx.shadowColor = "#ff315d";
      ctx.shadowBlur = warning ? 4 : 22;
      ctx.fillRect(zone.left, 95, zone.right - zone.left, this.height - 185);
      ctx.restore();
    }
  }
}

export class QuantumMechanics {
  constructor(width) {
    this.width = width;
    this.energy = 100;
    this.teleportCooldown = 3.5;
    this.pendingTeleport = null;
  }

  update(delta, player, axis, field) {
    const movingFast = axis !== 0 || Math.abs(player.velocity) > 160 || Math.abs(player.targetX - player.x) > 14;
    this.energy = Math.max(0, Math.min(100, this.energy + (movingFast ? -24 : 15) * delta));

    if (this.pendingTeleport) {
      const pending = this.pendingTeleport;
      if (!pending.orb.active || pending.orb.activationId !== pending.activationId) {
        this.pendingTeleport = null;
      } else {
        pending.remaining -= delta;
        if (pending.remaining <= 0) {
          pending.orb.x = pending.targetX;
          pending.orb.teleportWarning = false;
          this.pendingTeleport = null;
          this.teleportCooldown = 4.5;
        }
      }
    } else {
      this.teleportCooldown -= delta;
      if (this.teleportCooldown <= 0) {
        const candidates = field.active.filter((orb) => orb.y > 105 && orb.y < player.y - 115 && !orb.teleportWarning);
        const orb = candidates[Math.floor(Math.random() * candidates.length)];
        if (orb) {
          orb.teleportWarning = true;
          this.pendingTeleport = {
            orb,
            activationId: orb.activationId,
            remaining: 1.1,
            targetX: 35 + Math.random() * (this.width - 70)
          };
        } else {
          this.teleportCooldown = 1;
        }
      }
    }
  }

  get movementScale() {
    return this.energy > 0 ? Math.max(0, Math.min(1, this.energy / 35)) : 0;
  }
}

export class StormMechanics {
  constructor() {
    this.lightningIn = 3.2;
    this.lightningRemaining = 0;
    this.orbBurstIn = 6;
  }

  update(delta, field, background) {
    this.lightningIn -= delta;
    this.lightningRemaining = Math.max(0, this.lightningRemaining - delta);
    if (this.lightningIn <= 0) {
      this.lightningRemaining = 0.9;
      this.lightningIn = 7.5;
      background.flashLightning();
    }
    field.speedScale = this.lightningRemaining > 0 ? 1.55 : 1;

    this.orbBurstIn -= delta;
    if (this.orbBurstIn <= 0) {
      field.spawn();
      field.spawn();
      this.orbBurstIn = 8;
    }
  }
}
