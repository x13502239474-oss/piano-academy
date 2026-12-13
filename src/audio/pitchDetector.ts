import type { PitchDetectionResult } from '../types';
import { detectChordName, frequencyToMidi, midiToNoteName } from './musicTheory';

export type MicStatus = 'idle' | 'requesting' | 'listening' | 'unsupported' | 'denied' | 'error';

type PitchListener = (result: PitchDetectionResult | null) => void;
type StatusListener = (status: MicStatus, error?: string) => void;

/**
 * YIN-inspired autocorrelation pitch detector for monophonic piano notes
 * + lightweight spectral peak estimation for simple triads.
 */
function detectFundamentalFreq(buf: Float32Array, sampleRate: number): { freq: number; clarity: number } | null {
  const size = buf.length;
  let rms = 0;
  for (let i = 0; i < size; i++) {
    rms += buf[i] * buf[i];
  }
  rms = Math.sqrt(rms / size);
  if (rms < 0.015) return null; // silence / background noise gate

  const minLag = Math.floor(sampleRate / 2100); // ~C7
  const maxLag = Math.min(Math.floor(sampleRate / 62), Math.floor(size / 2)); // ~B1

  const diff = new Float32Array(maxLag + 1);
  for (let tau = minLag; tau <= maxLag; tau++) {
    let sum = 0;
    for (let i = 0; i < size - maxLag; i++) {
      const d = buf[i] - buf[i + tau];
      sum += d * d;
    }
    diff[tau] = sum;
  }

  // Cumulative mean normalized difference (YIN)
  const cmndf = new Float32Array(maxLag + 1);
  cmndf[0] = 1;
  let runningSum = 0;
  for (let tau = 1; tau <= maxLag; tau++) {
    runningSum += diff[tau];
    cmndf[tau] = runningSum > 0 ? (diff[tau] * tau) / runningSum : 1;
  }

  const threshold = 0.16;
  let bestTau = -1;
  for (let tau = minLag; tau < maxLag; tau++) {
    if (cmndf[tau] < threshold) {
      while (tau + 1 < maxLag && cmndf[tau + 1] < cmndf[tau]) {
        tau++;
      }
      bestTau = tau;
      break;
    }
  }

  if (bestTau === -1) {
    // Fallback to global minimum if clarity is decent
    let minVal = 0.28;
    for (let tau = minLag; tau < maxLag; tau++) {
      if (cmndf[tau] < minVal) {
        minVal = cmndf[tau];
        bestTau = tau;
      }
    }
  }

  if (bestTau === -1) return null;

  // Parabolic interpolation around bestTau
  const x0 = bestTau > minLag ? cmndf[bestTau - 1] : cmndf[bestTau];
  const x1 = cmndf[bestTau];
  const x2 = bestTau < maxLag ? cmndf[bestTau + 1] : cmndf[bestTau];
  const denom = 2 * (x0 - 2 * x1 + x2);
  const refinedTau = Math.abs(denom) > 1e-6 ? bestTau + (x0 - x2) / denom : bestTau;

  const freq = sampleRate / refinedTau;
  if (!Number.isFinite(freq) || freq < 62 || freq > 2100) return null;
  return { freq, clarity: Math.max(0, Math.min(1, 1 - cmndf[bestTau])) };
}

function estimateSimpleChord(freqBins: Float32Array, sampleRate: number, fftSize: number): string | undefined {
  const binHz = sampleRate / fftSize;
  const minBin = Math.ceil(110 / binHz);
  const maxBin = Math.min(freqBins.length - 2, Math.floor(1100 / binHz));

  const peaks: { midi: number; db: number }[] = [];
  for (let i = minBin; i < maxBin; i++) {
    const val = freqBins[i];
    if (val > -52 && val > freqBins[i - 1] && val > freqBins[i + 1]) {
      const freq = i * binHz;
      const { midi, cents } = frequencyToMidi(freq);
      if (Math.abs(cents) < 32 && midi >= 45 && midi <= 84) {
        peaks.push({ midi, db: val });
      }
    }
  }

  if (peaks.length < 3) return undefined;
  peaks.sort((a, b) => b.db - a.db);

  // Deduplicate by pitch class keeping strongest
  const selectedMidis: number[] = [];
  const seenPc = new Set<number>();
  for (const p of peaks) {
    const pc = p.midi % 12;
    if (!seenPc.has(pc)) {
      seenPc.add(pc);
      selectedMidis.push(p.midi);
      if (selectedMidis.length === 3) break;
    }
  }

  if (selectedMidis.length < 3) return undefined;
  return detectChordName(selectedMidis) ?? undefined;
}

class PitchDetectorService {
  private status: MicStatus = 'idle';
  private error: string | undefined;
  private ctx: AudioContext | null = null;
  private stream: MediaStream | null = null;
  private analyser: AnalyserNode | null = null;
  private rafId: number | null = null;
  private timeBuf: Float32Array<ArrayBuffer> | null = null;
  private freqBuf: Float32Array<ArrayBuffer> | null = null;
  private recentMidis: number[] = [];

  private pitchListeners = new Set<PitchListener>();
  private statusListeners = new Set<StatusListener>();

  public isSupported(): boolean {
    return typeof navigator !== 'undefined' && Boolean(navigator.mediaDevices?.getUserMedia);
  }

  public getStatus() {
    return { status: this.status, error: this.error };
  }

  public onPitch(listener: PitchListener): () => void {
    this.pitchListeners.add(listener);
    return () => this.pitchListeners.delete(listener);
  }

  public onStatus(listener: StatusListener): () => void {
    this.statusListeners.add(listener);
    listener(this.status, this.error);
    return () => this.statusListeners.delete(listener);
  }

  private setStatus(status: MicStatus, error?: string) {
    this.status = status;
    this.error = error;
    this.statusListeners.forEach((fn) => fn(status, error));
  }

  public async start(): Promise<boolean> {
    if (!this.isSupported()) {
      this.setStatus('unsupported', '当前浏览器或非 HTTPS 环境不支持麦克风访问');
      return false;
    }
    if (this.status === 'listening') return true;

    this.setStatus('requesting');
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        audio: {
          echoCancellation: false,
          noiseSuppression: false,
          autoGainControl: false,
        },
      });
      this.stream = stream;

      const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      this.ctx = new AudioCtx();
      if (this.ctx.state === 'suspended') {
        await this.ctx.resume();
      }

      const source = this.ctx.createMediaStreamSource(stream);
      const analyser = this.ctx.createAnalyser();
      analyser.fftSize = 4096;
      analyser.smoothingTimeConstant = 0.2;
      source.connect(analyser);

      this.analyser = analyser;
      this.timeBuf = new Float32Array(new ArrayBuffer(analyser.fftSize * 4));
      this.freqBuf = new Float32Array(new ArrayBuffer(analyser.frequencyBinCount * 4));
      this.recentMidis = [];

      this.setStatus('listening');
      this.loop();
      return true;
    } catch (err) {
      const name = err instanceof DOMException ? err.name : '';
      if (name === 'NotAllowedError' || name === 'PermissionDeniedError') {
        this.setStatus('denied', '您拒绝了麦克风权限，请在浏览器设置中允许后重试');
      } else {
        this.setStatus('error', '无法启动麦克风，请检查设备权限或是否在 HTTPS 环境下访问');
      }
      return false;
    }
  }

  private loop = () => {
    if (this.status !== 'listening' || !this.analyser || !this.ctx || !this.timeBuf || !this.freqBuf) {
      return;
    }

    this.analyser.getFloatTimeDomainData(this.timeBuf);
    const detected = detectFundamentalFreq(this.timeBuf, this.ctx.sampleRate);

    if (detected && detected.clarity > 0.78) {
      const { midi, cents } = frequencyToMidi(detected.freq);
      if (midi >= 21 && midi <= 108) {
        this.recentMidis.push(midi);
        if (this.recentMidis.length > 4) this.recentMidis.shift();

        // Emit only when stabilized across at least 2 recent frames
        const matches = this.recentMidis.filter((m) => m === midi).length;
        if (matches >= 2) {
          this.analyser.getFloatFrequencyData(this.freqBuf);
          const chordHint = estimateSimpleChord(this.freqBuf, this.ctx.sampleRate, this.analyser.fftSize);
          const result: PitchDetectionResult = {
            frequency: Math.round(detected.freq * 10) / 10,
            midi,
            noteName: midiToNoteName(midi),
            cents,
            clarity: detected.clarity,
            chordHint,
          };
          this.pitchListeners.forEach((fn) => fn(result));
        }
      }
    } else {
      this.recentMidis = [];
      this.pitchListeners.forEach((fn) => fn(null));
    }

    this.rafId = window.requestAnimationFrame(this.loop);
  };

  public stop() {
    if (this.rafId !== null) {
      window.cancelAnimationFrame(this.rafId);
      this.rafId = null;
    }
    this.stream?.getTracks().forEach((t) => t.stop());
    this.stream = null;
    if (this.ctx) {
      void this.ctx.close();
      this.ctx = null;
    }
    this.analyser = null;
    this.recentMidis = [];
    this.pitchListeners.forEach((fn) => fn(null));
    if (this.status === 'listening' || this.status === 'requesting') {
      this.setStatus('idle');
    }
  }
}

export const pitchDetector = new PitchDetectorService();
