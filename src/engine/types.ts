import type { ReactNode } from 'react';

export type Level = 1 | 2 | 3;

/**
 * correct：答對
 * almost ：數值對了但還沒完成（例如沒約分、沒分解到底），不算錯，請學生再修正
 * wrong  ：答錯，可附上迷思概念標籤
 * invalid：看不懂輸入（例如空白），不算一次作答
 */
export interface Feedback {
  result: 'correct' | 'almost' | 'wrong' | 'invalid';
  message?: ReactNode;
  misconception?: string;
}

export type InputSpec =
  | { kind: 'number'; unit?: string }
  | { kind: 'fraction'; unit?: string }
  | { kind: 'factors' }
  | { kind: 'choice'; options: ReactNode[] };

export interface Problem {
  /** `${unitId}:${level}:${seed}`，可用來重新產生同一題 */
  key: string;
  level: Level;
  prompt: ReactNode;
  figure?: ReactNode;
  input: InputSpec;
  check: (raw: string) => Feedback;
  /** 正確答案（與作答輸入同格式），供測試與日後教師端使用 */
  answer: string;
  /** 提示階梯：由淺到深，最多 3 層 */
  hints: ReactNode[];
  solution: ReactNode;
}

export type ProblemGenerator = (level: Level, seed: number) => Problem;

export interface UnitModule {
  generate: ProblemGenerator;
  /** 迷思概念標籤 → 給家長／老師看的說明 */
  misconceptions: Record<string, string>;
  Explore: () => ReactNode;
  Lesson: () => ReactNode;
}

export function problemKey(unitId: string, level: Level, seed: number): string {
  return `${unitId}:${level}:${seed}`;
}

export function parseProblemKey(key: string): { unitId: string; level: Level; seed: number } | null {
  const m = /^([\w-]+):([123]):(\d+)$/.exec(key);
  if (!m) return null;
  return { unitId: m[1], level: Number(m[2]) as Level, seed: Number(m[3]) };
}
