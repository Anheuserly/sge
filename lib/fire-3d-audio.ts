// Research-backed Web Audio API Acoustic Synthesizer for SGE FireStudio
// Implements:
// - NFPA 72 / Industrial Temporal-3 (T3) & 800-970Hz / 2850Hz Fire Alarm Horn
// - 1800 RPM 4-Stroke Diesel Fire Pump (30Hz/60Hz/90Hz sub-harmonics + LPF + Waveshaper saturation)
// - 50Hz AC Centrifugal Electric Pump Hum + Impeller Fluid Whoosh
// - Dual-Band High-Pressure Sprinkler Water Spray (Impact + Mist)
// - Rotary Hydraulic Water Motor Gong Bell (Inharmonic metallic partials + clapper)

class FireAudioEngine {
  private ctx: AudioContext | null = null;
  private muted = false;
  private loopTimer: number | null = null;
  private t3Step = 0;
  private activeNodes: AudioNode[] = [];
  private activeSources: (OscillatorNode | AudioBufferSourceNode)[] = [];

  private ensureCtx(): AudioContext | null {
    if (typeof window === "undefined") return null;
    if (!this.ctx) {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (!AudioCtx) return null;
      this.ctx = new AudioCtx();
    }
    if (this.ctx.state === "suspended") {
      this.ctx.resume().catch(() => {});
    }
    return this.ctx;
  }

  private createSaturationCurve(amount = 25): Float32Array<ArrayBuffer> {
    const samples = 256;
    const buf = new ArrayBuffer(samples * 4);
    const curve = new Float32Array(buf);
    for (let i = 0; i < samples; i++) {
      const x = (i * 2) / samples - 1;
      curve[i] = ((3 + amount) * x * 20 * (Math.PI / 180)) / (Math.PI + amount * Math.abs(x));
    }
    return curve;
  }

  public setMuted(m: boolean) {
    this.muted = m;
    if (m) this.stopLoops();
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
    osc.frequency.setValueAtTime(isOpen ? 420 : 280, now);
    osc.frequency.exponentialRampToValueAtTime(isOpen ? 760 : 140, now + 0.08);
    gain.gain.setValueAtTime(0.14, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.1);
    osc.connect(gain).connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.11);
  }

  public playSprinklerPop() {
    if (this.muted) return;
    const ctx = this.ensureCtx();
    if (!ctx) return;
    const now = ctx.currentTime;
    // Glass bulb fracture transient
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = "sine";
    osc.frequency.setValueAtTime(1450, now);
    osc.frequency.exponentialRampToValueAtTime(190, now + 0.06);
    gain.gain.setValueAtTime(0.24, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.07);
    osc.connect(gain).connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.08);
  }

  public playGongBell() {
    if (this.muted) return;
    const ctx = this.ensureCtx();
    if (!ctx) return;
    const now = ctx.currentTime;
    // Metallic rotary water-motor gong (double clapper strike)
    for (const strikeOffset of [0, 0.16]) {
      for (const [freq, amp] of [
        [742, 0.045],
        [1185, 0.032],
        [1790, 0.02],
        [2410, 0.012],
      ]) {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = "sine";
        osc.frequency.setValueAtTime(freq, now + strikeOffset);
        gain.gain.setValueAtTime(amp, now + strikeOffset);
        gain.gain.exponentialRampToValueAtTime(0.0008, now + strikeOffset + 0.42);
        osc.connect(gain).connect(ctx.destination);
        osc.start(now + strikeOffset);
        osc.stop(now + strikeOffset + 0.45);
      }
    }
  }

  // NFPA 72 / Industrial Horn Pulse (0.45s burst of filtered 880Hz + 2850Hz piezo harmonic)
  public playTemporal3Pulse() {
    if (this.muted) return;
    const ctx = this.ensureCtx();
    if (!ctx) return;
    const now = ctx.currentTime;

    const filter = ctx.createBiquadFilter();
    filter.type = "bandpass";
    filter.frequency.value = 1850;
    filter.Q.value = 1.1;

    const masterGain = ctx.createGain();
    masterGain.gain.setValueAtTime(0.001, now);
    masterGain.gain.linearRampToValueAtTime(0.055, now + 0.02);
    masterGain.gain.setValueAtTime(0.055, now + 0.42);
    masterGain.gain.exponentialRampToValueAtTime(0.001, now + 0.48);

    const oscLow = ctx.createOscillator();
    oscLow.type = "square";
    oscLow.frequency.setValueAtTime(860, now);
    oscLow.frequency.linearRampToValueAtTime(950, now + 0.45);

    const oscHigh = ctx.createOscillator();
    oscHigh.type = "triangle";
    oscHigh.frequency.setValueAtTime(2850, now);

    const lowG = ctx.createGain();
    lowG.gain.value = 0.7;
    const highG = ctx.createGain();
    highG.gain.value = 0.35;

    oscLow.connect(lowG).connect(filter);
    oscHigh.connect(highG).connect(filter);
    filter.connect(masterGain).connect(ctx.destination);

    oscLow.start(now);
    oscHigh.start(now);
    oscLow.stop(now + 0.5);
    oscHigh.stop(now + 0.5);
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

    // 1. Realistic Pump Soundscape
    if (options.pumpType === "diesel") {
      // 1800 RPM 4-stroke diesel: 30Hz sub-harmonic + 60Hz firing + 90Hz 1.5x + LPF + Saturation
      const lpf = ctx.createBiquadFilter();
      lpf.type = "lowpass";
      lpf.frequency.value = 340;

      const shaper = ctx.createWaveShaper();
      shaper.curve = this.createSaturationCurve(22);

      const master = ctx.createGain();
      master.gain.value = 0.065;

      for (const [freq, type, vol] of [
        [30, "sawtooth", 0.55],
        [60, "sawtooth", 0.85],
        [90, "triangle", 0.45],
        [150, "triangle", 0.25],
      ] as [number, OscillatorType, number][]) {
        const osc = ctx.createOscillator();
        const g = ctx.createGain();
        osc.type = type;
        osc.frequency.value = freq;
        g.gain.value = vol;
        osc.connect(g).connect(shaper);
        osc.start();
        this.activeSources.push(osc);
        this.activeNodes.push(g);
      }

      shaper.connect(lpf).connect(master).connect(ctx.destination);
      this.activeNodes.push(shaper, lpf, master);
    } else if (options.pumpType !== "none") {
      // Centrifugal Electric / Jockey / Terrace Pump: 50Hz AC + 100Hz + 150Hz + impeller whoosh
      const baseFreq =
        options.pumpType === "electric" ? 50 : options.pumpType === "terrace" ? 65 : 85;
      const master = ctx.createGain();
      master.gain.value = 0.032;

      for (const [mult, amp] of [
        [1, 0.7],
        [2, 0.45],
        [3, 0.22],
      ]) {
        const osc = ctx.createOscillator();
        const g = ctx.createGain();
        osc.type = "triangle";
        osc.frequency.value = baseFreq * mult;
        g.gain.value = amp;
        osc.connect(g).connect(master);
        osc.start();
        this.activeSources.push(osc);
        this.activeNodes.push(g);
      }
      master.connect(ctx.destination);
      this.activeNodes.push(master);
    }

    // 2. Dual-Band High-Pressure Sprinkler Water Spray (Water Impact + Fine Mist)
    if (options.sprinklerFlow) {
      const bufferSize = ctx.sampleRate * 2;
      const noiseBuffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
      const output = noiseBuffer.getChannelData(0);
      // Pink-weighted noise approximation
      let b0 = 0;
      let b1 = 0;
      let b2 = 0;
      for (let i = 0; i < bufferSize; i++) {
        const white = Math.random() * 2 - 1;
        b0 = 0.99765 * b0 + white * 0.099046;
        b1 = 0.963 * b1 + white * 0.2965164;
        b2 = 0.57 * b2 + white * 1.0526913;
        output[i] = (b0 + b1 + b2 + white * 0.1848) * 0.15;
      }

      const noiseSrc = ctx.createBufferSource();
      noiseSrc.buffer = noiseBuffer;
      noiseSrc.loop = true;

      const mistFilter = ctx.createBiquadFilter();
      mistFilter.type = "bandpass";
      mistFilter.frequency.value = 3400;
      mistFilter.Q.value = 0.65;

      const bodyFilter = ctx.createBiquadFilter();
      bodyFilter.type = "lowpass";
      bodyFilter.frequency.value = 900;

      const sprayGain = ctx.createGain();
      sprayGain.gain.value = 0.095;

      noiseSrc.connect(mistFilter).connect(sprayGain);
      noiseSrc.connect(bodyFilter).connect(sprayGain);
      sprayGain.connect(ctx.destination);
      noiseSrc.start();

      this.activeSources.push(noiseSrc);
      this.activeNodes.push(mistFilter, bodyFilter, sprayGain);
    }

    // 3. Synchronized Temporal-3 Hooter + Rotary Water Motor Gong (500ms step clock)
    if (options.alarmSiren || options.sprinklerFlow) {
      this.t3Step = 0;
      const tick = () => {
        if (this.muted) return;
        const step = this.t3Step % 8; // 8 × 500ms = 4.0s Temporal-3 cycle
        // T3 pulses on steps 0, 2, 4; silent pause on 1, 3, 5, 6, 7
        if (options.alarmSiren && (step === 0 || step === 2 || step === 4)) {
          this.playTemporal3Pulse();
        }
        if (options.sprinklerFlow && step % 2 === 0) {
          this.playGongBell();
        }
        this.t3Step += 1;
      };
      tick();
      this.loopTimer = window.setInterval(tick, 500);
    }
  }

  public stopLoops() {
    if (this.loopTimer !== null) {
      window.clearInterval(this.loopTimer);
      this.loopTimer = null;
    }
    for (const src of this.activeSources) {
      try {
        src.stop();
        src.disconnect();
      } catch {
        // ignore
      }
    }
    for (const node of this.activeNodes) {
      try {
        node.disconnect();
      } catch {
        // ignore
      }
    }
    this.activeSources = [];
    this.activeNodes = [];
  }

  public dispose() {
    this.stopLoops();
    if (this.ctx) {
      this.ctx.close().catch(() => {});
      this.ctx = null;
    }
  }
}

export const fireAudio = new FireAudioEngine();
