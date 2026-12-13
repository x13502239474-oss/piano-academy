import type { PianoKeyInfo } from '../types';

const NOTE_NAMES = ['C', 'C#', 'D', 'D#', 'E', 'F', 'F#', 'G', 'G#', 'A', 'A#', 'B'] as const;
const FLAT_MAP: Record<string, string> = {
  'C#': 'Db',
  'D#': 'Eb',
  'F#': 'Gb',
  'G#': 'Ab',
  'A#': 'Bb',
};

const SOLFEGE_MAP: Record<string, string> = {
  C: 'Do',
  'C#': '#Do',
  D: 'Re',
  'D#': '#Re',
  E: 'Mi',
  F: 'Fa',
  'F#': '#Fa',
  G: 'Sol',
  'G#': '#Sol',
  A: 'La',
  'A#': '#La',
  B: 'Si',
};

export const FIRST_MIDI = 21; // A0
export const LAST_MIDI = 108; // C8
export const MIDDLE_C_MIDI = 60; // C4

export function midiToFrequency(midi: number): number {
  return 440 * Math.pow(2, (midi - 69) / 12);
}

export function frequencyToMidi(freq: number): { midi: number; cents: number } {
  const exact = 69 + 12 * Math.log2(freq / 440);
  const midi = Math.round(exact);
  const cents = Math.round((exact - midi) * 100);
  return { midi, cents };
}

function buildAllKeys(): PianoKeyInfo[] {
  const keys: PianoKeyInfo[] = [];
  let whiteIdx = 0;

  for (let midi = FIRST_MIDI; midi <= LAST_MIDI; midi++) {
    const pitchClass = midi % 12;
    const octave = Math.floor(midi / 12) - 1;
    const raw = NOTE_NAMES[pitchClass];
    const isBlack = raw.includes('#');
    const letter = raw[0];
    const accidental: '' | '#' = isBlack ? '#' : '';
    const flatBase = FLAT_MAP[raw];

    const keyWhiteIndex = isBlack ? whiteIdx - 1 : whiteIdx;
    if (!isBlack) {
      whiteIdx++;
    }

    keys.push({
      midi,
      name: `${raw}${octave}`,
      letter,
      accidental,
      flatName: flatBase ? `${flatBase}${octave}` : undefined,
      octave,
      isBlack,
      solfege: SOLFEGE_MAP[raw],
      frequency: midiToFrequency(midi),
      whiteIndex: keyWhiteIndex,
      isMiddleC: midi === MIDDLE_C_MIDI,
    });
  }
  return keys;
}

export const ALL_88_KEYS: PianoKeyInfo[] = buildAllKeys();
export const WHITE_KEYS_COUNT = ALL_88_KEYS.filter((k) => !k.isBlack).length; // 52

const KEY_BY_MIDI = new Map<number, PianoKeyInfo>(ALL_88_KEYS.map((k) => [k.midi, k]));

export function getKeyInfo(midi: number): PianoKeyInfo | undefined {
  return KEY_BY_MIDI.get(midi);
}

export function midiToNoteName(midi: number, preferFlat = false): string {
  const info = KEY_BY_MIDI.get(midi);
  if (!info) return `MIDI ${midi}`;
  if (preferFlat && info.flatName) return info.flatName;
  return info.name;
}

export function midiToDisplayLabel(midi: number, includeSolfege = false): string {
  const info = KEY_BY_MIDI.get(midi);
  if (!info) return '';
  return includeSolfege ? `${info.name} (${info.solfege})` : info.name;
}

export function midiToVexKey(midi: number, preferFlat = false): { key: string; accidental?: '#' | 'b' } {
  const info = KEY_BY_MIDI.get(midi);
  if (!info) return { key: 'c/4' };
  if (preferFlat && info.flatName) {
    const letter = info.flatName[0].toLowerCase();
    return { key: `${letter}b/${info.octave}`, accidental: 'b' };
  }
  if (info.isBlack) {
    return { key: `${info.letter.toLowerCase()}#/${info.octave}`, accidental: '#' };
  }
  return { key: `${info.letter.toLowerCase()}/${info.octave}` };
}

export function formatRangeLabel(startMidi: number, endMidi: number): string {
  const s = getKeyInfo(Math.max(FIRST_MIDI, startMidi));
  const e = getKeyInfo(Math.min(LAST_MIDI, endMidi));
  if (!s || !e) return 'C4 – C5';
  return `${s.name} – ${e.name}`;
}

/**
 * Simple chord recognition for 2-4 simultaneous notes in Digital Piano & Mic helper.
 */
export function detectChordName(midis: number[]): string | null {
  const unique = Array.from(new Set(midis)).sort((a, b) => a - b);
  if (unique.length < 2) return null;

  if (unique.length === 2) {
    const diff = (unique[1] - unique[0]) % 12;
    const intervalNames: Record<number, string> = {
      1: '小二度',
      2: '大二度',
      3: '小三度',
      4: '大三度',
      5: '纯四度',
      6: '增四/减五度',
      7: '纯五度',
      8: '小六度',
      9: '大六度',
      10: '小七度',
      11: '大七度',
      0: '纯八度',
    };
    const n1 = NOTE_NAMES[unique[0] % 12];
    const n2 = NOTE_NAMES[unique[1] % 12];
    return `${n1}–${n2} ${intervalNames[diff] ?? ''}`.trim();
  }

  const pcs = Array.from(new Set(unique.map((m) => m % 12))).sort((a, b) => a - b);
  const templates: { intervals: number[]; suffix: string; zh: string }[] = [
    { intervals: [0, 4, 7], suffix: '', zh: '大三和弦' },
    { intervals: [0, 3, 7], suffix: 'm', zh: '小三和弦' },
    { intervals: [0, 3, 6], suffix: 'dim', zh: '减三和弦' },
    { intervals: [0, 4, 8], suffix: 'aug', zh: '增三和弦' },
    { intervals: [0, 5, 7], suffix: 'sus4', zh: '挂四和弦' },
    { intervals: [0, 2, 7], suffix: 'sus2', zh: '挂二和弦' },
    { intervals: [0, 4, 7, 10], suffix: '7', zh: '属七和弦' },
    { intervals: [0, 4, 7, 11], suffix: 'maj7', zh: '大七和弦' },
    { intervals: [0, 3, 7, 10], suffix: 'm7', zh: '小七和弦' },
  ];

  for (const root of pcs) {
    const normalized = pcs
      .map((pc) => (pc - root + 12) % 12)
      .sort((a, b) => a - b);
    for (const tpl of templates) {
      if (
        normalized.length === tpl.intervals.length &&
        normalized.every((v, i) => v === tpl.intervals[i])
      ) {
        const rootName = NOTE_NAMES[root];
        const bassPc = unique[0] % 12;
        const inversion = bassPc === root ? '' : `/${NOTE_NAMES[bassPc]}`;
        return `${rootName}${tpl.suffix}${inversion} ${tpl.zh}`;
      }
    }
  }

  return null;
}

/**
 * Desktop computer keyboard mapping relative to a base C octave (default baseMidi = 60 = C4).
 * Covers 1.5 octaves with white & black keys ergonomically.
 */
export const PC_KEY_OFFSETS: Record<string, number> = {
  // Lower row: C..B of (base - 1 octave) or easy white keys
  z: -12,
  x: -10,
  c: -8,
  v: -7,
  b: -5,
  n: -3,
  m: -1,
  // Main playable row: C4..E5 (with black keys on W,E,T,Y,U,O,P)
  a: 0,  // C
  w: 1,  // C#
  s: 2,  // D
  e: 3,  // D#
  d: 4,  // E
  f: 5,  // F
  t: 6,  // F#
  g: 7,  // G
  y: 8,  // G#
  h: 9,  // A
  u: 10, // A#
  j: 11, // B
  k: 12, // C+1
  o: 13, // C#+1
  l: 14, // D+1
  p: 15, // D#+1
  ';': 16, // E+1
  "'": 17, // F+1
};

export const SCALE_DEFINITIONS: {
  id: string;
  name: string;
  keyLabel: string;
  notes: number[];
  rightFingers: number[];
  description: string;
}[] = [
  {
    id: 'c-major',
    name: 'C 大调音阶',
    keyLabel: '无升降号',
    notes: [60, 62, 64, 65, 67, 69, 71, 72],
    rightFingers: [1, 2, 3, 1, 2, 3, 4, 5],
    description: '全部由白键组成，最基础的大调音阶。弹完 Mi (3指) 后大拇指穿指到 Fa。',
  },
  {
    id: 'g-major',
    name: 'G 大调音阶',
    keyLabel: '1 个升号 (F#)',
    notes: [55, 57, 59, 60, 62, 64, 66, 67],
    rightFingers: [1, 2, 3, 1, 2, 3, 4, 5],
    description: '第七音需要弹黑键 F#4，其余均为白键，音色明亮开阔。',
  },
  {
    id: 'f-major',
    name: 'F 大调音阶',
    keyLabel: '1 个降号 (Bb)',
    notes: [53, 55, 57, 58, 60, 62, 64, 65],
    rightFingers: [1, 2, 3, 4, 1, 2, 3, 4],
    description: '第四音为黑键 Bb3（A#3），右手通常用 4 指按黑键后大拇指穿到 C4。',
  },
  {
    id: 'd-major',
    name: 'D 大调音阶',
    keyLabel: '2 个升号 (F#, C#)',
    notes: [62, 64, 66, 67, 69, 71, 73, 74],
    rightFingers: [1, 2, 3, 1, 2, 3, 4, 5],
    description: '包含 F# 和 C# 两个黑键，常用于明快的古典与舞曲旋律。',
  },
  {
    id: 'a-minor',
    name: 'A 自然小调音阶',
    keyLabel: '无升降号（C大调关系小调）',
    notes: [57, 59, 60, 62, 64, 65, 67, 69],
    rightFingers: [1, 2, 3, 1, 2, 3, 4, 5],
    description: '全部使用白键但以 A 为主音，色彩柔和带抒情或淡淡忧郁感。',
  },
];
