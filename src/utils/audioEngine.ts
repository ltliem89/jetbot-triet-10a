class LabAudioEngine {
  private ctx: AudioContext | null = null;
  private motorOsc: OscillatorNode | null = null;
  private motorGain: GainNode | null = null;
  private enabled = false;

  private ensureContext(): AudioContext | null {
    if (typeof window === 'undefined') return null;
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (!AudioCtx) return null;
      this.ctx = new AudioCtx();
    }
    if (this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
    return this.ctx;
  }

  public setEnabled(enabled: boolean) {
    this.enabled = enabled;
    if (!enabled && this.motorGain && this.ctx) {
      this.motorGain.gain.setTargetAtTime(0, this.ctx.currentTime, 0.04);
    } else if (enabled) {
      this.ensureContext();
    }
  }

  public isEnabled() {
    return this.enabled;
  }

  public playClick(freq = 640) {
    if (!this.enabled) return;
    const ctx = this.ensureContext();
    if (!ctx) return;

    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(freq, ctx.currentTime);
    osc.frequency.exponentialRampToValueAtTime(freq * 1.35, ctx.currentTime + 0.045);

    gain.gain.setValueAtTime(0.06, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.06);

    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start();
    osc.stop(ctx.currentTime + 0.065);
  }

  public playAlert() {
    if (!this.enabled) return;
    const ctx = this.ensureContext();
    if (!ctx) return;

    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(420, ctx.currentTime);
    osc.frequency.setValueAtTime(320, ctx.currentTime + 0.08);

    gain.gain.setValueAtTime(0.07, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.18);

    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start();
    osc.stop(ctx.currentTime + 0.19);
  }

  public updateMotorHum(normalizedSpeed: number) {
    if (!this.enabled) {
      if (this.motorGain && this.ctx) {
        this.motorGain.gain.setTargetAtTime(0, this.ctx.currentTime, 0.05);
      }
      return;
    }

    const ctx = this.ensureContext();
    if (!ctx) return;

    if (!this.motorOsc || !this.motorGain) {
      this.motorOsc = ctx.createOscillator();
      this.motorGain = ctx.createGain();
      const filter = ctx.createBiquadFilter();
      filter.type = 'lowpass';
      filter.frequency.value = 380;

      this.motorOsc.type = 'sawtooth';
      this.motorOsc.frequency.value = 75;
      this.motorGain.gain.value = 0;

      this.motorOsc.connect(filter);
      filter.connect(this.motorGain);
      this.motorGain.connect(ctx.destination);
      this.motorOsc.start();
    }

    const speed = Math.min(1, Math.abs(normalizedSpeed));
    const targetFreq = 75 + speed * 145;
    const targetGain = speed > 0.03 ? 0.018 + speed * 0.028 : 0;

    this.motorOsc.frequency.setTargetAtTime(targetFreq, ctx.currentTime, 0.06);
    this.motorGain.gain.setTargetAtTime(targetGain, ctx.currentTime, 0.06);
  }
}

export const labAudio = new LabAudioEngine();
