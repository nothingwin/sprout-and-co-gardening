// SPROUT & CO. — a tiny WebAudio synth: every sound is generated, no audio files.
// Water is filtered noise, coins are two sine pings, harvests are plucked arpeggios that
// climb with the harvest chain, and a slow C–Am–F–G pluck loop plays the garden's music.
export class GardenAudio {
  constructor(muted) {
    this.ctx = null;
    this.master = null;
    this.muted = !!muted;
    this.musicTimer = null;
    this.musicStep = 0;
  }

  // Browsers only allow audio after a gesture; the engine calls this on first pointer input.
  unlock() {
    if (this.ctx) {
      if (this.ctx.state === 'suspended') this.ctx.resume();
      return;
    }
    try {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return;
      this.ctx = new AC();
      this.master = this.ctx.createGain();
      this.master.gain.value = this.muted ? 0 : 0.5;
      this.master.connect(this.ctx.destination);
      this.startMusic();
    } catch { /* no audio device: the garden stays silent, the game plays on */ }
  }

  setMuted(m) {
    this.muted = m;
    if (this.master && this.ctx) {
      this.master.gain.setTargetAtTime(m ? 0 : 0.5, this.ctx.currentTime, 0.03);
    }
  }

  tone(freq, t0, dur, type = 'sine', vol = 0.2, slideTo = null) {
    if (!this.ctx || this.muted) return;
    const t = this.ctx.currentTime + t0;
    const o = this.ctx.createOscillator();
    const g = this.ctx.createGain();
    o.type = type;
    o.frequency.setValueAtTime(freq, t);
    if (slideTo) o.frequency.exponentialRampToValueAtTime(slideTo, t + dur);
    g.gain.setValueAtTime(0, t);
    g.gain.linearRampToValueAtTime(vol, t + 0.012);
    g.gain.exponentialRampToValueAtTime(0.0008, t + dur);
    o.connect(g); g.connect(this.master);
    o.start(t); o.stop(t + dur + 0.05);
  }

  noise(t0, dur, vol = 0.15, freqFrom = 900, freqTo = 300) {
    if (!this.ctx || this.muted) return;
    const t = this.ctx.currentTime + t0;
    const len = Math.max(1, (dur * this.ctx.sampleRate) | 0);
    const buf = this.ctx.createBuffer(1, len, this.ctx.sampleRate);
    const d = buf.getChannelData(0);
    for (let i = 0; i < len; i++) d[i] = Math.random() * 2 - 1;
    const src = this.ctx.createBufferSource();
    src.buffer = buf;
    const f = this.ctx.createBiquadFilter();
    f.type = 'bandpass'; f.Q.value = 0.8;
    f.frequency.setValueAtTime(freqFrom, t);
    f.frequency.exponentialRampToValueAtTime(freqTo, t + dur);
    const g = this.ctx.createGain();
    g.gain.setValueAtTime(vol, t);
    g.gain.exponentialRampToValueAtTime(0.0008, t + dur);
    src.connect(f); f.connect(g); g.connect(this.master);
    src.start(t); src.stop(t + dur + 0.05);
  }

  click()  { this.tone(660, 0, 0.07, 'triangle', 0.12); }
  plant()  { this.tone(180, 0, 0.12, 'sine', 0.25, 90); this.noise(0, 0.1, 0.1, 500, 200); }
  water()  { this.noise(0, 0.5, 0.22, 1400, 500); this.tone(1200, 0.05, 0.2, 'sine', 0.04, 700); }
  swat()   { this.noise(0, 0.12, 0.25, 2400, 300); }
  caw()    { this.tone(820, 0, 0.14, 'sawtooth', 0.07, 480); this.tone(760, 0.16, 0.12, 'sawtooth', 0.06, 430); }
  coin()   { this.tone(1318, 0, 0.09, 'sine', 0.16); this.tone(1760, 0.07, 0.16, 'sine', 0.16); }
  harvest(chain = 1) {
    const base = 392 * Math.pow(1.059, Math.min(chain, 10)); // climbs a semitone per chain link
    [0, 4, 7, 12].forEach((st, i) => this.tone(base * Math.pow(2, st / 12), i * 0.055, 0.22, 'triangle', 0.16));
    this.coin();
  }
  callout() {
    [523, 659, 784].forEach((f, i) => this.tone(f, i * 0.07, 0.25, 'triangle', 0.14));
  }
  fanfare(win) {
    const seq = win ? [523, 659, 784, 1046, 784, 1046] : [392, 370, 349, 311];
    seq.forEach((f, i) => this.tone(f, i * 0.13, 0.3, 'triangle', 0.15));
  }

  // A slow plucked loop: one chord every 2 seconds, garden-party tempo.
  startMusic() {
    if (this.musicTimer || !this.ctx) return;
    const chords = [
      [261.6, 329.6, 392.0], // C
      [220.0, 261.6, 329.6], // Am
      [174.6, 220.0, 261.6], // F
      [196.0, 246.9, 293.7], // G
    ];
    const step = () => {
      if (!this.muted && this.ctx) {
        const chord = chords[this.musicStep % chords.length];
        chord.forEach((f, i) => this.tone(f, i * 0.16, 1.4, 'sine', 0.045));
        if (this.musicStep % 2 === 0) this.tone(chord[0] / 2, 0, 1.8, 'sine', 0.05);
      }
      this.musicStep++;
    };
    step();
    this.musicTimer = setInterval(step, 2000);
  }
}
