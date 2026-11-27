// Gobble Dash — SoundEngine: every sound is synthesised with WebAudio.
// One job: make bleeps, gobbles and jingles. No audio files, no network.
export class SoundEngine {
  constructor() {
    this.context = null;
    this.muted = false;
    this.musicTimer = null;
    this.musicStep = 0;
  }

  // Browsers only allow audio after a user gesture; call from the first input.
  ensure() {
    if (!this.context) {
      const AudioContext = window.AudioContext || window.webkitAudioContext;
      if (!AudioContext) return;
      this.context = new AudioContext();
    }
    if (this.context.state === 'suspended') void this.context.resume();
  }

  toggleMute() {
    this.muted = !this.muted;
    return this.muted;
  }

  // A single oscillator blip with a pitch slide and a volume envelope.
  blip({ from = 440, to = 440, seconds = 0.12, type = 'sine', gain = 0.16, delay = 0 }) {
    if (this.muted || !this.context) return;
    const t0 = this.context.currentTime + delay;
    const osc = this.context.createOscillator();
    const amp = this.context.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(from, t0);
    osc.frequency.exponentialRampToValueAtTime(Math.max(1, to), t0 + seconds);
    amp.gain.setValueAtTime(gain, t0);
    amp.gain.exponentialRampToValueAtTime(0.001, t0 + seconds);
    osc.connect(amp).connect(this.context.destination);
    osc.start(t0);
    osc.stop(t0 + seconds + 0.02);
  }

  gobble() {
    // The turkey's signature: three fast descending clucks.
    [520, 430, 340].forEach((f, i) => this.blip({ from: f, to: f * 0.72, seconds: 0.09, type: 'square', gain: 0.1, delay: i * 0.09 }));
  }

  jump() {
    this.blip({ from: 300, to: 720, seconds: 0.16, type: 'sine', gain: 0.14 });
  }

  doubleJump() {
    this.blip({ from: 420, to: 980, seconds: 0.14, type: 'triangle', gain: 0.14 });
  }

  corn() {
    this.blip({ from: 880, to: 1320, seconds: 0.09, type: 'sine', gain: 0.12 });
  }

  goldenCorn() {
    [880, 1108, 1318].forEach((f, i) => this.blip({ from: f, to: f, seconds: 0.1, type: 'sine', gain: 0.12, delay: i * 0.07 }));
  }

  thud() {
    this.blip({ from: 180, to: 60, seconds: 0.22, type: 'sawtooth', gain: 0.2 });
  }

  spotted() {
    // The farmer spots the turkey: two alarmed notes.
    this.blip({ from: 196, to: 196, seconds: 0.12, type: 'square', gain: 0.14 });
    this.blip({ from: 262, to: 262, seconds: 0.18, type: 'square', gain: 0.14, delay: 0.13 });
  }

  hideRustle() {
    this.blip({ from: 900, to: 300, seconds: 0.18, type: 'triangle', gain: 0.07 });
  }

  caught() {
    // A sad little descending sting for the dinner table.
    [392, 330, 262, 196].forEach((f, i) => this.blip({ from: f, to: f * 0.94, seconds: 0.22, type: 'triangle', gain: 0.16, delay: i * 0.18 }));
  }

  escaped() {
    // A jaunty rising fanfare for freedom.
    [523, 659, 784, 1047, 1319].forEach((f, i) => this.blip({ from: f, to: f, seconds: 0.18, type: 'triangle', gain: 0.15, delay: i * 0.11 }));
  }

  click() {
    this.blip({ from: 660, to: 660, seconds: 0.05, type: 'sine', gain: 0.1 });
  }

  // A cheerful plucky bass line that loops while the run is on.
  startMusic() {
    if (this.muted || !this.context || this.musicTimer) return;
    const notes = [262, 330, 392, 330, 294, 370, 440, 370];
    this.musicTimer = window.setInterval(() => {
      if (this.muted || !this.context) return;
      const f = notes[this.musicStep % notes.length];
      this.musicStep += 1;
      this.blip({ from: f, to: f, seconds: 0.16, type: 'triangle', gain: 0.05 });
    }, 210);
  }

  stopMusic() {
    if (this.musicTimer) window.clearInterval(this.musicTimer);
    this.musicTimer = null;
  }
}
