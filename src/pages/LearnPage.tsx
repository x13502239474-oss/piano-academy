import React from 'react';
import { CheckCircle2, ChevronRight, Sparkles } from 'lucide-react';
import { FOUNDATIONS_LESSONS, THEORY_LESSONS } from '../data';
import { useApp } from '../context/AppContext';

export const LearnPage: React.FC = () => {
  const { route, progress, navigate } = useApp();
  const section = route.learnSection || 'foundations';

  const lessons = section === 'foundations' ? FOUNDATIONS_LESSONS : THEORY_LESSONS;
  const completedSet = new Set(progress.completedLessonIds);
  const doneInSection = lessons.filter((l) => completedSet.has(l.id)).length;

  return (
    <div style={{ paddingTop: 12 }}>
      <div style={{ marginBottom: 16 }}>
        <div className="section-eyebrow">STRUCTURED CURRICULUM</div>
        <h1 className="section-heading" style={{ fontSize: '1.45rem', marginTop: 2 }}>
          系统钢琴课程
        </h1>
        <p style={{ fontSize: '0.85rem', color: 'var(--ink-secondary)', marginTop: 4 }}>
          从认识钢琴内部结构到五线谱、音阶与和弦，每节均配有交互琴键、图示与真声示范。
        </p>
      </div>

      {/* Foundations / Theory Segmented Switch */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 10, marginBottom: 14 }}>
        <div className="segmented">
          <button
            type="button"
            className={`segmented-btn ${section === 'foundations' ? 'active' : ''}`}
            onClick={() => navigate({ tab: 'learn', view: 'learn', learnSection: 'foundations' }, true)}
          >
            钢琴基础（5 章）
          </button>
          <button
            type="button"
            className={`segmented-btn ${section === 'theory' ? 'active' : ''}`}
            onClick={() => navigate({ tab: 'learn', view: 'learn', learnSection: 'theory' }, true)}
          >
            乐理中心（7 部分）
          </button>
        </div>

        <span className="badge badge-gold">
          已完成 {doneInSection}/{lessons.length}
        </span>
      </div>

      {/* Lesson List */}
      <div className="hairline-list" style={{ marginBottom: 18 }}>
        {lessons.map((lesson) => {
          const isDone = completedSet.has(lesson.id);
          const isCurrent = progress.currentLessonId === lesson.id;
          return (
            <button
              key={lesson.id}
              type="button"
              className="hairline-row"
              onClick={() => navigate({ tab: 'learn', view: 'lesson', paramId: lesson.id })}
            >
              <div style={{ display: 'flex', alignItems: 'flex-start', gap: 13, minWidth: 0 }}>
                <div
                  className="tabular-nums"
                  style={{
                    width: 36,
                    height: 36,
                    borderRadius: 10,
                    background: isDone ? 'var(--success-soft)' : isCurrent ? '#141518' : 'var(--bg-subtle)',
                    color: isDone ? 'var(--success)' : isCurrent ? '#DFC28C' : 'var(--ink-secondary)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    fontWeight: 700,
                    fontSize: '0.9rem',
                    flexShrink: 0,
                    marginTop: 2,
                  }}
                >
                  {isDone ? <CheckCircle2 size={18} /> : `0${lesson.chapterNumber}`}
                </div>
                <div style={{ minWidth: 0 }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 6, flexWrap: 'wrap' }}>
                    <span style={{ fontWeight: 700, fontSize: '0.97rem' }}>{lesson.title}</span>
                    {isCurrent && !isDone && <span className="badge badge-gold">上次学习</span>}
                    <span className="badge badge-neutral">{lesson.durationMinutes} 分钟</span>
                  </div>
                  <div style={{ fontSize: '0.8rem', color: 'var(--ink-muted)', marginTop: 3 }}>
                    {lesson.subtitle}
                  </div>
                </div>
              </div>
              <ChevronRight size={18} color="#9A9EA8" style={{ flexShrink: 0 }} />
            </button>
          );
        })}
      </div>

      {/* Quick Entry to 6 Interactive Practice Drills */}
      <div
        className="editorial-panel"
        style={{
          padding: '16px 18px',
          background: 'linear-gradient(135deg, #191B20 0%, #262932 100%)',
          color: '#FAF8F5',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: 14,
          flexWrap: 'wrap',
        }}
      >
        <div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 6, color: '#DFC28C', fontSize: '0.76rem', fontWeight: 600 }}>
            <Sparkles size={14} /> 学练结合 · 6 大互动训练
          </div>
          <div style={{ fontSize: '1.02rem', fontWeight: 700, marginTop: 3 }}>
            琴键定位 · 听音辨音 · 识谱 · 指法 · 音阶 · 节奏
          </div>
          <div style={{ fontSize: '0.78rem', color: '#B4B8C4', marginTop: 2 }}>
            边学乐理边在钢琴上实战巩固，自动记录每次正确率。
          </div>
        </div>
        <button
          type="button"
          className="btn btn-gold btn-sm"
          onClick={() => navigate({ tab: 'learn', view: 'practice-hub' })}
        >
          进入互动练习
        </button>
      </div>
    </div>
  );
};
