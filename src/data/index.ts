import { FOUNDATIONS_LESSONS } from './foundationsData';
import { THEORY_LESSONS } from './theoryData';
import type { LessonItem } from '../types';

export { FOUNDATIONS_LESSONS, THEORY_LESSONS };

export const ALL_LESSONS: LessonItem[] = [...FOUNDATIONS_LESSONS, ...THEORY_LESSONS];

export function getLessonById(id: string): LessonItem | undefined {
  return ALL_LESSONS.find((l) => l.id === id);
}

export function getNextLessonId(currentId: string): string | null {
  const idx = ALL_LESSONS.findIndex((l) => l.id === currentId);
  if (idx === -1 || idx >= ALL_LESSONS.length - 1) return null;
  return ALL_LESSONS[idx + 1].id;
}

export function getStageLabel(completedCount: number): { stage: string; nextTip: string } {
  if (completedCount === 0) {
    return { stage: '阶段一 · 启蒙探索', nextTip: '从《认识钢琴》开始你的第一节课' };
  }
  if (completedCount < 5) {
    return { stage: '阶段一 · 钢琴筑基', nextTip: '完成 5 章钢琴基础，建立正确键盘与姿势直觉' };
  }
  if (completedCount < 9) {
    return { stage: '阶段二 · 识谱乐理', nextTip: '掌握五线谱、时值与节拍，开启看谱弹奏' };
  }
  if (completedCount < ALL_LESSONS.length) {
    return { stage: '阶段三 · 和声进阶', nextTip: '攻克音阶与和弦伴奏，向双手完整演奏迈进' };
  }
  return { stage: '阶段四 · 演奏实战', nextTip: '基础与乐理全部通关！继续精进曲目与视奏速度' };
}
