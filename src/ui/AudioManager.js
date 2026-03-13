export class AudioManager {
  constructor() {
    this.enabled = true;
    this.audioContext = null;
  }

  setEnabled(enabled) {
    this.enabled = Boolean(enabled);
  }

  play(eventName) {
    if (!this.enabled || typeof window === "undefined") {
      return;
    }

    const patterns = {
      correct: [620, 0.08, "triangle"],
      incorrect: [180, 0.12, "sawtooth"],
      repeated: [260, 0.05, "square"],
      won: [740, 0.18, "triangle"],
      lost: [140, 0.22, "sine"],
      timeout: [120, 0.26, "sine"],
      start: [420, 0.06, "sine"],
      tick: [300, 0.03, "square"],
    };

    const [frequency, duration, type] = patterns[eventName] ?? patterns.correct;
    this.ensureContext();

    if (!this.audioContext) {
      return;
    }

    if (this.audioContext.state === "suspended") {
      this.audioContext
        .resume()
        .then(() => {
          this.playTone(frequency, duration, type);
        })
        .catch(() => {});
      return;
    }

    this.playTone(frequency, duration, type);
  }

  playTone(frequency, duration, type) {
    if (!this.audioContext) {
      return;
    }

    const oscillator = this.audioContext.createOscillator();
    const gainNode = this.audioContext.createGain();
    const now = this.audioContext.currentTime;

    oscillator.type = type;
    oscillator.frequency.setValueAtTime(frequency, now);
    gainNode.gain.setValueAtTime(0.0001, now);
    gainNode.gain.exponentialRampToValueAtTime(0.05, now + 0.01);
    gainNode.gain.exponentialRampToValueAtTime(0.0001, now + duration);

    oscillator.connect(gainNode);
    gainNode.connect(this.audioContext.destination);
    oscillator.start(now);
    oscillator.stop(now + duration + 0.02);
  }

  ensureContext() {
    if (this.audioContext) {
      return;
    }

    const AudioContextClass = window.AudioContext || window.webkitAudioContext;
    this.audioContext = AudioContextClass ? new AudioContextClass() : null;
  }
}
