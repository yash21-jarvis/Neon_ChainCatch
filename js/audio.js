const SOUND_NOTES = Object.freeze({
  spawn: [740],
  catch: [523, 784],
  combo: [659, 880, 1047],
  golden: [784, 988, 1319],
  wrong: [230, 170],
  glitch: [210, 145, 95],
  powerup: [660, 880, 1175],
  levelComplete: [523, 659, 784, 1047],
  gameOver: [392, 311, 233],
  victory: [523, 659, 784, 1047, 1319]
});

export class AudioSystem {
  constructor({ contextFactory } = {}) {
    this.contextFactory = contextFactory || (() => {
      const AudioContextClass = window.AudioContext || window.webkitAudioContext;
      if (!AudioContextClass) throw new Error("Web Audio API is not supported by this browser");
      return new AudioContextClass();
    });
    this.context = null;
    this.effectsGain = null;
    this.musicGain = null;
    this.effectsEnabled = true;
    this.musicEnabled = true;
    this.effectsVolume = 0.7;
    this.musicVolume = 0.28;
    this.musicTimer = null;
    this.musicLevel = 1;
    this.musicBeat = 0;
    this.musicRequested = false;
    this.musicPaused = false;
  }

  ensureContext() {
    if (this.context) return this.context;
    this.context = this.contextFactory();
    this.effectsGain = this.context.createGain();
    this.musicGain = this.context.createGain();
    this.effectsGain.gain.value = this.effectsVolume;
    this.musicGain.gain.value = this.musicVolume;
    this.effectsGain.connect(this.context.destination);
    this.musicGain.connect(this.context.destination);
    return this.context;
  }

  unlock() {
    const context = this.ensureContext();
    if (context.state === "suspended") {
      context.resume().catch((error) => console.error("Audio could not be resumed:", error));
    }
  }

  play(name) {
    if (!this.effectsEnabled || !SOUND_NOTES[name]) return;
    const context = this.ensureContext();
    if (context.state === "suspended") {
      context.resume()
        .then(() => this.playSequence(SOUND_NOTES[name], this.effectsGain, name))
        .catch((error) => console.error("Sound effect could not play:", error));
      return;
    }
    this.playSequence(SOUND_NOTES[name], this.effectsGain, name);
  }

  playSequence(notes, destination, name) {
    const spacing = name === "spawn" ? 0 : 0.075;
    notes.forEach((frequency, index) => {
      const waveform = name === "glitch" || name === "wrong" ? "sawtooth" : "triangle";
      this.playTone(frequency, 0.11, waveform, destination, index * spacing);
    });
  }

  playTone(frequency, duration, waveform, destination, offset = 0) {
    const context = this.ensureContext();
    const now = context.currentTime + offset;
    const oscillator = context.createOscillator();
    const gain = context.createGain();
    oscillator.type = waveform;
    oscillator.frequency.setValueAtTime(frequency, now);
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.exponentialRampToValueAtTime(0.55, now + 0.012);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);
    oscillator.connect(gain);
    gain.connect(destination);
    oscillator.start(now);
    oscillator.stop(now + duration);
  }

  startMusic(level = 1) {
    this.musicLevel = level;
    this.musicRequested = true;
    this.musicPaused = false;
    if (!this.musicEnabled || this.musicTimer) return;
    this.ensureContext();
    this.musicTimer = window.setInterval(() => {
      if (!this.musicEnabled) return;
      const root = 110 + this.musicLevel * 12;
      const scale = [1, 1.25, 1.5, 1.25, 1.75, 1.5, 1.25, 2];
      const note = root * scale[this.musicBeat % scale.length];
      this.playTone(note, 0.34, "sine", this.musicGain);
      if (this.musicLevel >= 3 && this.musicBeat % 2 === 0) {
        this.playTone(note * 2, 0.18, "triangle", this.musicGain, 0.04);
      }
      this.musicBeat += 1;
    }, Math.max(360, 720 - this.musicLevel * 62));
  }

  pauseMusic() {
    this.musicPaused = true;
    this.clearMusicTimer();
  }

  clearMusicTimer() {
    if (this.musicTimer) {
      window.clearInterval(this.musicTimer);
      this.musicTimer = null;
    }
  }

  resumeMusic() {
    this.musicPaused = false;
    if (this.musicRequested && this.musicEnabled) this.startMusic(this.musicLevel);
  }

  stopMusic() {
    this.clearMusicTimer();
    this.musicPaused = false;
    this.musicRequested = false;
    this.musicBeat = 0;
  }

  setMusicEnabled(enabled) {
    this.musicEnabled = Boolean(enabled);
    if (!this.musicEnabled) this.clearMusicTimer();
    else if (this.musicRequested && !this.musicPaused) this.startMusic(this.musicLevel);
  }

  setEffectsEnabled(enabled) {
    this.effectsEnabled = Boolean(enabled);
  }

  setMusicVolume(volume) {
    this.musicVolume = Math.max(0, Math.min(1, Number(volume)));
    if (this.musicGain) this.musicGain.gain.value = this.musicVolume;
  }

  setEffectsVolume(volume) {
    this.effectsVolume = Math.max(0, Math.min(1, Number(volume)));
    if (this.effectsGain) this.effectsGain.gain.value = this.effectsVolume;
  }
}
