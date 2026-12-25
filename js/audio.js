/* ==========================================================
   CYBER SAFETY QUEST — Procedural Web Audio Synthesizer
   Zero external audio files; instant cyber arcade SFX!
   ========================================================== */

export class AudioEngine {
  constructor(enabled = true) {
    this.enabled = Boolean(enabled);
    this.ctx = null;
    this.master = null;
    this.ambientTimer = null;
    this.ambientStep = 0;
    this.ambientActive = false;
  }

  unlock() {
    if (!this.enabled) return;
    if (typeof window === "undefined") return;
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return;
    if (!this.ctx) {
      this.ctx = new AudioCtx();
      this.master = this.ctx.createGain();
      this.master.gain.value = 0.28;
      this.master.connect(this.ctx.destination);
    }
    if (this.ctx.state === "suspended") {
      this.ctx.resume().catch(() => {});
    }
  }

  setEnabled(value) {
    this.enabled = Boolean(value);
    if (!this.enabled) {
      this.stopAmbient();
    } else {
      this.unlock();
      this.playClick();
    }
  }

  tone({ freq = 440, endFreq = null, type = "sine", duration = 0.14, volume = 0.24, delay = 0 }) {
    if (!this.enabled || !this.ctx || !this.master) return;
    const t0 = this.ctx.currentTime + delay;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, t0);
    if (endFreq !== null) {
      osc.frequency.exponentialRampToValueAtTime(Math.max(20, endFreq), t0 + duration);
    }
    gain.gain.setValueAtTime(0.0001, t0);
    gain.gain.linearRampToValueAtTime(volume, t0 + 0.012);
    gain.gain.exponentialRampToValueAtTime(0.0001, t0 + duration);
    osc.connect(gain);
    gain.connect(this.master);
    osc.start(t0);
    osc.stop(t0 + duration + 0.02);
  }

  noiseBurst(duration = 0.12, volume = 0.16) {
    if (!this.enabled || !this.ctx || !this.master) return;
    const size = Math.floor(this.ctx.sampleRate * duration);
    const buffer = this.ctx.createBuffer(1, size, this.ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < size; i++) {
      data[i] = (Math.random() * 2 - 1) * (1 - i / size);
    }
    const src = this.ctx.createBufferSource();
    src.buffer = buffer;
    const filter = this.ctx.createBiquadFilter();
    filter.type = "bandpass";
    filter.frequency.value = 950;
    const gain = this.ctx.createGain();
    gain.gain.value = volume;
    src.connect(filter);
    filter.connect(gain);
    gain.connect(this.master);
    src.start();
  }

  playClick() {
    this.unlock();
    this.tone({ freq: 620, endFreq: 880, type: "triangle", duration: 0.07, volume: 0.18 });
  }

  playPulse() {
    this.unlock();
    this.tone({ freq: 240, endFreq: 760, type: "sawtooth", duration: 0.12, volume: 0.15 });
    this.tone({ freq: 520, endFreq: 1040, type: "sine", duration: 0.1, volume: 0.12, delay: 0.03 });
  }

  playSafeCorrect(combo = 1) {
    const pitchBoost = Math.min(260, (combo - 1) * 28);
    this.tone({ freq: 523 + pitchBoost, endFreq: 659 + pitchBoost, type: "triangle", duration: 0.12, volume: 0.24 });
    this.tone({ freq: 784 + pitchBoost, endFreq: 1046 + pitchBoost, type: "sine", duration: 0.18, volume: 0.2, delay: 0.06 });
  }

  playUnsafeDestroy(combo = 1) {
    const pitchBoost = Math.min(200, (combo - 1) * 22);
    this.tone({ freq: 340 + pitchBoost, endFreq: 120, type: "sawtooth", duration: 0.16, volume: 0.2 });
    this.noiseBurst(0.11, 0.16);
    this.tone({ freq: 880 + pitchBoost, endFreq: 1180 + pitchBoost, type: "triangle", duration: 0.1, volume: 0.14, delay: 0.05 });
  }

  playWrong() {
    this.tone({ freq: 190, endFreq: 95, type: "sawtooth", duration: 0.26, volume: 0.28 });
    this.tone({ freq: 155, endFreq: 78, type: "square", duration: 0.24, volume: 0.16, delay: 0.06 });
    this.noiseBurst(0.18, 0.2);
  }

  playThreatAlert() {
    this.tone({ freq: 820, endFreq: 620, type: "square", duration: 0.12, volume: 0.14 });
    this.tone({ freq: 820, endFreq: 620, type: "square", duration: 0.12, volume: 0.14, delay: 0.16 });
  }

  playShieldPickup() {
    this.tone({ freq: 587, type: "sine", duration: 0.1, volume: 0.2 });
    this.tone({ freq: 880, type: "sine", duration: 0.12, volume: 0.2, delay: 0.07 });
    this.tone({ freq: 1175, type: "triangle", duration: 0.22, volume: 0.22, delay: 0.14 });
  }

  playPhaseClear() {
    const notes = [523, 659, 784, 1046];
    notes.forEach((f, idx) => {
      this.tone({ freq: f, type: "triangle", duration: 0.2, volume: 0.2, delay: idx * 0.08 });
    });
  }

  playVictory() {
    const melody = [523, 659, 784, 1046, 987, 1046, 1318];
    melody.forEach((f, idx) => {
      this.tone({
        freq: f,
        type: idx === melody.length - 1 ? "triangle" : "sine",
        duration: idx === melody.length - 1 ? 0.55 : 0.18,
        volume: 0.24,
        delay: idx * 0.1,
      });
    });
  }

  playGameOver() {
    const notes = [330, 294, 247, 196];
    notes.forEach((f, idx) => {
      this.tone({ freq: f, endFreq: f * 0.92, type: "sawtooth", duration: 0.24, volume: 0.18, delay: idx * 0.12 });
    });
  }

  startAmbient(intensity = 1) {
    if (!this.enabled || this.ambientActive) return;
    this.ambientActive = true;
    const bassLine = [110, 110, 130.8, 98, 110, 110, 146.8, 130.8];
    const stepMs = intensity > 1 ? 260 : 340;
    this.ambientTimer = window.setInterval(() => {
      if (!this.enabled || !this.ctx || this.ctx.state !== "running") return;
      const freq = bassLine[this.ambientStep % bassLine.length];
      this.tone({ freq, endFreq: freq * 0.96, type: "triangle", duration: 0.18, volume: 0.055 });
      if (intensity > 1 && this.ambientStep % 2 === 1) {
        this.tone({ freq: freq * 4, type: "sine", duration: 0.06, volume: 0.025 });
      }
      this.ambientStep++;
    }, stepMs);
  }

  stopAmbient() {
    this.ambientActive = false;
    if (this.ambientTimer !== null) {
      clearInterval(this.ambientTimer);
      this.ambientTimer = null;
    }
  }
}
