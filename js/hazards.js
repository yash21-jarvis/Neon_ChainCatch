export class LaserBarriers {
  constructor(width, height) {
    this.width = width;
    this.height = height;
    this.elapsed = 0;
    this.zones = [
      { left: width * 0.29, right: width * 0.37 },
      { left: width * 0.63, right: width * 0.71 }
    ];
  }

  update(delta) {
    this.elapsed += delta;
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
