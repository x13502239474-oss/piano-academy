import React, { useMemo, useState } from 'react';
import { CheckCircle2, ChevronRight, Music2 } from 'lucide-react';
import { SONGS } from '../data/songsData';
import { useApp } from '../context/AppContext';

const CATEGORIES = ['全部', '零基础旋律', '经典名曲', '技巧练习', '双手配合'] as const;

export const SongsPage: React.FC = () => {
  const { progress, navigate } = useApp();
  const [selectedCategory, setSelectedCategory] = useState<(typeof CATEGORIES)[number]>('全部');

  const filtered = useMemo(
    () => (selectedCategory === '全部' ? SONGS : SONGS.filter((s) => s.category === selectedCategory)),
    [selectedCategory]
  );

  const completedCount = SONGS.filter((s) => progress.songProgress[s.id]?.completed).length;

  return (
    <div style={{ paddingTop: 12 }}>
      <div style={{ marginBottom: 16 }}>
        <div className="section-eyebrow">REPERTOIRE &amp; SHEET SYNC</div>
        <div className="section-row" style={{ marginBottom: 4 }}>
          <h1 className="section-heading" style={{ fontSize: '1.45rem' }}>
            曲目学习中心
          </h1>
          <span className="badge badge-gold">
            已掌握 {completedCount}/{SONGS.length} 首
          </span>
        </div>
        <p style={{ fontSize: '0.85rem', color: 'var(--ink-secondary)' }}>
          所有曲目均为公有领域经典或教学原创，支持五线谱与虚拟钢琴实时同步高亮、慢速分段循环与等待跟弹。
        </p>
      </div>

      {/* Category Filter */}
      <div style={{ display: 'flex', gap: 6, overflowX: 'auto', paddingBottom: 12, marginBottom: 4 }}>
        {CATEGORIES.map((cat) => (
          <button
            key={cat}
            type="button"
            className={`icon-btn ${selectedCategory === cat ? 'active' : ''}`}
            style={{ minHeight: 34, padding: '0 13px', fontSize: '0.8rem', flexShrink: 0 }}
            onClick={() => setSelectedCategory(cat)}
          >
            {cat}
          </button>
        ))}
      </div>

      {/* Song List */}
      <div className="hairline-list">
        {filtered.map((song) => {
          const sp = progress.songProgress[song.id];
          return (
            <button
              key={song.id}
              type="button"
              className="hairline-row"
              onClick={() => navigate({ tab: 'songs', view: 'song-player', paramId: song.id })}
            >
              <div style={{ display: 'flex', alignItems: 'flex-start', gap: 12, minWidth: 0 }}>
                <div
                  style={{
                    width: 42,
                    height: 42,
                    borderRadius: 12,
                    background: sp?.completed ? 'var(--success-soft)' : 'var(--bg-subtle)',
                    color: sp?.completed ? 'var(--success)' : 'var(--ink-primary)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    flexShrink: 0,
                    marginTop: 2,
                  }}
                >
                  {sp?.completed ? <CheckCircle2 size={20} /> : <Music2 size={19} />}
                </div>
                <div style={{ minWidth: 0 }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 6, flexWrap: 'wrap' }}>
                    <span style={{ fontWeight: 700, fontSize: '0.98rem' }}>{song.title}</span>
                    <span className="badge badge-neutral">{song.difficulty}</span>
                    <span className="badge badge-gold">
                      {song.keyLabel} · {song.timeSignature}
                    </span>
                  </div>
                  <div style={{ fontSize: '0.8rem', color: 'var(--ink-secondary)', marginTop: 3 }}>
                    {song.subtitle}
                  </div>
                  <div style={{ fontSize: '0.74rem', color: 'var(--ink-muted)', marginTop: 4 }}>
                    {song.hands === 'both' ? '左手 + 右手配合' : '右手入门单音'} · {song.totalMeasures} 小节 ·{' '}
                    {song.defaultBpm} BPM
                    {sp ? ` · 已练 ${sp.playCount} 次（最高 ${sp.bestAccuracy}%）` : ''}
                  </div>
                </div>
              </div>
              <ChevronRight size={18} color="#9A9EA8" style={{ flexShrink: 0 }} />
            </button>
          );
        })}
      </div>
    </div>
  );
};
