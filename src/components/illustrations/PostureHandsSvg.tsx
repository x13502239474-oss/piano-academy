import React from 'react';

export const PostureSittingSvg: React.FC = () => (
  <div className="editorial-panel" style={{ padding: 14 }}>
    <svg viewBox="0 0 600 230" style={{ width: '100%', height: 'auto', borderRadius: 10, background: '#F7F3EC' }}>
      {/* Piano body */}
      <rect x="380" y="34" width="175" height="176" rx="8" fill="#1F2127" />
      <rect x="342" y="114" width="46" height="14" rx="2" fill="#FFFFFF" stroke="#888" />
      <rect x="355" y="110" width="22" height="7" rx="1" fill="#141518" />
      {/* Bench */}
      <rect x="135" y="152" width="96" height="14" rx="4" fill="#2A2826" />
      <line x1="148" y1="166" x2="148" y2="210" stroke="#2A2826" strokeWidth="6" />
      <line x1="218" y1="166" x2="218" y2="210" stroke="#2A2826" strokeWidth="6" />
      {/* Floor */}
      <line x1="40" y1="210" x2="570" y2="210" stroke="#C5BEB2" strokeWidth="2" />
      {/* Pianist silhouette (clean geometric editorial diagram) */}
      <circle cx="210" cy="52" r="18" fill="#C79A52" />
      {/* Straight torso leaning slightly forward */}
      <line x1="210" y1="70" x2="196" y2="146" stroke="#141518" strokeWidth="14" strokeLinecap="round" />
      {/* Thigh & shin 90 deg, feet flat */}
      <line x1="196" y1="146" x2="275" y2="146" stroke="#363942" strokeWidth="13" strokeLinecap="round" />
      <line x1="275" y1="146" x2="282" y2="206" stroke="#363942" strokeWidth="11" strokeLinecap="round" />
      <line x1="282" y1="206" x2="310" y2="206" stroke="#141518" strokeWidth="8" strokeLinecap="round" />
      {/* Upper arm & horizontal forearm */}
      <line x1="208" y1="86" x2="255" y2="119" stroke="#B68842" strokeWidth="10" strokeLinecap="round" />
      <line x1="255" y1="119" x2="346" y2="118" stroke="#B68842" strokeWidth="9" strokeLinecap="round" />
      {/* Dashed horizontal level indicator */}
      <line x1="245" y1="118" x2="390" y2="118" stroke="#2C7A58" strokeWidth="1.8" strokeDasharray="5 4" />
      {/* Callouts */}
      <text x="64" y="56" fontSize="12" fontWeight="600" fill="#141518">① 背部自然挺直</text>
      <text x="64" y="75" fontSize="11" fill="#5D6068">坐琴凳前 1/2 处</text>
      <text x="235" y="102" fontSize="12" fontWeight="600" fill="#2C7A58">② 小臂与白键基本水平</text>
      <text x="238" y="188" fontSize="12" fontWeight="600" fill="#141518">③ 双脚平放地面</text>
      <text x="415" y="96" fontSize="12" fontWeight="600" fill="#F5F2EB">对准中央 C</text>
    </svg>
  </div>
);

export const HandFingersSvg: React.FC = () => (
  <div className="editorial-panel" style={{ padding: 14 }}>
    <svg viewBox="0 0 600 220" style={{ width: '100%', height: 'auto', borderRadius: 10, background: '#F7F3EC' }}>
      {/* Left Hand */}
      <text x="150" y="28" textAnchor="middle" fontSize="14" fontWeight="700" fill="#2F6396">
        左手（LH）编号：由右向左 1 → 5
      </text>
      {/* Palm */}
      <rect x="92" y="114" width="114" height="72" rx="34" fill="#E8EEF5" stroke="#2F6396" strokeWidth="2" />
      {/* Fingers: 5, 4, 3, 2, 1 */}
      {[
        { x: 96, y: 74, h: 52, n: '5', label: '小指' },
        { x: 122, y: 56, h: 66, n: '4', label: '无名' },
        { x: 148, y: 46, h: 74, n: '3', label: '中指' },
        { x: 174, y: 58, h: 64, n: '2', label: '食指' },
        { x: 205, y: 98, h: 46, n: '1', label: '拇指' },
      ].map((f) => (
        <g key={`l-${f.n}`}>
          <rect x={f.x - 10} y={f.y} width="20" height={f.h} rx="10" fill="#FFFFFF" stroke="#2F6396" strokeWidth="2" />
          <circle cx={f.x} cy={f.y + 12} r="9" fill="#2F6396" />
          <text x={f.x} y={f.y + 16} textAnchor="middle" fontSize="11" fontWeight="700" fill="#FFFFFF">
            {f.n}
          </text>
        </g>
      ))}
      <text x="150" y="206" textAnchor="middle" fontSize="11.5" fill="#494C54">
        左手常负责低音谱号与和声伴奏
      </text>

      {/* Center Divider */}
      <line x1="300" y1="22" x2="300" y2="202" stroke="rgba(20,21,24,0.12)" strokeDasharray="4 4" />

      {/* Right Hand */}
      <text x="450" y="28" textAnchor="middle" fontSize="14" fontWeight="700" fill="#8C6323">
        右手（RH）编号：由左向右 1 → 5
      </text>
      <rect x="394" y="114" width="114" height="72" rx="34" fill="#F8EFE0" stroke="#B68842" strokeWidth="2" />
      {[
        { x: 395, y: 98, h: 46, n: '1' },
        { x: 426, y: 58, h: 64, n: '2' },
        { x: 452, y: 46, h: 74, n: '3' },
        { x: 478, y: 56, h: 66, n: '4' },
        { x: 504, y: 74, h: 52, n: '5' },
      ].map((f) => (
        <g key={`r-${f.n}`}>
          <rect x={f.x - 10} y={f.y} width="20" height={f.h} rx="10" fill="#FFFFFF" stroke="#B68842" strokeWidth="2" />
          <circle cx={f.x} cy={f.y + 12} r="9" fill="#B68842" />
          <text x={f.x} y={f.y + 16} textAnchor="middle" fontSize="11" fontWeight="700" fill="#FFFFFF">
            {f.n}
          </text>
        </g>
      ))}
      <text x="450" y="206" textAnchor="middle" fontSize="11.5" fill="#494C54">
        右手常负责高音谱号与主旋律（两手大拇指均为 1 指）
      </text>
    </svg>
  </div>
);

export const PedalsDiagramSvg: React.FC = () => (
  <div className="editorial-panel" style={{ padding: 14 }}>
    <svg viewBox="0 0 600 185" style={{ width: '100%', height: 'auto', borderRadius: 10, background: '#1A1B20' }}>
      <rect x="90" y="18" width="420" height="32" rx="6" fill="#2A2C34" />
      <text x="300" y="39" textAnchor="middle" fontSize="12.5" fill="#DFC28C" fontWeight="600">
        现代标准三踏板布局（从左到右）
      </text>

      {[
        { x: 170, title: '柔音踏板', en: 'Una Corda (左)', desc: '音量变轻、音色更柔和' },
        { x: 300, title: '持续音踏板', en: 'Sostenuto (中)', desc: '只延长踩下瞬间按住的音' },
        { x: 430, title: '延音踏板 ★', en: 'Sustain / Damper (右)', desc: '最常用！抬起全部制音器' },
      ].map((p, idx) => (
        <g key={p.title}>
          <rect
            x={p.x - 16}
            y="54"
            width="32"
            height="62"
            rx="14"
            fill={idx === 2 ? '#DFC28C' : '#A68B5B'}
            stroke="#594623"
            strokeWidth="2"
          />
          <text x={p.x} y="138" textAnchor="middle" fontSize="13" fontWeight="700" fill="#FAF8F5">
            {p.title}
          </text>
          <text x={p.x} y="155" textAnchor="middle" fontSize="10.5" fill="#DFC28C">
            {p.en}
          </text>
          <text x={p.x} y="172" textAnchor="middle" fontSize="10.5" fill="#A4A8B3">
            {p.desc}
          </text>
        </g>
      ))}
    </svg>
  </div>
);

export const NoteValuesSvg: React.FC = () => (
  <div className="editorial-panel" style={{ padding: 14 }}>
    <div style={{ fontSize: '0.8rem', fontWeight: 600, color: 'var(--ink-secondary)', marginBottom: 10 }}>
      音符时值比例关系（以 4/4 拍四分音符为一拍计）
    </div>
    <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
      {[
        { name: '全音符', symbol: '𝅝', beats: '4 拍', ratio: '100%', count: 1 },
        { name: '二分音符', symbol: '𝅗𝅥', beats: '2 拍', ratio: '50%', count: 2 },
        { name: '四分音符', symbol: '♩', beats: '1 拍', ratio: '25%', count: 4 },
        { name: '八分音符', symbol: '♪', beats: '半拍 (0.5)', ratio: '12.5%', count: 8 },
        { name: '十六分音符', symbol: '♬', beats: '1/4 拍 (0.25)', ratio: '6.25%', count: 8 },
      ].map((row) => (
        <div key={row.name} style={{ display: 'grid', gridTemplateColumns: '94px 1fr 68px', alignItems: 'center', gap: 8 }}>
          <div style={{ fontSize: '0.8rem', fontWeight: 600 }}>{row.name}</div>
          <div style={{ display: 'flex', gap: 3 }}>
            {Array.from({ length: row.count }).map((_, i) => (
              <div
                key={i}
                style={{
                  flex: 1,
                  height: 24,
                  borderRadius: 6,
                  background: i === 0 ? 'var(--gold-soft)' : 'var(--bg-subtle)',
                  border: i === 0 ? '1px solid var(--gold-border)' : '1px solid var(--border-hairline)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  fontSize: '0.78rem',
                  color: 'var(--ink-primary)',
                }}
              >
                {row.symbol}
              </div>
            ))}
          </div>
          <div style={{ fontSize: '0.74rem', color: 'var(--ink-muted)', textAlign: 'right' }}>{row.beats}</div>
        </div>
      ))}
    </div>
  </div>
);

export const RestsChartSvg: React.FC = () => (
  <div className="editorial-panel" style={{ padding: 14 }}>
    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(105px, 1fr))', gap: 8 }}>
      {[
        { name: '全休止符', beats: '休止 4 拍', shape: '挂在第四线下方（像倒扣的帽子）', sym: '𝄻' },
        { name: '二分休止符', beats: '休止 2 拍', shape: '放在第三线上方（像正放的礼帽）', sym: '𝄼' },
        { name: '四分休止符', beats: '休止 1 拍', shape: '像一道闪电或竖着的鸟翼', sym: '𝄽' },
        { name: '八分休止符', beats: '休止半拍', shape: '一条小尾巴，像数字 7', sym: '𝄾' },
        { name: '十六分休止符', beats: '休止 1/4 拍', shape: '两条小尾巴', sym: '𝄿' },
      ].map((r) => (
        <div
          key={r.name}
          style={{
            padding: 10,
            borderRadius: 10,
            background: 'var(--bg-subtle)',
            textAlign: 'center',
          }}
        >
          <div style={{ fontSize: '1.65rem', lineHeight: 1.2, marginBottom: 4 }}>{r.sym}</div>
          <div style={{ fontSize: '0.82rem', fontWeight: 700 }}>{r.name}</div>
          <div style={{ fontSize: '0.72rem', color: 'var(--gold)', fontWeight: 600 }}>{r.beats}</div>
          <div style={{ fontSize: '0.7rem', color: 'var(--ink-muted)', marginTop: 4 }}>{r.shape}</div>
        </div>
      ))}
    </div>
  </div>
);

export const TimeSignaturesSvg: React.FC = () => (
  <div className="editorial-panel" style={{ padding: 14 }}>
    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(150px, 1fr))', gap: 10 }}>
      {[
        { sig: '2/4 拍', feel: '进行曲感 · 强—弱', dots: ['强', '弱'] },
        { sig: '3/4 拍', feel: '圆舞曲感 · 强—弱—弱', dots: ['强', '弱', '弱'] },
        { sig: '4/4 拍', feel: '最常见 · 强—弱—次强—弱', dots: ['强', '弱', '次', '弱'] },
      ].map((t) => (
        <div key={t.sig} style={{ padding: 12, borderRadius: 10, background: 'var(--bg-subtle)' }}>
          <div style={{ fontSize: '1.05rem', fontWeight: 700, fontFamily: 'var(--font-serif)' }}>{t.sig}</div>
          <div style={{ fontSize: '0.75rem', color: 'var(--ink-secondary)', marginTop: 2 }}>{t.feel}</div>
          <div style={{ display: 'flex', gap: 6, marginTop: 10 }}>
            {t.dots.map((d, i) => (
              <span
                key={i}
                style={{
                  width: 28,
                  height: 28,
                  borderRadius: '999px',
                  display: 'inline-flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  fontSize: '0.72rem',
                  fontWeight: 700,
                  background:
                    d === '强' ? '#141518' : d === '次' ? '#B68842' : '#FFFFFF',
                  color: d === '强' || d === '次' ? '#FFFFFF' : '#5D6068',
                  border: '1px solid var(--border-subtle)',
                }}
              >
                {d}
              </span>
            ))}
          </div>
        </div>
      ))}
    </div>
  </div>
);

export const KeySignaturesSvg: React.FC = () => (
  <div className="editorial-panel" style={{ padding: 14 }}>
    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(135px, 1fr))', gap: 8 }}>
      {[
        { name: 'C 大调 / A 小调', sign: '无升降号', keys: '全白键' },
        { name: 'G 大调', sign: '1 个升号 (#)', keys: '遇 F 弹 F#' },
        { name: 'D 大调', sign: '2 个升号 (##)', keys: '遇 F、C 弹 F#、C#' },
        { name: 'F 大调', sign: '1 个降号 (b)', keys: '遇 B 弹 Bb' },
      ].map((k) => (
        <div key={k.name} style={{ padding: 10, borderRadius: 10, background: 'var(--bg-subtle)' }}>
          <div style={{ fontSize: '0.86rem', fontWeight: 700 }}>{k.name}</div>
          <div style={{ fontSize: '0.76rem', color: 'var(--gold)', fontWeight: 600, marginTop: 2 }}>{k.sign}</div>
          <div style={{ fontSize: '0.72rem', color: 'var(--ink-secondary)', marginTop: 4 }}>{k.keys}</div>
        </div>
      ))}
    </div>
  </div>
);
