import React, { useEffect, useRef, useState } from 'react';
import { Minus, Pause, Play, Plus, X } from 'lucide-react';
import { getBeatsPerBar, metronomeEngine, type TimeSignature } from '../../audio/metronomeEngine';
import { useApp } from '../../context/AppContext';

const TIME_SIGS: TimeSignature[] = ['2/4', '3/4', '4/4', '6/8'];

function getTempoLabel(bpm: number): string {
  if (bpm < 60) return '广板 Largo（极慢）';
  if (bpm < 76) return '柔板 Adagio（慢速）';
  if (bpm < 96) return '行板 Andante（中慢·推荐初学）';
  if (bpm < 116) return '中板 Moderato（中速）';
  if (bpm < 138) return '快板 Allegro（明快）';
  return '急板 Presto（快速）';
}

interface MetronomeDrawerProps {
  open: boolean;
  onClose: () => void;
}

export const MetronomeDrawer: React.FC<MetronomeDrawerProps> = ({ open, onClose }) => {
  const { progress, updateSettings } = useApp();
  const [running, setRunning] = useState(() => metronomeEngine.isRunning());
  const [bpm, setBpm] = useState(() => progress.settings.metronomeBpm || 80);
  const [sig, setSig] = useState<TimeSignature>(() => progress.settings.metronomeTimeSig || '4/4');
  const [accent, setAccent] = useState(() => metronomeEngine.getAccent());
  const [activeBeat, setActiveBeat] = useState<number>(-1);
  const tapTimesRef = useRef<number[]>([]);

  useEffect(() => {
    metronomeEngine.setBpm(bpm);
  }, [bpm]);

  useEffect(() => {
    metronomeEngine.setTimeSignature(sig);
  }, [sig]);

  useEffect(() => {
    const unsubState = metronomeEngine.onStateChange((r) => {
      setRunning(r);
      if (!r) setActiveBeat(-1);
    });
    const unsubTick = metronomeEngine.onTick((ev) => {
      setActiveBeat(ev.beatIndex);
    });
    return () => {
      unsubState();
      unsubTick();
    };
  }, []);

  if (!open) return null;

  const beatsCount = getBeatsPerBar(sig);

  const changeBpm = (next: number) => {
    const clamped = Math.max(40, Math.min(208, Math.round(next)));
    setBpm(clamped);
    metronomeEngine.setBpm(clamped);
    updateSettings({ metronomeBpm: clamped });
  };

  const changeSig = (next: TimeSignature) => {
    setSig(next);
    metronomeEngine.setTimeSignature(next);
    updateSettings({ metronomeTimeSig: next });
  };

  const handleTapTempo = () => {
    const now = performance.now();
    const list = tapTimesRef.current.filter((t) => now - t < 2400);
    list.push(now);
    tapTimesRef.current = list.slice(-5);
    if (list.length >= 2) {
      let sum = 0;
      for (let i = 1; i < list.length; i++) sum += list[i] - list[i - 1];
      const avgMs = sum / (list.length - 1);
      changeBpm(60000 / avgMs);
    }
  };

  return (
    <div className="drawer-backdrop" onClick={onClose} role="dialog" aria-modal="true" aria-label="专业节拍器">
      <div className="drawer-sheet" onClick={(e) => e.stopPropagation()}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 16 }}>
          <div>
            <div className="section-eyebrow">METRONOME</div>
            <h3 style={{ fontSize: '1.15rem', fontWeight: 700 }}>高精度节拍器</h3>
          </div>
          <button type="button" className="icon-btn" onClick={onClose} aria-label="关闭节拍器">
            <X size={18} />
          </button>
        </div>

        {/* Visual Beat LEDs */}
        <div
          style={{
            display: 'flex',
            justifyContent: 'center',
            gap: 12,
            padding: '18px 12px',
            borderRadius: 14,
            background: '#141518',
            marginBottom: 16,
          }}
        >
          {Array.from({ length: beatsCount }).map((_, idx) => {
            const isLit = running && activeBeat === idx;
            const isDownbeat = idx === 0 && accent;
            return (
              <div
                key={idx}
                style={{
                  display: 'flex',
                  flexDirection: 'column',
                  alignItems: 'center',
                  gap: 6,
                }}
              >
                <div
                  style={{
                    width: isDownbeat ? 26 : 22,
                    height: isDownbeat ? 26 : 22,
                    borderRadius: '999px',
                    background: isLit
                      ? isDownbeat
                        ? '#DFC28C'
                        : '#FFFFFF'
                      : 'rgba(255,255,255,0.14)',
                    boxShadow: isLit
                      ? isDownbeat
                        ? '0 0 18px rgba(223, 194, 140, 0.9)'
                        : '0 0 12px rgba(255, 255, 255, 0.65)'
                      : 'none',
                    transform: isLit ? 'scale(1.14)' : 'scale(1)',
                    transition: 'transform 0.06s ease, background 0.06s ease',
                  }}
                />
                <span style={{ fontSize: '0.72rem', color: isLit ? '#DFC28C' : '#7E828E' }}>
                  {idx + 1}
                </span>
              </div>
            );
          })}
        </div>

        {/* BPM Big Readout + Stepper */}
        <div style={{ textAlign: 'center', marginBottom: 14 }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 14 }}>
            <button
              type="button"
              className="icon-btn"
              onClick={() => changeBpm(bpm - 5)}
              aria-label="减 5 BPM"
            >
              -5
            </button>
            <button
              type="button"
              className="icon-btn"
              onClick={() => changeBpm(bpm - 1)}
              aria-label="减 1 BPM"
            >
              <Minus size={16} />
            </button>

            <div style={{ minWidth: 96 }}>
              <div className="tabular-nums" style={{ fontSize: '2.4rem', fontWeight: 700, lineHeight: 1.05 }}>
                {bpm}
              </div>
              <div style={{ fontSize: '0.74rem', color: 'var(--ink-muted)' }}>BPM</div>
            </div>

            <button
              type="button"
              className="icon-btn"
              onClick={() => changeBpm(bpm + 1)}
              aria-label="加 1 BPM"
            >
              <Plus size={16} />
            </button>
            <button
              type="button"
              className="icon-btn"
              onClick={() => changeBpm(bpm + 5)}
              aria-label="加 5 BPM"
            >
              +5
            </button>
          </div>
          <div style={{ fontSize: '0.8rem', color: 'var(--ink-secondary)', marginTop: 6 }}>
            {getTempoLabel(bpm)}
          </div>
        </div>

        <input
          type="range"
          min={40}
          max={208}
          value={bpm}
          onChange={(e) => changeBpm(Number(e.target.value))}
          style={{ width: '100%', accentColor: '#B68842', marginBottom: 16 }}
          aria-label="调节节拍速度 BPM"
        />

        {/* Time Signatures & Accent */}
        <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'space-between', gap: 10, marginBottom: 18 }}>
          <div className="segmented">
            {TIME_SIGS.map((s) => (
              <button
                key={s}
                type="button"
                className={`segmented-btn ${sig === s ? 'active' : ''}`}
                onClick={() => changeSig(s)}
              >
                {s} 拍
              </button>
            ))}
          </div>

          <button
            type="button"
            className={`icon-btn ${accent ? 'gold-active' : ''}`}
            onClick={() => {
              const next = !accent;
              setAccent(next);
              metronomeEngine.setAccent(next);
            }}
          >
            强拍重音：{accent ? '开' : '关'}
          </button>
        </div>

        {/* Main Play / Tap Tempo Controls */}
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1.6fr', gap: 10 }}>
          <button type="button" className="btn btn-secondary" onClick={handleTapTempo}>
            轻拍测速 Tap
          </button>
          <button
            type="button"
            className={`btn ${running ? 'btn-primary' : 'btn-gold'}`}
            onClick={() => void metronomeEngine.toggle()}
          >
            {running ? <Pause size={18} /> : <Play size={18} />}
            {running ? '暂停节拍' : '开始打拍'}
          </button>
        </div>

        <p style={{ marginTop: 12, fontSize: '0.75rem', color: 'var(--ink-muted)', lineHeight: 1.5 }}>
          基于 Web Audio 时钟前瞻调度（Lookahead Scheduler），确保长时间练习节奏精准稳定不漂移。
        </p>
      </div>
    </div>
  );
};
