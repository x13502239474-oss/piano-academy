import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { ALL_88_KEYS, formatRangeLabel, getKeyInfo, WHITE_KEYS_COUNT } from '../../audio/musicTheory';
import { pianoEngine } from '../../audio/pianoEngine';
import type { KeyWidthPreset, PianoVisualMode } from '../../types';
import { PianoMinimap } from './PianoMinimap';
import './piano.css';

export interface FingerOverlay {
  finger: number;
  hand: 'right' | 'left';
}

interface PianoKeyboardProps {
  mode: PianoVisualMode;
  showNoteLabels: boolean;
  showSolfege?: boolean;
  keyWidthPreset: KeyWidthPreset;
  overviewMode?: boolean;
  height?: number;
  initialCenterMidi?: number;
  autoCenterMidi?: number | null;
  externalActiveMidis?: number[];
  targetRightMidis?: number[];
  targetLeftMidis?: number[];
  fingerMap?: Record<number, FingerOverlay>;
  wrongMidi?: number | null;
  showMinimap?: boolean;
  showPanRail?: boolean;
  onNoteOn?: (midi: number) => void;
  onNoteOff?: (midi: number) => void;
  onVisibleRangeChange?: (rangeText: string, startMidi: number, endMidi: number) => void;
  jumpToMidiRequest?: { midi: number; nonce: number } | null;
}

const WHITE_KEYS = ALL_88_KEYS.filter((k) => !k.isBlack);
const BLACK_KEYS = ALL_88_KEYS.filter((k) => k.isBlack);

function getBlackKeyOffsetRatio(letter: string): number {
  switch (letter) {
    case 'C':
      return 0.62;
    case 'D':
      return 0.72;
    case 'F':
      return 0.59;
    case 'G':
      return 0.67;
    case 'A':
    default:
      return 0.73;
  }
}

export const PianoKeyboard: React.FC<PianoKeyboardProps> = ({
  mode,
  showNoteLabels,
  showSolfege = false,
  keyWidthPreset,
  overviewMode = false,
  height = 200,
  initialCenterMidi = 64, // E4 -> frames C4..C5 nicely
  autoCenterMidi = null,
  externalActiveMidis = [],
  targetRightMidis = [],
  targetLeftMidis = [],
  fingerMap = {},
  wrongMidi = null,
  showMinimap = true,
  showPanRail = true,
  onNoteOn,
  onNoteOff,
  onVisibleRangeChange,
  jumpToMidiRequest,
}) => {
  const scrollRef = useRef<HTMLDivElement | null>(null);
  const pointerToMidi = useRef<Map<number, number>>(new Map());
  const midiRefCount = useRef<Map<number, number>>(new Map());

  const [containerWidth, setContainerWidth] = useState(375);
  const [pressedMidis, setPressedMidis] = useState<Set<number>>(() => new Set());
  const [scrollRatio, setScrollRatio] = useState(0.45);
  const [rangeText, setRangeText] = useState('C4 – C5');

  const initializedScroll = useRef(false);

  // Compute responsive ergonomic white key width
  const whiteKeyWidth = useMemo(() => {
    if (overviewMode) {
      return Math.max(8, containerWidth / WHITE_KEYS_COUNT);
    }
    const isDesktop = containerWidth >= 768;
    const visibleWhiteKeys = isDesktop
      ? keyWidthPreset === 'wide'
        ? 14
        : keyWidthPreset === 'compact'
          ? 21
          : 16
      : keyWidthPreset === 'wide'
        ? 7
        : keyWidthPreset === 'compact'
          ? 10
          : 8;

    return Math.max(32, Math.min(64, Math.floor(containerWidth / visibleWhiteKeys)));
  }, [containerWidth, keyWidthPreset, overviewMode]);

  const totalWidth = overviewMode ? Math.max(containerWidth, WHITE_KEYS_COUNT * whiteKeyWidth) : WHITE_KEYS_COUNT * whiteKeyWidth;
  const blackKeyWidth = overviewMode ? Math.max(5, whiteKeyWidth * 0.66) : Math.round(whiteKeyWidth * 0.62);
  const blackKeyHeight = Math.round(height * 0.62);
  const viewportFraction = Math.min(1, containerWidth / Math.max(1, totalWidth));

  // Observe container resize (portrait <-> landscape / desktop resize)
  useEffect(() => {
    const el = scrollRef.current;
    if (!el) return;

    const update = () => {
      setContainerWidth(el.clientWidth || window.innerWidth);
    };
    update();

    const ro = new ResizeObserver(update);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  const syncScrollMetrics = useCallback(() => {
    const el = scrollRef.current;
    if (!el) return;
    const maxScroll = Math.max(1, el.scrollWidth - el.clientWidth);
    const ratio = el.scrollLeft / maxScroll;
    setScrollRatio(Math.max(0, Math.min(1, ratio)));

    const startWhiteIdx = Math.max(0, Math.floor(el.scrollLeft / whiteKeyWidth));
    const endWhiteIdx = Math.min(
      WHITE_KEYS_COUNT - 1,
      Math.ceil((el.scrollLeft + el.clientWidth) / whiteKeyWidth) - 1
    );
    const startKey = WHITE_KEYS[startWhiteIdx];
    const endKey = WHITE_KEYS[endWhiteIdx];
    if (startKey && endKey) {
      const text = formatRangeLabel(startKey.midi, endKey.midi);
      setRangeText(text);
      onVisibleRangeChange?.(text, startKey.midi, endKey.midi);
    }
  }, [whiteKeyWidth, onVisibleRangeChange]);

  const scrollToMidiCenter = useCallback(
    (midi: number, smooth = true) => {
      const el = scrollRef.current;
      if (!el || overviewMode) return;
      const info = getKeyInfo(midi);
      if (!info) return;
      const keyCenterX = (info.whiteIndex + 0.5) * whiteKeyWidth;
      const targetLeft = Math.max(0, Math.min(el.scrollWidth - el.clientWidth, keyCenterX - el.clientWidth / 2));
      el.scrollTo({ left: targetLeft, behavior: smooth ? 'smooth' : 'auto' });
    },
    [whiteKeyWidth, overviewMode]
  );

  // Initial scroll to Middle C neighborhood
  useEffect(() => {
    if (!initializedScroll.current && containerWidth > 0 && !overviewMode) {
      initializedScroll.current = true;
      scrollToMidiCenter(initialCenterMidi, false);
      window.setTimeout(syncScrollMetrics, 40);
    }
  }, [containerWidth, initialCenterMidi, overviewMode, scrollToMidiCenter, syncScrollMetrics]);

  // Recalc range when keyWidth changes
  useEffect(() => {
    syncScrollMetrics();
  }, [whiteKeyWidth, overviewMode, syncScrollMetrics]);

  // Handle explicit jump requests (e.g. "Jump to Middle C", octave preset buttons)
  useEffect(() => {
    if (jumpToMidiRequest) {
      scrollToMidiCenter(jumpToMidiRequest.midi, true);
    }
  }, [jumpToMidiRequest, scrollToMidiCenter]);

  // Smoothly keep target note in view during song playback / guided practice
  useEffect(() => {
    if (autoCenterMidi === null || overviewMode) return;
    const el = scrollRef.current;
    if (!el) return;
    const info = getKeyInfo(autoCenterMidi);
    if (!info) return;
    const keyX = info.whiteIndex * whiteKeyWidth;
    const pad = whiteKeyWidth * 1.4;
    if (keyX < el.scrollLeft + pad || keyX + whiteKeyWidth > el.scrollLeft + el.clientWidth - pad) {
      scrollToMidiCenter(autoCenterMidi, true);
    }
  }, [autoCenterMidi, overviewMode, whiteKeyWidth, scrollToMidiCenter]);

  // Safe audio trigger helpers with multi-touch ref counting
  const triggerPress = useCallback(
    (midi: number) => {
      const count = midiRefCount.current.get(midi) ?? 0;
      midiRefCount.current.set(midi, count + 1);
      if (count === 0) {
        pianoEngine.noteOn(midi, 0.84);
        onNoteOn?.(midi);
        setPressedMidis((prev) => {
          const next = new Set(prev);
          next.add(midi);
          return next;
        });
      }
    },
    [onNoteOn]
  );

  const triggerRelease = useCallback(
    (midi: number) => {
      const count = midiRefCount.current.get(midi) ?? 0;
      if (count <= 1) {
        midiRefCount.current.delete(midi);
        pianoEngine.noteOff(midi);
        onNoteOff?.(midi);
        setPressedMidis((prev) => {
          if (!prev.has(midi)) return prev;
          const next = new Set(prev);
          next.delete(midi);
          return next;
        });
      } else {
        midiRefCount.current.set(midi, count - 1);
      }
    },
    [onNoteOff]
  );

  const releaseAllPointers = useCallback(() => {
    const active = Array.from(pointerToMidi.current.values());
    pointerToMidi.current.clear();
    midiRefCount.current.clear();
    active.forEach((m) => {
      pianoEngine.noteOff(m);
      onNoteOff?.(m);
    });
    setPressedMidis(new Set());
  }, [onNoteOff]);

  // Safety cleanup: never leave keys stuck if window loses focus or tab backgrounds
  useEffect(() => {
    const handleBlur = () => releaseAllPointers();
    const handleVisibility = () => {
      if (document.visibilityState !== 'visible') releaseAllPointers();
    };
    window.addEventListener('blur', handleBlur);
    document.addEventListener('visibilitychange', handleVisibility);
    return () => {
      window.removeEventListener('blur', handleBlur);
      document.removeEventListener('visibilitychange', handleVisibility);
      releaseAllPointers();
    };
  }, [releaseAllPointers]);

  const getMidiFromPoint = (clientX: number, clientY: number): number | null => {
    const el = document.elementFromPoint(clientX, clientY) as HTMLElement | null;
    const keyEl = el?.closest?.('[data-midi]') as HTMLElement | null;
    if (!keyEl) return null;
    const raw = Number(keyEl.dataset.midi);
    return Number.isFinite(raw) ? raw : null;
  };

  const handleStagePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.button !== 0 && e.pointerType === 'mouse') return;
    const midi = getMidiFromPoint(e.clientX, e.clientY);
    if (midi === null) return;

    // In 88-key overview mode, clicking a key previews it AND can stay responsive
    try {
      e.currentTarget.setPointerCapture(e.pointerId);
    } catch {
      // ignore synthetic events
    }
    pointerToMidi.current.set(e.pointerId, midi);
    triggerPress(midi);
  };

  const handleStagePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!pointerToMidi.current.has(e.pointerId)) return;
    const prevMidi = pointerToMidi.current.get(e.pointerId)!;
    const nextMidi = getMidiFromPoint(e.clientX, e.clientY);
    if (nextMidi !== prevMidi) {
      triggerRelease(prevMidi);
      if (nextMidi !== null) {
        pointerToMidi.current.set(e.pointerId, nextMidi);
        triggerPress(nextMidi);
      } else {
        pointerToMidi.current.delete(e.pointerId);
      }
    }
  };

  const handleStagePointerUp = (e: React.PointerEvent<HTMLDivElement>) => {
    const prevMidi = pointerToMidi.current.get(e.pointerId);
    if (prevMidi !== undefined) {
      pointerToMidi.current.delete(e.pointerId);
      triggerRelease(prevMidi);
    }
    if (e.currentTarget.hasPointerCapture(e.pointerId)) {
      try {
        e.currentTarget.releasePointerCapture(e.pointerId);
      } catch {
        // ignore
      }
    }
  };

  const handleSeekRatio = (ratio: number) => {
    const el = scrollRef.current;
    if (!el) return;
    const maxScroll = Math.max(0, el.scrollWidth - el.clientWidth);
    el.scrollLeft = ratio * maxScroll;
    syncScrollMetrics();
  };

  const handleShiftOctave = (deltaOctaves: number) => {
    const el = scrollRef.current;
    if (!el) return;
    const shiftPx = deltaOctaves * 7 * whiteKeyWidth;
    el.scrollTo({
      left: Math.max(0, Math.min(el.scrollWidth - el.clientWidth, el.scrollLeft + shiftPx)),
      behavior: 'smooth',
    });
  };

  const externalSet = useMemo(() => new Set(externalActiveMidis), [externalActiveMidis]);
  const rightSet = useMemo(() => new Set(targetRightMidis), [targetRightMidis]);
  const leftSet = useMemo(() => new Set(targetLeftMidis), [targetLeftMidis]);
  const allTargets = useMemo(() => [...targetRightMidis, ...targetLeftMidis], [targetRightMidis, targetLeftMidis]);

  return (
    <div className={`piano-wrapper ${mode}`}>
      {showMinimap && !overviewMode && (
        <PianoMinimap
          scrollRatio={scrollRatio}
          viewportFraction={viewportFraction}
          targetMidis={allTargets}
          onSeekRatio={handleSeekRatio}
          onShiftOctave={handleShiftOctave}
        />
      )}

      {mode === 'realistic' ? <div className="piano-fallboard" /> : <div className="piano-digital-strip" />}

      <div
        ref={scrollRef}
        className="piano-scroll-container"
        onScroll={syncScrollMetrics}
        aria-label="88键虚拟钢琴键盘"
      >
        <div
          className="piano-keys-stage"
          style={{ width: `${totalWidth}px`, height: `${height}px` }}
          onPointerDown={handleStagePointerDown}
          onPointerMove={handleStagePointerMove}
          onPointerUp={handleStagePointerUp}
          onPointerCancel={handleStagePointerUp}
          onLostPointerCapture={handleStagePointerUp}
          onContextMenu={(e) => e.preventDefault()}
        >
          {/* 52 White Keys */}
          {WHITE_KEYS.map((key) => {
            const isPressed = pressedMidis.has(key.midi) || externalSet.has(key.midi);
            const isTargetRight = rightSet.has(key.midi);
            const isTargetLeft = leftSet.has(key.midi);
            const isWrong = wrongMidi === key.midi;
            const fingerInfo = fingerMap[key.midi];

            const showLabel =
              !overviewMode &&
              (showNoteLabels || mode === 'digital' || key.isMiddleC || key.letter === 'C');

            return (
              <div
                key={key.midi}
                data-midi={key.midi}
                role="button"
                aria-label={`琴键 ${key.name}`}
                className={[
                  'piano-white-key',
                  isPressed ? 'pressed' : '',
                  isTargetRight ? 'target-right' : '',
                  isTargetLeft ? 'target-left' : '',
                  isWrong ? 'wrong-flash' : '',
                ]
                  .filter(Boolean)
                  .join(' ')}
                style={{
                  left: `${key.whiteIndex * whiteKeyWidth}px`,
                  width: `${whiteKeyWidth}px`,
                }}
              >
                {fingerInfo && !overviewMode && (
                  <span className={`piano-finger-pill ${fingerInfo.hand}`}>{fingerInfo.finger}</span>
                )}
                {key.isMiddleC && !overviewMode && <span className="piano-middle-c-dot" title="中央 C (C4)" />}
                {showLabel && (
                  <>
                    <span className="piano-key-label">
                      {showNoteLabels || mode === 'digital' ? key.name : key.letter === 'C' ? key.name : ''}
                    </span>
                    {showSolfege && (showNoteLabels || mode === 'digital') && (
                      <span className="piano-key-solfege">{key.solfege}</span>
                    )}
                  </>
                )}
              </div>
            );
          })}

          {/* 36 Black Keys */}
          {BLACK_KEYS.map((key) => {
            const isPressed = pressedMidis.has(key.midi) || externalSet.has(key.midi);
            const isTargetRight = rightSet.has(key.midi);
            const isTargetLeft = leftSet.has(key.midi);
            const isWrong = wrongMidi === key.midi;
            const fingerInfo = fingerMap[key.midi];
            const leftPx = (key.whiteIndex + getBlackKeyOffsetRatio(key.letter)) * whiteKeyWidth - blackKeyWidth / 2;

            return (
              <div
                key={key.midi}
                data-midi={key.midi}
                role="button"
                aria-label={`黑键 ${key.name}`}
                className={[
                  'piano-black-key',
                  isPressed ? 'pressed' : '',
                  isTargetRight ? 'target-right' : '',
                  isTargetLeft ? 'target-left' : '',
                  isWrong ? 'wrong-flash' : '',
                ]
                  .filter(Boolean)
                  .join(' ')}
                style={{
                  left: `${leftPx}px`,
                  width: `${blackKeyWidth}px`,
                  height: `${blackKeyHeight}px`,
                }}
              >
                {fingerInfo && !overviewMode && (
                  <span className={`piano-finger-pill ${fingerInfo.hand}`}>{fingerInfo.finger}</span>
                )}
                {!overviewMode && showNoteLabels && blackKeyWidth >= 24 && (
                  <span className="piano-key-label">{key.name}</span>
                )}
              </div>
            );
          })}
        </div>
      </div>

      {showPanRail && !overviewMode && (
        <div className="piano-pan-rail">
          <span>滑动音域</span>
          <input
            type="range"
            min={0}
            max={1000}
            value={Math.round(scrollRatio * 1000)}
            onChange={(e) => handleSeekRatio(Number(e.target.value) / 1000)}
            className="piano-pan-slider"
            aria-label="左右滑动 88 键音域"
          />
          <span className="tabular-nums" style={{ minWidth: 66, textAlign: 'right', color: '#E6D6B8' }}>
            {rangeText}
          </span>
        </div>
      )}
    </div>
  );
};
