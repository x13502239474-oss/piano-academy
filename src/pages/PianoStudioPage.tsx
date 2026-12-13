import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  Cable,
  Maximize2,
  Minimize2,
  Mic,
  RotateCcw,
  SlidersHorizontal,
  Timer,
  Volume2,
  Keyboard as KeyboardIcon,
} from 'lucide-react';
import {
  detectChordName,
  midiToNoteName,
  PC_KEY_OFFSETS,
} from '../audio/musicTheory';
import { pianoEngine } from '../audio/pianoEngine';
import { AudioUnlockBanner } from '../components/layout/AudioUnlockBanner';
import { PianoKeyboard } from '../components/piano/PianoKeyboard';
import { MicPitchPanel } from '../components/tools/MicPitchPanel';
import { MidiStatusPanel } from '../components/tools/MidiStatusPanel';
import { useApp } from '../context/AppContext';
import type { KeyWidthPreset } from '../types';

interface PianoStudioPageProps {
  immersive: boolean;
  onToggleImmersive: () => void;
}

const JUMP_PRESETS = [
  { label: 'A0 低音', midi: 28 },
  { label: 'C3 伴奏', midi: 48 },
  { label: '中央 C4', midi: 64 },
  { label: 'C5 旋律', midi: 74 },
  { label: 'C7 高音', midi: 96 },
];

export const PianoStudioPage: React.FC<PianoStudioPageProps> = ({
  immersive,
  onToggleImmersive,
}) => {
  const {
    progress,
    updateSettings,
    resetSettings,
    unlockAudio,
    subscribeMidiNote,
    setMetronomeOpen,
    showToast,
  } = useApp();

  const settings = progress.settings;
  const isDigital = settings.pianoMode === 'digital';

  const [sustainOn, setSustainOn] = useState(() => pianoEngine.isSustainDown());
  const [softOn, setSoftOn] = useState(() => pianoEngine.isSoftPedalDown());
  const [overviewMode, setOverviewMode] = useState(false);
  const [showControls, setShowControls] = useState(false);
  const [showHardware, setShowHardware] = useState(false);
  const [showPcHelp, setShowPcHelp] = useState(false);

  const [pcBaseMidi, setPcBaseMidi] = useState(60); // C4
  const [activeNotes, setActiveNotes] = useState<number[]>([]);
  const [externalMidis, setExternalMidis] = useState<number[]>([]);
  const [rangeLabel, setRangeLabel] = useState('C4 – C5');
  const [jumpReq, setJumpReq] = useState<{ midi: number; nonce: number } | null>(null);
  const [keyboardHeight, setKeyboardHeight] = useState(218);

  // Responsive keyboard height for portrait vs landscape mobile & desktop
  useEffect(() => {
    const calcHeight = () => {
      const h = window.innerHeight;
      const w = window.innerWidth;
      if (immersive) {
        setKeyboardHeight(Math.max(170, Math.min(300, Math.floor(h * 0.54))));
      } else if (h < 500 && w > h) {
        // Mobile landscape
        setKeyboardHeight(152);
      } else if (w >= 768) {
        setKeyboardHeight(250);
      } else {
        setKeyboardHeight(210);
      }
    };
    calcHeight();
    window.addEventListener('resize', calcHeight);
    return () => window.removeEventListener('resize', calcHeight);
  }, [immersive]);

  const addActive = useCallback((midi: number) => {
    setActiveNotes((prev) => (prev.includes(midi) ? prev : [...prev, midi]));
  }, []);

  const removeActive = useCallback((midi: number) => {
    setActiveNotes((prev) => prev.filter((m) => m !== midi));
  }, []);

  // Desktop Computer Keyboard Mapping
  useEffect(() => {
    const heldKeys = new Map<string, number>();

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.repeat) return;
      const tag = (e.target as HTMLElement | null)?.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;

      if (e.code === 'Space') {
        e.preventDefault();
        setSustainOn(true);
        pianoEngine.setSustain(true);
        return;
      }

      const key = e.key.toLowerCase();
      if (key === '[') {
        setPcBaseMidi((b) => Math.max(24, b - 12));
        return;
      }
      if (key === ']') {
        setPcBaseMidi((b) => Math.min(84, b + 12));
        return;
      }

      const offset = PC_KEY_OFFSETS[key];
      if (offset === undefined) return;
      const midi = pcBaseMidi + offset;
      if (midi < 21 || midi > 108) return;

      e.preventDefault();
      heldKeys.set(key, midi);
      pianoEngine.noteOn(midi, 0.84);
      setExternalMidis((prev) => (prev.includes(midi) ? prev : [...prev, midi]));
      addActive(midi);
    };

    const onKeyUp = (e: KeyboardEvent) => {
      if (e.code === 'Space') {
        setSustainOn(false);
        pianoEngine.setSustain(false);
        return;
      }
      const key = e.key.toLowerCase();
      const midi = heldKeys.get(key);
      if (midi === undefined) return;
      heldKeys.delete(key);
      pianoEngine.noteOff(midi);
      setExternalMidis((prev) => prev.filter((m) => m !== midi));
      removeActive(midi);
    };

    const onBlur = () => {
      heldKeys.forEach((m) => pianoEngine.noteOff(m));
      heldKeys.clear();
      setExternalMidis([]);
      setActiveNotes([]);
    };

    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('keyup', onKeyUp);
    window.addEventListener('blur', onBlur);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('keyup', onKeyUp);
      window.removeEventListener('blur', onBlur);
      onBlur();
    };
  }, [pcBaseMidi, addActive, removeActive]);

  // Web MIDI Keyboard live bridge
  useEffect(() => {
    return subscribeMidiNote((ev) => {
      if (ev.type === 'noteon' && ev.midi !== undefined) {
        pianoEngine.noteOn(ev.midi, ev.velocity ?? 0.85);
        setExternalMidis((prev) => (prev.includes(ev.midi!) ? prev : [...prev, ev.midi!]));
        addActive(ev.midi);
      } else if (ev.type === 'noteoff' && ev.midi !== undefined) {
        pianoEngine.noteOff(ev.midi);
        setExternalMidis((prev) => prev.filter((m) => m !== ev.midi));
        removeActive(ev.midi);
      } else if (ev.type === 'sustain' && ev.sustainDown !== undefined) {
        setSustainOn(ev.sustainDown);
        pianoEngine.setSustain(ev.sustainDown);
      }
    });
  }, [subscribeMidiNote, addActive, removeActive]);

  const chordLabel = useMemo(() => detectChordName(activeNotes), [activeNotes]);

  const sortedActiveNames = useMemo(
    () => [...activeNotes].sort((a, b) => a - b).map((m) => midiToNoteName(m)),
    [activeNotes]
  );

  const toggleSustain = async () => {
    await unlockAudio();
    const next = !sustainOn;
    setSustainOn(next);
    pianoEngine.setSustain(next);
  };

  const toggleSoft = async () => {
    await unlockAudio();
    const next = !softOn;
    setSoftOn(next);
    pianoEngine.setSoftPedal(next);
  };

  const handleReset = () => {
    resetSettings();
    setSustainOn(false);
    setSoftOn(false);
    setOverviewMode(false);
    setPcBaseMidi(60);
    setJumpReq({ midi: 64, nonce: Date.now() });
  };

  const panelBg = isDigital ? '#121419' : '#FAF8F5';
  const panelInk = isDigital ? '#F5F2EB' : '#141518';
  const subInk = isDigital ? '#9BA0AE' : '#6D7078';

  return (
    <div
      style={{
        flex: 1,
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'space-between',
        background: panelBg,
        color: panelInk,
        transition: 'background 0.22s ease, color 0.22s ease',
      }}
    >
      {/* Top Studio Console Area */}
      <div style={{ padding: '10px max(14px, var(--sal)) 8px max(14px, var(--sar))' }}>
        <AudioUnlockBanner prominent />

        {/* Mode Switch + Quick Actions */}
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            flexWrap: 'wrap',
            gap: 8,
            marginBottom: 10,
          }}
        >
          <div className={`segmented ${isDigital ? 'dark' : ''}`}>
            <button
              type="button"
              className={`segmented-btn ${!isDigital ? 'active' : ''}`}
              onClick={() => updateSettings({ pianoMode: 'realistic' })}
            >
              真实钢琴
            </button>
            <button
              type="button"
              className={`segmented-btn ${isDigital ? 'active' : ''}`}
              onClick={() => updateSettings({ pianoMode: 'digital' })}
            >
              数字钢琴
            </button>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
            <button
              type="button"
              className={`icon-btn ${showControls ? 'active' : ''}`}
              onClick={() => setShowControls((v) => !v)}
              style={
                isDigital && !showControls
                  ? { background: '#1D202A', borderColor: 'rgba(255,255,255,0.14)', color: '#F5F2EB' }
                  : undefined
              }
            >
              <SlidersHorizontal size={15} />
              <span>调节</span>
            </button>
            <button
              type="button"
              className="icon-btn"
              onClick={() => setMetronomeOpen(true)}
              style={
                isDigital
                  ? { background: '#1D202A', borderColor: 'rgba(255,255,255,0.14)', color: '#F5F2EB' }
                  : undefined
              }
              aria-label="打开节拍器"
            >
              <Timer size={15} />
              <span>节拍器</span>
            </button>
            <button
              type="button"
              className={`icon-btn ${immersive ? 'gold-active' : ''}`}
              onClick={onToggleImmersive}
              style={
                isDigital && !immersive
                  ? { background: '#1D202A', borderColor: 'rgba(255,255,255,0.14)', color: '#F5F2EB' }
                  : undefined
              }
              aria-label={immersive ? '退出沉浸模式' : '沉浸全屏弹奏'}
              title={immersive ? '退出沉浸模式' : '沉浸弹奏'}
            >
              {immersive ? <Minimize2 size={15} /> : <Maximize2 size={15} />}
            </button>
          </div>
        </div>

        {/* Live Telemetry Display (Digital & Realistic compact readout) */}
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            flexWrap: 'wrap',
            gap: 10,
            padding: '10px 14px',
            borderRadius: 12,
            background: isDigital ? '#1A1E28' : '#FFFFFF',
            border: isDigital ? '1px solid rgba(255,255,255,0.09)' : '1px solid var(--border-hairline)',
            marginBottom: 10,
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: 10, minHeight: 28 }}>
            <span style={{ fontSize: '0.74rem', color: subInk }}>当前音符</span>
            <strong
              className="tabular-nums"
              style={{
                fontSize: '0.98rem',
                color: sortedActiveNames.length > 0 ? (isDigital ? '#E7C88B' : '#9B6E24') : subInk,
              }}
            >
              {sortedActiveNames.length > 0 ? sortedActiveNames.join(' · ') : '轻触下方琴键弹奏'}
            </strong>
            {chordLabel && <span className="badge badge-gold">{chordLabel}</span>}
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: 10, fontSize: '0.76rem', color: subInk }}>
            <span>音域：{overviewMode ? 'A0 – C8（完整88键）' : rangeLabel}</span>
            <span>|</span>
            <span>88 键全音域</span>
          </div>
        </div>

        {/* Quick Octave Jump & Pedals Bar */}
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            flexWrap: 'wrap',
            gap: 8,
            marginBottom: 8,
          }}
        >
          {/* Jump Presets */}
          <div style={{ display: 'flex', alignItems: 'center', gap: 5, overflowX: 'auto', maxWidth: '100%' }}>
            {JUMP_PRESETS.map((p) => (
              <button
                key={p.label}
                type="button"
                className="icon-btn"
                style={{
                  minHeight: 32,
                  padding: '0 10px',
                  fontSize: '0.75rem',
                  background: isDigital ? '#1B1F29' : '#FFFFFF',
                  borderColor: isDigital ? 'rgba(255,255,255,0.12)' : undefined,
                  color: panelInk,
                }}
                onClick={() => {
                  setOverviewMode(false);
                  setJumpReq({ midi: p.midi, nonce: Date.now() });
                }}
              >
                {p.label}
              </button>
            ))}
            <button
              type="button"
              className={`icon-btn ${overviewMode ? 'gold-active' : ''}`}
              style={{
                minHeight: 32,
                padding: '0 10px',
                fontSize: '0.75rem',
                background: !overviewMode && isDigital ? '#1B1F29' : undefined,
                borderColor: !overviewMode && isDigital ? 'rgba(255,255,255,0.12)' : undefined,
                color: !overviewMode && isDigital ? panelInk : undefined,
              }}
              onClick={() => setOverviewMode((v) => !v)}
            >
              {overviewMode ? '退出总览' : '88键总览'}
            </button>
          </div>

          {/* Pedals */}
          <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
            <button
              type="button"
              className={`icon-btn ${sustainOn ? 'gold-active' : ''}`}
              style={{
                minHeight: 34,
                fontSize: '0.78rem',
                background: !sustainOn && isDigital ? '#1B1F29' : undefined,
                borderColor: !sustainOn && isDigital ? 'rgba(255,255,255,0.12)' : undefined,
                color: !sustainOn && isDigital ? panelInk : undefined,
              }}
              onClick={() => void toggleSustain()}
            >
              延音踏板：{sustainOn ? '开' : '关'}
            </button>
            <button
              type="button"
              className={`icon-btn ${softOn ? 'gold-active' : ''}`}
              style={{
                minHeight: 34,
                fontSize: '0.78rem',
                background: !softOn && isDigital ? '#1B1F29' : undefined,
                borderColor: !softOn && isDigital ? 'rgba(255,255,255,0.12)' : undefined,
                color: !softOn && isDigital ? panelInk : undefined,
              }}
              onClick={() => void toggleSoft()}
            >
              柔音：{softOn ? '开' : '关'}
            </button>
          </div>
        </div>

        {/* Expandable Settings & Hardware Drawer inline */}
        {showControls && (
          <div
            style={{
              padding: '12px 14px',
              borderRadius: 12,
              background: isDigital ? '#1A1E28' : '#FFFFFF',
              border: isDigital ? '1px solid rgba(255,255,255,0.1)' : '1px solid var(--border-subtle)',
              marginBottom: 10,
              display: 'flex',
              flexDirection: 'column',
              gap: 12,
            }}
          >
            {/* Volume */}
            <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
              <Volume2 size={16} />
              <span style={{ fontSize: '0.82rem', minWidth: 42 }}>音量</span>
              <input
                type="range"
                min={0}
                max={100}
                value={Math.round(settings.volume * 100)}
                onChange={(e) => updateSettings({ volume: Number(e.target.value) / 100 })}
                style={{ flex: 1, accentColor: '#B68842' }}
                aria-label="调节钢琴音量"
              />
              <span className="tabular-nums" style={{ fontSize: '0.8rem', minWidth: 36, textAlign: 'right' }}>
                {Math.round(settings.volume * 100)}%
              </span>
            </div>

            {/* Key width & Labels */}
            <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'space-between', gap: 10 }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                <span style={{ fontSize: '0.8rem', color: subInk }}>手机键宽：</span>
                {(['wide', 'standard', 'compact'] as KeyWidthPreset[]).map((preset) => (
                  <button
                    key={preset}
                    type="button"
                    className={`icon-btn ${settings.keyWidth === preset ? 'gold-active' : ''}`}
                    style={{
                      minHeight: 30,
                      padding: '0 9px',
                      fontSize: '0.75rem',
                    }}
                    onClick={() => updateSettings({ keyWidth: preset })}
                  >
                    {preset === 'wide' ? '宽大 7键' : preset === 'standard' ? '标准 8键' : '紧凑 10键'}
                  </button>
                ))}
              </div>

              <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
                <button
                  type="button"
                  className={`icon-btn ${settings.showNoteLabels ? 'gold-active' : ''}`}
                  style={{ minHeight: 30, fontSize: '0.75rem' }}
                  onClick={() => updateSettings({ showNoteLabels: !settings.showNoteLabels })}
                >
                  音名标签：{settings.showNoteLabels ? '显示' : '隐藏'}
                </button>
                <button
                  type="button"
                  className={`icon-btn ${settings.showSolfege ? 'gold-active' : ''}`}
                  style={{ minHeight: 30, fontSize: '0.75rem' }}
                  onClick={() => updateSettings({ showSolfege: !settings.showSolfege })}
                >
                  唱名 Do/Re：{settings.showSolfege ? '开' : '关'}
                </button>
              </div>
            </div>

            {/* Extra utilities row */}
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, alignItems: 'center', justifyContent: 'space-between' }}>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
                <button
                  type="button"
                  className={`icon-btn ${showHardware ? 'gold-active' : ''}`}
                  style={{ minHeight: 32, fontSize: '0.76rem' }}
                  onClick={() => setShowHardware((v) => !v)}
                >
                  <Cable size={14} /> MIDI / <Mic size={14} /> 麦克风
                </button>
                <button
                  type="button"
                  className={`icon-btn ${showPcHelp ? 'gold-active' : ''}`}
                  style={{ minHeight: 32, fontSize: '0.76rem' }}
                  onClick={() => setShowPcHelp((v) => !v)}
                >
                  <KeyboardIcon size={14} /> 电脑键位
                </button>
              </div>
              <button
                type="button"
                className="icon-btn"
                style={{ minHeight: 32, fontSize: '0.76rem' }}
                onClick={handleReset}
              >
                <RotateCcw size={14} /> 重置默认
              </button>
            </div>

            {showPcHelp && (
              <div style={{ fontSize: '0.76rem', color: subInk, lineHeight: 1.6 }}>
                <strong>电脑键盘弹奏（当前基准：{midiToNoteName(pcBaseMidi)}）：</strong>
                中排 <code>A S D F G H J K L ;</code> 对应白键，上排 <code>W E T Y U O P</code> 对应黑键；
                底排 <code>Z–M</code> 为低八度白键；按 <code>[</code> / <code>]</code> 升降八度，按住 <code>空格键</code> 踩延音踏板。
              </div>
            )}

            <div style={{ fontSize: '0.72rem', color: subInk }}>
              提示：触屏支持多指和弦与踏板/自然衰减模拟，不模拟真实机械钢琴的物理重力力度感应；连接外接 MIDI 电钢琴时将自动启用真实力度响应。
            </div>
          </div>
        )}

        {showHardware && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 10, marginBottom: 10, color: '#141518' }}>
            <MidiStatusPanel />
            <MicPitchPanel
              compact
              onDetectedMidi={(midi) => {
                setExternalMidis([midi]);
              }}
            />
          </div>
        )}
      </div>

      {/* Bottom Anchored 88-Key Playable Piano */}
      <div style={{ marginTop: 'auto' }}>
        <PianoKeyboard
          mode={settings.pianoMode}
          showNoteLabels={settings.showNoteLabels}
          showSolfege={settings.showSolfege}
          keyWidthPreset={settings.keyWidth}
          overviewMode={overviewMode}
          height={keyboardHeight}
          initialCenterMidi={64}
          externalActiveMidis={externalMidis}
          onNoteOn={(m) => {
            addActive(m);
            if (overviewMode) {
              showToast(`已试听 ${midiToNoteName(m)}，点击“退出总览”可大键弹奏`);
            }
          }}
          onNoteOff={removeActive}
          onVisibleRangeChange={(txt) => setRangeLabel(txt)}
          jumpToMidiRequest={jumpReq}
        />
      </div>
    </div>
  );
};
