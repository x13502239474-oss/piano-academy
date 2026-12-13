import React, { createContext, useCallback, useContext, useEffect, useRef, useState } from 'react';
import { pianoEngine, type AudioEngineStatus } from '../audio/pianoEngine';
import { midiController, type MidiNoteEvent, type MidiSupportStatus } from '../audio/midiController';
import {
  appendPracticeRecord,
  bumpStreakOnActivity,
  createInitialProgress,
  DEFAULT_SETTINGS,
  loadProgress,
  saveProgress,
} from '../storage/progressStore';
import type {
  LearningProgress,
  MidiDeviceInfo,
  NavTab,
  PracticeRecord,
  RouteState,
  UserSettings,
} from '../types';

interface AppContextValue {
  route: RouteState;
  canGoBack: boolean;
  navigate: (next: RouteState, replace?: boolean) => void;
  switchTab: (tab: NavTab) => void;
  goBack: () => void;
  progress: LearningProgress;
  progressLoaded: boolean;
  updateSettings: (partial: Partial<UserSettings>) => void;
  resetSettings: () => void;
  markLessonOpened: (lessonId: string) => void;
  markLessonCompleted: (lessonId: string) => void;
  recordPractice: (record: Omit<PracticeRecord, 'id' | 'timestamp'>) => void;
  recordSongProgress: (songId: string, accuracy: number, completed: boolean) => void;
  resetAllProgress: () => void;
  audioState: {
    status: AudioEngineStatus;
    loadedCount: number;
    totalCount: number;
    errorMessage?: string;
  };
  unlockAudio: () => Promise<boolean>;
  midiState: {
    status: MidiSupportStatus;
    devices: MidiDeviceInfo[];
    message: string;
  };
  connectMidi: () => Promise<boolean>;
  subscribeMidiNote: (cb: (ev: MidiNoteEvent) => void) => () => void;
  isOnline: boolean;
  toastMessage: string | null;
  showToast: (msg: string) => void;
  metronomeOpen: boolean;
  setMetronomeOpen: (open: boolean) => void;
}

const AppContext = createContext<AppContextValue | null>(null);

const INITIAL_ROUTE: RouteState = { tab: 'home', view: 'home' };

function parseHashToRoute(): RouteState {
  const hash = window.location.hash.replace(/^#\/?/, '');
  if (!hash) return INITIAL_ROUTE;
  const parts = hash.split('/').filter(Boolean);
  const head = parts[0];
  switch (head) {
    case 'home':
      return { tab: 'home', view: 'home' };
    case 'learn':
      return {
        tab: 'learn',
        view: 'learn',
        learnSection: parts[1] === 'theory' ? 'theory' : 'foundations',
      };
    case 'lesson':
      return { tab: 'learn', view: 'lesson', paramId: parts[1] || 'found-1' };
    case 'practice':
      if (parts[1]) {
        return { tab: 'learn', view: 'practice-session', paramId: parts[1] };
      }
      return { tab: 'learn', view: 'practice-hub' };
    case 'piano':
      return { tab: 'piano', view: 'piano' };
    case 'songs':
      if (parts[1]) {
        return { tab: 'songs', view: 'song-player', paramId: parts[1] };
      }
      return { tab: 'songs', view: 'songs' };
    case 'profile':
      return { tab: 'profile', view: 'profile' };
    default:
      return INITIAL_ROUTE;
  }
}

function routeToHash(r: RouteState): string {
  switch (r.view) {
    case 'home':
      return '#/home';
    case 'learn':
      return `#/learn/${r.learnSection || 'foundations'}`;
    case 'lesson':
      return `#/lesson/${r.paramId || 'found-1'}`;
    case 'practice-hub':
      return '#/practice';
    case 'practice-session':
      return `#/practice/${r.paramId || 'find-key'}`;
    case 'piano':
      return '#/piano';
    case 'songs':
      return '#/songs';
    case 'song-player':
      return `#/songs/${r.paramId || 'single-melody'}`;
    case 'profile':
      return '#/profile';
    default:
      return '#/home';
  }
}

export const AppProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [historyStack, setHistoryStack] = useState<RouteState[]>(() => [parseHashToRoute()]);
  const [progress, setProgress] = useState<LearningProgress>(() => createInitialProgress());
  const [progressLoaded, setProgressLoaded] = useState(false);
  const [audioState, setAudioState] = useState<{
    status: AudioEngineStatus;
    loadedCount: number;
    totalCount: number;
    errorMessage?: string;
  }>(() => pianoEngine.getState());
  const [midiState, setMidiState] = useState(() => midiController.getState());
  const [isOnline, setIsOnline] = useState(() => (typeof navigator !== 'undefined' ? navigator.onLine : true));
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const [metronomeOpen, setMetronomeOpen] = useState(false);

  const toastTimerRef = useRef<number | null>(null);
  const progressRef = useRef(progress);
  progressRef.current = progress;

  const route = historyStack[historyStack.length - 1] ?? INITIAL_ROUTE;

  const showToast = useCallback((msg: string) => {
    setToastMessage(msg);
    if (toastTimerRef.current) window.clearTimeout(toastTimerRef.current);
    toastTimerRef.current = window.setTimeout(() => setToastMessage(null), 2600);
  }, []);

  // Load persisted progress on startup
  useEffect(() => {
    let active = true;
    void loadProgress().then((loaded) => {
      if (!active) return;
      setProgress(loaded);
      pianoEngine.setVolume(loaded.settings.volume);
      setProgressLoaded(true);
    });
    return () => {
      active = false;
    };
  }, []);

  // Persist on changes once initial load finishes
  useEffect(() => {
    if (!progressLoaded) return;
    void saveProgress(progress);
  }, [progress, progressLoaded]);

  // Auto study-time tracker (adds 1 minute every 60s of active foreground session)
  useEffect(() => {
    if (!progressLoaded) return;
    const interval = window.setInterval(() => {
      if (document.visibilityState !== 'visible') return;
      setProgress((prev) => {
        const bumped = bumpStreakOnActivity(prev);
        return {
          ...bumped,
          todayMinutes: bumped.todayMinutes + 1,
          totalMinutes: bumped.totalMinutes + 1,
        };
      });
    }, 60_000);
    return () => window.clearInterval(interval);
  }, [progressLoaded]);

  // Subscribe to audio engine, MIDI controller, online status, hashchange
  useEffect(() => {
    const unsubAudio = pianoEngine.subscribe(setAudioState);
    const unsubMidi = midiController.onState(setMidiState);

    const onOnline = () => {
      setIsOnline(true);
      showToast('网络已重新连接');
    };
    const onOffline = () => {
      setIsOnline(false);
      showToast('当前处于离线模式，已缓存课程与钢琴可继续使用');
    };
    const onHashChange = () => {
      const parsed = parseHashToRoute();
      setHistoryStack((prev) => {
        const top = prev[prev.length - 1];
        if (
          top &&
          top.view === parsed.view &&
          top.paramId === parsed.paramId &&
          top.learnSection === parsed.learnSection
        ) {
          return prev;
        }
        return [...prev.slice(-15), parsed];
      });
    };

    window.addEventListener('online', onOnline);
    window.addEventListener('offline', onOffline);
    window.addEventListener('hashchange', onHashChange);

    return () => {
      unsubAudio();
      unsubMidi();
      window.removeEventListener('online', onOnline);
      window.removeEventListener('offline', onOffline);
      window.removeEventListener('hashchange', onHashChange);
    };
  }, [showToast]);

  const navigate = useCallback((next: RouteState, replace = false) => {
    setHistoryStack((prev) => {
      if (replace) {
        return [...prev.slice(0, -1), next];
      }
      return [...prev.slice(-19), next];
    });
    const targetHash = routeToHash(next);
    if (window.location.hash !== targetHash) {
      if (replace) {
        window.history.replaceState(null, '', targetHash);
      } else {
        window.history.pushState(null, '', targetHash);
      }
    }
    window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
  }, []);

  const switchTab = useCallback(
    (tab: NavTab) => {
      const target: RouteState =
        tab === 'learn'
          ? { tab: 'learn', view: 'learn', learnSection: route.learnSection || 'foundations' }
          : { tab, view: tab };
      setHistoryStack([target]);
      window.history.replaceState(null, '', routeToHash(target));
      window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
    },
    [route.learnSection]
  );

  const goBack = useCallback(() => {
    setHistoryStack((prev) => {
      if (prev.length > 1) {
        const nextStack = prev.slice(0, -1);
        const top = nextStack[nextStack.length - 1];
        window.history.replaceState(null, '', routeToHash(top));
        return nextStack;
      }
      // Deterministic parent fallback — user NEVER gets stranded!
      let fallback: RouteState = { tab: 'home', view: 'home' };
      const cur = prev[0];
      if (cur?.view === 'lesson') {
        fallback = {
          tab: 'learn',
          view: 'learn',
          learnSection: cur.paramId?.startsWith('theory-') ? 'theory' : 'foundations',
        };
      } else if (cur?.view === 'practice-session') {
        fallback = { tab: 'learn', view: 'practice-hub' };
      } else if (cur?.view === 'practice-hub') {
        fallback = { tab: 'learn', view: 'learn', learnSection: 'foundations' };
      } else if (cur?.view === 'song-player') {
        fallback = { tab: 'songs', view: 'songs' };
      }
      window.history.replaceState(null, '', routeToHash(fallback));
      return [fallback];
    });
    window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
  }, []);

  const isSubView =
    route.view === 'lesson' ||
    route.view === 'practice-hub' ||
    route.view === 'practice-session' ||
    route.view === 'song-player';

  const updateSettings = useCallback((partial: Partial<UserSettings>) => {
    if (typeof partial.volume === 'number') {
      pianoEngine.setVolume(partial.volume);
    }
    setProgress((prev) => ({
      ...prev,
      settings: {
        ...prev.settings,
        ...partial,
      },
    }));
  }, []);

  const resetSettings = useCallback(() => {
    pianoEngine.setVolume(DEFAULT_SETTINGS.volume);
    pianoEngine.setSustain(false);
    pianoEngine.setSoftPedal(false);
    setProgress((prev) => ({
      ...prev,
      settings: { ...DEFAULT_SETTINGS },
    }));
    showToast('已恢复默认钢琴与学习设置');
  }, [showToast]);

  const markLessonOpened = useCallback((lessonId: string) => {
    setProgress((prev) => {
      const bumped = bumpStreakOnActivity(prev);
      const recent = [lessonId, ...bumped.recentLessonIds.filter((id) => id !== lessonId)].slice(0, 8);
      return {
        ...bumped,
        currentLessonId: lessonId,
        recentLessonIds: recent,
      };
    });
  }, []);

  const markLessonCompleted = useCallback(
    (lessonId: string) => {
      setProgress((prev) => {
        const bumped = bumpStreakOnActivity(prev);
        const already = bumped.completedLessonIds.includes(lessonId);
        return {
          ...bumped,
          currentLessonId: lessonId,
          completedLessonIds: already ? bumped.completedLessonIds : [...bumped.completedLessonIds, lessonId],
          todayMinutes: already ? bumped.todayMinutes : Math.max(bumped.todayMinutes, bumped.todayMinutes + 1),
          totalMinutes: already ? bumped.totalMinutes : bumped.totalMinutes + 1,
        };
      });
      showToast('本节课程已标记完成并保存进度');
    },
    [showToast]
  );

  const recordPractice = useCallback((record: Omit<PracticeRecord, 'id' | 'timestamp'>) => {
    setProgress((prev) => {
      const next = appendPracticeRecord(prev, record);
      const addMin = Math.max(1, Math.round(record.durationSec / 60));
      return {
        ...next,
        todayMinutes: next.todayMinutes + addMin,
        totalMinutes: next.totalMinutes + addMin,
      };
    });
  }, []);

  const recordSongProgress = useCallback((songId: string, accuracy: number, completed: boolean) => {
    setProgress((prev) => {
      const bumped = bumpStreakOnActivity(prev);
      const existing = bumped.songProgress[songId];
      const nextEntry = {
        songId,
        completed: completed || Boolean(existing?.completed),
        bestAccuracy: Math.max(existing?.bestAccuracy ?? 0, accuracy),
        playCount: (existing?.playCount ?? 0) + 1,
        lastPracticedAt: Date.now(),
      };
      const recentSongs = [songId, ...bumped.recentSongIds.filter((id) => id !== songId)].slice(0, 6);
      return {
        ...bumped,
        songProgress: {
          ...bumped.songProgress,
          [songId]: nextEntry,
        },
        recentSongIds: recentSongs,
      };
    });
  }, []);

  const resetAllProgress = useCallback(() => {
    const fresh = createInitialProgress();
    pianoEngine.setVolume(fresh.settings.volume);
    setProgress(fresh);
    void saveProgress(fresh);
    showToast('本地学习记录已重置');
  }, [showToast]);

  const unlockAudio = useCallback(async () => {
    const ok = await pianoEngine.unlock();
    if (ok) {
      pianoEngine.setVolume(progressRef.current.settings.volume);
    }
    return ok;
  }, []);

  const connectMidi = useCallback(async () => {
    const ok = await midiController.connect();
    if (!ok && !midiController.isSupported()) {
      showToast('当前浏览器不支持 Web MIDI API');
    }
    return ok;
  }, [showToast]);

  const subscribeMidiNote = useCallback((cb: (ev: MidiNoteEvent) => void) => {
    return midiController.onNote(cb);
  }, []);

  return (
    <AppContext.Provider
      value={{
        route,
        canGoBack: isSubView || historyStack.length > 1,
        navigate,
        switchTab,
        goBack,
        progress,
        progressLoaded,
        updateSettings,
        resetSettings,
        markLessonOpened,
        markLessonCompleted,
        recordPractice,
        recordSongProgress,
        resetAllProgress,
        audioState,
        unlockAudio,
        midiState,
        connectMidi,
        subscribeMidiNote,
        isOnline,
        toastMessage,
        showToast,
        metronomeOpen,
        setMetronomeOpen,
      }}
    >
      {children}
    </AppContext.Provider>
  );
};

export function useApp(): AppContextValue {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be used inside AppProvider');
  return ctx;
}
