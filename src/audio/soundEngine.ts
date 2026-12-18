// Pure Web Audio API playful sound effects & gentle ambient music loop (zero external files)

class SoundEngine {
  private ctx: AudioContext | null = null;
  private musicTimer: number | null = null;
  private masterGain: GainNode | null = null;
  private musicGain: GainNode | null = null;
  private sfxGain: GainNode | null = null;
  private stepIdx = 0;
  public enabled = false;
  public musicEnabled = false;

  private ensureContext(): AudioContext | null {
    try {
      if (!this.ctx) {
        const AudioCtx = window.AudioContext || (window as any).webkitAudioContext;
        if (!AudioCtx) return null;
        this.ctx = new AudioCtx();
        this.masterGain = this.ctx.createGain();
        this.masterGain.gain.value = 0.85;
        this.masterGain.connect(this.ctx.destination);

        this.musicGain = this.ctx.createGain();
        this.musicGain.gain.value = 0.16;
        this.musicGain.connect(this.masterGain);

        this.sfxGain = this.ctx.createGain();
        this.sfxGain.gain.value = 0.5;
        this.sfxGain.connect(this.masterGain);
      }
      if (this.ctx.state === "suspended") {
        this.ctx.resume().catch(() => {});
      }
      return this.ctx;
    } catch {
      return null;
    }
  }

  public setSoundEnabled(on: boolean, withMusic = true) {
    this.enabled = on;
    if (on) {
      this.ensureContext();
      this.playPop(440);
      if (withMusic) this.startMusic();
    } else {
      this.stopMusic();
    }
  }

  public toggleMusic(on: boolean) {
    this.musicEnabled = on;
    if (on && this.enabled) {
      this.startMusic();
    } else {
      this.stopMusic();
    }
  }

  public startMusic() {
    this.musicEnabled = true;
    const ctx = this.ensureContext();
    if (!ctx || this.musicTimer !== null) return;

    // Gentle cheerful pentatonic marimba/kalimba chord progression (C5, D5, E5, G5, A5, C6)
    const melody = [523.25, 659.25, 783.99, 659.25, 587.33, 659.25, 880.0, 783.99];
    const bass = [261.63, 261.63, 220.0, 220.0, 174.61, 174.61, 196.0, 196.0];

    const playTick = () => {
      if (!this.enabled || !this.musicEnabled || !this.ctx || !this.musicGain) return;
      const now = this.ctx.currentTime;
      const idx = this.stepIdx % melody.length;

      // Soft warm marimba pluck
      const osc = this.ctx.createOscillator();
      const g = this.ctx.createGain();
      osc.type = "sine";
      osc.frequency.setValueAtTime(melody[idx], now);
      g.gain.setValueAtTime(0.001, now);
      g.gain.linearRampToValueAtTime(0.18, now + 0.02);
      g.gain.exponentialRampToValueAtTime(0.001, now + 0.42);
      osc.connect(g);
      g.connect(this.musicGain);
      osc.start(now);
      osc.stop(now + 0.45);

      // Gentle bass pulse every 2 steps
      if (idx % 2 === 0) {
        const bOsc = this.ctx.createOscillator();
        const bGain = this.ctx.createGain();
        bOsc.type = "triangle";
        bOsc.frequency.setValueAtTime(bass[idx], now);
        bGain.gain.setValueAtTime(0.001, now);
        bGain.gain.linearRampToValueAtTime(0.14, now + 0.04);
        bGain.gain.exponentialRampToValueAtTime(0.001, now + 0.72);
        bOsc.connect(bGain);
        bGain.connect(this.musicGain);
        bOsc.start(now);
        bOsc.stop(now + 0.75);
      }
      this.stepIdx++;
    };

    playTick();
    this.musicTimer = window.setInterval(playTick, 460);
  }

  public stopMusic() {
    this.musicEnabled = false;
    if (this.musicTimer !== null) {
      clearInterval(this.musicTimer);
      this.musicTimer = null;
    }
  }

  public playPop(freq = 420) {
    if (!this.enabled) return;
    const ctx = this.ensureContext();
    if (!ctx || !this.sfxGain) return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const g = ctx.createGain();
    osc.type = "sine";
    osc.frequency.setValueAtTime(freq, now);
    osc.frequency.exponentialRampToValueAtTime(freq * 1.55, now + 0.09);
    g.gain.setValueAtTime(0.2, now);
    g.gain.exponentialRampToValueAtTime(0.001, now + 0.14);
    osc.connect(g);
    g.connect(this.sfxGain);
    osc.start(now);
    osc.stop(now + 0.15);
  }

  public playJellyWobble(intensity = 1) {
    if (!this.enabled) return;
    const ctx = this.ensureContext();
    if (!ctx || !this.sfxGain) return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const lfo = ctx.createOscillator();
    const lfoGain = ctx.createGain();
    const g = ctx.createGain();

    osc.type = "sine";
    osc.frequency.setValueAtTime(190 + intensity * 60, now);
    osc.frequency.exponentialRampToValueAtTime(340, now + 0.22);

    lfo.frequency.setValueAtTime(18, now);
    lfoGain.gain.setValueAtTime(38, now);
    lfo.connect(lfoGain);
    lfoGain.connect(osc.frequency);

    g.gain.setValueAtTime(0.22, now);
    g.gain.exponentialRampToValueAtTime(0.001, now + 0.26);

    osc.connect(g);
    g.connect(this.sfxGain);
    lfo.start(now);
    osc.start(now);
    lfo.stop(now + 0.27);
    osc.stop(now + 0.27);
  }

  public playSplitPop() {
    if (!this.enabled) return;
    const ctx = this.ensureContext();
    if (!ctx || !this.sfxGain) return;
    [360, 540, 720].forEach((f, idx) => {
      const now = ctx.currentTime + idx * 0.045;
      const osc = ctx.createOscillator();
      const g = ctx.createGain();
      osc.type = "sine";
      osc.frequency.setValueAtTime(f, now);
      osc.frequency.exponentialRampToValueAtTime(f * 1.4, now + 0.08);
      g.gain.setValueAtTime(0.18, now);
      g.gain.exponentialRampToValueAtTime(0.001, now + 0.11);
      osc.connect(g);
      g.connect(this.sfxGain!);
      osc.start(now);
      osc.stop(now + 0.12);
    });
  }

  public playMorphChord() {
    if (!this.enabled) return;
    const ctx = this.ensureContext();
    if (!ctx || !this.sfxGain) return;
    [392.0, 493.88, 587.33, 783.99].forEach((f, idx) => {
      const now = ctx.currentTime + idx * 0.05;
      const osc = ctx.createOscillator();
      const g = ctx.createGain();
      osc.type = "triangle";
      osc.frequency.setValueAtTime(f, now);
      g.gain.setValueAtTime(0.16, now);
      g.gain.exponentialRampToValueAtTime(0.001, now + 0.28);
      osc.connect(g);
      g.connect(this.sfxGain!);
      osc.start(now);
      osc.stop(now + 0.3);
    });
  }

  public playShieldBounce() {
    if (!this.enabled) return;
    const ctx = this.ensureContext();
    if (!ctx || !this.sfxGain) return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const g = ctx.createGain();
    osc.type = "sine";
    osc.frequency.setValueAtTime(420, now);
    osc.frequency.exponentialRampToValueAtTime(140, now + 0.16);
    g.gain.setValueAtTime(0.24, now);
    g.gain.exponentialRampToValueAtTime(0.001, now + 0.18);
    osc.connect(g);
    g.connect(this.sfxGain);
    osc.start(now);
    osc.stop(now + 0.19);
  }
}

export const soundEngine = new SoundEngine();
