/**
 * UI Manager - Score, lives, high score, screens
 */
class UIManager {
  constructor() {
    this.scoreElement = document.getElementById("score");
    this.livesElement = document.getElementById("lives");
    this.highscoreElement = document.getElementById("highscore");
    this.jetpackBar = document.getElementById("jetpack-bar");
    this.jetpackBarFill = document.getElementById("jetpack-bar-fill");
    this.canvas = document.getElementById("gameCanvas");
    this.ctx = this.canvas.getContext("2d");

    this.score = 0;
    this.lives = 3;
    this.highscore = this.loadHighScore();

    this.updateDisplay();
  }

  /**
   * Load high score from localStorage
   */
  loadHighScore() {
    const saved = localStorage.getItem("doogooder_highscore");
    return saved ? parseInt(saved) : 0;
  }

  /**
   * Save high score to localStorage
   */
  saveHighScore() {
    localStorage.setItem("doogooder_highscore", this.highscore);
  }

  /**
   * Add score and check for bonus life
   */
  addScore(points) {
    const oldScore = this.score;
    this.score += points;

    // Check for 1UP every 10000 points
    if (Math.floor(this.score / 10000) > Math.floor(oldScore / 10000)) {
      this.lives++;
      this.updateDisplay();

      // Flash effect
      this.livesElement.parentElement.classList.add("flash");
      setTimeout(() => {
        this.livesElement.parentElement.classList.remove("flash");
      }, 1000);

      return true; // Signal extra life
    }

    // Update high score
    if (this.score > this.highscore) {
      this.highscore = this.score;
      this.saveHighScore();
    }

    this.updateDisplay();
    return false;
  }

  /**
   * Lose a life
   */
  loseLife() {
    this.lives--;
    this.updateDisplay();
    return this.lives <= 0;
  }

  /**
   * Reset for new game
   */
  reset() {
    this.score = 0;
    this.lives = 3;
    this.updateDisplay();
  }

  /**
   * Update HTML display
   */
  updateDisplay() {
    this.scoreElement.textContent = this.score.toString().padStart(6, "0");
    this.livesElement.textContent = this.lives;
    this.highscoreElement.textContent = this.highscore
      .toString()
      .padStart(6, "0");
  }

  /**
   * Update jetpack timer bar
   */
  updateJetpackBar(player) {
    if (player.hasJetpack) {
      this.jetpackBar.style.display = "block";
      const percentRemaining = 1 - player.jetpackTimer / player.jetpackMaxTime;
      this.jetpackBarFill.style.width = percentRemaining * 100 + "%";
    } else {
      this.jetpackBar.style.display = "none";
    }
  }

  /**
   * Draw title screen
   */
  drawTitleScreen(ctx) {
    const centerX = this.canvas.width / 2;
    const startY = 120; // Position just below the HUD elements

    // Title
    ctx.fillStyle = "#f0f";
    ctx.shadowBlur = 20;
    ctx.shadowColor = "#f0f";
    ctx.font = '48px "Press Start 2P"';
    ctx.textAlign = "center";
    ctx.fillText("DOOGOODER", centerX, startY);

    // Subtitle
    ctx.shadowBlur = 10;
    ctx.font = '16px "Press Start 2P"';
    ctx.fillStyle = "#0ff";
    ctx.shadowColor = "#0ff";
    ctx.fillText("Yutani Game Division", centerX, startY + 50);

    // Instructions
    ctx.font = '12px "Press Start 2P"';
    ctx.fillStyle = "#fff";
    ctx.shadowBlur = 5;
    ctx.fillText("Press 0 to Start", centerX, startY + 150);
    ctx.fillText("Arrow Keys / NumPad 4,6,8 to Move", centerX, startY + 190);
    ctx.fillText("Space / NumPad 0 to Shoot", centerX, startY + 220);

    // High score
    ctx.fillStyle = "#ff0";
    ctx.shadowColor = "#ff0";
    ctx.fillText(
      `HIGH SCORE: ${this.highscore.toString().padStart(6, "0")}`,
      centerX,
      startY + 300
    );

    ctx.shadowBlur = 0;
    ctx.textAlign = "left";
  }

  /**
   * Draw game over screen
   */
  drawGameOverScreen(ctx) {
    const centerX = this.canvas.width / 2;
    const centerY = this.canvas.height / 2;

    // Semi-transparent overlay
    ctx.fillStyle = "rgba(0, 0, 0, 0.7)";
    ctx.fillRect(0, 0, this.canvas.width, this.canvas.height);

    // Game Over text
    ctx.fillStyle = "#f00";
    ctx.shadowBlur = 20;
    ctx.shadowColor = "#f00";
    ctx.font = '48px "Press Start 2P"';
    ctx.textAlign = "center";
    ctx.fillText("GAME OVER", centerX, centerY - 50);

    // Final score
    ctx.font = '24px "Press Start 2P"';
    ctx.fillStyle = "#ff0";
    ctx.shadowColor = "#ff0";
    ctx.shadowBlur = 10;
    ctx.fillText(
      `SCORE: ${this.score.toString().padStart(6, "0")}`,
      centerX,
      centerY + 20
    );

    // Instructions
    ctx.font = '12px "Press Start 2P"';
    ctx.fillStyle = "#0ff";
    ctx.shadowColor = "#0ff";
    ctx.shadowBlur = 5;
    ctx.fillText("Press 0 to Restart", centerX, centerY + 100);

    ctx.shadowBlur = 0;
    ctx.textAlign = "left";
  }

  /**
   * Draw flash effect
   */
  drawFlash(ctx, intensity) {
    ctx.fillStyle = `rgba(255, 255, 255, ${intensity})`;
    ctx.fillRect(0, 0, this.canvas.width, this.canvas.height);
  }
}
