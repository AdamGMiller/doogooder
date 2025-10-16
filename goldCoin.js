/**
 * Gold Coin Class - Large bonus collectible that requires jetpack
 */
class GoldCoin {
  constructor(x, y) {
    this.x = x;
    this.y = y;
    this.width = 48; // Twice as large as regular coin
    this.height = 48;
    this.active = true;
    this.rotation = 0;
    this.bobOffset = 0;
    this.bobTimer = Math.random() * Math.PI * 2;
    this.lifetime = 0;
    this.maxLifetime = 300; // 5 seconds at 60fps
    this.sparkles = [];
    this.sparkleTimer = 0;

    // Initialize sparkles
    for (let i = 0; i < 8; i++) {
      this.sparkles.push({
        angle: (i / 8) * Math.PI * 2,
        distance: 0,
        maxDistance: 40,
        speed: Math.random() * 0.5 + 0.5,
      });
    }
  }

  update() {
    // Spin animation (slower for dramatic effect)
    this.rotation += 0.06;

    // Bob up and down
    this.bobTimer += 0.04;
    this.bobOffset = Math.sin(this.bobTimer) * 5;

    // Update sparkles
    this.sparkleTimer++;
    for (let sparkle of this.sparkles) {
      sparkle.distance += sparkle.speed;
      if (sparkle.distance > sparkle.maxDistance) {
        sparkle.distance = 0;
      }
    }

    // Update lifetime
    this.lifetime++;
    if (this.lifetime >= this.maxLifetime) {
      this.active = false;
    }
  }

  draw(ctx) {
    // Flash during last 2 seconds (120 frames)
    const timeRemaining = this.maxLifetime - this.lifetime;
    if (timeRemaining < 120 && Math.floor(timeRemaining / 10) % 2 === 0) {
      return; // Skip drawing to create flash effect
    }

    ctx.save();

    // Draw at bobbing position
    const drawY = this.y + this.bobOffset;
    const centerX = this.x + this.width / 2;
    const centerY = drawY + this.height / 2;

    // Draw sparkles around the coin
    ctx.shadowBlur = 5;
    ctx.shadowColor = "#ffdd00";
    ctx.fillStyle = "#ffff00";
    for (let sparkle of this.sparkles) {
      const sx = centerX + Math.cos(sparkle.angle) * sparkle.distance;
      const sy = centerY + Math.sin(sparkle.angle) * sparkle.distance;
      const alpha = 1 - sparkle.distance / sparkle.maxDistance;

      ctx.globalAlpha = alpha;
      ctx.beginPath();
      ctx.arc(sx, sy, 2, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.globalAlpha = 1;

    // Strong glow effect
    ctx.shadowBlur = 25;
    ctx.shadowColor = "#ffdd00";

    // Calculate width based on rotation (creates spinning effect)
    const spinWidth = Math.abs(Math.cos(this.rotation)) * this.width;

    // Outer circle (bright gold)
    ctx.fillStyle = "#ffdd00";
    ctx.beginPath();
    ctx.ellipse(
      centerX,
      centerY,
      spinWidth / 2,
      this.height / 2,
      0,
      0,
      Math.PI * 2
    );
    ctx.fill();

    // Middle circle (golden)
    ctx.fillStyle = "#ffaa00";
    ctx.beginPath();
    ctx.ellipse(
      centerX,
      centerY,
      (spinWidth / 2) * 0.85,
      (this.height / 2) * 0.85,
      0,
      0,
      Math.PI * 2
    );
    ctx.fill();

    // Inner circle (deeper gold)
    ctx.fillStyle = "#dd8800";
    ctx.beginPath();
    ctx.ellipse(
      centerX,
      centerY,
      (spinWidth / 2) * 0.6,
      (this.height / 2) * 0.6,
      0,
      0,
      Math.PI * 2
    );
    ctx.fill();

    // Draw dollar symbol ($) when facing forward
    if (Math.abs(Math.cos(this.rotation)) > 0.3) {
      ctx.shadowBlur = 0;
      ctx.fillStyle = "#ffffff";
      ctx.font = "bold 32px Arial";
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText("$", centerX, centerY);
    }

    // Draw highlight shine
    ctx.shadowBlur = 0;
    ctx.globalAlpha = 0.4;
    ctx.fillStyle = "#ffffff";
    ctx.beginPath();
    ctx.ellipse(
      centerX - spinWidth * 0.1,
      centerY - this.height * 0.15,
      (spinWidth / 2) * 0.3,
      (this.height / 2) * 0.2,
      0,
      0,
      Math.PI * 2
    );
    ctx.fill();

    ctx.restore();
  }

  /**
   * Check collision with player
   */
  checkCollisionWithPlayer(player) {
    return (
      this.x < player.x + player.width &&
      this.x + this.width > player.x &&
      this.y < player.y + player.height &&
      this.y + this.height > player.y
    );
  }
}
