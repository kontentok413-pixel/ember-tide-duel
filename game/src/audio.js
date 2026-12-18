// Procedural WebAudio synthesizer for card impacts, combos, and fanfare.

class SoundEngine {
  constructor() {
    this.ctx = null;
    this.muted = false;
  }

  unlock() {
    if (this.muted) return;
    if (!this.ctx && typeof window !== 'undefined') {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (AudioCtx) this.ctx = new AudioCtx();
    }
    if (this.ctx && this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
  }

  toggleMute() {
    this.muted = !this.muted;
    if (!this.muted) this.unlock();
    return this.muted;
  }

  tone({ freq = 440, endFreq = null, type = 'sine', duration = 0.14, gain = 0.12, delay = 0 }) {
    if (this.muted || !this.ctx) return;
    const now = this.ctx.currentTime + delay;
    const osc = this.ctx.createOscillator();
    const amp = this.ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);
    if (endFreq !== null) {
      osc.frequency.exponentialRampToValueAtTime(Math.max(20, endFreq), now + duration);
    }
    amp.gain.setValueAtTime(0.0001, now);
    amp.gain.linearRampToValueAtTime(gain, now + 0.015);
    amp.gain.exponentialRampToValueAtTime(0.0001, now + duration);
    osc.connect(amp);
    amp.connect(this.ctx.destination);
    osc.start(now);
    osc.stop(now + duration + 0.02);
  }

  playClick() {
    this.unlock();
    this.tone({ freq: 520, endFreq: 340, type: 'triangle', duration: 0.07, gain: 0.08 });
  }

  playCardDeal() {
    this.unlock();
    this.tone({ freq: 260, endFreq: 420, type: 'triangle', duration: 0.09, gain: 0.06 });
  }

  playCardPlay(suit) {
    this.unlock();
    const base = suit === 'ember' ? 310 : suit === 'tide' ? 390 : suit === 'leaf' ? 440 : 240;
    this.tone({ freq: base, endFreq: base * 1.35, type: 'triangle', duration: 0.14, gain: 0.1 });
  }

  playHit(heavy = false) {
    this.unlock();
    this.tone({
      freq: heavy ? 160 : 210,
      endFreq: 55,
      type: 'sawtooth',
      duration: heavy ? 0.22 : 0.14,
      gain: heavy ? 0.14 : 0.1,
    });
  }

  playShield() {
    this.unlock();
    this.tone({ freq: 330, endFreq: 495, type: 'sine', duration: 0.16, gain: 0.09 });
  }

  playHeal() {
    this.unlock();
    this.tone({ freq: 440, endFreq: 660, type: 'sine', duration: 0.18, gain: 0.08 });
    this.tone({ freq: 554, endFreq: 830, type: 'sine', duration: 0.2, gain: 0.07, delay: 0.06 });
  }

  playCombo() {
    this.unlock();
    const notes = [440, 554, 659, 880];
    notes.forEach((n, idx) => {
      this.tone({ freq: n, type: 'triangle', duration: 0.2, gain: 0.09, delay: idx * 0.055 });
    });
  }

  playTurnBanner() {
    this.unlock();
    this.tone({ freq: 294, endFreq: 392, type: 'triangle', duration: 0.18, gain: 0.08 });
  }

  playVictory() {
    this.unlock();
    [440, 554, 659, 880].forEach((n, i) => {
      this.tone({ freq: n, type: 'triangle', duration: 0.34, gain: 0.11, delay: i * 0.09 });
    });
  }

  playDefeat() {
    this.unlock();
    [330, 294, 247, 196].forEach((n, i) => {
      this.tone({ freq: n, type: 'sawtooth', duration: 0.32, gain: 0.08, delay: i * 0.11 });
    });
  }
}

export const sound = new SoundEngine();
