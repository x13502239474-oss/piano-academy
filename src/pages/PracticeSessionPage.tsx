import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { CheckCircle2, Play, RotateCcw, Volume2, XCircle } from 'lucide-react';
import {
  getKeyInfo,
  midiToNoteName,
  SCALE_DEFINITIONS,
} from '../audio/musicTheory';
import { pianoEngine } from '../audio/pianoEngine';
import { metronomeEngine } from '../audio/metronomeEngine';
import { AudioUnlockBanner } from '../components/layout/AudioUnlockBanner';
import { StaffNotation } from '../components/notation/StaffNotation';
import { PianoKeyboard, type FingerOverlay } from '../components/piano/PianoKeyboard';
import { useApp } from '../context/AppContext';
import type { DrillType } from '../types';
import { DRILL_META } from './PracticeHubPage';

interface PracticeSessionPageProps {
  drillType: DrillType;
}

const WHITE_POOL_L1 = [60, 62, 64, 65, 67]; // C4..G4
const WHITE_POOL_L2 = [60, 62, 64, 65, 67, 69, 71, 72]; // C4..C5
const CHROMATIC_POOL_L3 = [60, 61, 62, 63, 64, 65, 66, 67, 68, 69, 70, 71, 72];
const STAFF_POOL_L3 = [48, 50, 52, 53, 55, 57, 59, 60, 62, 64, 65, 67, 69, 71, 72];

interface FingerExercise {
  hand: 'right' | 'left';
  title: string;
  steps: { midi: number; finger: 1 | 2 | 3 | 4 | 5 }[];
}

const FINGER_EXERCISES: Record<1 | 2 | 3, FingerExercise[]> = {
  1: [
    {
      hand: 'right',
      title: '右手基础五指上行（C4–G4）',
      steps: [
        { midi: 60, finger: 1 },
        { midi: 62, finger: 2 },
        { midi: 64, finger: 3 },
        { midi: 65, finger: 4 },
        { midi: 67, finger: 5 },
      ],
    },
    {
      hand: 'right',
      title: '右手五指下行回落（G4–C4）',
      steps: [
        { midi: 67, finger: 5 },
        { midi: 65, finger: 4 },
        { midi: 64, finger: 3 },
        { midi: 62, finger: 2 },
        { midi: 60, finger: 1 },
      ],
    },
  ],
  2: [
    {
      hand: 'left',
      title: '左手基础五指位（C3–G3，注意 5 指在 C3）',
      steps: [
        { midi: 48, finger: 5 },
        { midi: 50, finger: 4 },
        { midi: 52, finger: 3 },
        { midi: 53, finger: 2 },
        { midi: 55, finger: 1 },
      ],
    },
    {
      hand: 'right',
      title: '右手三度跳进（1-3-2-4-3-5-1）',
      steps: [
        { midi: 60, finger: 1 },
        { midi: 64, finger: 3 },
        { midi: 62, finger: 2 },
        { midi: 65, finger: 4 },
        { midi: 64, finger: 3 },
        { midi: 67, finger: 5 },
        { midi: 60, finger: 1 },
      ],
    },
  ],
  3: [
    {
      hand: 'right',
      title: '右手穿指转换（C4→F4 大拇指穿指）',
      steps: [
        { midi: 60, finger: 1 },
        { midi: 62, finger: 2 },
        { midi: 64, finger: 3 },
        { midi: 65, finger: 1 },
        { midi: 67, finger: 2 },
        { midi: 69, finger: 3 },
        { midi: 71, finger: 4 },
        { midi: 72, finger: 5 },
      ],
    },
  ],
};

interface RhythmPattern {
  name: string;
  bpm: number;
  beats: number[]; // beat indices (0..7 across 2 bars of 4/4) that require a tap
  labels: string[];
}

const RHYTHM_PATTERNS: Record<1 | 2 | 3, RhythmPattern> = {
  1: {
    name: '稳定四分音符（每拍击打一次，共 2 小节）',
    bpm: 74,
    beats: [0, 1, 2, 3, 4, 5, 6, 7],
    labels: ['♩ 弹', '♩ 弹', '♩ 弹', '♩ 弹', '♩ 弹', '♩ 弹', '♩ 弹', '♩ 弹'],
  },
  2: {
    name: '四分音符 + 休止呼吸（空出第 3 拍）',
    bpm: 80,
    beats: [0, 1, 3, 4, 5, 7],
    labels: ['♩ 弹', '♩ 弹', '𝄽 休', '♩ 弹', '♩ 弹', '♩ 弹', '𝄽 休', '♩ 弹'],
  },
  3: {
    name: '强拍切分律动（二分与休止混合）',
    bpm: 88,
    beats: [0, 2, 3, 4, 6, 7],
    labels: ['𝅗𝅥 长', '— 延', '♩ 弹', '♩ 弹', '𝅗𝅥 长', '— 延', '♩ 弹', '♩ 弹'],
  },
};

function randomFrom<T>(arr: T[], exclude?: T): T {
  const filtered = exclude !== undefined && arr.length > 1 ? arr.filter((x) => x !== exclude) : arr;
  return filtered[Math.floor(Math.random() * filtered.length)];
}

export const PracticeSessionPage: React.FC<PracticeSessionPageProps> = ({ drillType }) => {
  const { progress, recordPractice, unlockAudio, subscribeMidiNote, goBack } = useApp();
  const meta = DRILL_META.find((d) => d.id === drillType) ?? DRILL_META[0];

  const [difficulty, setDifficulty] = useState<1 | 2 | 3>(1);
  const [phase, setPhase] = useState<'intro' | 'active' | 'summary'>('intro');
  const [roundIdx, setRoundIdx] = useState(0);
  const [totalRounds, setTotalRounds] = useState(8);
  const [correctCount, setCorrectCount] = useState(0);
  const [wrongCount, setWrongCount] = useState(0);
  const [feedback, setFeedback] = useState<{ kind: 'correct' | 'wrong'; text: string } | null>(null);
  const [revealMidi, setRevealMidi] = useState<number | null>(null);
  const [wrongMidi, setWrongMidi] = useState<number | null>(null);

  // Drill-specific state
  const [targetMidi, setTargetMidi] = useState<number>(60);
  const [earChoices, setEarChoices] = useState<number[]>([]);
  const [selectedScaleIdx, setSelectedScaleIdx] = useState(0);
  const [seqStepIdx, setSeqStepIdx] = useState(0);
  const [fingerSetIdx, setFingerSetIdx] = useState(0);

  // Rhythm drill state
  const [rhythmPhase, setRhythmPhase] = useState<'countin' | 'playing' | 'done'>('countin');
  const [rhythmBeat, setRhythmBeat] = useState<number>(-1);
  const [rhythmResults, setRhythmResults] = useState<Record<number, 'hit' | 'early' | 'late' | 'miss'>>({});
  const rhythmStartPerfRef = useRef<number>(0);
  const rhythmHitsRef = useRef<Set<number>>(new Set());
  const rhythmTimersRef = useRef<number[]>([]);

  const sessionStartRef = useRef<number>(Date.now());
  const waitingAdvanceRef = useRef(false);

  const currentScale = SCALE_DEFINITIONS[selectedScaleIdx] ?? SCALE_DEFINITIONS[0];
  const scaleSequence = useMemo(() => {
    if (difficulty === 3) {
      return [...currentScale.notes, ...currentScale.notes.slice(0, -1).reverse()];
    }
    return currentScale.notes;
  }, [currentScale, difficulty]);

  const currentFingerExercise = useMemo(() => {
    const list = FINGER_EXERCISES[difficulty];
    return list[fingerSetIdx % list.length];
  }, [difficulty, fingerSetIdx]);

  const currentRhythmPattern = RHYTHM_PATTERNS[difficulty];

  const clearRhythmTimers = useCallback(() => {
    rhythmTimersRef.current.forEach((t) => window.clearTimeout(t));
    rhythmTimersRef.current = [];
    metronomeEngine.stop();
  }, []);

  useEffect(() => {
    return () => clearRhythmTimers();
  }, [clearRhythmTimers]);

  const finishSession = useCallback(
    (finalCorrect: number, finalTotal: number) => {
      clearRhythmTimers();
      const safeTotal = Math.max(1, finalTotal);
      const accuracy = Math.round((finalCorrect / safeTotal) * 100);
      const durationSec = Math.max(5, Math.round((Date.now() - sessionStartRef.current) / 1000));
      recordPractice({
        drillType,
        difficulty,
        correct: finalCorrect,
        total: safeTotal,
        accuracy,
        durationSec,
      });
      setPhase('summary');
    },
    [clearRhythmTimers, drillType, difficulty, recordPractice]
  );

  const setupNextNoteQuestion = useCallback(
    (prevMidi?: number) => {
      const pool =
        drillType === 'staff-reading'
          ? difficulty === 1
            ? WHITE_POOL_L1
            : difficulty === 2
              ? WHITE_POOL_L2
              : STAFF_POOL_L3
          : difficulty === 1
            ? WHITE_POOL_L1
            : difficulty === 2
              ? WHITE_POOL_L2
              : CHROMATIC_POOL_L3;

      const next = randomFrom(pool, prevMidi);
      setTargetMidi(next);
      setRevealMidi(null);
      setWrongMidi(null);
      setFeedback(null);
      waitingAdvanceRef.current = false;

      if (drillType === 'ear-training') {
        const optionCount = difficulty === 1 ? 4 : difficulty === 2 ? 5 : 6;
        const choices = new Set<number>([next]);
        while (choices.size < Math.min(optionCount, pool.length)) {
          choices.add(randomFrom(pool));
        }
        setEarChoices(Array.from(choices).sort((a, b) => a - b));
        window.setTimeout(() => {
          pianoEngine.playNoteForDuration(next, 900, 0.84);
        }, 220);
      }
    },
    [drillType, difficulty]
  );

  const startRhythmDrill = useCallback(async () => {
    await unlockAudio();
    clearRhythmTimers();
    const pattern = RHYTHM_PATTERNS[difficulty];
    const beatMs = 60000 / pattern.bpm;

    setRhythmPhase('countin');
    setRhythmBeat(-1);
    setRhythmResults({});
    rhythmHitsRef.current = new Set();
    setCorrectCount(0);
    setWrongCount(0);
    setTotalRounds(pattern.beats.length);

    metronomeEngine.setBpm(pattern.bpm);
    metronomeEngine.setTimeSignature('4/4');
    metronomeEngine.setAccent(true);
    await metronomeEngine.start();

    // Schedule 4 count-in beats + 8 practice beats cleanly
    const countInMs = beatMs * 4;
    for (let i = 0; i < 4; i++) {
      const t = window.setTimeout(() => {
        setRhythmPhase('countin');
        setRhythmBeat(i);
      }, i * beatMs);
      rhythmTimersRef.current.push(t);
    }

    const startPlayTimer = window.setTimeout(() => {
      setRhythmPhase('playing');
      rhythmStartPerfRef.current = performance.now();
    }, countInMs);
    rhythmTimersRef.current.push(startPlayTimer);

    for (let b = 0; b < 8; b++) {
      const t = window.setTimeout(() => {
        setRhythmBeat(b);
      }, countInMs + b * beatMs);
      rhythmTimersRef.current.push(t);
    }

    const finishTimer = window.setTimeout(() => {
      metronomeEngine.stop();
      setRhythmPhase('done');
      const hits = rhythmHitsRef.current.size;
      setCorrectCount(hits);
      setWrongCount(pattern.beats.length - hits);
      finishSession(hits, pattern.beats.length);
    }, countInMs + 8.6 * beatMs);
    rhythmTimersRef.current.push(finishTimer);
  }, [clearRhythmTimers, difficulty, finishSession, unlockAudio]);

  const startSession = async () => {
    await unlockAudio();
    sessionStartRef.current = Date.now();
    setCorrectCount(0);
    setWrongCount(0);
    setRoundIdx(0);
    setSeqStepIdx(0);
    setFeedback(null);
    setRevealMidi(null);
    setWrongMidi(null);
    setPhase('active');

    if (drillType === 'rhythm') {
      void startRhythmDrill();
      return;
    }

    if (drillType === 'scales') {
      setTotalRounds(scaleSequence.length);
      return;
    }

    if (drillType === 'fingering') {
      setTotalRounds(currentFingerExercise.steps.length);
      return;
    }

    setTotalRounds(8);
    setupNextNoteQuestion();
  };

  // Answer handler for keyboard/choice drills
  const handleNoteInput = useCallback(
    (midi: number) => {
      if (phase !== 'active' || waitingAdvanceRef.current) return;

      if (drillType === 'find-key' || drillType === 'ear-training' || drillType === 'staff-reading') {
        const isCorrect =
          drillType === 'ear-training' ? midi % 12 === targetMidi % 12 : midi === targetMidi;

        if (isCorrect) {
          waitingAdvanceRef.current = true;
          const nextCorrect = correctCount + 1;
          setCorrectCount(nextCorrect);
          setRevealMidi(targetMidi);
          setFeedback({ kind: 'correct', text: `回答正确！正是 ${midiToNoteName(targetMidi)}` });

          window.setTimeout(() => {
            if (roundIdx + 1 >= totalRounds) {
              finishSession(nextCorrect, totalRounds);
            } else {
              setRoundIdx((r) => r + 1);
              setupNextNoteQuestion(targetMidi);
            }
          }, 720);
        } else {
          setWrongCount((w) => w + 1);
          setWrongMidi(midi);
          setRevealMidi(targetMidi);
          setFeedback({
            kind: 'wrong',
            text: `你按了 ${midiToNoteName(midi)}，正确答案已高亮：${midiToNoteName(targetMidi)}`,
          });
          window.setTimeout(() => setWrongMidi(null), 500);
        }
        return;
      }

      if (drillType === 'fingering') {
        const expected = currentFingerExercise.steps[seqStepIdx];
        if (!expected) return;
        if (midi === expected.midi) {
          const nextCorrect = correctCount + 1;
          setCorrectCount(nextCorrect);
          setFeedback({
            kind: 'correct',
            text: `完美！${expected.finger} 指 → ${midiToNoteName(expected.midi)}`,
          });
          if (seqStepIdx + 1 >= currentFingerExercise.steps.length) {
            waitingAdvanceRef.current = true;
            window.setTimeout(() => {
              finishSession(nextCorrect, currentFingerExercise.steps.length + wrongCount);
            }, 600);
          } else {
            setSeqStepIdx((s) => s + 1);
          }
        } else {
          setWrongCount((w) => w + 1);
          setWrongMidi(midi);
          setFeedback({
            kind: 'wrong',
            text: `请按下高亮琴键 ${midiToNoteName(expected.midi)}（${expected.finger} 指）`,
          });
          window.setTimeout(() => setWrongMidi(null), 450);
        }
        return;
      }

      if (drillType === 'scales') {
        const expectedMidi = scaleSequence[seqStepIdx];
        if (expectedMidi === undefined) return;
        if (midi === expectedMidi) {
          const nextCorrect = correctCount + 1;
          setCorrectCount(nextCorrect);
          setFeedback({ kind: 'correct', text: `准确！已弹至 ${midiToNoteName(expectedMidi)}` });
          if (seqStepIdx + 1 >= scaleSequence.length) {
            waitingAdvanceRef.current = true;
            window.setTimeout(() => {
              finishSession(nextCorrect, scaleSequence.length + wrongCount);
            }, 620);
          } else {
            setSeqStepIdx((s) => s + 1);
          }
        } else {
          setWrongCount((w) => w + 1);
          setWrongMidi(midi);
          setFeedback({
            kind: 'wrong',
            text: `顺序提示：下一个音是 ${midiToNoteName(expectedMidi)}，已为你标出位置`,
          });
          window.setTimeout(() => setWrongMidi(null), 450);
        }
      }
    },
    [
      phase,
      drillType,
      targetMidi,
      correctCount,
      wrongCount,
      roundIdx,
      totalRounds,
      seqStepIdx,
      currentFingerExercise,
      scaleSequence,
      finishSession,
      setupNextNoteQuestion,
    ]
  );

  // Rhythm tap handler
  const handleRhythmTap = useCallback(() => {
    if (phase !== 'active' || drillType !== 'rhythm' || rhythmPhase !== 'playing') return;
    pianoEngine.playNoteForDuration(60, 180, 0.85);
    const pattern = RHYTHM_PATTERNS[difficulty];
    const beatMs = 60000 / pattern.bpm;
    const elapsed = performance.now() - rhythmStartPerfRef.current;

    let closestBeat = -1;
    let bestDelta = Infinity;
    for (const b of pattern.beats) {
      const delta = elapsed - b * beatMs;
      if (Math.abs(delta) < Math.abs(bestDelta)) {
        bestDelta = delta;
        closestBeat = b;
      }
    }

    const tolerance = beatMs * 0.34;
    if (closestBeat !== -1 && Math.abs(bestDelta) <= tolerance && !rhythmHitsRef.current.has(closestBeat)) {
      rhythmHitsRef.current.add(closestBeat);
      const status = Math.abs(bestDelta) <= beatMs * 0.14 ? 'hit' : bestDelta < 0 ? 'early' : 'late';
      setRhythmResults((prev) => ({ ...prev, [closestBeat]: status }));
      setFeedback({
        kind: 'correct',
        text:
          status === 'hit'
            ? `非常精准！（误差 ${Math.round(bestDelta)}ms）`
            : status === 'early'
              ? `命中拍点（略抢拍 ${Math.abs(Math.round(bestDelta))}ms）`
              : `命中拍点（略慢 ${Math.round(bestDelta)}ms）`,
      });
    } else {
      setFeedback({ kind: 'wrong', text: '不在目标节奏点上，请听稳节拍器再击打' });
    }
  }, [phase, drillType, rhythmPhase, difficulty]);

  // Spacebar support for Rhythm drill
  useEffect(() => {
    if (drillType !== 'rhythm' || phase !== 'active') return;
    const onKey = (e: KeyboardEvent) => {
      if (e.code === 'Space') {
        e.preventDefault();
        handleRhythmTap();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [drillType, phase, handleRhythmTap]);

  // MIDI keyboard support inside all interactive drills!
  useEffect(() => {
    if (phase !== 'active') return;
    return subscribeMidiNote((ev) => {
      if (ev.type === 'noteon' && ev.midi !== undefined) {
        pianoEngine.playNoteForDuration(ev.midi, 400, ev.velocity ?? 0.85);
        if (drillType === 'rhythm') handleRhythmTap();
        else handleNoteInput(ev.midi);
      }
    });
  }, [phase, drillType, subscribeMidiNote, handleNoteInput, handleRhythmTap]);

  // Compute keyboard highlight props
  const targetRightMidis = useMemo(() => {
    if (phase !== 'active') return [];
    if (drillType === 'fingering' && currentFingerExercise.hand === 'right') {
      const s = currentFingerExercise.steps[seqStepIdx];
      return s ? [s.midi] : [];
    }
    if (drillType === 'scales') {
      const m = scaleSequence[seqStepIdx];
      return m !== undefined ? [m] : [];
    }
    if (revealMidi !== null) return [revealMidi];
    return [];
  }, [phase, drillType, currentFingerExercise, seqStepIdx, scaleSequence, revealMidi]);

  const targetLeftMidis = useMemo(() => {
    if (phase !== 'active') return [];
    if (drillType === 'fingering' && currentFingerExercise.hand === 'left') {
      const s = currentFingerExercise.steps[seqStepIdx];
      return s ? [s.midi] : [];
    }
    return [];
  }, [phase, drillType, currentFingerExercise, seqStepIdx]);

  const fingerMap = useMemo<Record<number, FingerOverlay>>(() => {
    if (phase !== 'active') return {};
    if (drillType === 'fingering') {
      const s = currentFingerExercise.steps[seqStepIdx];
      if (!s) return {};
      return { [s.midi]: { finger: s.finger, hand: currentFingerExercise.hand } };
    }
    if (drillType === 'scales') {
      const m = scaleSequence[seqStepIdx];
      const f = currentScale.rightFingers[seqStepIdx % currentScale.rightFingers.length];
      if (m === undefined || !f) return {};
      return { [m]: { finger: f, hand: 'right' } };
    }
    return {};
  }, [phase, drillType, currentFingerExercise, seqStepIdx, scaleSequence, currentScale]);

  const activeCenterMidi = useMemo(() => {
    if (drillType === 'fingering' && currentFingerExercise.hand === 'left') return 52;
    if (drillType === 'scales') return scaleSequence[seqStepIdx] ?? 64;
    if (drillType === 'staff-reading' && targetMidi < 58) return 53;
    return 64;
  }, [drillType, currentFingerExercise, scaleSequence, seqStepIdx, targetMidi]);

  const targetKeyInfo = getKeyInfo(targetMidi);

  return (
    <div style={{ paddingTop: 10 }}>
      <AudioUnlockBanner prominent />

      {/* INTRO PHASE */}
      {phase === 'intro' && (
        <div className="editorial-panel" style={{ padding: 20 }}>
          <span className="badge badge-gold">{meta.badge}</span>
          <h2 className="section-heading" style={{ marginTop: 8 }}>
            {meta.title}
          </h2>
          <p style={{ marginTop: 8, fontSize: '0.9rem', color: 'var(--ink-secondary)', lineHeight: 1.65 }}>
            {meta.instructions}
          </p>

          {/* Scale selector if Scales drill */}
          {drillType === 'scales' && (
            <div style={{ marginTop: 16 }}>
              <div style={{ fontSize: '0.82rem', fontWeight: 600, marginBottom: 8 }}>选择练习音阶</div>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
                {SCALE_DEFINITIONS.map((sc, idx) => (
                  <button
                    key={sc.id}
                    type="button"
                    className={`icon-btn ${selectedScaleIdx === idx ? 'active' : ''}`}
                    onClick={() => setSelectedScaleIdx(idx)}
                  >
                    {sc.name}
                  </button>
                ))}
              </div>
              <p style={{ marginTop: 8, fontSize: '0.8rem', color: 'var(--ink-muted)' }}>
                {currentScale.description}
              </p>
            </div>
          )}

          {/* Difficulty Selector */}
          <div style={{ marginTop: 18 }}>
            <div style={{ fontSize: '0.82rem', fontWeight: 600, marginBottom: 8 }}>选择难度等级</div>
            <div className="segmented">
              {([1, 2, 3] as const).map((lvl) => (
                <button
                  key={lvl}
                  type="button"
                  className={`segmented-btn ${difficulty === lvl ? 'active' : ''}`}
                  onClick={() => setDifficulty(lvl)}
                >
                  {lvl === 1 ? 'Lv.1 入门' : lvl === 2 ? 'Lv.2 初级' : 'Lv.3 进阶'}
                </button>
              ))}
            </div>
            <div style={{ fontSize: '0.78rem', color: 'var(--ink-muted)', marginTop: 6 }}>
              {drillType === 'find-key' &&
                (difficulty === 1
                  ? '范围：C4–G4 常用五白键'
                  : difficulty === 2
                    ? '范围：中央八度 C4–C5 全白键'
                    : '范围：中央八度含黑键升降音（C4–C5）')}
              {drillType === 'ear-training' &&
                (difficulty === 1
                  ? '4 选 1，C4–G4 稳定白键音高'
                  : difficulty === 2
                    ? '5 选 1，完整中央八度白键'
                    : '6 选 1，含黑键半音辨识')}
              {drillType === 'staff-reading' &&
                (difficulty === 1
                  ? '高音谱表 C4–G4 零基础五音'
                  : difficulty === 2
                    ? '高音谱表完整 C4–C5 八度'
                    : '高音 + 低音谱表 C3–C5 综合识谱')}
              {drillType === 'fingering' &&
                (difficulty === 1
                  ? '右手标准 C4–G4 五指级进'
                  : difficulty === 2
                    ? '加入左手 C3–G3 倒序编号与三度跳进'
                    : '右手大拇指穿指跨越完整八度')}
              {drillType === 'scales' &&
                (difficulty === 1
                  ? '单八度上行弹奏 + 琴键指法高亮提示'
                  : difficulty === 2
                    ? '单八度上行弹奏（强化手位记忆）'
                    : '完整上行 + 下行往返弹奏')}
              {drillType === 'rhythm' && currentRhythmPattern.name}
            </div>
          </div>

          <div style={{ marginTop: 22, display: 'flex', gap: 10 }}>
            <button type="button" className="btn btn-gold" style={{ flex: 1 }} onClick={() => void startSession()}>
              <Play size={17} /> 开始互动练习
            </button>
          </div>
        </div>
      )}

      {/* ACTIVE PHASE */}
      {phase === 'active' && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
          {/* Progress header */}
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 10 }}>
            <span className="badge badge-neutral">
              {drillType === 'rhythm'
                ? `BPM ${currentRhythmPattern.bpm} · 4/4拍`
                : `进度 ${Math.min(
                    drillType === 'scales' || drillType === 'fingering' ? seqStepIdx + 1 : roundIdx + 1,
                    totalRounds
                  )} / ${totalRounds}`}
            </span>
            <div style={{ display: 'flex', alignItems: 'center', gap: 10, fontSize: '0.82rem' }}>
              <span style={{ color: 'var(--success)', fontWeight: 600 }}>正确 {correctCount}</span>
              <span style={{ color: 'var(--danger)', fontWeight: 600 }}>失误 {wrongCount}</span>
              <button
                type="button"
                className="icon-btn"
                style={{ minHeight: 30, fontSize: '0.75rem' }}
                onClick={() => {
                  clearRhythmTimers();
                  setPhase('intro');
                }}
              >
                重选难度
              </button>
            </div>
          </div>

          {/* Drill-specific Prompt Canvas */}
          <div className="editorial-panel" style={{ padding: 16 }}>
            {/* 1. FIND KEY */}
            {drillType === 'find-key' && (
              <div style={{ textAlign: 'center', padding: '6px 0' }}>
                <div style={{ fontSize: '0.8rem', color: 'var(--ink-muted)' }}>请在下方钢琴上找到并按下</div>
                <div
                  className="tabular-nums"
                  style={{ fontSize: '2.2rem', fontWeight: 700, fontFamily: 'var(--font-serif)', margin: '6px 0' }}
                >
                  {targetKeyInfo?.name}
                  <span style={{ fontSize: '1.05rem', color: 'var(--gold)', marginLeft: 10 }}>
                    ({targetKeyInfo?.solfege})
                  </span>
                </div>
                {targetKeyInfo?.flatName && (
                  <div style={{ fontSize: '0.78rem', color: 'var(--ink-secondary)' }}>
                    等音记法：{targetKeyInfo.flatName}（黑键）
                  </div>
                )}
              </div>
            )}

            {/* 2. EAR TRAINING */}
            {drillType === 'ear-training' && (
              <div style={{ textAlign: 'center' }}>
                <div style={{ fontSize: '0.82rem', color: 'var(--ink-secondary)', marginBottom: 12 }}>
                  仔细聆听刚才弹出的钢琴音，选出正确音名（或直接按下方琴键作答）
                </div>
                <div style={{ display: 'flex', justifyContent: 'center', gap: 10, marginBottom: 14, flexWrap: 'wrap' }}>
                  <button
                    type="button"
                    className="btn btn-gold btn-sm"
                    onClick={() => pianoEngine.playNoteForDuration(targetMidi, 950, 0.86)}
                  >
                    <Volume2 size={15} /> 重听目标音
                  </button>
                  <button
                    type="button"
                    className="btn btn-secondary btn-sm"
                    onClick={() => pianoEngine.playNoteForDuration(60, 800, 0.78)}
                  >
                    听参考音 C4 (Do)
                  </button>
                </div>
                <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'center', gap: 8 }}>
                  {earChoices.map((m) => {
                    const info = getKeyInfo(m);
                    return (
                      <button
                        key={m}
                        type="button"
                        className="btn btn-secondary btn-sm"
                        style={{ minWidth: 68 }}
                        onClick={() => {
                          pianoEngine.playNoteForDuration(m, 450, 0.8);
                          handleNoteInput(m);
                        }}
                      >
                        {info?.name} ({info?.solfege})
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            {/* 3. STAFF READING */}
            {drillType === 'staff-reading' && (
              <div>
                <div style={{ fontSize: '0.82rem', color: 'var(--ink-secondary)', marginBottom: 10, textAlign: 'center' }}>
                  识别五线谱上的音符，在下方钢琴按下对应琴键
                </div>
                <StaffNotation
                  clef={targetMidi < 60 ? 'bass' : 'treble'}
                  trebleNotes={targetMidi >= 60 ? [{ midis: [targetMidi], duration: 'w' }] : []}
                  bassNotes={targetMidi < 60 ? [{ midis: [targetMidi], duration: 'w' }] : []}
                  compact
                />
              </div>
            )}

            {/* 4. FINGERING */}
            {drillType === 'fingering' && (
              <div>
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 10 }}>
                  <strong style={{ fontSize: '0.94rem' }}>{currentFingerExercise.title}</strong>
                  <span className={`badge ${currentFingerExercise.hand === 'right' ? 'badge-rh' : 'badge-lh'}`}>
                    {currentFingerExercise.hand === 'right' ? '右手 RH' : '左手 LH'}
                  </span>
                </div>
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
                  {currentFingerExercise.steps.map((st, idx) => {
                    const done = idx < seqStepIdx;
                    const active = idx === seqStepIdx;
                    return (
                      <div
                        key={idx}
                        style={{
                          padding: '6px 10px',
                          borderRadius: 10,
                          border: active ? '2px solid var(--gold)' : '1px solid var(--border-hairline)',
                          background: done ? 'var(--success-soft)' : active ? 'var(--gold-soft)' : 'var(--bg-subtle)',
                          textAlign: 'center',
                          minWidth: 52,
                        }}
                      >
                        <div style={{ fontSize: '0.7rem', color: 'var(--ink-muted)' }}>{st.finger} 指</div>
                        <div style={{ fontWeight: 700, fontSize: '0.88rem' }}>{midiToNoteName(st.midi)}</div>
                      </div>
                    );
                  })}
                </div>
                {FINGER_EXERCISES[difficulty].length > 1 && (
                  <button
                    type="button"
                    className="btn btn-ghost btn-sm"
                    style={{ marginTop: 8 }}
                    onClick={() => {
                      setFingerSetIdx((v) => v + 1);
                      setSeqStepIdx(0);
                    }}
                  >
                    切换另一组指法组合
                  </button>
                )}
              </div>
            )}

            {/* 5. SCALES */}
            {drillType === 'scales' && (
              <div>
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 10, flexWrap: 'wrap', gap: 8 }}>
                  <div>
                    <strong style={{ fontSize: '0.96rem' }}>{currentScale.name}</strong>
                    <span className="badge badge-neutral" style={{ marginLeft: 8 }}>{currentScale.keyLabel}</span>
                  </div>
                  <button
                    type="button"
                    className="btn btn-secondary btn-sm"
                    onClick={() => pianoEngine.playSequence(scaleSequence, 320, 290)}
                  >
                    <Volume2 size={14} /> 听一遍示范
                  </button>
                </div>
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
                  {scaleSequence.map((m, idx) => {
                    const done = idx < seqStepIdx;
                    const active = idx === seqStepIdx;
                    return (
                      <div
                        key={idx}
                        style={{
                          padding: '5px 9px',
                          borderRadius: 8,
                          border: active ? '2px solid var(--gold)' : '1px solid var(--border-hairline)',
                          background: done ? 'var(--success-soft)' : active ? 'var(--gold-soft)' : 'var(--bg-subtle)',
                          fontSize: '0.82rem',
                          fontWeight: active ? 700 : 500,
                        }}
                      >
                        {midiToNoteName(m)}
                      </div>
                    );
                  })}
                </div>
              </div>
            )}

            {/* 6. RHYTHM */}
            {drillType === 'rhythm' && (
              <div style={{ textAlign: 'center' }}>
                <div style={{ fontSize: '0.86rem', fontWeight: 600, marginBottom: 12 }}>
                  {rhythmPhase === 'countin'
                    ? `预备拍：跟着节拍器准备（第 ${Math.max(1, rhythmBeat + 1)} / 4 拍）`
                    : '正式开始！在亮起“弹/长”的拍点敲击下方拍垫'}
                </div>

                {/* 8-beat visual bar */}
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 8, marginBottom: 16 }}>
                  {currentRhythmPattern.labels.map((lbl, idx) => {
                    const isTarget = currentRhythmPattern.beats.includes(idx);
                    const isCurrent = rhythmPhase === 'playing' && rhythmBeat === idx;
                    const res = rhythmResults[idx];
                    return (
                      <div
                        key={idx}
                        style={{
                          padding: '10px 6px',
                          borderRadius: 10,
                          border: isCurrent ? '2px solid var(--gold)' : '1px solid var(--border-hairline)',
                          background:
                            res === 'hit'
                              ? 'var(--success-soft)'
                              : res === 'early' || res === 'late'
                                ? 'var(--gold-soft)'
                                : isCurrent
                                  ? '#141518'
                                  : isTarget
                                    ? '#FFFFFF'
                                    : 'var(--bg-subtle)',
                          color: isCurrent && !res ? '#FAF8F5' : 'var(--ink-primary)',
                        }}
                      >
                        <div style={{ fontSize: '0.68rem', opacity: 0.7 }}>
                          第 {Math.floor(idx / 4) + 1} 小节 · 拍 {(idx % 4) + 1}
                        </div>
                        <div style={{ fontWeight: 700, fontSize: '0.88rem', marginTop: 2 }}>{lbl}</div>
                      </div>
                    );
                  })}
                </div>

                <button
                  type="button"
                  onPointerDown={(e) => {
                    e.preventDefault();
                    handleRhythmTap();
                  }}
                  className="btn btn-gold"
                  style={{
                    width: '100%',
                    minHeight: 88,
                    fontSize: '1.15rem',
                    borderRadius: 16,
                  }}
                >
                  {rhythmPhase === 'countin' ? '听预备拍，准备击打...' : '点此打拍（或按空格键）'}
                </button>
              </div>
            )}

            {/* Instant Feedback Line */}
            {feedback && (
              <div
                style={{
                  marginTop: 12,
                  padding: '9px 12px',
                  borderRadius: 10,
                  background: feedback.kind === 'correct' ? 'var(--success-soft)' : 'var(--danger-soft)',
                  color: feedback.kind === 'correct' ? 'var(--success)' : 'var(--danger)',
                  fontSize: '0.84rem',
                  fontWeight: 600,
                  display: 'flex',
                  alignItems: 'center',
                  gap: 8,
                }}
              >
                {feedback.kind === 'correct' ? <CheckCircle2 size={16} /> : <XCircle size={16} />}
                <span>{feedback.text}</span>
              </div>
            )}
          </div>

          {/* Interactive Virtual Piano for all keyboard-based drills */}
          {drillType !== 'rhythm' && (
            <div style={{ margin: '0 -16px' }}>
              <PianoKeyboard
                mode={progress.settings.pianoMode}
                showNoteLabels={drillType === 'find-key' ? difficulty === 1 : true}
                showSolfege={false}
                keyWidthPreset={progress.settings.keyWidth}
                height={186}
                initialCenterMidi={activeCenterMidi}
                autoCenterMidi={activeCenterMidi}
                targetRightMidis={targetRightMidis}
                targetLeftMidis={targetLeftMidis}
                fingerMap={fingerMap}
                wrongMidi={wrongMidi}
                onNoteOn={handleNoteInput}
              />
            </div>
          )}
        </div>
      )}

      {/* SUMMARY PHASE */}
      {phase === 'summary' && (
        <div className="editorial-panel" style={{ padding: 24, textAlign: 'center' }}>
          <div className="section-eyebrow">PRACTICE COMPLETE</div>
          <h2 className="section-heading" style={{ marginTop: 6 }}>
            {meta.title} · 练习完成
          </h2>
          <div
            className="tabular-nums"
            style={{
              fontSize: '2.8rem',
              fontWeight: 700,
              color: 'var(--gold)',
              margin: '14px 0 6px',
            }}
          >
            {Math.round((correctCount / Math.max(1, drillType === 'rhythm' ? totalRounds : correctCount + wrongCount)) * 100)}%
          </div>
          <div style={{ fontSize: '0.88rem', color: 'var(--ink-secondary)' }}>
            本次准确 {correctCount} 次 · 失误 {wrongCount} 次 · 成绩已自动存入本地学习记录
          </div>

          <div style={{ display: 'flex', gap: 10, justifyContent: 'center', marginTop: 22, flexWrap: 'wrap' }}>
            <button type="button" className="btn btn-gold" onClick={() => void startSession()}>
              <RotateCcw size={16} /> 再练一次
            </button>
            <button type="button" className="btn btn-secondary" onClick={() => setPhase('intro')}>
              调整难度
            </button>
            <button type="button" className="btn btn-ghost" onClick={goBack}>
              返回练习列表
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
