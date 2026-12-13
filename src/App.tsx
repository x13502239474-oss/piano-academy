import React, { Suspense, lazy, useEffect, useState } from 'react';
import { Timer } from 'lucide-react';
import { getLessonById } from './data';
import { getSongById } from './data/songsData';
import { BottomNav } from './components/layout/BottomNav';
import { TopBar } from './components/layout/TopBar';
import { MetronomeDrawer } from './components/tools/MetronomeDrawer';
import { AppProvider, useApp } from './context/AppContext';
import { HomePage } from './pages/HomePage';
import { LearnPage } from './pages/LearnPage';
import { PianoStudioPage } from './pages/PianoStudioPage';
import { PracticeHubPage, DRILL_META } from './pages/PracticeHubPage';
import { ProfilePage } from './pages/ProfilePage';
import { SongsPage } from './pages/SongsPage';
import type { DrillType } from './types';

// Lazy-load VexFlow-powered views so Home & Virtual Piano open instantaneously on mobile
const LessonDetailPage = lazy(() =>
  import('./pages/LessonDetailPage').then((m) => ({ default: m.LessonDetailPage }))
);
const PracticeSessionPage = lazy(() =>
  import('./pages/PracticeSessionPage').then((m) => ({ default: m.PracticeSessionPage }))
);
const SongPlayerPage = lazy(() =>
  import('./pages/SongPlayerPage').then((m) => ({ default: m.SongPlayerPage }))
);

const PageLoadingFallback: React.FC = () => (
  <div style={{ padding: '48px 16px', textAlign: 'center', color: 'var(--ink-muted)', fontSize: '0.88rem' }}>
    正在加载乐谱与互动模块...
  </div>
);

const AppShell: React.FC = () => {
  const {
    route,
    canGoBack,
    goBack,
    switchTab,
    progress,
    toastMessage,
    metronomeOpen,
    setMetronomeOpen,
  } = useApp();

  const [immersivePiano, setImmersivePiano] = useState(false);

  useEffect(() => {
    if (route.view !== 'piano' && immersivePiano) {
      setImmersivePiano(false);
    }
  }, [route.view, immersivePiano]);

  const isStudio = route.view === 'piano';
  const isDarkChrome = isStudio && progress.settings.pianoMode === 'digital';
  const isSubView =
    route.view === 'lesson' ||
    route.view === 'practice-hub' ||
    route.view === 'practice-session' ||
    route.view === 'song-player';

  const getHeaderMeta = (): { title: string; subtitle?: string } => {
    switch (route.view) {
      case 'home':
        return { title: 'Piano Academy', subtitle: '零基础钢琴自学' };
      case 'learn':
        return { title: '课程学习', subtitle: route.learnSection === 'theory' ? '乐理中心' : '钢琴基础' };
      case 'lesson': {
        const l = route.paramId ? getLessonById(route.paramId) : undefined;
        return { title: l?.title ?? '课程详情', subtitle: l?.chapterLabel };
      }
      case 'practice-hub':
        return { title: '互动专项练习', subtitle: '6 大实战训练' };
      case 'practice-session': {
        const d = DRILL_META.find((m) => m.id === route.paramId);
        return { title: d?.title ?? '专项练习', subtitle: d?.badge };
      }
      case 'piano':
        return {
          title: '虚拟钢琴工作室',
          subtitle: isDarkChrome ? '数字钢琴模式 · 88键' : '真实钢琴模式 · 88键',
        };
      case 'songs':
        return { title: '曲目学习中心', subtitle: '五线谱与琴键同步' };
      case 'song-player': {
        const s = route.paramId ? getSongById(route.paramId) : undefined;
        return { title: s?.title ?? '曲目练习', subtitle: s ? `${s.keyLabel} · ${s.timeSignature}` : undefined };
      }
      case 'profile':
        return { title: '我的学习档案', subtitle: '进度 · 工具 · 设置' };
      default:
        return { title: 'Piano Academy' };
    }
  };

  const header = getHeaderMeta();

  return (
    <div className="app-shell">
      {!(isStudio && immersivePiano) && (
        <TopBar
          title={header.title}
          subtitle={header.subtitle}
          showBack={isSubView && canGoBack}
          onBack={goBack}
          dark={isDarkChrome}
          wide={isStudio}
          rightSlot={
            !isStudio ? (
              <button
                type="button"
                className="icon-btn"
                onClick={() => setMetronomeOpen(true)}
                aria-label="打开节拍器"
              >
                <Timer size={16} />
                <span>节拍器</span>
              </button>
            ) : undefined
          }
        />
      )}

      <main
        className={[
          'app-main',
          isStudio ? 'studio-mode' : '',
          isStudio && immersivePiano ? 'immersive' : '',
          isSubView ? 'no-bottom-nav' : '',
        ]
          .filter(Boolean)
          .join(' ')}
      >
        <Suspense fallback={<PageLoadingFallback />}>
          {route.view === 'home' && <HomePage />}
          {route.view === 'learn' && <LearnPage />}
          {route.view === 'lesson' && <LessonDetailPage lessonId={route.paramId || 'found-1'} />}
          {route.view === 'practice-hub' && <PracticeHubPage />}
          {route.view === 'practice-session' && (
            <PracticeSessionPage drillType={(route.paramId as DrillType) || 'find-key'} />
          )}
          {route.view === 'piano' && (
            <PianoStudioPage
              immersive={immersivePiano}
              onToggleImmersive={() => setImmersivePiano((v) => !v)}
            />
          )}
          {route.view === 'songs' && <SongsPage />}
          {route.view === 'song-player' && <SongPlayerPage songId={route.paramId || 'single-melody'} />}
          {route.view === 'profile' && <ProfilePage />}
        </Suspense>
      </main>

      {!isSubView && !(isStudio && immersivePiano) && (
        <BottomNav activeTab={route.tab} onSelect={switchTab} dark={isDarkChrome} />
      )}

      <MetronomeDrawer open={metronomeOpen} onClose={() => setMetronomeOpen(false)} />

      {toastMessage && (
        <div className="toast" role="status" aria-live="polite">
          {toastMessage}
        </div>
      )}
    </div>
  );
};

export const App: React.FC = () => (
  <AppProvider>
    <AppShell />
  </AppProvider>
);

export default App;
