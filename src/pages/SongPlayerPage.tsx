import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Info,
  Pause,
  Play,
  Repeat,
  RotateCcw,
} from 'lucide-react';
import { getSongById } from '../data/songsData';
import { midiToNoteName } from '../audio/musicTheory';
import { pianoEngine } from '../audio/pianoEngine';
import { AudioUnlockBanner } from '../components/layout/AudioUnlockBanner';
import { StaffNotation, type StaffRenderItem } from '../components/notation/StaffNotation';
import { PianoKeyboard, type FingerOverlay } from '../components/piano/PianoKeyboard';
import { useApp } from '../context/AppContext';
import type { HandType } from '../types';

interface SongPlayerPageProps {
  songId: string;
}

const SPEED_OPTIONS = [
  { label: '0.5x 极慢', value: 0.5 },
  { label: '0.75x 慢练', value: 0.75 },
  { label: '1.0x 原速', value: 1 },
  { label: '1.15x 流畅', value: 1.15 },
];

export const SongPlayerPage: React.FC<SongPlayerPageProps> = ({ songId }) => {
  const { progress, recordSongProgress, unlockAudio, subscribeMidiNote, showToast } = useApp();
  const song = getSongById(songId);

  const [playMode, setPlayMode] = useState<'demo' | 'wait'>('wait');
  const [handMode, setHandMode] = useState<HandType>(() => (song?.hands === 'right' ? 'right' : 'both'));
  const [segmentId, setSegmentId] = useState<string>('all');
  const [speed, setSpeed] = useState<number>(1);
  const [loop, setLoop] = useState<boolean>(false);
  const [showInfo, setShowInfo] = useState<boolean>(false);

  const [isPlayingDemo, setIsPlayingDemo] = useState<boolean>(false);
  const [currentStepPos, setCurrentStepPos] = useState<number>(0);
  const [demoActiveMidis, setDemoActiveMidis] = useState<number[]>([]);
  const [wrongMidi, setWrongMidi] = useState<number | null>(null);
  const [completedHitMidis, setCompletedHitMidis] = useState<Set<number>>(() => new Set());
  const [waitStats, setWaitStats] = useState({ hits: 0, misses: 0, finished: false });
  const [previewMidis, setPreviewMidis] = useState<number[]>([]);

  const demoTimerRef = useRef<number | null>(null);
  const isPlayingRef = useRef(false);

  // Reset state if song changes
  useEffect(() => {
    setSegmentId('all');
    setHandMode(song?.hands === 'right' ? 'right' : 'both');
    setCurrentStepPos(0);
    setIsPlayingDemo(false);
    isPlayingRef.current = false;
    setCompletedHitMidis(new Set());
    setWaitStats({ hits: 0, misses: 0, finished: false });
    if (demoTimerRef.current) window.clearTimeout(demoTimerRef.current);
  }, [songId, song?.hands]);

  const activeSegment = useMemo(() => {
    if (!song) return null;
    return song.segments.find((s) => s.id === segmentId) ?? song.segments[0];
  }, [song, segmentId]);

  // Filter song steps to active segment and selected hand
  const segmentSteps = useMemo(() => {
    if (!song || !activeSegment) return [];
    return song.steps.filter((st) => {
      if (st.measure < activeSegment.startMeasure || st.measure > activeSegment.endMeasure) {
        return false;
      }
      if (handMode === 'right') return Boolean(st.rightHand?.length);
      if (handMode === 'left') return Boolean(st.leftHand?.length);
      return Boolean(st.rightHand?.length || st.leftHand?.length);
    });
  }, [song, activeSegment, handMode]);

  const currentStep = segmentSteps[currentStepPos] ?? segmentSteps[0];

  // Determine required MIDI notes at currentStep based on handMode
  const getStepRequiredMidis = useCallback(
    (stepIndexInSegment: number) => {
      const st = segmentSteps[stepIndexInSegment];
      if (!st) return { right: [] as number[], left: [] as number[], all: [] as number[] };
      const right =
        handMode === 'right' || handMode === 'both'
          ? (st.rightHand ?? []).filter((n) => !n.isRest).map((n) => n.midi)
          : [];
      const left =
        handMode === 'left' || handMode === 'both'
          ? (st.leftHand ?? []).filter((n) => !n.isRest).map((n) => n.midi)
          : [];
      return { right, left, all: [...right, ...left] };
    },
    [segmentSteps, handMode]
  );

  // Clean up demo playback on unmount
  const stopDemo = useCallback(() => {
    isPlayingRef.current = false;
    setIsPlayingDemo(false);
    setDemoActiveMidis([]);
    if (demoTimerRef.current) {
      window.clearTimeout(demoTimerRef.current);
      demoTimerRef.current = null;
    }
  }, []);

  useEffect(() => {
    return () => stopDemo();
  }, [stopDemo]);

  // Demo Playback Engine — strictly driven by structured MIDI note steps & tempo
  const scheduleDemoFrom = useCallback(
    (pos: number) => {
      if (!song || !isPlayingRef.current) return;
      const st = segmentSteps[pos];
      if (!st) {
        if (loop && segmentSteps.length > 0) {
          setCurrentStepPos(0);
          scheduleDemoFrom(0);
        } else {
          stopDemo();
          recordSongProgress(song.id, 100, false);
          showToast('示范播放完成，切换到“等待跟弹”亲手试试吧！');
        }
        return;
      }

      setCurrentStepPos(pos);
      const effectiveBpm = song.defaultBpm * speed;
      const msPerBeat = 60000 / effectiveBpm;

      const playingNow: number[] = [];
      if ((handMode === 'right' || handMode === 'both') && st.rightHand) {
        st.rightHand.forEach((n) => {
          if (!n.isRest) {
            playingNow.push(n.midi);
            pianoEngine.playNoteForDuration(n.midi, n.durationBeats * msPerBeat * 0.92, 0.85);
          }
        });
      }
      if ((handMode === 'left' || handMode === 'both') && st.leftHand) {
        st.leftHand.forEach((n) => {
          if (!n.isRest) {
            playingNow.push(n.midi);
            pianoEngine.playNoteForDuration(n.midi, n.durationBeats * msPerBeat * 0.94, 0.72);
          }
        });
      }

      setDemoActiveMidis(playingNow);
      const stepWaitMs = Math.max(180, st.durationBeats * msPerBeat);
      demoTimerRef.current = window.setTimeout(() => {
        scheduleDemoFrom(pos + 1);
      }, stepWaitMs);
    },
    [song, segmentSteps, speed, handMode, loop, stopDemo, recordSongProgress, showToast]
  );

  const toggleDemoPlay = async () => {
    await unlockAudio();
    if (isPlayingDemo) {
      stopDemo();
      return;
    }
    setPlayMode('demo');
    isPlayingRef.current = true;
    setIsPlayingDemo(true);
    const startIdx = currentStepPos >= segmentSteps.length - 1 ? 0 : currentStepPos;
    scheduleDemoFrom(startIdx);
  };

  // Wait Mode user key press validation (supports Touch, Mouse, MIDI!)
  const handleUserPlayMidi = useCallback(
    (midi: number) => {
      if (!song || playMode !== 'wait' || isPlayingDemo || waitStats.finished) return;
      const req = getStepRequiredMidis(currentStepPos);
      if (req.all.length === 0) return;

      if (req.all.includes(midi)) {
        const nextHitSet = new Set(completedHitMidis);
        nextHitSet.add(midi);

        const allSatisfied = req.all.every((m) => nextHitSet.has(m));
        if (allSatisfied) {
          const nextHits = waitStats.hits + 1;
          setCompletedHitMidis(new Set());
          if (currentStepPos + 1 >= segmentSteps.length) {
            if (loop) {
              setCurrentStepPos(0);
              setWaitStats({ hits: nextHits, misses: waitStats.misses, finished: false });
              showToast('本段跟弹完成，已自动开启下一遍循环');
            } else {
              const acc = Math.round((nextHits / Math.max(1, nextHits + waitStats.misses)) * 100);
              setWaitStats({ hits: nextHits, misses: waitStats.misses, finished: true });
              recordSongProgress(song.id, acc, segmentId === 'all');
              showToast(`曲目跟弹完成！正确率 ${acc}%`);
            }
          } else {
            setWaitStats((prev) => ({ ...prev, hits: nextHits }));
            setCurrentStepPos((p) => p + 1);
          }
        } else {
          setCompletedHitMidis(nextHitSet);
        }
      } else {
        setWaitStats((prev) => ({ ...prev, misses: prev.misses + 1 }));
        setWrongMidi(midi);
        window.setTimeout(() => setWrongMidi(null), 420);
      }
    },
    [
      song,
      playMode,
      isPlayingDemo,
      waitStats,
      getStepRequiredMidis,
      currentStepPos,
      completedHitMidis,
      segmentSteps.length,
      loop,
      segmentId,
      recordSongProgress,
      showToast,
    ]
  );

  // Connect Web MIDI real digital piano to Song Wait Mode!
  useEffect(() => {
    return subscribeMidiNote((ev) => {
      if (ev.type === 'noteon' && ev.midi !== undefined) {
        pianoEngine.playNoteForDuration(ev.midi, 480, ev.velocity ?? 0.85);
        handleUserPlayMidi(ev.midi);
      }
    });
  }, [subscribeMidiNote, handleUserPlayMidi]);

  // Paginate VexFlow Staff cleanly (2 measures per mobile page, 4 measures on desktop)
  const [isWide, setIsWide] = useState(() => (typeof window !== 'undefined' ? window.innerWidth >= 768 : false));
  useEffect(() => {
    const onResize = () => setIsWide(window.innerWidth >= 768);
    window.addEventListener('resize', onResize);
    return () => window.removeEventListener('resize', onResize);
  }, []);

  const measuresPerPage = isWide ? 4 : 2;
  const activeMeasure = currentStep?.measure ?? activeSegment?.startMeasure ?? 1;
  const pageStartMeasure = useMemo(() => {
    const start = activeSegment?.startMeasure ?? 1;
    const offset = Math.max(0, activeMeasure - start);
    return start + Math.floor(offset / measuresPerPage) * measuresPerPage;
  }, [activeMeasure, activeSegment, measuresPerPage]);

  const pageEndMeasure = Math.min(
    activeSegment?.endMeasure ?? song?.totalMeasures ?? 1,
    pageStartMeasure + measuresPerPage - 1
  );

  // Build VexFlow render items for current visible measure page
  const { trebleItems, bassItems, clefToRender } = useMemo(() => {
    if (!song) return { trebleItems: [] as StaffRenderItem[], bassItems: [] as StaffRenderItem[], clefToRender: 'treble' as const };
    const pageSteps = song.steps.filter(
      (st) => st.measure >= pageStartMeasure && st.measure <= pageEndMeasure
    );

    const tList: StaffRenderItem[] = [];
    const bList: StaffRenderItem[] = [];

    pageSteps.forEach((st) => {
      if (st.rightHand && st.rightHand.length > 0) {
        tList.push({
          stepIndex: st.index,
          midis: st.rightHand.map((n) => n.midi),
          duration: st.rightHand[0].vexDuration,
          isRest: st.rightHand[0].isRest,
          finger: st.rightHand[0].finger,
          hand: 'right',
        });
      }
      if (st.leftHand && st.leftHand.length > 0) {
        bList.push({
          stepIndex: st.index,
          midis: st.leftHand.map((n) => n.midi),
          duration: st.leftHand[0].vexDuration,
          isRest: st.leftHand[0].isRest,
          finger: st.leftHand[0].finger,
          hand: 'left',
        });
      }
    });

    const clef: 'treble' | 'bass' | 'grand' =
      song.hands === 'right' || handMode === 'right'
        ? 'treble'
        : handMode === 'left'
          ? 'bass'
          : 'grand';

    return { trebleItems: tList, bassItems: bList, clefToRender: clef };
  }, [song, pageStartMeasure, pageEndMeasure, handMode]);

  // Compute keyboard highlights & finger overlays synchronized with current VexFlow note!
  const targetData = useMemo(() => {
    if (previewMidis.length > 0) {
      return {
        right: previewMidis.filter((m) => m >= 60),
        left: previewMidis.filter((m) => m < 60),
        fingers: {} as Record<number, FingerOverlay>,
      };
    }
    if (!currentStep) return { right: [] as number[], left: [] as number[], fingers: {} as Record<number, FingerOverlay> };

    const right: number[] = [];
    const left: number[] = [];
    const fingers: Record<number, FingerOverlay> = {};

    if ((handMode === 'right' || handMode === 'both') && currentStep.rightHand) {
      currentStep.rightHand.forEach((n) => {
        if (!n.isRest) {
          right.push(n.midi);
          if (n.finger) fingers[n.midi] = { finger: n.finger, hand: 'right' };
        }
      });
    }
    if ((handMode === 'left' || handMode === 'both') && currentStep.leftHand) {
      currentStep.leftHand.forEach((n) => {
        if (!n.isRest) {
          left.push(n.midi);
          if (n.finger) fingers[n.midi] = { finger: n.finger, hand: 'left' };
        }
      });
    }
    return { right, left, fingers };
  }, [currentStep, handMode, previewMidis]);

  const autoCenterMidi = useMemo(() => {
    const all = [...targetData.right, ...targetData.left];
    if (all.length === 0) return 64;
    return Math.round(all.reduce((a, b) => a + b, 0) / all.length);
  }, [targetData]);

  const jumpToMeasure = (targetMeasure: number) => {
    stopDemo();
    const idx = segmentSteps.findIndex((st) => st.measure >= targetMeasure);
    if (idx !== -1) {
      setCurrentStepPos(idx);
      setCompletedHitMidis(new Set());
      setWaitStats((prev) => ({ ...prev, finished: false }));
    }
  };

  const resetPractice = () => {
    stopDemo();
    setCurrentStepPos(0);
    setCompletedHitMidis(new Set());
    setWaitStats({ hits: 0, misses: 0, finished: false });
  };

  if (!song) {
    return (
      <div style={{ paddingTop: 24, textAlign: 'center', color: 'var(--ink-muted)' }}>
        未找到该曲目，请返回曲目列表重新选择。
      </div>
    );
  }

  const savedSongRecord = progress.songProgress[song.id];
  const progressPct =
    segmentSteps.length > 0 ? Math.round(((currentStepPos + (waitStats.finished ? 1 : 0)) / segmentSteps.length) * 100) : 0;

  return (
    <div style={{ paddingTop: 8, display: 'flex', flexDirection: 'column', gap: 10 }}>
      <AudioUnlockBanner prominent />

      {/* Song Header + Collapsible Intro */}
      <div className="editorial-panel" style={{ padding: '12px 14px' }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 10 }}>
          <div style={{ minWidth: 0 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 6, flexWrap: 'wrap' }}>
              <h1 style={{ fontSize: '1.08rem', fontWeight: 700, fontFamily: 'var(--font-serif)' }}>{song.title}</h1>
              <span className="badge badge-gold">{song.keyLabel}</span>
              <span className="badge badge-neutral">{song.timeSignature}</span>
              {savedSongRecord?.completed && (
                <span className="badge badge-success">
                  <CheckCircle2 size={12} /> 已完成
                </span>
              )}
            </div>
            <div style={{ fontSize: '0.75rem', color: 'var(--ink-muted)', marginTop: 2 }}>
              {song.composer} · 原速 {song.defaultBpm} BPM（当前 {Math.round(song.defaultBpm * speed)} BPM）
            </div>
          </div>

          <button
            type="button"
            className={`icon-btn ${showInfo ? 'active' : ''}`}
            style={{ minHeight: 34, fontSize: '0.76rem' }}
            onClick={() => setShowInfo((v) => !v)}
          >
            <Info size={14} /> 曲目说明
          </button>
        </div>

        {showInfo && (
          <div style={{ marginTop: 10, paddingTop: 10, borderTop: '1px solid var(--border-hairline)', fontSize: '0.82rem', color: 'var(--ink-secondary)', lineHeight: 1.6 }}>
            <p>{song.description}</p>
            <p style={{ marginTop: 6, color: '#7D581F' }}>
              <strong>练习建议：</strong>
              {song.practiceTips}
            </p>
          </div>
        )}
      </div>

      {/* Mode + Transport + Hand + Segment Bar */}
      <div className="editorial-panel" style={{ padding: '10px 12px', display: 'flex', flexDirection: 'column', gap: 9 }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 8 }}>
          <div className="segmented">
            <button
              type="button"
              className={`segmented-btn ${playMode === 'wait' ? 'active' : ''}`}
              onClick={() => {
                stopDemo();
                setPlayMode('wait');
              }}
            >
              等待跟弹
            </button>
            <button
              type="button"
              className={`segmented-btn ${playMode === 'demo' ? 'active' : ''}`}
              onClick={() => setPlayMode('demo')}
            >
              示范播放
            </button>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
            <button
              type="button"
              className={`btn btn-sm ${isPlayingDemo ? 'btn-primary' : 'btn-gold'}`}
              onClick={() => void toggleDemoPlay()}
            >
              {isPlayingDemo ? <Pause size={15} /> : <Play size={15} />}
              {isPlayingDemo ? '暂停示范' : '听示范'}
            </button>
            <button
              type="button"
              className={`icon-btn ${loop ? 'gold-active' : ''}`}
              style={{ minHeight: 36 }}
              onClick={() => setLoop((v) => !v)}
              title="循环练习当前段落"
            >
              <Repeat size={15} />
              <span>循环</span>
            </button>
            <button
              type="button"
              className="icon-btn"
              style={{ minHeight: 36 }}
              onClick={resetPractice}
              aria-label="从头开始"
              title="重头开始"
            >
              <RotateCcw size={15} />
            </button>
          </div>
        </div>

        {/* Hand + Speed + Segment selectors */}
        <div style={{ display: 'flex', alignItems: 'center', flexWrap: 'wrap', gap: 6 }}>
          {song.hands === 'both' && (
            <div style={{ display: 'flex', gap: 4 }}>
              {(['both', 'right', 'left'] as HandType[]).map((h) => (
                <button
                  key={h}
                  type="button"
                  className={`icon-btn ${handMode === h ? 'active' : ''}`}
                  style={{ minHeight: 30, padding: '0 9px', fontSize: '0.74rem' }}
                  onClick={() => {
                    stopDemo();
                    setHandMode(h);
                    setCurrentStepPos(0);
                    setCompletedHitMidis(new Set());
                  }}
                >
                  {h === 'both' ? '双手' : h === 'right' ? '仅右手' : '仅左手'}
                </button>
              ))}
            </div>
          )}

          <div style={{ display: 'flex', gap: 4 }}>
            {SPEED_OPTIONS.map((sp) => (
              <button
                key={sp.value}
                type="button"
                className={`icon-btn ${speed === sp.value ? 'gold-active' : ''}`}
                style={{ minHeight: 30, padding: '0 8px', fontSize: '0.73rem' }}
                onClick={() => setSpeed(sp.value)}
              >
                {sp.label}
              </button>
            ))}
          </div>

          <div style={{ display: 'flex', gap: 4, overflowX: 'auto' }}>
            {song.segments.map((seg) => (
              <button
                key={seg.id}
                type="button"
                className={`icon-btn ${segmentId === seg.id ? 'active' : ''}`}
                style={{ minHeight: 30, padding: '0 9px', fontSize: '0.73rem', flexShrink: 0 }}
                onClick={() => {
                  stopDemo();
                  setSegmentId(seg.id);
                  setCurrentStepPos(0);
                  setCompletedHitMidis(new Set());
                  setWaitStats({ hits: 0, misses: 0, finished: false });
                }}
              >
                {seg.name}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Live Synchronized VexFlow Staff */}
      <div className="editorial-panel" style={{ padding: '10px 12px' }}>
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            marginBottom: 8,
            gap: 8,
            flexWrap: 'wrap',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: '0.78rem' }}>
            <strong>
              第 {pageStartMeasure}–{pageEndMeasure} 小节
            </strong>
            <span style={{ color: 'var(--ink-muted)' }}>|</span>
            <span style={{ color: '#825B1E', fontWeight: 600 }}>● 金色=右手</span>
            {song.hands === 'both' && <span style={{ color: '#2F6396', fontWeight: 600 }}>● 蓝色=左手</span>}
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
            <button
              type="button"
              className="icon-btn"
              style={{ minHeight: 28, padding: '0 8px' }}
              disabled={pageStartMeasure <= (activeSegment?.startMeasure ?? 1)}
              onClick={() => jumpToMeasure(Math.max(activeSegment?.startMeasure ?? 1, pageStartMeasure - measuresPerPage))}
              aria-label="上一组小节"
            >
              <ChevronLeft size={14} />
            </button>
            <button
              type="button"
              className="icon-btn"
              style={{ minHeight: 28, padding: '0 8px' }}
              disabled={pageEndMeasure >= (activeSegment?.endMeasure ?? song.totalMeasures)}
              onClick={() => jumpToMeasure(pageEndMeasure + 1)}
              aria-label="下一组小节"
            >
              <ChevronRight size={14} />
            </button>
          </div>
        </div>

        <StaffNotation
          clef={clefToRender}
          keySignature={song.keySignature}
          timeSignature={pageStartMeasure === 1 ? song.timeSignature : undefined}
          trebleNotes={trebleItems}
          bassNotes={bassItems}
          activeStepIndex={currentStep?.index ?? null}
          completedStepIndex={currentStep?.index ?? -1}
          compact
          onSelectNote={(midis, stepIndex) => {
            void unlockAudio();
            pianoEngine.playChord(midis, 620, 0.84);
            setPreviewMidis(midis);
            window.setTimeout(() => setPreviewMidis([]), 650);
            if (stepIndex !== undefined && !isPlayingDemo) {
              const found = segmentSteps.findIndex((s) => s.index === stepIndex);
              if (found !== -1) setCurrentStepPos(found);
            }
          }}
        />

        {/* Current Note Prompt & Progress Bar */}
        <div style={{ marginTop: 8, display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 8, flexWrap: 'wrap' }}>
          <div style={{ fontSize: '0.8rem', color: 'var(--ink-secondary)' }}>
            {waitStats.finished ? (
              <span style={{ color: 'var(--success)', fontWeight: 700 }}>
                本曲跟弹完成！正确率 {Math.round((waitStats.hits / Math.max(1, waitStats.hits + waitStats.misses)) * 100)}%
              </span>
            ) : playMode === 'wait' ? (
              <>
                请弹奏高亮琴键：
                <strong style={{ color: 'var(--ink-primary)' }}>
                  {[...targetData.left, ...targetData.right].map((m) => midiToNoteName(m)).join(' + ')}
                </strong>
                <span style={{ color: 'var(--ink-muted)', marginLeft: 6 }}>（点谱面音符也可单独试听）</span>
              </>
            ) : (
              <span>示范同步进行中 · 第 {activeMeasure} 小节</span>
            )}
          </div>
          <span className="tabular-nums" style={{ fontSize: '0.76rem', color: 'var(--gold)', fontWeight: 600 }}>
            进度 {progressPct}%
          </span>
        </div>
        <div className="progress-track" style={{ marginTop: 6 }}>
          <div className="progress-fill" style={{ width: `${progressPct}%` }} />
        </div>
      </div>

      {/* Synchronized 88-Key Playable Piano */}
      <div style={{ margin: '0 -16px' }}>
        <PianoKeyboard
          mode={progress.settings.pianoMode}
          showNoteLabels={progress.settings.showNoteLabels}
          showSolfege={progress.settings.showSolfege}
          keyWidthPreset={progress.settings.keyWidth}
          height={188}
          initialCenterMidi={Math.round((song.keyboardRange.startMidi + song.keyboardRange.endMidi) / 2)}
          autoCenterMidi={autoCenterMidi}
          externalActiveMidis={demoActiveMidis}
          targetRightMidis={targetData.right}
          targetLeftMidis={targetData.left}
          fingerMap={targetData.fingers}
          wrongMidi={wrongMidi}
          onNoteOn={handleUserPlayMidi}
        />
      </div>
    </div>
  );
};
