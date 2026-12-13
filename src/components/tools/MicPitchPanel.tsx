import React, { useEffect, useState } from 'react';
import { Mic, MicOff, AlertCircle } from 'lucide-react';
import { pitchDetector, type MicStatus } from '../../audio/pitchDetector';
import { midiToNoteName } from '../../audio/musicTheory';
import type { PitchDetectionResult } from '../../types';

interface MicPitchPanelProps {
  targetMidi?: number | null;
  onDetectedMidi?: (midi: number) => void;
  compact?: boolean;
}

export const MicPitchPanel: React.FC<MicPitchPanelProps> = ({
  targetMidi = null,
  onDetectedMidi,
  compact = false,
}) => {
  const [status, setStatus] = useState<MicStatus>(() => pitchDetector.getStatus().status);
  const [error, setError] = useState<string | undefined>(() => pitchDetector.getStatus().error);
  const [pitch, setPitch] = useState<PitchDetectionResult | null>(null);

  useEffect(() => {
    const unsubStatus = pitchDetector.onStatus((s, err) => {
      setStatus(s);
      setError(err);
    });
    const unsubPitch = pitchDetector.onPitch((res) => {
      setPitch(res);
      if (res && onDetectedMidi) {
        onDetectedMidi(res.midi);
      }
    });
    return () => {
      unsubStatus();
      unsubPitch();
    };
  }, [onDetectedMidi]);

  const isListening = status === 'listening';
  const matchesTarget = targetMidi !== null && pitch !== null && pitch.midi === targetMidi;

  return (
    <div
      className="editorial-panel"
      style={{
        padding: compact ? '12px 14px' : '16px',
        borderColor: matchesTarget ? 'var(--success)' : undefined,
      }}
    >
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 10 }}>
        <div>
          <div style={{ fontWeight: 600, fontSize: '0.92rem' }}>麦克风真实钢琴听音识别（辅助）</div>
          <div style={{ fontSize: '0.76rem', color: 'var(--ink-muted)' }}>
            {isListening
              ? '正在监听琴声，请弹奏单个清晰音符或简单三和弦'
              : '可对着真实钢琴/电钢弹奏，自动识别音高并与目标音对比'}
          </div>
        </div>
        <button
          type="button"
          className={`btn btn-sm ${isListening ? 'btn-primary' : 'btn-secondary'}`}
          style={{ whiteSpace: 'nowrap', flexShrink: 0 }}
          onClick={() => {
            if (isListening) pitchDetector.stop();
            else void pitchDetector.start();
          }}
        >
          {isListening ? <MicOff size={15} /> : <Mic size={15} />}
          {isListening ? '停止识别' : '开启麦克风'}
        </button>
      </div>

      {error && (
        <div
          style={{
            marginTop: 10,
            padding: '8px 10px',
            borderRadius: 8,
            background: 'var(--danger-soft)',
            color: 'var(--danger)',
            fontSize: '0.78rem',
            display: 'flex',
            alignItems: 'center',
            gap: 6,
          }}
        >
          <AlertCircle size={14} />
          <span>{error}</span>
        </div>
      )}

      {isListening && (
        <div
          style={{
            marginTop: 12,
            padding: '12px',
            borderRadius: 10,
            background: 'var(--bg-subtle)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            flexWrap: 'wrap',
            gap: 10,
          }}
        >
          <div>
            <div style={{ fontSize: '0.72rem', color: 'var(--ink-muted)' }}>识别音符</div>
            <div className="tabular-nums" style={{ fontSize: '1.5rem', fontWeight: 700, color: 'var(--ink-primary)' }}>
              {pitch ? pitch.noteName : '等待琴声...'}
            </div>
            {pitch && (
              <div style={{ fontSize: '0.74rem', color: 'var(--ink-secondary)' }}>
                {pitch.frequency} Hz · 音准偏差 {pitch.cents > 0 ? `+${pitch.cents}` : pitch.cents} 音分
              </div>
            )}
          </div>

          {pitch?.chordHint && (
            <span className="badge badge-gold">和弦参考：{pitch.chordHint}</span>
          )}

          {targetMidi !== null && (
            <div>
              <div style={{ fontSize: '0.72rem', color: 'var(--ink-muted)' }}>当前目标音</div>
              <div style={{ display: 'flex', alignItems: 'center', gap: 6, marginTop: 2 }}>
                <span className="badge badge-neutral">{midiToNoteName(targetMidi)}</span>
                {pitch && (
                  <span className={`badge ${matchesTarget ? 'badge-success' : 'badge-danger'}`}>
                    {matchesTarget ? '音高匹配' : '继续调整'}
                  </span>
                )}
              </div>
            </div>
          )}
        </div>
      )}

      <div style={{ marginTop: 10, fontSize: '0.73rem', color: 'var(--ink-muted)', lineHeight: 1.5 }}>
        说明：麦克风识别适合安静环境下的单音与基础和弦练习，复杂多声部或嘈杂环境中识别精度会受限。
      </div>
    </div>
  );
};
