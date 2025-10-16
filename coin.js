/**
 * Coin Class - Collectible spinning coins
 */
class Coin {
  constructor(x, y) {
    this.x = x;
    this.y = y;
    this.width = 24;
    this.height = 24;
    this.active = true;
    this.rotation = 0;
    this.bobOffset = 0;
    this.bobTimer = Math.random() * Math.PI * 2;
    this.lifetime = 0;
    this.maxLifetime = 300; // 5 seconds at 60fps
  }

  update() {
    // Spin animation
    this.rotation += 0.08;

    // Bob up and down
    this.bobTimer += 0.05;
    this.bobOffset = Math.sin(this.bobTimer) * 3;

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

    // Glow effect
    ctx.shadowBlur = 15;
    ctx.shadowColor = "#ffaa00";

    // Calculate width based on rotation (creates spinning effect)
    const spinWidth = Math.abs(Math.cos(this.rotation)) * this.width;

    // Outer circle (orange-gold)
    ctx.fillStyle = "#ffaa00";
    ctx.beginPath();
    ctx.ellipse(
      this.x + this.width / 2,
      drawY + this.height / 2,
      spinWidth / 2,
      this.height / 2,
      0,
      0,
      Math.PI * 2
    );
    ctx.fill();

    // Inner circle (darker orange-gold)
    ctx.fillStyle = "#dd8800";
    ctx.beginPath();
    ctx.ellipse(
      this.x + this.width / 2,
      drawY + this.height / 2,
      (spinWidth / 2) * 0.7,
      (this.height / 2) * 0.7,
      0,
      0,
      Math.PI * 2
    );
    ctx.fill();

    // Draw cent symbol (¢) when facing forward
    if (Math.abs(Math.cos(this.rotation)) > 0.3) {
      ctx.shadowBlur = 0;
      ctx.fillStyle = "#ff0";
      ctx.font = "bold 16px Arial";
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText("¢", this.x + this.width / 2, drawY + this.height / 2);
    }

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
