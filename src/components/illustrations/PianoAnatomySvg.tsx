import React, { useState } from 'react';
import { Volume2 } from 'lucide-react';
import { pianoEngine } from '../../audio/pianoEngine';

interface AnatomyPart {
  id: string;
  name: string;
  en: string;
  role: string;
  detail: string;
  demoMidi: number;
}

const PARTS: AnatomyPart[] = [
  {
    id: 'key',
    name: '琴键（杠杆起点）',
    en: 'Key',
    role: '接收手指下压动作的木质长杠杆',
    detail: '你看到的黑白键只是一根长约 35–45 厘米木质杠杆的前端。手指下压前端时，后端会翘起，把力量精准传递给内部的击弦机。',
    demoMidi: 60,
  },
  {
    id: 'action',
    name: '键盘机械结构（击弦机）',
    en: 'Action Mechanism',
    role: '由数百个精密联动零件组成的“放大器”',
    detail: '包含联动杆、顶杆与擒纵结构。它的精妙之处在于：把琴槌猛推向琴弦后立刻“脱开”，让琴槌击弦后能瞬间弹回，不会压死琴弦的振动。',
    demoMidi: 64,
  },
  {
    id: 'hammer',
    name: '琴槌',
    en: 'Hammer',
    role: '包裹高密度羊毛毡的敲击头',
    detail: '手指按得越轻，琴槌敲弦越柔和；按得越果断，敲击速度越快，声音越洪亮。羊毛毡的弹性造就了钢琴温暖而有层次的音色。',
    demoMidi: 67,
  },
  {
    id: 'string',
    name: '琴弦',
    en: 'Strings',
    role: '高张力钢丝弦与缠铜低音弦',
    detail: '整台钢琴共有 200 多根琴弦，总拉力可达 16–20 吨！高音区每个音由 3 根细短弦齐鸣，中音 2–3 根，低音则是粗长的缠铜弦。',
    demoMidi: 48,
  },
  {
    id: 'damper',
    name: '制音器',
    en: 'Damper',
    role: '负责让琴弦停止振动的毛毡小块',
    detail: '不按键时制音器紧贴琴弦；按下琴键时它随之抬起让弦自由发声；松开琴键后它立刻落回琴弦消音。高音最上方约 18 个音因为余音极短，没有制音器。',
    demoMidi: 72,
  },
  {
    id: 'soundboard',
    name: '音板',
    en: 'Soundboard',
    role: '钢琴的“天然共鸣音箱”',
    detail: '通常由云杉木制成的大面积微拱木板。单靠琴弦直接振动声音很小，琴弦振动通过弦码传导至整块音板，才放大出丰满宏亮的共鸣。',
    demoMidi: 55,
  },
  {
    id: 'pedal',
    name: '踏板连杆系统',
    en: 'Pedal System',
    role: '用脚控制延音与音色的机械连杆',
    detail: '最常用的右踏板（延音踏板）会一次性抬起全琴所有制音器，即使手指离开琴键，琴弦依然持续共鸣，让旋律连贯而富有空间感。',
    demoMidi: 60,
  },
];

export const PianoAnatomySvg: React.FC = () => {
  const [selectedId, setSelectedId] = useState<string>('hammer');
  const [strikeAnim, setStrikeAnim] = useState(false);

  const selected = PARTS.find((p) => p.id === selectedId) ?? PARTS[0];

  const handleSelect = async (part: AnatomyPart) => {
    setSelectedId(part.id);
    await pianoEngine.unlock();
    setStrikeAnim(true);
    if (part.id === 'pedal') {
      pianoEngine.playChord([48, 55, 60, 64, 67], 1600, 0.78);
    } else {
      pianoEngine.playNoteForDuration(part.demoMidi, 900, 0.82);
    }
    window.setTimeout(() => setStrikeAnim(false), 380);
  };

  return (
    <div className="editorial-panel" style={{ padding: 14 }}>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 10 }}>
        <span style={{ fontSize: '0.82rem', fontWeight: 600, color: 'var(--ink-secondary)' }}>
          交互示意图：点击图中各部件查看原理并试听
        </span>
        <button
          type="button"
          className="btn btn-sm btn-secondary"
          onClick={() => void handleSelect(selected)}
        >
          <Volume2 size={14} /> 演示击弦
        </button>
      </div>

      <svg
        viewBox="0 0 640 310"
        style={{
          width: '100%',
          height: 'auto',
          borderRadius: 12,
          background: '#F7F3EC',
          border: '1px solid var(--border-hairline)',
        }}
        role="img"
        aria-label="钢琴内部击弦机械结构交互剖面图"
      >
        {/* Soundboard background curve */}
        <g onClick={() => void handleSelect(PARTS[5])} style={{ cursor: 'pointer' }}>
          <path
            d="M 280 250 Q 450 225 605 238 L 605 262 Q 450 250 280 272 Z"
            fill={selectedId === 'soundboard' ? '#C79A52' : '#D9C29C'}
            stroke="#8B6A37"
            strokeWidth="2"
          />
          <text x="442" y="256" textAnchor="middle" fontSize="13" fontWeight="600" fill="#3B2B12">
            云杉木音板 (Soundboard)
          </text>
        </g>

        {/* Strings */}
        <g onClick={() => void handleSelect(PARTS[3])} style={{ cursor: 'pointer' }}>
          <line
            x1="275"
            y1="92"
            x2="605"
            y2="92"
            stroke={selectedId === 'string' ? '#B68842' : '#4C515C'}
            strokeWidth={strikeAnim ? '5' : '3.5'}
          />
          <line
            x1="275"
            y1="100"
            x2="605"
            y2="100"
            stroke={selectedId === 'string' ? '#B68842' : '#6A707E'}
            strokeWidth="2"
          />
          {/* Bridge connecting string to soundboard */}
          <rect x="520" y="92" width="16" height="148" rx="3" fill="#A6824B" opacity="0.7" />
          <text x="530" y="76" textAnchor="middle" fontSize="12" fontWeight="600" fill="#2F3238">
            高张力琴弦
          </text>
        </g>

        {/* Damper */}
        <g
          onClick={() => void handleSelect(PARTS[4])}
          style={{
            cursor: 'pointer',
            transform: strikeAnim ? 'translateY(-14px)' : 'translateY(0)',
            transition: 'transform 0.16s ease',
          }}
        >
          <rect
            x="408"
            y="60"
            width="44"
            height="28"
            rx="5"
            fill={selectedId === 'damper' ? '#B68842' : '#8C2D2D'}
          />
          <line x1="430" y1="88" x2="430" y2="178" stroke="#5A5D66" strokeWidth="3" />
          <text x="430" y="48" textAnchor="middle" fontSize="12" fontWeight="600" fill="#6E2020">
            制音器
          </text>
        </g>

        {/* Hammer */}
        <g
          onClick={() => void handleSelect(PARTS[2])}
          style={{
            cursor: 'pointer',
            transformOrigin: '300px 158px',
            transform: strikeAnim ? 'rotate(-24deg)' : 'rotate(0deg)',
            transition: 'transform 0.12s ease-out',
          }}
        >
          <line x1="300" y1="158" x2="352" y2="118" stroke="#7A5B30" strokeWidth="6" strokeLinecap="round" />
          <ellipse
            cx="358"
            cy="112"
            rx="16"
            ry="12"
            fill={selectedId === 'hammer' ? '#DFC28C' : '#FAF7F0'}
            stroke={selectedId === 'hammer' ? '#9B6C22' : '#4A4D55'}
            strokeWidth="2.5"
          />
          <text x="358" y="84" textAnchor="middle" fontSize="12" fontWeight="600" fill="#141518">
            羊毛毡琴槌
          </text>
        </g>

        {/* Action Mechanism */}
        <g onClick={() => void handleSelect(PARTS[1])} style={{ cursor: 'pointer' }}>
          <rect
            x="235"
            y="148"
            width="92"
            height="58"
            rx="10"
            fill={selectedId === 'action' ? '#F5E3BD' : '#E8E3D9'}
            stroke={selectedId === 'action' ? '#B68842' : '#8B877E'}
            strokeWidth="2"
          />
          <circle cx="262" cy="176" r="8" fill="#5D606A" />
          <circle cx="300" cy="162" r="7" fill="#B68842" />
          <line x1="262" y1="176" x2="300" y2="162" stroke="#3D4048" strokeWidth="4" />
          <text x="281" y="222" textAnchor="middle" fontSize="12" fontWeight="600" fill="#2A2D34">
            击弦机联动
          </text>
        </g>

        {/* Key Lever */}
        <g
          onClick={() => void handleSelect(PARTS[0])}
          style={{
            cursor: 'pointer',
            transformOrigin: '160px 212px',
            transform: strikeAnim ? 'rotate(-3.5deg)' : 'rotate(0deg)',
            transition: 'transform 0.1s ease',
          }}
        >
          <rect
            x="28"
            y="196"
            width="245"
            height="24"
            rx="4"
            fill={selectedId === 'key' ? '#F7E7C4' : '#FFFFFF'}
            stroke={selectedId === 'key' ? '#B68842' : '#737680'}
            strokeWidth="2"
          />
          {/* Black key cap */}
          <rect x="92" y="182" width="52" height="16" rx="3" fill="#18191D" />
          {/* Balance pin fulcrum */}
          <polygon points="152,222 168,222 160,238" fill="#8B6A37" />
          <text x="90" y="252" textAnchor="middle" fontSize="12" fontWeight="600" fill="#141518">
            琴键杠杆（支点）
          </text>
        </g>

        {/* Pedal Linkage */}
        <g onClick={() => void handleSelect(PARTS[6])} style={{ cursor: 'pointer' }}>
          <path
            d="M 188 282 L 265 282 L 265 268 L 430 184"
            fill="none"
            stroke={selectedId === 'pedal' ? '#B68842' : '#7E7A72'}
            strokeWidth="3.5"
            strokeDasharray="6 4"
          />
          <rect
            x="148"
            y="272"
            width="64"
            height="20"
            rx="8"
            fill={selectedId === 'pedal' ? '#C79A52' : '#B89758'}
            stroke="#6E5120"
            strokeWidth="1.5"
          />
          <text x="180" y="305" textAnchor="middle" fontSize="11.5" fontWeight="600" fill="#6E5120">
            踏板连杆
          </text>
        </g>
      </svg>

      {/* Quick Part Selector Pills */}
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6, marginTop: 12 }}>
        {PARTS.map((p) => (
          <button
            key={p.id}
            type="button"
            className={`icon-btn ${selectedId === p.id ? 'active' : ''}`}
            style={{ minHeight: 32, padding: '0 10px', fontSize: '0.76rem' }}
            onClick={() => void handleSelect(p)}
          >
            {p.name.split('（')[0]}
          </button>
        ))}
      </div>

      {/* Explanation Panel */}
      <div
        style={{
          marginTop: 12,
          padding: '12px 14px',
          borderRadius: 12,
          background: 'var(--bg-subtle)',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'baseline', gap: 8, flexWrap: 'wrap' }}>
          <strong style={{ fontSize: '0.96rem' }}>{selected.name}</strong>
          <span style={{ fontSize: '0.76rem', color: 'var(--gold)', fontWeight: 600 }}>{selected.en}</span>
        </div>
        <div style={{ fontSize: '0.82rem', color: 'var(--ink-secondary)', marginTop: 3, fontWeight: 500 }}>
          作用：{selected.role}
        </div>
        <p style={{ fontSize: '0.85rem', color: 'var(--ink-primary)', marginTop: 6, lineHeight: 1.65 }}>
          {selected.detail}
        </p>
      </div>
    </div>
  );
};
