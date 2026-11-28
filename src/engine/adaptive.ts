import type { Level } from './types';

/** 適性難度：連續第一次就答對 3 題升級；連續答錯 2 題降級 */
export interface AdaptiveState {
  level: Level;
  rightStreak: number;
  wrongStreak: number;
}

export const UP_AFTER = 3;
export const DOWN_AFTER = 2;

export function initialAdaptive(level: Level = 1): AdaptiveState {
  return { level, rightStreak: 0, wrongStreak: 0 };
}

export type AdaptiveEvent = 'up' | 'down' | null;

export function nextAdaptive(
  s: AdaptiveState,
  outcome: { correct: boolean; firstTry: boolean },
): { state: AdaptiveState; event: AdaptiveEvent } {
  if (outcome.correct && outcome.firstTry) {
    const streak = s.rightStreak + 1;
    if (streak >= UP_AFTER && s.level < 3) {
      return { state: { level: (s.level + 1) as Level, rightStreak: 0, wrongStreak: 0 }, event: 'up' };
    }
    return { state: { ...s, rightStreak: streak, wrongStreak: 0 }, event: null };
  }
  if (outcome.correct) {
    // 第二次才答對：不升也不降，連勝歸零
    return { state: { ...s, rightStreak: 0, wrongStreak: 0 }, event: null };
  }
  const streak = s.wrongStreak + 1;
  if (streak >= DOWN_AFTER && s.level > 1) {
    return { state: { level: (s.level - 1) as Level, rightStreak: 0, wrongStreak: 0 }, event: 'down' };
  }
  return { state: { ...s, rightStreak: 0, wrongStreak: streak }, event: null };
}

/** 單元挑戰：8 題 → 星星數 */
export const CHALLENGE_LEVELS: Level[] = [1, 1, 2, 2, 2, 3, 3, 3];

export function starsFor(score: number, total: number): 0 | 1 | 2 | 3 {
  if (score >= total) return 3;
  if (score >= total - 2) return 2;
  if (score >= Math.ceil(total / 2)) return 1;
  return 0;
}
