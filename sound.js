/**
 * Sound System - Web Audio API based retro sound effects
 */
class SoundSystem {
  constructor() {
    this.audioContext = null;
    this.sounds = {};
    this.enabled = true;
    this.volume = 0.3;
    this.musicVolume = 0.02;
    this.musicPlaying = false;
    this.musicOscillators = [];
    this.musicLoopTimer = null; // Track setTimeout for music loop
    this.tensionMode = false; // Faster music when stealth monster is active
    this.initAudio();
  }

  initAudio() {
    try {
      this.audioContext = new (window.AudioContext ||
        window.webkitAudioContext)();
    } catch (e) {
      console.warn("Web Audio API not supported");
      this.enabled = false;
    }
  }

  /**
   * Play laser shoot sound
   */
  playShoot() {
    if (!this.enabled || !this.audioContext) return;

    const ctx = this.audioContext;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();

    osc.connect(gain);
    gain.connect(ctx.destination);

    osc.frequency.setValueAtTime(800, ctx.currentTime);
    osc.frequency.exponentialRampToValueAtTime(200, ctx.currentTime + 0.1);

    gain.gain.setValueAtTime(this.volume, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + 0.1);

    osc.start(ctx.currentTime);
    osc.stop(ctx.currentTime + 0.1);
  }

  /**
   * Play jump sound
   */
  playJump() {
    if (!this.enabled || !this.audioContext) return;

    const ctx = this.audioContext;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();

    osc.connect(gain);
    gain.connect(ctx.destination);

    osc.frequency.setValueAtTime(300, ctx.currentTime);
    osc.frequency.exponentialRampToValueAtTime(600, ctx.currentTime + 0.15);

    gain.gain.setValueAtTime(this.volume, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + 0.15);

    osc.start(ctx.currentTime);
    osc.stop(ctx.currentTime + 0.15);
  }

  /**
   * Play explosion sound
   */
  playExplosion() {
    if (!this.enabled || !this.audioContext) return;

    const ctx = this.audioContext;
    const noise = ctx.createBufferSource();
    const gain = ctx.createGain();
    const filter = ctx.createBiquadFilter();

    // Create noise buffer
    const buffer = ctx.createBuffer(1, ctx.sampleRate * 0.3, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < buffer.length; i++) {
      data[i] = Math.random() * 2 - 1;
    }
    noise.buffer = buffer;

    filter.type = "lowpass";
    filter.frequency.setValueAtTime(1000, ctx.currentTime);
    filter.frequency.exponentialRampToValueAtTime(100, ctx.currentTime + 0.3);

    noise.connect(filter);
    filter.connect(gain);
    gain.connect(ctx.destination);

    gain.gain.setValueAtTime(this.volume * 0.8, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + 0.3);

    noise.start(ctx.currentTime);
    noise.stop(ctx.currentTime + 0.3);
  }

  /**
   * Play hit sound
   */
  playHit() {
    if (!this.enabled || !this.audioContext) return;

    const ctx = this.audioContext;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();

    osc.connect(gain);
    gain.connect(ctx.destination);

    osc.frequency.setValueAtTime(200, ctx.currentTime);
    osc.frequency.exponentialRampToValueAtTime(50, ctx.currentTime + 0.2);

    gain.gain.setValueAtTime(this.volume * 0.6, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + 0.2);

    osc.start(ctx.currentTime);
    osc.stop(ctx.currentTime + 0.2);
  }

  /**
   * Play game over sound
   */
  playGameOver() {
    if (!this.enabled || !this.audioContext) return;

    const ctx = this.audioContext;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();

    osc.connect(gain);
    gain.connect(ctx.destination);

    // Descending death sound like Pac-Man
    osc.frequency.setValueAtTime(800, ctx.currentTime);
    osc.frequency.exponentialRampToValueAtTime(700, ctx.currentTime + 0.1);
    osc.frequency.exponentialRampToValueAtTime(600, ctx.currentTime + 0.2);
    osc.frequency.exponentialRampToValueAtTime(500, ctx.currentTime + 0.3);
    osc.frequency.exponentialRampToValueAtTime(400, ctx.currentTime + 0.4);
    osc.frequency.exponentialRampToValueAtTime(300, ctx.currentTime + 0.5);
    osc.frequency.exponentialRampToValueAtTime(200, ctx.currentTime + 0.6);
    osc.frequency.exponentialRampToValueAtTime(100, ctx.currentTime + 0.8);
    osc.frequency.exponentialRampToValueAtTime(50, ctx.currentTime + 1.0);

    gain.gain.setValueAtTime(this.volume * 0.6, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + 1.0);

    osc.start(ctx.currentTime);
    osc.stop(ctx.currentTime + 1.0);
  }

  /**
   * Play extra life sound
   */
  playExtraLife() {
    if (!this.enabled || !this.audioContext) return;

    const ctx = this.audioContext;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();

    osc.connect(gain);
    gain.connect(ctx.destination);

    osc.frequency.setValueAtTime(400, ctx.currentTime);
    osc.frequency.setValueAtTime(500, ctx.currentTime + 0.1);
    osc.frequency.setValueAtTime(600, ctx.currentTime + 0.2);
    osc.frequency.setValueAtTime(800, ctx.currentTime + 0.3);

    gain.gain.setValueAtTime(this.volume * 0.5, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + 0.4);

    osc.start(ctx.currentTime);
    osc.stop(ctx.currentTime + 0.4);
  }

  /**
   * Play coin collection sound
   */
  playCoin() {
    if (!this.enabled || !this.audioContext) return;

    const ctx = this.audioContext;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();

    osc.connect(gain);
    gain.connect(ctx.destination);

    // Bright ascending tone
    osc.frequency.setValueAtTime(800, ctx.currentTime);
    osc.frequency.exponentialRampToValueAtTime(1200, ctx.currentTime + 0.1);

    gain.gain.setValueAtTime(this.volume * 0.4, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + 0.1);

    osc.start(ctx.currentTime);
    osc.stop(ctx.currentTime + 0.1);
  }

  /**
   * Start background music - retro chiptune melody
   */
  startMusic() {
    if (!this.enabled || !this.audioContext || this.musicPlaying) return;

    this.musicPlaying = true;
    this.playMusicLoop();
  }

  /**
   * Stop background music
   */
  stopMusic() {
    this.musicPlaying = false;

    // Clear the loop timer to prevent multiple music layers
    if (this.musicLoopTimer !== null) {
      clearTimeout(this.musicLoopTimer);
      this.musicLoopTimer = null;
    }

    this.musicOscillators.forEach((osc) => {
      try {
        osc.stop();
      } catch (e) {}
    });
    this.musicOscillators = [];
  }

  /**
   * Play a looping retro music sequence
   */
  playMusicLoop() {
    if (!this.musicPlaying || !this.audioContext) return;

    const ctx = this.audioContext;
    const now = ctx.currentTime;

    // Speed up when tension mode is active (stealth monster present)
    const speedMultiplier = this.tensionMode ? 0.7 : 1.0; // 30% faster in tension mode
    const sixteenth = 0.15 * speedMultiplier; // Fast 16th note timing
    const loopDuration = 8.0 * speedMultiplier;

    // Fast driving arpeggio pattern (like Sandstorm)
    const arpeggio = [];
    const pattern1 = [659.25, 880.0, 1046.5, 880.0]; // E5, A5, C6, A5
    const pattern2 = [587.33, 783.99, 987.77, 783.99]; // D5, G5, B5, G5
    const pattern3 = [523.25, 783.99, 1046.5, 783.99]; // C5, G5, C6, G5

    // Build fast repeating arpeggio (measures 1-2)
    for (let i = 0; i < 16; i++) {
      arpeggio.push({
        freq: pattern1[i % 4],
        time: i * sixteenth,
        duration: sixteenth * 0.8,
      });
    }
    // Measures 3-4 with variation
    for (let i = 0; i < 8; i++) {
      arpeggio.push({
        freq: pattern2[i % 4],
        time: (16 + i) * sixteenth,
        duration: sixteenth * 0.8,
      });
    }
    for (let i = 0; i < 8; i++) {
      arpeggio.push({
        freq: pattern3[i % 4],
        time: (24 + i) * sixteenth,
        duration: sixteenth * 0.8,
      });
    }
    // Measures 5-8 repeat with energy
    for (let i = 0; i < 16; i++) {
      arpeggio.push({
        freq: pattern1[i % 4],
        time: (32 + i) * sixteenth,
        duration: sixteenth * 0.8,
      });
    }
    for (let i = 0; i < 16; i++) {
      arpeggio.push({
        freq: pattern2[i % 4],
        time: (48 + i) * sixteenth,
        duration: sixteenth * 0.8,
      });
    }

    // Pounding bass line - quarter notes driving the rhythm
    const bass = [];
    const bassNotes = [
      164.81,
      164.81,
      164.81,
      164.81, // E3 x4
      146.83,
      146.83,
      146.83,
      146.83, // D3 x4
      130.81,
      130.81,
      196.0,
      196.0, // C3 x2, G3 x2
      164.81,
      164.81,
      164.81,
      164.81, // E3 x4
    ];

    for (let i = 0; i < bassNotes.length; i++) {
      bass.push({ freq: bassNotes[i], time: i * 0.5, duration: 0.45 });
    }

    // Add bass thump on every beat (kick drum effect)
    const kicks = [];
    for (let i = 0; i < 32; i++) {
      kicks.push({ time: i * 0.25, duration: 0.08 });
    }

    // High energy lead melody (plays over everything)
    const lead = [
      { freq: 1318.5, time: 0.0, duration: 0.3 }, // E6
      { freq: 1568.0, time: 0.5, duration: 0.3 }, // G6
      { freq: 1760.0, time: 1.0, duration: 0.6 }, // A6
      { freq: 1568.0, time: 2.0, duration: 0.3 }, // G6
      { freq: 1318.5, time: 2.5, duration: 0.3 }, // E6
      { freq: 1174.7, time: 3.0, duration: 0.3 }, // D6
      { freq: 1318.5, time: 3.5, duration: 0.5 }, // E6
      { freq: 1760.0, time: 4.5, duration: 0.3 }, // A6
      { freq: 1975.5, time: 5.0, duration: 0.3 }, // B6
      { freq: 2093.0, time: 5.5, duration: 0.6 }, // C7
      { freq: 1760.0, time: 6.5, duration: 0.3 }, // A6
      { freq: 1568.0, time: 7.0, duration: 0.5 }, // G6
    ];

    // Create arpeggio oscillators (sawtooth for brightness)
    arpeggio.forEach((note) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      const filter = ctx.createBiquadFilter();

      osc.type = "sawtooth";
      osc.frequency.value = note.freq;
      filter.type = "lowpass";
      filter.frequency.value = 3000;

      osc.connect(filter);
      filter.connect(gain);
      gain.connect(ctx.destination);

      const startTime = now + note.time;
      const endTime = startTime + note.duration;

      gain.gain.setValueAtTime(0, startTime);
      gain.gain.linearRampToValueAtTime(
        this.musicVolume * 0.4,
        startTime + 0.01
      );
      gain.gain.setValueAtTime(this.musicVolume * 0.4, endTime - 0.02);
      gain.gain.linearRampToValueAtTime(0, endTime);

      osc.start(startTime);
      osc.stop(endTime);

      this.musicOscillators.push(osc);
    });

    // Create powerful bass oscillators
    bass.forEach((note) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();

      osc.type = "sawtooth";
      osc.frequency.value = note.freq;

      osc.connect(gain);
      gain.connect(ctx.destination);

      const startTime = now + note.time;
      const endTime = startTime + note.duration;

      gain.gain.setValueAtTime(0, startTime);
      gain.gain.linearRampToValueAtTime(
        this.musicVolume * 1.2,
        startTime + 0.01
      );
      gain.gain.setValueAtTime(this.musicVolume * 1.2, endTime - 0.05);
      gain.gain.exponentialRampToValueAtTime(0.001, endTime);

      osc.start(startTime);
      osc.stop(endTime);

      this.musicOscillators.push(osc);
    });

    // Create kick drum (sub-bass thump)
    kicks.forEach((kick) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();

      osc.type = "sine";
      osc.frequency.value = 60;

      osc.connect(gain);
      gain.connect(ctx.destination);

      const startTime = now + kick.time;
      const endTime = startTime + kick.duration;

      // Pitch drop for kick effect
      osc.frequency.setValueAtTime(150, startTime);
      osc.frequency.exponentialRampToValueAtTime(60, startTime + 0.05);

      gain.gain.setValueAtTime(this.musicVolume * 2.0, startTime);
      gain.gain.exponentialRampToValueAtTime(0.001, endTime);

      osc.start(startTime);
      osc.stop(endTime);

      this.musicOscillators.push(osc);
    });

    // Create lead melody oscillators (square wave for cutting through)
    lead.forEach((note) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();

      osc.type = "square";
      osc.frequency.value = note.freq;

      osc.connect(gain);
      gain.connect(ctx.destination);

      const startTime = now + note.time;
      const endTime = startTime + note.duration;

      gain.gain.setValueAtTime(0, startTime);
      gain.gain.linearRampToValueAtTime(
        this.musicVolume * 0.3,
        startTime + 0.02
      );
      gain.gain.setValueAtTime(this.musicVolume * 0.3, endTime - 0.05);
      gain.gain.linearRampToValueAtTime(0, endTime);

      osc.start(startTime);
      osc.stop(endTime);

      this.musicOscillators.push(osc);
    });

    // Schedule next loop
    this.musicLoopTimer = setTimeout(() => {
      this.musicOscillators = [];
      this.playMusicLoop();
    }, loopDuration * 1000);
  }
}
