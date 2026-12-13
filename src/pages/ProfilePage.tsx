import React, { useMemo, useState } from 'react';
import {
  CheckCircle2,
  Clock,
  Flame,
  RotateCcw,
  Smartphone,
  Timer,
  Trash2,
  Trophy,
  Volume2,
} from 'lucide-react';
import { ALL_LESSONS } from '../data';
import { SONGS } from '../data/songsData';
import { DRILL_META } from './PracticeHubPage';
import { MicPitchPanel } from '../components/tools/MicPitchPanel';
import { MidiStatusPanel } from '../components/tools/MidiStatusPanel';
import { useApp } from '../context/AppContext';
import type { KeyWidthPreset } from '../types';

const GOAL_OPTIONS = [10, 15, 20, 30];

export const ProfilePage: React.FC = () => {
  const {
    progress,
    updateSettings,
    resetSettings,
    resetAllProgress,
    audioState,
    unlockAudio,
    isOnline,
    setMetronomeOpen,
  } = useApp();

  const [confirmReset, setConfirmReset] = useState(false);

  const avgAccuracy = useMemo(() => {
    if (progress.practiceHistory.length === 0) return null;
    const sum = progress.practiceHistory.reduce((acc, r) => acc + r.accuracy, 0);
    return Math.round(sum / progress.practiceHistory.length);
  }, [progress.practiceHistory]);

  const completedSongsCount = SONGS.filter((s) => progress.songProgress[s.id]?.completed).length;

  const formatTime = (ts: number) => {
    const d = new Date(ts);
    return `${d.getMonth() + 1}月${d.getDate()}日 ${String(d.getHours()).padStart(2, '0')}:${String(
      d.getMinutes()
    ).padStart(2, '0')}`;
  };

  return (
    <div style={{ paddingTop: 12, display: 'flex', flexDirection: 'column', gap: 20 }}>
      <div>
        <div className="section-eyebrow">LEARNING PROFILE</div>
        <h1 className="section-heading" style={{ fontSize: '1.45rem', marginTop: 2 }}>
          我的学习档案与设置
        </h1>
        <p style={{ fontSize: '0.84rem', color: 'var(--ink-secondary)', marginTop: 3 }}>
          所有学习进度均自动保存在本机 IndexedDB 中，无需登录账号，刷新或离线不丢失。
        </p>
      </div>

      {/* Compact Metrics Summary */}
      <section
        className="editorial-panel"
        style={{
          padding: 16,
          display: 'grid',
          gridTemplateColumns: 'repeat(2, 1fr)',
          gap: 14,
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          <Flame size={20} color="#B68842" />
          <div>
            <div className="tabular-nums" style={{ fontSize: '1.2rem', fontWeight: 700 }}>
              {progress.streakDays} 天
            </div>
            <div style={{ fontSize: '0.74rem', color: 'var(--ink-muted)' }}>连续学习天数</div>
          </div>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          <Clock size={20} color="#B68842" />
          <div>
            <div className="tabular-nums" style={{ fontSize: '1.2rem', fontWeight: 700 }}>
              {progress.totalMinutes} 分钟
            </div>
            <div style={{ fontSize: '0.74rem', color: 'var(--ink-muted)' }}>
              累计时长（今日 {progress.todayMinutes} 分）
            </div>
          </div>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          <CheckCircle2 size={20} color="#2C7A58" />
          <div>
            <div className="tabular-nums" style={{ fontSize: '1.2rem', fontWeight: 700 }}>
              {progress.completedLessonIds.length} / {ALL_LESSONS.length}
            </div>
            <div style={{ fontSize: '0.74rem', color: 'var(--ink-muted)' }}>
              已完成课程 · 曲目 {completedSongsCount}/{SONGS.length}
            </div>
          </div>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          <Trophy size={20} color="#B68842" />
          <div>
            <div className="tabular-nums" style={{ fontSize: '1.2rem', fontWeight: 700 }}>
              {avgAccuracy !== null ? `${avgAccuracy}%` : '--'}
            </div>
            <div style={{ fontSize: '0.74rem', color: 'var(--ink-muted)' }}>
              练习平均正确率（共 {progress.practiceHistory.length} 次）
            </div>
          </div>
        </div>
      </section>

      {/* Independent Tools & Hardware Extensions */}
      <section style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
        <div className="section-eyebrow">TOOLS &amp; HARDWARE</div>
        <div
          className="editorial-panel"
          style={{
            padding: '14px 16px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: 10,
          }}
        >
          <div>
            <div style={{ fontWeight: 600, fontSize: '0.92rem' }}>独立高精度节拍器</div>
            <div style={{ fontSize: '0.76rem', color: 'var(--ink-muted)' }}>
              当前配置：{progress.settings.metronomeBpm} BPM · {progress.settings.metronomeTimeSig} 拍
            </div>
          </div>
          <button type="button" className="btn btn-gold btn-sm" onClick={() => setMetronomeOpen(true)}>
            <Timer size={15} /> 打开节拍器
          </button>
        </div>

        <MidiStatusPanel />
        <MicPitchPanel />
      </section>

      {/* Practice Records */}
      <section>
        <div className="section-row">
          <div>
            <div className="section-eyebrow">PRACTICE LOG</div>
            <h2 className="section-heading" style={{ fontSize: '1.15rem' }}>
              最近互动练习记录
            </h2>
          </div>
        </div>

        {progress.practiceHistory.length === 0 ? (
          <div className="editorial-panel" style={{ padding: 18, fontSize: '0.84rem', color: 'var(--ink-muted)' }}>
            暂无练习记录。前往“学习 → 互动专项练习”完成一次训练后，这里将自动记录真实正确率。
          </div>
        ) : (
          <div className="hairline-list">
            {progress.practiceHistory.slice(0, 8).map((rec) => {
              const title = DRILL_META.find((d) => d.id === rec.drillType)?.title ?? rec.drillType;
              return (
                <div key={rec.id} className="hairline-row" style={{ cursor: 'default' }}>
                  <div>
                    <div style={{ fontWeight: 600, fontSize: '0.88rem' }}>{title}</div>
                    <div style={{ fontSize: '0.74rem', color: 'var(--ink-muted)', marginTop: 2 }}>
                      Lv.{rec.difficulty} · 对 {rec.correct}/{rec.total} · {formatTime(rec.timestamp)}
                    </div>
                  </div>
                  <span
                    className={`badge ${
                      rec.accuracy >= 80 ? 'badge-success' : rec.accuracy >= 60 ? 'badge-gold' : 'badge-danger'
                    }`}
                  >
                    {rec.accuracy}%
                  </span>
                </div>
              );
            })}
          </div>
        )}
      </section>

      {/* Preferences */}
      <section>
        <div className="section-eyebrow" style={{ marginBottom: 8 }}>
          PREFERENCES
        </div>
        <div className="editorial-panel" style={{ padding: 16, display: 'flex', flexDirection: 'column', gap: 14 }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 8 }}>
            <span style={{ fontSize: '0.88rem', fontWeight: 600 }}>每日学习目标</span>
            <div style={{ display: 'flex', gap: 6 }}>
              {GOAL_OPTIONS.map((m) => (
                <button
                  key={m}
                  type="button"
                  className={`icon-btn ${progress.settings.dailyGoalMinutes === m ? 'active' : ''}`}
                  style={{ minHeight: 32, fontSize: '0.76rem' }}
                  onClick={() => updateSettings({ dailyGoalMinutes: m })}
                >
                  {m}分钟
                </button>
              ))}
            </div>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 8 }}>
            <span style={{ fontSize: '0.88rem', fontWeight: 600 }}>默认虚拟钢琴模式</span>
            <div className="segmented">
              <button
                type="button"
                className={`segmented-btn ${progress.settings.pianoMode === 'realistic' ? 'active' : ''}`}
                onClick={() => updateSettings({ pianoMode: 'realistic' })}
              >
                真实钢琴
              </button>
              <button
                type="button"
                className={`segmented-btn ${progress.settings.pianoMode === 'digital' ? 'active' : ''}`}
                onClick={() => updateSettings({ pianoMode: 'digital' })}
              >
                数字钢琴
              </button>
            </div>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 8 }}>
            <span style={{ fontSize: '0.88rem', fontWeight: 600 }}>手机端琴键宽度</span>
            <div style={{ display: 'flex', gap: 6 }}>
              {(['wide', 'standard', 'compact'] as KeyWidthPreset[]).map((preset) => (
                <button
                  key={preset}
                  type="button"
                  className={`icon-btn ${progress.settings.keyWidth === preset ? 'gold-active' : ''}`}
                  style={{ minHeight: 32, fontSize: '0.76rem' }}
                  onClick={() => updateSettings({ keyWidth: preset })}
                >
                  {preset === 'wide' ? '宽大 7键' : preset === 'standard' ? '标准 8键' : '紧凑 10键'}
                </button>
              ))}
            </div>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <Volume2 size={16} />
            <span style={{ fontSize: '0.86rem', fontWeight: 600 }}>主音量</span>
            <input
              type="range"
              min={0}
              max={100}
              value={Math.round(progress.settings.volume * 100)}
              onChange={(e) => updateSettings({ volume: Number(e.target.value) / 100 })}
              style={{ flex: 1, accentColor: '#B68842' }}
            />
            <span className="tabular-nums" style={{ fontSize: '0.8rem', minWidth: 36, textAlign: 'right' }}>
              {Math.round(progress.settings.volume * 100)}%
            </span>
          </div>

          <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', paddingTop: 6, borderTop: '1px solid var(--border-hairline)' }}>
            <button type="button" className="btn btn-secondary btn-sm" onClick={resetSettings}>
              <RotateCcw size={14} /> 恢复默认设置
            </button>
            {!confirmReset ? (
              <button
                type="button"
                className="btn btn-ghost btn-sm"
                style={{ color: 'var(--danger)' }}
                onClick={() => setConfirmReset(true)}
              >
                <Trash2 size={14} /> 清空全部学习进度
              </button>
            ) : (
              <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                <button
                  type="button"
                  className="btn btn-sm"
                  style={{ background: 'var(--danger)', color: '#FFF' }}
                  onClick={() => {
                    resetAllProgress();
                    setConfirmReset(false);
                  }}
                >
                  确认清空
                </button>
                <button type="button" className="btn btn-secondary btn-sm" onClick={() => setConfirmReset(false)}>
                  取消
                </button>
              </div>
            )}
          </div>
        </div>
      </section>

      {/* PWA Install & Offline Status */}
      <section className="editorial-panel" style={{ padding: 16 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 8, fontWeight: 700, fontSize: '0.92rem' }}>
          <Smartphone size={17} color="#B68842" />
          <span>PWA 离线安装与音源状态</span>
        </div>
        <div style={{ marginTop: 8, fontSize: '0.8rem', color: 'var(--ink-secondary)', lineHeight: 1.65 }}>
          <div>网络状态：{isOnline ? '在线（已开启 Service Worker 缓存）' : '离线模式（使用本地缓存运行）'}</div>
          <div>
            本地钢琴采样：Salamander Grand Piano（已解码 {audioState.loadedCount} / {audioState.totalCount} 组）
            {audioState.status === 'locked' && (
              <button
                type="button"
                style={{ marginLeft: 8, color: 'var(--gold)', fontWeight: 600, textDecoration: 'underline' }}
                onClick={() => void unlockAudio()}
              >
                立即预加载音源
              </button>
            )}
          </div>
          <div style={{ marginTop: 6, color: 'var(--ink-muted)' }}>
            添加到主屏幕：iPhone 请在 Safari 点击底部“分享” → “添加到主屏幕”；Android Chrome 点击右上角菜单 → “安装应用”。
          </div>
        </div>
      </section>
    </div>
  );
};
