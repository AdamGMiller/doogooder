/**
 * Player Class - Spacesuit hero
 */
class Player {
  constructor(x, y) {
    this.x = x;
    this.y = y;
    this.width = 32;
    this.height = 48;
    this.velocityX = 0;
    this.velocityY = 0;
    this.speed = 5;
    this.jumpPower = -12;
    this.gravity = 0.5;
    this.onGround = false;
    this.facing = 1; // 1 = right, -1 = left
    this.canShoot = true;
    this.shootCooldown = 0;
    this.invulnerable = false;
    this.invulnerableTimer = 0;
    this.animFrame = 0;
    this.animTimer = 0;
    this.droppingThrough = false;
    this.dropThroughTimer = 0;
    this.hasJetpack = false;
    this.jetpackTimer = 0;
    this.jetpackMaxTime = 1200; // 20 seconds at 60fps
    this.jetpackThrusting = false;
    this.maxUpwardVelocity = -10; // Maximum upward velocity with jetpack
  }

  update(keys, platforms) {
    // Horizontal movement
    this.velocityX = 0;
    if (keys["ArrowLeft"] || keys["Numpad4"]) {
      this.velocityX = -this.speed;
      this.facing = -1;
    }
    if (keys["ArrowRight"] || keys["Numpad6"]) {
      this.velocityX = this.speed;
      this.facing = 1;
    }

    // Jump or jetpack thrust
    let action = null;
    if (keys["ArrowUp"] || keys["Numpad8"]) {
      if (this.hasJetpack) {
        // Jetpack thrust - will be applied after collision detection
        this.jetpackThrusting = true;
        console.log(
          "Jetpack thrust activated - hasJetpack:",
          this.hasJetpack,
          "jetpackTimer:",
          this.jetpackTimer,
          "velocityY before:",
          this.velocityY
        );
        action = "thrust"; // Signal to play thrust sound
      } else if (this.onGround) {
        // Normal jump
        this.velocityY = this.jumpPower;
        this.onGround = false;
        action = "jump"; // Signal to play jump sound
      }
    } else {
      if (this.jetpackThrusting) {
        console.log("Jetpack thrust deactivated");
      }
      this.jetpackThrusting = false;
    }

    // Drop through platform
    if ((keys["ArrowDown"] || keys["Numpad5"]) && this.onGround) {
      this.droppingThrough = true;
      this.dropThroughTimer = 10; // frames to ignore platform collision
    }

    // Update drop through timer
    if (this.dropThroughTimer > 0) {
      this.dropThroughTimer--;
      if (this.dropThroughTimer === 0) {
        this.droppingThrough = false;
      }
    }

    // Update jetpack timer
    if (this.hasJetpack) {
      this.jetpackTimer++;
      if (this.jetpackTimer >= this.jetpackMaxTime) {
        console.log("Jetpack expired!");
        this.hasJetpack = false;
        this.jetpackTimer = 0;
        this.jetpackThrusting = false;
      }
    }

    // Apply gravity (ignore when jetpack thrusting)
    if (!this.onGround && !this.jetpackThrusting) {
      this.velocityY += this.gravity;
    }

    // Update position
    this.x += this.velocityX;
    this.y += this.velocityY;

    // Reset ground state
    this.onGround = false;

    // Platform collision
    if (!this.droppingThrough) {
      for (const platform of platforms) {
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
        }
      }
    }

    // Floor collision (using canvas from game)
    const canvas = document.getElementById("gameCanvas");
    const floorY = canvas.height - 50;
    if (this.y + this.height >= floorY) {
      this.y = floorY - this.height;
      this.velocityY = 0;
      this.onGround = true;
    }

    // Wall collision
    if (this.x < 0) this.x = 0;
    if (this.x + this.width > canvas.width) this.x = canvas.width - this.width;

    // Apply jetpack thrust before ceiling collision
    if (this.jetpackThrusting) {
      console.log(
        "Applying jetpack thrust - velocityY before:",
        this.velocityY,
        "onGround:",
        this.onGround
      );
      this.velocityY = -6; // Constant upward velocity
      console.log("Applying jetpack thrust - velocityY after:", this.velocityY);
    }

    // Ceiling collision
    if (this.y < 0) {
      this.y = 0;
      this.velocityY = 0;
    }

    // Shoot cooldown
    if (this.shootCooldown > 0) {
      this.shootCooldown--;
    } else {
      this.canShoot = true;
    }

    // Invulnerability timer
    if (this.invulnerable) {
      this.invulnerableTimer--;
      if (this.invulnerableTimer <= 0) {
        this.invulnerable = false;
      }
    }

    // Animation
    if (this.velocityX !== 0) {
      this.animTimer++;
      if (this.animTimer > 10) {
        this.animFrame = (this.animFrame + 1) % 2;
        this.animTimer = 0;
      }
    }

    return action;
  }

  shoot() {
    if (!this.canShoot) return null;

    this.canShoot = false;
    this.shootCooldown = 15;

    const projectileX = this.facing === 1 ? this.x + this.width : this.x;
    const projectileY = this.y + this.height / 2;

    return new Projectile(projectileX, projectileY, this.facing * 10);
  }

  takeDamage() {
    if (this.invulnerable) return false;

    this.invulnerable = true;
    this.invulnerableTimer = 90; // 1.5 seconds at 60fps
    return true;
  }

  draw(ctx) {
    // Flicker when invulnerable
    if (this.invulnerable && Math.floor(this.invulnerableTimer / 5) % 2 === 0) {
      return;
    }

    ctx.save();
    ctx.translate(this.x + this.width / 2, this.y);
    ctx.scale(this.facing, 1);

    // Draw jetpack flames when thrusting
    if (this.hasJetpack && this.jetpackThrusting) {
      const flameHeight = Math.random() * 16 + 16; // Doubled from 8+8 to 16+16

      ctx.shadowBlur = 15;
      ctx.shadowColor = "#f80";

      // Left flame
      ctx.fillStyle = "#ff0";
      ctx.beginPath();
      ctx.moveTo(-6, this.height - 10);
      ctx.lineTo(-8, this.height - 10 + flameHeight);
      ctx.lineTo(-4, this.height - 10);
      ctx.fill();

      // Right flame
      ctx.beginPath();
      ctx.moveTo(6, this.height - 10);
      ctx.lineTo(4, this.height - 10 + flameHeight);
      ctx.lineTo(8, this.height - 10);
      ctx.fill();

      // Inner flame (white hot)
      ctx.fillStyle = "#fff";
      ctx.beginPath();
      ctx.moveTo(-6, this.height - 10);
      ctx.lineTo(-7, this.height - 10 + flameHeight * 0.5);
      ctx.lineTo(-5, this.height - 10);
      ctx.fill();

      ctx.beginPath();
      ctx.moveTo(6, this.height - 10);
      ctx.lineTo(5, this.height - 10 + flameHeight * 0.5);
      ctx.lineTo(7, this.height - 10);
      ctx.fill();

      ctx.shadowBlur = 0;
    }

    // Spacesuit body
    ctx.fillStyle = "#0ff";
    ctx.fillRect(-this.width / 2, 10, this.width, this.height - 10);

    // Helmet
    ctx.fillStyle = "#fff";
    ctx.beginPath();
    ctx.arc(0, 10, 12, 0, Math.PI * 2);
    ctx.fill();

    // Visor
    ctx.fillStyle = "#0af";
    ctx.fillRect(-8, 6, 16, 8);

    // Arms
    const armOffset = this.animFrame === 1 ? 2 : 0;
    ctx.fillStyle = "#0ff";
    ctx.fillRect(-this.width / 2 - 4, 18 + armOffset, 4, 12);
    ctx.fillRect(this.width / 2, 18 - armOffset, 4, 12);

    // Legs
    ctx.fillRect(-10, this.height - 8, 8, 8);
    ctx.fillRect(2, this.height - 8, 8, 8);

    // Glow effect
    ctx.shadowBlur = 8;
    ctx.shadowColor = "#0ff";
    ctx.strokeStyle = "#0ff";
    ctx.lineWidth = 2;
    ctx.strokeRect(-this.width / 2, 10, this.width, this.height - 10);

    ctx.restore();
  }
}
