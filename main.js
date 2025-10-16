/**
 * DOOGOODER - Main Game Engine
 * Retro 80s Neon Platformer
 */

class Game {
  constructor() {
    this.canvas = document.getElementById("gameCanvas");
    this.ctx = this.canvas.getContext("2d");

    // Game state
    this.state = "title"; // title, playing, gameover
    this.keys = {};

    // Game objects
    this.player = null;
    this.enemies = [];
    this.projectiles = [];
    this.particles = [];
    this.coins = [];
    this.goldCoin = null;
    this.jetpack = null;
    this.stealthMonster = null;

    // Systems
    this.sound = new SoundSystem();
    this.ui = new UIManager();

    // Platforms
    this.platforms = this.generatePlatforms();

    // Spawning
    this.enemySpawnTimer = 0;
    this.enemySpawnRate = 120; // frames
    this.coinSpawnTimer = 0;
    this.coinSpawnRate = 180; // frames (3 seconds)
    this.goldCoinSpawnTimer = 0;
    this.goldCoinSpawnRate = 600; // 10 seconds at 60fps
    this.jetpackSpawnTimer = 0;
    this.jetpackSpawnRate = 0; // Will be set randomly
    this.stealthMonsterSpawnTimer = 0;
    this.stealthMonsterSpawnRate = 1800; // 30 seconds at 60fps

    // Background
    this.stars = this.generateStars(100);

    // Flash effect
    this.flashIntensity = 0;

    // Frame counter
    this.frame = 0;

    // Resize canvas to fill window
    this.resizeCanvas();
    window.addEventListener("resize", () => this.resizeCanvas());

    this.setupEventListeners();
    this.gameLoop();
  }

  /**
   * Resize canvas to fill browser window
   */
  resizeCanvas() {
    this.canvas.width = window.innerWidth;
    this.canvas.height = window.innerHeight;
    // Regenerate platforms with new dimensions
    this.platforms = this.generatePlatforms();
    // Regenerate stars to fill entire screen
    this.stars = this.generateStars(100);
  }

  /**
   * Generate platforms based on canvas dimensions
   */
  generatePlatforms() {
    const w = this.canvas.width;
    const h = this.canvas.height;
    const floorY = h - 50;

    return [
      // Level 1 (lowest)
      { x: w * 0.15, y: floorY - 100, width: w * 0.12, height: 15 },
      { x: w * 0.62, y: floorY - 100, width: w * 0.12, height: 15 },

      // Level 2
      { x: w * 0.38, y: floorY - 170, width: w * 0.1, height: 15 },
      { x: w * 0.75, y: floorY - 170, width: w * 0.1, height: 15 },

      // Level 3
      { x: w * 0.2, y: floorY - 240, width: w * 0.1, height: 15 },
      { x: w * 0.55, y: floorY - 240, width: w * 0.12, height: 15 },

      // Level 4
      { x: w * 0.08, y: floorY - 310, width: w * 0.1, height: 15 },
      { x: w * 0.42, y: floorY - 310, width: w * 0.1, height: 15 },
      { x: w * 0.72, y: floorY - 310, width: w * 0.1, height: 15 },

      // Level 5 (highest)
      { x: w * 0.25, y: floorY - 380, width: w * 0.1, height: 15 },
      { x: w * 0.6, y: floorY - 380, width: w * 0.1, height: 15 },
    ];
  }

  /**
   * Generate starfield background
   */
  generateStars(count) {
    const stars = [];
    for (let i = 0; i < count; i++) {
      stars.push({
        x: Math.random() * this.canvas.width,
        y: Math.random() * this.canvas.height,
        size: Math.random() * 2 + 1,
        speed: Math.random() * 0.5 + 0.2,
      });
    }
    return stars;
  }

  /**
   * Setup keyboard event listeners
   */
  setupEventListeners() {
    document.addEventListener("keydown", (e) => {
      this.keys[e.code] = true;

      // Start game
      if (
        (e.code === "Numpad0" || e.code === "Space") &&
        this.state !== "playing"
      ) {
        if (this.state === "title") {
          this.startGame();
        } else if (this.state === "gameover") {
          this.restartGame();
        }
      }

      // Shoot
      if (
        (e.code === "Space" || e.code === "Numpad0") &&
        this.state === "playing"
      ) {
        const projectile = this.player.shoot();
        if (projectile) {
          this.projectiles.push(projectile);
          this.sound.playShoot();
        }
      }
    });

    document.addEventListener("keyup", (e) => {
      this.keys[e.code] = false;
    });
  }

  /**
   * Start new game
   */
  startGame() {
    this.state = "playing";
    this.player = new Player(100, 400);
    this.enemies = [];
    this.projectiles = [];
    this.particles = [];
    this.coins = [];
    this.goldCoin = null;
    this.jetpack = null;
    this.stealthMonster = null;
    this.enemySpawnTimer = 0;
    this.coinSpawnTimer = 0;
    this.goldCoinSpawnTimer = 0;
    this.jetpackSpawnTimer = 0;
    this.jetpackSpawnRate = 1; // Immediate spawn for testing
    this.stealthMonsterSpawnTimer = 0;
    this.ui.reset();
    this.sound.stopMusic(); // Stop any existing music before starting new
    this.sound.startMusic();
  }

  /**
   * Restart after game over
   */
  restartGame() {
    this.startGame();
  }

  /**
   * Spawn enemy
   */
  spawnEnemy() {
    const x = Math.random() * (this.canvas.width - 32); // Random horizontal position
    const y = -50; // Drop from above screen
    const direction = Math.random() < 0.5 ? 1 : -1; // Random initial direction
    this.enemies.push(new Enemy(x, y, direction, this.platforms, this.canvas));
  }

  /**
   * Spawn coin on a random platform
   */
  spawnCoin() {
    if (this.coins.length >= 3) return; // Max 3 coins at a time

    const platform =
      this.platforms[Math.floor(Math.random() * this.platforms.length)];
    const x = platform.x + Math.random() * (platform.width - 24);
    const y = platform.y - 30; // Above platform
    this.coins.push(new Coin(x, y));
  }

  /**
   * Spawn gold coin near the top (requires jetpack to reach)
   */
  spawnGoldCoin() {
    if (this.goldCoin !== null) return; // Only one gold coin at a time

    // Spawn at high position, centered horizontally with some variation
    const x = this.canvas.width * (0.3 + Math.random() * 0.4);
    const y = 50; // Near top of screen
    this.goldCoin = new GoldCoin(x, y);
  }

  /**
   * Spawn jetpack on a random platform
   */
  spawnJetpack() {
    if (this.jetpack !== null) return; // Only one jetpack at a time
    if (this.player && this.player.jetpackTimer > 0) return; // Don't spawn if player has jetpack time

    const platform =
      this.platforms[Math.floor(Math.random() * this.platforms.length)];
    const x = platform.x + Math.random() * (platform.width - 32);
    const y = platform.y - 40; // Above platform
    this.jetpack = new Jetpack(x, y);
  }

  /**
   * Spawn stealth monster
   */
  spawnStealthMonster() {
    if (this.stealthMonster !== null) return; // Only one at a time

    // Spawn at a random position high up
    const x = Math.random() * this.canvas.width;
    const y = -100; // Above screen
    this.stealthMonster = new StealthMonster(x, y);
  }

  /**
   * Create explosion effect
   */
  createExplosion(x, y, color) {
    for (let i = 0; i < 20; i++) {
      this.particles.push(new Particle(x, y, color));
    }
    this.flashIntensity = 0.3;
    this.sound.playExplosion();
  }

  /**
   * Update game state
   */
  update() {
    if (this.state !== "playing") return;

    this.frame++;

    // Update player
    const action = this.player.update(this.keys, this.platforms);
    if (action === "jump") {
      this.sound.playJump();
    }

    // Update jetpack UI
    this.ui.updateJetpackBar(this.player);

    // Spawn enemies
    this.enemySpawnTimer++;
    if (this.enemySpawnTimer >= this.enemySpawnRate) {
      this.spawnEnemy();
      this.enemySpawnTimer = 0;
      // Gradually increase difficulty
      if (this.enemySpawnRate > 60) {
        this.enemySpawnRate -= 0.5;
      }
    }

    // Spawn coins
    this.coinSpawnTimer++;
    if (this.coinSpawnTimer >= this.coinSpawnRate) {
      this.spawnCoin();
      this.coinSpawnTimer = 0;
    }

    // Spawn gold coin
    this.goldCoinSpawnTimer++;
    if (this.goldCoinSpawnTimer >= this.goldCoinSpawnRate && !this.goldCoin) {
      this.spawnGoldCoin();
      this.goldCoinSpawnTimer = 0;
    }

    // Spawn jetpack
    this.jetpackSpawnTimer++;
    if (this.jetpackSpawnTimer >= this.jetpackSpawnRate) {
      this.spawnJetpack();
      this.jetpackSpawnTimer = 0;
      this.jetpackSpawnRate = Math.random() * 3600 + 1800; // Next spawn in 30-90 seconds
    }

    // Spawn stealth monster (only one at a time, every 30 seconds)
    this.stealthMonsterSpawnTimer++;
    if (
      this.stealthMonsterSpawnTimer >= this.stealthMonsterSpawnRate &&
      !this.stealthMonster
    ) {
      this.spawnStealthMonster();
      this.stealthMonsterSpawnTimer = 0;
    }

    // Update stealth monster
    if (this.stealthMonster) {
      this.stealthMonster.update(
        this.player.x + this.player.width / 2,
        this.player.y + this.player.height / 2,
        this.platforms,
        this.canvas.width,
        this.canvas.height
      );

      // Check collision with player
      if (this.stealthMonster.checkPlayerCollision(this.player)) {
        if (this.player.takeDamage()) {
          this.sound.playHit();
          this.flashIntensity = 0.5;
          this.stealthMonster.catchPlayer(); // Monster retreats after catching player
          const gameOver = this.ui.loseLife();
          if (gameOver) {
            this.state = "gameover";
            this.sound.stopMusic();
            this.sound.playGameOver();
          }
        }
      }

      // Update music tension based on monster presence
      this.sound.tensionMode = true;
    } else {
      this.sound.tensionMode = false;
    }

    // Update jetpack
    if (this.jetpack) {
      this.jetpack.update();

      // Remove expired jetpack
      if (!this.jetpack.active) {
        this.jetpack = null;
      } else if (this.jetpack.checkCollisionWithPlayer(this.player)) {
        // Player collected jetpack
        console.log("Jetpack collected! Setting hasJetpack to true");
        this.jetpack = null;
        this.player.hasJetpack = true;
        this.player.jetpackTimer = 0;
        this.sound.playExtraLife(); // Use extra life sound for pickup
      }
    }

    // Update coins
    for (let i = this.coins.length - 1; i >= 0; i--) {
      const coin = this.coins[i];
      coin.update();

      // Remove expired coins
      if (!coin.active) {
        this.coins.splice(i, 1);
        continue;
      }

      // Check collision with player
      if (coin.checkCollisionWithPlayer(this.player)) {
        this.coins.splice(i, 1);
        this.sound.playCoin();
        const extraLife = this.ui.addScore(1000);
        if (extraLife) {
          this.sound.playExtraLife();
        }
      }
    }

    // Update gold coin
    if (this.goldCoin) {
      this.goldCoin.update();

      // Remove expired gold coin
      if (!this.goldCoin.active) {
        this.goldCoin = null;
      } else if (this.goldCoin.checkCollisionWithPlayer(this.player)) {
        // Player collected gold coin
        this.goldCoin = null;
        this.sound.playExtraLife(); // Use extra life sound for big bonus
        const extraLife = this.ui.addScore(2000);
        if (extraLife) {
          this.sound.playExtraLife();
        }
      }
    }

    // Update enemies
    for (let i = this.enemies.length - 1; i >= 0; i--) {
      const enemy = this.enemies[i];
      enemy.update();

      // Remove inactive enemies
      if (!enemy.active) {
        this.enemies.splice(i, 1);
        continue;
      }

      // Check collision with player
      if (enemy.checkCollisionWithPlayer(this.player)) {
        if (this.player.takeDamage()) {
          this.sound.playHit();
          this.flashIntensity = 0.5;

          // Lose life
          const gameOver = this.ui.loseLife();
          if (gameOver) {
            this.state = "gameover";
            this.sound.stopMusic();
            this.sound.playGameOver();
          }
        }
      }
    }

    // Update projectiles
    for (let i = this.projectiles.length - 1; i >= 0; i--) {
      const projectile = this.projectiles[i];
      projectile.update();

      // Remove inactive projectiles
      if (!projectile.active) {
        this.projectiles.splice(i, 1);
        continue;
      }

      // Check collision with enemies
      for (let j = this.enemies.length - 1; j >= 0; j--) {
        const enemy = this.enemies[j];
        if (projectile.checkCollision(enemy)) {
          // Hit!
          this.createExplosion(
            enemy.x + enemy.width / 2,
            enemy.y + enemy.height / 2,
            "#ff0"
          );
          this.enemies.splice(j, 1);
          this.projectiles.splice(i, 1);

          // Add score
          const extraLife = this.ui.addScore(20);
          if (extraLife) {
            this.sound.playExtraLife();
          }

          break;
        }
      }

      // Check collision with stealth monster
      if (this.stealthMonster) {
        const bounds = this.stealthMonster.getBounds();
        if (projectile.checkCollision(bounds)) {
          // Hit stealth monster
          const died = this.stealthMonster.hit();
          this.projectiles.splice(i, 1);

          if (died) {
            // Monster defeated
            this.createExplosion(
              bounds.x + bounds.width / 2,
              bounds.y + bounds.height / 2,
              "#66f"
            );
            this.stealthMonster = null;
            this.sound.tensionMode = false;

            // Big score bonus
            const extraLife = this.ui.addScore(100);
            if (extraLife) {
              this.sound.playExtraLife();
            }
          }
        }
      }
    }

    // Update particles
    for (let i = this.particles.length - 1; i >= 0; i--) {
      const particle = this.particles[i];
      particle.update();

      if (!particle.active) {
        this.particles.splice(i, 1);
      }
    }

    // Update stars (parallax scrolling)
    for (const star of this.stars) {
      star.x -= star.speed;
      if (star.x < 0) {
        star.x = this.canvas.width;
        star.y = Math.random() * this.canvas.height;
      }
    }

    // Fade flash effect
    if (this.flashIntensity > 0) {
      this.flashIntensity -= 0.05;
    }
  }

  /**
   * Draw starfield background
   */
  drawStarfield() {
    this.ctx.fillStyle = "#000";
    this.ctx.fillRect(0, 0, this.canvas.width, this.canvas.height);

    for (const star of this.stars) {
      this.ctx.fillStyle = "#fff";
      this.ctx.fillRect(star.x, star.y, star.size, star.size);
    }
  }

  /**
   * Draw platforms
   */
  drawPlatforms() {
    this.ctx.shadowBlur = 8;
    for (const platform of this.platforms) {
      // Platform top
      this.ctx.fillStyle = "#f0f";
      this.ctx.shadowColor = "#f0f";
      this.ctx.fillRect(platform.x, platform.y, platform.width, 3);

      // Platform body
      this.ctx.fillStyle = "rgba(255, 0, 255, 0.3)";
      this.ctx.fillRect(
        platform.x,
        platform.y + 3,
        platform.width,
        platform.height - 3
      );

      // Platform outline
      this.ctx.strokeStyle = "#f0f";
      this.ctx.lineWidth = 2;
      this.ctx.strokeRect(
        platform.x,
        platform.y,
        platform.width,
        platform.height
      );
    }
    this.ctx.shadowBlur = 0;
  }

  /**
   * Apply background distortion effect for stealth monster
   * Warps pixels behind the monster by displacing them randomly
   */
  applyBackgroundDistortion() {
    if (!this.stealthMonster) return;

    const distortion = this.stealthMonster.getDistortionField();
    const ctx = this.ctx;
    const centerX = Math.floor(distortion.x);
    const centerY = Math.floor(distortion.y);
    const radius = Math.floor(distortion.radius);

    // Only process if monster is on screen
    if (
      centerX < -radius ||
      centerX > this.canvas.width + radius ||
      centerY < -radius ||
      centerY > this.canvas.height + radius
    ) {
      return;
    }

    // Calculate the region to distort
    const x = Math.max(0, centerX - radius);
    const y = Math.max(0, centerY - radius);
    const width = Math.min(radius * 2, this.canvas.width - x);
    const height = Math.min(radius * 2, this.canvas.height - y);

    if (width <= 0 || height <= 0) return;

    try {
      // Get the image data
      const imageData = ctx.getImageData(x, y, width, height);
      const data = imageData.data;
      const tempData = new Uint8ClampedArray(data);

      // Apply pixel displacement
      for (let py = 0; py < height; py++) {
        for (let px = 0; px < width; px++) {
          const worldX = x + px;
          const worldY = y + py;

          // Calculate distance from monster center
          const dx = worldX - centerX;
          const dy = worldY - centerY;
          const distance = Math.sqrt(dx * dx + dy * dy);

          if (distance < radius) {
            // Calculate displacement strength (stronger near center)
            const strength = (1 - distance / radius) * distortion.intensity;

            // Random displacement
            const offsetX = Math.floor((Math.random() - 0.5) * strength * 2);
            const offsetY = Math.floor((Math.random() - 0.5) * strength * 2);

            // Source pixel position
            const srcX = px - offsetX;
            const srcY = py - offsetY;

            // Check bounds
            if (srcX >= 0 && srcX < width && srcY >= 0 && srcY < height) {
              const destIdx = (py * width + px) * 4;
              const srcIdx = (srcY * width + srcX) * 4;

              // Copy pixel data
              data[destIdx] = tempData[srcIdx];
              data[destIdx + 1] = tempData[srcIdx + 1];
              data[destIdx + 2] = tempData[srcIdx + 2];
              data[destIdx + 3] = tempData[srcIdx + 3];
            }
          }
        }
      }

      // Put the distorted image back
      ctx.putImageData(imageData, x, y);
    } catch (e) {
      // Ignore errors (can happen at canvas edges)
    }
  }

  /**
   * Draw ground
   */
  drawGround() {
    const groundY = this.canvas.height - 50;

    // Ground line
    this.ctx.strokeStyle = "#0ff";
    this.ctx.lineWidth = 3;
    this.ctx.shadowBlur = 10;
    this.ctx.shadowColor = "#0ff";
    this.ctx.beginPath();
    this.ctx.moveTo(0, groundY);
    this.ctx.lineTo(this.canvas.width, groundY);
    this.ctx.stroke();
    this.ctx.shadowBlur = 0;

    // Grid pattern
    this.ctx.strokeStyle = "rgba(0, 255, 255, 0.3)";
    this.ctx.lineWidth = 1;

    // Vertical lines
    for (let x = this.frame % 40; x < this.canvas.width; x += 40) {
      this.ctx.beginPath();
      this.ctx.moveTo(x, groundY);
      this.ctx.lineTo(x, this.canvas.height);
      this.ctx.stroke();
    }

    // Horizontal lines
    for (let y = groundY + 10; y < this.canvas.height; y += 20) {
      this.ctx.beginPath();
      this.ctx.moveTo(0, y);
      this.ctx.lineTo(this.canvas.width, y);
      this.ctx.stroke();
    }
  }

  /**
   * Render game
   */
  render() {
    // Clear and draw background
    this.drawStarfield();
    this.drawGround();
    this.drawPlatforms();

    if (this.state === "title") {
      this.ui.drawTitleScreen(this.ctx);
      return;
    }

    if (this.state === "gameover") {
      // Draw last frame
      if (this.player) this.player.draw(this.ctx);
      for (const enemy of this.enemies) enemy.draw(this.ctx);
      for (const projectile of this.projectiles) projectile.draw(this.ctx);
      for (const particle of this.particles) particle.draw(this.ctx);

      this.ui.drawGameOverScreen(this.ctx);
      return;
    }

    // Draw game objects
    if (this.player) {
      this.player.draw(this.ctx);
    }

    for (const coin of this.coins) {
      coin.draw(this.ctx);
    }

    if (this.goldCoin) {
      this.goldCoin.draw(this.ctx);
    }

    if (this.jetpack) {
      this.jetpack.draw(this.ctx);
    }

    for (const enemy of this.enemies) {
      enemy.draw(this.ctx);
    }

    // Apply pixel distortion effect if stealth monster is present (before drawing monster)
    if (this.stealthMonster && this.state === "playing") {
      this.applyBackgroundDistortion();
    }

    // Draw stealth monster (after distortion so it appears on top)
    if (this.stealthMonster) {
      this.stealthMonster.draw(this.ctx);
    }
    for (const projectile of this.projectiles) {
      projectile.draw(this.ctx);
    }

    for (const particle of this.particles) {
      particle.draw(this.ctx);
    }

    // Flash effect
    if (this.flashIntensity > 0) {
      this.ui.drawFlash(this.ctx, this.flashIntensity);
    }
  }

  /**
   * Main game loop
   */
  gameLoop() {
    this.update();
    this.render();
    requestAnimationFrame(() => this.gameLoop());
  }
}

// Start game when page loads
window.addEventListener("load", () => {
  new Game();
});
