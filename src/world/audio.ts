import type { VehicleType } from '../types/game';

/**
 * Procedural Web Audio synthesizer for JAIPURVERSE 4.0:
 * - Lake waves & Jaipur street ambience
 * - Bird chirps
 * - Footsteps synced to stride
 * - Triple vehicle engine synths (Honda Activa CVT, Sports Bike twin exhaust, Mahindra Thar diesel 4x4)
 * - Vehicle-specific horns (H), tire drift squeal, Rajasthani Lo-Fi Chill Radio loop (R)
 * - Car door, Pani Puri crunch, Chai sip, Shutter click, Discovery & Payment chimes
 */
export class JaipurAudioEngine {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private engineOsc: OscillatorNode | null = null;
  private engineSubOsc: OscillatorNode | null = null;
  private engineGain: GainNode | null = null;
  private engineFilter: BiquadFilterNode | null = null;
  private ambientGain: GainNode | null = null;

  // Tire squeal synth nodes
  private squealGain: GainNode | null = null;
  private squealFilter: BiquadFilterNode | null = null;

  // Rajasthani Lo-Fi Chill Radio loop
  private radioEnabled = false;
  private radioGain: GainNode | null = null;
  private radioStepTimer = 0;
  private radioStepIdx = 0;

  // Bazaar & Cafe crowd murmur ambience
  private crowdGain: GainNode | null = null;
  private crowdFilter: BiquadFilterNode | null = null;
  private crowdBurstTimer = 0.8;

  private muted = false;
  private initialized = false;
  private birdTimer = 2.5;
  private lastHornAt = 0;

  public init(): void {
    if (this.initialized) {
      if (this.ctx && this.ctx.state === 'suspended') {
        void this.ctx.resume();
      }
      return;
    }

    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return;

    this.ctx = new AudioCtx();
    this.masterGain = this.ctx.createGain();
    this.masterGain.gain.value = this.muted ? 0 : 0.7;
    this.masterGain.connect(this.ctx.destination);

    // 1. Lake lapping + Jaipur breeze noise buffer
    const sampleRate = this.ctx.sampleRate;
    const len = sampleRate * 3;
    const noiseBuffer = this.ctx.createBuffer(1, len, sampleRate);
    const data = noiseBuffer.getChannelData(0);
    let b0 = 0;
    let b1 = 0;
    let b2 = 0;
    for (let i = 0; i < len; i++) {
      const white = Math.random() * 2 - 1;
      b0 = 0.997 * b0 + white * 0.029;
      b1 = 0.985 * b1 + white * 0.032;
      b2 = 0.95 * b2 + white * 0.048;
      data[i] = (b0 + b1 + b2 + white * 0.08) * 0.22;
    }

    const noiseSrc = this.ctx.createBufferSource();
    noiseSrc.buffer = noiseBuffer;
    noiseSrc.loop = true;

    const lakeFilter = this.ctx.createBiquadFilter();
    lakeFilter.type = 'lowpass';
    lakeFilter.frequency.value = 420;

    const lfo = this.ctx.createOscillator();
    lfo.frequency.value = 0.22;
    const lfoGain = this.ctx.createGain();
    lfoGain.gain.value = 180;
    lfo.connect(lfoGain);
    lfoGain.connect(lakeFilter.frequency);
    lfo.start();

    this.ambientGain = this.ctx.createGain();
    this.ambientGain.gain.value = 0.14;

    noiseSrc.connect(lakeFilter);
    lakeFilter.connect(this.ambientGain);
    this.ambientGain.connect(this.masterGain);
    noiseSrc.start();

    // 2. Multi-vehicle engine synth
    this.engineOsc = this.ctx.createOscillator();
    this.engineOsc.type = 'sawtooth';
    this.engineOsc.frequency.value = 54;

    this.engineSubOsc = this.ctx.createOscillator();
    this.engineSubOsc.type = 'triangle';
    this.engineSubOsc.frequency.value = 27;

    this.engineFilter = this.ctx.createBiquadFilter();
    this.engineFilter.type = 'lowpass';
    this.engineFilter.frequency.value = 190;
    this.engineFilter.Q.value = 2.4;

    this.engineGain = this.ctx.createGain();
    this.engineGain.gain.value = 0.0;

    this.engineOsc.connect(this.engineFilter);
    this.engineSubOsc.connect(this.engineFilter);
    this.engineFilter.connect(this.engineGain);
    this.engineGain.connect(this.masterGain);

    this.engineOsc.start();
    this.engineSubOsc.start();

    // 3. Tire drift / brake squeal filtered noise bus
    const squealSrc = this.ctx.createBufferSource();
    squealSrc.buffer = noiseBuffer;
    squealSrc.loop = true;
    this.squealFilter = this.ctx.createBiquadFilter();
    this.squealFilter.type = 'bandpass';
    this.squealFilter.frequency.value = 1450;
    this.squealFilter.Q.value = 9.0;
    this.squealGain = this.ctx.createGain();
    this.squealGain.gain.value = 0;
    squealSrc.connect(this.squealFilter);
    this.squealFilter.connect(this.squealGain);
    this.squealGain.connect(this.masterGain);
    squealSrc.start();

    // 4. Rajasthani Lo-Fi Chill Radio Bus
    this.radioGain = this.ctx.createGain();
    this.radioGain.gain.value = this.radioEnabled ? 0.22 : 0;
    this.radioGain.connect(this.masterGain);

    // 5. Bustling Bazaar & Cafe Crowd Chatter Ambience Bus
    const crowdSrc = this.ctx.createBufferSource();
    crowdSrc.buffer = noiseBuffer;
    crowdSrc.loop = true;

    this.crowdFilter = this.ctx.createBiquadFilter();
    this.crowdFilter.type = 'bandpass';
    this.crowdFilter.frequency.value = 640;
    this.crowdFilter.Q.value = 0.9;

    const crowdLfo = this.ctx.createOscillator();
    crowdLfo.frequency.value = 1.15;
    const crowdLfoGain = this.ctx.createGain();
    crowdLfoGain.gain.value = 185;
    crowdLfo.connect(crowdLfoGain);
    crowdLfoGain.connect(this.crowdFilter.frequency);
    crowdLfo.start();

    this.crowdGain = this.ctx.createGain();
    this.crowdGain.gain.value = 0.0;

    crowdSrc.connect(this.crowdFilter);
    this.crowdFilter.connect(this.crowdGain);
    this.crowdGain.connect(this.masterGain);
    crowdSrc.start();

    this.initialized = true;
  }

  public setMuted(muted: boolean): void {
    this.muted = muted;
    if (this.masterGain && this.ctx) {
      this.masterGain.gain.setTargetAtTime(muted ? 0 : 0.7, this.ctx.currentTime, 0.05);
    }
  }

  public setRadioEnabled(enabled: boolean): void {
    this.radioEnabled = enabled;
    if (this.radioGain && this.ctx) {
      this.radioGain.gain.setTargetAtTime(enabled ? 0.22 : 0, this.ctx.currentTime, 0.12);
    }
  }

  public update(
    dt: number,
    activeVehicle: VehicleType,
    speedAbs: number,
    tireSlipIntensity = 0,
    crowdIntensity = 0,
    inObservatory = false,
  ): void {
    if (!this.initialized || !this.ctx) return;
    const now = this.ctx.currentTime;

    if (this.engineGain && this.engineOsc && this.engineSubOsc && this.engineFilter) {
      if (activeVehicle === 'activa') {
        const rpmRatio = Math.min(speedAbs / 18.0, 1.0);
        const baseFreq = 52 + rpmRatio * 96;
        this.engineOsc.frequency.setTargetAtTime(baseFreq, now, 0.08);
        this.engineSubOsc.frequency.setTargetAtTime(baseFreq * 0.5, now, 0.08);
        this.engineFilter.frequency.setTargetAtTime(175 + rpmRatio * 420, now, 0.08);
        this.engineGain.gain.setTargetAtTime(0.055 + rpmRatio * 0.075, now, 0.08);
      } else if (activeVehicle === 'sportbike') {
        const rpmRatio = Math.min(speedAbs / 26.0, 1.0);
        const baseFreq = 72 + rpmRatio * 155;
        this.engineOsc.frequency.setTargetAtTime(baseFreq, now, 0.06);
        this.engineSubOsc.frequency.setTargetAtTime(baseFreq * 0.5, now, 0.06);
        this.engineFilter.frequency.setTargetAtTime(240 + rpmRatio * 780, now, 0.06);
        this.engineGain.gain.setTargetAtTime(0.07 + rpmRatio * 0.09, now, 0.06);
      } else if (activeVehicle === 'bullet') {
        // Signature Royal Enfield long-stroke dug-dug-dug low thump
        const rpmRatio = Math.min(speedAbs / 24.0, 1.0);
        const baseFreq = 32 + rpmRatio * 68;
        this.engineOsc.frequency.setTargetAtTime(baseFreq, now, 0.06);
        this.engineSubOsc.frequency.setTargetAtTime(baseFreq * 0.5, now, 0.06);
        this.engineFilter.frequency.setTargetAtTime(135 + rpmRatio * 340, now, 0.06);
        this.engineGain.gain.setTargetAtTime(0.09 + rpmRatio * 0.1, now, 0.06);
      } else if (activeVehicle === 'auto') {
        // Characteristic 2/4-stroke Bajaj RE autorickshaw buzz
        const rpmRatio = Math.min(speedAbs / 16.5, 1.0);
        const baseFreq = 62 + rpmRatio * 112;
        this.engineOsc.frequency.setTargetAtTime(baseFreq, now, 0.07);
        this.engineSubOsc.frequency.setTargetAtTime(baseFreq * 0.5, now, 0.07);
        this.engineFilter.frequency.setTargetAtTime(220 + rpmRatio * 510, now, 0.07);
        this.engineGain.gain.setTargetAtTime(0.065 + rpmRatio * 0.075, now, 0.07);
      } else if (activeVehicle === 'bus') {
        // Deep heavy commercial diesel transit bus rumble
        const rpmRatio = Math.min(speedAbs / 20.0, 1.0);
        const baseFreq = 28 + rpmRatio * 54;
        this.engineOsc.frequency.setTargetAtTime(baseFreq, now, 0.09);
        this.engineSubOsc.frequency.setTargetAtTime(baseFreq * 0.5, now, 0.09);
        this.engineFilter.frequency.setTargetAtTime(110 + rpmRatio * 260, now, 0.09);
        this.engineGain.gain.setTargetAtTime(0.095 + rpmRatio * 0.095, now, 0.09);
      } else if (activeVehicle === 'thar') {
        const rpmRatio = Math.min(speedAbs / 28.0, 1.0);
        const baseFreq = 38 + rpmRatio * 88;
        this.engineOsc.frequency.setTargetAtTime(baseFreq, now, 0.07);
        this.engineSubOsc.frequency.setTargetAtTime(baseFreq * 0.5, now, 0.07);
        this.engineFilter.frequency.setTargetAtTime(140 + rpmRatio * 390, now, 0.07);
        this.engineGain.gain.setTargetAtTime(0.085 + rpmRatio * 0.095, now, 0.07);
      } else {
        this.engineGain.gain.setTargetAtTime(0, now, 0.08);
      }
    }

    if (this.squealGain && this.squealFilter) {
      const slip = activeVehicle === 'none' ? 0 : Math.min(1, Math.max(0, tireSlipIntensity));
      this.squealGain.gain.setTargetAtTime(slip * 0.055, now, 0.04);
      this.squealFilter.frequency.setTargetAtTime(1250 + slip * 480, now, 0.05);
    }

    if (this.ambientGain) {
      this.ambientGain.gain.setTargetAtTime(inObservatory ? 0.19 : 0.14, now, 0.35);
    }

    if (this.crowdGain) {
      const baseCrowd = this.muted ? 0 : Math.min(1, Math.max(0, crowdIntensity));
      const clampedCrowd = inObservatory ? baseCrowd * 0.15 : baseCrowd;
      this.crowdGain.gain.setTargetAtTime(clampedCrowd * 0.14, now, 0.25);

      if (clampedCrowd > 0.25) {
        this.crowdBurstTimer -= dt;
        if (this.crowdBurstTimer <= 0) {
          this.crowdBurstTimer = 0.7 + Math.random() * 1.4;
          this.playCrowdChatterSyllable(clampedCrowd);
        }
      }
    }

    if (this.radioEnabled && !this.muted && this.radioGain) {
      this.radioStepTimer -= dt;
      if (this.radioStepTimer <= 0) {
        this.radioStepTimer = 0.34; // ~88 BPM lo-fi eighth-note pulse
        this.triggerRadioStep(this.radioStepIdx);
        this.radioStepIdx = (this.radioStepIdx + 1) % 16;
      }
    }

    this.birdTimer -= dt;
    if (this.birdTimer <= 0) {
      this.birdTimer = inObservatory ? 2.6 + Math.random() * 3.5 : 3.5 + Math.random() * 5.0;
      if (!this.muted) {
        this.playBirdChirp();
      }
    }
  }

  private playCrowdChatterSyllable(intensity: number): void {
    if (!this.ctx || !this.masterGain || this.muted) return;
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const filter = this.ctx.createBiquadFilter();
    const gain = this.ctx.createGain();
    const baseF = 165 + Math.random() * 160;
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(baseF, now);
    osc.frequency.exponentialRampToValueAtTime(baseF * (0.85 + Math.random() * 0.32), now + 0.14);

    filter.type = 'bandpass';
    filter.frequency.value = 650 + Math.random() * 450;
    filter.Q.value = 2.4;

    const amp = 0.014 * intensity;
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.linearRampToValueAtTime(amp, now + 0.035);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.18);

    osc.connect(filter);
    filter.connect(gain);
    gain.connect(this.masterGain);
    osc.start(now);
    osc.stop(now + 0.2);
  }

  /**
   * Procedural Rajasthani Maand-inspired Pentatonic Lo-Fi groove (zero external MP3s).
   */
  private triggerRadioStep(step: number): void {
    if (!this.ctx || !this.radioGain) return;
    const now = this.ctx.currentTime;

    // Warm Maand scale (C4, D4, E4, G4, A4, C5, D5)
    const melody = [
      523.25, 0, 392.0, 440.0,
      329.63, 0, 293.66, 329.63,
      392.0, 440.0, 523.25, 0,
      587.33, 523.25, 440.0, 392.0,
    ];

    const noteFreq = melody[step];
    if (noteFreq > 0) {
      const osc = this.ctx.createOscillator();
      const filter = this.ctx.createBiquadFilter();
      const g = this.ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(noteFreq, now);
      // Gentle Rajasthani gamak/slide feel
      osc.frequency.exponentialRampToValueAtTime(noteFreq * 0.996, now + 0.25);
      filter.type = 'lowpass';
      filter.frequency.value = 1150;

      g.gain.setValueAtTime(0.001, now);
      g.gain.linearRampToValueAtTime(0.16, now + 0.025);
      g.gain.exponentialRampToValueAtTime(0.001, now + 0.45);

      osc.connect(filter);
      filter.connect(g);
      g.connect(this.radioGain);
      osc.start(now);
      osc.stop(now + 0.48);
    }

    // Warm lo-fi kick / tabla bayan thump on beats 0, 6, 8, 14
    if (step === 0 || step === 6 || step === 8 || step === 14) {
      const kick = this.ctx.createOscillator();
      const kg = this.ctx.createGain();
      kick.type = 'sine';
      kick.frequency.setValueAtTime(step % 8 === 0 ? 115 : 145, now);
      kick.frequency.exponentialRampToValueAtTime(48, now + 0.12);
      kg.gain.setValueAtTime(0.24, now);
      kg.gain.exponentialRampToValueAtTime(0.001, now + 0.14);
      kick.connect(kg);
      kg.connect(this.radioGain);
      kick.start(now);
      kick.stop(now + 0.16);
    }

    // Soft drone pad every bar start
    if (step === 0 || step === 8) {
      const chord = step === 0 ? [130.81, 196.0, 261.63] : [146.83, 220.0, 293.66];
      chord.forEach((f) => {
        if (!this.ctx || !this.radioGain) return;
        const pad = this.ctx.createOscillator();
        const pg = this.ctx.createGain();
        pad.type = 'sine';
        pad.frequency.setValueAtTime(f, now);
        pg.gain.setValueAtTime(0.001, now);
        pg.gain.linearRampToValueAtTime(0.06, now + 0.3);
        pg.gain.exponentialRampToValueAtTime(0.001, now + 2.6);
        pad.connect(pg);
        pg.connect(this.radioGain);
        pad.start(now);
        pad.stop(now + 2.7);
      });
    }
  }

  public playHorn(vehicleType: VehicleType): void {
    if (!this.initialized || !this.ctx || !this.masterGain || this.muted) return;
    const now = this.ctx.currentTime;
    if (now - this.lastHornAt < 0.22) return;
    this.lastHornAt = now;

    if (vehicleType === 'bus') {
      // Heavy JCTSL pneumatic air-horn chord (220Hz + 277Hz)
      [220, 277].forEach((freq) => {
        if (!this.ctx || !this.masterGain) return;
        const osc = this.ctx.createOscillator();
        const filter = this.ctx.createBiquadFilter();
        const gain = this.ctx.createGain();
        osc.type = 'sawtooth';
        osc.frequency.setValueAtTime(freq, now);
        filter.type = 'lowpass';
        filter.frequency.value = 1100;
        gain.gain.setValueAtTime(0.001, now);
        gain.gain.linearRampToValueAtTime(0.13, now + 0.03);
        gain.gain.setValueAtTime(0.13, now + 0.32);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.44);
        osc.connect(filter);
        filter.connect(gain);
        gain.connect(this.masterGain);
        osc.start(now);
        osc.stop(now + 0.46);
      });
    } else if (vehicleType === 'thar') {
      // Deep dual-tone Indian SUV horn (330Hz + 415Hz)
      [330, 415].forEach((freq) => {
        if (!this.ctx || !this.masterGain) return;
        const osc = this.ctx.createOscillator();
        const filter = this.ctx.createBiquadFilter();
        const gain = this.ctx.createGain();
        osc.type = 'sawtooth';
        osc.frequency.setValueAtTime(freq, now);
        filter.type = 'lowpass';
        filter.frequency.value = 1550;
        gain.gain.setValueAtTime(0.001, now);
        gain.gain.linearRampToValueAtTime(0.11, now + 0.02);
        gain.gain.setValueAtTime(0.11, now + 0.22);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.3);
        osc.connect(filter);
        filter.connect(gain);
        gain.connect(this.masterGain);
        osc.start(now);
        osc.stop(now + 0.32);
      });
    } else if (vehicleType === 'auto') {
      // Classic Indian autorickshaw punchy peep-peep!
      [0, 0.13].forEach((offset) => {
        if (!this.ctx || !this.masterGain) return;
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();
        osc.type = 'sawtooth';
        osc.frequency.setValueAtTime(475, now + offset);
        gain.gain.setValueAtTime(0.001, now + offset);
        gain.gain.linearRampToValueAtTime(0.085, now + offset + 0.012);
        gain.gain.exponentialRampToValueAtTime(0.001, now + offset + 0.095);
        osc.connect(gain);
        gain.connect(this.masterGain);
        osc.start(now + offset);
        osc.stop(now + offset + 0.1);
      });
    } else if (vehicleType === 'sportbike' || vehicleType === 'bullet') {
      // Dual-pulse crisp cruiser / motorcycle horn
      const pitch = vehicleType === 'bullet' ? 390 : 520;
      [0, 0.14].forEach((offset) => {
        if (!this.ctx || !this.masterGain) return;
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();
        osc.type = 'square';
        osc.frequency.setValueAtTime(pitch, now + offset);
        gain.gain.setValueAtTime(0.001, now + offset);
        gain.gain.linearRampToValueAtTime(0.075, now + offset + 0.012);
        gain.gain.exponentialRampToValueAtTime(0.001, now + offset + 0.1);
        osc.connect(gain);
        gain.connect(this.masterGain);
        osc.start(now + offset);
        osc.stop(now + offset + 0.11);
      });
    } else {
      // Classic Activa / scooter crisp Indian horn beep
      const osc = this.ctx.createOscillator();
      const filter = this.ctx.createBiquadFilter();
      const gain = this.ctx.createGain();
      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(430, now);
      filter.type = 'lowpass';
      filter.frequency.value = 1800;
      gain.gain.setValueAtTime(0.001, now);
      gain.gain.linearRampToValueAtTime(0.09, now + 0.015);
      gain.gain.setValueAtTime(0.09, now + 0.15);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.22);
      osc.connect(filter);
      filter.connect(gain);
      gain.connect(this.masterGain);
      osc.start(now);
      osc.stop(now + 0.24);
    }
  }

  private playBirdChirp(): void {
    if (!this.ctx || !this.masterGain) return;
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = 'sine';
    const base = 1900 + Math.random() * 1200;
    osc.frequency.setValueAtTime(base, now);
    osc.frequency.exponentialRampToValueAtTime(base * 1.38, now + 0.06);
    osc.frequency.exponentialRampToValueAtTime(base * 0.92, now + 0.14);

    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.linearRampToValueAtTime(0.028, now + 0.025);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.16);

    osc.connect(gain);
    gain.connect(this.masterGain);
    osc.start(now);
    osc.stop(now + 0.17);
  }

  public playFootstep(onAsphalt: boolean): void {
    if (!this.initialized || !this.ctx || !this.masterGain || this.muted) return;
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(onAsphalt ? 115 : 145, now);
    osc.frequency.exponentialRampToValueAtTime(48, now + 0.06);

    gain.gain.setValueAtTime(0.045, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.065);

    osc.connect(gain);
    gain.connect(this.masterGain);
    osc.start(now);
    osc.stop(now + 0.07);
  }

  public playVehicleStart(kind: Exclude<VehicleType, 'none'>): void {
    if (!this.initialized || !this.ctx || !this.masterGain || this.muted) return;
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = kind === 'activa' ? 'sine' : 'sawtooth';
    const f0 =
      kind === 'bus'
        ? 55
        : kind === 'bullet'
          ? 64
          : kind === 'thar'
            ? 75
            : kind === 'auto'
              ? 120
              : kind === 'sportbike'
                ? 160
                : 340;
    const f1 =
      kind === 'bus'
        ? 98
        : kind === 'bullet'
          ? 120
          : kind === 'thar'
            ? 145
            : kind === 'auto'
              ? 240
              : kind === 'sportbike'
                ? 310
                : 520;
    osc.frequency.setValueAtTime(f0, now);
    osc.frequency.exponentialRampToValueAtTime(f1, now + 0.16);
    gain.gain.setValueAtTime(0.075, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.22);
    osc.connect(gain);
    gain.connect(this.masterGain);
    osc.start(now);
    osc.stop(now + 0.24);
  }

  public playCarDoor(): void {
    if (!this.initialized || !this.ctx || !this.masterGain || this.muted) return;
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(135, now);
    osc.frequency.exponentialRampToValueAtTime(42, now + 0.09);
    gain.gain.setValueAtTime(0.14, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.11);
    osc.connect(gain);
    gain.connect(this.masterGain);
    osc.start(now);
    osc.stop(now + 0.12);
  }

  public playPaniPuriCrunch(): void {
    if (!this.initialized || !this.ctx || !this.masterGain || this.muted) return;
    const now = this.ctx.currentTime;
    const len = Math.floor(this.ctx.sampleRate * 0.14);
    const buf = this.ctx.createBuffer(1, len, this.ctx.sampleRate);
    const ch = buf.getChannelData(0);
    for (let i = 0; i < len; i++) {
      ch[i] = (Math.random() * 2 - 1) * Math.exp(-i / (len * 0.35));
    }
    const src = this.ctx.createBufferSource();
    src.buffer = buf;

    const filter = this.ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.value = 1800;
    filter.Q.value = 1.4;

    const gain = this.ctx.createGain();
    gain.gain.setValueAtTime(0.18, now);
    gain.gain.exponentialRampToValueAtTime(0.005, now + 0.14);

    src.connect(filter);
    filter.connect(gain);
    gain.connect(this.masterGain);
    src.start(now);
  }

  public playChaiSip(): void {
    if (!this.initialized || !this.ctx || !this.masterGain || this.muted) return;
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(480, now);
    osc.frequency.exponentialRampToValueAtTime(640, now + 0.18);
    gain.gain.setValueAtTime(0.001, now);
    gain.gain.linearRampToValueAtTime(0.065, now + 0.05);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.28);
    osc.connect(gain);
    gain.connect(this.masterGain);
    osc.start(now);
    osc.stop(now + 0.3);
  }

  public playCameraShutter(): void {
    if (!this.initialized || !this.ctx || !this.masterGain || this.muted) return;
    const now = this.ctx.currentTime;
    const len = Math.floor(this.ctx.sampleRate * 0.08);
    const buf = this.ctx.createBuffer(1, len, this.ctx.sampleRate);
    const ch = buf.getChannelData(0);
    for (let i = 0; i < len; i++) {
      const env = i < len * 0.3 ? 1.0 : Math.exp(-(i - len * 0.3) / (len * 0.2));
      ch[i] = (Math.random() * 2 - 1) * env;
    }
    const src = this.ctx.createBufferSource();
    src.buffer = buf;

    const filter = this.ctx.createBiquadFilter();
    filter.type = 'highpass';
    filter.frequency.value = 1400;

    const gain = this.ctx.createGain();
    gain.gain.setValueAtTime(0.22, now);
    gain.gain.exponentialRampToValueAtTime(0.004, now + 0.08);

    src.connect(filter);
    filter.connect(gain);
    gain.connect(this.masterGain);
    src.start(now);
  }

  public playDiscoveryChime(): void {
    if (!this.initialized || !this.ctx || !this.masterGain || this.muted) return;
    const now = this.ctx.currentTime;
    [523.25, 659.25, 783.99].forEach((freq, idx) => {
      if (!this.ctx || !this.masterGain) return;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(freq, now + idx * 0.08);
      gain.gain.setValueAtTime(0.001, now + idx * 0.08);
      gain.gain.linearRampToValueAtTime(0.075, now + idx * 0.08 + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.001, now + idx * 0.08 + 0.38);
      osc.connect(gain);
      gain.connect(this.masterGain);
      osc.start(now + idx * 0.08);
      osc.stop(now + idx * 0.08 + 0.4);
    });
  }

  public playPaymentSuccess(): void {
    if (!this.initialized || !this.ctx || !this.masterGain || this.muted) return;
    const now = this.ctx.currentTime;
    // Crisp Indian UPI two-note success chime (G5 -> C6)
    [783.99, 1046.5].forEach((freq, idx) => {
      if (!this.ctx || !this.masterGain) return;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, now + idx * 0.11);
      gain.gain.setValueAtTime(0.001, now + idx * 0.11);
      gain.gain.linearRampToValueAtTime(0.11, now + idx * 0.11 + 0.018);
      gain.gain.exponentialRampToValueAtTime(0.001, now + idx * 0.11 + 0.34);
      osc.connect(gain);
      gain.connect(this.masterGain);
      osc.start(now + idx * 0.11);
      osc.stop(now + idx * 0.11 + 0.36);
    });
  }

  public dispose(): void {
    if (this.ctx) {
      void this.ctx.close();
      this.ctx = null;
    }
    this.initialized = false;
  }
}
