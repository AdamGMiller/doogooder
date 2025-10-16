/**
 * Projectile Class - Player's laser shots
 */
class Projectile {
  constructor(x, y, velocityX) {
    this.x = x;
    this.y = y;
    this.width = 12;
    this.height = 4;
    this.velocityX = velocityX;
    this.velocityY = 0;
    this.active = true;
    this.color = "#f0f";
    this.glowSize = 0;
  }

  update() {
    this.x += this.velocityX;
    this.y += this.velocityY;

    // Animate glow
    this.glowSize = Math.sin(Date.now() * 0.02) * 2 + 3;

    // Deactivate if off screen
    const canvas = document.getElementById("gameCanvas");
    if (
      this.x < 0 ||
      this.x > canvas.width ||
      this.y < 0 ||
      this.y > canvas.height
    ) {
      this.active = false;
    }
  }

  draw(ctx) {
    // Glow effect
    ctx.shadowBlur = this.glowSize;
    ctx.shadowColor = this.color;

    // Main projectile
    ctx.fillStyle = this.color;
    ctx.fillRect(this.x, this.y, this.width, this.height);

    // Inner bright core
    ctx.fillStyle = "#fff";
    ctx.fillRect(this.x + 2, this.y + 1, this.width - 4, this.height - 2);

    ctx.shadowBlur = 0;
  }

  /**
   * Check collision with enemy
   */
  checkCollision(enemy) {
    return (
      this.x < enemy.x + enemy.width &&
      this.x + this.width > enemy.x &&
      this.y < enemy.y + enemy.height &&
      this.y + this.height > enemy.y
    );
  }
}

/**
 * Particle Class - For explosion effects
 */
class Particle {
  constructor(x, y, color) {
    this.x = x;
    this.y = y;
    this.velocityX = (Math.random() - 0.5) * 8;
    this.velocityY = (Math.random() - 0.5) * 8;
    this.size = Math.random() * 4 + 2;
    this.color = color;
    this.life = 1.0;
    this.decay = Math.random() * 0.02 + 0.01;
    this.active = true;
  }

  update() {
    this.x += this.velocityX;
    this.y += this.velocityY;
    this.velocityY += 0.2; // Gravity
    this.life -= this.decay;

    if (this.life <= 0) {
      this.active = false;
    }
  }

  draw(ctx) {
    ctx.globalAlpha = this.life;
    ctx.fillStyle = this.color;
    ctx.fillRect(this.x, this.y, this.size, this.size);
    ctx.globalAlpha = 1.0;
  }
}
