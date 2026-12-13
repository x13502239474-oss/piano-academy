import React, { useMemo } from 'react';
import {
  ArrowRight,
  BookOpen,
  CheckCircle2,
  ChevronRight,
  Flame,
  Music2,
  Piano,
  Sparkles,
  Timer,
} from 'lucide-react';
import { ALL_LESSONS, getLessonById, getStageLabel } from '../data';
import { getSongById, SONGS } from '../data/songsData';
import { AudioUnlockBanner } from '../components/layout/AudioUnlockBanner';
import { useApp } from '../context/AppContext';

export const HomePage: React.FC = () => {
  const { progress, navigate, switchTab, setMetronomeOpen } = useApp();

  const completedSet = useMemo(() => new Set(progress.completedLessonIds), [progress.completedLessonIds]);
  const completedCount = progress.completedLessonIds.length;
  const totalLessons = ALL_LESSONS.length;
  const overallPct = Math.round((completedCount / Math.max(1, totalLessons)) * 100);

  const stageInfo = getStageLabel(completedCount);
  const currentLesson =
    getLessonById(progress.currentLessonId) ??
    ALL_LESSONS.find((l) => !completedSet.has(l.id)) ??
    ALL_LESSONS[0];

  const goalMinutes = progress.settings.dailyGoalMinutes || 15;
  const todayPct = Math.min(100, Math.round((progress.todayMinutes / goalMinutes) * 100));

  const practicedToday = useMemo(() => {
    const startOfToday = new Date();
    startOfToday.setHours(0, 0, 0, 0);
    return progress.practiceHistory.some((r) => r.timestamp >= startOfToday.getTime());
  }, [progress.practiceHistory]);

  const songPracticedToday = useMemo(() => {
    const startOfToday = new Date();
    startOfToday.setHours(0, 0, 0, 0);
    return Object.values(progress.songProgress).some((s) => s.lastPracticedAt >= startOfToday.getTime());
  }, [progress.songProgress]);

  const recentSongs = useMemo(() => {
    const list = progress.recentSongIds
      .map((id) => getSongById(id))
      .filter((s): s is NonNullable<typeof s> => Boolean(s));
    if (list.length > 0) return list.slice(0, 3);
    return SONGS.slice(0, 3);
  }, [progress.recentSongIds]);

  const hasPlayedAnySong = progress.recentSongIds.length > 0;

  return (
    <div style={{ paddingTop: 12, display: 'flex', flexDirection: 'column', gap: 22 }}>
      <AudioUnlockBanner />

      {/* Hero: Brand + Status + Primary Actions (Continue Learning & Play Piano) */}
      <section
        className="editorial-panel"
        style={{
          padding: '20px 18px',
          background: 'linear-gradient(155deg, #17181C 0%, #23252C 100%)',
          color: '#FAF8F5',
          border: '1px solid rgba(223, 194, 140, 0.22)',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 10, flexWrap: 'wrap' }}>
          <div>
            <div style={{ fontSize: '0.72rem', letterSpacing: '0.12em', color: '#DFC28C', fontWeight: 600 }}>
              PIANO ACADEMY · 零基础自学学院
            </div>
            <h1
              style={{
                fontFamily: 'var(--font-serif)',
                fontSize: '1.46rem',
                fontWeight: 700,
                marginTop: 4,
                lineHeight: 1.25,
              }}
            >
              {stageInfo.stage}
            </h1>
          </div>

          <div
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: 6,
              padding: '6px 12px',
              borderRadius: 999,
              background: 'rgba(223, 194, 140, 0.14)',
              border: '1px solid rgba(223, 194, 140, 0.28)',
              color: '#F2D399',
              fontSize: '0.8rem',
              fontWeight: 600,
            }}
          >
            <Flame size={15} />
            <span className="tabular-nums">连续学习 {progress.streakDays} 天</span>
          </div>
        </div>

        <p style={{ fontSize: '0.84rem', color: '#C2C5CE', marginTop: 8, lineHeight: 1.55 }}>
          {stageInfo.nextTip}
        </p>

        {/* Compact Progress Strip inside Hero (no cluttered card grid) */}
        <div
          style={{
            marginTop: 16,
            paddingTop: 14,
            borderTop: '1px solid rgba(255, 255, 255, 0.1)',
            display: 'grid',
            gridTemplateColumns: '1fr 1fr',
            gap: 14,
          }}
        >
          <div>
            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.76rem', color: '#B4B8C4' }}>
              <span>今日目标</span>
              <span className="tabular-nums" style={{ color: '#FAF8F5', fontWeight: 600 }}>
                {progress.todayMinutes} / {goalMinutes} 分钟
              </span>
            </div>
            <div className="progress-track" style={{ marginTop: 6, background: 'rgba(255,255,255,0.12)' }}>
              <div className="progress-fill" style={{ width: `${todayPct}%` }} />
            </div>
          </div>

          <div>
            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.76rem', color: '#B4B8C4' }}>
              <span>课程总进度</span>
              <span className="tabular-nums" style={{ color: '#FAF8F5', fontWeight: 600 }}>
                {completedCount}/{totalLessons} 节 ({overallPct}%)
              </span>
            </div>
            <div className="progress-track" style={{ marginTop: 6, background: 'rgba(255,255,255,0.12)' }}>
              <div className="progress-fill" style={{ width: `${overallPct}%` }} />
            </div>
          </div>
        </div>

        {/* Two Prominent Primary Actions */}
        <div style={{ marginTop: 18, display: 'grid', gridTemplateColumns: '1.25fr 1fr', gap: 10 }}>
          <button
            type="button"
            className="btn btn-gold"
            onClick={() => navigate({ tab: 'learn', view: 'lesson', paramId: currentLesson.id })}
            style={{ justifyContent: 'space-between', padding: '0 14px' }}
          >
            <span style={{ textAlign: 'left', minWidth: 0 }}>
              <span style={{ display: 'block', fontSize: '0.7rem', opacity: 0.88, fontWeight: 500 }}>
                继续上次课程
              </span>
              <span
                style={{
                  display: 'block',
                  fontSize: '0.9rem',
                  whiteSpace: 'nowrap',
                  overflow: 'hidden',
                  textOverflow: 'ellipsis',
                }}
              >
                {currentLesson.title}
              </span>
            </span>
            <ArrowRight size={17} style={{ flexShrink: 0 }} />
          </button>

          <button
            type="button"
            className="btn"
            style={{
              background: '#FAF8F5',
              color: '#141518',
            }}
            onClick={() => switchTab('piano')}
          >
            <Piano size={17} />
            <span>开始弹奏</span>
          </button>
        </div>
      </section>

      {/* Today's Practice Tasks */}
      <section>
        <div className="section-row">
          <div>
            <div className="section-eyebrow">TODAY&apos;S PLAN</div>
            <h2 className="section-heading">今日练习任务</h2>
          </div>
          <button
            type="button"
            className="icon-btn"
            style={{ minHeight: 32, fontSize: '0.78rem' }}
            onClick={() => setMetronomeOpen(true)}
          >
            <Timer size={14} /> 节拍器
          </button>
        </div>

        <div className="hairline-list">
          <button
            type="button"
            className="hairline-row"
            onClick={() => navigate({ tab: 'learn', view: 'lesson', paramId: currentLesson.id })}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: 12, minWidth: 0 }}>
              <BookOpen size={19} color={completedSet.has(currentLesson.id) ? '#2C7A58' : '#B68842'} />
              <div style={{ minWidth: 0 }}>
                <div style={{ fontWeight: 600, fontSize: '0.92rem' }}>
                  精学一节：{currentLesson.title}
                </div>
                <div style={{ fontSize: '0.76rem', color: 'var(--ink-muted)' }}>
                  {currentLesson.chapterLabel} · 约 {currentLesson.durationMinutes} 分钟
                </div>
              </div>
            </div>
            {completedSet.has(currentLesson.id) ? (
              <span className="badge badge-success">已完成</span>
            ) : (
              <ChevronRight size={17} color="#9A9EA8" />
            )}
          </button>

          <button
            type="button"
            className="hairline-row"
            onClick={() => navigate({ tab: 'learn', view: 'practice-hub' })}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: 12, minWidth: 0 }}>
              <Sparkles size={19} color={practicedToday ? '#2C7A58' : '#B68842'} />
              <div style={{ minWidth: 0 }}>
                <div style={{ fontWeight: 600, fontSize: '0.92rem' }}>完成一组互动练习（识键 / 识谱 / 听音）</div>
                <div style={{ fontSize: '0.76rem', color: 'var(--ink-muted)' }}>
                  6 大实操训练，建立眼、耳、手联动反射
                </div>
              </div>
            </div>
            {practicedToday ? (
              <span className="badge badge-success">今日已练</span>
            ) : (
              <ChevronRight size={17} color="#9A9EA8" />
            )}
          </button>

          <button
            type="button"
            className="hairline-row"
            onClick={() => navigate({ tab: 'songs', view: 'song-player', paramId: recentSongs[0].id })}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: 12, minWidth: 0 }}>
              <Music2 size={19} color={songPracticedToday ? '#2C7A58' : '#B68842'} />
              <div style={{ minWidth: 0 }}>
                <div style={{ fontWeight: 600, fontSize: '0.92rem' }}>
                  曲目跟弹：《{recentSongs[0].title}》
                </div>
                <div style={{ fontSize: '0.76rem', color: 'var(--ink-muted)' }}>
                  五线谱与琴键同步高亮，支持慢速与分段循环
                </div>
              </div>
            </div>
            {songPracticedToday ? (
              <span className="badge badge-success">今日已弹</span>
            ) : (
              <ChevronRight size={17} color="#9A9EA8" />
            )}
          </button>
        </div>
      </section>

      {/* Recent Songs / Recommended Starter Songs */}
      <section>
        <div className="section-row">
          <div>
            <div className="section-eyebrow">RECENT REPERTOIRE</div>
            <h2 className="section-heading">{hasPlayedAnySong ? '最近学习曲目' : '零基础推荐曲目'}</h2>
          </div>
          <button
            type="button"
            style={{ fontSize: '0.82rem', color: 'var(--gold)', fontWeight: 600 }}
            onClick={() => switchTab('songs')}
          >
            全部 8 首 →
          </button>
        </div>

        <div className="hairline-list">
          {recentSongs.map((song) => {
            const sp = progress.songProgress[song.id];
            return (
              <button
                key={song.id}
                type="button"
                className="hairline-row"
                onClick={() => navigate({ tab: 'songs', view: 'song-player', paramId: song.id })}
              >
                <div style={{ minWidth: 0 }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                    <span style={{ fontWeight: 600, fontSize: '0.94rem' }}>{song.title}</span>
                    <span className="badge badge-neutral">{song.difficulty}</span>
                    {sp?.completed && <CheckCircle2 size={15} color="#2C7A58" />}
                  </div>
                  <div style={{ fontSize: '0.78rem', color: 'var(--ink-muted)', marginTop: 2 }}>
                    {song.keyLabel} · {song.timeSignature} · {song.hands === 'both' ? '双手配合' : '右手入门'}
                    {sp ? ` · 最高 ${sp.bestAccuracy}%` : ''}
                  </div>
                </div>
                <ChevronRight size={17} color="#9A9EA8" />
              </button>
            );
          })}
        </div>
      </section>
    </div>
  );
};
