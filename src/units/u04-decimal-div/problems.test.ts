import { describe, expect, it } from 'vitest';
import type { Level } from '../../engine/types';
import { longDivision } from './longDivision';
import { generate, UNIT_ID } from './problems';

const SEEDS = 400;

describe('unit 4 小數的除法 problems', () => {
  it.each([1, 2, 3] as Level[])('level %i: every generated problem accepts its own answer', (level) => {
    for (let seed = 1; seed <= SEEDS; seed++) {
      const s = seed * 7919;
      const p = generate(level, s);
      expect(p.key).toBe(`${UNIT_ID}:${level}:${s}`);
      expect(p.level).toBe(level);
      const fb = p.check(p.answer);
      if (fb.result !== 'correct') throw new Error(`seed ${s} answer "${p.answer}" → ${fb.result}`);
      expect(p.hints.length).toBeGreaterThan(0);
      expect(p.hints.length).toBeLessThanOrEqual(3);
    }
  });

  it('is deterministic for the same seed', () => {
    for (const level of [1, 2, 3] as Level[]) expect(generate(level, 99).answer).toBe(generate(level, 99).answer);
  });

  it('wrong answers are not accepted', () => {
    for (let seed = 1; seed <= 200; seed++) {
      for (const level of [1, 2, 3] as Level[]) {
        const p = generate(level, seed);
        if (p.input.kind === 'choice') {
          const wrong = p.input.options.findIndex((_, i) => String(i) !== p.answer);
          expect(p.check(String(wrong)).result).toBe('wrong');
        } else {
          expect(p.check(String(Number(p.answer) + 1)).result).toBe('wrong');
        }
      }
    }
  });

  it('diagnoses only moving the divisor point', () => {
    // 找一題 L1，把答案除以 10（只移除數的典型錯誤）
    const p = generate(1, 5);
    const fb = p.check(String(Number(p.answer) / 10));
    expect(fb).toMatchObject({ result: 'wrong', misconception: 'only-moved-divisor' });
  });
});

describe('longDivision', () => {
  it('7.2 ÷ 0.6 → 72 ÷ 6 = 12', () => {
    const ld = longDivision('7.2', '0.6');
    expect(ld.divisor).toBe(6);
    expect(ld.cols).toEqual([7, 2]);
    expect(ld.hasDecimal).toBe(false);
    expect(ld.quotient).toBe(12);
    expect(ld.remainder).toBe(0);
  });
  it('6 ÷ 0.25 → 600 ÷ 25 = 24', () => {
    const ld = longDivision('6', '0.25');
    expect(ld.cols).toEqual([6, 0, 0]);
    expect(ld.quotient).toBe(24);
    expect(ld.steps.map((s) => s.product)).toEqual([50, 100]);
  });
  it('3.36 ÷ 0.8 → 33.6 ÷ 8 = 4.2', () => {
    const ld = longDivision('3.36', '0.8');
    expect(ld.cols).toEqual([3, 3, 6]);
    expect(ld.pointAfter).toBe(2);
    expect(ld.hasDecimal).toBe(true);
    expect(ld.quotient).toBe(4.2);
  });
  it('0.84 ÷ 0.12 → 84 ÷ 12 = 7', () => {
    expect(longDivision('0.84', '0.12').quotient).toBe(7);
  });
  it('4.5 ÷ 1.5 → 45 ÷ 15 = 3', () => {
    expect(longDivision('4.5', '1.5').quotient).toBe(3);
  });
});
