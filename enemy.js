/**
 * Enemy Class - Yellow goo aliens
 */
class Enemy {
  constructor(x, y, direction, platforms, canvas) {
    this.x = x;
    this.y = y;
    this.width = 32;
    this.height = 32;
    this.velocityX = direction * (Math.random() * 1 + 1.5); // 1.5-2.5 pixels per frame
    this.velocityY = 0;
    this.gravity = 0.5;
    this.active = true;
    this.color = "#ff0";
    this.bounceTimer = 0;
    this.animFrame = 0;
    this.onGround = false;
    this.platforms = platforms;
    this.canvas = canvas;
    this.jumpTimer = Math.random() * 60; // Random initial jump timer
  }

  update() {
    // Apply gravity
    this.velocityY += this.gravity;

    // Move
    this.x += this.velocityX;
    this.y += this.velocityY;

    // Bounce animation
    this.bounceTimer += 0.1;
    this.animFrame = Math.sin(this.bounceTimer) * 3;

    // Reset ground state
    this.onGround = false;

    // Platform collision
    for (const platform of this.platforms) {
      if (
        this.x + this.width > platform.x &&
        this.x < platform.x + platform.width &&
        this.y + this.height >= platform.y &&
        this.y + this.height - this.velocityY <= platform.y &&
        this.velocityY >= 0
      ) {
        this.y = platform.y - this.height;
        this.velocityY = 0;
        this.onGround = true;
        break;
      }
    }

    // Floor collision
    const floorY = this.canvas.height - 50;
    if (this.y + this.height >= floorY) {
      this.y = floorY - this.height;
      this.velocityY = 0;
      this.onGround = true;
    }

    // Jump behavior when on ground
    if (this.onGround) {
      this.jumpTimer++;

      // Jump randomly every 60-180 frames (1-3 seconds)
      if (this.jumpTimer > 60 && Math.random() < 0.015) {
        this.velocityY = Math.random() * -4 - 6; // Jump between -6 and -10
        this.jumpTimer = 0;
      }

      // Sometimes change direction
      if (Math.random() < 0.01) {
        this.velocityX *= -1;
      }
    }

    // Wall bounce
    if (this.x <= 0 || this.x + this.width >= this.canvas.width) {
      this.velocityX *= -1;
    }

    // Deactivate if falls off bottom
    if (this.y > this.canvas.height + 100) {
      this.active = false;
    }
  }

  draw(ctx) {
    // Shadow
    const floorY = this.canvas.height - 50;
    ctx.fillStyle = "rgba(0, 0, 0, 0.3)";
    ctx.fillRect(this.x + 4, floorY, this.width - 8, 6);

    // Glow effect
    ctx.shadowBlur = 10;
    ctx.shadowColor = this.color;

    // Main body (blob shape)
    ctx.fillStyle = this.color;
    ctx.beginPath();
    ctx.arc(
      this.x + this.width / 2,
      this.y + this.height / 2 + this.animFrame,
      this.width / 2,
      0,
      Math.PI * 2
    );
    ctx.fill();

    // Highlight
    ctx.fillStyle = "rgba(255, 255, 255, 0.5)";
    ctx.beginPath();
    ctx.arc(
      this.x + this.width / 2 - 6,
      this.y + this.height / 2 - 6 + this.animFrame,
      6,
      0,
      Math.PI * 2
    );
    ctx.fill();

    // Eyes
    ctx.shadowBlur = 0;
    ctx.fillStyle = "#000";
    ctx.fillRect(this.x + 8, this.y + 12 + this.animFrame, 6, 6);
    ctx.fillRect(this.x + 18, this.y + 12 + this.animFrame, 6, 6);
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
