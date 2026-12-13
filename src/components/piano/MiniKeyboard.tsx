import React, { useState } from 'react';
import { Volume2 } from 'lucide-react';
import { ALL_88_KEYS } from '../../audio/musicTheory';
import { pianoEngine } from '../../audio/pianoEngine';
import './piano.css';

interface MiniKeyboardProps {
  startMidi: number;
  endMidi: number;
  highlightMidis?: number[];
  secondaryMidis?: number[];
  caption?: string;
  playSequenceOnHint?: boolean;
  onPressMidi?: (midi: number) => void;
}

export const MiniKeyboard: React.FC<MiniKeyboardProps> = ({
  startMidi,
  endMidi,
  highlightMidis = [],
  secondaryMidis = [],
  caption,
  playSequenceOnHint = false,
  onPressMidi,
}) => {
  const [activeMidi, setActiveMidi] = useState<number | null>(null);
  const [playingDemo, setPlayingDemo] = useState(false);

  const keys = ALL_88_KEYS.filter((k) => k.midi >= startMidi && k.midi <= endMidi);
  const whiteKeys = keys.filter((k) => !k.isBlack);
  const blackKeys = keys.filter((k) => k.isBlack);
  const firstWhiteIdx = whiteKeys[0]?.whiteIndex ?? 0;
  const whiteCount = Math.max(1, whiteKeys.length);

  const primarySet = new Set(highlightMidis);
  const secondarySet = new Set(secondaryMidis);

  const handlePlay = async (midi: number) => {
    await pianoEngine.unlock();
    setActiveMidi(midi);
    pianoEngine.playNoteForDuration(midi, 520, 0.82);
    onPressMidi?.(midi);
    window.setTimeout(() => {
      setActiveMidi((cur) => (cur === midi ? null : cur));
    }, 280);
  };

  const handleDemoPlay = async () => {
    if (playingDemo || highlightMidis.length === 0) return;
    await pianoEngine.unlock();
    setPlayingDemo(true);
    if (playSequenceOnHint) {
      pianoEngine.playSequence(
        highlightMidis,
        420,
        380,
        (m) => setActiveMidi(m),
        () => {
          setActiveMidi(null);
          setPlayingDemo(false);
        }
      );
    } else {
      pianoEngine.playChord(highlightMidis, 1100, 0.8);
      window.setTimeout(() => setPlayingDemo(false), 1100);
    }
  };

  return (
    <div className="mini-kbd-wrap piano-wrapper realistic">
      {caption && (
        <div className="mini-kbd-caption">
          <span>{caption}</span>
          {highlightMidis.length > 0 && (
            <button
              type="button"
              className="btn btn-sm"
              style={{
                minHeight: 28,
                padding: '0 10px',
                background: 'rgba(223, 194, 140, 0.18)',
                color: '#F2D399',
                fontSize: '0.75rem',
              }}
              onClick={handleDemoPlay}
            >
              <Volume2 size={13} />
              {playingDemo ? '示范中...' : playSequenceOnHint ? '依次试听' : '和声试听'}
            </button>
          )}
        </div>
      )}

      <div className="mini-kbd-stage">
        {whiteKeys.map((wk, idx) => {
          const isActive = activeMidi === wk.midi;
          const isPrimary = primarySet.has(wk.midi);
          const isSecondary = secondarySet.has(wk.midi);
          return (
            <div
              key={wk.midi}
              role="button"
              aria-label={`示范琴键 ${wk.name}`}
              onPointerDown={(e) => {
                e.preventDefault();
                void handlePlay(wk.midi);
              }}
              className={[
                'piano-white-key',
                isActive ? 'pressed' : '',
                isPrimary ? 'target-right' : '',
                !isPrimary && isSecondary ? 'target-left' : '',
              ]
                .filter(Boolean)
                .join(' ')}
              style={{
                left: `${(idx / whiteCount) * 100}%`,
                width: `${100 / whiteCount}%`,
                paddingBottom: 7,
              }}
            >
              {wk.isMiddleC && <span className="piano-middle-c-dot" />}
              <span className="piano-key-label" style={{ fontSize: whiteCount > 12 ? '0.58rem' : '0.68rem' }}>
                {wk.name}
              </span>
            </div>
          );
        })}

        {blackKeys.map((bk) => {
          const relWhite = bk.whiteIndex - firstWhiteIdx;
          if (relWhite < 0 || relWhite >= whiteCount) return null;
          const isActive = activeMidi === bk.midi;
          const isPrimary = primarySet.has(bk.midi);
          const isSecondary = secondarySet.has(bk.midi);
          const widthPct = (0.64 / whiteCount) * 100;
          const leftPct = ((relWhite + 0.68) / whiteCount) * 100 - widthPct / 2;

          return (
            <div
              key={bk.midi}
              role="button"
              aria-label={`示范黑键 ${bk.name}`}
              onPointerDown={(e) => {
                e.preventDefault();
                e.stopPropagation();
                void handlePlay(bk.midi);
              }}
              className={[
                'piano-black-key',
                isActive ? 'pressed' : '',
                isPrimary ? 'target-right' : '',
                !isPrimary && isSecondary ? 'target-left' : '',
              ]
                .filter(Boolean)
                .join(' ')}
              style={{
                left: `${leftPct}%`,
                width: `${widthPct}%`,
                height: '60%',
              }}
            >
              {whiteCount <= 10 && <span className="piano-key-label">{bk.letter}#</span>}
            </div>
          );
        })}
      </div>
    </div>
  );
};
