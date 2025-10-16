/**
 * Jetpack Class - Power-up that enables rocket thrust
 */
class Jetpack {
  constructor(x, y) {
    this.x = x;
    this.y = y;
    this.width = 32;
    this.height = 32;
    this.active = true;
    this.lifetime = 0;
    this.maxLifetime = 600; // 10 seconds at 60fps
    this.bobTimer = Math.random() * Math.PI * 2;
    this.bobOffset = 0;
    this.flameTimer = 0;
  }

  update() {
    // Bob up and down
    this.bobTimer += 0.05;
    this.bobOffset = Math.sin(this.bobTimer) * 4;

    // Animate flame
    this.flameTimer += 0.2;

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

    const drawY = this.y + this.bobOffset;

    // Glow effect
    ctx.shadowBlur = 15;
    ctx.shadowColor = "#f80";

    // Jetpack body
    ctx.fillStyle = "#666";
    ctx.fillRect(this.x + 8, drawY + 8, 16, 20);

    // Side tanks
    ctx.fillStyle = "#888";
    ctx.fillRect(this.x + 4, drawY + 10, 6, 16);
    ctx.fillRect(this.x + 22, drawY + 10, 6, 16);

    // Tank details (cyan accents)
    ctx.fillStyle = "#0ff";
    ctx.fillRect(this.x + 5, drawY + 12, 4, 4);
    ctx.fillRect(this.x + 23, drawY + 12, 4, 4);

    // Nozzles
    ctx.fillStyle = "#444";
    ctx.fillRect(this.x + 4, drawY + 26, 6, 4);
    ctx.fillRect(this.x + 22, drawY + 26, 6, 4);

    // Animated flames
    const flameHeight = Math.abs(Math.sin(this.flameTimer)) * 8 + 4;
    ctx.shadowColor = "#f80";
    ctx.shadowBlur = 10;

    // Left flame
    ctx.fillStyle = "#ff0";
    ctx.beginPath();
    ctx.moveTo(this.x + 7, drawY + 30);
    ctx.lineTo(this.x + 5, drawY + 30 + flameHeight);
    ctx.lineTo(this.x + 9, drawY + 30);
    ctx.fill();

    // Right flame
    ctx.beginPath();
    ctx.moveTo(this.x + 25, drawY + 30);
    ctx.lineTo(this.x + 23, drawY + 30 + flameHeight);
    ctx.lineTo(this.x + 27, drawY + 30);
    ctx.fill();

    // Inner flame (white hot)
    ctx.fillStyle = "#fff";
    ctx.beginPath();
    ctx.moveTo(this.x + 7, drawY + 30);
    ctx.lineTo(this.x + 6, drawY + 30 + flameHeight * 0.5);
    ctx.lineTo(this.x + 8, drawY + 30);
    ctx.fill();

    ctx.beginPath();
    ctx.moveTo(this.x + 25, drawY + 30);
    ctx.lineTo(this.x + 24, drawY + 30 + flameHeight * 0.5);
    ctx.lineTo(this.x + 26, drawY + 30);
    ctx.fill();

    // Straps
    ctx.shadowBlur = 0;
    ctx.strokeStyle = "#0ff";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(this.x + 10, drawY + 10);
    ctx.lineTo(this.x + 22, drawY + 10);
    ctx.stroke();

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
