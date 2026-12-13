import { midiToFrequency } from './musicTheory';

export type AudioEngineStatus = 'locked' | 'loading' | 'ready' | 'error';

interface SampleDefinition {
  midi: number;
  file: string;
  tier: 1 | 2;
}

const SALAMANDER_SAMPLES: SampleDefinition[] = [
  { midi: 21, file: 'A0.mp3', tier: 2 },
  { midi: 24, file: 'C1.mp3', tier: 2 },
  { midi: 27, file: 'Ds1.mp3', tier: 2 },
  { midi: 30, file: 'Fs1.mp3', tier: 2 },
  { midi: 33, file: 'A1.mp3', tier: 2 },
  { midi: 36, file: 'C2.mp3', tier: 2 },
  { midi: 39, file: 'Ds2.mp3', tier: 2 },
  { midi: 42, file: 'Fs2.mp3', tier: 2 },
  { midi: 45, file: 'A2.mp3', tier: 2 },
  // Tier 1: core playable octaves C3..C6 (13 samples ~800KB)
  { midi: 48, file: 'C3.mp3', tier: 1 },
  { midi: 51, file: 'Ds3.mp3', tier: 1 },
  { midi: 54, file: 'Fs3.mp3', tier: 1 },
  { midi: 57, file: 'A3.mp3', tier: 1 },
  { midi: 60, file: 'C4.mp3', tier: 1 },
  { midi: 63, file: 'Ds4.mp3', tier: 1 },
  { midi: 66, file: 'Fs4.mp3', tier: 1 },
  { midi: 69, file: 'A4.mp3', tier: 1 },
  { midi: 72, file: 'C5.mp3', tier: 1 },
  { midi: 75, file: 'Ds5.mp3', tier: 1 },
  { midi: 78, file: 'Fs5.mp3', tier: 1 },
  { midi: 81, file: 'A5.mp3', tier: 1 },
  { midi: 84, file: 'C6.mp3', tier: 1 },
  // Tier 2: upper treble
  { midi: 87, file: 'Ds6.mp3', tier: 2 },
  { midi: 90, file: 'Fs6.mp3', tier: 2 },
  { midi: 93, file: 'A6.mp3', tier: 2 },
  { midi: 96, file: 'C7.mp3', tier: 2 },
  { midi: 99, file: 'Ds7.mp3', tier: 2 },
  { midi: 102, file: 'Fs7.mp3', tier: 2 },
  { midi: 105, file: 'A7.mp3', tier: 2 },
  { midi: 108, file: 'C8.mp3', tier: 2 },
];

interface ActiveVoice {
  id: number;
  midi: number;
  gain: GainNode;
  stopAt: (when: number, releaseSec: number) => void;
  startedAt: number;
}

type StatusListener = (state: {
  status: AudioEngineStatus;
  loadedCount: number;
  totalCount: number;
  errorMessage?: string;
}) => void;

const MAX_POLYPHONY = 44;

class SalamanderPianoEngine {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private toneFilter: BiquadFilterNode | null = null;
  private compressor: DynamicsCompressorNode | null = null;

  private buffers = new Map<number, AudioBuffer>();
  private loadingPromises = new Map<number, Promise<AudioBuffer | null>>();

  private activeVoices = new Map<number, ActiveVoice[]>(); // midi -> voices currently pressed
  private sustainedVoices = new Map<number, ActiveVoice[]>(); // midi -> voices held by sustain pedal
  private allVoices: ActiveVoice[] = [];
  private voiceCounter = 0;

  private volume = 0.82;
  private sustainDown = false;
  private softPedalDown = false;

  private status: AudioEngineStatus = 'locked';
  private errorMessage: string | undefined;
  private listeners = new Set<StatusListener>();
  private tier1Started = false;
  private tier2Started = false;

  public getAudioContext(): AudioContext | null {
    return this.ctx;
  }

  public getState() {
    return {
      status: this.status,
      loadedCount: this.buffers.size,
      totalCount: SALAMANDER_SAMPLES.length,
      errorMessage: this.errorMessage,
    };
  }

  public subscribe(listener: StatusListener): () => void {
    this.listeners.add(listener);
    listener(this.getState());
    return () => this.listeners.delete(listener);
  }

  private emit() {
    const snap = this.getState();
    this.listeners.forEach((fn) => fn(snap));
  }

  private getSampleBaseUrl(): string {
    const base = import.meta.env.BASE_URL || './';
    return `${base.endsWith('/') ? base : `${base}/`}audio/salamander/`;
  }

  public ensureContext(): AudioContext | null {
    if (typeof window === 'undefined') return null;
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (!AudioCtx) {
        this.status = 'error';
        this.errorMessage = '当前浏览器不支持 Web Audio 音频引擎';
        this.emit();
        return null;
      }
      this.ctx = new AudioCtx({ latencyHint: 'interactive' });

      this.toneFilter = this.ctx.createBiquadFilter();
      this.toneFilter.type = 'lowpass';
      this.toneFilter.frequency.value = 18000;
      this.toneFilter.Q.value = 0.5;

      this.compressor = this.ctx.createDynamicsCompressor();
      this.compressor.threshold.value = -14;
      this.compressor.knee.value = 18;
      this.compressor.ratio.value = 4;
      this.compressor.attack.value = 0.003;
      this.compressor.release.value = 0.2;

      this.masterGain = this.ctx.createGain();
      this.masterGain.gain.value = this.volume;

      this.toneFilter.connect(this.compressor);
      this.compressor.connect(this.masterGain);
      this.masterGain.connect(this.ctx.destination);
    }
    return this.ctx;
  }

  /**
   * Must be called inside a user gesture (click/touchstart/keydown) on iOS Safari.
   */
  public async unlock(): Promise<boolean> {
    const ctx = this.ensureContext();
    if (!ctx) return false;

    try {
      if (ctx.state === 'suspended') {
        await ctx.resume();
      }
      // iOS WebKit silent unlock buffer
      const silent = ctx.createBuffer(1, 1, 22050);
      const src = ctx.createBufferSource();
      src.buffer = silent;
      src.connect(ctx.destination);
      src.start(0);

      if (this.status === 'locked' || this.status === 'error') {
        this.status = this.buffers.size >= 10 ? 'ready' : 'loading';
        this.errorMessage = undefined;
        this.emit();
      }

      if (!this.tier1Started) {
        this.tier1Started = true;
        void this.preloadSamples();
      }
      return ctx.state === 'running';
    } catch (err) {
      this.status = 'error';
      this.errorMessage = err instanceof Error ? err.message : '音频初始化失败，请再次点击重试';
      this.emit();
      return false;
    }
  }

  private async loadSample(def: SampleDefinition): Promise<AudioBuffer | null> {
    if (this.buffers.has(def.midi)) return this.buffers.get(def.midi)!;
    const existing = this.loadingPromises.get(def.midi);
    if (existing) return existing;

    const ctx = this.ensureContext();
    if (!ctx) return null;

    const promise = (async () => {
      try {
        const res = await fetch(`${this.getSampleBaseUrl()}${def.file}`);
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        const arrayBuf = await res.arrayBuffer();
        const audioBuf = await ctx.decodeAudioData(arrayBuf.slice(0));
        this.buffers.set(def.midi, audioBuf);
        if (this.buffers.size >= 6 && this.status !== 'ready') {
          this.status = 'ready';
        }
        this.emit();
        return audioBuf;
      } catch {
        return null;
      } finally {
        this.loadingPromises.delete(def.midi);
      }
    })();

    this.loadingPromises.set(def.midi, promise);
    return promise;
  }

  private async preloadSamples() {
    const tier1 = SALAMANDER_SAMPLES.filter((s) => s.tier === 1);
    await Promise.all(tier1.map((s) => this.loadSample(s)));
    if (this.buffers.size > 0) {
      this.status = 'ready';
      this.emit();
    }

    if (!this.tier2Started) {
      this.tier2Started = true;
      const tier2 = SALAMANDER_SAMPLES.filter((s) => s.tier === 2);
      // Stagger tier 2 in small batches so mobile UI stays buttery smooth
      for (let i = 0; i < tier2.length; i += 4) {
        const batch = tier2.slice(i, i + 4);
        await Promise.all(batch.map((s) => this.loadSample(s)));
      }
    }
  }

  private findClosestLoadedSample(midi: number): { sampleMidi: number; buffer: AudioBuffer } | null {
    let bestMidi = -1;
    let bestDiff = Infinity;

    for (const [sampleMidi] of this.buffers) {
      const diff = Math.abs(sampleMidi - midi);
      if (diff < bestDiff) {
        bestDiff = diff;
        bestMidi = sampleMidi;
      }
    }

    if (bestMidi === -1) return null;
    const buf = this.buffers.get(bestMidi);
    if (!buf) return null;

    // Also kick off on-demand fetch if nearest exact sample isn't loaded yet
    if (bestDiff > 2) {
      let nearestDef = SALAMANDER_SAMPLES[0];
      let minDefDiff = Infinity;
      for (const s of SALAMANDER_SAMPLES) {
        const d = Math.abs(s.midi - midi);
        if (d < minDefDiff) {
          minDefDiff = d;
          nearestDef = s;
        }
      }
      void this.loadSample(nearestDef);
    }

    return { sampleMidi: bestMidi, buffer: buf };
  }

  public setVolume(v: number) {
    this.volume = Math.max(0, Math.min(1, v));
    if (this.masterGain && this.ctx) {
      this.masterGain.gain.setTargetAtTime(this.volume, this.ctx.currentTime, 0.015);
    }
  }

  public getVolume(): number {
    return this.volume;
  }

  public setSoftPedal(down: boolean) {
    this.softPedalDown = down;
    if (this.toneFilter && this.ctx) {
      this.toneFilter.frequency.setTargetAtTime(down ? 2400 : 18000, this.ctx.currentTime, 0.04);
    }
  }

  public isSoftPedalDown(): boolean {
    return this.softPedalDown;
  }

  public setSustain(down: boolean) {
    this.sustainDown = down;
    if (!down && this.ctx) {
      const now = this.ctx.currentTime;
      for (const [midi, voices] of this.sustainedVoices.entries()) {
        // Don't stop notes still physically pressed
        if (this.activeVoices.has(midi)) continue;
        voices.forEach((v) => v.stopAt(now, 0.24));
      }
      this.sustainedVoices.clear();
    }
  }

  public isSustainDown(): boolean {
    return this.sustainDown;
  }

  private enforcePolyphony(now: number) {
    while (this.allVoices.length >= MAX_POLYPHONY) {
      const oldest = this.allVoices.shift();
      if (oldest) {
        oldest.stopAt(now, 0.06);
      }
    }
  }

  private removeVoiceReference(voice: ActiveVoice) {
    this.allVoices = this.allVoices.filter((v) => v.id !== voice.id);
    const act = this.activeVoices.get(voice.midi);
    if (act) {
      const next = act.filter((v) => v.id !== voice.id);
      if (next.length === 0) this.activeVoices.delete(voice.midi);
      else this.activeVoices.set(voice.midi, next);
    }
    const sus = this.sustainedVoices.get(voice.midi);
    if (sus) {
      const next = sus.filter((v) => v.id !== voice.id);
      if (next.length === 0) this.sustainedVoices.delete(voice.midi);
      else this.sustainedVoices.set(voice.midi, next);
    }
  }

  public noteOn(midi: number, velocity = 0.82, options?: { forceSoft?: boolean; forceSustain?: boolean }): void {
    const ctx = this.ensureContext();
    if (!ctx || !this.toneFilter) return;

    if (ctx.state === 'suspended') {
      void this.unlock();
    } else if (!this.tier1Started) {
      this.tier1Started = true;
      void this.preloadSamples();
    }

    const now = ctx.currentTime;
    this.enforcePolyphony(now);

    const soft = options?.forceSoft ?? this.softPedalDown;
    const effectiveGain = Math.max(0.08, Math.min(1.0, velocity)) * (soft ? 0.56 : 0.95);

    const sample = this.findClosestLoadedSample(midi);
    let voice: ActiveVoice;

    if (sample) {
      voice = this.createSampleVoice(ctx, midi, sample.sampleMidi, sample.buffer, effectiveGain, now, soft);
    } else {
      voice = this.createFallbackHarmonicVoice(ctx, midi, effectiveGain, now);
    }

    this.allVoices.push(voice);
    const list = this.activeVoices.get(midi) ?? [];
    // Softly damp previous strike of the exact same key (realistic piano damper re-strike)
    if (list.length >= 2) {
      const prev = list.shift();
      prev?.stopAt(now, 0.07);
    }
    list.push(voice);
    this.activeVoices.set(midi, list);

    if (options?.forceSustain) {
      const sList = this.sustainedVoices.get(midi) ?? [];
      sList.push(voice);
      this.sustainedVoices.set(midi, sList);
    }
  }

  private createSampleVoice(
    ctx: AudioContext,
    midi: number,
    sampleMidi: number,
    buffer: AudioBuffer,
    gainLevel: number,
    now: number,
    soft: boolean
  ): ActiveVoice {
    const src = ctx.createBufferSource();
    src.buffer = buffer;
    src.playbackRate.value = Math.pow(2, (midi - sampleMidi) / 12);

    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.linearRampToValueAtTime(gainLevel, now + 0.005);

    let outputNode: AudioNode = gain;
    if (soft) {
      const lpf = ctx.createBiquadFilter();
      lpf.type = 'lowpass';
      lpf.frequency.value = 2100;
      src.connect(lpf);
      lpf.connect(gain);
    } else {
      src.connect(gain);
    }

    outputNode.connect(this.toneFilter!);

    let stopped = false;
    const voice: ActiveVoice = {
      id: ++this.voiceCounter,
      midi,
      gain,
      startedAt: now,
      stopAt: (when: number, releaseSec: number) => {
        if (stopped) return;
        stopped = true;
        try {
          const t = Math.max(when, ctx.currentTime);
          gain.gain.cancelScheduledValues(t);
          gain.gain.setValueAtTime(Math.max(0.0001, gain.gain.value), t);
          gain.gain.exponentialRampToValueAtTime(0.0001, t + Math.max(0.04, releaseSec));
          src.stop(t + Math.max(0.05, releaseSec) + 0.03);
        } catch {
          // ignore already stopped
        }
      },
    };

    src.onended = () => {
      try {
        src.disconnect();
        gain.disconnect();
      } catch {
        // ignore
      }
      this.removeVoiceReference(voice);
    };

    src.start(now);
    return voice;
  }

  /**
   * Warm multi-partial harmonic synthesis used ONLY during the brief moment
   * before Salamander MP3 samples finish decoding.
   */
  private createFallbackHarmonicVoice(
    ctx: AudioContext,
    midi: number,
    gainLevel: number,
    now: number
  ): ActiveVoice {
    const freq = midiToFrequency(midi);
    const gain = ctx.createGain();
    const filter = ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(Math.min(7000, freq * 7), now);
    filter.frequency.exponentialRampToValueAtTime(Math.max(400, freq * 1.8), now + 1.4);

    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.linearRampToValueAtTime(gainLevel * 0.42, now + 0.008);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 3.2);

    const osc1 = ctx.createOscillator();
    osc1.type = 'triangle';
    osc1.frequency.value = freq;

    const osc2 = ctx.createOscillator();
    osc2.type = 'sine';
    osc2.frequency.value = freq * 2;
    const g2 = ctx.createGain();
    g2.gain.value = 0.28;

    const osc3 = ctx.createOscillator();
    osc3.type = 'sine';
    osc3.frequency.value = freq * 3;
    const g3 = ctx.createGain();
    g3.gain.value = 0.1;

    osc1.connect(filter);
    osc2.connect(g2);
    g2.connect(filter);
    osc3.connect(g3);
    g3.connect(filter);
    filter.connect(gain);
    gain.connect(this.toneFilter!);

    osc1.start(now);
    osc2.start(now);
    osc3.start(now);

    let stopped = false;
    const cleanup = () => {
      try {
        osc1.disconnect();
        osc2.disconnect();
        osc3.disconnect();
        filter.disconnect();
        gain.disconnect();
      } catch {
        // ignore
      }
      this.removeVoiceReference(voice);
    };

    const voice: ActiveVoice = {
      id: ++this.voiceCounter,
      midi,
      gain,
      startedAt: now,
      stopAt: (when: number, releaseSec: number) => {
        if (stopped) return;
        stopped = true;
        try {
          const t = Math.max(when, ctx.currentTime);
          gain.gain.cancelScheduledValues(t);
          gain.gain.setValueAtTime(Math.max(0.0001, gain.gain.value), t);
          gain.gain.exponentialRampToValueAtTime(0.0001, t + Math.max(0.05, releaseSec));
          const end = t + Math.max(0.06, releaseSec) + 0.02;
          osc1.stop(end);
          osc2.stop(end);
          osc3.stop(end);
        } catch {
          // ignore
        }
      },
    };

    osc1.onended = cleanup;
    osc1.stop(now + 3.4);
    osc2.stop(now + 3.4);
    osc3.stop(now + 3.4);

    return voice;
  }

  public noteOff(midi: number): void {
    const ctx = this.ctx;
    if (!ctx) return;

    const voices = this.activeVoices.get(midi);
    if (!voices || voices.length === 0) return;
    this.activeVoices.delete(midi);

    if (this.sustainDown) {
      const prev = this.sustainedVoices.get(midi) ?? [];
      this.sustainedVoices.set(midi, [...prev, ...voices]);
      return;
    }

    const now = ctx.currentTime;
    // Higher notes decay naturally faster; bass strings have slightly longer damper settle
    const releaseSec = midi < 48 ? 0.34 : midi > 84 ? 0.16 : 0.24;
    voices.forEach((v) => v.stopAt(now, releaseSec));
  }

  public playNoteForDuration(
    midi: number,
    durationMs: number,
    velocity = 0.8,
    options?: { forceSoft?: boolean; keepSustainMs?: number }
  ): void {
    this.noteOn(midi, velocity, { forceSoft: options?.forceSoft });
    const releaseAfter = options?.keepSustainMs ?? durationMs;
    window.setTimeout(() => {
      this.noteOff(midi);
    }, Math.max(60, releaseAfter));
  }

  public playSequence(
    midis: number[],
    stepMs = 420,
    noteHoldMs = 380,
    onStep?: (midi: number, index: number) => void,
    onDone?: () => void
  ): () => void {
    const timers: number[] = [];
    midis.forEach((midi, idx) => {
      const t = window.setTimeout(() => {
        onStep?.(midi, idx);
        this.playNoteForDuration(midi, noteHoldMs, 0.82);
      }, idx * stepMs);
      timers.push(t);
    });
    const endTimer = window.setTimeout(() => {
      onDone?.();
    }, midis.length * stepMs + 120);
    timers.push(endTimer);

    return () => {
      timers.forEach((t) => window.clearTimeout(t));
    };
  }

  public playChord(midis: number[], durationMs = 1100, velocity = 0.78, options?: { forceSoft?: boolean }): void {
    midis.forEach((m, i) => {
      // Subtle 12ms micro-arpeggiation feels organic and avoids harsh transient stacking
      window.setTimeout(() => {
        this.playNoteForDuration(m, durationMs, velocity, options);
      }, i * 12);
    });
  }

  public stopAll(): void {
    const ctx = this.ctx;
    if (!ctx) return;
    const now = ctx.currentTime;
    this.allVoices.forEach((v) => v.stopAt(now, 0.08));
    this.activeVoices.clear();
    this.sustainedVoices.clear();
  }
}

export const pianoEngine = new SalamanderPianoEngine();
