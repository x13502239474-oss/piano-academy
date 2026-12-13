import React, { useEffect, useState } from 'react';
import { Cable, CheckCircle2, Info } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { midiToNoteName } from '../../audio/musicTheory';

export const MidiStatusPanel: React.FC = () => {
  const { midiState, connectMidi, subscribeMidiNote } = useApp();
  const [lastNote, setLastNote] = useState<string | null>(null);

  useEffect(() => {
    return subscribeMidiNote((ev) => {
      if (ev.type === 'noteon' && ev.midi !== undefined) {
        setLastNote(`${midiToNoteName(ev.midi)} (MIDI ${ev.midi})`);
      }
    });
  }, [subscribeMidiNote]);

  const unsupported = midiState.status === 'unsupported';
  const connected = midiState.status === 'connected';

  return (
    <div className="editorial-panel" style={{ padding: '16px' }}>
      <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', gap: 10 }}>
        <div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 6, fontWeight: 600, fontSize: '0.92rem' }}>
            <Cable size={16} />
            <span>外接真实电钢琴（Web MIDI）</span>
          </div>
          <p style={{ marginTop: 4, fontSize: '0.78rem', color: 'var(--ink-secondary)', lineHeight: 1.5 }}>
            {midiState.message}
          </p>
        </div>

        {!unsupported && (
          <button
            type="button"
            className={`btn btn-sm ${connected ? 'btn-secondary' : 'btn-primary'}`}
            onClick={() => void connectMidi()}
            style={{ flexShrink: 0 }}
          >
            {connected ? '重新扫描' : '连接 MIDI'}
          </button>
        )}
      </div>

      {unsupported && (
        <div
          style={{
            marginTop: 10,
            padding: '10px 12px',
            borderRadius: 10,
            background: 'var(--bg-subtle)',
            fontSize: '0.76rem',
            color: 'var(--ink-secondary)',
            display: 'flex',
            gap: 8,
            alignItems: 'flex-start',
          }}
        >
          <Info size={15} style={{ flexShrink: 0, marginTop: 2 }} />
          <span>
            平台兼容性提示：我们检测到当前浏览器未开放 Web MIDI 接口（例如 iOS Safari）。此处已完整预留扩展协议，您在桌面 Chrome/Edge 或支持 USB-MIDI 的 Android Chrome 打开即可无缝识别真实按键。
          </span>
        </div>
      )}

      {connected && (
        <div style={{ marginTop: 12, display: 'flex', flexDirection: 'column', gap: 8 }}>
          {midiState.devices.length > 0 ? (
            midiState.devices.map((dev) => (
              <div
                key={dev.id}
                style={{
                  padding: '8px 12px',
                  borderRadius: 10,
                  background: 'var(--success-soft)',
                  color: 'var(--success)',
                  fontSize: '0.82rem',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                }}
              >
                <span style={{ display: 'flex', alignItems: 'center', gap: 6, fontWeight: 600 }}>
                  <CheckCircle2 size={15} />
                  {dev.name}
                </span>
                <span style={{ fontSize: '0.74rem' }}>{dev.manufacturer}</span>
              </div>
            ))
          ) : (
            <div style={{ fontSize: '0.78rem', color: 'var(--ink-muted)' }}>
              尚未检测到 MIDI 输入设备。插上电钢琴 USB-B / Type-C 线后会自动识别。
            </div>
          )}

          {lastNote && (
            <div style={{ fontSize: '0.8rem', color: 'var(--ink-secondary)' }}>
              最近收到的真实按键：<strong style={{ color: 'var(--gold)' }}>{lastNote}</strong>
            </div>
          )}
        </div>
      )}
    </div>
  );
};
