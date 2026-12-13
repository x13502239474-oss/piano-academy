import type { SongItem, SongNoteEvent, SongStep } from '../types';

type RawNote = {
  midi: number | number[];
  dur: 'w' | 'hd' | 'h' | 'qd' | 'q' | '8';
  finger?: 1 | 2 | 3 | 4 | 5;
  isRest?: boolean;
};

type RawStep = {
  measure: number;
  beat: number;
  stepBeats: number;
  rh?: RawNote;
  lh?: RawNote;
};

function durToBeats(dur: RawNote['dur']): number {
  switch (dur) {
    case 'w':
      return 4;
    case 'hd':
      return 3;
    case 'h':
      return 2;
    case 'qd':
      return 1.5;
    case '8':
      return 0.5;
    case 'q':
    default:
      return 1;
  }
}

function expandHand(raw: RawNote | undefined, hand: 'right' | 'left'): SongNoteEvent[] | undefined {
  if (!raw) return undefined;
  const beats = durToBeats(raw.dur);
  const midis = Array.isArray(raw.midi) ? raw.midi : [raw.midi];
  return midis.map((m, idx) => ({
    midi: m,
    durationBeats: beats,
    vexDuration: raw.dur,
    hand,
    finger: idx === 0 ? raw.finger : undefined,
    isRest: raw.isRest,
  }));
}

function buildSteps(raws: RawStep[]): SongStep[] {
  return raws.map((r, index) => ({
    index,
    measure: r.measure,
    beatInMeasure: r.beat,
    durationBeats: r.stepBeats,
    rightHand: expandHand(r.rh, 'right'),
    leftHand: expandHand(r.lh, 'left'),
  }));
}

export const SONGS: SongItem[] = [
  {
    id: 'single-melody',
    title: '晨光五指漫步',
    subtitle: '零基础第一首单音旋律（仅右手 C4–G4）',
    composer: 'Piano Academy 教学原创',
    category: '零基础旋律',
    difficulty: '入门',
    keySignature: 'C',
    keyLabel: 'C 大调',
    timeSignature: '4/4',
    beatsPerMeasure: 4,
    defaultBpm: 76,
    hands: 'right',
    description: '专为第一次触键的初学者编写。整首旋律只用到右手固定五指位（C4–G4），无需移动手掌，帮助你建立“看谱 → 对应手指 → 稳拍弹奏”的信心。',
    practiceTips: '右手 1 指放中央 C（C4），其余四指顺次轻放在 D、E、F、G 上。建议先听一遍示范，再开启“等待跟弹”模式逐音弹熟。',
    keyboardRange: { startMidi: 60, endMidi: 72 },
    totalMeasures: 8,
    segments: [
      { id: 'all', name: '全曲 (1–8小节)', startMeasure: 1, endMeasure: 8 },
      { id: 'partA', name: 'A 乐句 (1–4小节)', startMeasure: 1, endMeasure: 4 },
      { id: 'partB', name: 'B 乐句 (5–8小节)', startMeasure: 5, endMeasure: 8 },
    ],
    steps: buildSteps([
      // M1
      { measure: 1, beat: 0, stepBeats: 1, rh: { midi: 60, dur: 'q', finger: 1 } },
      { measure: 1, beat: 1, stepBeats: 1, rh: { midi: 62, dur: 'q', finger: 2 } },
      { measure: 1, beat: 2, stepBeats: 1, rh: { midi: 64, dur: 'q', finger: 3 } },
      { measure: 1, beat: 3, stepBeats: 1, rh: { midi: 65, dur: 'q', finger: 4 } },
      // M2
      { measure: 2, beat: 0, stepBeats: 2, rh: { midi: 67, dur: 'h', finger: 5 } },
      { measure: 2, beat: 2, stepBeats: 2, rh: { midi: 64, dur: 'h', finger: 3 } },
      // M3
      { measure: 3, beat: 0, stepBeats: 1, rh: { midi: 65, dur: 'q', finger: 4 } },
      { measure: 3, beat: 1, stepBeats: 1, rh: { midi: 64, dur: 'q', finger: 3 } },
      { measure: 3, beat: 2, stepBeats: 1, rh: { midi: 62, dur: 'q', finger: 2 } },
      { measure: 3, beat: 3, stepBeats: 1, rh: { midi: 64, dur: 'q', finger: 3 } },
      // M4
      { measure: 4, beat: 0, stepBeats: 4, rh: { midi: 60, dur: 'w', finger: 1 } },
      // M5
      { measure: 5, beat: 0, stepBeats: 1, rh: { midi: 64, dur: 'q', finger: 3 } },
      { measure: 5, beat: 1, stepBeats: 1, rh: { midi: 65, dur: 'q', finger: 4 } },
      { measure: 5, beat: 2, stepBeats: 1, rh: { midi: 67, dur: 'q', finger: 5 } },
      { measure: 5, beat: 3, stepBeats: 1, rh: { midi: 67, dur: 'q', finger: 5 } },
      // M6
      { measure: 6, beat: 0, stepBeats: 1, rh: { midi: 65, dur: 'q', finger: 4 } },
      { measure: 6, beat: 1, stepBeats: 1, rh: { midi: 64, dur: 'q', finger: 3 } },
      { measure: 6, beat: 2, stepBeats: 2, rh: { midi: 62, dur: 'h', finger: 2 } },
      // M7
      { measure: 7, beat: 0, stepBeats: 1, rh: { midi: 60, dur: 'q', finger: 1 } },
      { measure: 7, beat: 1, stepBeats: 1, rh: { midi: 62, dur: 'q', finger: 2 } },
      { measure: 7, beat: 2, stepBeats: 1, rh: { midi: 64, dur: 'q', finger: 3 } },
      { measure: 7, beat: 3, stepBeats: 1, rh: { midi: 62, dur: 'q', finger: 2 } },
      // M8
      { measure: 8, beat: 0, stepBeats: 4, rh: { midi: 60, dur: 'w', finger: 1 } },
    ]),
  },

  {
    id: 'twinkle',
    title: '小星星',
    subtitle: 'Twinkle Twinkle Little Star · 双手启蒙经典',
    composer: '法国传统民谣（公有领域）',
    category: '经典名曲',
    difficulty: '入门',
    keySignature: 'C',
    keyLabel: 'C 大调',
    timeSignature: '4/4',
    beatsPerMeasure: 4,
    defaultBpm: 84,
    hands: 'both',
    description: '最家喻户晓的钢琴入门曲目，采用经典 ABA 三段体。右手训练五度大跳（C4→G4）与手指扩展（A4），左手使用柔和稳健的二分音符低音支撑。',
    practiceTips: '初学者可先在上方切换“只练右手”弹熟旋律，再切换到“只练左手”，最后合并“双手”慢速合奏。',
    keyboardRange: { startMidi: 48, endMidi: 72 },
    totalMeasures: 12,
    segments: [
      { id: 'all', name: '全曲 (1–12小节)', startMeasure: 1, endMeasure: 12 },
      { id: 'partA', name: 'A 段主题 (1–4小节)', startMeasure: 1, endMeasure: 4 },
      { id: 'partB', name: 'B 段中段 (5–8小节)', startMeasure: 5, endMeasure: 8 },
      { id: 'partA2', name: '再现尾声 (9–12小节)', startMeasure: 9, endMeasure: 12 },
    ],
    steps: buildSteps([
      // A段 M1-M4
      { measure: 1, beat: 0, stepBeats: 1, rh: { midi: 60, dur: 'q', finger: 1 }, lh: { midi: 48, dur: 'h', finger: 5 } },
      { measure: 1, beat: 1, stepBeats: 1, rh: { midi: 60, dur: 'q', finger: 1 } },
      { measure: 1, beat: 2, stepBeats: 1, rh: { midi: 67, dur: 'q', finger: 4 }, lh: { midi: 52, dur: 'h', finger: 3 } },
      { measure: 1, beat: 3, stepBeats: 1, rh: { midi: 67, dur: 'q', finger: 4 } },
      { measure: 2, beat: 0, stepBeats: 1, rh: { midi: 69, dur: 'q', finger: 5 }, lh: { midi: 53, dur: 'h', finger: 2 } },
      { measure: 2, beat: 1, stepBeats: 1, rh: { midi: 69, dur: 'q', finger: 5 } },
      { measure: 2, beat: 2, stepBeats: 2, rh: { midi: 67, dur: 'h', finger: 4 }, lh: { midi: 52, dur: 'h', finger: 3 } },
      { measure: 3, beat: 0, stepBeats: 1, rh: { midi: 65, dur: 'q', finger: 3 }, lh: { midi: 53, dur: 'h', finger: 2 } },
      { measure: 3, beat: 1, stepBeats: 1, rh: { midi: 65, dur: 'q', finger: 3 } },
      { measure: 3, beat: 2, stepBeats: 1, rh: { midi: 64, dur: 'q', finger: 2 }, lh: { midi: 48, dur: 'h', finger: 5 } },
      { measure: 3, beat: 3, stepBeats: 1, rh: { midi: 64, dur: 'q', finger: 2 } },
      { measure: 4, beat: 0, stepBeats: 1, rh: { midi: 62, dur: 'q', finger: 2 }, lh: { midi: 55, dur: 'h', finger: 1 } },
      { measure: 4, beat: 1, stepBeats: 1, rh: { midi: 62, dur: 'q', finger: 2 } },
      { measure: 4, beat: 2, stepBeats: 2, rh: { midi: 60, dur: 'h', finger: 1 }, lh: { midi: 48, dur: 'h', finger: 5 } },
      // B段 M5-M8
      { measure: 5, beat: 0, stepBeats: 1, rh: { midi: 67, dur: 'q', finger: 5 }, lh: { midi: 52, dur: 'h', finger: 3 } },
      { measure: 5, beat: 1, stepBeats: 1, rh: { midi: 67, dur: 'q', finger: 5 } },
      { measure: 5, beat: 2, stepBeats: 1, rh: { midi: 65, dur: 'q', finger: 4 }, lh: { midi: 53, dur: 'h', finger: 2 } },
      { measure: 5, beat: 3, stepBeats: 1, rh: { midi: 65, dur: 'q', finger: 4 } },
      { measure: 6, beat: 0, stepBeats: 1, rh: { midi: 64, dur: 'q', finger: 3 }, lh: { midi: 48, dur: 'h', finger: 5 } },
      { measure: 6, beat: 1, stepBeats: 1, rh: { midi: 64, dur: 'q', finger: 3 } },
      { measure: 6, beat: 2, stepBeats: 2, rh: { midi: 62, dur: 'h', finger: 2 }, lh: { midi: 55, dur: 'h', finger: 1 } },
      { measure: 7, beat: 0, stepBeats: 1, rh: { midi: 67, dur: 'q', finger: 5 }, lh: { midi: 52, dur: 'h', finger: 3 } },
      { measure: 7, beat: 1, stepBeats: 1, rh: { midi: 67, dur: 'q', finger: 5 } },
      { measure: 7, beat: 2, stepBeats: 1, rh: { midi: 65, dur: 'q', finger: 4 }, lh: { midi: 53, dur: 'h', finger: 2 } },
      { measure: 7, beat: 3, stepBeats: 1, rh: { midi: 65, dur: 'q', finger: 4 } },
      { measure: 8, beat: 0, stepBeats: 1, rh: { midi: 64, dur: 'q', finger: 3 }, lh: { midi: 48, dur: 'h', finger: 5 } },
      { measure: 8, beat: 1, stepBeats: 1, rh: { midi: 64, dur: 'q', finger: 3 } },
      { measure: 8, beat: 2, stepBeats: 2, rh: { midi: 62, dur: 'h', finger: 2 }, lh: { midi: 55, dur: 'h', finger: 1 } },
      // A'再现 M9-M12
      { measure: 9, beat: 0, stepBeats: 1, rh: { midi: 60, dur: 'q', finger: 1 }, lh: { midi: 48, dur: 'h', finger: 5 } },
      { measure: 9, beat: 1, stepBeats: 1, rh: { midi: 60, dur: 'q', finger: 1 } },
      { measure: 9, beat: 2, stepBeats: 1, rh: { midi: 67, dur: 'q', finger: 4 }, lh: { midi: 52, dur: 'h', finger: 3 } },
      { measure: 9, beat: 3, stepBeats: 1, rh: { midi: 67, dur: 'q', finger: 4 } },
      { measure: 10, beat: 0, stepBeats: 1, rh: { midi: 69, dur: 'q', finger: 5 }, lh: { midi: 53, dur: 'h', finger: 2 } },
      { measure: 10, beat: 1, stepBeats: 1, rh: { midi: 69, dur: 'q', finger: 5 } },
      { measure: 10, beat: 2, stepBeats: 2, rh: { midi: 67, dur: 'h', finger: 4 }, lh: { midi: 52, dur: 'h', finger: 3 } },
      { measure: 11, beat: 0, stepBeats: 1, rh: { midi: 65, dur: 'q', finger: 3 }, lh: { midi: 53, dur: 'h', finger: 2 } },
      { measure: 11, beat: 1, stepBeats: 1, rh: { midi: 65, dur: 'q', finger: 3 } },
      { measure: 11, beat: 2, stepBeats: 1, rh: { midi: 64, dur: 'q', finger: 2 }, lh: { midi: 48, dur: 'h', finger: 5 } },
      { measure: 11, beat: 3, stepBeats: 1, rh: { midi: 64, dur: 'q', finger: 2 } },
      { measure: 12, beat: 0, stepBeats: 1, rh: { midi: 62, dur: 'q', finger: 2 }, lh: { midi: 55, dur: 'h', finger: 1 } },
      { measure: 12, beat: 1, stepBeats: 1, rh: { midi: 62, dur: 'q', finger: 2 } },
      { measure: 12, beat: 2, stepBeats: 2, rh: { midi: 60, dur: 'h', finger: 1 }, lh: { midi: 48, dur: 'h', finger: 5 } },
    ]),
  },

  {
    id: 'ode-to-joy',
    title: '欢乐颂',
    subtitle: '贝多芬《第九交响曲》主题 · 级进歌唱练习',
    composer: '路德维希·范·贝多芬（公有领域）',
    category: '经典名曲',
    difficulty: '入门',
    keySignature: 'C',
    keyLabel: 'C 大调',
    timeSignature: '4/4',
    beatsPerMeasure: 4,
    defaultBpm: 90,
    hands: 'both',
    description: '贝多芬最伟大的旋律之一，右手全程只需 C4–G4 五指顺次级进，但加入了非常经典的“附点四分音符 + 八分音符”切分律动，极具歌唱性。',
    practiceTips: '注意第 4 小节和第 8 小节的附点节奏（长 1.5 拍 + 短 0.5 拍），不要弹成平均的四分音符！',
    keyboardRange: { startMidi: 48, endMidi: 69 },
    totalMeasures: 8,
    segments: [
      { id: 'all', name: '全曲 (1–8小节)', startMeasure: 1, endMeasure: 8 },
      { id: 'partA', name: '第一乐句 (1–4小节)', startMeasure: 1, endMeasure: 4 },
      { id: 'partB', name: '第二乐句 (5–8小节)', startMeasure: 5, endMeasure: 8 },
    ],
    steps: buildSteps([
      // M1
      { measure: 1, beat: 0, stepBeats: 1, rh: { midi: 64, dur: 'q', finger: 3 }, lh: { midi: 48, dur: 'w', finger: 5 } },
      { measure: 1, beat: 1, stepBeats: 1, rh: { midi: 64, dur: 'q', finger: 3 } },
      { measure: 1, beat: 2, stepBeats: 1, rh: { midi: 65, dur: 'q', finger: 4 } },
      { measure: 1, beat: 3, stepBeats: 1, rh: { midi: 67, dur: 'q', finger: 5 } },
      // M2
      { measure: 2, beat: 0, stepBeats: 1, rh: { midi: 67, dur: 'q', finger: 5 }, lh: { midi: 55, dur: 'w', finger: 1 } },
      { measure: 2, beat: 1, stepBeats: 1, rh: { midi: 65, dur: 'q', finger: 4 } },
      { measure: 2, beat: 2, stepBeats: 1, rh: { midi: 64, dur: 'q', finger: 3 } },
      { measure: 2, beat: 3, stepBeats: 1, rh: { midi: 62, dur: 'q', finger: 2 } },
      // M3
      { measure: 3, beat: 0, stepBeats: 1, rh: { midi: 60, dur: 'q', finger: 1 }, lh: { midi: 48, dur: 'w', finger: 5 } },
      { measure: 3, beat: 1, stepBeats: 1, rh: { midi: 60, dur: 'q', finger: 1 } },
      { measure: 3, beat: 2, stepBeats: 1, rh: { midi: 62, dur: 'q', finger: 2 } },
      { measure: 3, beat: 3, stepBeats: 1, rh: { midi: 64, dur: 'q', finger: 3 } },
      // M4
      { measure: 4, beat: 0, stepBeats: 1.5, rh: { midi: 64, dur: 'qd', finger: 3 }, lh: { midi: 55, dur: 'w', finger: 1 } },
      { measure: 4, beat: 1.5, stepBeats: 0.5, rh: { midi: 62, dur: '8', finger: 2 } },
      { measure: 4, beat: 2, stepBeats: 2, rh: { midi: 62, dur: 'h', finger: 2 } },
      // M5
      { measure: 5, beat: 0, stepBeats: 1, rh: { midi: 64, dur: 'q', finger: 3 }, lh: { midi: 48, dur: 'w', finger: 5 } },
      { measure: 5, beat: 1, stepBeats: 1, rh: { midi: 64, dur: 'q', finger: 3 } },
      { measure: 5, beat: 2, stepBeats: 1, rh: { midi: 65, dur: 'q', finger: 4 } },
      { measure: 5, beat: 3, stepBeats: 1, rh: { midi: 67, dur: 'q', finger: 5 } },
      // M6
      { measure: 6, beat: 0, stepBeats: 1, rh: { midi: 67, dur: 'q', finger: 5 }, lh: { midi: 55, dur: 'w', finger: 1 } },
      { measure: 6, beat: 1, stepBeats: 1, rh: { midi: 65, dur: 'q', finger: 4 } },
      { measure: 6, beat: 2, stepBeats: 1, rh: { midi: 64, dur: 'q', finger: 3 } },
      { measure: 6, beat: 3, stepBeats: 1, rh: { midi: 62, dur: 'q', finger: 2 } },
      // M7
      { measure: 7, beat: 0, stepBeats: 1, rh: { midi: 60, dur: 'q', finger: 1 }, lh: { midi: 48, dur: 'h', finger: 5 } },
      { measure: 7, beat: 1, stepBeats: 1, rh: { midi: 60, dur: 'q', finger: 1 } },
      { measure: 7, beat: 2, stepBeats: 1, rh: { midi: 62, dur: 'q', finger: 2 }, lh: { midi: 53, dur: 'h', finger: 2 } },
      { measure: 7, beat: 3, stepBeats: 1, rh: { midi: 64, dur: 'q', finger: 3 } },
      // M8
      { measure: 8, beat: 0, stepBeats: 1.5, rh: { midi: 62, dur: 'qd', finger: 2 }, lh: { midi: 55, dur: 'h', finger: 1 } },
      { measure: 8, beat: 1.5, stepBeats: 0.5, rh: { midi: 60, dur: '8', finger: 1 } },
      { measure: 8, beat: 2, stepBeats: 2, rh: { midi: 60, dur: 'h', finger: 1 }, lh: { midi: 48, dur: 'h', finger: 5 } },
    ]),
  },

  {
    id: 'happy-birthday',
    title: '生日快乐',
    subtitle: 'Happy Birthday · 3/4 拍圆舞曲律动',
    composer: '希尔姐妹传统旋律（公有领域）',
    category: '经典名曲',
    difficulty: '初级',
    keySignature: 'C',
    keyLabel: 'C 大调',
    timeSignature: '3/4',
    beatsPerMeasure: 3,
    defaultBpm: 88,
    hands: 'both',
    description: '极其适合用来体会 3/4 拍“强—弱—弱”的摆动感，同时练习右手跨越八度（G4 跳至 G5）的手位转移能力，是聚会随时能派上用场的实用曲目！',
    practiceTips: '第 5 小节右手从 G4 大跳至高八度 G5（用 5 指），建议先用分段模式单独把第 5–6 小节循环练顺。',
    keyboardRange: { startMidi: 48, endMidi: 79 },
    totalMeasures: 8,
    segments: [
      { id: 'all', name: '全曲 (1–8小节)', startMeasure: 1, endMeasure: 8 },
      { id: 'first', name: '前半段 (1–4小节)', startMeasure: 1, endMeasure: 4 },
      { id: 'second', name: '高潮与结尾 (5–8小节)', startMeasure: 5, endMeasure: 8 },
    ],
    steps: buildSteps([
      // M1
      { measure: 1, beat: 0, stepBeats: 0.5, rh: { midi: 67, dur: '8', finger: 1 }, lh: { midi: 48, dur: 'hd', finger: 5 } },
      { measure: 1, beat: 0.5, stepBeats: 0.5, rh: { midi: 67, dur: '8', finger: 1 } },
      { measure: 1, beat: 1, stepBeats: 1, rh: { midi: 69, dur: 'q', finger: 2 } },
      { measure: 1, beat: 2, stepBeats: 1, rh: { midi: 67, dur: 'q', finger: 1 } },
      // M2
      { measure: 2, beat: 0, stepBeats: 1, rh: { midi: 72, dur: 'q', finger: 4 }, lh: { midi: 55, dur: 'hd', finger: 1 } },
      { measure: 2, beat: 1, stepBeats: 2, rh: { midi: 71, dur: 'h', finger: 3 } },
      // M3
      { measure: 3, beat: 0, stepBeats: 0.5, rh: { midi: 67, dur: '8', finger: 1 }, lh: { midi: 55, dur: 'hd', finger: 1 } },
      { measure: 3, beat: 0.5, stepBeats: 0.5, rh: { midi: 67, dur: '8', finger: 1 } },
      { measure: 3, beat: 1, stepBeats: 1, rh: { midi: 69, dur: 'q', finger: 2 } },
      { measure: 3, beat: 2, stepBeats: 1, rh: { midi: 67, dur: 'q', finger: 1 } },
      // M4
      { measure: 4, beat: 0, stepBeats: 1, rh: { midi: 74, dur: 'q', finger: 5 }, lh: { midi: 48, dur: 'hd', finger: 5 } },
      { measure: 4, beat: 1, stepBeats: 2, rh: { midi: 72, dur: 'h', finger: 4 } },
      // M5
      { measure: 5, beat: 0, stepBeats: 0.5, rh: { midi: 67, dur: '8', finger: 1 }, lh: { midi: 48, dur: 'hd', finger: 5 } },
      { measure: 5, beat: 0.5, stepBeats: 0.5, rh: { midi: 67, dur: '8', finger: 1 } },
      { measure: 5, beat: 1, stepBeats: 1, rh: { midi: 79, dur: 'q', finger: 5 } },
      { measure: 5, beat: 2, stepBeats: 1, rh: { midi: 76, dur: 'q', finger: 3 } },
      // M6
      { measure: 6, beat: 0, stepBeats: 1, rh: { midi: 72, dur: 'q', finger: 2 }, lh: { midi: 53, dur: 'hd', finger: 2 } },
      { measure: 6, beat: 1, stepBeats: 1, rh: { midi: 71, dur: 'q', finger: 1 } },
      { measure: 6, beat: 2, stepBeats: 1, rh: { midi: 69, dur: 'q', finger: 1 } },
      // M7
      { measure: 7, beat: 0, stepBeats: 0.5, rh: { midi: 77, dur: '8', finger: 5 }, lh: { midi: 48, dur: 'hd', finger: 5 } },
      { measure: 7, beat: 0.5, stepBeats: 0.5, rh: { midi: 77, dur: '8', finger: 5 } },
      { measure: 7, beat: 1, stepBeats: 1, rh: { midi: 76, dur: 'q', finger: 4 } },
      { measure: 7, beat: 2, stepBeats: 1, rh: { midi: 72, dur: 'q', finger: 2 } },
      // M8
      { measure: 8, beat: 0, stepBeats: 1, rh: { midi: 74, dur: 'q', finger: 3 }, lh: { midi: 55, dur: 'q', finger: 1 } },
      { measure: 8, beat: 1, stepBeats: 2, rh: { midi: 72, dur: 'h', finger: 2 }, lh: { midi: 48, dur: 'h', finger: 5 } },
    ]),
  },

  {
    id: 'jingle-bells',
    title: '铃儿响叮当',
    subtitle: 'Jingle Bells · 欢快同音连击与 C 五指副歌',
    composer: '詹姆斯·皮尔庞特（1857，公有领域）',
    category: '经典名曲',
    difficulty: '入门',
    keySignature: 'C',
    keyLabel: 'C 大调',
    timeSignature: '4/4',
    beatsPerMeasure: 4,
    defaultBpm: 102,
    hands: 'both',
    description: '极具节日氛围的经典副歌段落，全程落在右手 C4–G4 五指位置内，非常适合练习轻快利落的同音重复触键与左手稳定和声切换。',
    practiceTips: '连续弹奏多个 E4 和 F4 时，手腕要像拍皮球一样有轻微弹性，避免手指僵硬死按。',
    keyboardRange: { startMidi: 48, endMidi: 69 },
    totalMeasures: 16,
    segments: [
      { id: 'all', name: '完整副歌 (1–16小节)', startMeasure: 1, endMeasure: 16 },
      { id: 'first', name: '前半段 (1–8小节)', startMeasure: 1, endMeasure: 8 },
      { id: 'second', name: '后半段收束 (9–16小节)', startMeasure: 9, endMeasure: 16 },
    ],
    steps: buildSteps([
      // M1-M4
      { measure: 1, beat: 0, stepBeats: 1, rh: { midi: 64, dur: 'q', finger: 3 }, lh: { midi: 48, dur: 'h', finger: 5 } },
      { measure: 1, beat: 1, stepBeats: 1, rh: { midi: 64, dur: 'q', finger: 3 } },
      { measure: 1, beat: 2, stepBeats: 2, rh: { midi: 64, dur: 'h', finger: 3 }, lh: { midi: 55, dur: 'h', finger: 1 } },
      { measure: 2, beat: 0, stepBeats: 1, rh: { midi: 64, dur: 'q', finger: 3 }, lh: { midi: 48, dur: 'h', finger: 5 } },
      { measure: 2, beat: 1, stepBeats: 1, rh: { midi: 64, dur: 'q', finger: 3 } },
      { measure: 2, beat: 2, stepBeats: 2, rh: { midi: 64, dur: 'h', finger: 3 }, lh: { midi: 55, dur: 'h', finger: 1 } },
      { measure: 3, beat: 0, stepBeats: 1, rh: { midi: 64, dur: 'q', finger: 3 }, lh: { midi: 48, dur: 'w', finger: 5 } },
      { measure: 3, beat: 1, stepBeats: 1, rh: { midi: 67, dur: 'q', finger: 5 } },
      { measure: 3, beat: 2, stepBeats: 1, rh: { midi: 60, dur: 'q', finger: 1 } },
      { measure: 3, beat: 3, stepBeats: 1, rh: { midi: 62, dur: 'q', finger: 2 } },
      { measure: 4, beat: 0, stepBeats: 4, rh: { midi: 64, dur: 'w', finger: 3 }, lh: { midi: 48, dur: 'w', finger: 5 } },
      // M5-M8
      { measure: 5, beat: 0, stepBeats: 1, rh: { midi: 65, dur: 'q', finger: 4 }, lh: { midi: 53, dur: 'w', finger: 2 } },
      { measure: 5, beat: 1, stepBeats: 1, rh: { midi: 65, dur: 'q', finger: 4 } },
      { measure: 5, beat: 2, stepBeats: 1, rh: { midi: 65, dur: 'q', finger: 4 } },
      { measure: 5, beat: 3, stepBeats: 1, rh: { midi: 65, dur: 'q', finger: 4 } },
      { measure: 6, beat: 0, stepBeats: 1, rh: { midi: 65, dur: 'q', finger: 4 }, lh: { midi: 48, dur: 'w', finger: 5 } },
      { measure: 6, beat: 1, stepBeats: 1, rh: { midi: 64, dur: 'q', finger: 3 } },
      { measure: 6, beat: 2, stepBeats: 1, rh: { midi: 64, dur: 'q', finger: 3 } },
      { measure: 6, beat: 3, stepBeats: 1, rh: { midi: 64, dur: 'q', finger: 3 } },
      { measure: 7, beat: 0, stepBeats: 1, rh: { midi: 64, dur: 'q', finger: 3 }, lh: { midi: 50, dur: 'w', finger: 4 } },
      { measure: 7, beat: 1, stepBeats: 1, rh: { midi: 62, dur: 'q', finger: 2 } },
      { measure: 7, beat: 2, stepBeats: 1, rh: { midi: 62, dur: 'q', finger: 2 } },
      { measure: 7, beat: 3, stepBeats: 1, rh: { midi: 64, dur: 'q', finger: 3 } },
      { measure: 8, beat: 0, stepBeats: 2, rh: { midi: 62, dur: 'h', finger: 2 }, lh: { midi: 55, dur: 'w', finger: 1 } },
      { measure: 8, beat: 2, stepBeats: 2, rh: { midi: 67, dur: 'h', finger: 5 } },
      // M9-M12
      { measure: 9, beat: 0, stepBeats: 1, rh: { midi: 64, dur: 'q', finger: 3 }, lh: { midi: 48, dur: 'h', finger: 5 } },
      { measure: 9, beat: 1, stepBeats: 1, rh: { midi: 64, dur: 'q', finger: 3 } },
      { measure: 9, beat: 2, stepBeats: 2, rh: { midi: 64, dur: 'h', finger: 3 }, lh: { midi: 55, dur: 'h', finger: 1 } },
      { measure: 10, beat: 0, stepBeats: 1, rh: { midi: 64, dur: 'q', finger: 3 }, lh: { midi: 48, dur: 'h', finger: 5 } },
      { measure: 10, beat: 1, stepBeats: 1, rh: { midi: 64, dur: 'q', finger: 3 } },
      { measure: 10, beat: 2, stepBeats: 2, rh: { midi: 64, dur: 'h', finger: 3 }, lh: { midi: 55, dur: 'h', finger: 1 } },
      { measure: 11, beat: 0, stepBeats: 1, rh: { midi: 64, dur: 'q', finger: 3 }, lh: { midi: 48, dur: 'w', finger: 5 } },
      { measure: 11, beat: 1, stepBeats: 1, rh: { midi: 67, dur: 'q', finger: 5 } },
      { measure: 11, beat: 2, stepBeats: 1, rh: { midi: 60, dur: 'q', finger: 1 } },
      { measure: 11, beat: 3, stepBeats: 1, rh: { midi: 62, dur: 'q', finger: 2 } },
      { measure: 12, beat: 0, stepBeats: 4, rh: { midi: 64, dur: 'w', finger: 3 }, lh: { midi: 48, dur: 'w', finger: 5 } },
      // M13-M16
      { measure: 13, beat: 0, stepBeats: 1, rh: { midi: 65, dur: 'q', finger: 4 }, lh: { midi: 53, dur: 'w', finger: 2 } },
      { measure: 13, beat: 1, stepBeats: 1, rh: { midi: 65, dur: 'q', finger: 4 } },
      { measure: 13, beat: 2, stepBeats: 1, rh: { midi: 65, dur: 'q', finger: 4 } },
      { measure: 13, beat: 3, stepBeats: 1, rh: { midi: 65, dur: 'q', finger: 4 } },
      { measure: 14, beat: 0, stepBeats: 1, rh: { midi: 65, dur: 'q', finger: 4 }, lh: { midi: 48, dur: 'w', finger: 5 } },
      { measure: 14, beat: 1, stepBeats: 1, rh: { midi: 64, dur: 'q', finger: 3 } },
      { measure: 14, beat: 2, stepBeats: 1, rh: { midi: 64, dur: 'q', finger: 3 } },
      { measure: 14, beat: 3, stepBeats: 1, rh: { midi: 64, dur: 'q', finger: 3 } },
      { measure: 15, beat: 0, stepBeats: 1, rh: { midi: 67, dur: 'q', finger: 5 }, lh: { midi: 55, dur: 'w', finger: 1 } },
      { measure: 15, beat: 1, stepBeats: 1, rh: { midi: 67, dur: 'q', finger: 5 } },
      { measure: 15, beat: 2, stepBeats: 1, rh: { midi: 65, dur: 'q', finger: 4 } },
      { measure: 15, beat: 3, stepBeats: 1, rh: { midi: 62, dur: 'q', finger: 2 } },
      { measure: 16, beat: 0, stepBeats: 4, rh: { midi: 60, dur: 'w', finger: 1 }, lh: { midi: 48, dur: 'w', finger: 5 } },
    ]),
  },

  {
    id: 'five-finger-etude',
    title: '双手五指独立练习',
    subtitle: '每日热身 · 训练无名指与小指均衡触键',
    composer: 'Piano Academy 技巧教材',
    category: '技巧练习',
    difficulty: '入门',
    keySignature: 'C',
    keyLabel: 'C 大调',
    timeSignature: '4/4',
    beatsPerMeasure: 4,
    defaultBpm: 78,
    hands: 'both',
    description: '借鉴经典五指练习思路，让左手（C3–G3）与右手（C4–G4）同向并行移动，专门强化初学者最薄弱的 4 指（无名指）与 5 指（小指）独立控制力。',
    practiceTips: '注意左手 5 指配右手 1 指同时落键，追求每一个音音量均匀、颗粒清晰，不要越弹越快。',
    keyboardRange: { startMidi: 48, endMidi: 69 },
    totalMeasures: 6,
    segments: [
      { id: 'all', name: '完整练习 (1–6小节)', startMeasure: 1, endMeasure: 6 },
      { id: 'stepwise', name: '级进上下行 (1–2小节)', startMeasure: 1, endMeasure: 2 },
      { id: 'thirds', name: '跳进三度型 (3–6小节)', startMeasure: 3, endMeasure: 6 },
    ],
    steps: buildSteps([
      // M1 上行 C D E F
      { measure: 1, beat: 0, stepBeats: 1, rh: { midi: 60, dur: 'q', finger: 1 }, lh: { midi: 48, dur: 'q', finger: 5 } },
      { measure: 1, beat: 1, stepBeats: 1, rh: { midi: 62, dur: 'q', finger: 2 }, lh: { midi: 50, dur: 'q', finger: 4 } },
      { measure: 1, beat: 2, stepBeats: 1, rh: { midi: 64, dur: 'q', finger: 3 }, lh: { midi: 52, dur: 'q', finger: 3 } },
      { measure: 1, beat: 3, stepBeats: 1, rh: { midi: 65, dur: 'q', finger: 4 }, lh: { midi: 53, dur: 'q', finger: 2 } },
      // M2 顶点回落 G F E D
      { measure: 2, beat: 0, stepBeats: 1, rh: { midi: 67, dur: 'q', finger: 5 }, lh: { midi: 55, dur: 'q', finger: 1 } },
      { measure: 2, beat: 1, stepBeats: 1, rh: { midi: 65, dur: 'q', finger: 4 }, lh: { midi: 53, dur: 'q', finger: 2 } },
      { measure: 2, beat: 2, stepBeats: 1, rh: { midi: 64, dur: 'q', finger: 3 }, lh: { midi: 52, dur: 'q', finger: 3 } },
      { measure: 2, beat: 3, stepBeats: 1, rh: { midi: 62, dur: 'q', finger: 2 }, lh: { midi: 50, dur: 'q', finger: 4 } },
      // M3 三度交错 C E D F
      { measure: 3, beat: 0, stepBeats: 1, rh: { midi: 60, dur: 'q', finger: 1 }, lh: { midi: 48, dur: 'q', finger: 5 } },
      { measure: 3, beat: 1, stepBeats: 1, rh: { midi: 64, dur: 'q', finger: 3 }, lh: { midi: 52, dur: 'q', finger: 3 } },
      { measure: 3, beat: 2, stepBeats: 1, rh: { midi: 62, dur: 'q', finger: 2 }, lh: { midi: 50, dur: 'q', finger: 4 } },
      { measure: 3, beat: 3, stepBeats: 1, rh: { midi: 65, dur: 'q', finger: 4 }, lh: { midi: 53, dur: 'q', finger: 2 } },
      // M4 E G F D
      { measure: 4, beat: 0, stepBeats: 1, rh: { midi: 64, dur: 'q', finger: 3 }, lh: { midi: 52, dur: 'q', finger: 3 } },
      { measure: 4, beat: 1, stepBeats: 1, rh: { midi: 67, dur: 'q', finger: 5 }, lh: { midi: 55, dur: 'q', finger: 1 } },
      { measure: 4, beat: 2, stepBeats: 1, rh: { midi: 65, dur: 'q', finger: 4 }, lh: { midi: 53, dur: 'q', finger: 2 } },
      { measure: 4, beat: 3, stepBeats: 1, rh: { midi: 62, dur: 'q', finger: 2 }, lh: { midi: 50, dur: 'q', finger: 4 } },
      // M5 分解和弦 C E G E
      { measure: 5, beat: 0, stepBeats: 1, rh: { midi: 60, dur: 'q', finger: 1 }, lh: { midi: 48, dur: 'q', finger: 5 } },
      { measure: 5, beat: 1, stepBeats: 1, rh: { midi: 64, dur: 'q', finger: 3 }, lh: { midi: 52, dur: 'q', finger: 3 } },
      { measure: 5, beat: 2, stepBeats: 1, rh: { midi: 67, dur: 'q', finger: 5 }, lh: { midi: 55, dur: 'q', finger: 1 } },
      { measure: 5, beat: 3, stepBeats: 1, rh: { midi: 64, dur: 'q', finger: 3 }, lh: { midi: 52, dur: 'q', finger: 3 } },
      // M6 收束
      { measure: 6, beat: 0, stepBeats: 4, rh: { midi: 60, dur: 'w', finger: 1 }, lh: { midi: 48, dur: 'w', finger: 5 } },
    ]),
  },

  {
    id: 'c-major-scale-etude',
    title: 'C 大调音阶标准穿指练习',
    subtitle: '突破五指局限 · 掌握 1-2-3-1-2-3-4-5 顺滑穿指',
    composer: 'Piano Academy 技巧教材',
    category: '技巧练习',
    difficulty: '初级',
    keySignature: 'C',
    keyLabel: 'C 大调',
    timeSignature: '4/4',
    beatsPerMeasure: 4,
    defaultBpm: 76,
    hands: 'both',
    description: '钢琴有 88 个键而我们只有 5 根手指，想流畅弹完一个完整八度就必须学会“大拇指穿指”与“中指跨指”。本练习将右手标准穿指与左手和声支撑结合。',
    practiceTips: '上行弹到 E4（3 指）时，提前把大拇指（1 指）从掌心下方轻轻滑到 F4 准备；下行弹到 F4（1 指）时，用 3 指自然跨过拇指落向 E4。',
    keyboardRange: { startMidi: 48, endMidi: 74 },
    totalMeasures: 4,
    segments: [
      { id: 'all', name: '完整上下行 (1–4小节)', startMeasure: 1, endMeasure: 4 },
      { id: 'up', name: '上行穿指 (1–2小节)', startMeasure: 1, endMeasure: 2 },
      { id: 'down', name: '下行跨指 (3–4小节)', startMeasure: 3, endMeasure: 4 },
    ],
    steps: buildSteps([
      // M1 C D E F (1 2 3 1)
      { measure: 1, beat: 0, stepBeats: 1, rh: { midi: 60, dur: 'q', finger: 1 }, lh: { midi: 48, dur: 'w', finger: 5 } },
      { measure: 1, beat: 1, stepBeats: 1, rh: { midi: 62, dur: 'q', finger: 2 } },
      { measure: 1, beat: 2, stepBeats: 1, rh: { midi: 64, dur: 'q', finger: 3 } },
      { measure: 1, beat: 3, stepBeats: 1, rh: { midi: 65, dur: 'q', finger: 1 } },
      // M2 G A B C5 (2 3 4 5)
      { measure: 2, beat: 0, stepBeats: 1, rh: { midi: 67, dur: 'q', finger: 2 }, lh: { midi: 55, dur: 'w', finger: 1 } },
      { measure: 2, beat: 1, stepBeats: 1, rh: { midi: 69, dur: 'q', finger: 3 } },
      { measure: 2, beat: 2, stepBeats: 1, rh: { midi: 71, dur: 'q', finger: 4 } },
      { measure: 2, beat: 3, stepBeats: 1, rh: { midi: 72, dur: 'q', finger: 5 } },
      // M3 B A G F (4 3 2 1)
      { measure: 3, beat: 0, stepBeats: 1, rh: { midi: 71, dur: 'q', finger: 4 }, lh: { midi: 53, dur: 'w', finger: 2 } },
      { measure: 3, beat: 1, stepBeats: 1, rh: { midi: 69, dur: 'q', finger: 3 } },
      { measure: 3, beat: 2, stepBeats: 1, rh: { midi: 67, dur: 'q', finger: 2 } },
      { measure: 3, beat: 3, stepBeats: 1, rh: { midi: 65, dur: 'q', finger: 1 } },
      // M4 E D C (3 2 1)
      { measure: 4, beat: 0, stepBeats: 1, rh: { midi: 64, dur: 'q', finger: 3 }, lh: { midi: 55, dur: 'h', finger: 1 } },
      { measure: 4, beat: 1, stepBeats: 1, rh: { midi: 62, dur: 'q', finger: 2 } },
      { measure: 4, beat: 2, stepBeats: 2, rh: { midi: 60, dur: 'h', finger: 1 }, lh: { midi: 48, dur: 'h', finger: 5 } },
    ]),
  },

  {
    id: 'dream-prelude',
    title: '梦的序曲（双手和弦配合）',
    subtitle: '黄金进行 C – Am – F – G · 左手和弦 + 右手旋律',
    composer: 'Piano Academy 原创抒情小品',
    category: '双手配合',
    difficulty: '初级',
    keySignature: 'C',
    keyLabel: 'C 大调',
    timeSignature: '4/4',
    beatsPerMeasure: 4,
    defaultBpm: 72,
    hands: 'both',
    description: '把乐理第七部分学到的“三和弦”直接变成一首动听的双手小曲！左手负责稳重的柱式三和弦（C、Am、F、G），右手奏出温柔如歌的旋律线条。',
    practiceTips: '开启延音踏板效果会更加动人；每换一个小节和弦时，左手先找准最低的根音再把三音、五音同时落下。',
    keyboardRange: { startMidi: 45, endMidi: 74 },
    totalMeasures: 8,
    segments: [
      { id: 'all', name: '全曲 (1–8小节)', startMeasure: 1, endMeasure: 8 },
      { id: 'first', name: '第一遍进行 (1–4小节)', startMeasure: 1, endMeasure: 4 },
      { id: 'second', name: '情感推进 (5–8小节)', startMeasure: 5, endMeasure: 8 },
    ],
    steps: buildSteps([
      // M1 C major triad (48,52,55) + RH E4 G4 C5 G4
      { measure: 1, beat: 0, stepBeats: 1, rh: { midi: 64, dur: 'q', finger: 1 }, lh: { midi: [48, 52, 55], dur: 'w', finger: 5 } },
      { measure: 1, beat: 1, stepBeats: 1, rh: { midi: 67, dur: 'q', finger: 3 } },
      { measure: 1, beat: 2, stepBeats: 1, rh: { midi: 72, dur: 'q', finger: 5 } },
      { measure: 1, beat: 3, stepBeats: 1, rh: { midi: 67, dur: 'q', finger: 3 } },
      // M2 Am triad (45,48,52) + RH E4 A4 C5 A4
      { measure: 2, beat: 0, stepBeats: 1, rh: { midi: 64, dur: 'q', finger: 1 }, lh: { midi: [45, 48, 52], dur: 'w', finger: 5 } },
      { measure: 2, beat: 1, stepBeats: 1, rh: { midi: 69, dur: 'q', finger: 3 } },
      { measure: 2, beat: 2, stepBeats: 1, rh: { midi: 72, dur: 'q', finger: 5 } },
      { measure: 2, beat: 3, stepBeats: 1, rh: { midi: 69, dur: 'q', finger: 3 } },
      // M3 F major triad (53,57,60) -> use low F2/A2/C3 or F3/A3/C4? Keep LH below C4: [41,45,48] or [53,57] dyad / [45,48,53] inversion!
      // Using 1st/2nd inversion [45,48,53] (F/A) keeps LH super close to C3 & sounds rich without mud!
      { measure: 3, beat: 0, stepBeats: 1, rh: { midi: 65, dur: 'q', finger: 1 }, lh: { midi: [45, 48, 53], dur: 'w', finger: 5 } },
      { measure: 3, beat: 1, stepBeats: 1, rh: { midi: 69, dur: 'q', finger: 3 } },
      { measure: 3, beat: 2, stepBeats: 1, rh: { midi: 72, dur: 'q', finger: 5 } },
      { measure: 3, beat: 3, stepBeats: 1, rh: { midi: 69, dur: 'q', finger: 3 } },
      // M4 G major inversion [47,50,55] (G/B) + RH G4 B4 D5(h)
      { measure: 4, beat: 0, stepBeats: 1, rh: { midi: 67, dur: 'q', finger: 1 }, lh: { midi: [47, 50, 55], dur: 'w', finger: 5 } },
      { measure: 4, beat: 1, stepBeats: 1, rh: { midi: 71, dur: 'q', finger: 3 } },
      { measure: 4, beat: 2, stepBeats: 2, rh: { midi: 74, dur: 'h', finger: 5 } },
      // M5 C major + singing top line C5 B4 A4 G4
      { measure: 5, beat: 0, stepBeats: 1, rh: { midi: 72, dur: 'q', finger: 5 }, lh: { midi: [48, 52, 55], dur: 'w', finger: 5 } },
      { measure: 5, beat: 1, stepBeats: 1, rh: { midi: 71, dur: 'q', finger: 4 } },
      { measure: 5, beat: 2, stepBeats: 1, rh: { midi: 69, dur: 'q', finger: 3 } },
      { measure: 5, beat: 3, stepBeats: 1, rh: { midi: 67, dur: 'q', finger: 2 } },
      // M6 Am + E4 G4 A4(h)
      { measure: 6, beat: 0, stepBeats: 1, rh: { midi: 64, dur: 'q', finger: 1 }, lh: { midi: [45, 48, 52], dur: 'w', finger: 5 } },
      { measure: 6, beat: 1, stepBeats: 1, rh: { midi: 67, dur: 'q', finger: 3 } },
      { measure: 6, beat: 2, stepBeats: 2, rh: { midi: 69, dur: 'h', finger: 4 } },
      // M7 F -> G cadence
      { measure: 7, beat: 0, stepBeats: 1, rh: { midi: 65, dur: 'q', finger: 2 }, lh: { midi: [45, 48, 53], dur: 'h', finger: 5 } },
      { measure: 7, beat: 1, stepBeats: 1, rh: { midi: 64, dur: 'q', finger: 1 } },
      { measure: 7, beat: 2, stepBeats: 1, rh: { midi: 62, dur: 'q', finger: 2 }, lh: { midi: [47, 50, 55], dur: 'h', finger: 5 } },
      { measure: 7, beat: 3, stepBeats: 1, rh: { midi: 67, dur: 'q', finger: 5 } },
      // M8 Home C major resolution
      { measure: 8, beat: 0, stepBeats: 4, rh: { midi: 60, dur: 'w', finger: 1 }, lh: { midi: [48, 52, 55], dur: 'w', finger: 5 } },
    ]),
  },
];

export function getSongById(id: string): SongItem | undefined {
  return SONGS.find((s) => s.id === id);
}
