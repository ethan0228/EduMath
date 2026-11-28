import type { ReactNode } from 'react';
import { fracEq, gcd, shuffle, toMixed, type Fraction, type Rng } from '../lib/math';
import { parseFraction, parseNumber } from './parse';
import type { Feedback, InputSpec } from './types';

export interface Built {
  input: InputSpec;
  check: (raw: string) => Feedback;
  answer: string;
}

type Diagnosis = { misconception?: string; message?: ReactNode } | null | undefined;

export interface ChoiceOption {
  label: ReactNode;
  correct?: boolean;
  misconception?: string;
  message?: ReactNode;
}

/** 選擇題：預設會打亂選項順序 */
export function choice(
  rng: Rng,
  options: ChoiceOption[],
  { shuffled = true }: { shuffled?: boolean } = {},
): Built {
  const opts = shuffled ? shuffle(rng, options) : options;
  return {
    input: { kind: 'choice', options: opts.map((o) => o.label) },
    answer: String(opts.findIndex((o) => o.correct)),
    check: (raw) => {
      const o = opts[Number(raw)];
      if (!o) return { result: 'invalid' };
      if (o.correct) return { result: 'correct', message: o.message };
      return { result: 'wrong', misconception: o.misconception, message: o.message };
    },
  };
}

/** 數字答案（整數或小數），tolerance 為允許誤差 */
export function numberAnswer(
  value: number,
  opts: { unit?: string; tolerance?: number; diagnose?: (x: number) => Diagnosis } = {},
): Built {
  const tol = (opts.tolerance ?? 0) + 1e-9;
  return {
    input: { kind: 'number', unit: opts.unit },
    answer: String(value),
    check: (raw) => {
      const x = parseNumber(raw);
      if (x === null) return { result: 'invalid', message: '請輸入一個數字（可以有小數點）。' };
      if (Math.abs(x - value) <= tol) return { result: 'correct' };
      const d = opts.diagnose?.(x);
      return { result: 'wrong', misconception: d?.misconception, message: d?.message };
    },
  };
}

/** 分數答案：大小相等且為最簡分數才算對；大小對但沒約分 → almost */
export function fractionAnswer(
  value: Fraction,
  opts: { unit?: string; diagnose?: (f: Fraction) => Diagnosis } = {},
): Built {
  return {
    input: { kind: 'fraction', unit: opts.unit },
    answer: (() => {
      const m = toMixed(value);
      return m.n === 0 ? `${m.whole}||` : `${m.whole || ''}|${m.n}|${m.d}`;
    })(),
    check: (raw) => {
      const p = parseFraction(raw);
      if (!p) return { result: 'invalid', message: '請把答案填完整：分子、分母都要填，分母不能是 0。' };
      if (fracEq(p.value, value)) {
        if (p.hasFractionPart && p.whole > 0 && p.n >= p.d) {
          return { result: 'almost', message: '大小對了！但帶分數的分數部分要比 1 小，請再整理一下。' };
        }
        if (p.hasFractionPart && gcd(p.n, p.d) > 1) {
          return {
            result: 'almost',
            misconception: 'not-simplest',
            message: `大小對了！但 ${p.n}/${p.d} 還可以約分（分子分母都能被 ${gcd(p.n, p.d)} 整除），請寫成最簡分數。`,
          };
        }
        return { result: 'correct' };
      }
      const d = opts.diagnose?.(p.value);
      return { result: 'wrong', misconception: d?.misconception, message: d?.message };
    },
  };
}
