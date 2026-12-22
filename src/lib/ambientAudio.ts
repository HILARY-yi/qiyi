/**
 * Gentle procedural Web Audio synthesizer for quiet snow-cabin ambiance (soft filtered wind/rain + warm low drone).
 * Zero external audio URLs; defaults strictly to muted.
 */
class AmbientSoundEngine {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private active = false;

  public start(): void {
    if (this.active) return;
    const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return;

    try {
      const ctx = new AudioCtx();
      const master = ctx.createGain();
      master.gain.value = 0.0001;
      master.connect(ctx.destination);

      // Soft pink-ish filtered noise mimicking distant snow wind
      const bufferSize = ctx.sampleRate * 3;
      const noiseBuffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
      const output = noiseBuffer.getChannelData(0);
      let b0 = 0;
      let b1 = 0;
      let b2 = 0;
      for (let i = 0; i < bufferSize; i++) {
        const white = Math.random() * 2 - 1;
        b0 = 0.997 * b0 + white * 0.029;
        b1 = 0.985 * b1 + white * 0.032;
        b2 = 0.950 * b2 + white * 0.048;
        output[i] = (b0 + b1 + b2 + white * 0.01) * 0.5;
      }

      const noise = ctx.createBufferSource();
      noise.buffer = noiseBuffer;
      noise.loop = true;

      const filter = ctx.createBiquadFilter();
      filter.type = 'lowpass';
      filter.frequency.value = 460;

      const noiseGain = ctx.createGain();
      noiseGain.gain.value = 0.22;

      noise.connect(filter);
      filter.connect(noiseGain);
      noiseGain.connect(master);
      noise.start();

      // Warm quiet glass-harmonica fifth chord pad
      const freqs = [196.0, 293.66];
      freqs.forEach((f, idx) => {
        const osc = ctx.createOscillator();
        osc.type = 'sine';
        osc.frequency.value = f;
        const g = ctx.createGain();
        g.gain.value = idx === 0 ? 0.032 : 0.018;
        osc.connect(g);
        g.connect(master);
        osc.start();
      });

      master.gain.exponentialRampToValueAtTime(0.28, ctx.currentTime + 1.4);
      this.ctx = ctx;
      this.masterGain = master;
      this.active = true;
    } catch {
      // Audio autoplay blocked or unsupported
    }
  }

  public stop(): void {
    if (!this.ctx || !this.masterGain || !this.active) return;
    try {
      const ctx = this.ctx;
      const gain = this.masterGain;
      gain.gain.cancelScheduledValues(ctx.currentTime);
      gain.gain.setValueAtTime(Math.max(gain.gain.value, 0.0001), ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + 0.45);
      this.active = false;
      setTimeout(() => {
        ctx.close().catch(() => {});
        if (this.ctx === ctx) {
          this.ctx = null;
          this.masterGain = null;
        }
      }, 500);
    } catch {
      this.active = false;
    }
  }
}

export const ambientEngine = new AmbientSoundEngine();
