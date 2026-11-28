import { describe, expect, it } from 'vitest';
import type { Level } from '../../engine/types';
import { diagnoseFit, generate, misconceptions, UNIT_ID } from './problems';

const SEEDS = 400;

describe('unit 11 正比與數量關係', () => {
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
      if (p.input.kind === 'choice') expect(p.input.options.length).toBeGreaterThanOrEqual(2);
      if (p.input.kind === 'number') expect(Number.isInteger(Number(p.answer))).toBe(true);
    }
  });

  it('is deterministic for the same seed', () => {
    for (const level of [1, 2, 3] as Level[]) expect(generate(level, 99).answer).toBe(generate(level, 99).answer);
  });

  it('wrong answers are rejected and every returned tag is declared', () => {
    const seen = new Set<string>();
    for (let seed = 1; seed <= SEEDS; seed++) {
      for (const level of [1, 2, 3] as Level[]) {
        const p = generate(level, seed);
        const candidates: string[] = [];
        if (p.input.kind === 'choice') {
          for (let i = 0; i < p.input.options.length; i++) if (String(i) !== p.answer) candidates.push(String(i));
        } else {
          const a = Number(p.answer);
          for (let d = 1; d <= 60; d++) candidates.push(String(a + d), String(a - d));
          for (let m = 2; m <= 30; m++) candidates.push(String(a * m));
        }
        for (const c of candidates) {
          const fb = p.check(c);
          expect(fb.result).toBe('wrong');
          if (fb.misconception) {
            expect(misconceptions).toHaveProperty(fb.misconception);
            seen.add(fb.misconception);
          }
        }
      }
    }
    for (const tag of ['additive-vs-multiplicative', 'sum-diff-confused', 'increasing-is-proportional', 'missed-proportional', 'constant-wrong', 'age-diff-changes', 'total-changes']) {
      expect(seen).toContain(tag);
    }
  });

  it('diagnoses additive thinking on a proportional table', () => {
    // y = 15x：第一欄 (1, 15)；用「加 14」去猜 x = 4 → 18
    expect(diagnoseFit('prop', [1, 15], 4, 18)?.misconception).toBe('additive-vs-multiplicative');
    expect(diagnoseFit('prop', [1, 15], 4, 60)).toBeUndefined();
  });

  it('diagnoses sum/difference confusion', () => {
    // x + y = 10：第一欄 (2, 8)；用差不變 (y − x = 6) 去猜 x = 5 → 11
    expect(diagnoseFit('sum', [2, 8], 5, 11)?.misconception).toBe('sum-diff-confused');
    // 差不變 y = x + 3：第一欄 (2, 5)；用和不變猜 x = 4 → 3
    expect(diagnoseFit('diff', [2, 5], 4, 3)?.misconception).toBe('sum-diff-confused');
  });
});
