import React, { useRef } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { ALL_88_KEYS, WHITE_KEYS_COUNT } from '../../audio/musicTheory';

interface PianoMinimapProps {
  scrollRatio: number;         // 0 .. 1 of scrollLeft / maxScroll
  viewportFraction: number;    // 0 .. 1 visible portion of full 88 keys
  targetMidis?: number[];
  onSeekRatio: (ratio: number) => void;
  onShiftOctave: (deltaOctaves: number) => void;
}

const WHITE_KEYS = ALL_88_KEYS.filter((k) => !k.isBlack);
const BLACK_KEYS = ALL_88_KEYS.filter((k) => k.isBlack);

export const PianoMinimap: React.FC<PianoMinimapProps> = ({
  scrollRatio,
  viewportFraction,
  targetMidis = [],
  onSeekRatio,
  onShiftOctave,
}) => {
  const trackRef = useRef<HTMLDivElement | null>(null);
  const draggingRef = useRef(false);

  const clampedFrac = Math.max(0.08, Math.min(1, viewportFraction));
  const leftPercent = scrollRatio * (1 - clampedFrac) * 100;
  const widthPercent = clampedFrac * 100;
  const targetSet = new Set(targetMidis);

  const seekFromClientX = (clientX: number) => {
    const el = trackRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const rel = (clientX - rect.left) / rect.width;
    const centered = (rel - clampedFrac / 2) / Math.max(0.001, 1 - clampedFrac);
    onSeekRatio(Math.max(0, Math.min(1, centered)));
  };

  return (
    <div className="piano-minimap-bar" aria-label="88键全音域导航条">
      <button
        type="button"
        className="piano-octave-btn"
        onClick={() => onShiftOctave(-1)}
        aria-label="向左移动一个八度"
        title="低一个八度"
      >
        <ChevronLeft size={16} />
      </button>

      <div
        ref={trackRef}
        className="piano-minimap-track"
        onPointerDown={(e) => {
          draggingRef.current = true;
          e.currentTarget.setPointerCapture(e.pointerId);
          seekFromClientX(e.clientX);
        }}
        onPointerMove={(e) => {
          if (!draggingRef.current) return;
          seekFromClientX(e.clientX);
        }}
        onPointerUp={(e) => {
          draggingRef.current = false;
          if (e.currentTarget.hasPointerCapture(e.pointerId)) {
            e.currentTarget.releasePointerCapture(e.pointerId);
          }
        }}
        onPointerCancel={() => {
          draggingRef.current = false;
        }}
      >
        <div className="piano-minimap-keys">
          {WHITE_KEYS.map((wk) => (
            <div
              key={wk.midi}
              className={`piano-minimap-wk ${wk.isMiddleC ? 'middle-c' : ''} ${
                targetSet.has(wk.midi) ? 'target' : ''
              }`}
            />
          ))}
        </div>

        {BLACK_KEYS.map((bk) => {
          const leftPct = ((bk.whiteIndex + 0.68) / WHITE_KEYS_COUNT) * 100;
          const widthPct = (0.64 / WHITE_KEYS_COUNT) * 100;
          return (
            <div
              key={bk.midi}
              className="piano-minimap-bk"
              style={{
                left: `${leftPct}%`,
                width: `${widthPct}%`,
                background: targetSet.has(bk.midi) ? '#D6A148' : undefined,
              }}
            />
          );
        })}

        <div
          className="piano-minimap-viewport"
          style={{
            left: `${leftPercent}%`,
            width: `${widthPercent}%`,
          }}
        />
      </div>

      <button
        type="button"
        className="piano-octave-btn"
        onClick={() => onShiftOctave(1)}
        aria-label="向右移动一个八度"
        title="高一个八度"
      >
        <ChevronRight size={16} />
      </button>
    </div>
  );
};
