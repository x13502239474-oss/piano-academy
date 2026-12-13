import React, { useEffect, useState } from 'react';
import { ArrowRight, CheckCircle2, Lightbulb, Volume2 } from 'lucide-react';
import { getLessonById, getNextLessonId } from '../data';
import { pianoEngine } from '../audio/pianoEngine';
import { PianoAnatomySvg } from '../components/illustrations/PianoAnatomySvg';
import {
  HandFingersSvg,
  KeySignaturesSvg,
  NoteValuesSvg,
  PedalsDiagramSvg,
  PostureSittingSvg,
  RestsChartSvg,
  TimeSignaturesSvg,
} from '../components/illustrations/PostureHandsSvg';
import { AudioUnlockBanner } from '../components/layout/AudioUnlockBanner';
import { StaffNotation } from '../components/notation/StaffNotation';
import { MiniKeyboard } from '../components/piano/MiniKeyboard';
import { useApp } from '../context/AppContext';
import type { LessonDemoAudio } from '../types';

interface LessonDetailPageProps {
  lessonId: string;
}

export const LessonDetailPage: React.FC<LessonDetailPageProps> = ({ lessonId }) => {
  const { progress, markLessonOpened, markLessonCompleted, navigate, unlockAudio } = useApp();
  const lesson = getLessonById(lessonId);

  const [answers, setAnswers] = useState<Record<string, number>>({});
  const [playingDemoKey, setPlayingDemoKey] = useState<string | null>(null);

  useEffect(() => {
    if (lesson) {
      markLessonOpened(lesson.id);
      setAnswers({});
    }
  }, [lesson, markLessonOpened]);

  if (!lesson) {
    return (
      <div style={{ paddingTop: 24, textAlign: 'center', color: 'var(--ink-muted)' }}>
        未找到该课程，请返回课程目录。
      </div>
    );
  }

  const isCompleted = progress.completedLessonIds.includes(lesson.id);
  const nextId = getNextLessonId(lesson.id);

  const playDemo = async (demo: LessonDemoAudio, key: string) => {
    if (playingDemoKey) return;
    await unlockAudio();
    setPlayingDemoKey(key);

    if (demo.mode === 'chord') {
      pianoEngine.playChord(demo.notes, 1150, 0.8);
      window.setTimeout(() => setPlayingDemoKey(null), 1150);
      return;
    }

    if (demo.mode === 'pedal-compare') {
      const prevSustain = pianoEngine.isSustainDown();
      pianoEngine.setSustain(false);
      // Part 1: Dry
      pianoEngine.playSequence(demo.notes, 250, 170, undefined, () => {
        // Part 2: With Sustain
        window.setTimeout(() => {
          pianoEngine.setSustain(true);
          pianoEngine.playSequence(demo.notes, 260, 260, undefined, () => {
            window.setTimeout(() => {
              pianoEngine.setSustain(prevSustain);
              setPlayingDemoKey(null);
            }, 950);
          });
        }, 420);
      });
      return;
    }

    if (demo.mode === 'soft-compare') {
      pianoEngine.playChord(demo.notes, 900, 0.88, { forceSoft: false });
      window.setTimeout(() => {
        pianoEngine.playChord(demo.notes, 1100, 0.78, { forceSoft: true });
        window.setTimeout(() => setPlayingDemoKey(null), 1150);
      }, 1150);
      return;
    }

    const stepMs = demo.tempoMs ?? 420;
    pianoEngine.playSequence(demo.notes, stepMs, Math.max(220, stepMs - 40), undefined, () => {
      setPlayingDemoKey(null);
    });
  };

  const renderIllustration = (kind: string | undefined) => {
    switch (kind) {
      case 'piano-anatomy':
        return <PianoAnatomySvg />;
      case 'posture-sitting':
        return <PostureSittingSvg />;
      case 'hand-fingers':
        return <HandFingersSvg />;
      case 'pedals-diagram':
        return <PedalsDiagramSvg />;
      case 'note-values':
        return <NoteValuesSvg />;
      case 'rests-chart':
        return <RestsChartSvg />;
      case 'time-signatures':
        return <TimeSignaturesSvg />;
      case 'key-signatures':
        return <KeySignaturesSvg />;
      default:
        return null;
    }
  };

  return (
    <article style={{ paddingTop: 10, display: 'flex', flexDirection: 'column', gap: 18 }}>
      <AudioUnlockBanner />

      {/* Chapter Hero */}
      <header style={{ borderBottom: '1px solid var(--border-hairline)', paddingBottom: 16 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
          <span className="section-eyebrow">{lesson.chapterLabel}</span>
          <span className="badge badge-neutral">{lesson.difficulty}</span>
          <span className="badge badge-neutral">约 {lesson.durationMinutes} 分钟</span>
          {isCompleted && (
            <span className="badge badge-success">
              <CheckCircle2 size={12} /> 已学完
            </span>
          )}
        </div>
        <h1 className="section-heading" style={{ fontSize: '1.58rem', marginTop: 6 }}>
          {lesson.title}
        </h1>
        <p style={{ fontSize: '0.9rem', color: 'var(--ink-secondary)', marginTop: 6 }}>{lesson.subtitle}</p>

        {/* Objectives */}
        <div
          style={{
            marginTop: 14,
            padding: '12px 14px',
            borderRadius: 12,
            background: 'var(--bg-subtle)',
          }}
        >
          <div style={{ fontSize: '0.78rem', fontWeight: 700, color: 'var(--ink-secondary)', marginBottom: 6 }}>
            本节学习目标
          </div>
          <ul style={{ margin: 0, paddingLeft: 18, fontSize: '0.84rem', color: 'var(--ink-primary)', lineHeight: 1.7 }}>
            {lesson.objectives.map((obj, idx) => (
              <li key={idx}>{obj}</li>
            ))}
          </ul>
        </div>
      </header>

      {/* Curriculum Teaching Blocks */}
      {lesson.blocks.map((block, bIdx) => (
        <section key={bIdx} style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
          <h2 style={{ fontSize: '1.1rem', fontWeight: 700, fontFamily: 'var(--font-serif)' }}>{block.heading}</h2>

          {block.paragraphs.map((p, pIdx) => (
            <p
              key={pIdx}
              style={{
                fontSize: '0.93rem',
                color: 'var(--ink-primary)',
                lineHeight: 1.78,
                whiteSpace: 'pre-line',
              }}
            >
              {p}
            </p>
          ))}

          {block.bulletPoints && (
            <div className="hairline-list">
              {block.bulletPoints.map((bp, bpIdx) => (
                <div key={bpIdx} className="hairline-row" style={{ alignItems: 'flex-start', cursor: 'default' }}>
                  <div>
                    <div style={{ fontWeight: 700, fontSize: '0.9rem', color: 'var(--ink-primary)' }}>{bp.term}</div>
                    <div style={{ fontSize: '0.86rem', color: 'var(--ink-secondary)', marginTop: 3, lineHeight: 1.65 }}>
                      {bp.detail}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}

          {block.illustration && renderIllustration(block.illustration)}

          {block.staffExample && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
              <StaffNotation
                clef={block.staffExample.clef}
                trebleNotes={
                  block.staffExample.clef !== 'bass'
                    ? block.staffExample.notes.map((n) => ({
                        midis: n.isRest ? [] : [n.midi],
                        duration: n.duration ?? 'q',
                        label: n.label,
                        isRest: n.isRest,
                      }))
                    : []
                }
                bassNotes={
                  block.staffExample.clef === 'bass'
                    ? block.staffExample.notes.map((n) => ({
                        midis: n.isRest ? [] : [n.midi],
                        duration: n.duration ?? 'q',
                        label: n.label,
                        isRest: n.isRest,
                      }))
                    : []
                }
                onSelectNote={(midis) => {
                  void unlockAudio();
                  pianoEngine.playChord(midis, 650, 0.84);
                }}
              />
              <div style={{ fontSize: '0.78rem', color: 'var(--ink-muted)' }}>{block.staffExample.caption}</div>
            </div>
          )}

          {block.interactiveKeyboard && (
            <MiniKeyboard
              startMidi={block.interactiveKeyboard.startMidi}
              endMidi={block.interactiveKeyboard.endMidi}
              highlightMidis={block.interactiveKeyboard.highlightMidis}
              secondaryMidis={block.interactiveKeyboard.secondaryMidis}
              caption={block.interactiveKeyboard.caption}
              playSequenceOnHint={block.interactiveKeyboard.playSequenceOnHint}
            />
          )}

          {block.audioDemos && block.audioDemos.length > 0 && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
              {block.audioDemos.map((demo, dIdx) => {
                const key = `${bIdx}-${dIdx}`;
                const active = playingDemoKey === key;
                return (
                  <div
                    key={key}
                    className="editorial-panel"
                    style={{
                      padding: '12px 14px',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      gap: 12,
                    }}
                  >
                    <div>
                      <div style={{ fontWeight: 600, fontSize: '0.88rem' }}>{demo.label}</div>
                      {demo.description && (
                        <div style={{ fontSize: '0.76rem', color: 'var(--ink-muted)', marginTop: 2 }}>
                          {demo.description}
                        </div>
                      )}
                    </div>
                    <button
                      type="button"
                      className={`btn btn-sm ${active ? 'btn-primary' : 'btn-gold'}`}
                      style={{ flexShrink: 0 }}
                      onClick={() => void playDemo(demo, key)}
                    >
                      <Volume2 size={14} /> {active ? '播放中...' : '试听'}
                    </button>
                  </div>
                );
              })}
            </div>
          )}

          {block.tip && (
            <div
              style={{
                padding: '12px 14px',
                borderRadius: 12,
                background: 'var(--gold-soft)',
                border: '1px solid var(--gold-border)',
                display: 'flex',
                gap: 10,
                alignItems: 'flex-start',
                fontSize: '0.84rem',
                color: '#634414',
                lineHeight: 1.6,
              }}
            >
              <Lightbulb size={18} style={{ flexShrink: 0, marginTop: 2 }} />
              <span>{block.tip}</span>
            </div>
          )}
        </section>
      ))}

      {/* Key Summary */}
      <section className="editorial-panel" style={{ padding: '16px 18px', background: '#17181C', color: '#FAF8F5' }}>
        <div className="section-eyebrow" style={{ color: '#DFC28C' }}>
          KEY TAKEAWAYS
        </div>
        <h3 style={{ fontSize: '1.05rem', fontWeight: 700, marginTop: 4, marginBottom: 10 }}>本节重点总结</h3>
        <ul style={{ margin: 0, paddingLeft: 18, fontSize: '0.88rem', lineHeight: 1.75, color: '#E8E4DA' }}>
          {lesson.summary.map((s, idx) => (
            <li key={idx}>{s}</li>
          ))}
        </ul>
      </section>

      {/* Interactive Knowledge Check */}
      <section style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
        <div>
          <div className="section-eyebrow">KNOWLEDGE CHECK</div>
          <h3 style={{ fontSize: '1.08rem', fontWeight: 700, marginTop: 2 }}>课后小自测</h3>
        </div>

        {lesson.quiz.map((q, qIdx) => {
          const picked = answers[q.id];
          const answered = picked !== undefined;
          const right = picked === q.correctIndex;
          return (
            <div key={q.id} className="editorial-panel" style={{ padding: 16 }}>
              <div style={{ fontWeight: 600, fontSize: '0.92rem', marginBottom: 10 }}>
                {qIdx + 1}. {q.prompt}
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                {q.options.map((opt, oIdx) => {
                  const isPicked = picked === oIdx;
                  const isCorrectOpt = oIdx === q.correctIndex;
                  let bg = 'var(--bg-subtle)';
                  let border = '1px solid var(--border-hairline)';
                  if (answered) {
                    if (isCorrectOpt) {
                      bg = 'var(--success-soft)';
                      border = '1px solid var(--success)';
                    } else if (isPicked) {
                      bg = 'var(--danger-soft)';
                      border = '1px solid var(--danger)';
                    }
                  }
                  return (
                    <button
                      key={oIdx}
                      type="button"
                      onClick={() => setAnswers((prev) => ({ ...prev, [q.id]: oIdx }))}
                      style={{
                        textAlign: 'left',
                        padding: '11px 13px',
                        borderRadius: 10,
                        background: bg,
                        border,
                        fontSize: '0.86rem',
                        fontWeight: isPicked ? 600 : 400,
                      }}
                    >
                      {opt}
                    </button>
                  );
                })}
              </div>
              {answered && (
                <div
                  style={{
                    marginTop: 10,
                    fontSize: '0.82rem',
                    color: right ? 'var(--success)' : 'var(--danger)',
                    lineHeight: 1.55,
                  }}
                >
                  <strong>{right ? '回答正确：' : '再记一下：'}</strong>
                  {q.explanation}
                </div>
              )}
            </div>
          );
        })}
      </section>

      {/* Complete & Next Chapter Bar */}
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10, paddingTop: 6, paddingBottom: 12 }}>
        <button
          type="button"
          className={`btn ${isCompleted ? 'btn-secondary' : 'btn-gold'}`}
          style={{ flex: 1, minWidth: 160 }}
          onClick={() => markLessonCompleted(lesson.id)}
        >
          <CheckCircle2 size={17} />
          {isCompleted ? '本节已完成' : '标记本节已学完'}
        </button>

        {nextId && (
          <button
            type="button"
            className="btn btn-primary"
            style={{ flex: 1, minWidth: 160 }}
            onClick={() => {
              if (!isCompleted) markLessonCompleted(lesson.id);
              navigate({ tab: 'learn', view: 'lesson', paramId: nextId });
            }}
          >
            <span>下一节课程</span>
            <ArrowRight size={17} />
          </button>
        )}
      </div>
    </article>
  );
};
