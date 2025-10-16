/**
 * Stealth Monster - Semi-invisible enemy that warps the background
 */
class StealthMonster {
  constructor(x, y) {
    this.x = x;
    this.y = y;
    this.width = 40;
    this.height = 50;
    this.vx = 0;
    this.vy = 0;
    this.onGround = false;
    this.health = 5;
    this.maxHealth = 5;
    this.opacity = 0.05; // Nearly invisible
    this.phase = 0; // For animation
    this.state = "hunting"; // hunting, retreating
    this.retreatTimer = 0;
    this.retreatDuration = 120; // 2 seconds at 60fps
    this.speed = 2.5; // Faster movement
    this.jumpCooldown = 0;
    this.hitFlash = 0; // Flash when hit
  }

  update(playerX, playerY, platforms, canvasWidth, canvasHeight) {
    this.phase += 0.05; // Slow warping animation

    if (this.hitFlash > 0) {
      this.hitFlash--;
    }

    // Handle retreat state
    if (this.state === "retreating") {
      this.retreatTimer--;
      if (this.retreatTimer <= 0) {
        this.state = "hunting";
      }
      // Move away from player during retreat
      const dx = this.x - playerX;
      this.vx = dx > 0 ? this.speed * 2 : -this.speed * 2;
    } else {
      // Hunting behavior - move toward player
      const dx = playerX - this.x;
      const dy = playerY - this.y;
      const distance = Math.sqrt(dx * dx + dy * dy);

      if (distance > 20) {
        // Move horizontally toward player
        if (Math.abs(dx) > 10) {
          this.vx = dx > 0 ? this.speed : -this.speed;
        } else {
          this.vx *= 0.9;
        }

        // Jump if player is above and monster is on ground
        if (dy < -50 && this.onGround && this.jumpCooldown <= 0) {
          this.vy = -12;
          this.jumpCooldown = 60; // 1 second cooldown
        }
      } else {
        this.vx *= 0.95;
      }
    }

    // Apply gravity
    this.vy += 0.5;

    // Horizontal movement
    this.x += this.vx;

    // Vertical movement and platform collision
    this.y += this.vy;
    this.onGround = false;

    // Check platform collisions
    for (let platform of platforms) {
      // Only check if moving downward
      if (this.vy >= 0) {
        // Check if monster is above platform
        if (
          this.x + this.width > platform.x &&
          this.x < platform.x + platform.width &&
          this.y + this.height >= platform.y &&
          this.y + this.height <=
            platform.y + platform.height + Math.abs(this.vy)
        ) {
          // Land on platform
          this.y = platform.y - this.height;
          this.vy = 0;
          this.onGround = true;
        }
      }
    }

    // Wrap around screen horizontally
    if (this.x < -this.width) {
      this.x = canvasWidth;
    } else if (this.x > canvasWidth) {
      this.x = -this.width;
    }

    // Don't fall below ground (ground is at canvasHeight - 50)
    const groundY = canvasHeight - 50;
    if (this.y + this.height > groundY) {
      this.y = groundY - this.height;
      this.vy = 0;
      this.onGround = true;
    }

    // Update cooldowns
    if (this.jumpCooldown > 0) {
      this.jumpCooldown--;
    }
  }

  hit() {
    this.health--;
    this.hitFlash = 10;
    if (this.health <= 0) {
      return true; // Monster is dead
    }
    return false;
  }

  catchPlayer() {
    this.state = "retreating";
    this.retreatTimer = this.retreatDuration;
  }

  draw(ctx) {
    ctx.save();

    // Flash white when hit
    if (this.hitFlash > 0) {
      ctx.globalAlpha = 0.5;
      ctx.fillStyle = "#FFFFFF";
      ctx.fillRect(this.x, this.y, this.width, this.height);
      ctx.globalAlpha = 1;
    }

    // Draw the semi-invisible monster body
    ctx.globalAlpha = this.opacity + Math.sin(this.phase) * 0.05;

    // Main body - ghostly form
    ctx.fillStyle = "#6666FF";
    ctx.beginPath();
    ctx.ellipse(
      this.x + this.width / 2,
      this.y + this.height / 2,
      this.width / 2,
      this.height / 2,
      0,
      0,
      Math.PI * 2
    );
    ctx.fill();

    // Darker core
    ctx.fillStyle = "#4444CC";
    ctx.beginPath();
    ctx.ellipse(
      this.x + this.width / 2,
      this.y + this.height / 2,
      this.width / 3,
      this.height / 3,
      0,
      0,
      Math.PI * 2
    );
    ctx.fill();

    // Eyes - barely visible
    ctx.globalAlpha = 0.08 + Math.sin(this.phase * 2) * 0.04;
    ctx.fillStyle = "#FF3333";

    // Left eye
    ctx.beginPath();
    ctx.arc(
      this.x + this.width * 0.35,
      this.y + this.height * 0.4,
      4,
      0,
      Math.PI * 2
    );
    ctx.fill();

    // Right eye
    ctx.beginPath();
    ctx.arc(
      this.x + this.width * 0.65,
      this.y + this.height * 0.4,
      4,
      0,
      Math.PI * 2
    );
    ctx.fill();

    // Health indicator (only visible when hit or low health)
    if (this.hitFlash > 0 || this.health < this.maxHealth) {
      ctx.globalAlpha = 0.6;
      const barWidth = 30;
      const barHeight = 3;
      const barX = this.x + this.width / 2 - barWidth / 2;
      const barY = this.y - 10;

      // Background
      ctx.fillStyle = "#333333";
      ctx.fillRect(barX, barY, barWidth, barHeight);

      // Health
      ctx.fillStyle = "#FF3333";
      ctx.fillRect(
        barX,
        barY,
        (this.health / this.maxHealth) * barWidth,
        barHeight
      );
    }

    ctx.restore();
  }

  // Get bounds for collision detection
  getBounds() {
    return {
      x: this.x,
      y: this.y,
      width: this.width,
      height: this.height,
    };
  }

  // Check collision with player
  checkPlayerCollision(player) {
    return (
      this.x < player.x + player.width &&
      this.x + this.width > player.x &&
      this.y < player.y + player.height &&
      this.y + this.height > player.y
    );
  }

  // Get distortion data for background warping
  getDistortionField() {
    return {
      x: this.x + this.width / 2,
      y: this.y + this.height / 2,
      radius: 80 + Math.sin(this.phase) * 20,
      intensity: this.state === "retreating" ? 2 : 4,
    };
  }
}
