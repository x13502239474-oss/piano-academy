import { openDB, type IDBPDatabase } from 'idb';
import type { LearningProgress, PracticeRecord, UserSettings } from '../types';

const DB_NAME = 'piano-academy-db';
const DB_VERSION = 1;
const STORE_NAME = 'app_state';
const RECORD_KEY = 'learning_progress_v1';
const LS_BACKUP_KEY = 'piano_academy_progress_v1';

export function getTodayDateStr(): string {
  const d = new Date();
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

function getYesterdayDateStr(): string {
  const d = new Date();
  d.setDate(d.getDate() - 1);
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

export const DEFAULT_SETTINGS: UserSettings = {
  pianoMode: 'realistic',
  showNoteLabels: true,
  showSolfege: false,
  keyWidth: 'standard',
  volume: 0.82,
  dailyGoalMinutes: 15,
  metronomeBpm: 80,
  metronomeTimeSig: '4/4',
};

export function createInitialProgress(): LearningProgress {
  const today = getTodayDateStr();
  return {
    completedLessonIds: [],
    currentLessonId: 'found-1',
    todayDate: today,
    todayMinutes: 0,
    totalMinutes: 0,
    streakDays: 0,
    lastStudyDate: '',
    practiceHistory: [],
    songProgress: {},
    recentSongIds: [],
    recentLessonIds: [],
    settings: { ...DEFAULT_SETTINGS },
  };
}

function normalizeProgress(raw: Partial<LearningProgress> | null | undefined): LearningProgress {
  const base = createInitialProgress();
  if (!raw) return base;

  const today = getTodayDateStr();
  const yesterday = getYesterdayDateStr();
  const merged: LearningProgress = {
    ...base,
    ...raw,
    settings: {
      ...DEFAULT_SETTINGS,
      ...(raw.settings ?? {}),
    },
    completedLessonIds: Array.isArray(raw.completedLessonIds) ? raw.completedLessonIds : [],
    practiceHistory: Array.isArray(raw.practiceHistory) ? raw.practiceHistory : [],
    songProgress: raw.songProgress && typeof raw.songProgress === 'object' ? raw.songProgress : {},
    recentSongIds: Array.isArray(raw.recentSongIds) ? raw.recentSongIds : [],
    recentLessonIds: Array.isArray(raw.recentLessonIds) ? raw.recentLessonIds : [],
  };

  // Roll over daily minutes if date changed
  if (merged.todayDate !== today) {
    merged.todayDate = today;
    merged.todayMinutes = 0;
  }

  // Keep streak accurate if user missed more than a day
  if (merged.lastStudyDate && merged.lastStudyDate !== today && merged.lastStudyDate !== yesterday) {
    merged.streakDays = 0;
  }

  return merged;
}

let dbPromise: Promise<IDBPDatabase | null> | null = null;

function getDb(): Promise<IDBPDatabase | null> {
  if (typeof indexedDB === 'undefined') return Promise.resolve(null);
  if (!dbPromise) {
    dbPromise = openDB(DB_NAME, DB_VERSION, {
      upgrade(db) {
        if (!db.objectStoreNames.contains(STORE_NAME)) {
          db.createObjectStore(STORE_NAME);
        }
      },
    }).catch(() => null);
  }
  return dbPromise;
}

export async function loadProgress(): Promise<LearningProgress> {
  let stored: Partial<LearningProgress> | null = null;

  try {
    const db = await getDb();
    if (db) {
      stored = (await db.get(STORE_NAME, RECORD_KEY)) as Partial<LearningProgress> | undefined ?? null;
    }
  } catch {
    // fallback to localStorage
  }

  if (!stored) {
    try {
      const ls = window.localStorage.getItem(LS_BACKUP_KEY);
      if (ls) stored = JSON.parse(ls) as Partial<LearningProgress>;
    } catch {
      // ignore
    }
  }

  return normalizeProgress(stored);
}

export async function saveProgress(progress: LearningProgress): Promise<void> {
  try {
    window.localStorage.setItem(LS_BACKUP_KEY, JSON.stringify(progress));
  } catch {
    // ignore quota error
  }

  try {
    const db = await getDb();
    if (db) {
      await db.put(STORE_NAME, progress, RECORD_KEY);
    }
  } catch {
    // localStorage backup already saved
  }
}

export function bumpStreakOnActivity(progress: LearningProgress): LearningProgress {
  const today = getTodayDateStr();
  const yesterday = getYesterdayDateStr();
  let streakDays = progress.streakDays;

  if (progress.lastStudyDate === today) {
    streakDays = Math.max(1, streakDays);
  } else if (progress.lastStudyDate === yesterday) {
    streakDays = progress.streakDays + 1;
  } else {
    streakDays = 1;
  }

  return {
    ...progress,
    todayDate: today,
    lastStudyDate: today,
    streakDays,
  };
}

export function appendPracticeRecord(
  progress: LearningProgress,
  record: Omit<PracticeRecord, 'id' | 'timestamp'>
): LearningProgress {
  const bumped = bumpStreakOnActivity(progress);
  const fullRecord: PracticeRecord = {
    ...record,
    id: `pr_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
    timestamp: Date.now(),
  };
  const nextHistory = [fullRecord, ...bumped.practiceHistory].slice(0, 100);
  return {
    ...bumped,
    practiceHistory: nextHistory,
  };
}
