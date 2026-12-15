/**
 * Lightweight Web Audio API synthesizer for the construction intro.
 * Zero external audio files; unlocks automatically on first user interaction.
 */
export class IntroSound {
  private ctx: AudioContext | null = null;
  private muted = false;
  private lastTick = 0;

  private ensureCtx(): AudioContext | null {
    if (this.muted) return null;
    if (!this.ctx && typeof window !== "undefined") {
      const AC = window.AudioContext || (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
      if (AC) {
        try {
          this.ctx = new AC();
        } catch {
          return null;
        }
      }
    }
    if (this.ctx && this.ctx.state === "suspended") {
      this.ctx.resume().catch(() => {});
    }
    return this.ctx;
  }

  unlock() {
    this.ensureCtx();
  }

  isMuted() {
    return this.muted;
  }

  toggle(): boolean {
    this.muted = !this.muted;
    if (!this.muted) this.ensureCtx();
    return this.muted;
  }

  /** Subtle mechanical keystroke tick for character-by-character typing. */
  typeTick() {
    const now = performance.now();
    if (now - this.lastTick < 42) return;
    this.lastTick = now;

    const ctx = this.ensureCtx();
    if (!ctx) return;

    const t = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = "triangle";
    osc.frequency.setValueAtTime(520 + Math.random() * 240, t);
    osc.frequency.exponentialRampToValueAtTime(180, t + 0.025);

    gain.gain.setValueAtTime(0.035, t);
    gain.gain.exponentialRampToValueAtTime(0.001, t + 0.028);

    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(t);
    osc.stop(t + 0.03);
  }

  /** Soft UI pop when placing a container, image, or button. */
  placePop() {
    const ctx = this.ensureCtx();
    if (!ctx) return;

    const t = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = "sine";
    osc.frequency.setValueAtTime(280 + Math.random() * 90, t);
    osc.frequency.exponentialRampToValueAtTime(460, t + 0.05);

    gain.gain.setValueAtTime(0.05, t);
    gain.gain.exponentialRampToValueAtTime(0.001, t + 0.065);

    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(t);
    osc.stop(t + 0.07);
  }

  /** Gentle harmonic chord when the portfolio finishes constructing. */
  completeChime() {
    const ctx = this.ensureCtx();
    if (!ctx) return;

    const t = ctx.currentTime;
    [523.25, 659.25, 783.99].forEach((freq, i) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = "sine";
      osc.frequency.setValueAtTime(freq, t + i * 0.06);
      gain.gain.setValueAtTime(0.001, t + i * 0.06);
      gain.gain.linearRampToValueAtTime(0.045, t + i * 0.06 + 0.03);
      gain.gain.exponentialRampToValueAtTime(0.001, t + i * 0.06 + 0.45);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(t + i * 0.06);
      osc.stop(t + i * 0.06 + 0.48);
    });
  }

  dispose() {
    if (this.ctx) {
      this.ctx.close().catch(() => {});
      this.ctx = null;
    }
  }
}
