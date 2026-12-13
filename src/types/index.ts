export type NavTab = 'home' | 'learn' | 'piano' | 'songs' | 'profile';

export type PianoVisualMode = 'realistic' | 'digital';
export type KeyWidthPreset = 'wide' | 'standard' | 'compact';
export type HandType = 'right' | 'left' | 'both';
export type DifficultyLevel = '入门' | '初级' | '进阶';

export interface PianoKeyInfo {
  midi: number;         // 21 (A0) .. 108 (C8)
  name: string;         // e.g. 'C4', 'F#4'
  letter: string;       // 'C' | 'D' | 'E' | 'F' | 'G' | 'A' | 'B'
  accidental: '' | '#';
  flatName?: string;    // e.g. 'Db4'
  octave: number;       // 0 .. 8
  isBlack: boolean;
  solfege: string;      // 'Do', 'Re', ...
  frequency: number;    // Hz (A4 = 440)
  whiteIndex: number;   // 0 .. 51 (for positioning black keys accurately)
  isMiddleC: boolean;
}

export interface RouteState {
  tab: NavTab;
  view:
    | 'home'
    | 'learn'
    | 'lesson'
    | 'practice-hub'
    | 'practice-session'
    | 'piano'
    | 'songs'
    | 'song-player'
    | 'profile';
  paramId?: string;
  learnSection?: 'foundations' | 'theory';
}

export interface LessonDemoAudio {
  label: string;
  description?: string;
  notes: number[];        // MIDI numbers
  mode: 'sequence' | 'chord' | 'pedal-compare' | 'soft-compare';
  tempoMs?: number;
}

export interface LessonStaffExample {
  clef: 'treble' | 'bass' | 'grand';
  notes: { midi: number; duration?: string; label?: string; hand?: 'right' | 'left'; isRest?: boolean }[];
  caption: string;
}

export interface LessonQuizQuestion {
  id: string;
  prompt: string;
  playMidi?: number[];
  options: string[];
  correctIndex: number;
  explanation: string;
}

export interface LessonBlock {
  heading: string;
  paragraphs: string[];
  bulletPoints?: { term: string; detail: string }[];
  illustration?:
    | 'piano-anatomy'
    | 'posture-sitting'
    | 'hand-fingers'
    | 'pedals-diagram'
    | 'note-values'
    | 'rests-chart'
    | 'time-signatures'
    | 'key-signatures';
  interactiveKeyboard?: {
    startMidi: number;
    endMidi: number;
    highlightMidis?: number[];
    secondaryMidis?: number[];
    caption: string;
    playSequenceOnHint?: boolean;
  };
  staffExample?: LessonStaffExample;
  audioDemos?: LessonDemoAudio[];
  tip?: string;
}

export interface LessonItem {
  id: string;
  category: 'foundations' | 'theory';
  chapterNumber: number;
  chapterLabel: string;
  title: string;
  subtitle: string;
  durationMinutes: number;
  difficulty: DifficultyLevel;
  objectives: string[];
  blocks: LessonBlock[];
  summary: string[];
  quiz: LessonQuizQuestion[];
}

export type DrillType =
  | 'find-key'
  | 'ear-training'
  | 'staff-reading'
  | 'fingering'
  | 'scales'
  | 'rhythm';

export interface PracticeRecord {
  id: string;
  drillType: DrillType;
  difficulty: 1 | 2 | 3;
  correct: number;
  total: number;
  accuracy: number;
  timestamp: number;
  durationSec: number;
}

export interface SongNoteEvent {
  midi: number;
  durationBeats: number;   // 1 = quarter, 2 = half, 0.5 = eighth, 4 = whole, 1.5 = dotted quarter
  vexDuration: string;     // 'q', 'h', '8', 'w', 'qd', 'hd', '16'
  hand: 'right' | 'left';
  finger?: 1 | 2 | 3 | 4 | 5;
  isRest?: boolean;
  lyric?: string;
}

export interface SongStep {
  index: number;
  measure: number;         // 1-based measure number
  beatInMeasure: number;   // 0-based beat offset inside measure
  durationBeats: number;   // step duration until next step
  rightHand?: SongNoteEvent[]; // one or multiple simultaneous notes (chords)
  leftHand?: SongNoteEvent[];
}

export interface SongSegment {
  id: string;
  name: string;
  startMeasure: number;
  endMeasure: number;
}

export interface SongItem {
  id: string;
  title: string;
  subtitle: string;
  composer: string;
  category: '零基础旋律' | '经典名曲' | '技巧练习' | '双手配合';
  difficulty: DifficultyLevel;
  keySignature: string;     // e.g. 'C' | 'G' | 'F'
  keyLabel: string;         // e.g. 'C 大调'
  timeSignature: '2/4' | '3/4' | '4/4';
  beatsPerMeasure: number;
  defaultBpm: number;
  hands: HandType;
  description: string;
  practiceTips: string;
  keyboardRange: { startMidi: number; endMidi: number };
  segments: SongSegment[];
  totalMeasures: number;
  steps: SongStep[];
}

export interface SongProgress {
  songId: string;
  completed: boolean;
  bestAccuracy: number;
  playCount: number;
  lastPracticedAt: number;
}

export interface UserSettings {
  pianoMode: PianoVisualMode;
  showNoteLabels: boolean;
  showSolfege: boolean;
  keyWidth: KeyWidthPreset;
  volume: number;           // 0 .. 1
  dailyGoalMinutes: number; // default 15
  metronomeBpm: number;
  metronomeTimeSig: '2/4' | '3/4' | '4/4' | '6/8';
}

export interface LearningProgress {
  completedLessonIds: string[];
  currentLessonId: string;
  todayDate: string;          // YYYY-MM-DD
  todayMinutes: number;
  totalMinutes: number;
  streakDays: number;
  lastStudyDate: string;      // YYYY-MM-DD
  practiceHistory: PracticeRecord[];
  songProgress: Record<string, SongProgress>;
  recentSongIds: string[];
  recentLessonIds: string[];
  settings: UserSettings;
}

export interface PitchDetectionResult {
  frequency: number;
  midi: number;
  noteName: string;
  cents: number;
  clarity: number;
  chordHint?: string;
}

export interface MidiDeviceInfo {
  id: string;
  name: string;
  manufacturer: string;
  state: string;
}
