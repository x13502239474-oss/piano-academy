import React from 'react';
import {
  Activity,
  ChevronRight,
  Ear,
  FileMusic,
  Hand,
  KeyRound,
  TrendingUp,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import type { DrillType } from '../types';

export const DRILL_META: {
  id: DrillType;
  title: string;
  subtitle: string;
  badge: string;
  instructions: string;
  Icon: React.FC<{ size?: number }>;
}[] = [
  {
    id: 'find-key',
    title: '练习一 · 认识琴键',
    subtitle: '根据随机音名在虚拟键盘精准找到对应琴键',
    badge: '键盘定位',
    instructions: '系统将给出目标音名（如 F4、C#4），请直接在下方虚拟钢琴或外接 MIDI 键盘按下对应琴键。',
    Icon: KeyRound,
  },
  {
    id: 'ear-training',
    title: '练习二 · 听音辨音',
    subtitle: '聆听真实三角钢琴音色，训练音高记忆与耳力',
    badge: '视唱练耳',
    instructions: '点击试听系统播放的钢琴音符（可先听中央 C 参考音），然后点选正确音名或按下对应琴键。',
    Icon: Ear,
  },
  {
    id: 'staff-reading',
    title: '练习三 · 五线谱识别',
    subtitle: '看五线谱实时在钢琴上弹出来，建立识谱反射',
    badge: '谱键联动',
    instructions: '观察五线谱显示的音符位置，在下方钢琴键盘按下匹配琴键（或点选音名），答错会立刻高亮正确位置。',
    Icon: FileMusic,
  },
  {
    id: 'fingering',
    title: '练习四 · 指法练习',
    subtitle: '按照左右手 1–5 编号提示逐音弹奏指法组合',
    badge: '手型指法',
    instructions: '按照上方提示的“手别 + 手指编号（1–5）”在键盘依次弹奏目标音符，养成规范指法习惯。',
    Icon: Hand,
  },
  {
    id: 'scales',
    title: '练习五 · 音阶练习',
    subtitle: '按顺序完整弹奏 C/G/D/F 大调与 A 小调音阶',
    badge: '调性穿指',
    instructions: '对照上方音阶顺序与穿指指法提示，在下方钢琴依次弹出整组音阶，系统逐音实时校验。',
    Icon: TrendingUp,
  },
  {
    id: 'rhythm',
    title: '练习六 · 节奏训练',
    subtitle: '配合高精度节拍器，按节奏型击打测算拍准度',
    badge: '节拍律动',
    instructions: '先听 1 小节预备拍，随后按照屏幕亮起的强弱与节奏点点击打拍区（或按空格键），系统计算每拍毫秒误差。',
    Icon: Activity,
  },
];

export const PracticeHubPage: React.FC = () => {
  const { progress, navigate } = useApp();

  const getStats = (type: DrillType) => {
    const records = progress.practiceHistory.filter((r) => r.drillType === type);
    if (records.length === 0) return null;
    const best = Math.max(...records.map((r) => r.accuracy));
    return { count: records.length, best };
  };

  return (
    <div style={{ paddingTop: 12 }}>
      <div style={{ marginBottom: 18 }}>
        <div className="section-eyebrow">INTERACTIVE DRILLS</div>
        <h1 className="section-heading" style={{ fontSize: '1.45rem', marginTop: 2 }}>
          互动专项练习
        </h1>
        <p style={{ fontSize: '0.86rem', color: 'var(--ink-secondary)', marginTop: 4 }}>
          每项训练均与真实采样钢琴、五线谱或高精度节拍器实时联动，支持三档难度递进。
        </p>
      </div>

      <div className="hairline-list">
        {DRILL_META.map(({ id, title, subtitle, badge, Icon }) => {
          const stats = getStats(id);
          return (
            <button
              key={id}
              type="button"
              className="hairline-row"
              onClick={() => navigate({ tab: 'learn', view: 'practice-session', paramId: id })}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: 14, minWidth: 0 }}>
                <div
                  style={{
                    width: 42,
                    height: 42,
                    borderRadius: 12,
                    background: 'var(--gold-soft)',
                    color: '#825B1E',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    flexShrink: 0,
                  }}
                >
                  <Icon size={20} />
                </div>
                <div style={{ minWidth: 0 }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
                    <span style={{ fontWeight: 600, fontSize: '0.96rem' }}>{title}</span>
                    <span className="badge badge-neutral">{badge}</span>
                  </div>
                  <div style={{ fontSize: '0.8rem', color: 'var(--ink-muted)', marginTop: 3 }}>
                    {subtitle}
                  </div>
                  {stats && (
                    <div style={{ fontSize: '0.74rem', color: 'var(--success)', marginTop: 4, fontWeight: 600 }}>
                      已练 {stats.count} 次 · 最高正确率 {stats.best}%
                    </div>
                  )}
                </div>
              </div>
              <ChevronRight size={18} color="#9A9EA8" style={{ flexShrink: 0 }} />
            </button>
          );
        })}
      </div>
    </div>
  );
};
