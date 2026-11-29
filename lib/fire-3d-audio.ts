// Web Audio API Synthesizer for SGE FireStudio (zero external audio asset dependencies)

class FireAudioEngine {
  private ctx: AudioContext | null = null;
  private muted = false;
  private loopTimer: number | null = null;
  private pumpOsc: OscillatorNode | null = null;
  private pumpGain: GainNode | null = null;
  private sprayNode: AudioBufferSourceNode | null = null;
  private sprayGain: GainNode | null = null;

  private ensureCtx(): AudioContext | null {
    if (typeof window === "undefined") return null;
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (!AudioCtx) return null;
      this.ctx = new AudioCtx();
    }
    if (this.ctx.state === "suspended") {
      this.ctx.resume().catch(() => {});
    }
    return this.ctx;
  }

  public setMuted(m: boolean) {
    this.muted = m;
    if (m) {
      this.stopLoops();
    }
  }

  public isMuted() {
    return this.muted;
  }

  public playValveClick(isOpen: boolean) {
    if (this.muted) return;
    const ctx = this.ensureCtx();
    if (!ctx) return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = "triangle";
    osc.frequency.setValueAtTime(isOpen ? 520 : 340, now);
    osc.frequency.exponentialRampToValueAtTime(isOpen ? 820 : 210, now + 0.09);
    gain.gain.setValueAtTime(0.14, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.11);
    osc.connect(gain).connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.12);
  }

  public playSprinklerPop() {
    if (this.muted) return;
    const ctx = this.ensureCtx();
    if (!ctx) return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = "sine";
    osc.frequency.setValueAtTime(980, now);
    osc.frequency.exponentialRampToValueAtTime(160, now + 0.08);
    gain.gain.setValueAtTime(0.22, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.09);
    osc.connect(gain).connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.1);
  }

  public playGongBell() {
    if (this.muted) return;
    const ctx = this.ensureCtx();
    if (!ctx) return;
    const now = ctx.currentTime;
    // Metallic bell partials
    for (const freq of [880, 1320, 1760]) {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = "sine";
      osc.frequency.setValueAtTime(freq, now);
      gain.gain.setValueAtTime(0.06, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.45);
      osc.connect(gain).connect(ctx.destination);
      osc.start(now);
      osc.stop(now + 0.46);
    }
  }

  public playSirenPulse() {
    if (this.muted) return;
    const ctx = this.ensureCtx();
    if (!ctx) return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = "sawtooth";
    osc.frequency.setValueAtTime(620, now);
    osc.frequency.linearRampToValueAtTime(980, now + 0.35);
    osc.frequency.linearRampToValueAtTime(620, now + 0.7);
    gain.gain.setValueAtTime(0.045, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.72);
    osc.connect(gain).connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.74);
  }

  public startActiveLoop(options: {
    alarmSiren: boolean;
    sprinklerFlow: boolean;
    pumpType: "none" | "jockey" | "electric" | "diesel" | "terrace";
  }) {
    this.stopLoops();
    if (this.muted) return;
    const ctx = this.ensureCtx();
    if (!ctx) return;

    // 1. Continuous Pump Motor / Diesel Rumble
    if (options.pumpType !== "none") {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = options.pumpType === "diesel" ? "sawtooth" : "triangle";
      osc.frequency.value =
        options.pumpType === "diesel"
          ? 56
          : options.pumpType === "electric"
            ? 110
            : options.pumpType === "terrace"
              ? 135
              : 165;
      gain.gain.value = options.pumpType === "diesel" ? 0.055 : 0.035;
      osc.connect(gain).connect(ctx.destination);
      osc.start();
      this.pumpOsc = osc;
      this.pumpGain = gain;
    }

    // 2. Continuous Sprinkler Water Spray Hiss
    if (options.sprinklerFlow) {
      const bufferSize = ctx.sampleRate * 2;
      const noiseBuffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
      const output = noiseBuffer.getChannelData(0);
      for (let i = 0; i < bufferSize; i++) {
        output[i] = Math.random() * 2 - 1;
      }
      const whiteNoise = ctx.createBufferSource();
      whiteNoise.buffer = noiseBuffer;
      whiteNoise.loop = true;

      const filter = ctx.createBiquadFilter();
      filter.type = "bandpass";
      filter.frequency.value = 2600;
      filter.Q.value = 0.7;

      const gain = ctx.createGain();
      gain.gain.value = 0.04;
      whiteNoise.connect(filter).connect(gain).connect(ctx.destination);
      whiteNoise.start();
      this.sprayNode = whiteNoise;
      this.sprayGain = gain;
    }

    // 3. Periodic Hooter Siren + Water Motor Gong
    if (options.alarmSiren || options.sprinklerFlow) {
      const tick = () => {
        if (this.muted) return;
        if (options.alarmSiren) this.playSirenPulse();
        if (options.sprinklerFlow) this.playGongBell();
      };
      tick();
      this.loopTimer = window.setInterval(tick, 1400);
    }
  }

  public stopLoops() {
    if (this.loopTimer !== null) {
      window.clearInterval(this.loopTimer);
      this.loopTimer = null;
    }
    if (this.pumpOsc) {
      try {
        this.pumpOsc.stop();
        this.pumpOsc.disconnect();
      } catch {
        // ignore
      }
      this.pumpOsc = null;
      this.pumpGain = null;
    }
    if (this.sprayNode) {
      try {
        this.sprayNode.stop();
        this.sprayNode.disconnect();
      } catch {
        // ignore
      }
      this.sprayNode = null;
      this.sprayGain = null;
    }
  }
}

export const fireAudio = new FireAudioEngine();
