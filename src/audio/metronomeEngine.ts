import { pianoEngine } from './pianoEngine';

export type TimeSignature = '2/4' | '3/4' | '4/4' | '6/8';

export interface MetronomeTickEvent {
  beatIndex: number;       // 0 .. beatsPerBar - 1
  beatsPerBar: number;
  isAccent: boolean;
  audioTime: number;
  perfTimeMs: number;
}

type TickListener = (event: MetronomeTickEvent) => void;
type StateListener = (running: boolean) => void;

const LOOKAHEAD_MS = 25;
const SCHEDULE_AHEAD_SEC = 0.11;

export function getBeatsPerBar(sig: TimeSignature): number {
  switch (sig) {
    case '2/4':
      return 2;
    case '3/4':
      return 3;
    case '6/8':
      return 6;
    case '4/4':
    default:
      return 4;
  }
}

class MetronomeEngine {
  private running = false;
  private bpm = 80;
  private timeSignature: TimeSignature = '4/4';
  private accentFirstBeat = true;
  private volume = 0.75;

  private currentBeat = 0;
  private nextNoteTime = 0;
  private timerId: number | null = null;
  private visualTimers: number[] = [];

  private tickListeners = new Set<TickListener>();
  private stateListeners = new Set<StateListener>();

  public isRunning(): boolean {
    return this.running;
  }

  public getBpm(): number {
    return this.bpm;
  }

  public getTimeSignature(): TimeSignature {
    return this.timeSignature;
  }

  public getAccent(): boolean {
    return this.accentFirstBeat;
  }

  public setBpm(bpm: number) {
    this.bpm = Math.max(40, Math.min(208, Math.round(bpm)));
  }

  public setTimeSignature(sig: TimeSignature) {
    this.timeSignature = sig;
    if (this.currentBeat >= getBeatsPerBar(sig)) {
      this.currentBeat = 0;
    }
  }

  public setAccent(accent: boolean) {
    this.accentFirstBeat = accent;
  }

  public setVolume(v: number) {
    this.volume = Math.max(0.1, Math.min(1, v));
  }

  public onTick(listener: TickListener): () => void {
    this.tickListeners.add(listener);
    return () => this.tickListeners.delete(listener);
  }

  public onStateChange(listener: StateListener): () => void {
    this.stateListeners.add(listener);
    listener(this.running);
    return () => this.stateListeners.delete(listener);
  }

  public async start(): Promise<void> {
    if (this.running) return;
    await pianoEngine.unlock();
    const ctx = pianoEngine.getAudioContext();
    if (!ctx) return;

    this.running = true;
    this.currentBeat = 0;
    this.nextNoteTime = ctx.currentTime + 0.05;
    this.stateListeners.forEach((fn) => fn(true));

    this.scheduler();
    this.timerId = window.setInterval(() => this.scheduler(), LOOKAHEAD_MS);
  }

  public stop(): void {
    if (!this.running) return;
    this.running = false;
    if (this.timerId !== null) {
      window.clearInterval(this.timerId);
      this.timerId = null;
    }
    this.visualTimers.forEach((t) => window.clearTimeout(t));
    this.visualTimers = [];
    this.stateListeners.forEach((fn) => fn(false));
  }

  public toggle(): Promise<void> | void {
    if (this.running) {
      this.stop();
    } else {
      return this.start();
    }
  }

  private scheduler() {
    const ctx = pianoEngine.getAudioContext();
    if (!ctx || !this.running) return;

    while (this.nextNoteTime < ctx.currentTime + SCHEDULE_AHEAD_SEC) {
      this.scheduleClick(ctx, this.currentBeat, this.nextNoteTime);
      this.advanceBeat();
    }
  }

  private scheduleClick(ctx: AudioContext, beatIndex: number, time: number) {
    const beatsPerBar = getBeatsPerBar(this.timeSignature);
    const isAccent = this.accentFirstBeat && beatIndex === 0;
    const isSecondaryAccent = this.timeSignature === '6/8' && beatIndex === 3;

    // Crisp mechanical woodblock click synthesis
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    const filter = ctx.createBiquadFilter();

    filter.type = 'bandpass';
    filter.frequency.value = isAccent ? 1560 : isSecondaryAccent ? 1150 : 940;
    filter.Q.value = 3.2;

    osc.type = 'triangle';
    osc.frequency.setValueAtTime(isAccent ? 1320 : isSecondaryAccent ? 1040 : 840, time);
    osc.frequency.exponentialRampToValueAtTime(isAccent ? 660 : 420, time + 0.032);

    const amp = (isAccent ? 0.55 : isSecondaryAccent ? 0.42 : 0.32) * this.volume;
    gain.gain.setValueAtTime(0.0001, time);
    gain.gain.linearRampToValueAtTime(amp, time + 0.002);
    gain.gain.exponentialRampToValueAtTime(0.0001, time + 0.045);

    osc.connect(filter);
    filter.connect(gain);
    gain.connect(ctx.destination);

    osc.start(time);
    osc.stop(time + 0.055);
    osc.onended = () => {
      try {
        osc.disconnect();
        filter.disconnect();
        gain.disconnect();
      } catch {
        // ignore
      }
    };

    // Synchronized visual tick event
    const delayMs = Math.max(0, (time - ctx.currentTime) * 1000);
    const perfTimeMs = performance.now() + delayMs;
    const timer = window.setTimeout(() => {
      this.visualTimers = this.visualTimers.filter((id) => id !== timer);
      if (!this.running) return;
      this.tickListeners.forEach((fn) =>
        fn({
          beatIndex,
          beatsPerBar,
          isAccent,
          audioTime: time,
          perfTimeMs,
        })
      );
    }, delayMs);
    this.visualTimers.push(timer);
  }

  private advanceBeat() {
    const beatsPerBar = getBeatsPerBar(this.timeSignature);
    // In 6/8, each click is an eighth note (half a quarter beat) for clear counting
    const secondsPerBeat = this.timeSignature === '6/8' ? 30 / this.bpm : 60 / this.bpm;
    this.nextNoteTime += secondsPerBeat;
    this.currentBeat = (this.currentBeat + 1) % beatsPerBar;
  }
}

export const metronomeEngine = new MetronomeEngine();
